/**
 * V7.0 Expressive Dialogue Cadence Engine.
 * Inspired by Undertale's per-character voices, inline `^n` micro-pauses,
 * and silent gaps over whitespace/punctuation for genuine comedic & dramatic timing.
 */
import type { DialogueStepResult, VoiceCadence } from './types';

export const VOICE_CADENCE: Readonly<Record<string, VoiceCadence>> = {
  narrator: { charsPerSec: 42, blipInterval: 0.056, pauseScale: 1.0 },
  blue: { charsPerSec: 34, blipInterval: 0.068, pauseScale: 1.15 },
  zack: { charsPerSec: 52, blipInterval: 0.044, pauseScale: 0.85 },
  toriel: { charsPerSec: 36, blipInterval: 0.064, pauseScale: 1.12 },
  flowey: { charsPerSec: 48, blipInterval: 0.046, pauseScale: 0.92 },
  chara: { charsPerSec: 30, blipInterval: 0.074, pauseScale: 1.25 },
  gaster: { charsPerSec: 22, blipInterval: 0.095, pauseScale: 1.45 },
  undyne: { charsPerSec: 47, blipInterval: 0.048, pauseScale: 0.95 },
  kid: { charsPerSec: 54, blipInterval: 0.042, pauseScale: 0.8 },
  alphys: { charsPerSec: 40, blipInterval: 0.052, pauseScale: 1.18 },
  mettaton: { charsPerSec: 45, blipInterval: 0.05, pauseScale: 1.05 },
  napstablook: { charsPerSec: 28, blipInterval: 0.082, pauseScale: 1.35 },
  asgore: { charsPerSec: 31, blipInterval: 0.072, pauseScale: 1.25 },
  muffet: { charsPerSec: 43, blipInterval: 0.05, pauseScale: 1.0 },
  grillby: { charsPerSec: 33, blipInterval: 0.072, pauseScale: 1.15 },
  dog: { charsPerSec: 50, blipInterval: 0.045, pauseScale: 0.85 },
  monster: { charsPerSec: 42, blipInterval: 0.056, pauseScale: 1.0 },
};

export function getVoiceCadence(voice?: string): VoiceCadence {
  if (!voice) return VOICE_CADENCE.narrator;
  return VOICE_CADENCE[voice] ?? VOICE_CADENCE.narrator;
}

/**
 * Returns true only for characters that should emit an audible voice blip.
 * Spaces, punctuation, bullets (`*`), dashes, and brackets stay naturally silent.
 */
export function isSpeakableChar(ch: string): boolean {
  if (!ch || ch.length === 0) return false;
  return /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(ch);
}

/**
 * Computes natural punctuation pause duration after revealing `ch` at `idx` inside `text`.
 */
export function computePunctuationPause(text: string, idx: number, pauseScale = 1.0): number {
  const ch = text[idx] ?? '';
  if (!ch) return 0;
  const next = text[idx + 1] ?? '';

  // Don't double-pause inside the middle of `...` until we handle each dot subtly
  if (ch === '.' && (next === '.' || text[idx - 1] === '.')) {
    return (next === '.' ? 0.14 : 0.24) * pauseScale;
  }
  if (ch === '.' || ch === '!' || ch === '?') {
    // Avoid pausing on closing quotes after punctuation; pause right after the mark
    if (next === '"' || next === ')' || next === '»') return 0.04 * pauseScale;
    if (next === ' ' || next === '' || next === '\n') return 0.2 * pauseScale;
    return 0.06 * pauseScale;
  }
  if (ch === ',' || ch === ';') {
    return 0.11 * pauseScale;
  }
  if (ch === ':') {
    return 0.15 * pauseScale;
  }
  if (ch === '—' || ch === '–') {
    return 0.17 * pauseScale;
  }
  if (ch === '\n') {
    return 0.14 * pauseScale;
  }
  return 0;
}

/**
 * Advances typewriter progress by `dt` seconds with punctuation pauses and speakable-only blips.
 * Deterministic and bounded — never softlocks or overshoots `text.length`.
 */
export function stepDialogueCadence(
  text: string,
  charCount: number,
  pauseTimer: number,
  voiceTick: number,
  dt: number,
  voice?: string,
): DialogueStepResult {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const len = text.length;
  if (len === 0 || charCount >= len) {
    return {
      nextCharCount: len,
      nextPauseTimer: 0,
      nextVoiceTick: 0,
      shouldPlayBlip: false,
      isCurrentlyPaused: false,
      speakingActive: false,
    };
  }

  const cadence = getVoiceCadence(voice);
  let remainingDt = safeDt;
  let nextPause = pauseTimer;

  if (nextPause > 0) {
    nextPause -= remainingDt;
    if (nextPause > 0) {
      return {
        nextCharCount: charCount,
        nextPauseTimer: nextPause,
        nextVoiceTick: voiceTick,
        shouldPlayBlip: false,
        isCurrentlyPaused: true,
        speakingActive: false,
      };
    }
    remainingDt = -nextPause;
    nextPause = 0;
  }

  const prevIdx = Math.floor(charCount);
  const nextCount = Math.min(len, charCount + remainingDt * cadence.charsPerSec);
  const newIdx = Math.floor(nextCount);
  let shouldPlayBlip = false;
  let nextVoiceTick = voiceTick + remainingDt;

  if (newIdx > prevIdx && newIdx <= len) {
    // Check revealed characters for punctuation pause (pick first punctuation pause hit)
    for (let i = prevIdx; i < newIdx; i += 1) {
      const p = computePunctuationPause(text, i, cadence.pauseScale);
      if (p > 0) {
        nextPause = Math.min(0.45, p);
        // Clamp right past that punctuation mark so text lands cleanly before waiting
        const clampedCount = Math.min(len, i + 1);
        const revealedChar = text[i] ?? '';
        const speak = isSpeakableChar(revealedChar);
        return {
          nextCharCount: clampedCount,
          nextPauseTimer: nextPause,
          nextVoiceTick: 0,
          shouldPlayBlip: speak && nextVoiceTick >= cadence.blipInterval,
          isCurrentlyPaused: true,
          speakingActive: false,
        };
      }
    }

    const latestChar = text[Math.min(len - 1, Math.max(0, newIdx - 1))] ?? '';
    if (isSpeakableChar(latestChar) && nextVoiceTick >= cadence.blipInterval) {
      shouldPlayBlip = true;
      nextVoiceTick = 0;
    } else if (!isSpeakableChar(latestChar)) {
      // Keep voiceTick warm so the next speakable letter fires promptly
      nextVoiceTick = Math.min(nextVoiceTick, cadence.blipInterval);
    }
  }

  const done = nextCount >= len;
  return {
    nextCharCount: nextCount,
    nextPauseTimer: done ? 0 : nextPause,
    nextVoiceTick: done ? 0 : nextVoiceTick,
    shouldPlayBlip: !done && shouldPlayBlip,
    isCurrentlyPaused: false,
    speakingActive: !done,
  };
}
