import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ACTIVE_SLOT_KEY,
  BACKUP_SAVE_KEY,
  PRIMARY_SAVE_KEY,
  THRONE_CHECKPOINT_KEY,
  backupBeforeReset,
  findBestRecoverableSave,
  getSlotKey,
  hasAnyRecoverableSave,
  inspectAllSaveSources,
  onSavePersisted,
  repairMissingPrimaryMirror,
  type SaveLike,
  type StorageLike,
} from './saveRecovery';

function makeMockStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, String(v));
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
}

function makeThroneSave(overrides: Partial<SaveLike> = {}): SaveLike {
  return {
    version: 2,
    slotId: 'slot_1',
    roomId: 'throne_room',
    x: 152,
    y: 124,
    facing: 'down',
    stats: { lv: 1, hp: 20, maxHp: 20, xp: 0, gold: 185 },
    inventory: ['butterscotch_pie', 'glamburger'],
    dimensionalBox: ['spider_donut'],
    flags: {
      introSeen: true,
      floweyMet: true,
      torielOutcome: 'spared',
      zackOutcome: 'spared',
      undyneOutcome: 'spared',
      omegaFloweyDefeated: true,
      postGameUnlocked: true,
      barrierBroken: true,
    },
    memory: { events: { reunion_awakening: { status: 'completed' } } },
    playTimeSeconds: 4120,
    savedAtIso: '2026-12-27T10:15:00.000Z',
    ...overrides,
  };
}

test('V7.0.3 A: saving in throne_room persists checkpoint & backup without affecting Timeline or Chara memory', () => {
  const storage = makeMockStorage({
    shatteredtale_timeline_memory_v1: '{"resetCount":2,"truePacifistCleared":false}',
    shatteredtale_chara_state_v1: '{"awareness":1}',
    [getSlotKey('slot_2')]: JSON.stringify(makeThroneSave({ slotId: 'slot_2', roomId: 'snowdin_town', savedAtIso: '2026-12-26T08:00:00.000Z' })),
  });
  const save = makeThroneSave();
  storage.setItem(getSlotKey('slot_1'), JSON.stringify(save));
  storage.setItem(PRIMARY_SAVE_KEY, JSON.stringify(save));
  onSavePersisted(save, storage);

  const recovered = findBestRecoverableSave(storage, 'slot_1');
  assert.ok(recovered);
  assert.equal(recovered.recoveredFromBackup, false);
  assert.equal(recovered.save.roomId, 'throne_room');
  assert.equal(recovered.save.x, 152);
  assert.equal(recovered.save.y, 124);
  assert.equal(recovered.save.facing, 'down');
  assert.deepEqual(recovered.save.inventory, ['butterscotch_pie', 'glamburger']);
  assert.equal(recovered.save.stats.hp, 20);
  assert.equal(recovered.save.stats.lv, 1);
  assert.equal(recovered.save.flags.omegaFloweyDefeated, true);

  // Backup and throne checkpoint both written
  assert.ok(storage.getItem(BACKUP_SAVE_KEY));
  assert.ok(storage.getItem(THRONE_CHECKPOINT_KEY));

  // Unrelated stores & slots remain 100% untouched
  assert.equal(storage.getItem('shatteredtale_timeline_memory_v1'), '{"resetCount":2,"truePacifistCleared":false}');
  assert.equal(storage.getItem('shatteredtale_chara_state_v1'), '{"awareness":1}');
  assert.equal(JSON.parse(storage.getItem(getSlotKey('slot_2'))!).roomId, 'snowdin_town');
});

test('V7.0.3 B: missing or corrupted active slot / primary mirror recovers newest valid throne_room save non-destructively', () => {
  const older = makeThroneSave({ roomId: 'ruins_start', savedAtIso: '2026-12-25T08:00:00.000Z' });
  const throne = makeThroneSave({ roomId: 'throne_room', savedAtIso: '2026-12-27T11:30:00.000Z', stats: { lv: 1, hp: 18, maxHp: 20, xp: 0, gold: 210 } });

  const storage = makeMockStorage({
    [ACTIVE_SLOT_KEY]: 'slot_1',
    [PRIMARY_SAVE_KEY]: '{corrupted-json',
    [getSlotKey('slot_1')]: 'null',
    [getSlotKey('slot_2')]: JSON.stringify(older),
    [THRONE_CHECKPOINT_KEY]: JSON.stringify(throne),
    shatteredtale_timeline_memory_v1: '{"resetCount":1}',
  });

  assert.equal(hasAnyRecoverableSave(storage, 'slot_1'), true);
  const res = findBestRecoverableSave(storage, 'slot_1');
  assert.ok(res);
  assert.equal(res.recoveredFromBackup, true);
  assert.equal(res.sourceKey, THRONE_CHECKPOINT_KEY);
  assert.equal(res.save.roomId, 'throne_room');
  assert.equal(res.save.stats.hp, 18);
  assert.equal(res.save.stats.gold, 210);

  // Other slot & Timeline remain untouched
  assert.equal(JSON.parse(storage.getItem(getSlotKey('slot_2'))!).roomId, 'ruins_start');
  assert.equal(storage.getItem('shatteredtale_timeline_memory_v1'), '{"resetCount":1}');
});

test('V7.0.3 B2: backupBeforeReset snapshots throne_room checkpoint before startNewGame wipes run state', () => {
  const throne = makeThroneSave({ savedAtIso: '2026-12-27T12:00:00.000Z' });
  const storage = makeMockStorage({
    [ACTIVE_SLOT_KEY]: 'slot_3',
    [getSlotKey('slot_3')]: JSON.stringify(throne),
    [getSlotKey('slot_1')]: JSON.stringify(makeThroneSave({ slotId: 'slot_1', roomId: 'waterfall_hub', savedAtIso: '2026-12-20T01:00:00.000Z' })),
    shatteredtale_timeline_memory_v1: '{"resetCount":3}',
    shatteredtale_chara_state_v1: '{"seen":true}',
  });

  const snap = backupBeforeReset(storage, 'slot_3');
  assert.ok(snap);
  assert.equal(snap.save.roomId, 'throne_room');
  assert.equal(JSON.parse(storage.getItem(BACKUP_SAVE_KEY)!).roomId, 'throne_room');
  assert.equal(JSON.parse(storage.getItem(THRONE_CHECKPOINT_KEY)!).roomId, 'throne_room');

  // Verify repairMissingPrimaryMirror fills missing legacy mirror without touching healthy slots
  assert.equal(storage.getItem(PRIMARY_SAVE_KEY), null);
  repairMissingPrimaryMirror(storage, 'slot_3');
  assert.equal(JSON.parse(storage.getItem(PRIMARY_SAVE_KEY)!).roomId, 'throne_room');
  assert.equal(JSON.parse(storage.getItem(getSlotKey('slot_1'))!).roomId, 'waterfall_hub');
  assert.equal(storage.getItem('shatteredtale_timeline_memory_v1'), '{"resetCount":3}');
  assert.equal(storage.getItem('shatteredtale_chara_state_v1'), '{"seen":true}');

  const entries = inspectAllSaveSources(storage);
  assert.ok(entries.some((e) => e.key === THRONE_CHECKPOINT_KEY && e.valid && e.roomId === 'throne_room'));
});

test('V7.0.3 C: healthy active slot always takes precedence over older backup or other slots', () => {
  const active = makeThroneSave({ slotId: 'slot_2', roomId: 'hotland_core', savedAtIso: '2026-12-27T09:00:00.000Z' });
  const throneBackup = makeThroneSave({ slotId: 'slot_1', roomId: 'throne_room', savedAtIso: '2026-12-27T12:00:00.000Z' });
  const storage = makeMockStorage({
    [ACTIVE_SLOT_KEY]: 'slot_2',
    [getSlotKey('slot_2')]: JSON.stringify(active),
    [THRONE_CHECKPOINT_KEY]: JSON.stringify(throneBackup),
  });
  const res = findBestRecoverableSave(storage, 'slot_2');
  assert.ok(res);
  assert.equal(res.recoveredFromBackup, false);
  assert.equal(res.sourceKey, getSlotKey('slot_2'));
  assert.equal(res.save.roomId, 'hotland_core');
});

test('V7.0.3 D: built V7.0.3 HTML includes responsive scrollable chapter_end overlay, 320x240 rules, and safe ending flow', () => {
  const htmlPath = path.resolve(process.cwd(), 'shatteredtale-refined V7.0.3.html');
  if (!fs.existsSync(htmlPath)) return; // Skipped before first V7.0.3 build
  const html = fs.readFileSync(htmlPath, 'utf8');

  // Recovery module & hooks present
  assert.ok(html.includes('id="st-save-recovery-v703"'));
  assert.ok(html.includes('window.__ST_SAVE_V703__.backupBeforeReset(this.activeSlot)'));
  assert.ok(html.includes('window.__ST_SAVE_V703__.onSavePersisted(e)'));
  assert.ok(html.includes('window.__ST_SAVE_V703__.findBestSave(this.activeSlot)'));

  // Ending scroll & viewport limits for 320x240, 360x800, 390x844, desktop
  assert.ok(html.includes('st-ending-overlay'));
  assert.ok(html.includes('max-h-[calc(100dvh-16px)]'));
  assert.ok(html.includes('sm:max-h-[calc(100dvh-32px)]'));
  assert.ok(html.includes('overflow-y-auto overscroll-contain'));
  assert.ok(html.includes('min-h-0 flex-1 overflow-y-auto overscroll-contain'));
  assert.ok(html.includes('st-ending-actions shrink-0'));
  assert.ok(html.includes('min-h-[40px]'));
  assert.ok(html.includes('touchAction:"pan-y"'));
  assert.ok(html.includes('@media (max-height: 300px)'));
  assert.ok(html.includes('if(T==="chapter_end")return;'));

  // All 3 buttons and all 3 ending routes preserved
  assert.ok(html.includes('Carregar \\xDAltimo Save'));
  assert.ok(html.includes('Jogar Novamente'));
  assert.ok(html.includes('T\\xEDtulo'));
  assert.ok(html.includes('Final Pacifista Verdadeiro'));
  assert.ok(html.includes('Final Genocida'));
  assert.ok(html.includes('Final Neutro'));

  // Ending callbacks do NOT invoke startNewGame or performRouteCompletionReset
  const creditsIdx = html.indexOf('onCreditsDone:');
  assert.ok(creditsIdx > 0);
  const creditsBlock = html.slice(creditsIdx, creditsIdx + 420);
  assert.ok(!creditsBlock.includes('startNewGame'));
  assert.ok(!creditsBlock.includes('performRouteCompletionReset'));
  assert.ok(creditsBlock.includes('this.saveNow()'));

  const awakenIdx = html.indexOf('onAwakeningDone:');
  assert.ok(awakenIdx > 0);
  const sunsetIdx = html.indexOf('onSunsetChoice:', awakenIdx);
  const awakenBlock = html.slice(awakenIdx, sunsetIdx > awakenIdx ? sunsetIdx : awakenIdx + 650);
  assert.ok(awakenBlock.includes('this.roomId="throne_room"'));
  assert.ok(awakenBlock.includes('this.saveNow()'));
  assert.ok(!awakenBlock.includes('startNewGame'));
  assert.ok(!awakenBlock.includes('performRouteCompletionReset'));

  // Slot picker & recovery UI present on Title & Pause menus
  assert.ok(html.includes('loadSaveByKey(e)'));
  assert.ok(html.includes('openSlotPicker()'));
  assert.ok(html.includes('bindEngine('));
  assert.ok(html.includes('st-slot-picker-modal'));
  assert.ok(html.includes('Slots / Recuperar Save'));
  assert.ok(html.includes('Slots / Saves'));
});

test('V7.1 A: silent-downgrade guard blocks auto-save overwriting a progressed save with a fresh ruins_start state', async () => {
  const mod = await import('./saveRecovery');
  const throne = makeThroneSave({ savedAtIso: '2026-12-27T12:00:00.000Z' });
  const freshEmpty: SaveLike = {
    version: 2,
    slotId: 'slot_1',
    roomId: 'ruins_start',
    x: 152,
    y: 148,
    facing: 'up',
    stats: { lv: 1, hp: 20, maxHp: 20, xp: 0, gold: 0 },
    inventory: [],
    dimensionalBox: ['glamburger'],
    flags: { floweyMet: false, torielMet: false, killsCount: 0, sparesCount: 0 },
    playTimeSeconds: 0.5,
    savedAtIso: '2026-12-27T12:05:00.000Z',
  };

  const storage = makeMockStorage({
    [ACTIVE_SLOT_KEY]: 'slot_1',
    [getSlotKey('slot_1')]: JSON.stringify(throne),
    [PRIMARY_SAVE_KEY]: JSON.stringify(throne),
    shatteredtale_timeline_memory_v1: '{"resetCount":2}',
  });

  assert.equal(mod.wouldSilentlyDowngradeSave(throne, freshEmpty), true);
  const res = mod.guardAutoSaveWrite(storage, 'slot_1', freshEmpty, getSlotKey('slot_1'));
  assert.equal(res.written, false);
  assert.equal(res.blockedReason, 'silent_downgrade');

  // Existing progressed save in slot_1, primary mirror, backup, and Timeline remain intact!
  assert.equal(JSON.parse(storage.getItem(getSlotKey('slot_1'))!).roomId, 'throne_room');
  assert.equal(JSON.parse(storage.getItem(PRIMARY_SAVE_KEY)!).roomId, 'throne_room');
  assert.equal(JSON.parse(storage.getItem(BACKUP_SAVE_KEY)!).roomId, 'throne_room');
  assert.equal(JSON.parse(storage.getItem(THRONE_CHECKPOINT_KEY)!).roomId, 'throne_room');
  assert.equal(storage.getItem('shatteredtale_timeline_memory_v1'), '{"resetCount":2}');

  // Guard on PRIMARY_SAVE_KEY mirror directly also blocks downgrade
  const resMirror = mod.guardAutoSaveWrite(storage, 'slot_1', freshEmpty, PRIMARY_SAVE_KEY);
  assert.equal(resMirror.written, false);
  assert.equal(resMirror.blockedReason, 'silent_downgrade');
  assert.equal(JSON.parse(storage.getItem(PRIMARY_SAVE_KEY)!).roomId, 'throne_room');
});

test('V7.1 B: rolling 3-snapshot history ring survives repeated fresh writes and recovers via inspectAll/loadSaveFromKey', async () => {
  const mod = await import('./saveRecovery');
  const storage = makeMockStorage();
  const s1 = makeThroneSave({ roomId: 'ruins_entrance', playTimeSeconds: 180, savedAtIso: '2026-12-27T09:00:00.000Z' });
  const s2 = makeThroneSave({ roomId: 'snowdin_town', playTimeSeconds: 900, savedAtIso: '2026-12-27T10:00:00.000Z' });
  const s3 = makeThroneSave({ roomId: 'throne_room', playTimeSeconds: 3600, savedAtIso: '2026-12-27T11:00:00.000Z' });
  const fresh: SaveLike = {
    version: 2,
    slotId: 'slot_1',
    roomId: 'ruins_start',
    stats: { lv: 1, hp: 20, maxHp: 20, xp: 0, gold: 0 },
    inventory: [],
    flags: { floweyMet: false, killsCount: 0, sparesCount: 0 },
    playTimeSeconds: 0,
    savedAtIso: '2026-12-27T12:00:00.000Z',
  };

  mod.pushSaveHistory(storage, s1);
  mod.pushSaveHistory(storage, s2);
  mod.pushSaveHistory(storage, s3);
  // Empty fresh writes must NOT evict progressed history snapshots!
  mod.pushSaveHistory(storage, fresh);
  mod.pushSaveHistory(storage, fresh);

  const hist = mod.readSaveHistory(storage);
  assert.equal(hist.length, 3);
  assert.deepEqual(
    hist.map((h) => h.roomId),
    ['throne_room', 'snowdin_town', 'ruins_entrance'],
  );

  // loadSaveFromKey resolves history ring entries cleanly
  const loaded = mod.loadSaveFromKey(storage, `${mod.SAVE_HISTORY_KEY}#1`);
  assert.ok(loaded);
  assert.equal(loaded.roomId, 'snowdin_town');

  const entries = mod.inspectAllSaveSources(storage);
  assert.ok(entries.some((e) => e.key === `${mod.SAVE_HISTORY_KEY}#0` && e.valid && e.roomId === 'throne_room'));
});

test('V7.1 C: integrity hash detects mutation, schema rejects NaN/invalid stats, and verified write restores prior JSON on failure', async () => {
  const mod = await import('./saveRecovery');
  const s = makeThroneSave();
  const h1 = mod.computeSaveIntegrityHash(s);
  const h2 = mod.computeSaveIntegrityHash({ ...s });
  const h3 = mod.computeSaveIntegrityHash({ ...s, stats: { ...s.stats, lv: 2 } });
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);

  assert.equal(mod.isValidSaveRecord({ roomId: 'ruins_start', stats: { hp: Number.NaN, maxHp: 20, lv: 1 }, flags: {} }), false);
  assert.equal(mod.isValidSaveRecord({ roomId: 'ruins_start', stats: { hp: 20, maxHp: 20, lv: 0 }, flags: {} }), false);
  assert.equal(mod.isValidSaveRecord({ roomId: '', stats: { hp: 20 }, flags: {} }), false);

  // Simulate interrupted/corrupted write returning truncated JSON on post-write verification read-back
  const prev = JSON.stringify(s);
  const map = new Map<string, string>([[getSlotKey('slot_1'), prev]]);
  let wroteOnce = false;
  let corruptedOnce = false;
  const flakyStorage: StorageLike = {
    getItem: (k) => {
      if (wroteOnce && !corruptedOnce && k === getSlotKey('slot_1')) {
        corruptedOnce = true;
        return '{"roomId":"trunc';
      }
      return map.get(k) ?? null;
    },
    setItem: (k, v) => {
      wroteOnce = true;
      map.set(k, v);
    },
  };
  const ok = mod.safeWriteJsonVerified(flakyStorage, getSlotKey('slot_1'), JSON.stringify({ ...s, roomId: 'snowdin_town' }));
  assert.equal(ok, false);
  assert.equal(JSON.parse(map.get(getSlotKey('slot_1'))!).roomId, 'throne_room');
});

test('V7.1 D: built V7.1 HTML routes Zh/eb through guardAutoSave and clearly distinguishes Novo Jogo (Reset)', () => {
  const htmlPath = path.resolve(process.cwd(), 'shatteredtale-refined V7.1.html');
  if (!fs.existsSync(htmlPath)) return;
  const html = fs.readFileSync(htmlPath, 'utf8');

  assert.ok(html.includes('window.__ST_SAVE_V703__.guardAutoSave(a,o,db(a))'));
  assert.ok(html.includes('window.__ST_SAVE_V703__.guardAutoSave(Yh(),a,Yr)'));
  assert.ok(html.includes('Novo Jogo (Reset)'));
  assert.ok(html.includes('Shatteredtale V7.1 — Integridade e Polimento'));
});
