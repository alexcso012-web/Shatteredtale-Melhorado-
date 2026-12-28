/**
 * Shatteredtale — Dynamic 7-Layer Main Menu Soundtrack (inspired by Undertale's mus_menu0..6).
 *
 * Original Shatteredtale leitmotif played ONLY on the Main Menu (`mode === "title"`).
 * Layers unfold gradually as characters are spared/befriended and saved persistently:
 * - Stage 0: Minimal square melody + soft snare brush
 * - Stage 1 (Flowey met): + syncopated triangle bassline
 * - Stage 2 (Toriel / Napstablook spared): + warm piano chord harmony & doubled bass
 * - Stage 3 (Zack / Blue befriended): + soft counter-square & rhythmic wood/bongo pulses
 * - Stage 4 (Undyne / Muffet spared): + sustained string pad & light claves
 * - Stage 5 (Alphys / Mettaton / Gaster): + crystalline glockenspiel doubling & deeper bass
 * - Stage 6 (Full Ensemble / True Pacifist cleared): sweeping strings + hopeful counter-melody!
 */
import type { MenuStage, RouteOutcome } from './types';

// Musical frequencies (F major / D minor nostalgic Shatteredtale motif)
const _ = 0;
const F2 = 87.31;
const G2 = 98.0;
const A2 = 110.0;
const Bb2 = 116.54;
const C3 = 130.81;
const D3 = 146.83;
const E3 = 164.81;
const F3 = 174.61;
const G3 = 196.0;
const A3 = 220.0;
const Bb3 = 233.08;
const C4 = 261.63;
const D4 = 293.66;
const E4 = 329.63;
const F4 = 349.23;
const G4 = 392.0;
const A4 = 440.0;
const Bb4 = 466.16;
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const F5 = 698.46;

export const MENU_LEAD_MELODY: readonly number[] = [
  F4, _, C5, _, Bb4, _, A4, _, G4, _, A4, _, F4, _, _, _,
  D4, _, A4, _, G4, _, F4, _, E4, _, F4, _, G4, _, _, _,
];

export const MENU_BASS_LINE: readonly number[] = [
  F2, _, _, F2, C3, _, _, _, Bb2, _, _, Bb2, F2, _, _, _,
  D3, _, _, D3, A2, _, _, _, G2, _, _, G2, C3, _, _, _,
];

export const MENU_HARMONY_PIANO: readonly number[] = [
  A3, _, F4, _, D4, _, C4, _, Bb3, _, D4, _, A3, _, _, _,
  F3, _, D4, _, C4, _, A3, _, Bb3, _, C4, _, C4, _, _, _,
];

export const MENU_COUNTER_SQUARE: readonly number[] = [
  _, C5, _, _, A4, _, _, _, _, G4, _, _, F4, _, E4, _,
  _, A4, _, _, F4, _, _, _, _, E4, _, _, G4, _, _, _,
];

export const MENU_STRINGS_PAD: readonly number[] = [
  F3, _, _, _, _, _, _, _, Bb3, _, _, _, _, _, _, _,
  D3, _, _, _, _, _, _, _, G3, _, _, _, C4, _, _, _,
];

export const MENU_BELL_TOP: readonly number[] = [
  F5, _, _, _, E5, _, D5, _, C5, _, _, _, A4, _, _, _,
  D5, _, _, _, C5, _, Bb4, _, A4, _, _, _, G4, _, _, _,
];

export function getMenuTempoMs(stage: MenuStage, lastCompletedRoute: RouteOutcome | null, unlockCount: number): number {
  // Subtle eerie slowed feel if player only finished Genocide with no Pacifist cast yet
  if (lastCompletedRoute === 'genocide' && unlockCount <= 1) return 310;
  if (stage >= 6) return 188;
  if (stage >= 4) return 200;
  if (stage >= 2) return 212;
  return 225;
}

function playNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  type: OscillatorType,
  vol: number,
  dur: number,
  cutoff?: number,
  detune = 0,
): void {
  if (!Number.isFinite(freq) || freq <= 0) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (detune !== 0) osc.detune.setValueAtTime(detune, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0005, vol), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  if (cutoff && typeof ctx.createBiquadFilter === 'function') {
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, now);
    osc.connect(flt);
    flt.connect(gain);
  } else {
    osc.connect(gain);
  }
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function playNoiseTick(ctx: AudioContext, dest: AudioNode, vol: number, dur: number, hpFreq: number): void {
  const now = ctx.currentTime;
  const len = Math.max(128, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const flt = ctx.createBiquadFilter();
  flt.type = 'highpass';
  flt.frequency.setValueAtTime(hpFreq, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0.0005, vol), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(flt);
  flt.connect(gain);
  gain.connect(dest);
  src.start(now);
  src.stop(now + dur + 0.01);
}

/**
 * Plays one rhythmic step of the dynamic main menu soundtrack.
 * Safe in mocked headless AudioContext tests (zero NaN frequencies).
 */
export function playMenuMusicStep(
  ctx: AudioContext,
  dest: AudioNode,
  step: number,
  stage: MenuStage,
  lastCompletedRoute: RouteOutcome | null = null,
  unlockCount = 0,
): void {
  const i = ((step % 32) + 32) % 32;
  const genocideDrift = lastCompletedRoute === 'genocide' && unlockCount <= 1;
  const detune = genocideDrift ? -18 : 0;

  // Layer 0: Basic nostalgic square melody + soft snare pulse
  const lead = MENU_LEAD_MELODY[i];
  if (lead > 0) {
    playNote(ctx, dest, lead * (genocideDrift ? 0.92 : 1), genocideDrift ? 'triangle' : 'square', 0.022, 0.24, genocideDrift ? 900 : 1850, detune);
  }
  if (!genocideDrift && (i % 8 === 4)) {
    playNoiseTick(ctx, dest, 0.012, 0.055, 1600);
  }

  // Layer 1 (Flowey met): Syncopated bassline
  if (stage >= 1) {
    const bass = MENU_BASS_LINE[i];
    if (bass > 0) playNote(ctx, dest, bass, 'triangle', 0.042, 0.28);
  }

  // Layer 2 (Toriel / Napstablook spared): Warm piano harmony + doubled bass
  if (stage >= 2) {
    const piano = MENU_HARMONY_PIANO[i];
    if (piano > 0) playNote(ctx, dest, piano, 'triangle', 0.026, 0.36, 1500);
    const bass = MENU_BASS_LINE[i];
    if (bass > 0 && i % 8 === 0) playNote(ctx, dest, bass * 2, 'sine', 0.018, 0.32);
  }

  // Layer 3 (Zack / Blue befriended): Soft second square counter-voice + bongos
  if (stage >= 3) {
    const counter = MENU_COUNTER_SQUARE[i];
    if (counter > 0) playNote(ctx, dest, counter, 'square', 0.012, 0.22, 1400);
    if (i % 4 === 2) playNote(ctx, dest, i % 8 === 2 ? 190 : 145, 'sine', 0.02, 0.09);
  }

  // Layer 4 (Undyne / Muffet spared): Sustained string pad + claves
  if (stage >= 4) {
    const pad = MENU_STRINGS_PAD[i];
    if (pad > 0) playNote(ctx, dest, pad, 'sawtooth', 0.011, 0.95, 760);
    if (i % 8 === 6) playNoiseTick(ctx, dest, 0.008, 0.03, 3800);
  }

  // Layer 5 (Alphys / Mettaton / Gaster): Glockenspiel bell doubling + deeper sub-bass
  if (stage >= 5) {
    const bell = MENU_BELL_TOP[i];
    if (bell > 0) playNote(ctx, dest, bell, 'sine', 0.014, 0.42);
    const bass = MENU_BASS_LINE[i];
    if (bass > 0 && i % 8 === 0) playNote(ctx, dest, bass * 0.5, 'sine', 0.025, 0.48);
  }

  // Layer 6 (Full Ensemble / True Pacifist cleared): Radiant soaring harmony!
  if (stage >= 6) {
    const leadFull = MENU_LEAD_MELODY[i];
    if (leadFull > 0) playNote(ctx, dest, leadFull * 1.5, 'sine', 0.01, 0.52);
    if (i === 0 || i === 16) {
      playNote(ctx, dest, i === 0 ? A3 : F3, 'sawtooth', 0.009, 1.35, 920);
    }
  }
}
