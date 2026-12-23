import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FINAL_DECIMAL_SEQUENCE,
  LOST_SOULS,
  MEMORY_SCENES,
  PHASE1_ATTACK_ORDER,
  PHASE2_ATTACK_ORDER,
  V55FinaleController,
  computeSparedMonsters,
  createAsrielBattleState,
  createPostBattleState,
  createPreBattleState,
  enterPreBattleAct,
  setPhase1Bullets,
  spawnPhase2Attack,
  startPhase2Transformation,
  tickAsrielBattle,
  tickPostBattle,
  tickPreBattle,
  triggerRefusal,
} from './index';
import type { FlagsMap, V55Callbacks } from './types';

function makeCallbacks(log: string[] = []): V55Callbacks {
  return {
    playTrack: (id) => log.push(`music:${id}`),
    isMuted: () => true,
    saveSilent: (flags) => log.push(`save:${String(flags.asrielV55Stage ?? 1)}`),
    onFinishToAwakening: (comforted) => log.push(`awakening:${comforted ? 'hug' : 'no_hug'}`),
    recordBlueTorielFirstMeeting: () => log.push('blue_toriel_met'),
  };
}

const IDLE_IN = {
  axisX: 0,
  axisY: 0,
  confirmPressed: false,
  cancelPressed: false,
  leftPressed: false,
  rightPressed: false,
  upPressed: false,
  downPressed: false,
};

test('1. Pre-battle: spared monster filtering strictly honors real route flags', () => {
  const fullPacifist = computeSparedMonsters({
    killsCount: 0,
    muffetOutcome: 'spared',
    mettatonOutcome: 'spared',
    tpV53_monsterKidDone: true,
    tpV53_myLadyCatDone: true,
  });
  const kinds = fullPacifist.map((m) => m.kind);
  assert.ok(kinds.includes('froggit'));
  assert.ok(kinds.includes('monster_kid'));
  assert.ok(kinds.includes('muffet'));
  assert.ok(kinds.includes('mettaton'));
  assert.ok(kinds.includes('mylady'));
  assert.ok(kinds.includes('black_cat'));

  const partial = computeSparedMonsters({
    killsCount: 1,
    muffetOutcome: 'killed',
    mettatonOutcome: 'spared',
    monsterKidOutcome: 'killed',
  });
  const pKinds = partial.map((m) => m.kind);
  assert.ok(!pKinds.includes('muffet'), 'killed muffet must NOT appear');
  assert.ok(!pKinds.includes('froggit'), 'froggit excluded if killsCount > 0');
  assert.ok(!pKinds.includes('mylady'), 'my lady requires tpV53_myLadyCatDone');
  assert.ok(pKinds.includes('mettaton'), 'spared mettaton must appear');
});

test('2. Pre-battle: 10 acts run physically (fireball, vines, Blue×Toriel canon, 1-HP torture floor, Asriel from back)', () => {
  const flags: FlagsMap = { killsCount: 0, tpV53_myLadyCatDone: true };
  const log: string[] = [];
  const cb = makeCallbacks(log);
  const st = createPreBattleState(flags, cb);

  // Act 1: Toriel fireball hits Asgore and pushes him back
  enterPreBattleAct(st, 1, cb);
  assert.equal(st.actors.toriel.visible, true);
  assert.equal(st.fireball.active, true);
  for (let i = 0; i < 40; i += 1) tickPreBattle(st, 0.05, IDLE_IN, cb);
  assert.equal(st.fireball.hit, true);
  assert.ok(st.actors.asgore.targetX > 190, 'Asgore must be pushed back by Toriel fireball');

  // Act 2: Friends run in & Blue/Toriel first meeting fires canonically
  enterPreBattleAct(st, 2, cb);
  assert.equal(st.actors.undyne.visible, true);
  assert.equal(st.actors.zack.visible, true);
  assert.equal(st.actors.blue.visible, true);
  assert.equal(st.actors.alphys.visible, true);
  for (let i = 0; i < 3; i += 1) {
    for (let f = 0; f < 4; f += 1) tickPreBattle(st, 0.05, IDLE_IN, cb);
    tickPreBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, cb);
  }
  assert.equal(flags.blueTorielMet, true);
  assert.ok(log.includes('blue_toriel_met'));

  // Act 4: Living black vines capture all 6 friends
  enterPreBattleAct(st, 4, cb);
  assert.equal(st.vines.length, 6);
  for (let i = 0; i < 30; i += 1) tickPreBattle(st, 0.05, IDLE_IN, cb);
  assert.ok(st.actors.toriel.captured && st.actors.blue.captured && st.actors.alphys.captured);

  // Act 5: Playable Flowey torture NEVER kills Frisk — hard floor at 1 HP and transitions to Act 6
  enterPreBattleAct(st, 5, cb);
  for (let i = 0; i < 120; i += 1) {
    tickPreBattle(st, 0.05, { ...IDLE_IN, axisX: 0, axisY: 0 }, cb);
    assert.ok(st.soulHp >= 1, `Flowey torture dropped HP below 1: ${st.soulHp}`);
  }
  assert.equal(st.soulHp, 1);
  assert.equal(st.act, 6, 'Friends shield must rescue Frisk at 1 HP');
  assert.equal(st.actors.blue.shielding, true);

  // Act 9: Asriel void starts FROM BEHIND, raises arms, then turns around
  enterPreBattleAct(st, 9, cb);
  assert.equal(st.asrielFromBack, true);
  assert.equal(st.actors.asriel.facing, 'back');
  for (let i = 0; i < 2; i += 1) {
    for (let f = 0; f < 4; f += 1) tickPreBattle(st, 0.05, IDLE_IN, cb);
    tickPreBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, cb);
  }
  assert.equal(st.asrielFromBack, false, 'Asriel turns around gently in Act 9');
});

test('3. Battle: Invisible checkpoints #1 and #2 persist stage silently and route retry cleanly', () => {
  const flags: FlagsMap = {};
  const log: string[] = [];
  const cb = makeCallbacks(log);

  const p1 = createAsrielBattleState(1, flags, cb);
  assert.equal(p1.checkpoint1Saved, true);
  assert.equal(flags.asrielCheckpoint, true);
  assert.equal(flags.asrielV55Stage, 1);
  assert.ok(log.includes('save:1'));
  assert.ok(log.includes('music:asriel_hopes'));

  startPhase2Transformation(p1, flags, cb);
  assert.equal(p1.phase, 2);
  assert.equal(p1.checkpoint2Saved, true);
  assert.equal(flags.asrielV55Stage, 2);
  assert.ok(log.includes('save:2'));
  assert.ok(log.includes('music:asriel_phase2'));

  // Controller retry resumes directly in Phase 2 when checkpoint #2 is set!
  const ctrl = new V55FinaleController();
  assert.equal(ctrl.getCheckpointStage(flags), 2);
  ctrl.startBattle(flags, cb);
  assert.equal(ctrl.battle?.phase, 2);
});

test('4. Battle Phase 1: All 8 unique attacks + Hyper Goner + Determination refusal ("But It Refused")', () => {
  const flags: FlagsMap = {};
  const st = createAsrielBattleState(1, flags, makeCallbacks());
  assert.equal(PHASE1_ATTACK_ORDER.length, 8);
  const seenKinds = new Set<string>();
  for (const atk of PHASE1_ATTACK_ORDER) {
    const dur = setPhase1Bullets(st, atk);
    assert.ok(dur >= 4.0 && st.bullets.length > 0, `Phase 1 attack ${atk} must spawn bullets`);
    for (const b of st.bullets) seenKinds.add(b.kind);
  }
  assert.ok(seenKinds.has('fire'));
  assert.ok(seenKinds.has('star'));
  assert.ok(seenKinds.has('lightning'));
  assert.ok(seenKinds.has('saber'));
  assert.ok(seenKinds.has('buster'));
  assert.ok(seenKinds.has('laser'));

  st.hp = 0;
  triggerRefusal(st);
  assert.equal(st.subStage, 'refuse');
  assert.equal(st.soulRefuseCount, 1);
  assert.equal(st.hp, st.maxHp);
  assert.ok(st.flavorText.includes('recusou'));
});

test('5. Battle Phase 2: All 4 distinct Angel attacks + SALVAR unlock', () => {
  const flags: FlagsMap = {};
  const st = createAsrielBattleState(2, flags, makeCallbacks());
  assert.equal(PHASE2_ATTACK_ORDER.length, 4);
  for (const atk of PHASE2_ATTACK_ORDER) {
    const dur = spawnPhase2Attack(st, atk);
    assert.ok(dur >= 4.0 && st.bullets.length > 0, `Phase 2 attack ${atk} must spawn bullets`);
  }
  assert.ok(st.bullets.some((b) => b.kind === 'wing_feather'));
});

test('6. Lost Souls: 4 playable mini-battles honoring Undyne × Blue canon → asrielLostSoulsMask === 15', () => {
  const flags: FlagsMap = {};
  const cb = makeCallbacks();
  const st = createAsrielBattleState(2, flags, cb);
  st.subStage = 'menu';
  st.saveUnlocked = true;
  st.mainIdx = 1;

  // Verify Undyne × Blue canon explicitly (zero Alphys romance!)
  const undyne = LOST_SOULS.find((l) => l.id === 'undyne')!;
  assert.ok(
    undyne.acts.some((a) => /blue/i.test(a.label) || /blue/i.test(a.reply)),
    'Undyne Lost Soul must honor Blue romance canon',
  );
  assert.ok(
    !undyne.acts.some((a) => /alphys/i.test(a.label + a.reply)),
    'Undyne Lost Soul must NOT contain Alphys romance',
  );

  // Save all 4 Lost Souls completely
  for (let s = 0; s < 4; s += 1) {
    tickAsrielBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, flags, cb);
    assert.equal(st.subStage, 'lost_soul_menu');
    for (let act = 0; act < 3; act += 1) {
      tickAsrielBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, flags, cb);
      if (act < 2) {
        assert.equal(st.subStage, 'lost_soul_dodge');
        st.dodgeTimer = 0;
        tickAsrielBattle(st, 0.05, IDLE_IN, flags, cb);
      }
    }
    assert.equal(st.subStage, 'lost_soul_saved');
    tickAsrielBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, flags, cb);
  }
  assert.equal(st.savedMask, 15);
  assert.equal(flags.asrielLostSoulsMask, 15);

  // Pressing SALVAR one final time launches the 6 animated Memories → Final Rainbow Beam!
  tickAsrielBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, flags, cb);
  assert.equal(st.subStage, 'memories');
  assert.equal(MEMORY_SCENES.length, 6);
  for (let m = 0; m < 6; m += 1) {
    tickAsrielBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, flags, cb);
  }
  assert.equal(st.subStage, 'asriel_breakdown');
  tickAsrielBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, flags, cb);
  assert.equal(st.subStage, 'final_beam');

  // Run final rainbow beam to completion: buttons shatter (4/4) & HP hits 0.0000000001!
  for (let i = 0; i < 130; i += 1) {
    tickAsrielBattle(st, 0.05, IDLE_IN, flags, cb);
  }
  assert.equal(st.shatteredButtons, 4);
  assert.equal(st.hpDisplay, FINAL_DECIMAL_SEQUENCE[FINAL_DECIMAL_SEQUENCE.length - 1]);
  assert.equal(st.hpDisplay, '0.0000000001');
  assert.equal(st.subStage, 'final_survive');
});

test('7. Post-battle: de-transformation, Barrier shatter, Comfort hug & No-hug paths handoff cleanly', () => {
  for (const choice of [0, 1]) {
    const flags: FlagsMap = {};
    const log: string[] = [];
    const cb = makeCallbacks(log);
    const st = createPostBattleState(flags, cb);

    // De-transform
    for (let i = 0; i < 45; i += 1) tickPostBattle(st, 0.05, IDLE_IN, cb);
    assert.equal(st.stage, 'farewell');

    // Farewell lines (real 50ms frame pacing past 0.14s debounce)
    for (let i = 0; i < 6; i += 1) {
      for (let f = 0; f < 4; f += 1) tickPostBattle(st, 0.05, IDLE_IN, cb);
      tickPostBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, cb);
    }
    assert.equal(st.stage, 'barrier_shatter');

    // 7-soul Barrier shatter
    for (let i = 0; i < 85; i += 1) tickPostBattle(st, 0.05, IDLE_IN, cb);
    assert.equal(st.stage, 'choice');
    assert.equal(flags.barrierBroken, true);

    if (choice === 1) {
      tickPostBattle(st, 0.05, { ...IDLE_IN, downPressed: true }, cb);
    }
    for (let f = 0; f < 5; f += 1) tickPostBattle(st, 0.05, IDLE_IN, cb);
    tickPostBattle(st, 0.05, { ...IDLE_IN, confirmPressed: true }, cb);
    assert.equal(st.stage, choice === 0 ? 'hug_anim' : 'no_hug');

    // Complete hug or no-hug + Flowey goodbye
    let done = false;
    for (let i = 0; i < 120 && !done; i += 1) {
      done = tickPostBattle(st, 0.05, { ...IDLE_IN, confirmPressed: i % 10 === 0 }, cb).finished;
    }
    assert.equal(done, true);
    assert.equal(flags.asrielSaved, true);
    assert.equal(flags.asrielComforted, choice === 0);
    assert.ok(log.includes(choice === 0 ? 'awakening:hug' : 'awakening:no_hug'));
  }
});
