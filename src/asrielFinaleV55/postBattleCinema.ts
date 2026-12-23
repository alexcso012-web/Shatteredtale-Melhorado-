/**
 * Shatteredtale V5.5 — Directed Post-Battle Cinema Engine (320×240 Pixel Art).
 *
 * Includes:
 *   1. Gradual de-transformation into crying child Asriel.
 *   2. Unhurried emotional farewell (Frisk ≠ Chara, felt monsters' love, regrets, fear of Flowey).
 *   3. Animated 7-soul Barrier shatter (souls orbit, cracks spread, blinding explosion to sunrise sky).
 *   4. Interactive Comfort Choice ("Confortar Asriel" vs "Não se aproximar").
 *   5. Full animated Frisk–Asriel hug with golden petals & gentle nod goodbye as Flowey.
 *   6. Canonical handoff straight into `reunion_awakening` → `surface_sunset` → `credits_true_pacifist`.
 */

import { playV55Sfx } from './audio';
import { drawActor, drawAsrielChild, drawFloweySprite, drawSoulHeart } from './sprites';
import type { ActorState, FlagsMap, V55Callbacks } from './types';

export interface PostBattleInput {
  leftPressed: boolean;
  rightPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
  confirmPressed: boolean;
  cancelPressed: boolean;
}

export type PostStage =
  | 'detransform'
  | 'farewell'
  | 'barrier_shatter'
  | 'choice'
  | 'hug_anim'
  | 'no_hug'
  | 'flowey_goodbye'
  | 'done';

export interface PostBattleState {
  stage: PostStage;
  lineIdx: number;
  lineTimer: number;
  stageTimer: number;
  totalTime: number;
  choiceIdx: number; // 0 = Confortar Asriel, 1 = Não se aproximar
  comforted: boolean;
  asrielScale: number;
  asrielY: number;
  friskX: number;
  friskY: number;
  hugArmRaise: number;
  barrierCracks: number; // 0..1
  barrierBrokenFlash: number; // 0..1
  sunriseAlpha: number; // 0..1
  soulsAngle: number;
  petals: { x: number; y: number; vy: number; sway: number }[];
  flagsRef: FlagsMap;
}

const FAREWELL_LINES: { speaker?: string; text: string; expr?: ActorState['expr'] }[] = [
  { speaker: 'Asriel', text: '...eu não posso mais continuar lutando assim...', expr: 'crying' },
  { speaker: 'Asriel', text: 'Eu sinto... o coração de cada monstro dentro de mim.', expr: 'crying' },
  { speaker: 'Asriel', text: 'Todos eles amam você tanto, Frisk... e eu só queria não estar sozinho.', expr: 'crying' },
  { speaker: 'Asriel', text: 'Me desculpa... por tudo o que eu fiz. Por todo o medo.', expr: 'sad' },
  { speaker: 'Asriel', text: 'Chara se foi há muito tempo... e você não é Chara. Você é Frisk.', expr: 'warm' },
  { speaker: 'Asriel', text: 'Agora preciso devolver as almas que eu tirei... e quebrar a Barreira.', expr: 'determined' },
];

const NO_HUG_LINES = [
  'Você mantém distância com respeito. Asriel enxuga as lágrimas em silêncio.',
  'Asriel: "...tudo bem. Eu entendo. Obrigado por me salvar mesmo assim."',
];

const FLOWEY_GOODBYE_LINES = [
  'Pouco a pouco, o calor das almas se dispersa e a silhueta pequena se transforma em uma flor dourada.',
  'Flowey: "...cuide de todo mundo lá fora por mim, tá?"',
];

export function createPostBattleState(flags: FlagsMap, callbacks?: V55Callbacks): PostBattleState {
  callbacks?.playTrack('his_theme');
  const petals = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 19 + 12) % 320,
    y: (i * 23) % 240,
    vy: 14 + (i % 5) * 4,
    sway: i * 0.9,
  }));
  return {
    stage: 'detransform',
    lineIdx: 0,
    lineTimer: 0,
    stageTimer: 0,
    totalTime: 0,
    choiceIdx: 0,
    comforted: false,
    asrielScale: 1.85,
    asrielY: 112,
    friskX: 118,
    friskY: 132,
    hugArmRaise: 0,
    barrierCracks: 0,
    barrierBrokenFlash: 0,
    sunriseAlpha: 0,
    soulsAngle: 0,
    petals,
    flagsRef: flags,
  };
}

export function tickPostBattle(
  state: PostBattleState,
  dtRaw: number,
  input: PostBattleInput,
  callbacks?: V55Callbacks,
): { finished: boolean; comforted: boolean } {
  const dt = Math.min(0.05, Math.max(0, dtRaw));
  state.totalTime += dt;
  state.stageTimer += dt;
  state.lineTimer += dt;
  state.soulsAngle += dt * 2.5;

  for (const p of state.petals) {
    p.y = (p.y + p.vy * dt) % 240;
    p.x += Math.sin(state.totalTime * 1.5 + p.sway) * 8 * dt;
  }

  switch (state.stage) {
    case 'detransform':
      state.asrielScale = Math.max(1.2, state.asrielScale - dt * 0.35);
      if (state.stageTimer >= 2.0) {
        state.stage = 'farewell';
        state.stageTimer = 0;
        state.lineIdx = 0;
        state.lineTimer = 0;
      }
      break;

    case 'farewell':
      if ((input.confirmPressed || input.cancelPressed) && state.lineTimer > 0.14) {
        playV55Sfx('confirm');
        state.lineIdx += 1;
        state.lineTimer = 0;
        if (state.lineIdx >= FAREWELL_LINES.length) {
          state.stage = 'barrier_shatter';
          state.stageTimer = 0;
          state.barrierCracks = 0;
          playV55Sfx('shatter_barrier');
        }
      }
      break;

    case 'barrier_shatter':
      state.barrierCracks = Math.min(1, state.stageTimer / 1.9);
      if (state.stageTimer >= 1.9 && state.stageTimer < 2.6) {
        state.barrierBrokenFlash = Math.min(1, (state.stageTimer - 1.9) * 2.2);
        state.sunriseAlpha = 1;
      } else if (state.stageTimer >= 2.6) {
        state.barrierBrokenFlash = Math.max(0, state.barrierBrokenFlash - dt * 1.6);
      }
      if (state.stageTimer >= 3.8) {
        state.flagsRef.barrierBroken = true;
        state.flagsRef.asrielSaved = true;
        state.stage = 'choice';
        state.stageTimer = 0;
        state.choiceIdx = 0;
      }
      break;

    case 'choice':
      if (input.upPressed || input.downPressed || input.leftPressed || input.rightPressed) {
        state.choiceIdx = state.choiceIdx === 0 ? 1 : 0;
        playV55Sfx('cursor');
      }
      if (input.confirmPressed && state.stageTimer > 0.2) {
        playV55Sfx('confirm');
        if (state.choiceIdx === 0) {
          state.comforted = true;
          state.stage = 'hug_anim';
          state.stageTimer = 0;
          state.friskX = 112;
          playV55Sfx('hug');
        } else {
          state.comforted = false;
          state.stage = 'no_hug';
          state.lineIdx = 0;
          state.lineTimer = 0;
        }
      }
      break;

    case 'hug_anim':
      // Frisk gently walks up to crying child Asriel and embraces him!
      if (state.friskX < 152) {
        state.friskX = Math.min(152, state.friskX + dt * 36);
      } else {
        state.hugArmRaise = Math.min(1, state.hugArmRaise + dt * 1.4);
      }
      if ((input.confirmPressed && state.stageTimer > 1.8) || state.stageTimer >= 4.2) {
        state.stage = 'flowey_goodbye';
        state.lineIdx = 0;
        state.lineTimer = 0;
      }
      break;

    case 'no_hug':
      if ((input.confirmPressed || input.cancelPressed) && state.lineTimer > 0.14) {
        state.lineIdx += 1;
        state.lineTimer = 0;
        if (state.lineIdx >= NO_HUG_LINES.length) {
          state.stage = 'flowey_goodbye';
          state.lineIdx = 0;
          state.lineTimer = 0;
        }
      }
      break;

    case 'flowey_goodbye':
      if ((input.confirmPressed || input.cancelPressed) && state.lineTimer > 0.14) {
        state.lineIdx += 1;
        state.lineTimer = 0;
        if (state.lineIdx >= FLOWEY_GOODBYE_LINES.length) {
          state.stage = 'done';
          state.flagsRef.asrielSaved = true;
          state.flagsRef.barrierBroken = true;
          state.flagsRef.asrielComforted = state.comforted;
          callbacks?.onFinishToAwakening(state.comforted, state.flagsRef);
          return { finished: true, comforted: state.comforted };
        }
      }
      break;

    case 'done':
      return { finished: true, comforted: state.comforted };
  }

  return { finished: false, comforted: state.comforted };
}

export function renderPostBattle(ctx: CanvasRenderingContext2D, state: PostBattleState): void {
  const t = state.totalTime;

  // Dawn sunrise sky replaces void once Barrier shatters!
  if (state.sunriseAlpha > 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, '#3a2b66');
    sky.addColorStop(0.55, '#c96f85');
    sky.addColorStop(1, '#ffe0a3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 320, 240);
  } else {
    ctx.fillStyle = '#07040e';
    ctx.fillRect(0, 0, 320, 240);
  }

  // Drifting golden petals during farewell & hug
  for (const p of state.petals) {
    ctx.fillStyle = state.sunriseAlpha > 0 ? 'rgba(255,244,180,0.85)' : 'rgba(255,220,120,0.45)';
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
  }

  // Animated 7-soul Barrier shatter!
  if (state.stage === 'barrier_shatter') {
    const soulColors = ['#ff2233', '#38f0ff', '#ff9632', '#3878ff', '#a855f7', '#55ee68', '#ffe44d'];
    for (let i = 0; i < 7; i += 1) {
      const a = state.soulsAngle + (i / 7) * Math.PI * 2;
      drawSoulHeart(ctx, 160 + Math.cos(a) * 62, 102 + Math.sin(a) * 32, soulColors[i], 6);
    }
    if (state.barrierCracks > 0 && state.sunriseAlpha === 0) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(160, 102);
        ctx.lineTo(160 + Math.cos(a) * 140 * state.barrierCracks, 102 + Math.sin(a) * 110 * state.barrierCracks);
        ctx.stroke();
      }
    }
  }

  // Characters
  if (state.stage === 'flowey_goodbye') {
    drawFloweySprite(ctx, 160, 128, 'neutral', t, 1.25);
  } else {
    const expr =
      state.stage === 'hug_anim'
        ? 'warm'
        : state.stage === 'farewell'
          ? FAREWELL_LINES[Math.min(FAREWELL_LINES.length - 1, state.lineIdx)].expr || 'crying'
          : 'crying';
    drawAsrielChild(
      ctx,
      160,
      state.asrielY,
      expr,
      t,
      false,
      state.asrielScale,
      state.hugArmRaise,
    );
    if (state.stage === 'hug_anim' || state.stage === 'choice' || state.stage === 'no_hug') {
      drawActor(
        ctx,
        {
          id: 'frisk',
          x: state.friskX,
          y: state.friskY,
          targetX: state.friskX,
          targetY: state.friskY,
          speed: 0,
          visible: true,
          facing: 'right',
          expr: state.stage === 'hug_anim' ? 'warm' : 'neutral',
          bob: 0,
          captured: false,
          captureLift: 0,
          shielding: false,
          opacity: 1,
          scale: 1.2,
        },
        t,
      );
    }
  }

  // Dialogue / Choice UI
  if (state.stage === 'farewell') {
    const line = FAREWELL_LINES[Math.min(FAREWELL_LINES.length - 1, state.lineIdx)];
    drawBox(ctx, line.speaker, line.text);
  } else if (state.stage === 'choice') {
    ctx.fillStyle = 'rgba(8,5,14,0.92)';
    ctx.fillRect(36, 174, 248, 56);
    ctx.strokeStyle = '#ffe04d';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 174, 248, 56);
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = state.choiceIdx === 0 ? '#ffe04d' : '#ffffff';
    ctx.fillText(`${state.choiceIdx === 0 ? '♥ ' : '  '}Confortar Asriel`, 68, 196);
    ctx.fillStyle = state.choiceIdx === 1 ? '#ffe04d' : '#ffffff';
    ctx.fillText(`${state.choiceIdx === 1 ? '♥ ' : '  '}Não se aproximar`, 68, 214);
  } else if (state.stage === 'hug_anim') {
    drawBox(ctx, undefined, '* Você abraça Asriel com força. Ele chora baixinho no seu ombro...');
  } else if (state.stage === 'no_hug') {
    drawBox(ctx, undefined, NO_HUG_LINES[Math.min(NO_HUG_LINES.length - 1, state.lineIdx)]);
  } else if (state.stage === 'flowey_goodbye') {
    drawBox(ctx, undefined, FLOWEY_GOODBYE_LINES[Math.min(FLOWEY_GOODBYE_LINES.length - 1, state.lineIdx)]);
  }

  if (state.barrierBrokenFlash > 0.01) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(1, state.barrierBrokenFlash).toFixed(3)})`;
    ctx.fillRect(0, 0, 320, 240);
  }
}

function drawBox(ctx: CanvasRenderingContext2D, speaker: string | undefined, text: string): void {
  ctx.fillStyle = 'rgba(8,5,14,0.92)';
  ctx.fillRect(10, 174, 300, 58);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 174, 300, 58);
  if (speaker) {
    ctx.fillStyle = '#ffe46b';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(speaker, 18, 187);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '8px monospace';
  const words = text.split(' ');
  let line = '';
  let cy = speaker ? 199 : 191;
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
}
