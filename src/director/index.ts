/**
 * Shatteredtale V5.7 — Character Movement & Scene Director entrypoint.
 * Attaches `window.__ST_DIRECTOR__` to orchestrate theatrical entrances, exits,
 * silhouette reveals, per-line dialogue reactions, room transition continuity,
 * Toriel's rescue/basement farewell walk, and NPC proximity turning.
 */
import {
  clearDirectorState,
  createDirectorState,
  endDirectedScene,
  handleRoomTransition,
  hasActiveActor,
  onDialogueLineAdvance,
  registerLiveAnchor,
  registerRoomNpcAnchors,
  startTorielBasementExit,
  SURPRISE_DURATIONS,
  triggerDirectedScene,
  triggerEmote,
  updateDirector,
} from './choreography';
import {
  drawActiveActors,
  drawObjectWithFacing,
  drawSurpriseScene,
  drawTorielRescueScene,
  getActorDebugList,
} from './renderer';
import { DIRECTED_SCENE_LIST } from './scenes';
import type { ActorSprite, DirectorState, EmoteKind, SurpriseKind } from './types';

export interface STDirectorAPI {
  version: string;
  durations: Readonly<Record<string, number>>;
  getDuration: (kind: string, fallback: number) => number;
  tick: (dt: number) => void;
  startTorielExit: (roomId: string, x?: number, y?: number) => void;
  pulseEmote: (id: string, kind: EmoteKind, x: number, y: number, duration?: number) => void;
  triggerScene: (
    eventId: string,
    roomId: string,
    playerX: number,
    playerY: number,
    flags?: Record<string, unknown>,
  ) => boolean;
  onDialogueLine: (
    eventId: string,
    lineIdx: number,
    speaker: string | undefined,
    text: string | undefined,
    roomId: string,
    playerX: number,
    playerY: number,
  ) => void;
  onSceneEnd: (eventId?: string) => void;
  onRoomChange: (fromRoom: string, toRoom: string, playerX: number, playerY: number) => void;
  clearAll: () => void;
  drawSurpriseScene: (
    ctx: CanvasRenderingContext2D,
    kind: SurpriseKind,
    remaining: number,
    t: number,
    isGenocide?: boolean,
  ) => boolean;
  drawSurpriseProgress: (
    ctx: CanvasRenderingContext2D,
    kind: SurpriseKind,
    progress: number,
    t: number,
    isGenocide?: boolean,
  ) => boolean;
  drawTorielRescueScene: (ctx: CanvasRenderingContext2D, remaining: number, t: number) => boolean;
  drawActiveActors: (ctx: CanvasRenderingContext2D, roomId: string, t: number) => void;
  registerRoomNpcs: (
    roomId: string,
    objects: ReadonlyArray<{ x: number; y: number; w: number; h: number; sprite: string }>,
  ) => void;
  registerLiveAnchor: (roomId: string, sprite: ActorSprite, x: number, y: number) => void;
  hasActiveActor: (sprite: string, roomId?: string) => boolean;
  drawObjectWithFacing: (
    ctx: CanvasRenderingContext2D,
    obj: { id: string; x: number; y: number; w: number; h: number; sprite: string; solid?: boolean },
    playerX: number,
    playerY: number,
    t: number,
    roomId?: string,
  ) => boolean;
  debugActors: () => ReturnType<typeof getActorDebugList>;
  getAuditStats: () => {
    registeredScenes: number;
    scenesByRegion: Record<string, number>;
    activeActors: number;
    stats: DirectorState['stats'];
  };
}

const state: DirectorState = createDirectorState();

export const STDirector: STDirectorAPI = {
  version: '6.1-scene-director',
  durations: SURPRISE_DURATIONS,
  getDuration(kind: string, fallback: number): number {
    return SURPRISE_DURATIONS[kind] ?? fallback;
  },
  tick(dt: number): void {
    updateDirector(state, dt);
  },
  startTorielExit(roomId: string, x = 92, y = 64): void {
    startTorielBasementExit(state, roomId, x, y);
  },
  pulseEmote(id: string, kind: EmoteKind, x: number, y: number, duration = 0.85): void {
    triggerEmote(state, id, kind, x, y, duration);
  },
  triggerScene(eventId, roomId, playerX, playerY, flags): boolean {
    return triggerDirectedScene(state, eventId, roomId, playerX, playerY, flags);
  },
  onDialogueLine(eventId, lineIdx, speaker, text, roomId, playerX, playerY): void {
    onDialogueLineAdvance(state, eventId, lineIdx, speaker, text, roomId, playerX, playerY);
  },
  onSceneEnd(eventId): void {
    endDirectedScene(state, eventId);
  },
  onRoomChange(fromRoom, toRoom, playerX, playerY): void {
    handleRoomTransition(state, fromRoom, toRoom, playerX, playerY);
  },
  clearAll(): void {
    clearDirectorState(state);
  },
  drawSurpriseScene(ctx, kind, remaining, t, isGenocide = false): boolean {
    const dur = SURPRISE_DURATIONS[kind] ?? 1.25;
    const progress = 1 - Math.max(0, Math.min(dur, remaining)) / dur;
    return drawSurpriseScene(ctx, kind, progress, t, isGenocide);
  },
  drawSurpriseProgress(ctx, kind, progress, t, isGenocide = false): boolean {
    return drawSurpriseScene(ctx, kind, progress, t, isGenocide);
  },
  drawTorielRescueScene(ctx, remaining, t): boolean {
    const dur = 1.05;
    const progress = 1 - Math.max(0, Math.min(dur, remaining)) / dur;
    return drawTorielRescueScene(ctx, progress, t);
  },
  drawActiveActors(ctx, roomId, t): void {
    drawActiveActors(ctx, state, roomId, t);
  },
  registerRoomNpcs(roomId, objects): void {
    registerRoomNpcAnchors(state, roomId, objects);
  },
  registerLiveAnchor(roomId, sprite, x, y): void {
    registerLiveAnchor(state, roomId, sprite, x, y);
  },
  hasActiveActor(sprite, roomId): boolean {
    return hasActiveActor(state, sprite, roomId);
  },
  drawObjectWithFacing(ctx, obj, playerX, playerY, t, roomId): boolean {
    return drawObjectWithFacing(ctx, state, obj, playerX, playerY, t, roomId);
  },
  debugActors() {
    return getActorDebugList(state);
  },
  getAuditStats() {
    const scenesByRegion: Record<string, number> = {};
    for (const s of DIRECTED_SCENE_LIST) {
      scenesByRegion[s.region] = (scenesByRegion[s.region] ?? 0) + 1;
    }
    return {
      registeredScenes: DIRECTED_SCENE_LIST.length,
      scenesByRegion,
      activeActors: state.actors.length,
      stats: { ...state.stats },
    };
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_DIRECTOR__: STDirectorAPI }).__ST_DIRECTOR__ = STDirector;
}
