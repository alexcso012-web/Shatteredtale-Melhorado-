/**
 * Dedicated multi-movement WebAudio soundtrack & SFX engine for Omega Flowey.
 *
 * Three distinct musical states mirroring Undertale's psychological arc:
 * 1. `omega_nightmare` — "Jardim em Curto-Circuito": frantic breakbeat,
 *    detuned dissonant choir pads, tritone bass, alarm accents.
 * 2. `omega_soul_box` — "Eco da Alma Humana": sudden static cut into a fragile
 *    music-box lullaby tinted to each trapped human soul.
 * 3. `omega_finale` — "Amanhecer das Seis Almas": explosive major-key heroic
 *    anthem sharing the exact melodic DNA of the nightmare track inverted into triumph.
 */
import type { OmegaMusicMode, OmegaSfxEvent, SoulId } from './types';

const N = {
  _: 0,
  D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66,
} as const;

// Shared 8-note DNA warped from terror (Nightmare) -> hope (Finale)
const NIGHTMARE_LEAD = [
  N.D4, N.Ab4, N.G4, N.D4, N.Eb4, N.B4, N.Bb4, N.Ab4,
  N.D4, N.F4, N.Ab4, N.G4, N.F4, N.E4, N.Eb4, N.Cs4,
  N.D4, N.Ab4, N.D5, N.Cs5, N.Bb4, N.A4, N.Ab4, N.G4,
  N.F4, N.Ab4, N.G4, N.Eb4, N.D4, N._, N.A3, N.Ab3,
];
const NIGHTMARE_CHOIR = [
  N.F3, N._, N.Ab3, N._, N.G3, N._, N.B3, N._,
  N.Eb3, N._, N.Fs3, N._, N.E3, N._, N.Bb3, N._,
  N.D3, N._, N.Ab3, N._, N.F3, N._, N.B3, N._,
  N.Eb3, N._, N.A3, N._, N.D3, N._, N._, N._,
];
const NIGHTMARE_BASS = [
  N.D2, N.D2, N.Ab2, N.D2, N.Eb2, N.D2, N.G2, N.Fs2,
  N.D2, N.D2, N.F2, N.Ab2, N.Eb2, N.Eb2, N.Cs3, N.A2,
  N.D2, N.D3, N.D2, N.Ab2, N.Bb2, N.A2, N.Ab2, N.G2,
  N.F2, N.Eb2, N.D2, N.Ab2, N.D2, N.D2, N.A2, N.D2,
];
// Amen-style breakbeat pattern (K=kick, S=snare, H=hat, R=alarm rim)
const NIGHTMARE_DRUMS = 'K.HSKSHHK.SSKSHSK.HSKSHHKSHSSRSK';

const SOUL_BOX_SCALES: Readonly<Record<SoulId, readonly number[]>> = {
  cyan: [N.E5, N.G5, N.B5, N.G5, N.D5, N.G5, N.A5, N._],
  orange: [N.F5, N.A5, N.C6, N.A5, N.G5, N.F5, N.E5, N._],
  blue: [N.D5, N.Fs5, N.A5, N.B5, N.A5, N.Fs5, N.E5, N._],
  purple: [N.Eb5, N.G5, N.Bb5, N.G5, N.F5, N.Eb5, N.D5, N._],
  green: [N.G5, N.B5, N.D6, N.B5, N.A5, N.G5, N.Fs5, N._],
  yellow: [N.A5, N.C6, N.E5, N.A5, N.G5, N.F5, N.E5, N._],
};

// Heroic major-key inversion of the Nightmare DNA!
const FINALE_LEAD = [
  N.D5, N.A4, N.F4, N.A4, N.D5, N.E5, N.F5, N.E5,
  N.G5, N.F5, N.E5, N.D5, N.C5, N.D5, N.E5, N._,
  N.F5, N.E5, N.D5, N.C5, N.Bb4, N.C5, N.D5, N.E5,
  N.F5, N.G5, N.A5, N.G5, N.F5, N.E5, N.D5, N._,
];
const FINALE_HARMONY = [
  N.F4, N._, N.A4, N._, N.G4, N._, N.C5, N._,
  N.Bb4, N._, N.D5, N._, N.A4, N._, N.C5, N._,
  N.D4, N._, N.F4, N._, N.G4, N._, N.Bb4, N._,
  N.C5, N._, N.D5, N._, N.A4, N._, N.F4, N._,
];
const FINALE_BASS = [
  N.D3, N.D3, N.A3, N.D3, N.C3, N.C3, N.G3, N.C3,
  N.Bb2, N.Bb2, N.F3, N.Bb2, N.A2, N.A2, N.E3, N.A2,
  N.D3, N.D3, N.F3, N.A3, N.G2, N.G2, N.Bb2, N.D3,
  N.A2, N.C3, N.E3, N.G3, N.D3, N.A2, N.D3, N._,
];
const FINALE_DRUMS = 'K.HSK.HSK.HSK.SSK.HSK.HSK.SSKSSS';

let cachedNoise: AudioBuffer | null = null;
function getNoise(ctx: AudioContext): AudioBuffer | null {
  try {
    if (cachedNoise && cachedNoise.sampleRate === ctx.sampleRate) return cachedNoise;
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    cachedNoise = buf;
    return buf;
  } catch {
    return null;
  }
}

function tone(
  ctx: AudioContext,
  dest: AudioNode,
  wave: OscillatorType,
  freq: number,
  t0: number,
  dur: number,
  vol: number,
  endFreq?: number,
  cutoff?: number,
  detune = 0,
): void {
  if (!Number.isFinite(freq) || freq <= 0) return;
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq && Number.isFinite(endFreq) && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    }
    if (detune) osc.detune.setValueAtTime(detune, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0005, vol), t0 + Math.min(0.015, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let end: AudioNode = osc;
    if (cutoff && ctx.createBiquadFilter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(cutoff, t0);
      end.connect(f);
      end = f;
    }
    end.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.025);
  } catch {
    // ignore WebAudio scheduling failure
  }
}

function noiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  t0: number,
  dur: number,
  vol: number,
  cutoff = 2400,
): void {
  const buf = getNoise(ctx);
  if (!buf) return;
  try {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0005, vol), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (ctx.createBiquadFilter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(cutoff, t0);
      src.connect(f);
      f.connect(g);
    } else {
      src.connect(g);
    }
    g.connect(dest);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  } catch {
    // ignore noise error
  }
}

function drum(ctx: AudioContext, dest: AudioNode, ch: string, t0: number, vol: number): void {
  if (ch === 'K') {
    tone(ctx, dest, 'sine', 145, t0, 0.11, vol * 1.45, 38);
  } else if (ch === 'S') {
    noiseBurst(ctx, dest, t0, 0.09, vol * 0.9, 3200);
    tone(ctx, dest, 'triangle', 190, t0, 0.055, vol * 0.45, 95);
  } else if (ch === 'H') {
    noiseBurst(ctx, dest, t0, 0.026, vol * 0.35, 6500);
  } else if (ch === 'R') {
    tone(ctx, dest, 'square', 920, t0, 0.045, vol * 0.32, 420, 1800);
  }
}

/** Tempo in ms for each Omega Flowey music state, scaling slightly faster with freed souls. */
export function getOmegaTempoMs(mode: OmegaMusicMode, soulsFreedCount = 0): number {
  if (mode === 'omega_nightmare') {
    return Math.max(88, 108 - soulsFreedCount * 3);
  }
  if (mode === 'omega_soul_box') return 215;
  if (mode === 'omega_finale') return 112;
  return 240;
}

/** Play one step of the active Omega Flowey musical movement. */
export function playOmegaMusicStep(
  ctx: AudioContext | null,
  dest: AudioNode | null,
  mode: OmegaMusicMode,
  step: number,
  activeSoul: SoulId | null,
  soulsFreedCount = 0,
): number {
  const tempoMs = getOmegaTempoMs(mode, soulsFreedCount);
  if (!ctx || !dest || mode === 'none') return tempoMs;
  const t = ctx.currentTime;
  const dur = tempoMs / 1000;

  if (mode === 'omega_nightmare') {
    const lFreq = NIGHTMARE_LEAD[step % NIGHTMARE_LEAD.length] ?? 0;
    const cFreq = NIGHTMARE_CHOIR[step % NIGHTMARE_CHOIR.length] ?? 0;
    const bFreq = NIGHTMARE_BASS[step % NIGHTMARE_BASS.length] ?? 0;
    const dChar = NIGHTMARE_DRUMS[step % NIGHTMARE_DRUMS.length] ?? '.';
    const chaosDetune = step % 4 === 0 ? 18 : -16;
    if (lFreq > 0) tone(ctx, dest, 'sawtooth', lFreq, t, dur * 0.9, 0.024, undefined, 2500, chaosDetune);
    if (cFreq > 0) {
      tone(ctx, dest, 'triangle', cFreq, t, dur * 1.9, 0.022, undefined, 1400, -14);
      tone(ctx, dest, 'sawtooth', cFreq * 1.007, t, dur * 1.7, 0.011, undefined, 1100, 12);
    }
    if (bFreq > 0) tone(ctx, dest, 'sawtooth', bFreq, t, dur * 0.85, 0.028, undefined, 620);
    drum(ctx, dest, dChar, t, 0.03);
    // Occasional eerie CRT static hiss
    if (step % 16 === 15) noiseBurst(ctx, dest, t, 0.08, 0.014, 4200);
  } else if (mode === 'omega_soul_box') {
    const scale = SOUL_BOX_SCALES[activeSoul ?? 'cyan'];
    const n = scale[step % scale.length] ?? 0;
    if (n > 0) {
      tone(ctx, dest, 'sine', n, t, dur * 1.95, 0.045);
      tone(ctx, dest, 'triangle', n * 0.5, t, dur * 1.6, 0.016, undefined, 1400);
    }
    if (step % 4 === 0) {
      tone(ctx, dest, 'sine', (scale[0] ?? N.D5) * 0.25, t, dur * 3.2, 0.032);
    }
  } else if (mode === 'omega_finale') {
    const lFreq = FINALE_LEAD[step % FINALE_LEAD.length] ?? 0;
    const hFreq = FINALE_HARMONY[step % FINALE_HARMONY.length] ?? 0;
    const bFreq = FINALE_BASS[step % FINALE_BASS.length] ?? 0;
    const dChar = FINALE_DRUMS[step % FINALE_DRUMS.length] ?? '.';
    if (lFreq > 0) {
      tone(ctx, dest, 'sawtooth', lFreq, t, dur * 1.02, 0.026, undefined, 3200, 5);
      tone(ctx, dest, 'triangle', lFreq * 0.5, t, dur * 0.9, 0.02, undefined, 1800, -4);
    }
    if (hFreq > 0) tone(ctx, dest, 'square', hFreq, t, dur * 1.35, 0.014, undefined, 1900);
    if (bFreq > 0) tone(ctx, dest, 'sawtooth', bFreq, t, dur * 0.9, 0.026, undefined, 780);
    drum(ctx, dest, dChar, t, 0.028);
  }

  return tempoMs;
}

/** Play distinct synthesized SFX tailored to Omega Flowey's fourth-wall horror & Finale triumph. */
export function playOmegaSfx(
  ctx: AudioContext | null,
  dest: AudioNode | null,
  kind: OmegaSfxEvent,
): void {
  if (!ctx || !dest) return;
  const t = ctx.currentTime;
  switch (kind) {
    case 'laugh': {
      // Distorted down-pitched maniacal laugh
      [0, 0.11, 0.22, 0.34, 0.46].forEach((dt, idx) => {
        tone(ctx, dest, 'sawtooth', 320 - idx * 24, t + dt, 0.095, 0.048, 125 - idx * 10, 1400, -25);
        noiseBurst(ctx, dest, t + dt, 0.04, 0.018, 2200);
      });
      break;
    }
    case 'save_glitch': {
      tone(ctx, dest, 'square', 980, t, 0.07, 0.04, 240, 2600);
      noiseBurst(ctx, dest, t + 0.03, 0.14, 0.045, 5000);
      tone(ctx, dest, 'sawtooth', 180, t + 0.1, 0.16, 0.045, 620, 1800);
      break;
    }
    case 'bomb_tick':
      tone(ctx, dest, 'square', 1120, t, 0.035, 0.026, 880, 2400);
      break;
    case 'bomb_boom':
      noiseBurst(ctx, dest, t, 0.24, 0.07, 1600);
      tone(ctx, dest, 'sine', 135, t, 0.22, 0.075, 34);
      break;
    case 'soul_break':
      [N.C5, N.E5, N.G5, N.C6].forEach((f, idx) => {
        tone(ctx, dest, 'triangle', f, t + idx * 0.06, 0.28, 0.055);
      });
      tone(ctx, dest, 'sine', 180, t, 0.26, 0.06, 620);
      break;
    case 'soul_heal':
      [N.F5, N.A5, N.C6].forEach((f, idx) => {
        tone(ctx, dest, 'sine', f, t + idx * 0.045, 0.16, 0.045);
      });
      break;
    case 'fake_crash':
      noiseBurst(ctx, dest, t, 0.45, 0.09, 4800);
      tone(ctx, dest, 'sawtooth', 180, t, 0.42, 0.075, 32, 900, 35);
      tone(ctx, dest, 'square', 820, t + 0.08, 0.2, 0.04, 140, 1800, -40);
      break;
    case 'gun_shot':
      tone(ctx, dest, 'triangle', 760, t, 0.075, 0.04, 190);
      noiseBurst(ctx, dest, t, 0.04, 0.025, 3800);
      break;
    case 'final_shatter':
      noiseBurst(ctx, dest, t, 0.55, 0.09, 6000);
      [N.D4, N.F4, N.A4, N.D5, N.F5, N.A5, N.D6].forEach((f, idx) => {
        tone(ctx, dest, 'triangle', f, t + idx * 0.055, 0.55, 0.055);
      });
      break;
    case 'hit':
      noiseBurst(ctx, dest, t, 0.08, 0.055, 2200);
      tone(ctx, dest, 'sawtooth', 180, t, 0.11, 0.06, 58, 900);
      break;
    case 'slash':
      noiseBurst(ctx, dest, t, 0.12, 0.055, 4200);
      tone(ctx, dest, 'square', 520, t, 0.09, 0.045, 110);
      break;
    case 'shield_block':
      tone(ctx, dest, 'triangle', 680, t, 0.06, 0.045, 980);
      break;
    case 'jump':
      tone(ctx, dest, 'sine', 260, t, 0.085, 0.032, 520);
      break;
    case 'menu_move':
      tone(ctx, dest, 'square', 640, t, 0.035, 0.028, undefined, 2200);
      break;
    case 'confirm':
      tone(ctx, dest, 'square', 780, t, 0.055, 0.038, 980, 2600);
      break;
  }
}

/** Internal export for unit tests checking note validity */
export const OMEGA_AUDIO_DATA = {
  NIGHTMARE_LEAD,
  NIGHTMARE_CHOIR,
  NIGHTMARE_BASS,
  FINALE_LEAD,
  FINALE_HARMONY,
  FINALE_BASS,
  SOUL_BOX_SCALES,
};
