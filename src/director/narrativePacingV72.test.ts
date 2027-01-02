import assert from 'node:assert/strict';
import test from 'node:test';
import { STVisuals } from '../visuals/index.ts';
import {
  auditDirectorIntegrity,
  createDirectorState,
  endDirectedScene,
  getActorWalkStyle,
  onDialogueLineAdvance,
  setDialogueTypingState,
  spawnActor,
  stepActorToward,
  stepMotionStyle,
  triggerDirectedScene,
  updateDirector,
} from './choreography.ts';
import { CHAR_RIG_METRICS, drawActiveActors, getCharRigMetrics } from './renderer.ts';
import { DIRECTED_SCENES, DIRECTED_SCENE_LIST } from './scenes.ts';

interface RectCall {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

function makeRecorderCtx() {
  const rects: RectCall[] = [];
  let fillStyle = '#000000';
  let globalAlpha = 1;
  const ctx = {
    get fillStyle() {
      return fillStyle;
    },
    set fillStyle(v: string) {
      fillStyle = String(v);
    },
    get globalAlpha() {
      return globalAlpha;
    },
    set globalAlpha(v: number) {
      globalAlpha = v;
    },
    save() {},
    restore() {},
    beginPath() {},
    closePath() {},
    rect() {},
    clip() {},
    moveTo() {},
    lineTo() {},
    ellipse() {},
    arc() {},
    fill() {},
    stroke() {},
    fillRect(x: number, y: number, w: number, h: number) {
      rects.push({ x, y, w, h, color: fillStyle });
    },
    createRadialGradient() {
      return { addColorStop() {} };
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, rects };
}

test('V7.2 CHAR_RIG_METRICS orders head/emote heights strictly matching remastered Turn 2 sprites', () => {
  assert.ok(CHAR_RIG_METRICS.asgore.topY < CHAR_RIG_METRICS.toriel.topY);
  assert.ok(CHAR_RIG_METRICS.toriel.topY < CHAR_RIG_METRICS.undyne.topY);
  assert.ok(CHAR_RIG_METRICS.undyne.topY < CHAR_RIG_METRICS.zack.topY);
  assert.ok(CHAR_RIG_METRICS.zack.topY < CHAR_RIG_METRICS.blue.topY);
  assert.ok(CHAR_RIG_METRICS.blue.topY < CHAR_RIG_METRICS.alphys.topY);
  assert.ok(CHAR_RIG_METRICS.alphys.topY < CHAR_RIG_METRICS.frisk.topY);
  assert.ok(CHAR_RIG_METRICS.frisk.topY < CHAR_RIG_METRICS.flowey.topY);
  assert.ok(CHAR_RIG_METRICS.flowey.topY < CHAR_RIG_METRICS.froggit.topY);

  // Every clipH must exceed baseline-to-top height so horns/ears/halo never clip during emerge/peek
  for (const [id, rig] of Object.entries(CHAR_RIG_METRICS)) {
    const visibleHeight = 20 - rig.topY;
    assert.ok(rig.clipH >= visibleHeight + 2, `${id} clipH (${rig.clipH}) too short for visible height (${visibleHeight})`);
    assert.ok(rig.mouthY > rig.topY && rig.mouthY < rig.shoulderY, `${id} mouthY must sit between topY and shoulderY`);
  }
  assert.ok(getCharRigMetrics('unknown_npc').clipH > 0);
});

test('V7.2 drawActiveActors floats emote bubbles cleanly ABOVE Asgore horns and Toriel ears', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = { __ST_VISUALS__: STVisuals };
  try {
    for (const sprite of ['asgore', 'toriel', 'undyne', 'blue', 'alphys'] as const) {
      const state = createDirectorState();
      const actor = spawnActor(state, {
        id: `test_${sprite}`,
        sprite,
        roomId: 'room_rig',
        x: 100,
        y: 100,
        facing: 'down',
        waypoints: [],
      });
      actor.emote = '!';
      actor.emoteTimer = 1.0;
      actor.emoteAge = 0.25;

      const { ctx, rects } = makeRecorderCtx();
      drawActiveActors(ctx, state, 'room_rig', 1.0);
      const bubbleBg = rects.find((rr) => rr.color.toLowerCase() === '#fffdf7' && rr.w >= 14 && rr.h === 12);
      assert.ok(bubbleBg, `expected white emote bubble for ${sprite}`);
      const headTopWorldY = actor.y + CHAR_RIG_METRICS[sprite].topY;
      const bubbleBottomY = bubbleBg.y + bubbleBg.h;
      assert.ok(
        bubbleBottomY <= headTopWorldY,
        `${sprite}: emote bottom (${bubbleBottomY}) must sit at or above head top (${headTopWorldY})`,
      );
    }
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
  }
});

test('V7.2 ACTOR_WALK_STYLE encodes distinct locomotion weights and speaking rates', () => {
  assert.ok(getActorWalkStyle('asgore').speedScale < getActorWalkStyle('toriel').speedScale);
  assert.ok(getActorWalkStyle('blue').speedScale < getActorWalkStyle('undyne').speedScale);
  assert.ok(getActorWalkStyle('undyne').speedScale <= getActorWalkStyle('zack').speedScale);
  assert.ok(getActorWalkStyle('gaster').speakRate < getActorWalkStyle('blue').speakRate);
  assert.ok(getActorWalkStyle('blue').speakRate < getActorWalkStyle('zack').speakRate);
});

test('V7.2 stepActorToward applies smooth deceleration near arrival without stalling', () => {
  const linear = { x: 100, y: 100, facing: 'right' as const, walkPhase: 0 };
  const eased = { x: 100, y: 100, facing: 'right' as const, walkPhase: 0 };

  const linFar = stepActorToward(linear, 108, 100, 60, 0.04, undefined, 0);
  const easeFar = stepActorToward(eased, 108, 100, 60, 0.04, undefined, 14);
  assert.ok(easeFar.moved < linFar.moved, 'expected softer step while decelerating into arrival');

  // Must always finish deterministically in bounded frames
  let arrived = false;
  for (let i = 0; i < 30; i++) {
    if (stepActorToward(eased, 108, 100, 60, 0.04, undefined, 14).arrived) {
      arrived = true;
      break;
    }
  }
  assert.equal(arrived, true, 'eased arrival must never stall');
  assert.equal(eased.x, 108);
});

test('V7.2 setDialogueTypingState pauses speakPhase and speaking ticks during "..." silences and post-reveal', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = { __ST_VISUALS__: STVisuals };
  try {
    const state = createDirectorState();
    const actor = spawnActor(state, {
      id: 'blue_talk',
      sprite: 'blue',
      roomId: 'snowdin_town',
      x: 100,
      y: 100,
      facing: 'down',
      waypoints: [],
    });
    actor.speaking = true;

    // While actively typing -> speakPhase advances & side talk-tick draws when phase peaks
    setDialogueTypingState(state, true);
    stepMotionStyle(actor, 0.14, 1.0, state.dialogueTypingActive);
    assert.ok(actor.speakPhase > 0, 'expected speakPhase to advance while typing');

    // During '...' silence or after text reveal -> speakPhase resets to 0 & ZERO talk ticks draw
    setDialogueTypingState(state, false);
    stepMotionStyle(actor, 0.05, 1.1, state.dialogueTypingActive);
    assert.equal(actor.speakPhase, 0, 'expected speakPhase to settle to 0 when speech pauses');

    const { ctx, rects } = makeRecorderCtx();
    drawActiveActors(ctx, state, 'snowdin_town', 1.1);
    const talkTicks = rects.filter((rr) => rr.color.toLowerCase() === '#fff7cf');
    assert.equal(talkTicks.length, 0, 'must NOT draw speaking ticks when dialogue is paused or complete');
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
  }
});

test('V7.2 enriched scenes pass integrity audit, turn listeners with subtle pause, and exit cleanly', () => {
  const scenesToCheck: Array<{ id: string; room: string }> = [
    { id: 'flowey_first_encounter', room: 'ruins_flowey' },
    { id: 'toriel_final_confrontation', room: 'ruins_exit_gate' },
    { id: 'blue_first_encounter', room: 'snowdin_forest_entry' },
    { id: 'brothers_bridge_cutscene', room: 'snowdin_bridge_path' },
    { id: 'tpv53_event_blue_zack', room: 'snowdin_brothers_house' },
    { id: 'alphys_lab_first_meeting', room: 'hotland_lab' },
    { id: 'muffet_confrontation', room: 'hotland_muffet_lair' },
    { id: 'barrier_asgore_confrontation', room: 'barrier_room' },
  ];

  for (const sc of scenesToCheck) {
    assert.ok(DIRECTED_SCENES[sc.id], `missing scene ${sc.id}`);
    const state = createDirectorState();
    assert.equal(triggerDirectedScene(state, sc.id, sc.room, 140, 110, {}), true, sc.id);
    assert.equal(auditDirectorIntegrity(state).ok, true, `${sc.id} failed integrity audit`);
    for (let i = 0; i < 40; i++) updateDirector(state, 0.05);
    assert.equal(auditDirectorIntegrity(state).ok, true);
    endDirectedScene(state, sc.id);
    for (let i = 0; i < 140; i++) updateDirector(state, 0.05);
    assert.equal(state.actors.length, 0, `${sc.id} must leave zero stray actors after exit`);
  }

  // Turn-anticipation check on tpv53_event_blue_zack after waypoints clear
  const st = createDirectorState();
  triggerDirectedScene(st, 'tpv53_event_blue_zack', 'snowdin_brothers_house', 150, 110, {});
  const blue = st.actors.find((a) => a.id === 'blue_home_v57')!;
  const zack = st.actors.find((a) => a.id === 'zack_home_v57')!;
  blue.waypoints = [];
  blue.facing = 'left';
  blue.pauseTimer = 0;
  zack.x = blue.x + 60;
  onDialogueLineAdvance(st, 'tpv53_event_blue_zack', 0, 'Zack', 'Ei!', 'snowdin_brothers_house', 150, 110);
  assert.equal(blue.facing, 'right');
  assert.ok(blue.pauseTimer > 0, 'expected subtle turn anticipation pause when listener turns toward new speaker');

  assert.ok(DIRECTED_SCENE_LIST.length >= 25);
});
