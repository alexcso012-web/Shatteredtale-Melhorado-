/**
 * Core types for the Shatteredtale V6.2 Real-Time Overworld Cutscene & Scene Director.
 * Pure TypeScript definitions shared between choreography logic, Canvas renderer,
 * and unit tests.
 */

export type Dir = 'down' | 'up' | 'left' | 'right';

export type ActorOwnership = 'director' | 'npc' | 'follower' | 'cutscene';

export type ActorRenderState = 'active' | 'exiting' | 'fading' | 'released';

export interface CharacterInstanceRecord {
  characterId: string;
  actorId: string;
  sourceEventId: string;
  roomId: string;
  ownership: ActorOwnership;
  renderState: ActorRenderState;
}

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
  | 'glitch'
  | 'speak'
  | 'listen'
  | 'handshake'
  | 'point'
  | 'reach'
  | 'slip'
  | 'hang'
  | 'jump'
  | 'land';

export type PlayerPose = 'idle' | 'handshake' | 'reach' | 'shock' | 'step_back' | 'listen';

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

export interface FootprintMark {
  x: number;
  y: number;
  alpha: number;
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
  /** V6.2: Optional departure/acting triggers on arrival */
  handshakePartner?: string;
  leaveFootprints?: boolean;
}

export interface SpawnActorOpts {
  id: string;
  sprite: ActorSprite;
  /** V7.0.1: Canonical character identity used to prevent duplicate instances per room */
  characterId?: string;
  ownership?: ActorOwnership;
  /** V7.0.1: Explicit opt-in for intentional crowd/echo duplicates using the same sprite */
  allowDuplicate?: boolean;
  roomId: string;
  x: number;
  y: number;
  facing: Dir;
  waypoints: Waypoint[];
  exitWaypoints?: Waypoint[];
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
  leaveFootprints?: boolean;
  transferToRoom?: string;
  transferX?: number;
  transferY?: number;
}

export interface ActorState {
  id: string;
  sprite: ActorSprite;
  /** V7.0.1: Canonical identity, ownership and lifecycle state */
  characterId: string;
  ownership: ActorOwnership;
  renderState: ActorRenderState;
  allowDuplicate?: boolean;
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
  exitWaypoints: Waypoint[];
  exiting: boolean;
  waypointIdx: number;
  pauseTimer: number;
  emote: EmoteKind | null;
  emoteTimer: number;
  emoteAge: number;
  age: number;
  maxAge: number;
  done: boolean;
  fadingOut: boolean;
  /** V6.2: Dialogue-synced speaking/listening state & physical interaction state */
  speaking: boolean;
  speakPhase: number;
  actionTimer: number;
  handshakePartner: string | null;
  handshakeTimer: number;
  handshakeDuration: number;
  /** V6.2: Smooth ballistic jump arc (Undyne bridge rescue, dramatic leaps) */
  jumpStartX: number;
  jumpStartY: number;
  jumpTargetX: number;
  jumpTargetY: number;
  jumpHeight: number;
  jumpTimer: number;
  jumpDuration: number;
  /** V6.2: Snow/dust footprint trail behind walking characters */
  leaveFootprints: boolean;
  footprintAccum: number;
  trailFootprints: FootprintMark[];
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
  | 'spawn'
  | 'handshake'
  | 'point'
  | 'reach'
  | 'slip'
  | 'hang'
  | 'jump'
  | 'land'
  | 'speak'
  | 'idle';

export interface SceneBeat {
  lineIdx: number;
  action: SceneBeatAction;
  actorId?: string;
  targetActorId?: string;
  sprite?: ActorSprite;
  x?: number;
  y?: number;
  relToPlayer?: boolean;
  face?: Dir;
  emote?: EmoteKind;
  duration?: number;
  motion?: ActorMotionStyle;
  silhouette?: number;
  hopHeight?: number;
  speed?: number;
  waypoints?: Waypoint[];
  playerFacing?: Dir;
  playerPose?: PlayerPose;
  playerEmote?: EmoteKind;
  /** Optional short beat guard to let dramatic falls/jumps breathe */
  lockDialogue?: number;
  /** Optional external world cue tag (e.g. 'kid_slip', 'kid_save', 'kid_undyne_lunge') */
  worldCue?: string;
}

export interface DirectedSceneDef {
  eventId: string;
  region: 'ruins' | 'snowdin' | 'waterfall' | 'hotland' | 'core' | 'new_home' | 'true_lab' | 'global';
  rooms?: string[];
  requireAlive?: string[];
  /** V6.2: True when scene is staged directly in the real overworld (no opaque surprise overlay) */
  liveOverworld?: boolean;
  /** V6.2: Explicit static NPC object IDs suppressed during the live scene */
  suppressNpcIds?: string[];
  /** V6.2: Skip launching this scene if any of these flags is truthy (e.g. repeat talk) */
  skipIfFlag?: string[];
  actors: Array<{
    id: string;
    sprite: ActorSprite;
    offsetX?: number;
    offsetY?: number;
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
    leaveFootprints?: boolean;
    waypoints: Array<Waypoint & { relToPlayer?: boolean }>;
    /** V6.2: Real-time departure choreography played after dialogue finishes */
    exitWaypoints?: Array<Waypoint & { relToPlayer?: boolean }>;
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
  handshakesPerformed: number;
  departuresCompleted: number;
  jumpsPerformed: number;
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
  activeRoomId: string;
  activeSpeaker: string;
  activeLineIdx: number;
  ambientClock: number;
  /** V6.2: Live protagonist acting state synchronized with the directed scene */
  playerFacingOverride: Dir | null;
  playerPose: PlayerPose;
  playerPoseTimer: number;
  playerEmote: { kind: EmoteKind; timer: number; age: number } | null;
  suppressNpcIds: Record<string, boolean>;
  /** V6.2: Short non-softlocking dialogue beat lock for key physical events */
  actionLockTimer: number;
  /** V6.2: One-shot world cues consumed by the base game loop */
  pendingWorldCues: string[];
  /** V7.0.1: Single-source-of-truth active character ownership registry */
  characterOwners: Record<string, CharacterInstanceRecord>;
  /** V7.1: Characters currently owned exclusively by a live cinematic overlay (per roomId) */
  overlayOwnedChars: Record<string, string[]>;
  /** V7.2: Live speech activity synced from typewriter cadence (false during '...' silences or after line reveal) */
  dialogueTypingActive: boolean;
  /** V7.2: Last room speaker ID used to trigger subtle attentive turn reactions */
  lastActiveSpeakerId: string;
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
