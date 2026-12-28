import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AWAKENING_LINES,
  CREDITS_VIGNETTES,
  DEV_CREDITS,
  SHATTEREDTALE_FULL_CAST,
  SUNSET_LINES,
  augmentPostGameRooms,
  createAwakeningState,
  createCreditsState,
  createSunsetState,
  getCreditsNameList,
  getPostGameDialogue,
  hasUndyneAlphysRomanceInEpilogue,
  tickAwakening,
  tickCredits,
  tickSunset,
} from './index';
import type { FlagsMap, RoomLike, V56Callbacks } from './types';

function makeCallbacks(log: string[] = []): V56Callbacks {
  return {
    playTrack: (id) => log.push(`music:${id}`),
    isMuted: () => true,
    saveNow: () => log.push('save'),
    onAwakeningDone: () => log.push('awakening_done'),
    onSunsetChoice: (ch) => log.push(`sunset:${ch}`),
    onCreditsDone: () => log.push('credits_done'),
  };
}

const IDLE = {
  axisX: 0,
  axisY: 0,
  confirmPressed: false,
  cancelPressed: false,
  leftPressed: false,
  rightPressed: false,
  upPressed: false,
  downPressed: false,
};

test('1. Cast registry: complete real Shatteredtale cast, zero duplicates, includes Sr.Kaito, Javis, Gemini & zero Undyne×Alphys romance', () => {
  const names = getCreditsNameList();
  assert.ok(names.length >= 80, `Expected full cast >= 80, got ${names.length}`);
  assert.equal(names.length, new Set(names).size, 'Credits name list must have zero duplicates');
  for (const dev of DEV_CREDITS) {
    assert.ok(names.includes(dev), `Missing dev credit: ${dev}`);
  }
  assert.equal(SHATTEREDTALE_FULL_CAST.some((c) => c.name === 'Blue Natsuki'), true);
  assert.equal(SHATTEREDTALE_FULL_CAST.some((c) => c.name === 'Zack Natsuki'), true);
  assert.equal(SHATTEREDTALE_FULL_CAST.some((c) => c.name === 'My Lady'), true);
  assert.equal(SHATTEREDTALE_FULL_CAST.some((c) => c.name === 'A Gata Preta do Criador'), true);
  assert.equal(hasUndyneAlphysRomanceInEpilogue(), false, 'Zero Undyne × Alphys romance permitted!');
});

test('2. Awakening cinema: fades in, plays multi-character reactions, unlocks free exploration', () => {
  const flags: FlagsMap = {};
  const log: string[] = [];
  const cb = makeCallbacks(log);
  const st = createAwakeningState(flags, cb);

  // Fade from black
  for (let i = 0; i < 25; i += 1) tickAwakening(st, 0.05, false, cb);
  assert.ok(st.fadeFromBlack < 0.25);

  let done = false;
  for (let l = 0; l < AWAKENING_LINES.length && !done; l += 1) {
    for (let f = 0; f < 4; f += 1) tickAwakening(st, 0.05, false, cb);
    done = tickAwakening(st, 0.05, true, cb).finished;
  }
  assert.equal(done, true);
  assert.equal(flags.postGameUnlocked, true);
  assert.equal(flags.barrierBroken, true);
  assert.ok(log.includes('awakening_done'));
});

test('3. Free exploration: all 6 regions populated with spared monsters, 4 optional events & Asriel at Ruins flowers', () => {
  const makeRoom = (id: string): RoomLike => ({ id, name: id, width: 24, height: 18, objects: [] });
  const rooms: Record<string, RoomLike> = {
    ruins_start: makeRoom('ruins_start'),
    ruins_plaza: makeRoom('ruins_plaza'),
    snowdin_town: makeRoom('snowdin_town'),
    waterfall_hub_crossroads: makeRoom('waterfall_hub_crossroads'),
    hotland_lab: makeRoom('hotland_lab'),
    core_entrance: makeRoom('core_entrance'),
    throne_room: makeRoom('throne_room'),
  };
  const flags: FlagsMap = { postGameUnlocked: true, killsCount: 0, asrielComforted: true, blueUndyneDateDone: true };
  augmentPostGameRooms(rooms, flags);

  assert.ok(rooms.ruins_start.objects!.some((o) => o.id === 'epv56_asriel_ruins'));
  assert.ok(rooms.snowdin_town.objects!.some((o) => o.id === 'epv56_ev_snowdin_picnic'));
  assert.ok(rooms.waterfall_hub_crossroads.objects!.some((o) => o.id === 'epv56_ev_waterfall_concert'));
  assert.ok(rooms.hotland_lab.objects!.some((o) => o.id === 'epv56_ev_hotland_lab_goodbye'));
  assert.ok(rooms.core_entrance.objects!.some((o) => o.id === 'epv56_ev_core_toast'));
  assert.ok(rooms.throne_room.objects!.length >= 6);

  // Verify Asriel Ruins dialogue varies by comforted state and repeat visits
  const firstVisit = getPostGameDialogue('epv56_asriel_ruins', flags)!;
  assert.ok(firstVisit.some((l) => /abraço/i.test(l.text)));
  const repeat = getPostGameDialogue('epv56_asriel_ruins', { ...flags, epv56_asrielRuinsDone: true })!;
  assert.ok(repeat.length < firstVisit.length);

  // Verify Undyne & Blue postgame dialogues honor romance continuity
  const undyneLines = getPostGameDialogue('undyne', flags)!;
  assert.ok(undyneLines.some((l) => /blue/i.test(l.text)));
  const blueLines = getPostGameDialogue('blue', flags)!;
  assert.ok(blueLines.some((l) => /capitã/i.test(l.text)));
});

test('4. Sunset cinema: walks out, plays canon dialogue, persists both stay & leave choices', () => {
  for (const choiceIdx of [0, 1]) {
    const flags: FlagsMap = {};
    const log: string[] = [];
    const cb = makeCallbacks(log);
    const st = createSunsetState(flags, cb);

    for (let i = 0; i < 45; i += 1) tickSunset(st, 0.05, IDLE, cb);
    assert.equal(st.stage, 'dialogue');

    for (let l = 0; l < SUNSET_LINES.length; l += 1) {
      for (let f = 0; f < 4; f += 1) tickSunset(st, 0.05, IDLE, cb);
      tickSunset(st, 0.05, { ...IDLE, confirmPressed: true }, cb);
    }
    assert.equal(st.stage, 'choice');

    if (choiceIdx === 1) tickSunset(st, 0.05, { ...IDLE, downPressed: true }, cb);
    for (let f = 0; f < 5; f += 1) tickSunset(st, 0.05, IDLE, cb);
    const res = tickSunset(st, 0.05, { ...IDLE, confirmPressed: true }, cb);
    assert.equal(res.finished, true);
    assert.equal(flags.surfaceSunsetDone, true);
    assert.equal(flags.torielStayChoice, choiceIdx === 0 ? 'stay' : 'leave');
    assert.ok(log.includes(choiceIdx === 0 ? 'sunset:stay' : 'sunset:leave'));
  }
});

test('5. Credits: vignettes → Asriel God of Hyperdeath jumpscare → infinite-HP dodge w/ dev credits → Final Photo → Toriel Pie & Kiss (stay ONLY)', () => {
  // STAY path → MUST play animated Toriel pie + goodnight kiss!
  const stayFlags: FlagsMap = { torielStayChoice: 'stay' };
  const stayLog: string[] = [];
  const cbStay = makeCallbacks(stayLog);
  const st = createCreditsState(stayFlags, cbStay);

  // Step through all 6 vignettes
  for (let v = 0; v < CREDITS_VIGNETTES.length; v += 1) {
    for (let f = 0; f < 10; f += 1) tickCredits(st, 0.05, IDLE, cbStay);
    tickCredits(st, 0.05, { ...IDLE, confirmPressed: true }, cbStay);
  }
  assert.equal(st.stage, 'asriel_jumpscare');
  assert.equal(st.jumpscarePrankReveal, false);

  // Wait for prank reveal, then enter playable credits dodge!
  for (let f = 0; f < 50; f += 1) tickCredits(st, 0.05, IDLE, cbStay);
  assert.equal(st.jumpscarePrankReveal, true);
  tickCredits(st, 0.05, { ...IDLE, confirmPressed: true }, cbStay);
  assert.equal(st.stage, 'credits_dodge');

  // Verify TRUE INFINITE HP across entire dodge even when deliberately colliding!
  for (let i = 0; i < 310; i += 1) {
    tickCredits(st, 0.05, IDLE, cbStay);
    assert.equal(st.hp, Number.POSITIVE_INFINITY, 'Credits dodge HP MUST stay Infinity!');
  }
  assert.equal(st.devCreditsShown, true, 'Sr.Kaito / Javis / Gemini must appear in dodge bullets!');
  assert.equal(st.stage, 'final_photo');

  // Advance Final Photo → Toriel animated pie & kiss bedroom scene!
  for (let f = 0; f < 20; f += 1) tickCredits(st, 0.05, IDLE, cbStay);
  tickCredits(st, 0.05, { ...IDLE, confirmPressed: true }, cbStay);
  assert.equal(st.stage, 'toriel_pie');

  let sawPiePlaced = false;
  let sawKiss = false;
  let done = false;
  for (let i = 0; i < 400 && !done; i += 1) {
    const r = tickCredits(st, 0.05, IDLE, cbStay);
    if (st.piePlaced) sawPiePlaced = true;
    if (st.piePhase === 'kiss') sawKiss = true;
    done = r.finished;
  }
  assert.equal(sawPiePlaced, true, 'Toriel must physically place the pie!');
  assert.equal(sawKiss, true, 'Toriel must give Frisk the animated goodnight kiss!');
  assert.equal(done, true);
  assert.equal(stayFlags.creditsCompleted, true);
  assert.ok(stayLog.includes('credits_done'));

  // LEAVE path → skips Toriel pie and plays framed Final Photo keepsake ending!
  const leaveFlags: FlagsMap = { torielStayChoice: 'leave' };
  const cbLeave = makeCallbacks();
  const stLeave = createCreditsState(leaveFlags, cbLeave);
  stLeave.stage = 'final_photo';
  stLeave.stageTimer = 1.0;
  tickCredits(stLeave, 0.05, { ...IDLE, confirmPressed: true }, cbLeave);
  assert.equal(stLeave.stage, 'leave_epilogue');
  const finishLeave = tickCredits(stLeave, 0.05, { ...IDLE, confirmPressed: true }, cbLeave);
  assert.equal(finishLeave.finished, false); // waits 0.8s min before closing
  for (let f = 0; f < 20; f += 1) tickCredits(stLeave, 0.05, IDLE, cbLeave);
  const finalLeave = tickCredits(stLeave, 0.05, { ...IDLE, confirmPressed: true }, cbLeave);
  assert.equal(finalLeave.finished, true);
  assert.equal(leaveFlags.creditsCompleted, true);
});
