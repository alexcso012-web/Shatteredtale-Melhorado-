/**
 * Core types for Shatteredtale V7.0 — Undertale-inspired deep polish & world reactivity.
 */

export type RouteKind = 'pacifist' | 'neutral' | 'genocide';

export interface VoiceCadence {
  /** Base characters per second while typing non-paused characters */
  charsPerSec: number;
  /** Minimum delay between synthesized voice blips in seconds */
  blipInterval: number;
  /** Pause multipliers for punctuation relative to standard timings */
  pauseScale: number;
}

export interface DialogueStepResult {
  nextCharCount: number;
  nextPauseTimer: number;
  nextVoiceTick: number;
  shouldPlayBlip: boolean;
  isCurrentlyPaused: boolean;
  speakingActive: boolean;
}

export interface CornerSlideResult {
  dx: number;
  dy: number;
  slid: boolean;
  axis: 'none' | 'x' | 'y';
}

export interface EchoEvent {
  id: string;
  rangeMin: number;
  rangeMax: number;
  region: string;
  whisper: string;
  tint?: string;
}

export interface LightingMood {
  topColor: string;
  bottomColor: string;
  vignetteAlpha: number;
  vignetteColor: string;
  ambientTint: string;
  ambientAlpha: number;
}

export interface GrazeSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  color: string;
}

export interface SaveToast {
  text: string;
  subtext: string;
  accent: string;
  timer: number;
  duration: number;
}

export interface EvoV70State {
  echoValue: number;
  echoWhisperShownFor: Record<string, boolean>;
  dialoguePauseTimer: number;
  dialogueLastCharIdx: number;
  lastVoiceChar: string;
  speakingNow: boolean;
  runActive: boolean;
  grazeSparks: GrazeSpark[];
  grazeCooldown: number;
  grazeCount: number;
  saveToast: SaveToast | null;
  whisperBanner: { text: string; timer: number; duration: number; color: string } | null;
  silenceFade: number;
  lastRoomId: string;
}
