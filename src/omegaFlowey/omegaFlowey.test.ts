import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NIGHTMARE_ATTACK_ORDER, getAttackDuration, tickNightmareAttack } from './attacks';
import { OMEGA_AUDIO_DATA, getOmegaTempoMs, playOmegaMusicStep, playOmegaSfx } from './audio';
import { createOmegaFloweyState, tickOmegaFlowey } from './engine';
import {
  HIJACK_STORAGE_KEY,
  MANDATORY_LAUGH_TEXT,
  beginHijack,
  clearHijackState,
  getMonologueLinesForDeathCount,
  hasActiveHijack,
  loadHijackPersist,
  markInBattle,
  renderHijack,
  resumeHijackOnBoot,
  tickHijack,
  triggerCorruptedGameOver,
  type HijackInput,
} from './hijack';
import { renderOmegaFlowey } from './renderer';
import { tickSoulMinigame } from './soulMinigames';
import { HUMAN_SOULS, type OmegaInputState, type OmegaSfxEvent } from './types';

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
      clear: () => {
        store.clear();
      },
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
    if (prev) {
      Object.defineProperty(globalThis, 'localStorage', prev);
    } else {
      delete (globalThis as { localStorage?: unknown }).localStorage;
    }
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

function emptyInput(overrides: Partial<OmegaInputState> = {}): OmegaInputState {
  return {
    axisX: 0,
    axisY: 0,
    confirmPressed: false,
    confirmHeld: false,
    cancelPressed: false,
    leftPressed: false,
    rightPressed: false,
    upPressed: false,
    downPressed: false,
    hp: 40,
    maxHp: 40,
    ...overrides,
  };
}

function emptyHijackInput(overrides: Partial<HijackInput> = {}): HijackInput {
  return {
    axisX: 0,
    axisY: 0,
    confirmPressed: false,
    cancelPressed: false,
    leftPressed: false,
    rightPressed: false,
    upPressed: false,
    downPressed: false,
    ...overrides,
  };
}

function advance(
  state: ReturnType<typeof createOmegaFloweyState>,
  seconds: number,
  input: Partial<OmegaInputState> = {},
) {
  let totalDelta = 0;
  let died = false;
  let victory = false;
  const sfx: OmegaSfxEvent[] = [];
  const steps = Math.ceil(seconds / 0.04);
  const dt = seconds / steps;
  for (let i = 0; i < steps; i++) {
    const res = tickOmegaFlowey(state, dt, emptyInput(input));
    totalDelta += res.hpDelta;
    if (res.died) died = true;
    if (res.victory) victory = true;
    sfx.push(...res.sfx);
  }
  return { totalDelta, died, victory, sfx };
}

test('all 6 Nightmare attacks spawn readable bullets and terminate cleanly', () => {
  assert.equal(NIGHTMARE_ATTACK_ORDER.length, 6);
  for (const id of NIGHTMARE_ATTACK_ORDER) {
    const s = createOmegaFloweyState();
    s.phase = 'nightmare_dodge';
    s.currentAttack = id;
    s.attackDuration = getAttackDuration(id);
    s.phaseTimer = s.attackDuration;
    s.attackWaveTimer = 0.05;
    const sfx: OmegaSfxEvent[] = [];

    for (let i = 0; i < 90; i++) {
      s.totalTime += 0.04;
      s.phaseTimer -= 0.04;
      tickNightmareAttack(s, 0.04, sfx);
    }
    assert.ok(s.bullets.length > 0, `Attack ${id} produced no bullets`);
  }
});

test('all 6 Human Soul minigames spawn distinct mechanics & green healing orbs', () => {
  assert.equal(HUMAN_SOULS.length, 6);
  for (const soul of HUMAN_SOULS) {
    const s = createOmegaFloweyState();
    s.phase = 'soul_minigame';
    s.activeSoul = soul.id;
    s.attackWaveTimer = 0.02;
    const sfx: OmegaSfxEvent[] = [];

    for (let i = 0; i < 120; i++) {
      s.totalTime += 0.04;
      tickSoulMinigame(s, soul.id, 0.04, sfx);
    }
    assert.ok(s.bullets.length > 0, `Soul ${soul.id} produced no entities`);
    assert.ok(
      s.bullets.some((b) => b.kind === 'heal_orb'),
      `Soul ${soul.id} must offer green healing orbs`,
    );
  }
});

test('save_glitch_storm triggers SAVE FILE 02 rewind midway', () => {
  const s = createOmegaFloweyState();
  s.phase = 'nightmare_dodge';
  s.currentAttack = 'save_glitch_storm';
  s.attackDuration = 6.0;
  s.phaseTimer = 6.0;
  s.attackWaveTimer = 0.05;

  advance(s, 3.3);
  assert.equal(s.saveSnapshotActive, true);
  assert.equal(s.saveRewindTriggered, true);
});

test('continuous real-time Omega Flowey loop: starts straight into dodge -> live floating AGIR!/LUTAR! -> 6 souls -> Finale (DEF 0) -> Fake Game Over -> Rebellion -> Victory', () => {
  const s = createOmegaFloweyState();
  // Must NOT open with a traditional turn menu!
  assert.equal(s.phase, 'nightmare_dodge');
  assert.equal(s.def, 999);
  assert.equal(s.musicMode, 'omega_nightmare');

  // Survive across attack boundary and confirm seamless continuous chaining (never returns to 'menu')
  advance(s, 5.8);
  assert.equal(s.phase, 'nightmare_dodge');
  assert.ok(s.turnCount >= 1, 'Attack must chain seamlessly into the next attack');

  // Trigger all 6 Soul sequences via floating AGIR! buttons mid-attack
  const getPhase = () => s.phase;
  for (let i = 0; i < 6; i++) {
    let safety = 0;
    while (getPhase() !== 'soul_intro' && safety++ < 150) {
      if (s.liveButtons.some((b) => b.kind === 'act' && b.age >= 0.2)) {
        tickOmegaFlowey(s, 0.04, emptyInput({ confirmPressed: true }));
      } else {
        tickOmegaFlowey(s, 0.04, emptyInput());
      }
    }
    assert.equal(getPhase(), 'soul_intro', `Soul ${i + 1} must trigger via live AGIR! button`);
    assert.equal(s.musicMode, 'omega_soul_box');
    advance(s, 1.8);
    assert.equal(getPhase(), 'soul_minigame');
    advance(s, 5.6);
    assert.equal(getPhase(), 'soul_break');
    assert.equal(s.soulsFreed.length, i + 1);
    advance(s, 2.1);

    if (i < 5) {
      // After freeing souls 1–5, MUST return directly to continuous nightmare_dodge (NO menu!)
      assert.equal(getPhase(), 'nightmare_dodge');
    }
  }

  // All 6 souls freed -> Finale Transition -> DEF dropped to 0!
  assert.equal(s.finaleActive, true);
  assert.equal(s.def, 0);
  assert.equal(s.phase, 'finale_transition');
  assert.equal(s.musicMode, 'omega_finale');
  advance(s, 2.6);
  assert.equal(s.phase, 'finale_dodge');

  // Trigger live floating LUTAR! buttons in Finale until Flowey hits 0 -> Fake Game Over!
  let safety = 0;
  while (!s.fakeGameOverTriggered && safety++ < 400) {
    if (s.liveButtons.some((b) => b.kind === 'fight' && b.age >= 0.2)) {
      tickOmegaFlowey(s, 0.04, emptyInput({ confirmPressed: true }));
    } else {
      tickOmegaFlowey(s, 0.04, emptyInput());
    }
  }
  assert.equal(s.fakeGameOverTriggered, true);
  assert.equal(s.phase, 'fake_gameover');
  assert.equal(s.musicMode, 'none');

  // Fake Game Over -> 6-Soul Rebellion -> Final Blow Menu -> Victory!
  advance(s, 2.8);
  assert.equal(s.phase, 'soul_rebellion');
  assert.equal(s.musicMode, 'omega_finale');
  advance(s, 2.6);
  assert.equal(s.phase, 'final_blow_menu');
  assert.equal(s.hp, 1);

  tickOmegaFlowey(s, 0.016, emptyInput({ confirmPressed: true }));
  assert.equal(s.phase, 'defeat_anim');
  assert.equal(s.hp, 0);
  assert.equal(s.lastDamage, 999999);

  const end = advance(s, 2.6);
  assert.equal(end.victory, true);
  assert.equal(s.phase, 'victory');
});

test('cyan still rule & orange moving rule prevent unfair damage', () => {
  // Cyan knife: standing still takes 0 damage
  const sc = createOmegaFloweyState();
  sc.phase = 'soul_minigame';
  sc.activeSoul = 'cyan';
  sc.soulX = 160;
  sc.soulY = 148;
  sc.bullets.push({
    id: 1,
    kind: 'cyan_knife',
    x: 160,
    y: 148,
    vx: 0,
    vy: 0,
    w: 120,
    h: 10,
    r: 5,
    damage: 8,
    color: '#4de8ff',
    rule: 'still',
    age: 0.5,
    maxAge: 2,
    delay: 0.1,
  });
  const resStill = tickOmegaFlowey(sc, 0.016, emptyInput({ hp: 40, maxHp: 40 }));
  assert.equal(resStill.hpDelta, 0);

  // Orange wave: moving takes 0 damage
  const so = createOmegaFloweyState();
  so.phase = 'soul_minigame';
  so.activeSoul = 'orange';
  so.soulX = 160;
  so.soulY = 148;
  so.bullets.push({
    id: 2,
    kind: 'orange_wave',
    x: 160,
    y: 148,
    vx: 0,
    vy: 0,
    w: 20,
    h: 90,
    r: 8,
    damage: 8,
    color: '#ff962e',
    rule: 'move',
    age: 0.5,
    maxAge: 2,
    delay: 0.1,
  });
  const resMove = tickOmegaFlowey(so, 0.016, emptyInput({ axisX: 1, hp: 40, maxHp: 40 }));
  assert.equal(resMove.hpDelta, 0);
});

test('hijack 5-stage sequence: crash -> corrupted intro -> flowey world menu (VOLTAR locked) -> void walk -> save shatter -> monologue -> continuous battle', () => {
  withMockLocalStorage((store) => {
    store.set('shatteredtale_real_save_slot_0', '{"lv":12,"gold":420}');

    const rt = beginHijack();
    assert.equal(rt.phase, 'crash_shutdown');
    assert.equal(hasActiveHijack(), true);
    assert.deepEqual(Array.from(store.keys()).sort(), [
      HIJACK_STORAGE_KEY,
      'shatteredtale_real_save_slot_0',
    ]);

    // Stage 1 -> Stage 2 (corrupted_intro)
    for (let i = 0; i < 60; i++) tickHijack(rt, 0.05, emptyHijackInput());
    assert.equal(rt.phase, 'corrupted_intro');

    // Stage 2 -> Stage 3 (flowey_world_menu)
    for (let i = 0; i < 160; i++) tickHijack(rt, 0.05, emptyHijackInput());
    assert.equal(rt.phase, 'flowey_world_menu');

    // Trying to choose VOLTAR MUST refuse and stay locked!
    tickHijack(rt, 0.016, emptyHijackInput({ rightPressed: true }));
    assert.equal(rt.menuChoice, 1);
    const refuseSfx = tickHijack(rt, 0.016, emptyHijackInput({ confirmPressed: true }));
    assert.equal(rt.phase, 'flowey_world_menu');
    assert.ok(rt.refuseText.length > 0);
    assert.ok(refuseSfx.includes('laugh'));

    // Choose PROSSEGUIR -> Stage 4 (void_walk)
    tickHijack(rt, 0.016, emptyHijackInput({ leftPressed: true }));
    assert.equal(rt.menuChoice, 0);
    tickHijack(rt, 0.016, emptyHijackInput({ confirmPressed: true }));
    assert.equal(rt.phase, 'void_walk');

    // Walk protagonist north toward the SAVE Point at (160, 96)
    for (let i = 0; i < 22; i++) {
      tickHijack(rt, 0.05, emptyHijackInput({ axisY: -1 }));
    }
    assert.equal(rt.saveNear, true);

    // Interact with SAVE Point -> save_shatter with shards!
    tickHijack(rt, 0.016, emptyHijackInput({ confirmPressed: true }));
    assert.equal(rt.phase, 'save_shatter');
    assert.ok(rt.shards.length > 10);

    // Stage 4 -> Stage 5 (monologue)
    for (let i = 0; i < 50; i++) tickHijack(rt, 0.05, emptyHijackInput());
    assert.equal(rt.phase, 'monologue');
    assert.equal(loadHijackPersist().stage, 'monologue');

    // Advance through every monologue line -> startBattleNow
    let safety = 0;
    while (!rt.startBattleNow && safety++ < 40) {
      tickHijack(rt, 0.05, emptyHijackInput({ confirmPressed: true }));
    }
    assert.equal(rt.startBattleNow, true);
    assert.equal(rt.phase, 'ready_for_battle');
    assert.equal(loadHijackPersist().stage, 'in_battle');
    assert.equal(hasActiveHijack(), true);

    // Real save slot remained completely untouched!
    assert.equal(store.get('shatteredtale_real_save_slot_0'), '{"lv":12,"gold":420}');
  });
});

test('hijack death persistence: corrupted Game Over laugh wall -> dead crash -> reopen jumps straight to monologue with incremented deathCount until victory clears lock', () => {
  withMockLocalStorage(() => {
    beginHijack();
    markInBattle();

    // First death -> corrupted_gameover
    const dead = triggerCorruptedGameOver();
    assert.equal(dead.phase, 'corrupted_gameover');
    assert.equal(dead.deathCount, 1);
    assert.equal(loadHijackPersist().stage, 'dead_reboot');

    // Advance until laugh wall reveals verbatim MANDATORY_LAUGH_TEXT
    for (let i = 0; i < 70; i++) tickHijack(dead, 0.05, emptyHijackInput());
    assert.ok(dead.laughReveal > 0.75);

    const drawnTexts: string[] = [];
    const spyCtx = new Proxy(
      {
        createLinearGradient: () => ({ addColorStop() {} }),
        fillText: (text: string) => {
          drawnTexts.push(text);
        },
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
    renderHijack(spyCtx, dead, 3.5);
    assert.ok(drawnTexts.length > 0);
    assert.ok(drawnTexts[0].startsWith(MANDATORY_LAUGH_TEXT.slice(0, 42)));

    // Finish laugh wall -> dead_crash_shutdown
    for (let i = 0; i < 30; i++) tickHijack(dead, 0.05, emptyHijackInput());
    assert.equal(dead.phase, 'dead_crash_shutdown');

    // Simulated reopen/refresh after death -> jumps STRAIGHT to monologue!
    const reopened = resumeHijackOnBoot();
    assert.ok(reopened !== null);
    assert.equal(reopened!.phase, 'monologue');
    assert.equal(reopened!.deathCount, 1);
    assert.deepEqual(reopened!.lines, getMonologueLinesForDeathCount(1));

    // Reloading mid-battle also jumps straight back to monologue (escape blocked!)
    markInBattle();
    const midBattleReload = resumeHijackOnBoot();
    assert.ok(midBattleReload !== null);
    assert.equal(midBattleReload!.phase, 'monologue');
    assert.equal(hasActiveHijack(), true);

    // Second death increments deathCount to 2
    const dead2 = triggerCorruptedGameOver();
    assert.equal(dead2.deathCount, 2);

    // Defeating Omega Flowey clears lock cleanly!
    clearHijackState();
    assert.equal(hasActiveHijack(), false);
    assert.equal(resumeHijackOnBoot(), null);
  });
});

test('Flowey pre-battle monologue evolves across deathCount 0, 1, 2, 3, 4, 5, 6, 7, 8', () => {
  const openings = new Set<string>();
  for (let d = 0; d <= 8; d++) {
    const lines = getMonologueLinesForDeathCount(d);
    assert.ok(lines.length >= 4, `deathCount=${d} should have at least 4 lines`);
    openings.add(lines[0]);
  }
  assert.equal(openings.size, 9, 'Every deathCount 0..8 must have a distinct opening line');
  assert.notEqual(
    getMonologueLinesForDeathCount(7)[1],
    getMonologueLinesForDeathCount(8)[1],
    '7+ deaths must alternate follow-up dialogue lines',
  );
});

test('MANDATORY_LAUGH_TEXT matches exact required sequence verbatim', () => {
  const expected =
    'HAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHA';
  assert.equal(MANDATORY_LAUGH_TEXT, expected);
});

test('Omega Flowey audio engine plays all 3 movements and 15 SFX cleanly with zero NaN', () => {
  for (const list of [
    OMEGA_AUDIO_DATA.NIGHTMARE_LEAD,
    OMEGA_AUDIO_DATA.NIGHTMARE_CHOIR,
    OMEGA_AUDIO_DATA.NIGHTMARE_BASS,
    OMEGA_AUDIO_DATA.FINALE_LEAD,
    OMEGA_AUDIO_DATA.FINALE_HARMONY,
    OMEGA_AUDIO_DATA.FINALE_BASS,
  ]) {
    for (const f of list) {
      assert.ok(Number.isFinite(f) && f >= 0, `Invalid freq in audio data: ${String(f)}`);
    }
  }

  let scheduled = 0;
  const makeParam = () => ({
    setValueAtTime(v: number) {
      assert.ok(Number.isFinite(v), `Non-finite param ${v}`);
      scheduled++;
    },
    exponentialRampToValueAtTime(v: number) {
      assert.ok(Number.isFinite(v), `Non-finite ramp ${v}`);
    },
  });
  const mockCtx = {
    currentTime: 1.0,
    sampleRate: 44100,
    createOscillator: () => ({
      type: 'sine',
      frequency: makeParam(),
      detune: makeParam(),
      connect() {},
      start() {},
      stop() {},
    }),
    createGain: () => ({ gain: makeParam(), connect() {} }),
    createBiquadFilter: () => ({ type: 'lowpass', frequency: makeParam(), connect() {} }),
    createBuffer: (_c: number, len: number) => ({ sampleRate: 44100, getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => ({ buffer: null, connect() {}, start() {}, stop() {} }),
  } as unknown as AudioContext;
  const dest = {} as AudioNode;

  for (const mode of ['omega_nightmare', 'omega_soul_box', 'omega_finale'] as const) {
    assert.ok(getOmegaTempoMs(mode, 3) >= 85);
    playOmegaMusicStep(mockCtx, dest, mode, 0, 'cyan', 0);
    playOmegaMusicStep(mockCtx, dest, mode, 15, 'yellow', 5);
  }
  const sfxList: OmegaSfxEvent[] = [
    'laugh', 'save_glitch', 'bomb_tick', 'bomb_boom', 'soul_break', 'soul_heal',
    'fake_crash', 'gun_shot', 'final_shatter', 'hit', 'slash', 'menu_move',
    'confirm', 'shield_block', 'jump',
  ];
  for (const sfx of sfxList) playOmegaSfx(mockCtx, dest, sfx);
  assert.ok(scheduled > 40);
});

test('renderOmegaFlowey and renderHijack execute cleanly across every phase without throwing', () => {
  const ctx = createMockCtx();

  const phases = [
    'intro', 'menu', 'fight_timing', 'fight_anim', 'nightmare_dodge',
    'soul_intro', 'soul_minigame', 'soul_break', 'finale_transition',
    'finale_dodge', 'final_blow_menu', 'fake_gameover', 'soul_rebellion', 'defeat_anim',
  ] as const;

  for (const p of phases) {
    const s = createOmegaFloweyState();
    s.phase = p;
    if (p === 'soul_minigame') s.activeSoul = 'green';
    if (p === 'nightmare_dodge' || p === 'finale_dodge') {
      s.liveButtons.push({
        id: 1,
        kind: p === 'finale_dodge' ? 'fight' : 'act',
        label: p === 'finale_dodge' ? 'LUTAR!' : 'AGIR!',
        x: 60,
        y: 160,
        w: 54,
        h: 16,
        age: 0.8,
        maxAge: 4.2,
        color: p === 'finale_dodge' ? '#ff962e' : '#44e86a',
        pulse: 1.5,
      });
    }
    if (p === 'finale_dodge' || p === 'finale_transition') {
      s.finaleActive = true;
      s.soulsFreed = HUMAN_SOULS.map((x) => x.id);
    }
    renderOmegaFlowey(ctx, s, 32, 40, 2.5);
  }

  withMockLocalStorage(() => {
    const hijackPhases = [
      'crash_shutdown',
      'corrupted_intro',
      'flowey_world_menu',
      'void_walk',
      'save_shatter',
      'monologue',
      'corrupted_gameover',
      'dead_crash_shutdown',
      'ready_for_battle',
    ] as const;

    for (const hp of hijackPhases) {
      const rt = beginHijack();
      rt.phase = hp;
      rt.timer = 1.2;
      rt.introStep = 3;
      rt.refuseText = 'ARQUIVO ORIGINAL NÃO ENCONTRADO.';
      rt.laughReveal = hp === 'corrupted_gameover' ? 0.85 : 0;
      renderHijack(ctx, rt, 3.0);
    }
  });
});

test('Omega Flowey reimagination leaves base V4.2 untouched', () => {
  const v42 = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html'),
    'utf8',
  );
  assert.ok(v42.includes('hp:520,maxHp:520'), 'Original V4.2 HTML must stay untouched');
});
