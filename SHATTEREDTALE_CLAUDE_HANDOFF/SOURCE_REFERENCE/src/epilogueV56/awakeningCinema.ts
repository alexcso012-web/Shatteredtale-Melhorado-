/**
 * Shatteredtale V5.6 — Remade Awakening Cinema (`reunion_awakening`).
 *
 * Directed 320×240 pixel-art scene inside the Throne Room back chamber:
 *   - Opens from calm darkness into warm golden floor light.
 *   - Frisk wakes up physically; Toriel, Asgore, Undyne, Zack, Blue & Alphys react
 *     individually with changing expressions & natural cross-talk banter.
 *   - Respects Shatteredtale canon (Blue lowercase, Blue × Undyne, ZERO Undyne × Alphys romance).
 *   - Toriel reminds Frisk the Barrier is gone and encourages revisiting the whole Underground!
 */

import { drawActor } from '../asrielFinaleV55/sprites';
import type { ActorId, ActorState, Expression } from '../asrielFinaleV55/types';
import { playEpilogueSfx } from './audio';
import type { FlagsMap, V56Callbacks } from './types';

export interface AwakeningLine {
  speaker?: string;
  text: string;
  expr?: Partial<Record<ActorId, Expression>>;
  sfx?: 'wake_chime' | 'laugh_soft' | 'confirm';
}

export const AWAKENING_LINES: AwakeningLine[] = [
  {
    text: '* Um som distante de brisa atravessa o salão silencioso...',
    expr: { toriel: 'worried', asgore: 'worried', undyne: 'worried', zack: 'worried', blue: 'worried', alphys: 'worried', frisk: 'neutral' },
    sfx: 'wake_chime',
  },
  {
    speaker: 'Toriel',
    text: 'Frisk...? Minha criança, você está acordando!',
    expr: { toriel: 'happy', asgore: 'warm', frisk: 'warm' },
  },
  {
    speaker: 'Undyne',
    text: 'GRAÇAS ÀS ESTRELAS! Você apagou igual uma pedra depois daquele clarão gigante!',
    expr: { undyne: 'happy', zack: 'happy', alphys: 'happy' },
  },
  {
    speaker: 'Blue',
    text: '...ei, pirralha. finalmente resolveu levantar. já tava quase apostando que ia dormir mais que eu.',
    expr: { blue: 'smirk', undyne: 'blush', toriel: 'warm' },
    sfx: 'laugh_soft',
  },
  {
    speaker: 'Undyne',
    text: 'N-NINGUÉM dorme mais que você, blue! ...mas, ufa, ainda bem que vocês dois tão inteiros.',
    expr: { undyne: 'blush', blue: 'happy', zack: 'proud' },
  },
  {
    speaker: 'Zack',
    text: 'HAHA! Eu sabia! Nada derruba o time de heróis do Subsolo — especialmente com meu incentivo moral!',
    expr: { zack: 'proud', blue: 'smirk', asgore: 'happy' },
  },
  {
    speaker: 'Alphys',
    text: 'A-as leituras da Barreira estão zeradas! Ela desapareceu mesmo... não tem mais nenhuma parede prendendo a gente!',
    expr: { alphys: 'happy', asgore: 'warm', toriel: 'happy' },
  },
  {
    speaker: 'Asgore',
    text: 'Você salvou o coração de cada um de nós, jovem humano. Não sei como agradecer por tanta coragem.',
    expr: { asgore: 'warm', toriel: 'warm', frisk: 'happy' },
  },
  {
    speaker: 'Toriel',
    text: 'Quando quiser, podemos subir até a saída e ver o sol lá fora... mas não tenha pressa.',
    expr: { toriel: 'warm', frisk: 'happy' },
  },
  {
    speaker: 'Toriel',
    text: 'O Subterrâneo inteiro está aberto. Volte, visite nossos amigos, se despeça de cada canto... estaremos esperando por você.',
    expr: { toriel: 'happy', asgore: 'happy', undyne: 'proud', zack: 'happy', blue: 'warm', alphys: 'happy' },
  },
];

export interface AwakeningState {
  lineIdx: number;
  lineTimer: number;
  totalTime: number;
  fadeFromBlack: number; // 1 -> 0
  friskStandProgress: number; // 0 sleeping -> 1 standing
  actors: Record<ActorId, ActorState>;
  flagsRef: FlagsMap;
  done: boolean;
}

function makeActor(id: ActorId, x: number, y: number, facing: ActorState['facing']): ActorState {
  return {
    id,
    x,
    y,
    targetX: x,
    targetY: y,
    speed: 60,
    visible: true,
    facing,
    expr: 'worried',
    bob: 0,
    captured: false,
    captureLift: 0,
    shielding: false,
    opacity: 1,
    scale: 1,
  };
}

export function createAwakeningState(flags: FlagsMap, callbacks?: V56Callbacks): AwakeningState {
  callbacks?.playTrack('his_theme');
  playEpilogueSfx('wake_chime');

  const actors: Record<ActorId, ActorState> = {
    frisk: makeActor('frisk', 160, 126, 'front'),
    toriel: makeActor('toriel', 124, 114, 'right'),
    asgore: makeActor('asgore', 198, 112, 'left'),
    undyne: makeActor('undyne', 88, 134, 'right'),
    zack: makeActor('zack', 60, 142, 'right'),
    blue: makeActor('blue', 234, 136, 'left'),
    alphys: makeActor('alphys', 262, 142, 'left'),
    flowey: makeActor('flowey', -40, -40, 'front'),
    asriel: makeActor('asriel', -40, -40, 'front'),
  };
  actors.flowey.visible = false;
  actors.asriel.visible = false;

  return {
    lineIdx: 0,
    lineTimer: 0,
    totalTime: 0,
    fadeFromBlack: 1,
    friskStandProgress: 0,
    actors,
    flagsRef: flags,
    done: false,
  };
}

export function tickAwakening(
  state: AwakeningState,
  dtRaw: number,
  confirmPressed: boolean,
  callbacks?: V56Callbacks,
): { finished: boolean } {
  const dt = Math.min(0.05, Math.max(0, dtRaw));
  state.totalTime += dt;
  state.lineTimer += dt;
  state.fadeFromBlack = Math.max(0, state.fadeFromBlack - dt * 0.65);

  if (state.lineIdx >= 1) {
    state.friskStandProgress = Math.min(1, state.friskStandProgress + dt * 1.1);
    state.actors.frisk.bob = state.friskStandProgress < 1 ? 4 * (1 - state.friskStandProgress) : 0;
  }

  // Gentle relief bounce on speakers
  for (const a of Object.values(state.actors)) {
    if (!a.visible || a.id === 'frisk') continue;
    a.bob = Math.sin(state.totalTime * 2.5 + a.x * 0.05) * 0.8;
  }

  if (confirmPressed && state.lineTimer > 0.14 && state.fadeFromBlack < 0.6) {
    state.lineIdx += 1;
    state.lineTimer = 0;
    if (state.lineIdx < AWAKENING_LINES.length) {
      const line = AWAKENING_LINES[state.lineIdx];
      if (line.expr) {
        for (const [k, v] of Object.entries(line.expr)) {
          const actor = state.actors[k as ActorId];
          if (actor && v) actor.expr = v;
        }
      }
      playEpilogueSfx(line.sfx || 'confirm');
    } else {
      state.done = true;
      state.flagsRef.postGameUnlocked = true;
      state.flagsRef.barrierBroken = true;
      callbacks?.onAwakeningDone(state.flagsRef);
      return { finished: true };
    }
  }
  return { finished: false };
}

export function renderAwakening(ctx: CanvasRenderingContext2D, state: AwakeningState): void {
  // Warm golden back-chamber behind the Throne Room
  const bg = ctx.createLinearGradient(0, 0, 0, 175);
  bg.addColorStop(0, '#1e1630');
  bg.addColorStop(1, '#3b2b42');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 320, 240);

  // Soft sunlight streaming down through open ceiling gap!
  const beam = ctx.createLinearGradient(160, 0, 160, 150);
  beam.addColorStop(0, 'rgba(255,244,190,0.42)');
  beam.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(116, 0);
  ctx.lineTo(204, 0);
  ctx.lineTo(240, 160);
  ctx.lineTo(80, 160);
  ctx.closePath();
  ctx.fill();

  // Golden flower bed cushion under Frisk
  ctx.fillStyle = '#2d5a2e';
  ctx.fillRect(118, 128, 84, 18);
  for (let i = 0; i < 14; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#ffe04d' : '#ffba33';
    ctx.fillRect(122 + (i * 11) % 74, 130 + (i % 3) * 4, 4, 3);
  }

  // Friends + Frisk sorted by Y
  const ordered = Object.values(state.actors)
    .filter((a) => a.visible)
    .sort((a, b) => a.y - b.y);
  for (const a of ordered) {
    drawActor(ctx, a, state.totalTime);
  }

  // Dialogue Box
  const line = AWAKENING_LINES[Math.min(AWAKENING_LINES.length - 1, state.lineIdx)];
  ctx.fillStyle = 'rgba(8,5,14,0.92)';
  ctx.fillRect(10, 174, 300, 58);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 174, 300, 58);
  if (line.speaker) {
    ctx.fillStyle = '#ffe46b';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(line.speaker, 18, 187);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '8px monospace';
  drawWrapped(ctx, line.text, 18, line.speaker ? 199 : 191, 282, 11);

  if (state.fadeFromBlack > 0.01) {
    ctx.fillStyle = `rgba(0,0,0,${state.fadeFromBlack.toFixed(3)})`;
    ctx.fillRect(0, 0, 320, 240);
  }
}

function drawWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lh: number,
): void {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
