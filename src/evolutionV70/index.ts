/**
 * Shatteredtale V7.0 — Undertale-Studied Deep Evolution Engine.
 * Exposes `window.__ST_EVO_V70__` with:
 *  - Expressive per-character dialogue cadence, punctuation pauses & silent blips
 *  - Overworld corner sliding, optional exploration sprint & grounded contact shadow + breathing
 *  - Persistent Echo Value (1–100) inspired by Undertale's `global.fun`
 *  - Emotional lighting moods & subtle vignettes per region/route
 *  - Contextual SAVE reflections toast
 *  - Purely visual near-miss ("graze") sparks (strictly disabled in Blue Genocide!)
 */
import { computePunctuationPause, getVoiceCadence, isSpeakableChar, stepDialogueCadence } from './dialogueCadence';
import { drawEchoWhisperBanner, loadOrInitEchoValue, maybeTriggerEchoWhisper, rerollEchoValue } from './echoValue';
import { computeCornerSlide, computeIdleBreathY, drawPlayerContactShadow } from './movementFeel';
import type { CollisionCheckFn } from './movementFeel';
import type { DialogueStepResult, EvoV70State, RouteKind } from './types';
import {
  buildSaveReflection,
  detectAndSpawnGraze,
  drawGrazeSparks,
  drawLightingOverlay,
  drawSaveToast,
} from './worldPolish';

function createInitialState(): EvoV70State {
  return {
    echoValue: loadOrInitEchoValue(),
    echoWhisperShownFor: {},
    dialoguePauseTimer: 0,
    dialogueLastCharIdx: -1,
    lastVoiceChar: '',
    speakingNow: false,
    runActive: false,
    grazeSparks: [],
    grazeCooldown: 0,
    grazeCount: 0,
    saveToast: null,
    whisperBanner: null,
    silenceFade: 0,
    lastRoomId: '',
  };
}

const state: EvoV70State = createInitialState();

export interface STEvolutionV70API {
  version: string;
  getEchoValue: () => number;
  onFullReset: () => number;
  resetDialogueState: () => void;
  stepDialogue: (
    text: string,
    charCount: number,
    voiceTick: number,
    dt: number,
    voice?: string,
  ) => DialogueStepResult;
  isSpeakingNow: () => boolean;
  computeCornerSlide: (
    x: number,
    y: number,
    stepX: number,
    stepY: number,
    isBlocked: CollisionCheckFn,
  ) => ReturnType<typeof computeCornerSlide>;
  computeIdleBreathY: typeof computeIdleBreathY;
  drawPlayerGrounding: (ctx: CanvasRenderingContext2D, playerX: number, playerY: number, isMoving: boolean) => void;
  onRoomChange: (roomId: string, route: RouteKind) => void;
  onSaveGame: (roomId: string, route: RouteKind, resetCount: number) => void;
  tickWorld: (dt: number) => void;
  renderWorldMood: (
    ctx: CanvasRenderingContext2D,
    roomId: string,
    route: RouteKind,
    totalTime: number,
    showUiToasts?: boolean,
  ) => void;
  tickBattleGraze: (
    dt: number,
    enemyId: string,
    route: RouteKind,
    soulX: number,
    soulY: number,
    bullets: Array<{ x?: number; y?: number; w?: number; h?: number; radius?: number }>,
    audioCtx?: AudioContext | null,
    muted?: boolean,
    sfxVolume?: number,
  ) => boolean;
  renderBattleGraze: (ctx: CanvasRenderingContext2D) => void;
  clearBattleGraze: () => void;
  getStats: () => { echoValue: number; grazeCount: number; whispersShown: number };
}

function playGrazeTick(
  audioCtx: AudioContext | null | undefined,
  muted: boolean,
  sfxVolume: number,
): void {
  if (!audioCtx || muted || sfxVolume <= 0.001) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1640, now + 0.035);
    gain.gain.setValueAtTime(Math.min(0.03, sfxVolume * 0.028), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  } catch {
    // AudioContext might be locked prior to gesture
  }
}

export const STEvolutionV70: STEvolutionV70API = {
  version: '7.0-undertale-evolution',

  getEchoValue(): number {
    return state.echoValue;
  },

  onFullReset(): number {
    state.echoValue = rerollEchoValue();
    state.echoWhisperShownFor = {};
    state.whisperBanner = null;
    state.saveToast = null;
    state.grazeCount = 0;
    state.grazeSparks = [];
    return state.echoValue;
  },

  resetDialogueState(): void {
    state.dialoguePauseTimer = 0;
    state.dialogueLastCharIdx = -1;
    state.speakingNow = false;
  },

  stepDialogue(text, charCount, voiceTick, dt, voice): DialogueStepResult {
    // If a new line just started (charCount reset to 0), clear stale pause timer
    if (charCount <= 0.01) {
      state.dialoguePauseTimer = 0;
    }
    const res = stepDialogueCadence(text, charCount, state.dialoguePauseTimer, voiceTick, dt, voice);
    state.dialoguePauseTimer = res.nextPauseTimer;
    state.dialogueLastCharIdx = Math.floor(res.nextCharCount);
    state.speakingNow = res.speakingActive;
    return res;
  },

  isSpeakingNow(): boolean {
    return state.speakingNow;
  },

  computeCornerSlide(x, y, stepX, stepY, isBlocked) {
    return computeCornerSlide(x, y, stepX, stepY, isBlocked, 5, 1.15);
  },

  computeIdleBreathY,

  drawPlayerGrounding(ctx, playerX, playerY, isMoving): void {
    drawPlayerContactShadow(ctx, playerX, playerY, isMoving ? 0.24 : 0.30);
  },

  onRoomChange(roomId, route): void {
    if (!roomId || roomId === state.lastRoomId) return;
    state.lastRoomId = roomId;
    maybeTriggerEchoWhisper(state, roomId, route === 'genocide');
  },

  onSaveGame(roomId, route, resetCount): void {
    state.saveToast = buildSaveReflection(roomId, route, resetCount, state.echoValue);
  },

  tickWorld(dt): void {
    const safeDt = Math.max(0, Math.min(0.05, dt));
    if (state.saveToast) {
      state.saveToast.timer += safeDt;
      if (state.saveToast.timer >= state.saveToast.duration) {
        state.saveToast = null;
      }
    }
    if (state.whisperBanner) {
      state.whisperBanner.timer += safeDt;
      if (state.whisperBanner.timer >= state.whisperBanner.duration) {
        state.whisperBanner = null;
      }
    }
  },

  renderWorldMood(ctx, roomId, route, totalTime, showUiToasts = true): void {
    drawLightingOverlay(ctx, roomId, route, totalTime);
    if (showUiToasts) {
      drawEchoWhisperBanner(ctx, state);
      drawSaveToast(ctx, state);
    }
  },

  tickBattleGraze(dt, enemyId, route, soulX, soulY, bullets, audioCtx = null, muted = false, sfxVolume = 0.8): boolean {
    const safeDt = Math.max(0, Math.min(0.05, dt));
    if (state.grazeCooldown > 0) state.grazeCooldown = Math.max(0, state.grazeCooldown - safeDt);
    for (let i = state.grazeSparks.length - 1; i >= 0; i -= 1) {
      const s = state.grazeSparks[i];
      s.age += safeDt;
      s.x += s.vx * safeDt;
      s.y += s.vy * safeDt;
      s.vx *= 0.92;
      s.vy *= 0.92;
      if (s.age >= s.maxAge) state.grazeSparks.splice(i, 1);
    }
    const grazed = detectAndSpawnGraze(state, enemyId, route, soulX, soulY, bullets);
    if (grazed) {
      playGrazeTick(audioCtx, muted, sfxVolume);
    }
    return grazed;
  },

  renderBattleGraze(ctx): void {
    drawGrazeSparks(ctx, state);
  },

  clearBattleGraze(): void {
    state.grazeSparks = [];
    state.grazeCooldown = 0;
  },

  getStats() {
    return {
      echoValue: state.echoValue,
      grazeCount: state.grazeCount,
      whispersShown: Object.keys(state.echoWhisperShownFor).length,
    };
  },
};

export {
  computeCornerSlide,
  computeIdleBreathY,
  computePunctuationPause,
  getVoiceCadence,
  isSpeakableChar,
  stepDialogueCadence,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_EVO_V70__: STEvolutionV70API }).__ST_EVO_V70__ = STEvolutionV70;
}
