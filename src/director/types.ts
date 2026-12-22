/**
 * Core types for the Shatteredtale V4.2 Character Movement & Scene Director.
 * Pure TypeScript definitions shared between choreography logic, Canvas renderer,
 * and unit tests.
 */

export type Dir = 'down' | 'up' | 'left' | 'right';

export type EmoteKind = '!' | '?' | '...' | 'heart' | 'note' | 'star';

export type SurpriseKind =
  | 'none'
  | 'blue'
  | 'brothers_bridge'
  | 'undyne'
  | 'toriel_interrupt'
  | 'asgore_mercy'
  | 'barrier_shatter'
  | 'kitchen_burst'
  | 'kid_fall'
  | 'kid_save';

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface Waypoint {
  x: number;
  y: number;
  speed?: number;
  pause?: number;
  face?: Dir;
  emote?: EmoteKind;
  emoteDuration?: number;
}

export interface ActorState {
  id: string;
  sprite: 'blue' | 'zack' | 'toriel' | 'undyne' | 'alphys' | 'asgore' | 'flowey' | 'kid' | 'frisk';
  roomId: string;
  x: number;
  y: number;
  facing: Dir;
  walkPhase: number;
  alpha: number;
  silhouette: number;
  hopY: number;
  waypoints: Waypoint[];
  waypointIdx: number;
  pauseTimer: number;
  emote: EmoteKind | null;
  emoteTimer: number;
  age: number;
  maxAge: number;
  done: boolean;
}

export interface DirectorState {
  actors: ActorState[];
  lastEmotes: Record<string, { kind: EmoteKind; x: number; y: number; timer: number; maxTimer: number }>;
  npcFacing: Record<string, Dir>;
  ambientClock: number;
}

export interface SilhouetteSample {
  /** 1 = pure dark silhouette, 0 = full color reveal */
  silhouette: number;
  /** 0..1 intensity of Blue's iconic glowing cyan eye glint */
  eyeGlow: number;
  /** 0..1 progress along Blue's walk-in */
  walkAmount: number;
  /** 0..1 progress of subtle greeting hand-raise / nod */
  greetAmount: number;
  /** Current stage name for choreography/testing */
  stage: 'emerge' | 'approach' | 'pause' | 'reveal' | 'greet' | 'settle';
}

export interface BridgeBrothersSample {
  blueX: number;
  blueWalk: number;
  blueFacing: Dir;
  zackX: number;
  zackWalk: number;
  zackHopY: number;
  zackFacing: Dir;
  alertVisible: boolean;
  dustActive: boolean;
  stage: 'enter' | 'salute' | 'hold';
}

export interface SurpriseDurationMap {
  [key: string]: number;
}
