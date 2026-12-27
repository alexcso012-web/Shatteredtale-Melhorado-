import assert from 'node:assert/strict';
import test from 'node:test';
import {
  drawMonsterKid,
  drawOverworldChar,
  drawAlphys,
  drawAsgore,
  drawUndyne,
  type Dir,
} from '../visuals/overworldSprites.ts';
import {
  auditDirectorIntegrity,
  clearDirectorState,
  createDirectorState,
  endDirectedScene,
  getCharacterOwner,
  handleRoomTransition,
  hasActiveActor,
  onDialogueLineAdvance,
  resolveCharacterId,
  spawnActor,
  triggerDirectedScene,
  updateDirector,
} from './choreography.ts';
import {
  drawActiveActors,
  drawObjectWithFacing,
  hasActiveActorForObject,
  NPC_SPRITE_TO_CHAR,
} from './renderer.ts';
import { DIRECTED_SCENE_LIST } from './scenes.ts';
import { STVisuals } from '../visuals/index.ts';

interface RecordedDraw {
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

function createMockCtx() {
  const draws: RecordedDraw[] = [];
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
    imageSmoothingEnabled: false,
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
    fill() {
      draws.push({ color: fillStyle, x: 0, y: 0, w: 0, h: 0 });
    },
    stroke() {},
    fillRect(x: number, y: number, w: number, h: number) {
      draws.push({ color: fillStyle, x, y, w, h });
    },
    clearRect() {},
    drawImage() {},
    createRadialGradient() {
      return { addColorStop() {} };
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, draws };
}

test('V7.0.1 Monster Kid renders through canonical dispatcher in all 4 directions without purple fallback', () => {
  const dirs: Dir[] = ['down', 'up', 'left', 'right'];
  for (const dir of dirs) {
    const { ctx, draws } = createMockCtx();
    const ok = drawOverworldChar(ctx, 'kid', 100, 100, dir, 0, 1.2);
    assert.equal(ok, true, `drawOverworldChar('kid', dir=${dir}) must return true`);
    const colors = new Set(draws.map((d) => d.color.toLowerCase()));
    assert.ok(
      colors.has('#e8c23e') || colors.has('#f5d24e'),
      `Monster Kid (${dir}) must render canonical yellow pixels`,
    );
    assert.ok(!colors.has('#7b6fa8'), `Monster Kid (${dir}) must NEVER draw purple fallback rect`);
    assert.ok(!colors.has('#3a3458'), `Monster Kid (${dir}) must NEVER draw dark purple fallback rect`);
  }

  // All Monster Kid aliases
  for (const alias of ['kid', 'monster_kid', 'kid_monster_npc', 'tpv53_kid_npc']) {
    const { ctx, draws } = createMockCtx();
    assert.equal(drawOverworldChar(ctx, alias, 50, 50, 'right', 1.5, 0.4), true, `alias ${alias}`);
    assert.ok(draws.some((d) => d.color.toLowerCase() === '#e8c23e' || d.color.toLowerCase() === '#f5d24e'));
  }

  // Walking frame produces stride offset compared to idle
  const idle = createMockCtx();
  const walk = createMockCtx();
  drawMonsterKid(idle.ctx, 40, 40, 0, 'down', 0);
  drawMonsterKid(walk.ctx, 40, 40, 0, 'down', Math.PI * 0.2);
  assert.notDeepEqual(idle.draws, walk.draws, 'Monster Kid walking frame must differ from idle');
});

test('V7.0.1 Monster Kid stays valid across slip, hang, jump, saved, and ignored cutscene states & all routes', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = { __ST_VISUALS__: STVisuals };
  try {
    const routes: Array<Record<string, unknown>> = [
      { route: 'pacifist', genocideActive: false },
      { route: 'neutral', genocideActive: false },
      { route: 'genocide', genocideActive: true },
    ];
    for (const flags of routes) {
      const state = createDirectorState();
      const started = triggerDirectedScene(state, 'kid_cliff_event', 'waterfall_quiet_bridge', 140, 108, flags);
      assert.equal(started, true);
      for (let line = 0; line < 4; line++) {
        onDialogueLineAdvance(state, 'kid_cliff_event', line, 'Monster Kid', '...', 'waterfall_quiet_bridge', 140, 108);
        updateDirector(state, 0.05);
        const { ctx, draws } = createMockCtx();
        drawActiveActors(ctx, state, 'waterfall_quiet_bridge', 1.0 + line * 0.4);
        const colors = new Set(draws.map((d) => d.color.toLowerCase()));
        assert.ok(colors.has('#e8c23e') || colors.has('#f5d24e'), `Kid must stay yellow on line ${line}`);
        assert.ok(!colors.has('#7b6fa8'), 'Kid must never degrade to fallback rect during cliff scene');
      }
      assert.equal(auditDirectorIntegrity(state).ok, true);

      // Transition into saved & ignored followups without duplicating Kid
      triggerDirectedScene(state, 'kid_cliff_saved_followup', 'waterfall_quiet_bridge', 140, 108, flags);
      assert.equal(state.actors.filter((a) => a.characterId === 'kid').length, 1);
      triggerDirectedScene(state, 'kid_cliff_ignored_followup', 'waterfall_quiet_bridge', 140, 108, flags);
      assert.equal(state.actors.filter((a) => a.characterId === 'kid').length, 1);
      assert.equal(auditDirectorIntegrity(state).ok, true);
    }
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
  }
});

test('V7.0.1 global sprite dispatcher audit covers EVERY scene sprite and NPC_SPRITE_TO_CHAR entry', () => {
  const sceneSprites = new Set<string>();
  for (const scene of DIRECTED_SCENE_LIST) {
    for (const actor of scene.actors) sceneSprites.add(actor.sprite);
    for (const beat of scene.beats ?? []) {
      if (beat.sprite) sceneSprites.add(beat.sprite);
    }
  }
  for (const key of Object.keys(NPC_SPRITE_TO_CHAR)) {
    sceneSprites.add(NPC_SPRITE_TO_CHAR[key]);
    sceneSprites.add(key);
  }
  sceneSprites.add('annoying_dog');
  sceneSprites.add('frisk');

  for (const key of sceneSprites) {
    const { ctx, draws } = createMockCtx();
    const ok = drawOverworldChar(ctx, key, 100, 100, 'down', 0, 0.5);
    assert.equal(ok, true, `drawOverworldChar must handle sprite "${key}"`);
    assert.ok(draws.length > 0, `sprite "${key}" must emit draw commands`);
  }

  // Ensure NaN is never produced even if callers pass non-finite time
  const { ctx, draws } = createMockCtx();
  drawUndyne(ctx, 10, 10, Number.NaN, 'left', 1);
  drawAlphys(ctx, 30, 10, Number.NaN, 'right', 1);
  drawAsgore(ctx, 50, 10, Number.NaN, 'down', 1);
  drawMonsterKid(ctx, 70, 10, Number.NaN, 'up', 1);
  for (const d of draws) {
    assert.ok(Number.isFinite(d.x) && Number.isFinite(d.y), 'Sprite coordinates must never be NaN');
  }
});

test('V7.0.1 drawObjectWithFacing renders Monster Kid cleanly when facing left/right/up/down and suppresses under cutscene', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = { __ST_VISUALS__: STVisuals };
  try {
    const state = createDirectorState();
    const obj = { id: 'kid_npc', x: 100, y: 100, w: 16, h: 18, sprite: 'kid_monster_npc', solid: true };

    // Player stands to the right -> Kid turns right
    const r = createMockCtx();
    const drewRight = drawObjectWithFacing(r.ctx, state, obj, 130, 100, 0.3, 'waterfall_bridge');
    assert.equal(drewRight, true);
    assert.ok(r.draws.some((d) => d.color.toLowerCase() === '#f5d24e'));
    assert.ok(!r.draws.some((d) => d.color.toLowerCase() === '#7b6fa8'));

    // Cutscene spawns Monster Kid -> static NPC object is suppressed (no duplicate!)
    spawnActor(state, {
      id: 'kid_cutscene_actor',
      sprite: 'kid',
      roomId: 'waterfall_bridge',
      x: 100,
      y: 100,
      facing: 'left',
      waypoints: [],
      sourceEventId: 'kid_cliff_event',
    });
    assert.equal(hasActiveActorForObject(state, obj, 'waterfall_bridge'), true);
    const suppressed = createMockCtx();
    const suppressedResult = drawObjectWithFacing(suppressed.ctx, state, obj, 130, 100, 0.3, 'waterfall_bridge');
    assert.equal(suppressedResult, true);
    assert.equal(suppressed.draws.length, 0, 'Static NPC must NOT draw while directed actor owns kid');
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
  }
});

test('V7.0.1 enforces single instance per (roomId, characterId) across different actorIds and events', () => {
  const state = createDirectorState();

  spawnActor(state, {
    id: 'kid_event_a',
    sprite: 'kid',
    roomId: 'waterfall_bridge',
    x: 80,
    y: 100,
    facing: 'right',
    waypoints: [],
    sourceEventId: 'event_a',
  });
  assert.equal(getCharacterOwner(state, 'kid', 'waterfall_bridge')?.actorId, 'kid_event_a');

  // Spawn same character with a DIFFERENT id and DIFFERENT event while old one is exiting!
  state.actors[0].exiting = true;
  state.actors[0].renderState = 'exiting';
  spawnActor(state, {
    id: 'kid_event_b',
    sprite: 'kid',
    roomId: 'waterfall_bridge',
    x: 120,
    y: 100,
    facing: 'left',
    waypoints: [],
    sourceEventId: 'event_b',
  });

  assert.equal(state.actors.filter((a) => a.characterId === 'kid').length, 1);
  assert.equal(getCharacterOwner(state, 'kid', 'waterfall_bridge')?.actorId, 'kid_event_b');
  assert.equal(getCharacterOwner(state, 'kid', 'waterfall_bridge')?.sourceEventId, 'event_b');
  assert.equal(hasActiveActor(state, 'kid_monster_npc', 'waterfall_bridge'), true);
  assert.equal(auditDirectorIntegrity(state).ok, true);

  // Explicit allowDuplicate opt-in permits intentional crowd clones
  spawnActor(state, {
    id: 'froggit_clone_1',
    sprite: 'froggit',
    roomId: 'ruins_1',
    x: 40,
    y: 60,
    facing: 'down',
    waypoints: [],
    allowDuplicate: true,
  });
  spawnActor(state, {
    id: 'froggit_clone_2',
    sprite: 'froggit',
    roomId: 'ruins_1',
    x: 80,
    y: 60,
    facing: 'down',
    waypoints: [],
    allowDuplicate: true,
  });
  assert.equal(state.actors.filter((a) => a.sprite === 'froggit').length, 2);
  assert.equal(auditDirectorIntegrity(state).ok, true);

  // Alias resolution maps NPC sprite names to canonical characterId
  assert.equal(resolveCharacterId({ sprite: 'kid_monster_npc' }), 'kid');
  assert.equal(resolveCharacterId({ sprite: 'tpv53_kid_npc' }), 'kid');
  assert.equal(resolveCharacterId({ sprite: 'tpv53_black_cat_npc' }), 'black_cat');
  assert.equal(resolveCharacterId({ sprite: 'blue_npc' }), 'blue');
});

test('V7.0.1 rejected triggerDirectedScene leaves zero residue and empty eventId never collides', () => {
  const state = createDirectorState();

  // Unknown scene
  assert.equal(triggerDirectedScene(state, 'nonexistent_event', 'ruins_start', 50, 50), false);
  assert.equal(state.activeEventId, '');
  assert.equal(state.activeRoomId, '');
  assert.equal(state.actors.length, 0);

  // Wrong room for valid scene
  assert.equal(triggerDirectedScene(state, 'kid_cliff_event', 'ruins_start', 50, 50), false);
  assert.equal(state.activeEventId, '');
  assert.equal(state.activeRoomId, '');
  assert.equal(state.actors.length, 0);

  // Blocked by skipIfFlag
  assert.equal(
    triggerDirectedScene(state, 'blue_first_encounter', 'snowdin_forest_entry', 80, 90, { seen_blue_first_encounter: true }),
    false,
  );
  assert.equal(state.activeEventId, '');

  // Empty eventId dialogues must NOT pollute activeEventId or collide on ":0:roomId"
  state.activeEventId = 'stale_scene_id';
  onDialogueLineAdvance(state, '', 0, 'Froggit', 'Ribbit!', 'ruins_1', 60, 60);
  assert.equal(state.activeEventId, '', 'Stale activeEventId must be cleared when no live scene owns room');
  assert.equal(state.triggeredLineKeys[':0:ruins_1'], undefined, 'Must not write colliding empty-event lineKey');
});

test('V7.0.1 keeps NPC suppression during fadeout and cleans up completely on room change and clearAll', () => {
  const state = createDirectorState();
  state.suppressNpcIds = { kid_cliff_npc: true };
  const actor = spawnActor(state, {
    id: 'kid_fade',
    sprite: 'kid',
    roomId: 'waterfall_bridge',
    x: 100,
    y: 100,
    facing: 'down',
    waypoints: [],
    sourceEventId: 'kid_cliff_event',
  });
  endDirectedScene(state, 'kid_cliff_event');
  assert.equal(actor.renderState, 'fading');
  assert.equal(state.suppressNpcIds.kid_cliff_npc, true, 'Static NPC must stay suppressed while fading');

  // Tick until faded out -> actor released, owner purged, suppression lifted
  for (let i = 0; i < 30; i++) updateDirector(state, 0.05);
  assert.equal(state.actors.length, 0);
  assert.equal(Object.keys(state.characterOwners).length, 0);
  assert.equal(Object.keys(state.suppressNpcIds).length, 0);

  // Room transition cleanup
  spawnActor(state, {
    id: 'blue_room_a',
    sprite: 'blue',
    roomId: 'snowdin_a',
    x: 40,
    y: 40,
    facing: 'right',
    waypoints: [],
  });
  handleRoomTransition(state, 'snowdin_a', 'snowdin_b', 100, 100);
  assert.equal(state.actors.length, 0);
  assert.equal(Object.keys(state.characterOwners).length, 0);
  assert.equal(auditDirectorIntegrity(state).ok, true);

  // SAVE/LOAD / New Game full reset cleanup
  spawnActor(state, {
    id: 'toriel_test',
    sprite: 'toriel',
    roomId: 'ruins_1',
    x: 60,
    y: 60,
    facing: 'down',
    waypoints: [],
  });
  clearDirectorState(state);
  assert.equal(state.actors.length, 0);
  assert.equal(Object.keys(state.characterOwners).length, 0);
  assert.equal(auditDirectorIntegrity(state).ok, true);
});
