import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CHARA_MOODS,
  CharaCompanionEngine,
  detectCharaRoute,
  getAllCoveredRoomIds,
  isSafeForProactiveChara,
  OBJECT_REACTIONS,
} from './index';
import type { CharaContext, CharaTimelineSnapshot } from './types';

function makeCtx(overrides: Partial<CharaContext> = {}): CharaContext {
  return {
    roomId: 'ruins_start',
    roomName: 'As Ruínas — Cama de Flores',
    route: 'pacifist',
    flags: {},
    stats: { lv: 1, hp: 20, maxHp: 20, gold: 0, kills: 0, spares: 0 },
    inventoryCount: 0,
    mode: 'overworld',
    timeline: null,
    ...overrides,
  };
}

test('Chara covers ALL 146 overworld rooms present in the base Shatteredtale HTML', () => {
  const html = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html'),
    'utf8',
  );
  const roomRegex = /([a-z][a-z0-9_]+):\{id:"\1",name:"[^"]+",width:/g;
  const realRooms = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = roomRegex.exec(html)) !== null) realRooms.add(m[1]);

  const covered = new Set(getAllCoveredRoomIds());
  const missing = [...realRooms].filter((r) => !covered.has(r));
  assert.equal(realRooms.size, 146, 'Expected 146 real rooms in base HTML');
  assert.deepEqual(missing, [], `Rooms missing Chara dialogue: ${missing.join(', ')}`);
});

test('All curated Chara object reactions reference REAL onInteractId values in base HTML', () => {
  const html = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html'),
    'utf8',
  );
  const realIds = new Set<string>();
  for (const m of html.matchAll(/onInteractId:"([^"]+)"/g)) realIds.add(m[1]);

  const invalid = Object.keys(OBJECT_REACTIONS).filter((id) => !realIds.has(id));
  assert.deepEqual(invalid, [], `Curated object IDs not found in game HTML: ${invalid.join(', ')}`);
  assert.ok(Object.keys(OBJECT_REACTIONS).length >= 35, 'Expected rich curated object reaction bank');
});

test('Chara supports 12 distinct portrait moods and maps them cleanly', () => {
  assert.equal(CHARA_MOODS.length, 12);
  assert.ok(CHARA_MOODS.includes('neutral'));
  assert.ok(CHARA_MOODS.includes('amused'));
  assert.ok(CHARA_MOODS.includes('cold'));
  assert.ok(CHARA_MOODS.includes('glitch'));
  assert.ok(CHARA_MOODS.includes('silent'));
  assert.ok(CHARA_MOODS.includes('soft'));
  assert.ok(CHARA_MOODS.includes('blush'));
});

test('Anti-repetition serves fresh lines, choices, legacy fallback, and stubbornness milestones', () => {
  const eng = new CharaCompanionEngine();
  const ctx = makeCtx({ roomId: 'ruins_start' });

  const t1 = eng.getTalkDialogue(ctx);
  assert.ok(t1.length >= 2, 'First ruins_start talk should be a multi-line exchange');

  const t2 = eng.getTalkDialogue(ctx);
  assert.ok(t2[0].choices && t2[0].choices.length >= 2, 'Second ruins_start talk should offer a real choice');

  const t3 = eng.getTalkDialogue(ctx, { text: '* Legado preservado.', portrait: 'chara_neutral' });
  assert.ok(t3[0].text.includes('Legado preservado'), 'Legacy Sb() line should be preserved');

  // Advance to 6th press in same room for stubbornness milestone
  eng.getTalkDialogue(ctx); // 4
  eng.getTalkDialogue(ctx); // 5
  const t6 = eng.getTalkDialogue(ctx); // 6
  assert.ok(t6[0].text.toLowerCase().includes('seis'), '6th talk in same room should trigger milestone remark');
});

test('Route detection distinguishes pacifist, neutral, genocide, and aborted_genocide', () => {
  assert.equal(detectCharaRoute('pacifist', { killsCount: 0, sparesCount: 2 }), 'pacifist');
  assert.equal(detectCharaRoute('genocide', { killsCount: 18 }), 'genocide');
  assert.equal(
    detectCharaRoute('neutral', { killsCount: 5, torielOutcome: 'spared' }),
    'aborted_genocide',
  );
  assert.equal(detectCharaRoute('neutral', { killsCount: 1 }), 'neutral');
});

test('Chara retains explicit Reset & prior boss memories via Timeline snapshot', () => {
  const eng = new CharaCompanionEngine();
  const timeline: CharaTimelineSnapshot = {
    resetCount: 2,
    truePacifistCleared: false,
    lastCompletedRoute: 'genocide',
    timelines: [
      {
        index: 1,
        route: 'genocide',
        endedAt: '2026-01-01',
        kills: 20,
        spares: 0,
        deaths: 3,
        bossOutcomes: { toriel: 'killed', zack: 'killed', undyne: 'killed' },
      },
    ],
    memories: { chara: { aware: true, knownResets: 2, lastSeenRoute: 'genocide' } },
  };

  const r1 = eng.getTalkDialogue(makeCtx({ roomId: 'ruins_start', timeline }));
  assert.ok(r1[0].text.includes('Reset nº 2'), 'Chara must explicitly acknowledge Reset count');

  const rBoss = eng.getTalkDialogue(makeCtx({ roomId: 'waterfall_undyne_peak', timeline }));
  assert.ok(rBoss[0].text.includes('Undyne'), 'Chara must remember killed boss from prior timeline');
});

test('Silence guards block proactive commentary during battles, cutscenes, menus, and chase rooms', () => {
  assert.equal(isSafeForProactiveChara(makeCtx({ mode: 'battle' })), false);
  assert.equal(isSafeForProactiveChara(makeCtx({ mode: 'dialogue' })), false);
  assert.equal(isSafeForProactiveChara(makeCtx({ mode: 'cutscene' })), false);
  assert.equal(isSafeForProactiveChara(makeCtx({ mode: 'omega_hijack' })), false);
  assert.equal(isSafeForProactiveChara(makeCtx({ roomId: 'waterfall_chase_bridge' })), false);
  assert.equal(isSafeForProactiveChara(makeCtx({ mode: 'overworld', roomId: 'toriel_home_kitchen' })), true);
});

test('Proactive initiative triggers once on iconic room entry and after idle threshold', () => {
  const eng = new CharaCompanionEngine();
  const ctx = makeCtx({ roomId: 'toriel_home_kitchen' });

  const first = eng.onRoomEnter(ctx);
  assert.ok(first && first.trigger === 'room_entry', 'Should trigger once on entering Toriel kitchen');

  const second = eng.onRoomEnter(ctx);
  assert.equal(second, null, 'Should NOT spam on re-entering the same room');

  // Heavy room triggers silent cue
  const silent = eng.onRoomEnter(makeCtx({ roomId: 'new_home_garden_memory' }));
  assert.ok(silent && silent.silentOnly && silent.lines[0].portrait === 'chara_silent');

  // Idle trigger fires only after 28s stationary
  assert.equal(eng.tickIdle(10, false, ctx, 100000), null);
  assert.equal(eng.tickIdle(10, true, ctx, 110000), null, 'Moving resets idle timer');
  assert.equal(eng.tickIdle(20, false, ctx, 120000), null);
  const idle = eng.tickIdle(9, false, ctx, 130000);
  assert.ok(idle && idle.trigger === 'idle', 'Idle remark should fire after 28s stationary');
});

test('Object reactions stay fresh, react to mirrors, and tease repeated inspections', () => {
  const eng = new CharaCompanionEngine();
  const ctx = makeCtx({ roomId: 'toriel_home_hallway', route: 'genocide' });

  const m1 = eng.getObjectReaction(ctx, 'inspect_home_mirror', 1000);
  assert.ok(m1 && m1[0].text.includes('Chara'), 'Genocide mirror reaction should be chilling');

  assert.equal(eng.getObjectReaction(ctx, 'inspect_home_mirror', 2000), null, '2nd inspect stays quiet');
  const m3 = eng.getObjectReaction(ctx, 'inspect_home_mirror', 3000);
  assert.ok(m3 && m3[0].text.toLowerCase().includes('três'), '3rd inspect triggers repeat joke');
});
