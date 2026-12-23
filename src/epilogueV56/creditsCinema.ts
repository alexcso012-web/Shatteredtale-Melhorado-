/**
 * Shatteredtale V5.6 — Interactive Credits, Asriel God of Hyperdeath Jumpscare,
 * Playable Infinite-HP Credits Dodge, Remade Final Photograph & Animated Toriel Pie Scene!
 *
 * Stages:
 *   1. `vignettes`: Animated surface life scenes + full deduplicated cast + Sr.Kaito / Javis / Gemini!
 *   2. `asriel_jumpscare`: Sudden static cut → Asriel God of Hyperdeath staring straight at player →
 *      playful laugh reverting to child Asriel introducing the fun part!
 *   3. `credits_dodge`: PLAYABLE bullet-hell dodging real character names + Sr.Kaito, Javis, Gemini!
 *      HP IS TRUE INFINITE (`Infinity`) — touching a name triggers a funny harmless boop/sparkle,
 *      NEVER Game Over!
 *   4. `final_photo`: High-craft 320×240 pixel-art polaroid snapshot with shutter flash & carefully
 *      composed, expressive, non-overlapping cast (+ golden flowers & sunset peak!).
 *   5a. `toriel_pie` (ONLY if `torielStayChoice === 'stay'`): Fully animated nocturnal bedroom —
 *      sleeping Frisk, door creaks open, Toriel physically walks in with butterscotch-cinnamon pie,
 *      places pie on nightstand, tucks blanket, leans down for a tender goodnight kiss w/ heart,
 *      looks back lovingly, exits & closes door silently!
 *   5b. `leave_epilogue` (if `torielStayChoice === 'leave'`): Framed keepsake Final Photograph under twilight.
 */

import { drawActor, drawAsrielBoss, drawAsrielChild, drawSoulHeart } from '../asrielFinaleV55/sprites';
import { playEpilogueSfx } from './audio';
import { DEV_CREDITS, getCreditsNameList } from './castAndDialogues';
import type { CreditsDodgeBullet, FlagsMap, V56Callbacks } from './types';

export interface CreditsVignette {
  title: string;
  subtitle: string;
  bgColor: string;
  accent: string;
  actors: Array<'toriel' | 'asgore' | 'blue' | 'zack' | 'undyne' | 'alphys' | 'frisk'>;
}

export const CREDITS_VIGNETTES: CreditsVignette[] = [
  {
    title: 'Uma Nova Manhã',
    subtitle: 'Toriel leciona em uma pequena escola. Asgore cuida do jardim de flores douradas.',
    bgColor: '#263847',
    accent: '#ffe078',
    actors: ['toriel', 'asgore'],
  },
  {
    title: 'A Dupla da Estrada',
    subtitle: 'Zack finalmente dirige um carro vermelho. blue dorme no banco do carona.',
    bgColor: '#2f203d',
    accent: '#38b6ff',
    actors: ['zack', 'blue'],
  },
  {
    title: 'Praia do Amanhã',
    subtitle: 'Undyne desafia as ondas no braço de ferro. blue leva toalha e sorri de lado.',
    bgColor: '#18445c',
    accent: '#42d8ff',
    actors: ['undyne', 'blue'],
  },
  {
    title: 'Laboratório Solar',
    subtitle: 'Alphys constrói painéis solares com a ajuda orgulhosa de todos os amigos.',
    bgColor: '#26332b',
    accent: '#ffe85c',
    actors: ['alphys', 'frisk'],
  },
  {
    title: 'Palco Aberto',
    subtitle: 'Mettaton, Shyren e Napstablook brilham no maior show ao ar livre!',
    bgColor: '#3a1a3d',
    accent: '#ff66b2',
    actors: ['frisk'],
  },
  {
    title: 'Desenvolvimento — Shatteredtale',
    subtitle: 'Criado por Sr.Kaito · Javis · Gemini',
    bgColor: '#140c24',
    accent: '#ffe44d',
    actors: ['blue', 'zack', 'toriel', 'undyne'],
  },
];

export interface CreditsState {
  stage:
    | 'vignettes'
    | 'asriel_jumpscare'
    | 'credits_dodge'
    | 'final_photo'
    | 'toriel_pie'
    | 'leave_epilogue'
    | 'done';
  stageTimer: number;
  totalTime: number;
  vignetteIdx: number;
  castScrollY: number;
  allNames: string[];
  // Jumpscare sub-state
  jumpscarePrankReveal: boolean;
  // Credits bullet-hell dodge (TRUE INFINITE HP!)
  hp: number; // Always Infinity!
  hitsTaken: number;
  dodgeTimer: number;
  dodgeDuration: number;
  dodgeSpawnTimer: number;
  dodgeNameIdx: number;
  soulX: number;
  soulY: number;
  arena: { x: number; y: number; w: number; h: number };
  bullets: CreditsDodgeBullet[];
  devCreditsShown: boolean;
  // Final Photo flash
  photoFlash: number;
  stayChoice: 'stay' | 'leave';
  // Animated Toriel Pie & Goodnight Kiss sub-state
  pieDoorOpen: number; // 0..1
  pieTorielX: number;
  pieTorielY: number;
  piePlaced: boolean;
  pieKissTimer: number;
  pieHeartAlpha: number;
  piePhase: 'enter' | 'walk_in' | 'place_pie' | 'kiss' | 'pause' | 'walk_out' | 'close_door' | 'linger';
  flagsRef: FlagsMap;
}

export interface CreditsInput {
  axisX: number;
  axisY: number;
  confirmPressed: boolean;
  cancelPressed: boolean;
}

export function createCreditsState(flags: FlagsMap, callbacks?: V56Callbacks): CreditsState {
  const stayChoice: 'stay' | 'leave' = flags.torielStayChoice === 'leave' ? 'leave' : 'stay';
  callbacks?.playTrack('surface_sunset');
  playEpilogueSfx('credits_fanfare');

  return {
    stage: 'vignettes',
    stageTimer: 0,
    totalTime: 0,
    vignetteIdx: 0,
    castScrollY: 0,
    allNames: getCreditsNameList(),
    jumpscarePrankReveal: false,
    hp: Number.POSITIVE_INFINITY, // TRUE INFINITE HP — impossible to die!
    hitsTaken: 0,
    dodgeTimer: 0,
    dodgeDuration: 15,
    dodgeSpawnTimer: 0,
    dodgeNameIdx: 0,
    soulX: 160,
    soulY: 136,
    arena: { x: 42, y: 66, w: 236, h: 128 },
    bullets: [],
    devCreditsShown: false,
    photoFlash: 1,
    stayChoice,
    pieDoorOpen: 0,
    pieTorielX: 44,
    pieTorielY: 118,
    piePlaced: false,
    pieKissTimer: 0,
    pieHeartAlpha: 0,
    piePhase: 'enter',
    flagsRef: flags,
  };
}

function spawnCreditBullet(state: CreditsState): void {
  const idx = state.dodgeNameIdx++;
  const name =
    idx % 12 === 11
      ? DEV_CREDITS[Math.floor(idx / 12) % DEV_CREDITS.length]
      : state.allNames[idx % state.allNames.length];
  const isDev = (DEV_CREDITS as readonly string[]).includes(name);
  if (isDev) state.devCreditsShown = true;

  const pattern = idx % 3;
  const w = Math.max(24, name.length * 4.8);
  const a = state.arena;
  const palette = ['#ffffff', '#ffe46b', '#58f2ff', '#ff7ad9', '#a8ff78'];
  const color = isDev ? '#ffe44d' : palette[idx % palette.length];

  if (pattern === 0) {
    // From right sweeping left
    state.bullets.push({
      text: name,
      x: a.x + a.w + 8,
      y: a.y + 14 + ((idx * 23) % (a.h - 24)),
      vx: -62 - (isDev ? 8 : 0),
      vy: 0,
      w,
      color,
      age: 0,
      maxAge: 6,
      isDev,
      hitFlash: 0,
    });
  } else if (pattern === 1) {
    // From top falling gently downward
    state.bullets.push({
      text: name,
      x: a.x + 8 + ((idx * 37) % Math.max(20, a.w - w - 16)),
      y: a.y - 6,
      vx: 0,
      vy: 42,
      w,
      color,
      age: 0,
      maxAge: 5,
      isDev,
      hitFlash: 0,
    });
  } else {
    // From left sweeping right diagonally
    state.bullets.push({
      text: name,
      x: a.x - w - 6,
      y: a.y + 12 + ((idx * 29) % (a.h - 24)),
      vx: 58,
      vy: (idx % 2 === 0 ? 1 : -1) * 14,
      w,
      color,
      age: 0,
      maxAge: 6,
      isDev,
      hitFlash: 0,
    });
  }
}

export function tickCredits(
  state: CreditsState,
  dtRaw: number,
  input: CreditsInput,
  callbacks?: V56Callbacks,
): { finished: boolean } {
  const dt = Math.min(0.05, Math.max(0, dtRaw));
  state.totalTime += dt;
  state.stageTimer += dt;
  // Guarantee HP remains strictly infinite at ALL times during credits!
  state.hp = Number.POSITIVE_INFINITY;

  switch (state.stage) {
    case 'vignettes': {
      state.castScrollY += dt * 18;
      if (state.stageTimer >= 3.2 || (input.confirmPressed && state.stageTimer > 0.35)) {
        state.stageTimer = 0;
        state.vignetteIdx += 1;
        if (state.vignetteIdx >= CREDITS_VIGNETTES.length) {
          // Surprise! Asriel God of Hyperdeath jumpscare!
          state.stage = 'asriel_jumpscare';
          state.jumpscarePrankReveal = false;
          state.stageTimer = 0;
          playEpilogueSfx('jumpscare');
          callbacks?.playTrack('asriel_hopes');
        }
      }
      break;
    }

    case 'asriel_jumpscare': {
      if (!state.jumpscarePrankReveal && state.stageTimer >= 2.2) {
        state.jumpscarePrankReveal = true;
        playEpilogueSfx('laugh_soft');
      }
      if (
        (state.jumpscarePrankReveal && (input.confirmPressed || state.stageTimer >= 5.2))
      ) {
        state.stage = 'credits_dodge';
        state.stageTimer = 0;
        state.dodgeTimer = 0;
        state.dodgeSpawnTimer = 0;
        state.bullets = [];
        state.soulX = state.arena.x + state.arena.w / 2;
        state.soulY = state.arena.y + state.arena.h / 2;
        callbacks?.playTrack('asriel_phase2');
      }
      break;
    }

    case 'credits_dodge': {
      state.dodgeTimer += dt;
      state.dodgeSpawnTimer += dt;
      const a = state.arena;
      const sp = 92;
      state.soulX = Math.max(a.x + 6, Math.min(a.x + a.w - 6, state.soulX + input.axisX * sp * dt));
      state.soulY = Math.max(a.y + 6, Math.min(a.y + a.h - 6, state.soulY + input.axisY * sp * dt));

      if (state.dodgeSpawnTimer >= 0.36) {
        state.dodgeSpawnTimer = 0;
        spawnCreditBullet(state);
      }
      for (const b of state.bullets) {
        b.age += dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.hitFlash = Math.max(0, b.hitFlash - dt * 4);
        // Harmless playful boop — NEVER lowers HP, NEVER triggers Game Over!
        if (
          b.hitFlash <= 0 &&
          state.soulX >= b.x - 2 &&
          state.soulX <= b.x + b.w + 2 &&
          Math.abs(state.soulY - b.y) <= 7
        ) {
          b.hitFlash = 1;
          state.hitsTaken += 1;
          playEpilogueSfx('name_boop');
        }
      }
      state.bullets = state.bullets.filter((b) => b.age < b.maxAge);

      if (state.dodgeTimer >= state.dodgeDuration || (input.confirmPressed && state.dodgeTimer > 4.0)) {
        state.stage = 'final_photo';
        state.stageTimer = 0;
        state.photoFlash = 1;
        state.bullets = [];
        playEpilogueSfx('camera_shutter');
        callbacks?.playTrack('his_theme');
      }
      break;
    }

    case 'final_photo': {
      state.photoFlash = Math.max(0, state.photoFlash - dt * 1.4);
      if ((input.confirmPressed && state.stageTimer > 0.8) || state.stageTimer >= 6.0) {
        if (state.stayChoice === 'stay') {
          state.stage = 'toriel_pie';
          state.piePhase = 'enter';
          state.pieDoorOpen = 0;
          state.pieTorielX = 48;
          state.pieTorielY = 126;
          state.piePlaced = false;
          state.pieHeartAlpha = 0;
          state.stageTimer = 0;
          playEpilogueSfx('door_creak');
        } else {
          state.stage = 'leave_epilogue';
          state.stageTimer = 0;
          playEpilogueSfx('lullaby_note');
        }
      }
      break;
    }

    case 'toriel_pie': {
      switch (state.piePhase) {
        case 'enter':
          state.pieDoorOpen = Math.min(1, state.pieDoorOpen + dt * 1.3);
          if (state.pieDoorOpen >= 1) state.piePhase = 'walk_in';
          break;
        case 'walk_in':
          state.pieTorielX = Math.min(182, state.pieTorielX + dt * 42);
          if (state.pieTorielX >= 182) {
            state.piePhase = 'place_pie';
            state.stageTimer = 0;
          }
          break;
        case 'place_pie':
          if (state.stageTimer >= 0.7) {
            state.piePlaced = true;
            state.piePhase = 'kiss';
            state.pieKissTimer = 0;
            playEpilogueSfx('kiss');
          }
          break;
        case 'kiss':
          state.pieKissTimer += dt;
          state.pieHeartAlpha = Math.sin(Math.min(1, state.pieKissTimer / 1.4) * Math.PI);
          if (state.pieKissTimer >= 1.6) {
            state.piePhase = 'pause';
            state.stageTimer = 0;
          }
          break;
        case 'pause':
          if (state.stageTimer >= 1.1) state.piePhase = 'walk_out';
          break;
        case 'walk_out':
          state.pieTorielX = Math.max(48, state.pieTorielX - dt * 40);
          if (state.pieTorielX <= 48) {
            state.piePhase = 'close_door';
            playEpilogueSfx('door_creak');
          }
          break;
        case 'close_door':
          state.pieDoorOpen = Math.max(0, state.pieDoorOpen - dt * 1.2);
          if (state.pieDoorOpen <= 0) {
            state.piePhase = 'linger';
            state.stageTimer = 0;
            playEpilogueSfx('lullaby_note');
          }
          break;
        case 'linger':
          if ((input.confirmPressed && state.stageTimer > 0.6) || state.stageTimer >= 3.8) {
            state.stage = 'done';
            state.flagsRef.creditsCompleted = true;
            callbacks?.onCreditsDone(state.flagsRef);
            return { finished: true };
          }
          break;
      }
      break;
    }

    case 'leave_epilogue': {
      if ((input.confirmPressed && state.stageTimer > 0.8) || state.stageTimer >= 4.5) {
        state.stage = 'done';
        state.flagsRef.creditsCompleted = true;
        callbacks?.onCreditsDone(state.flagsRef);
        return { finished: true };
      }
      break;
    }

    case 'done':
      return { finished: true };
  }

  return { finished: false };
}

export function renderCredits(ctx: CanvasRenderingContext2D, state: CreditsState): void {
  const t = state.totalTime;

  if (state.stage === 'vignettes') {
    const v = CREDITS_VIGNETTES[Math.min(CREDITS_VIGNETTES.length - 1, state.vignetteIdx)];
    ctx.fillStyle = v.bgColor;
    ctx.fillRect(0, 0, 320, 240);

    // Subtle shimmering stars / horizon band
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 128, 320, 112);

    // Actors arranged cleanly in vignette
    v.actors.forEach((id, i) => {
      const x = 160 + (i - (v.actors.length - 1) / 2) * 38;
      drawActor(
        ctx,
        {
          id,
          x,
          y: 112,
          targetX: x,
          targetY: 112,
          speed: 0,
          visible: true,
          facing: 'front',
          expr: 'happy',
          bob: Math.sin(t * 3 + i) * 1.4,
          captured: false,
          captureLift: 0,
          shielding: false,
          opacity: 1,
          scale: 1.25,
        },
        t,
      );
    });

    // Vignette caption
    ctx.fillStyle = v.accent;
    ctx.font = 'bold 10px monospace';
    ctx.fillText(v.title, 20, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '8px monospace';
    ctx.fillText(v.subtitle.slice(0, 48), 20, 44);
    if (v.subtitle.length > 48) ctx.fillText(v.subtitle.slice(48), 20, 56);

    // Rolling real cast ticker along the bottom
    ctx.fillStyle = 'rgba(8,6,14,0.85)';
    ctx.fillRect(0, 174, 320, 66);
    ctx.strokeStyle = v.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 174);
    ctx.lineTo(320, 174);
    ctx.stroke();

    const startIdx = Math.floor(state.castScrollY / 14) % state.allNames.length;
    ctx.font = '7px monospace';
    for (let r = 0; r < 4; r += 1) {
      const nm = state.allNames[(startIdx + r) % state.allNames.length];
      const isDev = (DEV_CREDITS as readonly string[]).includes(nm);
      ctx.fillStyle = isDev ? '#ffe44d' : '#e4e0ff';
      ctx.fillText(isDev ? `★ ${nm} ★` : nm, 118, 190 + r * 12);
    }
    return;
  }

  if (state.stage === 'asriel_jumpscare') {
    // Dramatic flash / glitch background
    const shake = state.jumpscarePrankReveal ? 0 : Math.round((Math.random() - 0.5) * 8);
    ctx.save();
    ctx.translate(shake, shake * 0.5);
    ctx.fillStyle = state.jumpscarePrankReveal ? '#0b0616' : '#26082c';
    ctx.fillRect(-10, -10, 340, 260);
    if (!state.jumpscarePrankReveal) {
      // Static horizontal bars
      for (let y = 0; y < 240; y += 10) {
        if ((Math.floor(t * 30) + y) % 3 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.14)';
          ctx.fillRect(0, y, 320, 4);
        }
      }
      drawAsrielBoss(ctx, 160, 108, 2, 'fierce', t, false);
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('ACHARAM QUE ACABOU?!', 76, 208);
    } else {
      drawAsrielChild(ctx, 160, 112, 'happy', t, false, 1.55, 0.25);
      ctx.fillStyle = '#ffe46b';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('Asriel: "Hehe! Só tava brincando!"', 56, 192);
      ctx.fillStyle = '#ffffff';
      ctx.font = '8px monospace';
      ctx.fillText('Agora desvia dos nomes dos créditos!', 62, 210);
    }
    ctx.restore();
    return;
  }

  if (state.stage === 'credits_dodge') {
    ctx.fillStyle = '#07040f';
    ctx.fillRect(0, 0, 320, 240);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('AGRADECIMENTOS ESPECIAIS', 78, 26);
    ctx.fillStyle = '#c9bfff';
    ctx.font = '7px monospace';
    ctx.fillText('Desvie dos nomes — HP: ∞ (impossível perder!)', 62, 42);
    ctx.fillStyle = '#58f2ff';
    ctx.fillText(`Toques divertidos: ${state.hitsTaken}`, 112, 56);

    const a = state.arena;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(a.x, a.y, a.w, a.h);

    for (const b of state.bullets) {
      ctx.fillStyle = b.hitFlash > 0 ? '#ff66bb' : b.color;
      ctx.font = b.isDev ? 'bold 8px monospace' : '7px monospace';
      ctx.fillText(b.text, b.x, b.y);
    }
    drawSoulHeart(ctx, state.soulX, state.soulY, '#ff2233', 5);

    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 7px monospace';
    ctx.fillText('Créditos: Sr.Kaito · Javis · Gemini', 78, 216);
    const left = Math.max(0, Math.ceil(state.dodgeDuration - state.dodgeTimer));
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${left}s`, 292, 216);
    return;
  }

  if (state.stage === 'final_photo' || state.stage === 'leave_epilogue') {
    renderFinalPhoto(ctx, state);
    if (state.photoFlash > 0.01) {
      ctx.fillStyle = `rgba(255,255,255,${state.photoFlash.toFixed(3)})`;
      ctx.fillRect(0, 0, 320, 240);
    }
    return;
  }

  if (state.stage === 'toriel_pie') {
    renderTorielPieScene(ctx, state);
  }
}

export function renderFinalPhoto(ctx: CanvasRenderingContext2D, state: CreditsState): void {
  const t = state.totalTime;
  ctx.fillStyle = '#0e0918';
  ctx.fillRect(0, 0, 320, 240);

  // Polaroid / Golden Framed Snapshot
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(24, 16, 272, 198);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 16, 272, 198);

  // Sunset mountain photo backdrop inside frame
  const sky = ctx.createLinearGradient(0, 26, 0, 152);
  sky.addColorStop(0, '#36245e');
  sky.addColorStop(0.5, '#c7617d');
  sky.addColorStop(1, '#ffe496');
  ctx.fillStyle = sky;
  ctx.fillRect(34, 26, 252, 148);
  ctx.fillStyle = '#fff6c4';
  ctx.beginPath();
  ctx.arc(160, 72, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#305434';
  ctx.fillRect(34, 134, 252, 40);

  // Carefully spaced, non-overlapping group portrait!
  const poseCast: Array<{ id: 'zack' | 'undyne' | 'toriel' | 'frisk' | 'asgore' | 'blue' | 'alphys'; x: number; y: number; expr: 'happy' | 'warm' | 'proud' | 'smirk' | 'blush'; scale: number }> = [
    { id: 'zack', x: 64, y: 148, expr: 'proud', scale: 1.15 },
    { id: 'undyne', x: 98, y: 148, expr: 'blush', scale: 1.18 },
    { id: 'toriel', x: 132, y: 144, expr: 'warm', scale: 1.22 },
    { id: 'frisk', x: 160, y: 156, expr: 'happy', scale: 1.15 },
    { id: 'asgore', x: 192, y: 142, expr: 'warm', scale: 1.25 },
    { id: 'blue', x: 226, y: 148, expr: 'smirk', scale: 1.18 },
    { id: 'alphys', x: 256, y: 152, expr: 'happy', scale: 1.12 },
  ];
  for (const p of poseCast) {
    drawActor(
      ctx,
      {
        id: p.id,
        x: p.x,
        y: p.y,
        targetX: p.x,
        targetY: p.y,
        speed: 0,
        visible: true,
        facing: 'front',
        expr: p.expr,
        bob: 0,
        captured: false,
        captureLift: 0,
        shielding: false,
        opacity: 1,
        scale: p.scale,
      },
      t,
    );
  }

  // Golden flowers along photo foreground edge
  for (let i = 0; i < 12; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#ffe04d' : '#ffba33';
    ctx.fillRect(42 + i * 21, 166 + (i % 2) * 2, 4, 3);
  }

  // Caption on Polaroid bottom margin
  ctx.fillStyle = '#2d1e3b';
  ctx.font = 'bold 8px monospace';
  ctx.fillText(
    state.stayChoice === 'stay'
      ? 'Shatteredtale — Lar, Amigos e um Novo Amanhã'
      : 'Shatteredtale — Sempre no Nosso Coração',
    42,
    194,
  );
  ctx.fillStyle = '#6c537d';
  ctx.font = '7px monospace';
  ctx.fillText('Sr.Kaito · Javis · Gemini', 102, 206);
  ctx.fillStyle = '#ffe46b';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('FIM — Obrigado por jogar!', 94, 230);
}

export function renderTorielPieScene(ctx: CanvasRenderingContext2D, state: CreditsState): void {
  const t = state.totalTime;
  // Quiet cozy nocturnal bedroom
  ctx.fillStyle = '#181022';
  ctx.fillRect(0, 0, 320, 240);
  // Warm moonlit wallpaper
  ctx.fillStyle = '#2a1c38';
  ctx.fillRect(16, 20, 288, 126);
  // Soft floor planks
  ctx.fillStyle = '#3b242c';
  ctx.fillRect(16, 146, 288, 72);

  // Window with calm moonlight
  ctx.fillStyle = '#162042';
  ctx.fillRect(236, 36, 48, 52);
  ctx.strokeStyle = '#756085';
  ctx.lineWidth = 2;
  ctx.strokeRect(236, 36, 48, 52);
  ctx.fillStyle = '#fff5c8';
  ctx.beginPath();
  ctx.arc(266, 54, 9, 0, Math.PI * 2);
  ctx.fill();

  // Door on the left opening gently!
  ctx.fillStyle = '#09060c';
  ctx.fillRect(36, 68, 36, 78);
  const doorW = Math.round(36 * (1 - state.pieDoorOpen * 0.78));
  ctx.fillStyle = '#663c2b';
  ctx.fillRect(36, 68, doorW, 78);
  ctx.strokeStyle = '#3b2218';
  ctx.strokeRect(36, 68, 36, 78);

  // Cozy bed with sleeping Frisk
  ctx.fillStyle = '#6c324a';
  ctx.fillRect(184, 124, 68, 34);
  ctx.fillStyle = '#f5eff8';
  ctx.fillRect(188, 118, 22, 12);
  // Sleeping Frisk head & tucked blanket
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(194, 120, 12, 10);
  ctx.fillStyle = '#4a2b18';
  ctx.fillRect(193, 118, 14, 5);
  ctx.fillStyle = '#24140d';
  ctx.fillRect(197, 125, 3, 1); // closed eyes
  ctx.fillRect(202, 125, 3, 1);
  ctx.fillStyle = '#a0446e';
  ctx.fillRect(206, 126, 42, 22);

  // Nightstand beside bed
  ctx.fillStyle = '#5c382a';
  ctx.fillRect(156, 132, 22, 24);

  // Butterscotch-Cinnamon Pie slice placed on nightstand!
  if (state.piePlaced) {
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(159, 128, 16, 4);
    ctx.fillStyle = '#d98a36';
    ctx.fillRect(161, 124, 12, 4);
    ctx.fillStyle = '#fff0b8';
    ctx.fillRect(164, 122, 6, 2);
    // Warm tiny steam curls
    const sy = (t * 10) % 8;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(166, 118 - sy, 1, 3);
  }

  // Toriel physically enters, leans gently for the goodnight kiss, and walks back out!
  if (state.piePhase !== 'linger') {
    const lean = state.piePhase === 'kiss' ? 5 : 0;
    drawActor(
      ctx,
      {
        id: 'toriel',
        x: state.pieTorielX + lean,
        y: state.pieTorielY,
        targetX: state.pieTorielX,
        targetY: state.pieTorielY,
        speed: 0,
        visible: true,
        facing: state.piePhase === 'walk_out' ? 'left' : 'right',
        expr: 'warm',
        bob: Math.sin(t * 3) * 0.5,
        captured: false,
        captureLift: 0,
        shielding: false,
        opacity: state.pieDoorOpen > 0.1 ? 1 : 0,
        scale: 1.15,
      },
      t,
    );
    // Tiny pie held while walking in before placing
    if (!state.piePlaced && (state.piePhase === 'enter' || state.piePhase === 'walk_in')) {
      ctx.fillStyle = '#d98a36';
      ctx.fillRect(state.pieTorielX + 8, state.pieTorielY - 2, 9, 4);
    }
  }

  // Tender floating heart during goodnight kiss!
  if (state.pieHeartAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = state.pieHeartAlpha;
    drawSoulHeart(ctx, 200, 108 - state.pieKissTimer * 6, '#ff6699', 5);
    ctx.restore();
  }

  // Quiet caption at linger
  if (state.piePhase === 'linger') {
    ctx.fillStyle = 'rgba(255,244,210,0.92)';
    ctx.font = '8px monospace';
    ctx.fillText('Boa noite, minha criança.', 92, 228);
  }
}
