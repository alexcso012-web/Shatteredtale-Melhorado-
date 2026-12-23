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
    const bob = Math.sin(totalTime * 2.8) * 1.1;
    ctx.save();
    // Soft shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(x + 12, y + 22, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Warm golden halo glow
    const haloGrad = ctx.createRadialGradient(x + 12, y + 1 + bob, 1, x + 12, y + 1 + bob, 12);
    haloGrad.addColorStop(0, 'rgba(255,224,102,0.85)');
    haloGrad.addColorStop(1, 'rgba(255,224,102,0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(x + 12, y + 1 + bob, 12, 0, Math.PI * 2);
    ctx.fill();
    // Coat / sweater
    ctx.fillStyle = '#a83c5e';
    ctx.fillRect(x + 6, y + 11 + bob, 12, 9);
    // Warm cream scarf
    ctx.fillStyle = '#f5e1c0';
    ctx.fillRect(x + 5, y + 10 + bob, 14, 3);
    // Head
    ctx.fillStyle = '#ffe0c2';
    ctx.fillRect(x + 7, y + 3 + bob, 10, 8);
    // Hair
    ctx.fillStyle = '#3b2421';
    ctx.fillRect(x + 6, y + 2 + bob, 12, 3);
    ctx.fillRect(x + 6, y + 4 + bob, 2, 6);
    ctx.fillRect(x + 16, y + 4 + bob, 2, 6);
    // Gentle eyes
    ctx.fillStyle = '#241414';
    ctx.fillRect(x + 9, y + 6 + bob, 2, 2);
    ctx.fillRect(x + 13, y + 6 + bob, 2, 2);
    // Boots
    ctx.fillStyle = '#2b1b1d';
    ctx.fillRect(x + 7, y + 20, 4, 3);
    ctx.fillRect(x + 13, y + 20, 4, 3);
    // Golden halo ring
    ctx.strokeStyle = '#ffe46b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x + 12, y - 1 + bob, 6, 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  if (obj.sprite === 'tpv53_black_cat_npc') {
    const x = Math.round(obj.x);
    const y = Math.round(obj.y);
    const tail = Math.sin(totalTime * 4.2) * 3;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(x + 9, y + 14, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tail
    ctx.strokeStyle = '#151520';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 13, y + 11);
    ctx.quadraticCurveTo(x + 18, y + 7 + tail, x + 15, y + 2 + tail * 0.6);
    ctx.stroke();
    // Body
    ctx.fillStyle = '#11111a';
    ctx.fillRect(x + 4, y + 7, 10, 7);
    // Red stolen scarf ribbon
    ctx.fillStyle = '#e0485e';
    ctx.fillRect(x + 4, y + 7, 9, 2);
    // Head
    ctx.fillStyle = '#11111a';
    ctx.fillRect(x + 4, y + 2, 9, 6);
    // Ears
    ctx.fillRect(x + 4, y, 2, 3);
    ctx.fillRect(x + 11, y, 2, 3);
    // Bright golden eyes (slow blink!)
    const blink = Math.sin(totalTime * 1.1) > 0.94;
    ctx.fillStyle = blink ? '#3b3348' : '#ffd94a';
    ctx.fillRect(x + 6, y + 4, 2, blink ? 1 : 2);
    ctx.fillRect(x + 10, y + 4, 2, blink ? 1 : 2);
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
