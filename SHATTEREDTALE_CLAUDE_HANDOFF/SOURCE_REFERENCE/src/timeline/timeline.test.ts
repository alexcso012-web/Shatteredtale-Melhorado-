import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getBlueLines, getCharaLines, getFloweyLines, getGasterLines, getTimelineDialogueOverlay } from './dialogues';
import {
  MENU_BASS_LINE,
  MENU_BELL_TOP,
  MENU_COUNTER_SQUARE,
  MENU_HARMONY_PIANO,
  MENU_LEAD_MELODY,
  MENU_STRINGS_PAD,
  getMenuTempoMs,
  playMenuMusicStep,
} from './menuMusic';
import { renderDynamicMenuScene } from './menuScene';
import {
  TIMELINE_STORAGE_KEY,
  computeMenuUnlocksFromFlags,
  getMenuMusicStage,
  getMenuUnlockCount,
  getMenuViewState,
  loadTimelineStore,
  performManualReset,
  performRouteCompletionReset,
  recordBattleDeath,
  syncProgressToMenuUnlocks,
} from './store';

function createMockStorage() {
  const store = new Map<string, string>();
  return {
    store,
    storage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() {
        return store.size;
      },
    } as Storage,
  };
}

function withMockLocalStorage<T>(fn: (store: Map<string, string>) => T): T {
  const prev = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const { store, storage } = createMockStorage();
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
  try {
    return fn(store);
  } finally {
    if (prev) Object.defineProperty(globalThis, 'localStorage', prev);
    else delete (globalThis as { localStorage?: unknown }).localStorage;
  }
}

function createMockCtx(): CanvasRenderingContext2D {
  return new Proxy(
    {
      createLinearGradient: () => ({ addColorStop() {} }),
    },
    {
      get(target, prop) {
        if (prop in target) return (target as Record<string | symbol, unknown>)[prop];
        return () => {};
      },
      set() {
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
}

test('1–5. Dynamic menu starts empty, meeting Flowey unlocks stage 1, sparing (NOT merely meeting) unlocks cast & persists', () => {
  withMockLocalStorage(() => {
    // 1. Initial empty menu
    let view = getMenuViewState();
    assert.equal(view.unlockCount, 0);
    assert.equal(view.musicStage, 0);
    assert.equal(view.unlocks.flowey, false);

    // Merely meeting Toriel/Zack/Undyne (outcome = 'none') MUST NOT unlock them!
    const metOnly = computeMenuUnlocksFromFlags({
      floweyMet: true,
      torielMet: true,
      torielOutcome: 'none',
      zackOutcome: 'none',
      undyneOutcome: 'none',
    });
    assert.equal(metOnly.flowey, true);
    assert.equal(metOnly.toriel, false);
    assert.equal(metOnly.zack, false);
    assert.equal(metOnly.undyne, false);

    // 2. Encounter Flowey
    syncProgressToMenuUnlocks({ floweyMet: true });
    view = getMenuViewState();
    assert.equal(view.unlocks.flowey, true);
    assert.equal(view.musicStage, 1);

    // 3. Spare Toriel
    syncProgressToMenuUnlocks({ floweyMet: true, torielOutcome: 'spared' });
    view = getMenuViewState();
    assert.equal(view.unlocks.toriel, true);
    assert.equal(view.musicStage, 2);

    // 4. Spare Zack + befriend Blue + spare Undyne + Muffet + Alphys + Mettaton + Gaster + Asgore + Asriel
    syncProgressToMenuUnlocks({
      zackOutcome: 'spared',
      grillbysVisited: true,
      undyneOutcome: 'spared',
    });
    assert.equal(getMenuViewState().musicStage, 4);

    syncProgressToMenuUnlocks({
      napstablookOutcome: 'spared',
      muffetOutcome: 'spared',
      alphysDateRecruited: true,
      mettatonOutcome: 'spared',
      gasterChessSeen: true,
      asgoreOutcome: 'spared',
      asrielBattleDone: true,
      barrierBroken: true,
    });
    view = getMenuViewState();
    assert.equal(view.unlockCount, 12);
    assert.equal(view.musicStage, 6);
  });
});

test('6–8. Dynamic menu scene & 7-layer WebAudio soundtrack evolve cleanly with zero NaN', () => {
  for (const arr of [
    MENU_LEAD_MELODY,
    MENU_BASS_LINE,
    MENU_HARMONY_PIANO,
    MENU_COUNTER_SQUARE,
    MENU_STRINGS_PAD,
    MENU_BELL_TOP,
  ]) {
    for (const f of arr) assert.ok(Number.isFinite(f) && f >= 0);
  }

  const stageCounts: number[] = [];
  for (let stage = 0 as 0 | 1 | 2 | 3 | 4 | 5 | 6; stage <= 6; stage = (stage + 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6) {
    let notes = 0;
    const param = () => ({
      setValueAtTime(v: number) {
        assert.ok(Number.isFinite(v));
        notes++;
      },
      exponentialRampToValueAtTime(v: number) {
        assert.ok(Number.isFinite(v));
      },
    });
    const mockCtx = {
      currentTime: 1.0,
      sampleRate: 44100,
      createOscillator: () => ({
        type: 'square',
        frequency: param(),
        detune: param(),
        connect() {},
        start() {},
        stop() {},
      }),
      createGain: () => ({ gain: param(), connect() {} }),
      createBiquadFilter: () => ({ type: 'lowpass', frequency: param(), connect() {} }),
      createBuffer: (_c: number, len: number) => ({ sampleRate: 44100, getChannelData: () => new Float32Array(len) }),
      createBufferSource: () => ({ buffer: null, connect() {}, start() {}, stop() {} }),
    } as unknown as AudioContext;

    assert.ok(getMenuTempoMs(stage, 'neutral', stage) >= 180);
    for (let step = 0; step < 32; step++) {
      playMenuMusicStep(mockCtx, {} as AudioNode, step, stage, 'neutral', stage);
    }
    stageCounts.push(notes);
  }
  // Each musical stage must genuinely add more instrument events!
  assert.ok(stageCounts[6] > stageCounts[4] && stageCounts[4] > stageCounts[2] && stageCounts[2] > stageCounts[0]);

  // Visual render check across empty, partial, genocide, and full Pacifist menu states
  withMockLocalStorage(() => {
    const ctx = createMockCtx();
    renderDynamicMenuScene(ctx, getMenuViewState(), 0.5);
    syncProgressToMenuUnlocks({ floweyMet: true, torielOutcome: 'spared', zackOutcome: 'spared', grillbysVisited: true });
    renderDynamicMenuScene(ctx, getMenuViewState(), 1.2);
    performRouteCompletionReset(
      { floweyMet: true, torielOutcome: 'spared', zackOutcome: 'spared', grillbysVisited: true, undyneOutcome: 'spared', asrielBattleDone: true },
      { lv: 1 },
      3200,
      'true_pacifist',
    );
    renderDynamicMenuScene(ctx, getMenuViewState(), 3.4);
  });
});

test('9–22. Route-completion Resets archive timelines independently, reset Blue/Flowey/Gaster memories, and keep Chara full memory', () => {
  withMockLocalStorage((store) => {
    store.set('shatteredtale_ruins_save_v1', '{"slotId":"slot_1","lv":1}');

    // Run 1: True Pacifist (spared all!)
    recordBattleDeath('omega_flowey_boss');
    recordBattleDeath('omega_flowey_boss');
    performRouteCompletionReset(
      {
        floweyMet: true,
        torielOutcome: 'spared',
        zackOutcome: 'spared',
        grillbysVisited: true,
        undyneOutcome: 'spared',
        muffetOutcome: 'spared',
        mettatonOutcome: 'spared',
        asgoreOutcome: 'spared',
        asrielBattleDone: true,
        killsCount: 0,
        sparesCount: 18,
      },
      { lv: 1 },
      4200,
      'true_pacifist',
    );

    let data = loadTimelineStore();
    assert.equal(data.resetCount, 1);
    assert.equal(data.timelines.length, 1);
    assert.equal(data.timelines[0].pacifistCompleted, true);
    assert.equal(data.timelines[0].sparedAll, true);
    assert.equal(data.timelines[0].bossDeaths.omega_flowey_boss, 2);
    assert.equal(data.truePacifistCleared, true);

    // Memory reset checks (15–18)
    assert.equal(data.memories.blue.aware, false);
    assert.equal(data.memories.blue.resetCountSeen, 0);
    assert.equal(data.memories.flowey.aware, false);
    assert.equal(data.memories.gaster.aware, false);
    assert.equal(data.memories.chara.aware, true);
    assert.equal(data.memories.chara.rememberedTimelines, 1);
    assert.equal(data.memories.chara.sparedAllEver, true);

    // Run 2: Neutral killing Undyne + common monsters
    performRouteCompletionReset(
      {
        floweyMet: true,
        torielOutcome: 'spared',
        zackOutcome: 'spared',
        undyneOutcome: 'killed',
        killsCount: 6,
        sparesCount: 4,
        floweyEndChoice: 'killed',
      },
      { lv: 7 },
      2800,
      'neutral',
    );

    // Check individual boss kill recorded separately & Chara remembers Undyne by name!
    data = loadTimelineStore();
    assert.equal(data.timelines.length, 2);
    assert.equal(data.timelines[1].commonKills, 5);
    assert.equal(data.timelines[1].bossKills, 1);
    assert.deepEqual(data.timelines[1].killedBosses, ['undyne_boss']);
    assert.equal(data.memories.blue.aware, false);
    assert.equal(data.memories.flowey.aware, false);
    assert.equal(data.memories.gaster.aware, false);
    assert.ok(data.memories.chara.killedBossesEver.includes('undyne_boss'));

    // Multi-route dialogue checks
    const charaMulti = getCharaLines('start_room_intro', data);
    assert.ok(charaMulti.some((l) => l.text.includes('Reset número 2')));
    const floweyDejaVu = getFloweyLines('flowey_first_encounter', data);
    assert.ok(floweyDejaVu.length > 0);
    const blueDejaVu = getBlueLines('blue_first_encounter', data);
    assert.ok(blueDejaVu.length > 0);
    const gasterDejaVu = getGasterLines('talk_gaster_limbo', data);
    assert.ok(gasterDejaVu.length > 0);

    // Run 3: Aborted Genocide attempt (manual Reset mid-run after killing 10 monsters!)
    performManualReset(
      {
        floweyMet: true,
        torielOutcome: 'killed',
        killsRuins: 8,
        killsCount: 10,
        act5Route: 'genocide',
      },
      { lv: 9 },
      1100,
    );
    data = loadTimelineStore();
    assert.equal(data.timelines.length, 3);
    assert.equal(data.timelines[2].genocideAttempted, true);
    assert.equal(data.timelines[2].genocideAborted, true);
    assert.equal(data.timelines[2].genocideCompleted, false);
    assert.equal(data.memories.chara.abortedGenocides, 1);
    assert.equal(data.memories.chara.genocidesCompleted, 0);

    // Run 4: Completed Genocide
    performRouteCompletionReset(
      {
        floweyMet: true,
        torielOutcome: 'killed',
        zackOutcome: 'killed',
        undyneOutcome: 'killed',
        killsCount: 42,
        act5Route: 'genocide',
      },
      { lv: 20 },
      5200,
      'genocide',
    );
    data = loadTimelineStore();
    assert.equal(data.timelines.length, 4);
    assert.equal(data.resetCount, 4);
    assert.equal(data.timelines[3].genocideCompleted, true);
    assert.equal(data.timelines[3].genocideAborted, false);
    assert.equal(data.memories.chara.genocidesCompleted, 1);
    assert.equal(data.memories.blue.aware, false);
    assert.equal(data.memories.flowey.aware, false);
    assert.equal(data.memories.gaster.aware, false);

    // Persistent menu unlocks survived ALL 4 resets!
    assert.ok(getMenuUnlockCount(data) >= 8);
    assert.equal(getMenuMusicStage(data), 6);

    // Isolated storage: real save key untouched!
    assert.equal(store.get('shatteredtale_ruins_save_v1'), '{"slotId":"slot_1","lv":1}');
    assert.ok(store.has(TIMELINE_STORAGE_KEY));

    // Overlay resolver returns combined lines safely
    assert.ok(getTimelineDialogueOverlay('flowey_first_encounter', data).length >= 2);
  });
});

test('23–27. Persistence survives reload, loading SAVE does NOT increment resetCount, and base V4.2 stays untouched', () => {
  withMockLocalStorage(() => {
    syncProgressToMenuUnlocks({ floweyMet: true, torielOutcome: 'spared' });
    performRouteCompletionReset(
      { floweyMet: true, torielOutcome: 'spared', killsCount: 0, sparesCount: 5 },
      { lv: 1 },
      900,
      'neutral',
    );
    const before = loadTimelineStore();
    assert.equal(before.resetCount, 1);
    assert.equal(before.menuUnlocks.toriel, true);

    // Simulating a SAVE load only syncs progress flags, NEVER calls performRouteCompletionReset!
    syncProgressToMenuUnlocks({ floweyMet: true, torielOutcome: 'spared', zackOutcome: 'spared' });
    const afterLoad = loadTimelineStore();
    assert.equal(afterLoad.resetCount, 1);
    assert.equal(afterLoad.timelines.length, 1);
    assert.equal(afterLoad.menuUnlocks.zack, true);
  });

  const v42 = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html'),
    'utf8',
  );
  assert.ok(v42.includes('hp:520,maxHp:520'));
});
