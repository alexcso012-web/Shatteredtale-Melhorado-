import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeBlueEntrance,
  computeBridgeBrothers,
  computeFacingToward,
  computeHopOffset,
  createDirectorState,
  startTorielBasementExit,
  stepActorToward,
  SURPRISE_DURATIONS,
  triggerEmote,
  updateDirector,
} from './choreography';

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
