/**
 * Shatteredtale V5.6 — Procedural WebAudio SFX Engine for the Epilogue.
 * Gracefully silent when muted or running in headless/test environments.
 */

let audioCtx: AudioContext | null = null;
let muted = false;

export function setEpilogueMuted(m: boolean): void {
  muted = m;
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(
  f0: number,
  f1: number,
  dur: number,
  type: OscillatorType = 'sine',
  vol = 0.05,
  delay = 0,
): void {
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // no-op
  }
}

export function playEpilogueSfx(
  kind:
    | 'wake_chime'
    | 'confirm'
    | 'cursor'
    | 'breeze'
    | 'jumpscare'
    | 'laugh_soft'
    | 'name_boop'
    | 'camera_shutter'
    | 'door_creak'
    | 'kiss'
    | 'lullaby_note'
    | 'credits_fanfare',
): void {
  switch (kind) {
    case 'wake_chime':
      tone(392, 392, 0.35, 'sine', 0.05, 0);
      tone(493.88, 493.88, 0.35, 'sine', 0.05, 0.14);
      tone(587.33, 587.33, 0.55, 'triangle', 0.055, 0.28);
      break;
    case 'confirm':
      tone(520, 660, 0.07, 'square', 0.035);
      break;
    case 'cursor':
      tone(360, 360, 0.04, 'square', 0.025);
      break;
    case 'breeze':
      tone(220, 330, 0.85, 'sine', 0.035);
      break;
    case 'jumpscare':
      tone(110, 48, 0.55, 'sawtooth', 0.12);
      tone(880, 140, 0.42, 'square', 0.08, 0.03);
      tone(146, 72, 0.65, 'sawtooth', 0.09, 0.08);
      break;
    case 'laugh_soft':
      for (let i = 0; i < 4; i += 1) {
        tone(340 + (i % 2) * 70, 290, 0.08, 'triangle', 0.04, i * 0.09);
      }
      break;
    case 'name_boop':
      tone(620 + Math.random() * 180, 460, 0.06, 'triangle', 0.04);
      break;
    case 'camera_shutter':
      tone(1200, 180, 0.06, 'square', 0.08);
      tone(840, 120, 0.09, 'sawtooth', 0.06, 0.05);
      break;
    case 'door_creak':
      tone(240, 190, 0.24, 'triangle', 0.03);
      break;
    case 'kiss':
      tone(587.33, 880, 0.18, 'sine', 0.05);
      tone(783.99, 1046.5, 0.28, 'sine', 0.045, 0.08);
      break;
    case 'lullaby_note':
      [523.25, 659.25, 587.33, 493.88].forEach((f, i) => {
        tone(f, f, 0.45, 'sine', 0.038, i * 0.22);
      });
      break;
    case 'credits_fanfare':
      [392, 523.25, 659.25, 783.99].forEach((f, i) => {
        tone(f, f * 1.01, 0.48, 'triangle', 0.05, i * 0.11);
      });
      break;
    default:
      break;
  }
}
