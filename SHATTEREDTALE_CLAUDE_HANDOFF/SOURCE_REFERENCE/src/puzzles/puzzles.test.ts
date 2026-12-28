import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  createInitialSpinDemoState,
  getSpinFacing,
  getZackGauntletDialogue,
  getZackIcePuzzleDialogue,
  startZackDemo,
  stepZackDemo,
} from './zackPuzzles';
import {
  getSecurityScannerX,
  getSteamJetState,
  stepHotlandPuzzle,
  VENT_CORRIDOR_JETS,
} from './hotlandPuzzles';
import {
  isChaseRoomId,
  startChaseForRoom,
  stepUndyneChase,
} from './undyneChase';
import {
  advanceDeathPrompt,
  createDeathSequence,
  stepDeathSequence,
} from '../death/deathSequence';

test('Zack Snowdin ice puzzle produces distinct multi-choice dialogues and genocide tone shift', () => {
  const pac = getZackIcePuzzleDialogue({ snowdinKillsCount: 0, icePuzzleSolved: false }, 'pacifist', 0);
  assert.equal(pac.length, 1);
  assert.ok(pac[0].choices && pac[0].choices.length === 4);
  const labels = pac[0].choices!.map((c) => c.label);
  assert.ok(labels.some((l) => /repetir/i.test(l)));
  assert.ok(labels.some((l) => /contornar/i.test(l)));
  assert.ok(labels.some((l) => /blue/i.test(l)));

  const gen = getZackIcePuzzleDialogue({ snowdinKillsCount: 4, icePuzzleSolved: false }, 'genocide', 0);
  assert.equal(gen[0].choices, undefined, 'Genocide route must stay tense without goofy choices');
});

test('Zack spinning demo accelerates, transitions to dizzy phase, and terminates cleanly', () => {
  let state = createInitialSpinDemoState();
  state = startZackDemo(state, 'snowdin_ice_puzzle', 'spin_demo', 336, 56, 56, 192);
  assert.equal(state.active, true);
  assert.equal(state.repeatCount, 1);

  let sawSpin = false;
  let sawDizzy = false;
  for (let i = 0; i < 90; i++) {
    state = stepZackDemo(state, 0.05);
    if (state.spinAngle > 10) sawSpin = true;
    if (state.dizzyPhase > 0) sawDizzy = true;
  }
  assert.ok(sawSpin, 'Spinning demo should accumulate noticeable rotation');
  assert.ok(sawDizzy, 'Spinning demo should transition to dizzy recovery');
  assert.equal(state.active, false, 'Spinning demo must finish cleanly without hanging');

  assert.equal(getSpinFacing(0), 'down');
  assert.equal(getSpinFacing(Math.PI / 2 + 0.1), 'right');
  assert.equal(getSpinFacing(Math.PI + 0.1), 'up');
  assert.equal(getSpinFacing((Math.PI * 3) / 2 + 0.1), 'left');
});

test('Zack patrol gauntlet includes Guard Stamp alternative completion choice', () => {
  const dlg = getZackGauntletDialogue({ zackGauntletSolved: false }, 'neutral');
  assert.ok(dlg[0].choices && dlg[0].choices.length === 3);
  const stampChoice = dlg[0].choices!.find((c) => /cão/i.test(c.label));
  assert.ok(stampChoice, 'Should offer funny guard-dog alternate choice');
  assert.ok(stampChoice!.reply.some((line) => line.onCompleteAction === 'st_zack_gauntlet_bypass'));
});

test('Hotland steam vents cycle cleanly and push only while active and unsolved', () => {
  const jet = VENT_CORRIDOR_JETS[0];
  assert.equal(getSteamJetState(jet, 0.1), 'warn');
  assert.equal(getSteamJetState(jet, 0.9), 'active');
  assert.equal(getSteamJetState(jet, 2.5), 'idle');

  const hit = stepHotlandPuzzle('hotland_vent_corridor', jet.x + 4, jet.y + 30, { ventPuzzleSolved: false }, 0.9, 0.016);
  assert.ok(hit.pushX < 0, 'Active steam jet should nudge player backward');
  assert.equal(hit.sfx, 'steam');

  const solved = stepHotlandPuzzle('hotland_vent_corridor', jet.x + 4, jet.y + 30, { ventPuzzleSolved: true }, 0.9, 0.016);
  assert.equal(solved.pushX, 0, 'Solved corridor must disable steam hazards');
});

test('Hotland conveyors drift in opposite directions and security laser sweeps cleanly', () => {
  const upper = stepHotlandPuzzle('hotland_conveyor_puzzle', 140, 60, { hotlandConveyorSolved: false }, 1.0, 0.04);
  const lower = stepHotlandPuzzle('hotland_conveyor_puzzle', 140, 186, { hotlandConveyorSolved: false }, 1.0, 0.04);
  assert.ok(upper.pushX > 0, 'Upper belt pushes right');
  assert.ok(lower.pushX < 0, 'Lower belt pushes left');

  const lx = getSecurityScannerX(0.5);
  assert.ok(lx >= 132 && lx <= 258, 'Scanner laser stays inside corridor bounds');
  const zap = stepHotlandPuzzle(
    'hotland_security_gauntlet',
    lx - 8,
    110,
    { hlSecuritySolved: false, hlSecuritySensorOff: false },
    0.5,
    0.016,
  );
  assert.equal(zap.sfx, 'zap');
});

test('Undyne mandatory chase activates on all 4 rooms, telegraphs spears, and kills fairly at 0 HP', () => {
  const chaseIds = [
    'waterfall_chase_crystals',
    'waterfall_chase_platforms',
    'waterfall_chase_bridge',
    'waterfall_chase_ravine',
  ] as const;
  for (const id of chaseIds) {
    assert.equal(isChaseRoomId(id), true);
    const ch = startChaseForRoom(id, 140, 118, false);
    assert.equal(ch.active, true);
    if (id === 'waterfall_chase_platforms') {
      assert.equal(ch.planks.length, 4);
    }
  }

  // Verify spears spawn in telegraph mode first before becoming active
  const ch = startChaseForRoom('waterfall_chase_bridge', 140, 118, false);
  let spawnedTelegraphed = false;
  for (let i = 0; i < 40; i++) {
    stepUndyneChase(ch, 160, 118, 20, 0.04);
    if (ch.spears.some((s) => !s.active && s.warnTimer > 0)) {
      spawnedTelegraphed = true;
      break;
    }
  }
  assert.ok(spawnedTelegraphed, 'Spears must display warning telegraph before turning lethal');

  // Verify getting caught repeatedly reduces HP and returns died=true at 0 HP
  let hp = 12;
  let died = false;
  const lethalChase = startChaseForRoom('waterfall_chase_ravine', 140, 118, true);
  lethalChase.invulnTimer = 0;
  for (let i = 0; i < 120; i++) {
    const out = stepUndyneChase(lethalChase, 140, 118, hp, 0.04);
    if (out.damage > 0) hp -= out.damage;
    if (out.died) {
      died = true;
      break;
    }
  }
  assert.ok(died, 'Failure during mandatory Undyne chase must trigger real death / Game Over');
});

test('Death sequence progresses cleanly through all SOUL-shattering phases with audio & messages', () => {
  const ds = createDeathSequence(120, 140, '#2f5bff', 1);
  assert.equal(ds.line1, 'Não pode desistir agora...');
  assert.equal(ds.line2, 'Frisk! Mantenha sua determinação...');

  const seenPhases = new Set<string>();
  const audioCounts = { thump: 0, crack: 0, split: 0, shatter: 0, theme: 0 };

  for (let i = 0; i < 260; i++) {
    const ev = stepDeathSequence(ds, 0.05);
    seenPhases.add(ds.phase);
    if (ev.playThump) audioCounts.thump++;
    if (ev.playCrack) audioCounts.crack++;
    if (ev.playSplit) audioCounts.split++;
    if (ev.playShatter) audioCounts.shatter++;
    if (ev.playTheme) audioCounts.theme++;
  }

  for (const p of ['fade_focus', 'crack', 'split', 'shatter', 'title_fade', 'message', 'ready']) {
    assert.ok(seenPhases.has(p), `Missing death sequence phase: ${p}`);
  }
  assert.equal(ds.crackStage, 3);
  assert.equal(audioCounts.thump, 1);
  assert.equal(audioCounts.crack, 3);
  assert.equal(audioCounts.split, 1);
  assert.equal(audioCounts.shatter, 1);
  assert.equal(audioCounts.theme, 1);
  assert.equal(ds.typed1, ds.line1.length);
  assert.equal(ds.typed2, ds.line2.length);
  assert.equal(ds.readyForInput, true);

  // Second death cycles encouraging message and guards premature confirm on death frame
  const ds2 = createDeathSequence(160, 120, '#ff2233', 2);
  assert.notEqual(ds2.line1, ds.line1);
  assert.equal(advanceDeathPrompt(ds2), 'ignore', 'Buffered press at t=0 must not skip opening beat');
  stepDeathSequence(ds2, 0.05);
  ds2.elapsed = 0.46;
  assert.equal(advanceDeathPrompt(ds2), 'skip_to_ready');
  assert.equal(advanceDeathPrompt(ds2), 'retry');
  ds2.selectedIdx = 1;
  assert.equal(advanceDeathPrompt(ds2), 'title');
});

test('Death sequence sanitizes NaN origin coordinates and resets cleanly on consecutive deaths', () => {
  const dsNan = createDeathSequence(Number.NaN, Number.POSITIVE_INFINITY, '#ff2233', 1);
  assert.equal(Number.isFinite(dsNan.originX), true);
  assert.equal(Number.isFinite(dsNan.originY), true);
  assert.equal(dsNan.originX, 160);
  assert.equal(dsNan.originY, 128);

  const dsSecond = createDeathSequence(90, 110, '#2f5bff', 2);
  assert.equal(dsSecond.elapsed, 0);
  assert.equal(dsSecond.crackStage, 0);
  assert.equal(dsSecond.typed1, 0);
  assert.equal(dsSecond.typed2, 0);
  assert.equal(dsSecond.readyForInput, false);
  assert.equal(dsSecond.selectedIdx, 0);
  assert.equal(dsSecond.deathCount, 2);
});

test('STPuzzles.tickDemoOnly advances Zack spin demo during dialogue without starting chase or dealing damage', async () => {
  const { STPuzzles } = await import('./index');
  STPuzzles.stopChase();
  STPuzzles.triggerZackDemo('snowdin_ice_puzzle', 'spin_demo', 336, 56, 56, 192);
  const startAngle = STPuzzles.zackDemo.spinAngle;
  STPuzzles.tickDemoOnly(0.05);
  STPuzzles.tickDemoOnly(0.05);
  assert.ok(STPuzzles.zackDemo.spinAngle > startAngle, 'Demo must animate live while in dialogue');
  assert.equal(STPuzzles.chase.active, false);
});

test('Hotland warningFlash SFX is throttled and recovers safely if timestamp resets', async () => {
  const { STPuzzles } = await import('./index');
  const jet = VENT_CORRIDOR_JETS[0];
  const base = jet.period * 3 + 0.75; // active window is [0.65, 1.50]
  const r1 = STPuzzles.tickWorld('hotland_vent_corridor', jet.x + 4, jet.y + 30, 20, { ventPuzzleSolved: false }, 'pacifist', base, 0.016);
  const r2 = STPuzzles.tickWorld('hotland_vent_corridor', jet.x + 4, jet.y + 30, 20, { ventPuzzleSolved: false }, 'pacifist', base + 0.1, 0.016);
  const r3 = STPuzzles.tickWorld('hotland_vent_corridor', jet.x + 4, jet.y + 30, 20, { ventPuzzleSolved: false }, 'pacifist', base + 0.5, 0.016);
  const rReset = STPuzzles.tickWorld('hotland_vent_corridor', jet.x + 4, jet.y + 30, 20, { ventPuzzleSolved: false }, 'pacifist', 0.9, 0.016);
  assert.equal(r1.warningFlash, true);
  assert.equal(r2.warningFlash, false, 'Immediate next frame must suppress duplicate hurt SFX');
  assert.equal(r3.warningFlash, true, 'Cooldown expiry must re-enable hazard SFX');
  assert.equal(rReset.warningFlash, true, 'Timer reset (t < lastHazardSfxAt) must not lock out SFX');
});

test('Refined HTML still preserves untouched V4.2 combat battle definitions byte-for-byte', () => {
  const srcHtml = fs.readFileSync(
    path.join(process.cwd(), 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html'),
    'utf8',
  );
  const refinedPath = path.join(process.cwd(), 'public/shatteredtale-refined.html');
  if (!fs.existsSync(refinedPath)) return;
  const refinedHtml = fs.readFileSync(refinedPath, 'utf8');
  const start = srcHtml.indexOf('br={flowey_tutorial:');
  const end = srcHtml.indexOf('startBattle("blue_boss"');
  assert.ok(start > 0 && end > start);
  const snippet = srcHtml.slice(start, start + 1800);
  assert.ok(refinedHtml.includes(snippet), 'Battle definitions must stay untouched byte-for-byte');
});
