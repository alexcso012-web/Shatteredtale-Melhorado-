/**
 * V7.0 Persistent Echo Value (1–100) — Undertale `global.fun`-inspired world mystery system.
 * Rolled once per playthrough, persisted in localStorage across reloads, and re-rolled on full Reset.
 * Triggers subtle atmospheric whispers and rare ambient echoes without blocking main progression.
 */
import type { EchoEvent, EvoV70State } from './types';

const STORAGE_KEY = 'st_v70_echo_value';

export const ECHO_EVENTS: readonly EchoEvent[] = [
  {
    id: 'echo_ruins_wind',
    rangeMin: 1,
    rangeMax: 16,
    region: 'ruins',
    whisper: '...por um instante, o vento antigo trouxe o cheiro de flores douradas.',
    tint: '#ffe8a8',
  },
  {
    id: 'echo_snowdin_laugh',
    rangeMin: 17,
    rangeMax: 34,
    region: 'snowdin',
    whisper: '...pareceu soar uma risada distante além dos pinheiros.',
    tint: '#a8e6ff',
  },
  {
    id: 'echo_waterfall_drop',
    rangeMin: 35,
    rangeMax: 54,
    region: 'waterfall',
    whisper: '...uma flor ecoante repetiu um nome que você ainda não disse.',
    tint: '#66f0ff',
  },
  {
    id: 'echo_gaster_static',
    rangeMin: 61,
    rangeMax: 69,
    region: 'waterfall',
    whisper: '...estática fria. "ELE AINDA ESCUTA PELAS FENDAS."',
    tint: '#c98eff',
  },
  {
    id: 'echo_hotland_hum',
    rangeMin: 70,
    rangeMax: 84,
    region: 'hotland',
    whisper: '...os tubos vibram no compasso exato de um coração.',
    tint: '#ffb470',
  },
  {
    id: 'echo_vila_warmth',
    rangeMin: 85,
    rangeMax: 100,
    region: 'vila_fds',
    whisper: '...as luzes da Vila FDS parecem acender só para te esperar voltar.',
    tint: '#a4f5b8',
  },
];

export function rollEchoValue(seed?: number): number {
  const r = seed !== undefined ? Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1 : Math.random();
  return Math.max(1, Math.min(100, Math.floor(r * 100) + 1));
}

export function loadOrInitEchoValue(): number {
  try {
    if (typeof localStorage === 'undefined') return 50;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 100) return parsed;
    }
    const fresh = rollEchoValue();
    localStorage.setItem(STORAGE_KEY, String(fresh));
    return fresh;
  } catch {
    return 50;
  }
}

export function rerollEchoValue(): number {
  const fresh = rollEchoValue();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, String(fresh));
    }
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
  return fresh;
}

export function findEchoEventForRoom(roomId: string, echoValue: number): EchoEvent | null {
  if (!roomId) return null;
  const r = roomId.toLowerCase();
  for (const ev of ECHO_EVENTS) {
    if (echoValue < ev.rangeMin || echoValue > ev.rangeMax) continue;
    if (ev.region === 'vila_fds' && (r === 'vila_fds' || r.startsWith('vila_house_'))) return ev;
    if (ev.region === 'ruins' && r.startsWith('ruins_') && r !== 'ruins_flower_bed') return ev;
    if (ev.region === 'snowdin' && r.startsWith('snowdin_')) return ev;
    if (ev.region === 'waterfall' && r.startsWith('waterfall_')) return ev;
    if (ev.region === 'hotland' && r.startsWith('hotland_')) return ev;
  }
  return null;
}

export function maybeTriggerEchoWhisper(state: EvoV70State, roomId: string, isGenocide: boolean): boolean {
  if (isGenocide) return false; // Keep Genocide tone stark and empty
  const ev = findEchoEventForRoom(roomId, state.echoValue);
  if (!ev || state.echoWhisperShownFor[ev.id]) return false;
  state.echoWhisperShownFor[ev.id] = true;
  state.whisperBanner = {
    text: ev.whisper,
    timer: 0,
    duration: 3.4,
    color: ev.tint ?? '#d8c8ff',
  };
  return true;
}

export function drawEchoWhisperBanner(ctx: CanvasRenderingContext2D, state: EvoV70State): void {
  const b = state.whisperBanner;
  if (!b) return;
  const t = b.timer;
  const d = b.duration;
  let alpha = 1;
  if (t < 0.45) alpha = t / 0.45;
  else if (t > d - 0.75) alpha = Math.max(0, (d - t) / 0.75);
  if (alpha <= 0.02) return;

  ctx.save();
  ctx.globalAlpha = alpha * 0.92;
  ctx.fillStyle = 'rgba(8, 6, 14, 0.78)';
  ctx.fillRect(18, 206, 284, 20);
  ctx.strokeStyle = b.color;
  ctx.globalAlpha = alpha * 0.45;
  ctx.lineWidth = 1;
  ctx.strokeRect(18.5, 206.5, 283, 19);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = b.color;
  ctx.font = '6px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(b.text.slice(0, 62), 160, 218);
  ctx.restore();
}
