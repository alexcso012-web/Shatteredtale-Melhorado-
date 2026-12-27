/**
 * Free procedural WebAudio foley & sparse ambience engine for Shatteredtale V6.0.
 * Inspired by Undertale's tactile sound economy:
 *   - Surface-aware footsteps with subtle pitch/timber variation
 *   - Material-matched door open/close foley on room transitions
 *   - Sparse regional ambience cues (wind whisper, water drips, hearth crackle, soft hum)
 *   - Crisp battle hit sparks, heavy thud, heal chime & subtle interact blip
 * Always respects muted state & volume scaling and fails silently without AudioContext.
 */
import type { DoorMaterial, RegionId } from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function safeNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer | null {
  try {
    const sampleRate = ctx.sampleRate || 44100;
    const len = Math.max(64, Math.floor(sampleRate * durationSec));
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  } catch {
    return null;
  }
}

export interface FootstepParams {
  freq: number;
  endFreq: number;
  dur: number;
  gain: number;
  type: OscillatorType;
  noiseGain: number;
  filterFreq: number;
}

export function getFootstepParams(region: RegionId, alt: boolean, jitter = 0): FootstepParams {
  const j = 1 + clamp(jitter, -0.08, 0.08);
  const altMul = alt ? 1.06 : 0.96;
  switch (region) {
    case 'snowdin':
      return { freq: 180 * altMul * j, endFreq: 95 * j, dur: 0.055, gain: 0.018, type: 'triangle', noiseGain: 0.036, filterFreq: 1650 };
    case 'waterfall':
      return { freq: 290 * altMul * j, endFreq: 170 * j, dur: 0.06, gain: 0.022, type: 'sine', noiseGain: 0.028, filterFreq: 2100 };
    case 'hotland':
      return { freq: 145 * altMul * j, endFreq: 72 * j, dur: 0.048, gain: 0.028, type: 'square', noiseGain: 0.012, filterFreq: 950 };
    case 'core':
      return { freq: 230 * altMul * j, endFreq: 120 * j, dur: 0.042, gain: 0.024, type: 'triangle', noiseGain: 0.014, filterFreq: 2600 };
    case 'home':
    case 'mylady_house':
      return { freq: 132 * altMul * j, endFreq: 84 * j, dur: 0.046, gain: 0.024, type: 'triangle', noiseGain: 0.01, filterFreq: 780 };
    case 'vila_fds':
      return { freq: 152 * altMul * j, endFreq: 92 * j, dur: 0.05, gain: 0.02, type: 'triangle', noiseGain: 0.022, filterFreq: 1320 };
    case 'gaster_limbo':
      return { freq: 118 * altMul * j, endFreq: 68 * j, dur: 0.064, gain: 0.016, type: 'sine', noiseGain: 0.01, filterFreq: 900 };
    case 'judgement':
    case 'new_home':
      return { freq: 195 * altMul * j, endFreq: 110 * j, dur: 0.052, gain: 0.022, type: 'sine', noiseGain: 0.012, filterFreq: 1400 };
    case 'truelab':
      return { freq: 168 * altMul * j, endFreq: 98 * j, dur: 0.058, gain: 0.02, type: 'sine', noiseGain: 0.022, filterFreq: 1250 };
    case 'surface':
      return { freq: 155 * altMul * j, endFreq: 88 * j, dur: 0.052, gain: 0.018, type: 'triangle', noiseGain: 0.026, filterFreq: 1500 };
    case 'ruins':
    default:
      return { freq: 160 * altMul * j, endFreq: 92 * j, dur: 0.045, gain: 0.024, type: 'triangle', noiseGain: 0.016, filterFreq: 1100 };
  }
}

export function playFootstep(
  ctx: AudioContext | null | undefined,
  muted: boolean,
  volume: number,
  region: RegionId,
  alt: boolean,
): boolean {
  if (!ctx || muted || ctx.state === 'suspended') return false;
  const vol = clamp(volume, 0, 1);
  if (vol <= 0.001) return false;
  try {
    const now = ctx.currentTime;
    const jitter = (Math.random() - 0.5) * 0.12;
    const p = getFootstepParams(region, alt, jitter);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, p.endFreq), now + p.dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(p.gain * vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.dur + 0.01);

    const buf = safeNoiseBuffer(ctx, p.dur);
    if (buf && p.noiseGain > 0) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(p.filterFreq, now);
      flt.Q.setValueAtTime(1.4, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(p.noiseGain * vol, now + 0.007);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      src.connect(flt);
      flt.connect(ng);
      ng.connect(ctx.destination);
      src.start(now);
      src.stop(now + p.dur + 0.01);
    }
    return true;
  } catch {
    return false;
  }
}

export function playDoorSfx(
  ctx: AudioContext | null | undefined,
  muted: boolean,
  volume: number,
  material: DoorMaterial,
): boolean {
  if (!ctx || muted || ctx.state === 'suspended') return false;
  const vol = clamp(volume, 0, 1);
  if (vol <= 0.001) return false;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (material === 'wood') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(86, now + 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055 * vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    } else if (material === 'metal' || material === 'glass') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(material === 'glass' ? 540 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(material === 'glass' ? 280 : 120, now + 0.15);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.038 * vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    } else if (material === 'water') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.09);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.032 * vol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(128, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.05 * vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    }
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays one sparse, atmospheric Undertale-inspired environmental cue
 * (water droplet in Waterfall, soft wind gust in Snowdin, gentle hearth pop in Home,
 * subtle resonant hum in CORE/True Lab).
 */
export function playAmbiencePulse(
  ctx: AudioContext | null | undefined,
  muted: boolean,
  volume: number,
  region: RegionId,
): boolean {
  if (!ctx || muted || ctx.state === 'suspended') return false;
  const vol = clamp(volume, 0, 1);
  if (vol <= 0.001) return false;
  try {
    const now = ctx.currentTime;
    if (region === 'waterfall') {
      // Soft cave water droplet plink
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const base = 760 + Math.random() * 480;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.075);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.016 * vol, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
      return true;
    }
    if (region === 'snowdin' || region === 'surface') {
      // Gentle breath of wind
      const buf = safeNoiseBuffer(ctx, 0.55);
      if (!buf) return false;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(region === 'snowdin' ? 520 : 420, now);
      flt.Q.setValueAtTime(3.2, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.011 * vol, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);
      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.56);
      return true;
    }
    if (region === 'home') {
      // Subtle cozy fireplace crackle
      const buf = safeNoiseBuffer(ctx, 0.035);
      if (!buf) return false;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'highpass';
      flt.frequency.setValueAtTime(1900, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.014 * vol, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.04);
      return true;
    }
    if (region === 'core' || region === 'truelab' || region === 'hotland') {
      // Very quiet distant harmonic pulse
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(region === 'core' ? 110 : region === 'truelab' ? 78 : 92, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.008 * vol, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function playHealChime(
  ctx: AudioContext | null | undefined,
  muted: boolean,
  volume: number,
): boolean {
  if (!ctx || muted || ctx.state === 'suspended') return false;
  const vol = clamp(volume, 0, 1);
  if (vol <= 0.001) return false;
  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.025 * vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
    return true;
  } catch {
    return false;
  }
}

export function playHeavyHitThump(
  ctx: AudioContext | null | undefined,
  muted: boolean,
  volume: number,
): boolean {
  if (!ctx || muted || ctx.state === 'suspended') return false;
  const vol = clamp(volume, 0, 1);
  if (vol <= 0.001) return false;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.065 * vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
    return true;
  } catch {
    return false;
  }
}
