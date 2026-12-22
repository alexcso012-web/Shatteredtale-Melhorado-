/**
 * Shatteredtale V4.2 — Character Movement & Scene Director entrypoint.
 * Attaches `window.__ST_DIRECTOR__` to orchestrate theatrical entrances, exits,
 * silhouette reveals, Toriel's rescue/basement farewell walk, and NPC proximity turning.
 */
import {
  createDirectorState,
  startTorielBasementExit,
  SURPRISE_DURATIONS,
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
import type { DirectorState, EmoteKind, SurpriseKind } from './types';

export interface STDirectorAPI {
  version: string;
  durations: Readonly<Record<string, number>>;
  getDuration: (kind: string, fallback: number) => number;
  tick: (dt: number) => void;
  startTorielExit: (roomId: string, x?: number, y?: number) => void;
  pulseEmote: (id: string, kind: EmoteKind, x: number, y: number, duration?: number) => void;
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
  drawObjectWithFacing: (
    ctx: CanvasRenderingContext2D,
    obj: { id: string; x: number; y: number; w: number; h: number; sprite: string; solid?: boolean },
    playerX: number,
    playerY: number,
    t: number,
  ) => boolean;
  debugActors: () => ReturnType<typeof getActorDebugList>;
}

const state: DirectorState = createDirectorState();

export const STDirector: STDirectorAPI = {
  version: '4.2-scene-director',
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
  drawObjectWithFacing(ctx, obj, playerX, playerY, t): boolean {
    return drawObjectWithFacing(ctx, state, obj, playerX, playerY, t);
  },
  debugActors() {
    return getActorDebugList(state);
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_DIRECTOR__: STDirectorAPI }).__ST_DIRECTOR__ = STDirector;
}
