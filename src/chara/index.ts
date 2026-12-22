/**
 * Shatteredtale — Expanded Chara Companion System Entrypoint.
 * Exposes `window.__ST_CHARA__` for surgical integration into
 * `public/shatteredtale-refined.html` via `scripts/build-refined-html.mjs`.
 */
import { CharaCompanionEngine, CHARA_STATE_KEY, createDefaultCharaState, detectCharaRoute, loadCharaState, saveCharaState } from './engine';
import { CHARA_MOODS, drawCharaDialogueOverlay, drawCharaEndFx, moodToDefaultFx, moodToPortrait } from './expressions';
import { getCategoryObjectReaction, OBJECT_REACTIONS } from './objects';
import { isSafeForProactiveChara } from './proactive';
import { getAllCoveredRoomIds, ROOM_DIALOGUES } from './rooms';

const defaultEngine = new CharaCompanionEngine();

export const STChara = {
  version: '1.0.0',
  storageKey: CHARA_STATE_KEY,
  moods: CHARA_MOODS,
  engine: defaultEngine,
  createEngine: () => new CharaCompanionEngine(),
  createDefaultState: createDefaultCharaState,
  loadState: loadCharaState,
  saveState: saveCharaState,
  detectRoute: detectCharaRoute,
  moodToPortrait,
  moodToDefaultFx,
  isSafeForProactive: isSafeForProactiveChara,
  getAllCoveredRoomIds,
  getCoverageSummary: () => defaultEngine.getCoverageSummary(),
  getTalkDialogue: (ctx: Parameters<CharaCompanionEngine['getTalkDialogue']>[0], legacy?: Parameters<CharaCompanionEngine['getTalkDialogue']>[1]) =>
    defaultEngine.getTalkDialogue(ctx, legacy),
  getObjectReaction: (ctx: Parameters<CharaCompanionEngine['getObjectReaction']>[0], onInteractId: string, nowMs?: number) =>
    defaultEngine.getObjectReaction(ctx, onInteractId, nowMs),
  onRoomEnter: (ctx: Parameters<CharaCompanionEngine['onRoomEnter']>[0]) => defaultEngine.onRoomEnter(ctx),
  tickIdle: (dt: number, isMoving: boolean, ctx: Parameters<CharaCompanionEngine['tickIdle']>[2], nowMs?: number) =>
    defaultEngine.tickIdle(dt, isMoving, ctx, nowMs),
  tickFx: (dt: number) => defaultEngine.tickFx(dt),
  triggerEndFx: (fx?: Parameters<CharaCompanionEngine['triggerEndFx']>[0], duration?: number) =>
    defaultEngine.triggerEndFx(fx, duration),
  drawEndFx: (ctx: CanvasRenderingContext2D, x: number, y: number) => defaultEngine.drawEndFx(ctx, x, y),
  drawDialogueOverlay: drawCharaDialogueOverlay,
  rooms: ROOM_DIALOGUES,
  objects: OBJECT_REACTIONS,
  getCategoryObjectReaction,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_CHARA__: typeof STChara }).__ST_CHARA__ = STChara;
}

export {
  CHARA_MOODS,
  CHARA_STATE_KEY,
  CharaCompanionEngine,
  OBJECT_REACTIONS,
  ROOM_DIALOGUES,
  createDefaultCharaState,
  detectCharaRoute,
  drawCharaDialogueOverlay,
  drawCharaEndFx,
  getAllCoveredRoomIds,
  getCategoryObjectReaction,
  isSafeForProactiveChara,
  loadCharaState,
  moodToDefaultFx,
  moodToPortrait,
  saveCharaState,
};
export * from './types';
