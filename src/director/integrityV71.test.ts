import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  clearDirectorState,
  createDirectorState,
  handleRoomTransition,
  hasActiveActor,
  isNpcSuppressed,
  isOverlayOwned,
  releaseCharacter,
  setOverlayOwnedChars,
  spawnActor,
  triggerDirectedScene,
} from './choreography';
import { drawActiveActors, drawTorielRescueScene, hasActiveActorForObject } from './renderer';

function makeCanvasStub() {
  const counts: Record<string, number> = {};
  const bump = (k: string) => {
    counts[k] = (counts[k] ?? 0) + 1;
  };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    globalAlpha: 1,
    lineWidth: 1,
    font: '',
    save: () => {},
    restore: () => {},
    fillRect: () => {},
    strokeRect: () => {},
    beginPath: () => {},
    closePath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    rect: () => {},
    arc: () => {},
    fill: () => {},
    stroke: () => {},
    clip: () => {},
    translate: () => {},
    rotate: () => {},
    fillText: () => {},
    createRadialGradient: () => ({ addColorStop: () => {} }),
  } as unknown as CanvasRenderingContext2D;
  return { ctx, counts, bump };
}

test('V7.1 A: Flowey fireball rescue maintains strictly ONE Flowey instance across the entire sequence', () => {
  const state = createDirectorState();

  // 1. Trigger initial Flowey encounter in ruins_flowey (spawns holdOnEnd flowey_intro_v62)
  assert.equal(triggerDirectedScene(state, 'flowey_first_encounter', 'ruins_flowey', 152, 130, {}), true);
  assert.equal(hasActiveActor(state, 'flowey', 'ruins_flowey'), true);

  // 2. Simulate reveal_toriel_rescue handoff: release Flowey actor + suppress flowey_npc + claim overlay ownership
  const released = releaseCharacter(state, 'flowey', 'ruins_flowey', 'flowey_npc');
  assert.equal(released, 1);
  setOverlayOwnedChars(state, 'ruins_flowey', ['flowey', 'toriel']);

  assert.equal(isOverlayOwned(state, 'flowey', 'ruins_flowey'), true);
  assert.equal(isOverlayOwned(state, 'toriel', 'ruins_flowey'), true);
  assert.equal(isNpcSuppressed(state, 'flowey_npc'), true);
  assert.equal(hasActiveActor(state, 'flowey', 'ruins_flowey'), true);
  assert.equal(hasActiveActorForObject(state, { id: 'flowey_npc', sprite: 'flowey' }, 'ruins_flowey'), true);

  // Even if another Flowey actor were spawned while overlay owns it, drawActiveActors MUST skip it!
  spawnActor(state, {
    id: 'stray_flowey',
    sprite: 'flowey',
    roomId: 'ruins_flowey',
    x: 152,
    y: 96,
    facing: 'down',
    waypoints: [],
  });
  const stub = makeCanvasStub();
  (globalThis as unknown as { window: Record<string, unknown> }).window = {
    __ST_VISUALS__: {
      drawOverworldChar: (_ctx: unknown, sprite: string) => {
        stub.bump(`actor:${sprite}`);
        return true;
      },
      drawFlowey: () => {
        stub.bump('overlay:flowey');
      },
      drawToriel: () => {
        stub.bump('overlay:toriel');
      },
    },
  };

  try {
    drawActiveActors(stub.ctx, state, 'ruins_flowey', 1.0);
    assert.equal(stub.counts['actor:flowey'] ?? 0, 0, 'Overlay-owned Flowey must never double-draw via drawActiveActors');

    // Verify drawTorielRescueScene draws EXACTLY 1 Flowey at every progress sample in [0, 1]
    for (const p of [0, 0.1, 0.25, 0.35, 0.45, 0.46, 0.5, 0.7, 0.9, 1.0]) {
      stub.counts['overlay:flowey'] = 0;
      const ok = drawTorielRescueScene(stub.ctx, p, 2.0);
      assert.equal(ok, true);
      assert.equal(
        stub.counts['overlay:flowey'],
        1,
        `Expected exactly 1 Flowey at rescue progress p=${p}, got ${stub.counts['overlay:flowey']}`,
      );
    }
  } finally {
    delete (globalThis as unknown as { window?: Record<string, unknown> }).window;
  }

  // 3. Overlay finishes -> ownership releases cleanly
  releaseCharacter(state, 'flowey', 'ruins_flowey');
  setOverlayOwnedChars(state, 'ruins_flowey', []);
  assert.equal(isOverlayOwned(state, 'flowey', 'ruins_flowey'), false);
  assert.equal(hasActiveActor(state, 'flowey', 'ruins_flowey'), false);
});

test('V7.1 B: overlayOwnedChars cleans up cleanly on room transition and clearDirectorState', () => {
  const state = createDirectorState();
  setOverlayOwnedChars(state, 'ruins_flowey', ['flowey', 'toriel']);
  assert.equal(isOverlayOwned(state, 'flowey', 'ruins_flowey'), true);

  // Other room must NOT be affected
  assert.equal(isOverlayOwned(state, 'flowey', 'ruins_entrance'), false);

  handleRoomTransition(state, 'ruins_flowey', 'ruins_entrance', 160, 180);
  assert.equal(isOverlayOwned(state, 'flowey', 'ruins_flowey'), false);

  // Idempotent double release
  setOverlayOwnedChars(state, 'ruins_flowey', []);
  setOverlayOwnedChars(state, 'ruins_flowey', ['flowey']);
  clearDirectorState(state);
  assert.equal(isOverlayOwned(state, 'flowey', 'ruins_flowey'), false);
});

test('V7.1 C: built V7.1 HTML enforces Flowey fireball handoff, hlBlueWalkActive dedup, and startBattle cleanup', () => {
  const htmlPath = path.resolve(process.cwd(), 'shatteredtale-refined V7.1.html');
  if (!fs.existsSync(htmlPath)) return;
  const html = fs.readFileSync(htmlPath, 'utf8');

  assert.ok(html.includes('releaseCharacter("flowey",this.roomId,"flowey_npc")'));
  assert.ok(html.includes('setOverlayOwnedChars(this.roomId,["flowey","toriel"])'));
  assert.ok(html.includes('this.torielFireballTimer===0&&window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.setOverlayOwnedChars'));
  assert.ok(html.includes('(this.torielFireballTimer>0&&l.sprite==="flowey")'));
  assert.ok(html.includes('this.torielFireballTimer<=0'));
  assert.ok(html.includes('window.__ST_DIRECTOR__.hasActiveActor("blue",this.roomId))&&sp(e,this.hlBlueWalkX+8'));
  assert.ok(html.includes('startBattle(e,t){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onSceneEnd'));
  assert.ok(html.includes('Shatteredtale V7.1 — Integridade e Polimento'));
});
