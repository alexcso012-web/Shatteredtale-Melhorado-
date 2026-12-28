/**
 * Shatteredtale World Expansion Entrypoint.
 * Exposes `window.__ST_WORLD__` for surgical, battle-free integration into
 * `public/shatteredtale-refined.html` via `scripts/build-refined-html.mjs`.
 */
import {
  createKidBridgeAnimState,
  renderKidBridgeAnim,
  renderNewRoomAmbience,
  startKidBridgePhase,
  tickKidBridgeAnim,
} from './ambience';
import { getWorldExpansionDialogue } from './dialogues';
import {
  augmentRooms,
  buildNewRooms,
  isSolidTileId,
  NEW_ROOM_IDS,
  SOLID_TILE_IDS,
} from './rooms';

const kidAnim = createKidBridgeAnimState();

export const STWorld = {
  version: '1.0.0',
  newRoomIds: NEW_ROOM_IDS,
  solidTileIds: SOLID_TILE_IDS,
  isSolidTileId,
  buildNewRooms,
  augmentRooms,
  getDialogue: getWorldExpansionDialogue,
  renderAmbience: renderNewRoomAmbience,
  kidBridge: {
    state: kidAnim,
    startPhase: (phase: Parameters<typeof startKidBridgePhase>[1]) => startKidBridgePhase(kidAnim, phase),
    tick: (dt: number) => tickKidBridgeAnim(kidAnim, dt),
    render: (ctx: CanvasRenderingContext2D, totalTime: number, isGenocide: boolean) =>
      renderKidBridgeAnim(ctx, kidAnim, totalTime, isGenocide),
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_WORLD__: typeof STWorld }).__ST_WORLD__ = STWorld;
}

export {
  NEW_ROOM_IDS,
  SOLID_TILE_IDS,
  augmentRooms,
  buildNewRooms,
  createKidBridgeAnimState,
  getWorldExpansionDialogue,
  isSolidTileId,
  renderKidBridgeAnim,
  renderNewRoomAmbience,
  startKidBridgePhase,
  tickKidBridgeAnim,
};
export * from './rooms';
