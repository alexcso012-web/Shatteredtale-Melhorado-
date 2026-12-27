/**
 * Shared types for Shatteredtale V6.0 Evolution Engine.
 * 100% local, free, procedural WebAudio & Canvas 2D presentation enhancements.
 * Strictly zero gameplay/difficulty/round/dialogue-variation mutations.
 */

export type RegionId =
  | 'ruins'
  | 'home'
  | 'vila_fds'
  | 'mylady_house'
  | 'snowdin'
  | 'waterfall'
  | 'hotland'
  | 'core'
  | 'new_home'
  | 'judgement'
  | 'truelab'
  | 'gaster_limbo'
  | 'surface'
  | 'unknown';

export interface ResolvedLocation {
  groupKey: string;
  region: RegionId;
  label: string;
  subtitle: string;
  accent: string;
  bg: string;
  doorMaterial: DoorMaterial;
}

export type DoorMaterial = 'stone' | 'wood' | 'snow' | 'water' | 'metal' | 'glass' | 'void';

export interface RegionMeta {
  id: RegionId;
  label: string;
  subtitle: string;
  accent: string;
  bg: string;
  doorMaterial: DoorMaterial;
  stepColor: string;
  particleColor: string;
  particleAlt: string;
}

export interface StepPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  color: string;
  kind: 'puff' | 'ripple' | 'spark';
}

export interface AmbienceParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
  alt: boolean;
}

export interface RegionPlaque {
  regionId: RegionId;
  label: string;
  subtitle: string;
  accent: string;
  bg: string;
  timer: number;
  duration: number;
}

export interface BattleFloatText {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  age: number;
  maxAge: number;
  scale: number;
}

export interface SlashSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  age: number;
  maxAge: number;
  size: number;
}

export interface ArenaMoodParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

export interface EvoV60State {
  currentRegion: RegionId;
  currentRoom: string;
  currentGroupKey: string;
  stepAccum: number;
  stepAlt: boolean;
  ambienceTimer: number;
  ambienceCooldown: number;
  stepPuffs: StepPuff[];
  regionParticles: AmbienceParticle[];
  regionParticlesFor: RegionId;
  plaque: RegionPlaque | null;
  battleFloats: BattleFloatText[];
  slashSparks: SlashSpark[];
  arenaParticles: ArenaMoodParticle[];
  arenaSeedKey: string;
  hitShakeTimer: number;
  hitShakeAmp: number;
  lastEnemyId: string;
  lastPlayerHp: number | null;
  lastEnemyHp: number | null;
  lastSlashTimer: number;
  interactPromptAlpha: number;
}
