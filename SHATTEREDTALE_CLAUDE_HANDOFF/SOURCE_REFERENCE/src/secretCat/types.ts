/**
 * Types for Shatteredtale's secret "Gato Preto do Criador" encounter.
 * Completely isolated from existing enemies, bosses, and route logic.
 */

export type CatRoute = 'pacifist' | 'neutral' | 'genocide';

export type CatMood =
  | 'normal'
  | 'smug'
  | 'happy'
  | 'purr'
  | 'blush'
  | 'my_lady'
  | 'playful'
  | 'attacking'
  | 'unimpressed'
  | 'fleeing'
  | 'tired';

export type CatPhase =
  | 'intro'
  | 'battle'
  | 'outro'
  | 'genocide_line'
  | 'genocide_flee'
  | 'done';

export type CatBulletKind =
  | 'yarn'
  | 'paw'
  | 'mug'
  | 'shard'
  | 'laser'
  | 'pounce'
  | 'zoomie'
  | 'box'
  | 'moth'
  | 'claw'
  | 'fish'
  | 'bell'
  | 'keycap';

export interface CatBullet {
  kind: CatBulletKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  w?: number;
  h?: number;
  shape?: 'circle' | 'bone';
  color: string;
  rule?: 'white' | 'blue' | 'orange';
  damage: number;
  delay?: number;
  age: number;
  maxAge: number;
  bounce?: boolean;
  gravity?: number;
  accelX?: number;
  accelY?: number;
  waveAmp?: number;
  waveFreq?: number;
  waveAxis?: 'x' | 'y';
  homing?: boolean;
  label?: string;
}

export interface CatBoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CatRoundSpec {
  round: number; // 1..12
  title: string;
  duration: number;
  speech: string;
  flavor: string;
  buildBullets: (box: CatBoxRect) => CatBullet[];
}

export interface CatActDef {
  id: string;
  name: string;
}

export interface CatBattleState {
  route: CatRoute;
  phase: CatPhase;
  round: number; // Completed rounds (0..12). Active attack is round + 1.
  introTimer: number; // Entrance walk/slide timer (0 -> 1.15s)
  fleeTimer: number; // Genocide exit dash timer (0 -> 0.85s)
  mood: CatMood;
  petCount: number;
  foodCount: number;
  playCount: number;
  askCount: number;
  myLadyCount: number;
  dodgeAttemptCount: number;
  heartBurstTimer: number;
  purrWaveTimer: number;
  dustPuffs: Array<{ x: number; y: number; vx: number; vy: number; age: number; maxAge: number }>;
  pendingSpeechQueue: string[];
  postSpeechAction: 'menu' | 'dodge' | 'genocide_flee' | 'spare_ready';
  lastRoundTitle: string;
  attackPatternTag: string;
  catOffsetX: number;
  catOffsetY: number;
  catFacing: 1 | -1;
}

export interface CatSeenRegistry {
  pacifist: boolean;
  neutral: boolean;
  genocide: boolean;
}

export interface CatActResult {
  messageText: string;
  speech: string;
  mood: CatMood;
  flavorText: string;
  triggerHearts?: boolean;
  triggerPurr?: boolean;
}

export interface RoomLike {
  id?: string;
  encounterPool?: string[];
  encounterRate?: number;
}
