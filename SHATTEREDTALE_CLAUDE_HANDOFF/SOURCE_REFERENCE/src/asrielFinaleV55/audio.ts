/**
 * Shatteredtale V5.5 — Procedural WebAudio Cinema SFX Engine.
 * Gracefully silent in headless/muted environments, zero external assets required.
 */

let ctx: AudioContext | null = null;
let mutedFlag = false;

export function setSfxMuted(m: boolean): void {
  mutedFlag = m;
}

function getCtx(): AudioContext | null {
  if (mutedFlag || typeof window === 'undefined') return null;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  endFreq: number,
  dur: number,
  type: OscillatorType = 'sine',
  vol = 0.06,
  delay = 0,
): void {
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // no-op
  }
}

export function playV55Sfx(name: string): void {
  switch (name) {
    case 'fireball':
      tone(320, 110, 0.32, 'sawtooth', 0.07);
      tone(480, 180, 0.22, 'triangle', 0.05, 0.04);
      break;
    case 'impact':
      tone(150, 42, 0.28, 'square', 0.08);
      break;
    case 'vine':
      tone(95, 220, 0.2, 'sawtooth', 0.05);
      tone(130, 75, 0.26, 'square', 0.04, 0.08);
      break;
    case 'hurt':
      tone(220, 70, 0.14, 'square', 0.07);
      break;
    case 'shield':
      tone(440, 880, 0.18, 'triangle', 0.06);
      tone(660, 990, 0.25, 'sine', 0.05, 0.05);
      break;
    case 'laugh':
      for (let i = 0; i < 6; i += 1) {
        tone(280 + (i % 2) * 85, 190 - i * 12, 0.11, 'sawtooth', 0.055, i * 0.09);
      }
      break;
    case 'absorb':
      tone(110, 880, 1.1, 'sawtooth', 0.06);
      tone(220, 1320, 1.1, 'sine', 0.05, 0.15);
      break;
    case 'save_bell':
      tone(523.25, 523.25, 0.22, 'triangle', 0.07, 0);
      tone(659.25, 659.25, 0.24, 'triangle', 0.07, 0.08);
      tone(783.99, 783.99, 0.28, 'triangle', 0.07, 0.16);
      tone(1046.5, 1046.5, 0.48, 'sine', 0.08, 0.24);
      break;
    case 'refuse':
      tone(92, 62, 0.35, 'sawtooth', 0.06);
      tone(392, 587.33, 0.55, 'triangle', 0.07, 0.32);
      break;
    case 'hyper_goner':
      tone(80, 34, 1.4, 'sawtooth', 0.09);
      tone(160, 620, 0.8, 'square', 0.05, 0.2);
      break;
    case 'transform':
      [261.63, 329.63, 392, 523.25, 659.25, 783.99].forEach((f, i) => {
        tone(f, f * 1.02, 0.7, 'triangle', 0.06, i * 0.09);
      });
      break;
    case 'shatter_barrier':
      tone(140, 36, 1.3, 'sawtooth', 0.1);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, f * 1.01, 0.9, 'sine', 0.06, 0.25 + i * 0.07);
      });
      break;
    case 'music_box':
      tone(587.33, 587.33, 0.42, 'sine', 0.05, 0);
      tone(523.25, 523.25, 0.42, 'sine', 0.05, 0.22);
      tone(392, 392, 0.55, 'sine', 0.05, 0.44);
      break;
    case 'confirm':
      tone(520, 640, 0.07, 'square', 0.04);
      break;
    case 'cursor':
      tone(380, 380, 0.045, 'square', 0.03);
      break;
    case 'beam':
      tone(180, 920, 0.5, 'sawtooth', 0.07);
      tone(90, 48, 1.4, 'square', 0.06, 0.35);
      break;
    case 'slash':
      tone(920, 210, 0.14, 'sawtooth', 0.06);
      break;
    case 'zap':
      tone(1100, 140, 0.12, 'square', 0.06);
      break;
    case 'hug':
      tone(392, 392, 0.65, 'sine', 0.05, 0);
      tone(493.88, 493.88, 0.72, 'sine', 0.05, 0.18);
      tone(587.33, 587.33, 0.95, 'sine', 0.06, 0.36);
      break;
    default:
      break;
  }
}
