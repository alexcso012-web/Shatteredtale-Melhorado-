/**
 * Shatteredtale V5.6 — Remade Surface Arrival & Living Sunset Cinema (`surface_sunset`).
 *
 * Directed multi-phase 320×240 pixel-art scene:
 *   1. Walking out of the mountain cavern into bright open breeze.
 *   2. Living animated sunset horizon: multi-tone sky, sinking sun, drifting clouds,
 *      swaying hilltop wildflowers, warm rim light, distant mountain silhouettes.
 *   3. Canon-accurate banter (Asgore, Toriel, Undyne, Alphys, Blue & Zack — ZERO Undyne×Alphys romance!).
 *   4. Interactive Final Choice: "Ficar com Toriel" (`stay`) vs "Seguir meu próprio caminho" (`leave`).
 */

import { drawActor } from '../asrielFinaleV55/sprites';
import type { ActorId, ActorState, Expression } from '../asrielFinaleV55/types';
import { playEpilogueSfx } from './audio';
import type { FlagsMap, V56Callbacks } from './types';

export interface SunsetLine {
  speaker?: string;
  text: string;
  expr?: Partial<Record<ActorId, Expression>>;
}

export const SUNSET_LINES: SunsetLine[] = [
  {
    text: '* O vento quente do entardecer toca o rosto de todos pela primeira vez em uma era.',
    expr: { toriel: 'warm', asgore: 'warm', undyne: 'shocked', zack: 'happy', blue: 'warm', alphys: 'shocked', frisk: 'happy' },
  },
  {
    speaker: 'Undyne',
    text: 'OLHA O TAMANHO DESSE CÉU!! É... É GIGANTE! Eu vou apostar corrida contra o vento!',
    expr: { undyne: 'happy', blue: 'smirk', zack: 'happy' },
  },
  {
    speaker: 'Blue',
    text: '...é. bem mais bonito que o teto cinza de snowdin. valeu por trazer a gente até aqui, frisk.',
    expr: { blue: 'warm', undyne: 'blush', toriel: 'warm' },
  },
  {
    speaker: 'Zack',
    text: 'E eu finalmente vou poder ver um carro de verdade! Não vai ser só papelão pintado!',
    expr: { zack: 'proud', blue: 'happy', asgore: 'happy' },
  },
  {
    speaker: 'Alphys',
    text: 'O sinal daqui pega cem mil vezes melhor! Quer dizer... a vista também é incrível! S-sério!',
    expr: { alphys: 'happy', toriel: 'happy' },
  },
  {
    speaker: 'Asgore',
    text: 'Há muito a aprender com os humanos... e desta vez, faremos isso com paz no coração. Todos juntos.',
    expr: { asgore: 'warm', toriel: 'warm' },
  },
  {
    speaker: 'Toriel',
    text: 'Agora que todos estão livres, minha criança... o que você deseja fazer daqui em diante?',
    expr: { toriel: 'warm', frisk: 'happy' },
  },
];

export interface SunsetState {
  stage: 'walk_out' | 'dialogue' | 'choice' | 'done';
  lineIdx: number;
  lineTimer: number;
  stageTimer: number;
  totalTime: number;
  choiceIdx: number; // 0 = stay, 1 = leave
  sunY: number;
  actors: Record<ActorId, ActorState>;
  flagsRef: FlagsMap;
}

function makeActor(id: ActorId, x: number, y: number, targetX: number): ActorState {
  return {
    id,
    x,
    y,
    targetX,
    targetY: y,
    speed: 44,
    visible: true,
    facing: 'back',
    expr: 'warm',
    bob: 0,
    captured: false,
    captureLift: 0,
    shielding: false,
    opacity: 1,
    scale: 1,
  };
}

export function createSunsetState(flags: FlagsMap, callbacks?: V56Callbacks): SunsetState {
  callbacks?.playTrack('surface_sunset');
  playEpilogueSfx('breeze');
  const actors: Record<ActorId, ActorState> = {
    frisk: makeActor('frisk', 160, 186, 160),
    toriel: makeActor('toriel', 124, 182, 124),
    asgore: makeActor('asgore', 198, 180, 198),
    undyne: makeActor('undyne', 86, 192, 86),
    zack: makeActor('zack', 54, 196, 54),
    blue: makeActor('blue', 234, 192, 234),
    alphys: makeActor('alphys', 268, 196, 268),
    flowey: makeActor('flowey', -40, -40, -40),
    asriel: makeActor('asriel', -40, -40, -40),
  };
  actors.frisk.y = 192;
  actors.toriel.y = 186;
  actors.asgore.y = 186;
  // Walk slightly uphill to overlook!
  actors.frisk.targetY = 148;
  actors.toriel.targetY = 144;
  actors.asgore.targetY = 144;
  actors.undyne.targetY = 152;
  actors.zack.targetY = 156;
  actors.blue.targetY = 152;
  actors.alphys.targetY = 156;
  actors.flowey.visible = false;
  actors.asriel.visible = false;

  return {
    stage: 'walk_out',
    lineIdx: 0,
    lineTimer: 0,
    stageTimer: 0,
    totalTime: 0,
    choiceIdx: 0,
    sunY: 94,
    actors,
    flagsRef: flags,
  };
}

export function tickSunset(
  state: SunsetState,
  dtRaw: number,
  input: { upPressed: boolean; downPressed: boolean; leftPressed: boolean; rightPressed: boolean; confirmPressed: boolean; cancelPressed: boolean },
  callbacks?: V56Callbacks,
): { finished: boolean; choice: 'stay' | 'leave' } {
  const dt = Math.min(0.05, Math.max(0, dtRaw));
  state.totalTime += dt;
  state.stageTimer += dt;
  state.lineTimer += dt;
  state.sunY = Math.min(116, 92 + state.totalTime * 0.6);

  for (const a of Object.values(state.actors)) {
    if (!a.visible) continue;
    const dy = a.targetY - a.y;
    if (Math.abs(dy) > 1) {
      a.y += Math.sign(dy) * Math.min(Math.abs(dy), a.speed * dt * 0.72);
      a.bob = -Math.abs(Math.sin(state.totalTime * 8 + a.x)) * 1.8;
    } else {
      a.bob = 0;
    }
  }

  if (state.stage === 'walk_out') {
    if (state.stageTimer >= 2.1 || (input.confirmPressed && state.stageTimer > 0.3)) {
      state.stage = 'dialogue';
      state.stageTimer = 0;
      state.lineIdx = 0;
      state.lineTimer = 0;
    }
    return { finished: false, choice: state.choiceIdx === 0 ? 'stay' : 'leave' };
  }

  if (state.stage === 'dialogue') {
    if ((input.confirmPressed || input.cancelPressed) && state.lineTimer > 0.14) {
      playEpilogueSfx('confirm');
      state.lineIdx += 1;
      state.lineTimer = 0;
      if (state.lineIdx < SUNSET_LINES.length) {
        const l = SUNSET_LINES[state.lineIdx];
        if (l.expr) {
          for (const [k, v] of Object.entries(l.expr)) {
            const a = state.actors[k as ActorId];
            if (a && v) a.expr = v;
          }
        }
      } else {
        state.stage = 'choice';
        state.stageTimer = 0;
      }
    }
    return { finished: false, choice: state.choiceIdx === 0 ? 'stay' : 'leave' };
  }

  if (state.stage === 'choice') {
    if (input.upPressed || input.downPressed || input.leftPressed || input.rightPressed) {
      state.choiceIdx = state.choiceIdx === 0 ? 1 : 0;
      playEpilogueSfx('cursor');
    }
    if (input.confirmPressed && state.stageTimer > 0.2) {
      playEpilogueSfx('confirm');
      const choice: 'stay' | 'leave' = state.choiceIdx === 0 ? 'stay' : 'leave';
      state.flagsRef.torielStayChoice = choice;
      state.flagsRef.surfaceSunsetDone = true;
      state.stage = 'done';
      callbacks?.onSunsetChoice(choice, state.flagsRef);
      return { finished: true, choice };
    }
  }

  return { finished: false, choice: state.choiceIdx === 0 ? 'stay' : 'leave' };
}

export function renderSunset(ctx: CanvasRenderingContext2D, state: SunsetState): void {
  const t = state.totalTime;

  // Multi-tone living sunset sky
  const sky = ctx.createLinearGradient(0, 0, 0, 145);
  sky.addColorStop(0, '#2c225a');
  sky.addColorStop(0.38, '#913c75');
  sky.addColorStop(0.72, '#eb7350');
  sky.addColorStop(1, '#ffe28a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 320, 240);

  // Drifting golden clouds
  for (let i = 0; i < 6; i += 1) {
    const cx = ((i * 68 + t * (4 + i * 0.8)) % 390) - 40;
    const cy = 22 + (i % 3) * 18;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,214,165,0.48)' : 'rgba(255,160,130,0.36)';
    ctx.fillRect(cx, cy, 48 + (i % 2) * 16, 7);
    ctx.fillRect(cx + 8, cy - 4, 30, 5);
  }

  // Radiant sinking sun + warm halo
  const halo = ctx.createRadialGradient(160, state.sunY, 6, 160, state.sunY, 68);
  halo.addColorStop(0, 'rgba(255,248,195,0.92)');
  halo.addColorStop(0.35, 'rgba(255,190,95,0.45)');
  halo.addColorStop(1, 'rgba(255,130,80,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(160, state.sunY, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.arc(160, state.sunY, 20, 0, Math.PI * 2);
  ctx.fill();

  // Distant mountain ridges
  ctx.fillStyle = '#47284a';
  ctx.beginPath();
  ctx.moveTo(0, 140);
  ctx.lineTo(52, 102);
  ctx.lineTo(118, 128);
  ctx.lineTo(188, 96);
  ctx.lineTo(256, 124);
  ctx.lineTo(320, 106);
  ctx.lineTo(320, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();

  // Overlook cliff grass swaying in the wind!
  ctx.fillStyle = '#1f2b21';
  ctx.fillRect(0, 142, 320, 98);
  for (let gx = 4; gx < 320; gx += 8) {
    const sway = Math.sin(t * 2.8 + gx * 0.14) * 2.2;
    ctx.strokeStyle = gx % 16 === 0 ? '#5ea650' : '#3d7d3e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gx, 148);
    ctx.lineTo(gx + sway, 139);
    ctx.stroke();
    if (gx % 32 === 0) {
      ctx.fillStyle = '#ffe46b';
      ctx.fillRect(gx + sway - 1, 138, 3, 2);
    }
  }

  // Friends facing the glowing horizon!
  const ordered = Object.values(state.actors)
    .filter((a) => a.visible)
    .sort((a, b) => a.y - b.y);
  for (const a of ordered) {
    drawActor(ctx, a, t);
  }

  // Drifting golden light motes in the breeze
  for (let i = 0; i < 16; i += 1) {
    const mx = (i * 43 + t * 18) % 320;
    const my = 40 + ((i * 29 + Math.sin(t * 1.4 + i) * 14) % 120);
    ctx.fillStyle = 'rgba(255,244,180,0.65)';
    ctx.fillRect(mx, my, 2, 2);
  }

  // Dialogue or Choice UI
  if (state.stage === 'dialogue') {
    const l = SUNSET_LINES[Math.min(SUNSET_LINES.length - 1, state.lineIdx)];
    ctx.fillStyle = 'rgba(10,6,18,0.88)';
    ctx.fillRect(10, 174, 300, 58);
    ctx.strokeStyle = '#ffe49c';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 174, 300, 58);
    if (l.speaker) {
      ctx.fillStyle = '#ffe46b';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(l.speaker, 18, 187);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '8px monospace';
    const words = l.text.split(' ');
    let line = '';
    let cy = l.speaker ? 199 : 191;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 282 && line) {
        ctx.fillText(line, 18, cy);
        line = w;
        cy += 11;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 18, cy);
  } else if (state.stage === 'choice') {
    ctx.fillStyle = 'rgba(10,6,18,0.92)';
    ctx.fillRect(30, 174, 260, 58);
    ctx.strokeStyle = '#ffe44d';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 174, 260, 58);
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = state.choiceIdx === 0 ? '#ffe04d' : '#ffffff';
    ctx.fillText(`${state.choiceIdx === 0 ? '♥ ' : '  '}Ficar com Toriel`, 56, 196);
    ctx.fillStyle = state.choiceIdx === 1 ? '#ffe04d' : '#ffffff';
    ctx.fillText(`${state.choiceIdx === 1 ? '♥ ' : '  '}Seguir meu próprio caminho`, 56, 214);
  }
}
