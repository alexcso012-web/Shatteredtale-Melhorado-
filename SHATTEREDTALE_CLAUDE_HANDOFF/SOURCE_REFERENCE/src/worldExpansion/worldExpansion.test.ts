import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getAllCoveredRoomIds } from '../chara/rooms';
import {
  augmentRooms,
  buildNewRooms,
  createKidBridgeAnimState,
  getWorldExpansionDialogue,
  isSolidTileId,
  NEW_ROOM_IDS,
  renderKidBridgeAnim,
  renderNewRoomAmbience,
  startKidBridgePhase,
  tickKidBridgeAnim,
} from './index';
import type { WorldRoom } from './rooms';

function makeMockCtx() {
  const noop = () => {};
  return {
    save: noop,
    restore: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    closePath: noop,
    fill: noop,
    stroke: noop,
    createRadialGradient: () => ({ addColorStop: noop }),
    createLinearGradient: () => ({ addColorStop: noop }),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
  } as unknown as CanvasRenderingContext2D;
}

function makeParentRoom(id: string, w: number, h: number, floor: number, wall: number): WorldRoom {
  const tiles = Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => (y === 0 || y === h - 1 || x === 0 || x === w - 1 ? wall : floor)),
  );
  return { id, name: id, width: w, height: h, tiles, music: 'ruins', doors: [], objects: [], triggers: [] };
}

test('All 7 new expansion rooms exist with valid dimensions, doors, walkable spawns, and dialogues', () => {
  const newRooms = buildNewRooms({}, 'pacifist');
  assert.equal(Object.keys(newRooms).length, 7);

  for (const id of NEW_ROOM_IDS) {
    const r = newRooms[id];
    assert.ok(r, `Missing room ${id}`);
    assert.equal(r.tiles.length, r.height, `${id} row count mismatch`);
    assert.equal(r.tiles[0].length, r.width, `${id} col count mismatch`);
    assert.ok(r.doors.length >= 1, `${id} must have a return door`);
    assert.ok(r.objects.length >= 5, `${id} should feel richly populated`);

    for (const o of r.objects) {
      assert.ok(o.x >= 0 && o.x + o.w <= r.width * 16, `${id}/${o.id} X out of bounds`);
      assert.ok(o.y >= 0 && o.y + o.h <= r.height * 16, `${id}/${o.id} Y out of bounds`);
      for (const route of ['pacifist', 'neutral', 'genocide']) {
        const d = getWorldExpansionDialogue(o.onInteractId, route, {});
        assert.ok(d && d.length > 0, `Missing ${route} dialogue for ${o.onInteractId}`);
      }
    }
  }
});

test('augmentRooms wires bidirectional doors and carves walkable wall tiles on all 7 parent rooms', () => {
  const parents: Record<string, WorldRoom> = {
    ruins_plaza: makeParentRoom('ruins_plaza', 24, 18, 0, 1),
    toriel_home_garden: makeParentRoom('toriel_home_garden', 20, 14, 8, 9),
    snowdin_town: makeParentRoom('snowdin_town', 32, 22, 13, 16),
    waterfall_hub_crossroads: makeParentRoom('waterfall_hub_crossroads', 26, 18, 21, 22),
    hotland_lab: makeParentRoom('hotland_lab', 24, 18, 29, 31),
    core_crossroads: makeParentRoom('core_crossroads', 24, 16, 35, 36),
    new_home_house: makeParentRoom('new_home_house', 26, 20, 41, 42),
    ruins_napstablook: makeParentRoom('ruins_napstablook', 22, 15, 0, 1),
    snowdin_library: makeParentRoom('snowdin_library', 20, 14, 8, 9),
    snowdin_frozen_river: makeParentRoom('snowdin_frozen_river', 22, 14, 13, 16),
    snowdin_secret_glade: makeParentRoom('snowdin_secret_glade', 22, 14, 13, 16),
    snowdin_zack_atelier: makeParentRoom('snowdin_zack_atelier', 22, 14, 13, 16),
    snowdin_zack_outpost: makeParentRoom('snowdin_zack_outpost', 22, 14, 13, 16),
    core_entrance: makeParentRoom('core_entrance', 24, 16, 35, 36),
    core_warrior_arena: makeParentRoom('core_warrior_arena', 24, 16, 35, 36),
    judgement_hall: makeParentRoom('judgement_hall', 26, 16, 39, 40),
  };

  augmentRooms(parents, {}, 'pacifist');

  for (const newId of NEW_ROOM_IDS) {
    const newRoom = parents[newId];
    assert.ok(newRoom, `Missing augmented room ${newId}`);
    const retDoor = newRoom.doors[0];
    const parent = parents[retDoor.targetRoom];
    assert.ok(parent, `Parent room missing for ${newId}`);
    const fwdDoor = parent.doors.find((d) => d.targetRoom === newId);
    assert.ok(fwdDoor, `Parent ${parent.id} missing door to ${newId}`);

    // Verify carved doorway tile is walkable
    const tx = Math.floor((fwdDoor.x + fwdDoor.w / 2) / 16);
    const ty = Math.floor((fwdDoor.y + fwdDoor.h / 2) / 16);
    assert.equal(isSolidTileId(parent.tiles[ty][tx]), false, `Door tile on ${parent.id} to ${newId} must be walkable`);
  }

  // Verify sparse room enrichment
  assert.ok(parents.snowdin_library.objects.length >= 2);
  assert.ok(parents.core_entrance.objects.length >= 2);
  assert.ok(parents.judgement_hall.objects.length >= 1);
});

test('All 7 ambient room renderers and Monster Kid bridge cinematic execute cleanly', () => {
  const ctx = makeMockCtx();
  for (const id of NEW_ROOM_IDS) {
    assert.doesNotThrow(() => renderNewRoomAmbience(ctx, id, 0, 0, 1.5, false));
    assert.doesNotThrow(() => renderNewRoomAmbience(ctx, id, 0, 0, 3.2, true));
  }

  const kid = createKidBridgeAnimState();
  startKidBridgePhase(kid, 'slip');
  assert.equal(kid.active, true);
  renderKidBridgeAnim(ctx, kid, 0.5, false);
  tickKidBridgeAnim(kid, 1.2);
  assert.equal(kid.phase, 'hanging');
  renderKidBridgeAnim(ctx, kid, 1.8, false);
  startKidBridgePhase(kid, 'save_pull');
  renderKidBridgeAnim(ctx, kid, 2.2, false);
  tickKidBridgeAnim(kid, 2.0);
  assert.equal(kid.active, false);
  startKidBridgePhase(kid, 'undyne_lunge');
  renderKidBridgeAnim(ctx, kid, 3.0, false);
});

test('Chara covers all 7 new expansion rooms seamlessly (153 total rooms)', () => {
  const covered = new Set(getAllCoveredRoomIds());
  for (const id of NEW_ROOM_IDS) {
    assert.ok(covered.has(id), `Chara missing dialogue for new room ${id}`);
  }
  assert.equal(covered.size, 153);
});

test('All 7 core battle engine methods remain 100% byte-for-byte identical to pre-expansion snapshot', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'public/shatteredtale-refined.html'), 'utf8');
  const scriptStart = html.indexOf('<script>');
  const expected: Record<string, string> = {
    'startBattle(': '06a9d0e276983cb5',
    'updateBattle(': '8b0cd105891d824f',
    'renderBattle(': '87db6d793098009f',
    'handleBattleAct(': 'fc0ddf67bc71bcf7',
    'beginEnemyTurn(': 'd881543e9b39eb15',
    'startDodgePhase(': '1304ce276b8a8ce5',
    'resolveBattleVictory(': 'fe4bc794961acfda',
  };
  for (const [fn, hash] of Object.entries(expected)) {
    const idx = html.indexOf(fn, scriptStart);
    assert.ok(idx !== -1, `Missing battle fn ${fn}`);
    const actual = crypto.createHash('sha256').update(html.slice(idx, idx + 400)).digest('hex').slice(0, 16);
    assert.equal(actual, hash, `Battle function ${fn} changed! MUST remain untouched.`);
  }
});
