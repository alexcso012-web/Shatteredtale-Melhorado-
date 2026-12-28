/**
 * Shatteredtale V5.3 — Visual FX, Custom Sprites, Secret Passage Render,
 * Whisper Toast & Safe Procedural WebAudio Horror Ambience for the True Lab.
 */

import type { FlagsRecord, StatsRecord } from './types';
import { getRoomWhisper } from './events';

interface WhisperState {
  text: string;
  timer: number;
  maxTimer: number;
  lastRoom: string;
}

const whisper: WhisperState = {
  text: '',
  timer: 0,
  maxTimer: 4.6,
  lastRoom: '',
};

let audioCtx: AudioContext | null = null;
let droneGain: GainNode | null = null;
let droneOsc1: OscillatorNode | null = null;
let droneOsc2: OscillatorNode | null = null;
let droneActive = false;

export function tickV53Fx(dt: number): void {
  if (whisper.timer > 0) {
    whisper.timer = Math.max(0, whisper.timer - dt);
  }
}

export function onRoomEnterV53(roomId: string, flags: FlagsRecord, stats?: StatsRecord | null): void {
  if (roomId !== whisper.lastRoom) {
    whisper.lastRoom = roomId;
    const msg = getRoomWhisper(roomId, flags, stats);
    if (msg) {
      whisper.text = msg;
      whisper.timer = whisper.maxTimer;
    } else if (roomId.startsWith('true_lab_') && !flags.trueLabPowerRestored) {
      whisper.text = roomId === 'true_lab_nexus'
        ? 'Nexus Central — explore o Arquivo ao sul e o Espelho a leste...'
        : '';
      whisper.timer = whisper.text ? 3.8 : 0;
    }
  }
}

export function syncHorrorAudio(roomId: string, muted: boolean, powerRestored: boolean): void {
  const shouldPlay = roomId.startsWith('true_lab_') && !muted && !powerRestored;
  if (!shouldPlay) {
    if (droneActive && droneGain && audioCtx) {
      try {
        droneGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.25);
      } catch {
        // ignore audio errors
      }
      droneActive = false;
    }
    return;
  }
  if (droneActive) return;
  try {
    const Ctx = (typeof window !== 'undefined' && (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)) || null;
    if (!Ctx) return;
    if (!audioCtx) {
      audioCtx = new Ctx();
      droneGain = audioCtx.createGain();
      droneGain.gain.value = 0;
      droneGain.connect(audioCtx.destination);

      droneOsc1 = audioCtx.createOscillator();
      droneOsc1.type = 'sawtooth';
      droneOsc1.frequency.value = 46; // eerie low fluorescent hum

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 140;

      droneOsc2 = audioCtx.createOscillator();
      droneOsc2.type = 'sine';
      droneOsc2.frequency.value = 93.4; // subtle dissonant beating harmonic

      droneOsc1.connect(filter);
      filter.connect(droneGain);
      droneOsc2.connect(droneGain);

      droneOsc1.start();
      droneOsc2.start();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (droneGain) {
      droneGain.gain.setTargetAtTime(0.032, audioCtx.currentTime, 0.5);
      droneActive = true;
    }
  } catch {
    // Graceful no-op in headless/restricted environments
  }
}

/**
 * Draws custom pixel-art sprites for V5.3 objects (My Lady w/ golden halo,
 * Black Cat, Monster Kid) when `Q(ctx, obj, time)` runs.
 * Returns `true` if handled.
 */
export function drawCustomObject(
  ctx: CanvasRenderingContext2D,
  obj: { sprite?: string; x: number; y: number; w?: number; h?: number },
  totalTime: number,
): boolean {
  if (!obj || !obj.sprite) return false;

  if (obj.sprite === 'tpv53_mylady_npc') {
    const x = Math.round(obj.x);
    const y = Math.round(obj.y);
    const w = obj.w ?? 20;
    const h = obj.h ?? 22;
    const vis = typeof window !== 'undefined'
      ? (window as unknown as { __ST_VISUALS__?: { drawMyLady?: (c: CanvasRenderingContext2D, ox: number, oy: number, dir?: string, wp?: number, t?: number) => void } }).__ST_VISUALS__
      : undefined;
    if (vis && typeof vis.drawMyLady === 'function') {
      vis.drawMyLady(ctx, x + w / 2 - 8, y + h - 19, 'down', 0, totalTime);
      return true;
    }
    const bob = Math.sin(totalTime * 2.4) > 0.55 ? -1 : 0;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 19, 6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Canonical golden halo
    ctx.strokeStyle = '#b88414';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x + 8, y - 2 + bob, 4.8, 1.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe875';
    ctx.fill();
    ctx.stroke();
    // Canonical rose-berry dress + cream panel + golden sash
    ctx.fillStyle = '#a83c72';
    ctx.fillRect(x + 3, y + 8 + bob, 10, 9);
    ctx.fillStyle = '#f5d2e4';
    ctx.fillRect(x + 6, y + 8 + bob, 4, 7);
    ctx.fillStyle = '#f7d254';
    ctx.fillRect(x + 4, y + 11 + bob, 8, 1);
    // Warm skin & plum hair
    ctx.fillStyle = '#f7d8c2';
    ctx.fillRect(x + 4, y + 1 + bob, 8, 7);
    ctx.fillStyle = '#45285e';
    ctx.fillRect(x + 3, y + bob, 10, 3);
    ctx.fillRect(x + 2, y + 2 + bob, 2, 7);
    ctx.fillRect(x + 12, y + 2 + bob, 2, 7);
    // Gentle eyes
    ctx.fillStyle = '#110818';
    ctx.fillRect(x + 5, y + 4 + bob, 2, 2);
    ctx.fillRect(x + 9, y + 4 + bob, 2, 2);
    ctx.restore();
    return true;
  }

  if (obj.sprite === 'tpv53_black_cat_npc') {
    const x = Math.round(obj.x);
    const y = Math.round(obj.y);
    const w = obj.w ?? 18;
    const h = obj.h ?? 16;
    const vis = typeof window !== 'undefined'
      ? (window as unknown as { __ST_VISUALS__?: { drawBlackCat?: (c: CanvasRenderingContext2D, ox: number, oy: number, dir?: string, wp?: number, t?: number) => void } }).__ST_VISUALS__
      : undefined;
    if (vis && typeof vis.drawBlackCat === 'function') {
      vis.drawBlackCat(ctx, x + w / 2 - 8, y + h - 15, 'down', 0, totalTime);
      return true;
    }
    const tail = Math.sin(totalTime * 4.2) * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 15, 5.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#181424';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 10);
    ctx.quadraticCurveTo(x + 17, y + 6 + tail, x + 14, y + 2 + tail * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#181424';
    ctx.fillRect(x + 3, y + 7, 10, 6);
    ctx.fillStyle = '#d93d5a';
    ctx.fillRect(x + 3, y + 7, 10, 2);
    ctx.fillStyle = '#1b1629';
    ctx.fillRect(x + 4, y + 2, 8, 5);
    ctx.fillRect(x + 3, y, 2, 3);
    ctx.fillRect(x + 11, y, 2, 3);
    const blink = Math.sin(totalTime * 1.1) > 0.94;
    ctx.fillStyle = blink ? '#5e5070' : '#ffd94a';
    ctx.fillRect(x + 5, y + 4, 2, blink ? 1 : 2);
    ctx.fillRect(x + 9, y + 4, 2, blink ? 1 : 2);
    ctx.restore();
    return true;
  }

  if (obj.sprite === 'tpv53_kid_npc') {
    const x = Math.round(obj.x);
    const y = Math.round(obj.y);
    const hop = Math.abs(Math.sin(totalTime * 3.8)) * 1.8;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 11, y + 20, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Striped shirt
    ctx.fillStyle = '#d4aa2b';
    ctx.fillRect(x + 6, y + 10 - hop, 10, 7);
    ctx.fillStyle = '#8b572a';
    ctx.fillRect(x + 6, y + 13 - hop, 10, 2);
    // Dino head & crest
    ctx.fillStyle = '#e6c246';
    ctx.fillRect(x + 5, y + 3 - hop, 12, 8);
    ctx.fillRect(x + 3, y + 4 - hop, 3, 2);
    ctx.fillRect(x + 3, y + 7 - hop, 3, 2);
    // Eyes
    ctx.fillStyle = '#1d160c';
    ctx.fillRect(x + 10, y + 6 - hop, 2, 2);
    ctx.fillRect(x + 14, y + 6 - hop, 2, 2);
    // Feet
    ctx.fillStyle = '#b08620';
    ctx.fillRect(x + 7, y + 17 - hop, 3, 3);
    ctx.fillRect(x + 12, y + 17 - hop, 3, 3);
    ctx.restore();
    return true;
  }

  return false;
}

/**
 * Renders screen-space horror atmosphere inside `true_lab_*`,
 * secret sliding door glow inside `hotland_lab`,
 * golden pawprint glow in Snowdin, and subtle organic whisper toast!
 */
export function renderScreenFx(
  ctx: CanvasRenderingContext2D,
  roomId: string,
  flags: FlagsRecord,
  totalTime: number,
  playerScreenX = 160,
  playerScreenY = 120,
): void {
  const W = 320;
  const H = 240;

  // 1. Secret Passage visual inside `hotland_lab`
  if (roomId === 'hotland_lab') {
    ctx.save();
    if (flags.tpV53_secretPassageOpen) {
      const pulse = 0.25 + 0.14 * Math.sin(totalTime * 3.1);
      const grad = ctx.createRadialGradient(160, 28, 4, 160, 32, 62);
      grad.addColorStop(0, `rgba(110, 210, 255, ${pulse})`);
      grad.addColorStop(1, 'rgba(15, 35, 60, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(92, 0, 136, 92);
    } else if (flags.tpV53_alphysPrepDone) {
      // Subtle seam shimmer hinting Alphys is ready!
      ctx.strokeStyle = `rgba(255, 224, 120, ${0.25 + 0.2 * Math.sin(totalTime * 4)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(148, 12, 24, 18);
    }
    ctx.restore();
  }

  // 2. True Lab Horror Labyrinth Atmosphere
  if (roomId.startsWith('true_lab_')) {
    const powered = Boolean(flags.trueLabPowerRestored);
    ctx.save();

    if (!powered) {
      // Deterministic unstable fluorescent flicker
      const flickHash = Math.sin(totalTime * 19.7) * Math.sin(totalTime * 7.3);
      const dimAlpha = flickHash > 0.86 ? 0.56 : 0.34;

      // Vignette flashlight darkness centered gently around player
      const vig = ctx.createRadialGradient(
        playerScreenX,
        playerScreenY,
        28,
        playerScreenX,
        playerScreenY,
        155,
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(0.55, `rgba(6, 14, 22, ${dimAlpha})`);
      vig.addColorStop(1, 'rgba(2, 5, 10, 0.72)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // Room-specific chilling accents
      if (roomId === 'true_lab_dt_core') {
        const dtPulse = 0.14 + 0.09 * Math.sin(totalTime * 4.5);
        ctx.fillStyle = flags.trueLabDtStabilized
          ? `rgba(60, 170, 255, ${dtPulse})`
          : `rgba(210, 40, 75, ${dtPulse * 1.3})`;
        ctx.fillRect(0, 0, W, H);
      } else if (roomId === 'true_lab_freezer') {
        ctx.fillStyle = 'rgba(130, 210, 255, 0.08)';
        ctx.fillRect(0, 0, W, H);
      } else if (roomId === 'true_lab_mirror' && flickHash > 0.7) {
        // Subtle distorted scanline jitter in the mirror corridor
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        const sy = Math.round(((totalTime * 90) % H));
        ctx.fillRect(0, sy, W, 2);
      }

      // Drifting eerie spores / dust motes
      ctx.fillStyle = roomId === 'true_lab_freezer' ? 'rgba(210, 240, 255, 0.45)' : 'rgba(180, 215, 220, 0.28)';
      for (let i = 0; i < 14; i += 1) {
        const px = ((i * 53 + totalTime * (4 + (i % 3) * 2)) % W);
        const py = ((i * 37 + Math.sin(totalTime * 0.9 + i) * 14 + H) % H);
        ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
      }
    } else {
      // Restored emergency clarity — crisp soft cyan wash
      ctx.fillStyle = 'rgba(170, 235, 255, 0.05)';
      ctx.fillRect(0, 0, W, H);
    }

    // Minimal room badge in top-left corner while inside the labyrinth (faint clinical font)
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = powered ? 'rgba(190, 240, 255, 0.7)' : 'rgba(170, 200, 210, 0.48)';
    const labelMap: Record<string, string> = {
      true_lab_entry: 'ELEVADOR ESCURO',
      true_lab_nexus: 'NEXUS CENTRAL',
      true_lab_sinks: 'ALA DAS PIAS',
      true_lab_bedroom: 'DORMITÓRIO',
      true_lab_archive: 'ARQUIVO LACRADO',
      true_lab_quarantine: 'QUARENTENA',
      true_lab_mirror: 'CORREDOR DO ESPELHO',
      true_lab_dt_core: 'EXTRATOR DT',
      true_lab_vent: 'QUADRO DE RELÉS',
      true_lab_corridor: 'GALERIA DA DETERMINAÇÃO',
      true_lab_freezer: 'CÂMARA CRIOGÊNICA',
      true_lab_observation: 'SALA DE OBSERVAÇÃO',
      true_lab_bath: 'BANHEIRO DOS FUNDOS',
      true_lab_power: 'GERADOR CENTRAL',
    };
    const badge = labelMap[roomId];
    if (badge) ctx.fillText(badge, 8, 12);

    ctx.restore();
  }

  // 3. Organic Whisper Toast (fades smoothly in/out — NEVER a blunt permanent checklist!)
  if (whisper.timer > 0 && whisper.text) {
    const fadeIn = Math.min(1, (whisper.maxTimer - whisper.timer) * 3.2);
    const fadeOut = Math.min(1, whisper.timer * 1.4);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = 'rgba(10, 8, 18, 0.78)';
    ctx.fillRect(10, H - 28, W - 20, 20);
    ctx.strokeStyle = roomId.startsWith('true_lab_') ? '#6ec6e6' : '#f2d374';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, H - 28, W - 20, 20);
    ctx.fillStyle = '#fff5df';
    ctx.font = '7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(whisper.text.slice(0, 62), W / 2, H - 15);
    ctx.restore();
  }
}
