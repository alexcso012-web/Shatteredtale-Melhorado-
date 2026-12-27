import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearDirectorState,
  computeBlueEntrance,
  computeBridgeBrothers,
  computeFacingToward,
  computeHopOffset,
  createDirectorState,
  drainWorldCues,
  endDirectedScene,
  handleRoomTransition,
  isDialogueLocked,
  isNpcSuppressed,
  onDialogueLineAdvance,
  parseActionCueFromText,
  scheduleRoomTransfer,
  startTorielBasementExit,
  stepActorToward,
  SURPRISE_DURATIONS,
  triggerDirectedScene,
  triggerEmote,
  updateDirector,
  usesLiveOverworld,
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
    for (let i = 0; i < 420; i++) updateDirector(state, 0.05);
    assert.equal(state.actors.length, 0, `scene ${scene.eventId} left hanging actor(s)`);
    assert.equal(isDialogueLocked(state), false, `scene ${scene.eventId} left beat lock stuck`);
  }
});

test('V6.2 Blue first encounter uses live overworld, leaves footprints, shakes hands, listens to Chara, and settles cleanly', () => {
  assert.equal(usesLiveOverworld('blue_first_encounter'), true);
  const state = createDirectorState();
  const ok = triggerDirectedScene(state, 'blue_first_encounter', 'snowdin_forest_entry', 244, 98);
  assert.equal(ok, true);
  assert.equal(isNpcSuppressed(state, 'blue_entry_npc'), true);

  const blue = state.actors[0];
  assert.equal(blue.sprite, 'blue');
  assert.ok(blue.x > 290, 'expected Blue to enter from the right snowy trail');

  onDialogueLineAdvance(state, 'blue_first_encounter', 0, undefined, '* Passos calmos...', 'snowdin_forest_entry', 244, 98);
  for (let i = 0; i < 30; i++) updateDirector(state, 0.05);
  assert.ok(blue.x <= 272, 'expected Blue to walk left toward Frisk');
  assert.ok(blue.trailFootprints.length > 0, 'expected Blue to leave snow footprints');

  // Line 2: actual physical handshake with Frisk
  onDialogueLineAdvance(state, 'blue_first_encounter', 2, 'Blue Natsuki', '* sou o blue.', 'snowdin_forest_entry', 244, 98);
  assert.equal(blue.motion, 'handshake');
  assert.equal(blue.handshakePartner, 'player');
  assert.equal(state.playerPose, 'handshake');
  assert.equal(blue.speaking, true);
  assert.equal(isDialogueLocked(state), true);

  // Beat lock clears deterministically (never softlocks)
  for (let i = 0; i < 20; i++) updateDirector(state, 0.05);
  assert.equal(isDialogueLocked(state), false);

  // Line 6: Chara speaks -> Blue must switch to listening
  onDialogueLineAdvance(state, 'blue_first_encounter', 6, 'Chara', '* Um garoto-monstro...', 'snowdin_forest_entry', 244, 98);
  assert.equal(blue.speaking, false, 'expected Blue to listen quietly while Chara speaks');

  endDirectedScene(state, 'blue_first_encounter');
  for (let i = 0; i < 120; i++) updateDirector(state, 0.05);
  assert.equal(state.actors.length, 0);
  assert.equal(state.stats.handshakesPerformed, 1);
});

test('V6.2 Blue & Zack bridge scene runs live, alternates speaking/listening, stays visible on lines 6-7, and walks away east', () => {
  assert.equal(usesLiveOverworld('brothers_bridge_cutscene'), true);
  const state = createDirectorState();
  const ok = triggerDirectedScene(state, 'brothers_bridge_cutscene', 'snowdin_bridge_path', 228, 92);
  assert.equal(ok, true);
  assert.equal(isNpcSuppressed(state, 'blue_bridge_npc'), true);
  assert.equal(isNpcSuppressed(state, 'zack_bridge_npc'), true);
  assert.equal(state.actors.length, 2);

  // Zack speaks on line 0 -> Blue listens
  onDialogueLineAdvance(state, 'brothers_bridge_cutscene', 0, 'Zack', '* PARE AÍ, HUMANA!', 'snowdin_bridge_path', 228, 92);
  const blue = state.actors.find((a) => a.sprite === 'blue')!;
  const zack = state.actors.find((a) => a.sprite === 'zack')!;
  assert.equal(zack.speaking, true);
  assert.equal(blue.speaking, false);

  // Blue speaks on line 7 -> BOTH still visible (no disappearance after mark_bridge_brothers_met!)
  onDialogueLineAdvance(state, 'brothers_bridge_cutscene', 7, 'Blue Natsuki', '* ...fazer o quê.', 'snowdin_bridge_path', 228, 92);
  assert.equal(state.actors.length, 2);
  assert.equal(blue.speaking, true);
  assert.equal(zack.speaking, false);

  const zackBeforeExit = zack.x;
  const blueBeforeExit = blue.x;
  endDirectedScene(state, 'brothers_bridge_cutscene');
  assert.equal(blue.exiting, true);
  assert.equal(zack.exiting, true);
  for (let i = 0; i < 20; i++) updateDirector(state, 0.05);
  assert.ok(zack.x > zackBeforeExit, 'expected Zack to visibly walk east off the bridge');
  assert.ok(blue.x > blueBeforeExit, 'expected Blue to visibly walk east off the bridge');

  for (let i = 0; i < 160; i++) updateDirector(state, 0.05);
  assert.equal(state.actors.length, 0);
  assert.equal(state.stats.departuresCompleted, 2);
});

test('V6.2 Monster Kid bridge sequence waits until Line 2 to slip, supports live save/lunge jumps, and omits Undyne on Genocide', () => {
  assert.equal(usesLiveOverworld('kid_cliff_event'), true);
  const state = createDirectorState();
  triggerDirectedScene(state, 'kid_cliff_event', 'waterfall_quiet_bridge', 300, 102);
  assert.equal(state.actors.length, 2);
  const kid = state.actors.find((a) => a.sprite === 'kid')!;

  // Line 0: Kid must be SAFE on bridge (NO premature slip!)
  onDialogueLineAdvance(state, 'kid_cliff_event', 0, 'Kid Monster', '* Ei! Olha lá na frente, é a Undyne!!', 'waterfall_quiet_bridge', 300, 102);
  assert.notEqual(kid.motion, 'slip');
  assert.notEqual(kid.motion, 'hang');
  assert.equal(drainWorldCues(state).length, 0);

  // Line 1: Kid walks eagerly toward edge, Undyne warns (still NO slip!)
  onDialogueLineAdvance(state, 'kid_cliff_event', 1, 'Undyne', '* WHOA, GAROTO!', 'waterfall_quiet_bridge', 300, 102);
  assert.equal(drainWorldCues(state).length, 0);

  // Line 2: EXACT narrative slip moment!
  onDialogueLineAdvance(state, 'kid_cliff_event', 2, 'Kid Monster', '* AAAH! EU ESCORREGUEI!', 'waterfall_quiet_bridge', 300, 102);
  assert.equal(kid.motion, 'slip');
  assert.deepEqual(drainWorldCues(state), ['kid_slip']);
  assert.equal(isDialogueLocked(state), true);

  // Line 3: hanging over abyss while Frisk reaches
  onDialogueLineAdvance(state, 'kid_cliff_event', 3, undefined, '* Kid Monster está pendurado...', 'waterfall_quiet_bridge', 300, 102);
  assert.equal(kid.motion, 'hang');
  assert.equal(state.playerPose, 'reach');

  // Ignored followup: Undyne performs real ballistic jump rescue!
  const ignState = createDirectorState();
  triggerDirectedScene(ignState, 'kid_cliff_ignored_followup', 'waterfall_quiet_bridge', 300, 102);
  onDialogueLineAdvance(ignState, 'kid_cliff_ignored_followup', 0, undefined, '* Undyne salta pela ponte!', 'waterfall_quiet_bridge', 300, 102);
  assert.deepEqual(drainWorldCues(ignState), ['kid_undyne_lunge']);
  assert.equal(ignState.playerPose, 'step_back');
  assert.ok(ignState.stats.jumpsPerformed >= 2, 'expected ballistic jump for both Undyne and rescued Kid');

  // Genocide route: Undyne is NOT spawned on empty bridge
  const genState = createDirectorState();
  triggerDirectedScene(genState, 'kid_cliff_event', 'waterfall_quiet_bridge', 300, 102, { genocideActive: true });
  assert.equal(genState.actors.length, 1);
  assert.equal(genState.actors[0].sprite, 'kid');
});

test('V6.2 scene directory has 40+ scenes covering major triggers and clears suppression on room transition', () => {
  assert.ok(DIRECTED_SCENE_LIST.length >= 40, `expected >=40 scenes, got ${DIRECTED_SCENE_LIST.length}`);
  assert.ok(DIRECTED_SCENES.blue_first_encounter.liveOverworld);
  assert.ok(DIRECTED_SCENES.brothers_bridge_cutscene.liveOverworld);
  assert.ok(DIRECTED_SCENES.kid_cliff_event.liveOverworld);
  assert.ok(DIRECTED_SCENES.undyne_tall_grass_ambush.liveOverworld);

  const state = createDirectorState();
  triggerDirectedScene(state, 'brothers_bridge_cutscene', 'snowdin_bridge_path', 228, 92);
  assert.equal(isNpcSuppressed(state, 'blue_bridge_npc'), true);
  handleRoomTransition(state, 'snowdin_bridge_path', 'snowdin_doggo_post', 28, 112);
  assert.equal(isNpcSuppressed(state, 'blue_bridge_npc'), false);
  assert.equal(state.actors.length, 0);
});
