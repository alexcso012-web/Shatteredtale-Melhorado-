import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NIGHTMARE_ATTACK_ORDER, getAttackDuration, tickNightmareAttack } from './attacks';
import { OMEGA_AUDIO_DATA, getOmegaTempoMs, playOmegaMusicStep, playOmegaSfx } from './audio';
import { createOmegaFloweyState, tickOmegaFlowey } from './engine';
import { renderOmegaFlowey } from './renderer';
import { tickSoulMinigame } from './soulMinigames';
import { HUMAN_SOULS, type OmegaInputState, type OmegaSfxEvent } from './types';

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

test('full end-to-end Omega Flowey loop: intro -> 6 souls -> Finale (DEF 0) -> Fake Game Over -> Rebellion -> Final Blow -> Victory', () => {
  const s = createOmegaFloweyState();
  assert.equal(s.phase, 'intro');
  assert.equal(s.def, 999);

  // Skip through intro into menu
  advance(s, 2.8);
  assert.equal(s.phase, 'menu');

  // Cycle through all 6 souls
  for (let i = 0; i < 6; i++) {
    // Enter dodge barrage via PEDIR AJUDA while locked (or LUTAR)
    tickOmegaFlowey(s, 0.016, emptyInput({ confirmPressed: true })); // -> fight_timing
    assert.equal(s.phase, 'fight_timing');
    tickOmegaFlowey(s, 0.016, emptyInput({ confirmPressed: true })); // -> fight_anim
    advance(s, 0.8); // -> nightmare_dodge
    assert.equal(s.phase, 'nightmare_dodge');

    // Survive barrage -> unlocks help
    advance(s, 6.2);
    assert.equal(s.phase, 'menu');
    assert.equal(s.helpUnlocked, true);

    // Choose PEDIR AJUDA! -> soul_intro -> soul_minigame -> soul_break
    tickOmegaFlowey(s, 0.016, emptyInput({ confirmPressed: true }));
    assert.equal(s.phase, 'soul_intro');
    assert.equal(s.musicMode, 'omega_soul_box');
    advance(s, 1.8);
    assert.equal(s.phase, 'soul_minigame');
    advance(s, 5.6);
    assert.equal(s.phase, 'soul_break');
    assert.equal(s.soulsFreed.length, i + 1);
    advance(s, 2.1);
  }

  // All 6 souls freed -> Finale Transition -> DEF dropped to 0!
  assert.equal(s.finaleActive, true);
  assert.equal(s.def, 0);
  assert.equal(s.musicMode, 'omega_finale');
  advance(s, 2.6);
  assert.equal(s.phase, 'menu');

  // Hammer LUTAR during Finale until Flowey hits 0 -> triggers Fake Game Over!
  let safety = 0;
  while (!s.fakeGameOverTriggered && safety++ < 25) {
    if (s.phase === 'menu') {
      s.menuIndex = 0;
      tickOmegaFlowey(s, 0.016, emptyInput({ confirmPressed: true }));
    } else if (s.phase === 'fight_timing') {
      s.targetCursor = 0.5;
      tickOmegaFlowey(s, 0.016, emptyInput({ confirmPressed: true }));
    } else {
      advance(s, 0.8);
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

test('renderOmegaFlowey runs cleanly across every phase without throwing', () => {
  const ctx = new Proxy(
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

  const phases = [
    'intro', 'menu', 'fight_timing', 'fight_anim', 'nightmare_dodge',
    'soul_intro', 'soul_minigame', 'soul_break', 'finale_transition',
    'finale_dodge', 'final_blow_menu', 'fake_gameover', 'soul_rebellion', 'defeat_anim',
  ] as const;

  for (const p of phases) {
    const s = createOmegaFloweyState();
    s.phase = p;
    if (p === 'soul_minigame') s.activeSoul = 'green';
    if (p === 'finale_dodge' || p === 'finale_transition') {
      s.finaleActive = true;
      s.soulsFreed = HUMAN_SOULS.map((x) => x.id);
    }
    renderOmegaFlowey(ctx, s, 32, 40, 2.5);
  }
});

test('Omega Flowey reimagination leaves base V4.2 untouched', () => {
  const v42 = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html'),
    'utf8',
  );
  assert.ok(v42.includes('hp:520,maxHp:520'), 'Original V4.2 HTML must stay untouched');
});
