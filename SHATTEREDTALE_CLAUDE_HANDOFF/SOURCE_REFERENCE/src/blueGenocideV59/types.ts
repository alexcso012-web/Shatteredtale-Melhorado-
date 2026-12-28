/**
 * Types for Shatteredtale V5.9 — Blue Genocide Route Dialogue Expansion,
 * Turn 16 Emotional Break Monologue & Real False Mercy Trap Sequence.
 */

export type BlueExpression =
  | 'normal'
  | 'neutral'
  | 'serious'
  | 'angry'
  | 'annoyed'
  | 'tired'
  | 'exhausted'
  | 'sad'
  | 'sweat'
  | 'glow'
  | 'mercy_offer'
  | 'trap_cold';

export type BlueMood =
  | 'normal'
  | 'angry'
  | 'tired'
  | 'exhausted'
  | 'sad'
  | 'mercy_offer'
  | 'trap_cold';

export interface BlueTurnDialogue {
  turn: number;
  text: string;
  expr: BlueExpression;
  mood: BlueMood;
}

export interface BlueSeqLine {
  text: string;
  expr: BlueExpression;
  mood: BlueMood;
  pauseMusic?: boolean;
  sfx?: 'none' | 'sigh' | 'snap' | 'slam' | 'glow';
}

export type BlueTrapPhase = 'lock' | 'blades' | 'crush' | 'done';

export interface BlueTrapBlade {
  angle: number;
  dist: number;
  startDist: number;
  length: number;
  hitFlash: number;
  fired: boolean;
}

export interface BlueTrapBoneWall {
  side: 'top' | 'bottom' | 'left' | 'right';
  progress: number; // 0 = retracted, 1 = clamped around soul
}

export interface BlueTrapState {
  active: boolean;
  phase: BlueTrapPhase;
  elapsed: number;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
  targetBoxW: number;
  targetBoxH: number;
  soulX: number;
  soulY: number;
  blades: BlueTrapBlade[];
  walls: BlueTrapBoneWall[];
  damageTickAccum: number;
  damageTicksDone: number;
  hitFlashTimer: number;
  shakeIntensity: number;
  ringAlpha: number;
  sfxFlags: {
    lockSlam: boolean;
    bladeSummon: boolean;
    crushStart: boolean;
  };
}

export interface BlueTrapStepEvents {
  damage: number;
  playSlam: boolean;
  playSummon: boolean;
  playHurt: boolean;
  lethal: boolean;
}

export interface BlueV59BattleState {
  active: boolean;
  /** Strictly false until Turn 16 monologue completes; locked again if player chooses FIGHT. */
  mercyUnlocked: boolean;
  /** Ensures Turn 16 break monologue executes at most once per fight attempt. */
  breakTriggered: boolean;
  /** True once Turn 16 break monologue has finished and the player reached the decision menu. */
  breakDone: boolean;
  /** Player's crossroads choice after Turn 16 monologue. */
  postBreakChoice: 'none' | 'fight' | 'mercy';
  /** True while player is watching the monologue / continue reaction / false mercy dialogue. */
  sequenceKind: 'none' | 'turn16_break' | 'continue_fight' | 'false_mercy';
  sequenceLines: BlueSeqLine[];
  sequenceIndex: number;
  /** Track saved prior to switching music for Turn 16 break. */
  prevMusicTrack: string;
  /** Active mechanical false mercy trap state (runs until HP hits 0). */
  trap: BlueTrapState | null;
  /** Marks that death came from the false mercy trap (for custom Game Over speech). */
  killedByFalseMercy: boolean;
  /** Tracks which turns (1..26) have already shown their V5.9 dialogue in this attempt. */
  lastShownTurn: number;
}
