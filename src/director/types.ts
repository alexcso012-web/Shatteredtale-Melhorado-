/**
 * Core types for the Shatteredtale V5.7 Character Movement & Scene Director.
 * Pure TypeScript definitions shared between choreography logic, Canvas renderer,
 * and unit tests.
 */

export type Dir = 'down' | 'up' | 'left' | 'right';

export type EmoteKind =
  | '!'
  | '?'
  | '...'
  | 'heart'
  | 'note'
  | 'star'
  | 'sweat'
  | 'spark'
  | 'angry'
  | 'shock'
  | 'wave';

export type ActorSprite =
  | 'blue'
  | 'zack'
  | 'toriel'
  | 'undyne'
  | 'alphys'
  | 'asgore'
  | 'flowey'
  | 'kid'
  | 'frisk'
  | 'mettaton'
  | 'muffet'
  | 'napstablook'
  | 'chara'
  | 'gaster'
  | 'mylady'
  | 'black_cat'
  | 'froggit';

export type ActorMotionStyle =
  | 'walk'
  | 'dash'
  | 'sneak'
  | 'peek'
  | 'hop'
  | 'recoil'
  | 'sink'
  | 'emerge'
  | 'pace'
  | 'wave'
  | 'float'
  | 'glitch';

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
  motion?: ActorMotionStyle;
  hopHeight?: number;
  silhouette?: number;
  targetAlpha?: number;
  wave?: boolean;
  /** V6.1: Follow another active actor dynamically during real-time cutscenes */
  followActorId?: string;
  followOffsetX?: number;
  followOffsetY?: number;
}

export interface SpawnActorOpts {
  id: string;
  sprite: ActorSprite;
  roomId: string;
  x: number;
  y: number;
  facing: Dir;
  waypoints: Waypoint[];
  maxAge?: number;
  initialEmote?: EmoteKind;
  initialEmoteDuration?: number;
  motion?: ActorMotionStyle;
  silhouette?: number;
  alpha?: number;
  spotlight?: boolean;
  sourceEventId?: string;
  holdOnEnd?: boolean;
  clipRatio?: number;
  scale?: number;
  transferToRoom?: string;
  transferX?: number;
  transferY?: number;
}

export interface ActorState {
  id: string;
  sprite: ActorSprite;
  roomId: string;
  x: number;
  y: number;
  originX: number;
  originY: number;
  facing: Dir;
  walkPhase: number;
  alpha: number;
  targetAlpha: number;
  silhouette: number;
  targetSilhouette: number;
  hopY: number;
  hopTimer: number;
  hopDuration: number;
  hopHeight: number;
  motion: ActorMotionStyle;
  waveTimer: number;
  shakeAmp: number;
  shakeTimer: number;
  sinkProgress: number;
  emergeProgress: number;
  dustTimer: number;
  spotlight: boolean;
  holdOnEnd: boolean;
  clipRatio: number;
  scale: number;
  waypoints: Waypoint[];
  waypointIdx: number;
  pauseTimer: number;
  emote: EmoteKind | null;
  emoteTimer: number;
  emoteAge: number;
  age: number;
  maxAge: number;
  done: boolean;
  fadingOut: boolean;
  sourceEventId?: string;
  transferToRoom?: string;
  transferX?: number;
  transferY?: number;
}

export interface RoomTransitionPlan {
  actorId: string;
  sprite: ActorSprite;
  targetRoom: string;
  x: number;
  y: number;
  facing: Dir;
  waypoints: Waypoint[];
  expiresAt: number;
}

export type SceneBeatAction =
  | 'emote'
  | 'hop'
  | 'recoil'
  | 'face_player'
  | 'face_actor'
  | 'walk_to'
  | 'exit'
  | 'sink'
  | 'emerge'
  | 'wave'
  | 'silhouette'
  | 'shake'
  | 'spawn';

export interface SceneBeat {
  lineIdx: number;
  action: SceneBeatAction;
  actorId?: string;
  targetActorId?: string;
  sprite?: ActorSprite;
  x?: number;
  y?: number;
  face?: Dir;
  emote?: EmoteKind;
  duration?: number;
  motion?: ActorMotionStyle;
  silhouette?: number;
  hopHeight?: number;
  speed?: number;
  waypoints?: Waypoint[];
}

export interface DirectedSceneDef {
  eventId: string;
  region: 'ruins' | 'snowdin' | 'waterfall' | 'hotland' | 'core' | 'new_home' | 'true_lab' | 'global';
  rooms?: string[];
  requireAlive?: string[];
  actors: Array<{
    id: string;
    sprite: ActorSprite;
    offsetX: number;
    offsetY: number;
    absX?: number;
    absY?: number;
    facing: Dir;
    motion?: ActorMotionStyle;
    silhouette?: number;
    alpha?: number;
    spotlight?: boolean;
    initialEmote?: EmoteKind;
    initialEmoteDuration?: number;
    maxAge?: number;
    holdOnEnd?: boolean;
    waypoints: Array<Waypoint & { relToPlayer?: boolean }>;
    transferToRoom?: string;
    transferX?: number;
    transferY?: number;
  }>;
  beats?: SceneBeat[];
  note: string;
}

export interface ParsedActionCue {
  emote?: EmoteKind;
  motion?: ActorMotionStyle;
  hopHeight?: number;
  shakeAmp?: number;
  recoil?: boolean;
  wave?: boolean;
  sink?: boolean;
  emerge?: boolean;
  label?: string;
}

export interface DirectorStats {
  scenesTriggered: number;
  lineCuesTriggered: number;
  actionFallbackCues: number;
  roomTransfersCompleted: number;
}

export interface DirectorState {
  actors: ActorState[];
  lastEmotes: Record<string, { kind: EmoteKind; x: number; y: number; timer: number; maxTimer: number }>;
  npcFacing: Record<string, Dir>;
  npcMicroPhase: Record<string, number>;
  roomNpcAnchors: Record<string, Record<string, { x: number; y: number }>>;
  pendingTransfers: RoomTransitionPlan[];
  triggeredLineKeys: Record<string, boolean>;
  activeEventId: string;
  activeSpeaker: string;
  activeLineIdx: number;
  ambientClock: number;
  stats: DirectorStats;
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
