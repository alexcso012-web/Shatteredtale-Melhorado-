import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearDirectorState,
  computeBlueEntrance,
  computeBridgeBrothers,
  computeFacingToward,
  computeHopOffset,
  createDirectorState,
  endDirectedScene,
  handleRoomTransition,
  onDialogueLineAdvance,
  parseActionCueFromText,
  scheduleRoomTransfer,
  startTorielBasementExit,
  stepActorToward,
  SURPRISE_DURATIONS,
  triggerDirectedScene,
  triggerEmote,
  updateDirector,
} from './choreography';
import { DIRECTED_SCENES, DIRECTED_SCENE_LIST } from './scenes';

test('stepActorToward converges, syncs walkPhase to distance, faces target, and clamps bounds', () => {
  const actor = { x: 100, y: 100, facing: 'down' as const, walkPhase: 0 };
  const r1 = stepActorToward(actor, 200, 100, 50, 0.05);
  assert.equal(r1.arrived, false);
  assert.ok(r1.moved > 0 && r1.moved <= 2.51);
  assert.equal(actor.facing, 'right');
  assert.ok(actor.walkPhase > 0);

  // Clamp check
  const clamped = { x: 150, y: 100, facing: 'down' as const, walkPhase: 0 };
  stepActorToward(clamped, 300, 100, 500, 0.05, { minX: 0, minY: 0, maxX: 160, maxY: 160 });
  assert.equal(clamped.x, 160);

  // Full arrival
  for (let i = 0; i < 100; i++) {
    stepActorToward(actor, 200, 100, 50, 0.05);
  }
  const done = stepActorToward(actor, 200, 100, 50, 0.05);
  assert.equal(done.arrived, true);
  assert.equal(actor.x, 200);
});

test('computeFacingToward applies deadzone hysteresis to avoid jitter', () => {
  assert.equal(computeFacingToward(100, 100, 102, 101, 'down', 6), 'down');
  assert.equal(computeFacingToward(100, 100, 140, 100, 'down', 6), 'right');
  assert.equal(computeFacingToward(100, 100, 60, 100, 'down', 6), 'left');
  assert.equal(computeFacingToward(100, 100, 100, 60, 'left', 6), 'up');
  assert.equal(computeFacingToward(100, 100, 100, 140, 'left', 6), 'down');
});

test('computeBlueEntrance transitions monotonically from dark silhouette with cyan eye glow to full color', () => {
  const start = computeBlueEntrance(0.05);
  const mid = computeBlueEntrance(0.35);
  const reveal = computeBlueEntrance(0.62);
  const end = computeBlueEntrance(0.95);

  assert.equal(start.silhouette, 1);
  assert.equal(start.stage, 'emerge');
  assert.ok(mid.eyeGlow > 0.7, 'expected bright cyan eye glint during silhouette approach');
  assert.ok(mid.walkAmount > start.walkAmount);
  assert.ok(reveal.silhouette < 1 && reveal.silhouette > 0);
  assert.equal(end.silhouette, 0);
  assert.ok(end.greetAmount > 0.5);
  assert.equal(end.stage, 'settle');
});

test('computeBridgeBrothers stages Blue calmly and Zack energetic dash + hop salute', () => {
  const enter = computeBridgeBrothers(0.2);
  const salute = computeBridgeBrothers(0.67);
  const hold = computeBridgeBrothers(0.95);

  assert.equal(enter.stage, 'enter');
  assert.equal(enter.alertVisible, false);
  assert.equal(enter.dustActive, true);
  assert.ok(enter.zackX > enter.blueX);

  assert.equal(salute.stage, 'salute');
  assert.equal(salute.alertVisible, true);
  assert.ok(salute.zackHopY < -2, 'expected Zack salute hop at peak');

  assert.equal(hold.stage, 'hold');
  assert.equal(hold.zackHopY, 0);
  assert.equal(hold.blueWalk, 0);
});

test('computeHopOffset returns crisp negative arc peaking at midpoint', () => {
  assert.equal(computeHopOffset(0, 10), 0);
  assert.ok(Math.abs(computeHopOffset(0.5, 10) + 10) < 0.001);
  assert.ok(Math.abs(computeHopOffset(1, 10)) < 0.001);
});

test('startTorielBasementExit walks smoothly to doorway, pauses with "...", fades out, and never hangs', () => {
  const state = createDirectorState();
  startTorielBasementExit(state, 'ruins_home', 92, 64);
  assert.equal(state.actors.length, 1);

  let sawLookback = false;
  let sawEllipsis = false;
  for (let i = 0; i < 160; i++) {
    updateDirector(state, 0.05);
    const a = state.actors[0];
    if (a && a.facing === 'down' && a.pauseTimer > 0) sawLookback = true;
    if (a && a.emote === '...') sawEllipsis = true;
  }

  assert.equal(sawLookback, true, 'expected Toriel to glance back toward Frisk');
  assert.equal(sawEllipsis, true, 'expected wistful "..." emote before entering basement');
  assert.equal(state.actors.length, 0, 'expected safety/fade completion with zero leftover actors');
});

test('updateDirector expires transient emotes and enforces maxAge safety bound', () => {
  const state = createDirectorState();
  triggerEmote(state, 'e1', 'heart', 100, 100, 0.5);
  assert.ok(state.lastEmotes.e1);
  for (let i = 0; i < 15; i++) updateDirector(state, 0.05);
  assert.equal(state.lastEmotes.e1, undefined);

  assert.ok(SURPRISE_DURATIONS.blue >= 2.0 && SURPRISE_DURATIONS.blue <= 3.0);
  assert.ok(SURPRISE_DURATIONS.brothers_bridge >= 1.5 && SURPRISE_DURATIONS.brothers_bridge <= 2.5);
});

// ===========================================================================
// V5.7 — Full Game Direction Audit & Choreography Suite
// ===========================================================================

test('V5.7 DIRECTED_SCENES covers all major regions of Shatteredtale with zero invalid definitions', () => {
  const regions = new Set(DIRECTED_SCENE_LIST.map((s) => s.region));
  for (const required of ['ruins', 'snowdin', 'waterfall', 'hotland', 'core', 'true_lab', 'new_home']) {
    assert.ok(regions.has(required as never), `missing region coverage: ${required}`);
  }
  assert.ok(DIRECTED_SCENE_LIST.length >= 20, 'expected >= 20 declarative directed scenes');
});

test('V5.7 tpv53_event_undyne strictly respects canon Blue × Undyne (zero Alphys)', () => {
  const def = DIRECTED_SCENES.tpv53_event_undyne;
  assert.ok(def);
  const sprites = def.actors.map((a) => a.sprite);
  assert.ok(sprites.includes('undyne'), 'expected Undyne in her house scene');
  assert.ok(sprites.includes('blue'), 'expected Blue Natsuki in Undyne scene');
  assert.ok(!sprites.includes('alphys'), 'Undyne romantic scene must NOT include Alphys');
});

test('V5.7 Toriel pillar reveal peeks, steps closer, waves, and cleans up cleanly on scene end', () => {
  const state = createDirectorState();
  const ok = triggerDirectedScene(state, 'toriel_phone_reveal', 'ruins_pillars', 120, 120);
  assert.equal(ok, true);
  assert.equal(state.actors.length, 1);
  const initialX = state.actors[0].x;
  assert.ok(state.actors[0].clipRatio < 0.9, 'expected initial peek clip behind pillar');

  for (let i = 0; i < 45; i++) updateDirector(state, 0.05);
  assert.ok(state.actors[0].x < initialX, 'expected Toriel to walk closer toward Frisk');
  assert.ok(state.actors[0].clipRatio > 0.95, 'expected full reveal after emerging');

  onDialogueLineAdvance(state, 'toriel_phone_reveal', 1, 'Toriel', '* Olá, minha criança!', 'ruins_pillars', 120, 120);
  assert.ok(state.actors[0].waveTimer > 0, 'expected wave gesture on line 1');

  endDirectedScene(state, 'toriel_phone_reveal');
  for (let i = 0; i < 60; i++) updateDirector(state, 0.05);
  assert.equal(state.actors.length, 0, 'expected zero leftover actors after scene end');
});

test('V6.1 Flowey hands off smoothly in ruins_end_flowey and emerges from soil in waterfall_garbage_shore', () => {
  const state = createDirectorState();
  triggerDirectedScene(state, 'flowey_chapter_epilogue', 'ruins_end_flowey', 140, 110);
  assert.equal(state.actors[0].motion, 'walk');
  assert.ok(state.actors[0].clipRatio > 0.95, 'expected standing Flowey to avoid double soil-emerge clipping');

  onDialogueLineAdvance(state, 'flowey_chapter_epilogue', 1, 'Flowey', '* Hmph...', 'ruins_end_flowey', 140, 110);
  assert.equal(state.actors[0].motion, 'hop');

  onDialogueLineAdvance(state, 'flowey_chapter_epilogue', 2, 'Flowey', '* Até logo...', 'ruins_end_flowey', 140, 110);
  assert.equal(state.actors[0].motion, 'sink');
  for (let i = 0; i < 45; i++) updateDirector(state, 0.05);
  assert.equal(state.actors.length, 0, 'expected Flowey to sink out completely');

  const shoreState = createDirectorState();
  triggerDirectedScene(shoreState, 'flowey_waterfall_shore', 'waterfall_garbage_shore', 120, 100);
  assert.equal(shoreState.actors[0].motion, 'emerge');
  for (let i = 0; i < 20; i++) updateDirector(shoreState, 0.05);
  assert.ok(shoreState.actors[0].clipRatio > 0.85, 'expected Flowey to emerge from soil on shore');
});

test('V5.7 Mettaton entrance uses theatrical spotlight beam and finishes cleanly', () => {
  const state = createDirectorState();
  triggerDirectedScene(state, 'tpv53_event_mettaton', 'mtt_resort_lobby', 120, 100);
  assert.equal(state.actors[0].spotlight, true);
  assert.equal(state.actors[0].sprite, 'mettaton');
  for (let i = 0; i < 30; i++) updateDirector(state, 0.05);
  assert.ok(state.actors[0].x < 160, 'expected Mettaton to slide onto stage');
  endDirectedScene(state, 'tpv53_event_mettaton');
  for (let i = 0; i < 40; i++) updateDirector(state, 0.05);
  assert.equal(state.actors.length, 0);
});

test('V5.7 parseActionCueFromText detects physical verbs from Portuguese dialogue lines', () => {
  assert.equal(parseActionCueFromText('* Undyne salta pela ponte num piscar de olhos!')?.motion, 'hop');
  assert.equal(parseActionCueFromText('* Toriel sai de trás do grande pilar de pedra.')?.motion, 'emerge');
  assert.equal(parseActionCueFromText('* My Lady acena sorrindo sob a neve.')?.motion, 'wave');
  assert.equal(parseActionCueFromText('* Flowey afunda de volta no chão.')?.motion, 'sink');
  assert.equal(parseActionCueFromText('* Alphys recua tremendo de nervoso.')?.motion, 'recoil');
  assert.equal(parseActionCueFromText('* Seu reflexo demora meio segundo demais.')?.motion, 'glitch');
  assert.equal(parseActionCueFromText('* Uma mesa de madeira comum.'), null);
});

test('V5.7 onDialogueLineAdvance turns multi-character cast toward the active speaker and prevents duplicates', () => {
  const state = createDirectorState();
  triggerDirectedScene(state, 'tpv53_event_blue_zack', 'snowdin_brothers_house', 150, 110);
  assert.equal(state.actors.length, 2);

  onDialogueLineAdvance(state, 'tpv53_event_blue_zack', 0, 'Zack', '* OLÁ HUMANA!', 'snowdin_brothers_house', 150, 110);
  const blue = state.actors.find((a) => a.id === 'blue_home_v57')!;
  assert.equal(blue.facing, 'right', 'expected Blue to turn right toward Zack when Zack speaks');
  const firstTriggers = state.stats.lineCuesTriggered;
  // Duplicate call on same lineIdx must be ignored
  onDialogueLineAdvance(state, 'tpv53_event_blue_zack', 0, 'Zack', '* OLÁ HUMANA!', 'snowdin_brothers_house', 150, 110);
  assert.equal(state.stats.lineCuesTriggered, firstTriggers);
});

test('V5.7 handleRoomTransition clears stale actors, executes continuity transfers, and clearDirectorState resets all', () => {
  const state = createDirectorState();
  triggerDirectedScene(state, 'talk_toriel_home', 'toriel_home_foyer', 100, 100);
  scheduleRoomTransfer(state, {
    actorId: 'toriel_follow',
    sprite: 'toriel',
    targetRoom: 'toriel_home_kitchen',
    x: 120,
    y: 96,
    facing: 'left',
    waypoints: [{ x: 100, y: 96, speed: 30 }],
    expiresAt: state.ambientClock + 10,
  });

  handleRoomTransition(state, 'toriel_home_foyer', 'toriel_home_kitchen', 90, 100);
  assert.equal(state.actors.length, 1);
  assert.equal(state.actors[0].roomId, 'toriel_home_kitchen');
  assert.equal(state.stats.roomTransfersCompleted, 1);

  clearDirectorState(state);
  assert.equal(state.actors.length, 0);
  assert.equal(state.pendingTransfers.length, 0);
  assert.equal(state.activeEventId, '');
});

test('V5.7 every registered scene completes cleanly under maxAge safety timeout with zero hanging actors', () => {
  const state = createDirectorState();
  for (const scene of DIRECTED_SCENE_LIST) {
    triggerDirectedScene(state, scene.eventId, scene.rooms?.[0] ?? 'ruins_start', 150, 110);
    endDirectedScene(state, scene.eventId);
    for (let i = 0; i < 360; i++) updateDirector(state, 0.05);
    assert.equal(state.actors.length, 0, `scene ${scene.eventId} left hanging actor(s)`);
  }
});
