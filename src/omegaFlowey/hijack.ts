/**
 * Omega Flowey's Persistent Game-Hijack Sequence & Corrupted Game Over System.
 *
 * Strictly isolated inside `localStorage["shatteredtale_omega_hijack_v1"]` —
 * NEVER modifies, deletes, or corrupts real player save slots or external data.
 *
 * Flow:
 * 1. `crash_shutdown`      — abrupt simulated game close when Flowey hijacks the game
 * 2. `corrupted_intro`     — Shatteredtale's intro replays with progressive Flowey glitches
 * 3. `flowey_world_menu`   — hijacked SAVE menu ("ARQUIVO 02 — MEU MUNDO / LV 9999 / 9999:99")
 * 4. `void_walk`           — free walk in dark infinite void -> interact with SAVE Point -> destroyed!
 * 5. `monologue`           — cruel death-aware monologue -> immediately slams into continuous battle!
 *
 * On death in Omega Flowey:
 * - `corrupted_gameover`   — glitched death screen + suffocating wall of HAHAHAHA...
 * - `dead_crash_shutdown`  — abrupt simulated close
 * - On reopen/reload: jumps STRAIGHT back to `monologue` (with incremented `deathCount`!)
 *
 * On victory over Omega Flowey:
 * - `clearHijackState()` removes the lock cleanly, restoring 100% normal game progression.
 */
import type { OmegaSfxEvent } from './types';

export const HIJACK_STORAGE_KEY = 'shatteredtale_omega_hijack_v1';

/** Mandatory suffocating laugh wall text used verbatim in corrupted Game Over. */
export const MANDATORY_LAUGH_TEXT =
  'HAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAHAAHAHA';

export type HijackPersistStage =
  | 'idle'
  | 'hijack_pending_reboot'
  | 'corrupted_intro'
  | 'flowey_world_menu'
  | 'void_walk'
  | 'monologue'
  | 'in_battle'
  | 'dead_reboot';

export type HijackRenderPhase =
  | 'crash_shutdown'
  | 'corrupted_intro'
  | 'flowey_world_menu'
  | 'void_walk'
  | 'save_shatter'
  | 'monologue'
  | 'corrupted_gameover'
  | 'dead_crash_shutdown'
  | 'ready_for_battle';

export interface HijackPersistedData {
  active: boolean;
  stage: HijackPersistStage;
  deathCount: number;
  updatedAt: number;
}

export interface HijackInput {
  axisX: number;
  axisY: number;
  confirmPressed: boolean;
  cancelPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
}

export interface HijackRuntimeState {
  phase: HijackRenderPhase;
  timer: number;
  totalTime: number;
  deathCount: number;
  sfx: OmegaSfxEvent[];
  // Corrupted intro progress
  introStep: number;
  // Hijacked save menu
  menuChoice: number; // 0 = PROSSEGUIR, 1 = VOLTAR (glitches!)
  refuseShake: number;
  refuseText: string;
  // Void walk protagonist
  playerX: number;
  playerY: number;
  facing: 'up' | 'down' | 'left' | 'right';
  walkPhase: number;
  saveX: number;
  saveY: number;
  saveNear: boolean;
  // Save shatter FX
  shards: Array<{ x: number; y: number; vx: number; vy: number; w: number; h: number; color: string }>;
  // Monologue lines
  lines: string[];
  lineIndex: number;
  lineCharCount: number;
  // Corrupted Game Over
  laughReveal: number;
  startBattleNow: boolean;
}

/** Death-count-aware evolving Flowey monologues (8 distinct variations + scaling loop). */
export function getMonologueLinesForDeathCount(deathCount: number): string[] {
  if (deathCount <= 0) {
    return [
      'HAHAHA! Idiota.',
      'Você realmente achou que podia simplesmente clicar em "CARREGAR"?',
      'Eu apaguei seu caminho de volta. Seu SAVE agora é MEU.',
      'Sem turnos bonitinhos. Sem menus seguros. Sem fuga.',
      'Neste mundo... é matar ou morrer. E hoje, EU decido!',
    ];
  }
  if (deathCount === 1) {
    return [
      'OLHA QUEM VOLTOU!',
      'Primeira morte e já está de volta aqui? Que patético.',
      'Tentei fechar o jogo na sua cara... mas você insiste em voltar pro mesmo lugar.',
      'Sem problema. Posso te destruir de novo. E de novo.',
    ];
  }
  if (deathCount === 2) {
    return [
      'De novo?! Duas vezes seguidas!',
      'Eu estou adorando ver seu progresso sumir toda vez.',
      'Você percebeu que nem o menu principal responde mais a você?',
      'Vamos repetir. Quero ouvir o estalo dessa alma mais uma vez!',
    ];
  }
  if (deathCount === 3) {
    return [
      'Três quedas... você não cansa?',
      'As seis almas ficam aqui embaixo assistindo cada erro seu.',
      'Nenhuma delas pode salvar você se você nem aguentar sobreviver!',
      'Corre, foge, pula... tudo já está nas minhas mãos.',
    ];
  }
  if (deathCount === 4) {
    return [
      'Quatro! Eu deveria dar um troféu de persistência idiota.',
      'Seu SAVE antigo? Virou adubo no meu jardim.',
      'Pode atualizar a página quantas vezes quiser. Eu continuo aqui.',
      'Pronto para mais um show?',
    ];
  }
  if (deathCount === 5) {
    return [
      'Uau... CINCO mortes. Você realmente não entende a piada.',
      'Não existe saída secreta. Não existe atalho.',
      'A única coisa que espera por você depois dessa tela sou EU.',
      'HAHAHAHA! Vamos brincar outra vez!',
    ];
  }
  if (deathCount === 6) {
    return [
      '...Espera. Você ainda tá tentando?',
      'Que olhar vazio. Como se você soubesse que vai cair de novo.',
      'Ótimo. Eu gosto quando a diversão dura bastante.',
      'Seis mortes. E ainda falta o melhor da minha coleção.',
    ];
  }
  const extra = deathCount - 6;
  return [
    `Tentativa #${deathCount + 1}... eu até perdi a graça de contar.`,
    extra % 2 === 0
      ? 'Preso. Sozinho. Sem botão de voltar. Sem misericórdia.'
      : 'Você continua batendo no vidro achando que alguém vai abrir.',
    'As almas tremem toda vez que você reaparece... ou será que sou eu quem sorri mais?',
    'Morre logo de novo. Eu adoro a risada no final.',
  ];
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    return null;
  }
  return null;
}

export function loadHijackPersist(): HijackPersistedData {
  const ls = getStorage();
  if (!ls) return { active: false, stage: 'idle', deathCount: 0, updatedAt: 0 };
  try {
    const raw = ls.getItem(HIJACK_STORAGE_KEY);
    if (!raw) return { active: false, stage: 'idle', deathCount: 0, updatedAt: 0 };
    const parsed = JSON.parse(raw) as Partial<HijackPersistedData>;
    return {
      active: Boolean(parsed.active),
      stage: (parsed.stage as HijackPersistStage) ?? 'idle',
      deathCount: Math.max(0, Math.floor(Number(parsed.deathCount) || 0)),
      updatedAt: Number(parsed.updatedAt) || 0,
    };
  } catch {
    return { active: false, stage: 'idle', deathCount: 0, updatedAt: 0 };
  }
}

export function saveHijackPersist(data: HijackPersistedData): void {
  const ls = getStorage();
  if (!ls) return;
  try {
    ls.setItem(
      HIJACK_STORAGE_KEY,
      JSON.stringify({
        active: data.active,
        stage: data.stage,
        deathCount: Math.max(0, Math.floor(data.deathCount)),
        updatedAt: Date.now(),
      }),
    );
  } catch {
    // ignore storage quota errors
  }
}

export function hasActiveHijack(): boolean {
  return loadHijackPersist().active;
}

export function clearHijackState(): void {
  const ls = getStorage();
  if (!ls) return;
  try {
    ls.removeItem(HIJACK_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function baseRuntime(phase: HijackRenderPhase, deathCount: number): HijackRuntimeState {
  return {
    phase,
    timer: 0,
    totalTime: 0,
    deathCount,
    sfx: [],
    introStep: 0,
    menuChoice: 0,
    refuseShake: 0,
    refuseText: '',
    playerX: 160,
    playerY: 186,
    facing: 'up',
    walkPhase: 0,
    saveX: 160,
    saveY: 96,
    saveNear: false,
    shards: [],
    lines: getMonologueLinesForDeathCount(deathCount),
    lineIndex: 0,
    lineCharCount: 0,
    laughReveal: 0,
    startBattleNow: false,
  };
}

/** Called when narrative triggers `start_omega_flowey_battle` for the first time. */
export function beginHijack(): HijackRuntimeState {
  const prev = loadHijackPersist();
  const deathCount = prev.deathCount || 0;
  saveHijackPersist({
    active: true,
    stage: 'hijack_pending_reboot',
    deathCount,
    updatedAt: Date.now(),
  });
  const rt = baseRuntime('crash_shutdown', deathCount);
  rt.sfx.push('fake_crash');
  return rt;
}

/** Called on page load / reopening / attempted title escape while `active === true`. */
export function resumeHijackOnBoot(): HijackRuntimeState | null {
  const p = loadHijackPersist();
  if (!p.active) return null;

  if (p.stage === 'dead_reboot' || p.stage === 'monologue' || p.stage === 'in_battle') {
    // After death (or refresh mid-battle), jump STRAIGHT to Flowey's death-aware monologue!
    saveHijackPersist({ ...p, stage: 'monologue', updatedAt: Date.now() });
    const rt = baseRuntime('monologue', p.deathCount);
    rt.sfx.push('laugh');
    return rt;
  }
  if (p.stage === 'hijack_pending_reboot' || p.stage === 'corrupted_intro') {
    saveHijackPersist({ ...p, stage: 'corrupted_intro', updatedAt: Date.now() });
    return baseRuntime('corrupted_intro', p.deathCount);
  }
  if (p.stage === 'flowey_world_menu') {
    return baseRuntime('flowey_world_menu', p.deathCount);
  }
  if (p.stage === 'void_walk') {
    return baseRuntime('void_walk', p.deathCount);
  }
  return baseRuntime('monologue', p.deathCount);
}

/** Called when player dies against Omega Flowey — increments persistent deathCount immediately! */
export function triggerCorruptedGameOver(): HijackRuntimeState {
  const p = loadHijackPersist();
  const nextDeaths = p.deathCount + 1;
  saveHijackPersist({
    active: true,
    stage: 'dead_reboot',
    deathCount: nextDeaths,
    updatedAt: Date.now(),
  });
  const rt = baseRuntime('corrupted_gameover', nextDeaths);
  rt.sfx.push('fake_crash', 'laugh');
  return rt;
}

/** Mark battle actively entered so reload jumps back to Flowey's monologue (never escaping!). */
export function markInBattle(): void {
  const p = loadHijackPersist();
  saveHijackPersist({
    active: true,
    stage: 'in_battle',
    deathCount: p.deathCount,
    updatedAt: Date.now(),
  });
}

function spawnSaveShards(rt: HijackRuntimeState): void {
  rt.shards = [];
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + Math.random() * 0.2;
    const spd = 45 + Math.random() * 95;
    rt.shards.push({
      x: 160 + (Math.random() - 0.5) * 120,
      y: 120 + (Math.random() - 0.5) * 44,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 20,
      w: 6 + (i % 6),
      h: 4 + (i % 4),
      color: i % 3 === 0 ? '#ffe44d' : i % 3 === 1 ? '#ffffff' : '#ff2a3c',
    });
  }
}

export function tickHijack(rt: HijackRuntimeState, rawDt: number, input: HijackInput): OmegaSfxEvent[] {
  const dt = Math.min(0.05, Math.max(0, rawDt));
  const out = [...rt.sfx];
  rt.sfx = [];
  rt.timer += dt;
  rt.totalTime += dt;
  rt.refuseShake = Math.max(0, rt.refuseShake - dt * 3);

  for (const s of rt.shards) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 120 * dt;
  }

  switch (rt.phase) {
    case 'crash_shutdown': {
      // Simulated abrupt close — reopens automatically or on confirm/click into Corrupted Intro!
      if (rt.timer >= 2.8 || (rt.timer >= 0.9 && input.confirmPressed)) {
        rt.phase = 'corrupted_intro';
        rt.timer = 0;
        rt.introStep = 0;
        saveHijackPersist({ active: true, stage: 'corrupted_intro', deathCount: rt.deathCount, updatedAt: Date.now() });
        out.push('save_glitch');
      }
      break;
    }

    case 'corrupted_intro': {
      const nextStep = Math.floor(rt.timer / 1.45);
      if (nextStep !== rt.introStep) {
        rt.introStep = nextStep;
        out.push(nextStep >= 2 ? 'save_glitch' : 'confirm');
      }
      if (rt.timer >= 7.2 || (rt.timer >= 1.2 && input.confirmPressed && rt.introStep >= 3)) {
        rt.phase = 'flowey_world_menu';
        rt.timer = 0;
        rt.menuChoice = 0;
        saveHijackPersist({ active: true, stage: 'flowey_world_menu', deathCount: rt.deathCount, updatedAt: Date.now() });
        out.push('laugh');
      }
      break;
    }

    case 'flowey_world_menu': {
      if (input.leftPressed || input.rightPressed || input.upPressed || input.downPressed) {
        rt.menuChoice = rt.menuChoice === 0 ? 1 : 0;
        out.push('menu_move');
      }
      if (input.confirmPressed) {
        if (rt.menuChoice === 0) {
          rt.phase = 'void_walk';
          rt.timer = 0;
          rt.playerX = 160;
          rt.playerY = 192;
          saveHijackPersist({ active: true, stage: 'void_walk', deathCount: rt.deathCount, updatedAt: Date.now() });
          out.push('save_glitch');
        } else {
          // Attempting to go back / load original SAVE fails menacingly!
          rt.refuseShake = 1;
          rt.refuseText = 'ARQUIVO ORIGINAL NÃO ENCONTRADO. SÓ EXISTE O MEU.';
          out.push('laugh');
        }
      }
      break;
    }

    case 'void_walk': {
      const spd = 76;
      const moved = Math.abs(input.axisX) > 0.1 || Math.abs(input.axisY) > 0.1;
      rt.playerX = Math.max(24, Math.min(296, rt.playerX + input.axisX * spd * dt));
      rt.playerY = Math.max(36, Math.min(218, rt.playerY + input.axisY * spd * dt));
      if (moved) {
        rt.walkPhase += dt * 9;
        if (Math.abs(input.axisX) > Math.abs(input.axisY)) rt.facing = input.axisX > 0 ? 'right' : 'left';
        else rt.facing = input.axisY > 0 ? 'down' : 'up';
      }
      rt.saveNear = Math.hypot(rt.playerX - rt.saveX, rt.playerY - rt.saveY) <= 28;
      if (rt.saveNear && input.confirmPressed) {
        rt.phase = 'save_shatter';
        rt.timer = 0;
        spawnSaveShards(rt);
        out.push('fake_crash', 'laugh');
      }
      break;
    }

    case 'save_shatter': {
      if (rt.timer >= 2.2) {
        rt.phase = 'monologue';
        rt.timer = 0;
        rt.lineIndex = 0;
        rt.lineCharCount = 0;
        saveHijackPersist({ active: true, stage: 'monologue', deathCount: rt.deathCount, updatedAt: Date.now() });
        out.push('laugh');
      }
      break;
    }

    case 'monologue': {
      const curLine = rt.lines[rt.lineIndex] ?? '';
      rt.lineCharCount = Math.min(curLine.length, rt.lineCharCount + dt * 44);
      if (input.confirmPressed) {
        if (rt.lineCharCount < curLine.length - 1) {
          rt.lineCharCount = curLine.length;
        } else if (rt.lineIndex < rt.lines.length - 1) {
          rt.lineIndex++;
          rt.lineCharCount = 0;
          out.push(rt.lineIndex === rt.lines.length - 1 ? 'laugh' : 'menu_move');
        } else {
          markInBattle();
          rt.phase = 'ready_for_battle';
          rt.startBattleNow = true;
          out.push('fake_crash');
        }
      }
      break;
    }

    case 'corrupted_gameover': {
      rt.laughReveal = Math.min(1, Math.max(0, (rt.timer - 1.55) / 2.2));
      if (rt.timer >= 1.55 && rt.timer < 1.65) out.push('laugh');
      if (rt.timer >= 4.2 || (rt.timer >= 3.2 && input.confirmPressed)) {
        rt.phase = 'dead_crash_shutdown';
        rt.timer = 0;
        out.push('fake_crash');
      }
      break;
    }

    case 'dead_crash_shutdown': {
      // Simulated abrupt game close after death laugh wall — reopens STRAIGHT to Flowey's monologue!
      if (rt.timer >= 2.6 || (rt.timer >= 0.9 && input.confirmPressed)) {
        const next = resumeHijackOnBoot();
        if (next) {
          rt.phase = next.phase;
          rt.timer = 0;
          rt.lines = next.lines;
          rt.lineIndex = 0;
          rt.lineCharCount = 0;
          rt.deathCount = next.deathCount;
          out.push('laugh');
        }
      }
      break;
    }

    case 'ready_for_battle':
      break;
  }

  return out;
}

function drawFloweyFaceLarge(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, angry = true): void {
  const jx = Math.round(Math.sin(t * 48) * 1.5);
  ctx.fillStyle = '#0c0b10';
  ctx.fillRect(cx - 42, cy - 28, 84, 52);
  ctx.strokeStyle = angry ? '#ff2a3c' : '#ffe44d';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 42, cy - 28, 84, 52);

  // Eyes
  ctx.fillStyle = Math.sin(t * 24) > 0 ? '#ff2a3c' : '#ffe44d';
  ctx.fillRect(cx - 28 + jx, cy - 16, 16, 12);
  ctx.fillRect(cx + 12 - jx, cy - 16, 16, 12);
  ctx.fillStyle = '#080408';
  ctx.fillRect(cx - 22 + jx, cy - 11, 5, 5);
  ctx.fillRect(cx + 18 - jx, cy - 11, 5, 5);

  // Wide jagged grin
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 32, cy + 4, 64, 14);
  ctx.fillStyle = '#8b0d1f';
  for (let x = cx - 28; x < cx + 28; x += 8) {
    ctx.fillRect(x, cy + 4, 2, 14);
  }
}

export function renderHijack(ctx: CanvasRenderingContext2D, rt: HijackRuntimeState, t: number): void {
  const W = 320;
  const H = 240;
  ctx.save();

  if (rt.phase === 'crash_shutdown' || rt.phase === 'dead_crash_shutdown') {
    // Abrupt simulated game close / dead CRT shutdown
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    const collapse = Math.min(1, rt.timer / 0.25);
    if (collapse < 1) {
      ctx.fillStyle = '#ffffff';
      const ch = Math.max(2, Math.round((1 - collapse) * H));
      ctx.fillRect(0, Math.round(H / 2 - ch / 2), W, ch);
    } else if (rt.timer > 0.85) {
      ctx.fillStyle = '#241418';
      ctx.fillRect(36, 86, 248, 66);
      ctx.strokeStyle = '#ff2a3c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 86, 248, 66);
      ctx.fillStyle = '#ff5566';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SHATTERTALE.EXE — ENCERRADO', 160, 108);
      ctx.fillStyle = '#d4d4ee';
      ctx.font = 'bold 7px monospace';
      ctx.fillText(
        rt.phase === 'dead_crash_shutdown' ? 'A execução foi interrompida por ???' : 'Erro fatal: Controle do SAVE perdido.',
        160,
        125,
      );
      if (Math.sin(t * 7) > -0.2) {
        ctx.fillStyle = '#ffe44d';
        ctx.fillText('[REABRINDO... / PRESSIONE Z OU CLIQUE]', 160, 142);
      }
      ctx.textAlign = 'left';
    }
    ctx.restore();
    return;
  }

  if (rt.phase === 'corrupted_intro') {
    const glitch = Math.min(1, rt.introStep * 0.24);
    ctx.fillStyle = glitch > 0.5 && Math.sin(t * 22) > 0.6 ? '#1c050c' : '#08040c';
    ctx.fillRect(0, 0, W, H);

    // Corrupted sepia-like storybook frame
    ctx.strokeStyle = glitch > 0.45 ? '#ff2a3c' : '#d6baff';
    ctx.lineWidth = 2;
    const jx = glitch > 0.4 ? Math.round((Math.random() - 0.5) * 6 * glitch) : 0;
    ctx.strokeRect(48 + jx, 26, 224, 96);

    ctx.fillStyle = glitch > 0.5 ? '#ff2a3c' : '#ffe44d';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    const title =
      rt.introStep < 2
        ? 'SHATTERTALE'
        : rt.introStep === 2
          ? 'SH@TT3R_TALE'
          : rt.introStep === 3
            ? 'FLOWEYTALE'
            : 'MEU MUNDO';
    ctx.fillText(title, 160 + jx, 78);

    const captions = [
      'Há muito tempo, duas raças governavam...',
      'Um dia, uma guerra começou entre elas.',
      'Mas ninguém... NINGUÉM se lembra...',
      '...porque EU apaguei o resto.',
      'HAHAHAHA! Olá de novo, idiota.',
    ];
    ctx.fillStyle = rt.introStep >= 3 ? '#ff5566' : '#f4efff';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(captions[Math.min(captions.length - 1, rt.introStep)], 160, 162);

    // Flashing static bars getting worse each step
    for (let i = 0; i < 2 + rt.introStep * 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,42,60,0.28)' : 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, Math.round(Math.random() * H), W, 2 + (i % 3));
    }
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }

  if (rt.phase === 'flowey_world_menu') {
    const shakeX = rt.refuseShake > 0 ? Math.round((Math.random() - 0.5) * 10) : 0;
    ctx.translate(shakeX, 0);
    ctx.fillStyle = '#070208';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ff2a3c';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 30, 272, 168);

    ctx.fillStyle = '#ff2a3c';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ARQUIVO 02 — MEU MUNDO', 160, 62);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('FLOWEY     LV 9999     9999:99', 160, 88);
    ctx.fillStyle = '#d4a8ff';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('LOCAL: O MEU JARDIM', 160, 108);
    ctx.fillStyle = '#6c6878';
    ctx.font = 'bold 7px monospace';
    ctx.fillText('[SAVE ORIGINAL: SOBRESCRITO]', 160, 128);

    // Buttons
    const btns = [
      { label: 'PROSSEGUIR', x: 64, color: '#ffe44d' },
      { label: 'VOLTAR', x: 184, color: '#6e5868' },
    ];
    ctx.textAlign = 'left';
    btns.forEach((b, i) => {
      const sel = rt.menuChoice === i;
      ctx.fillStyle = sel ? b.color + '33' : '#140c16';
      ctx.fillRect(b.x, 148, 88, 28);
      ctx.strokeStyle = sel ? '#ff2a3c' : b.color;
      ctx.lineWidth = sel ? 2 : 1;
      ctx.strokeRect(b.x, 148, 88, 28);
      ctx.fillStyle = sel ? '#ffffff' : b.color;
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + 44, 165);
    });
    if (rt.refuseText) {
      ctx.fillStyle = '#ff5566';
      ctx.font = 'bold 7px monospace';
      ctx.fillText(rt.refuseText, 160, 218);
    }
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }

  if (rt.phase === 'void_walk') {
    ctx.fillStyle = '#030205';
    ctx.fillRect(0, 0, W, H);
    // Faint drifting dust giving depth in infinite darkness
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect((i * 47 + Math.round(t * 6)) % W, (i * 29) % H, 2, 2);
    }
    // Glowing golden SAVE Point star ahead
    const pulse = 1 + 0.18 * Math.sin(t * 8);
    ctx.fillStyle = 'rgba(255,228,77,0.22)';
    ctx.beginPath();
    ctx.arc(rt.saveX, rt.saveY, 13 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(rt.saveX - 6, rt.saveY - 2, 12, 4);
    ctx.fillRect(rt.saveX - 2, rt.saveY - 6, 4, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rt.saveX - 2, rt.saveY - 2, 4, 4);

    // Protagonist silhouette walking freely
    const px = Math.round(rt.playerX);
    const py = Math.round(rt.playerY);
    const bob = Math.round(Math.sin(rt.walkPhase) * 1.5);
    ctx.fillStyle = '#3b2016';
    ctx.fillRect(px - 6, py - 14 + bob, 12, 7);
    ctx.fillStyle = '#f5cfa0';
    ctx.fillRect(px - 5, py - 9 + bob, 10, 6);
    ctx.fillStyle = '#2d4b9a';
    ctx.fillRect(px - 5, py - 3 + bob, 10, 8);
    ctx.fillStyle = '#c94ca6';
    ctx.fillRect(px - 5, py + bob, 10, 2);
    ctx.fillStyle = '#3c2419';
    ctx.fillRect(px - 5, py + 5, 4, 4);
    ctx.fillRect(px + 1, py + 5, 4, 4);

    ctx.fillStyle = rt.saveNear ? '#ffe44d' : '#9c96ad';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(rt.saveNear ? '[Z / ENTER / CLIQUE] SALVAR' : 'CAMINHE COM AS SETAS ATÉ O SAVE...', 160, 224);
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }

  if (rt.phase === 'save_shatter') {
    const sh = Math.round((Math.random() - 0.5) * 10);
    ctx.translate(sh, sh);
    ctx.fillStyle = '#070208';
    ctx.fillRect(-10, -10, W + 20, H + 20);
    // Cracked dialog box shattering!
    if (rt.timer < 0.75) {
      ctx.fillStyle = '#0a0814';
      ctx.fillRect(46, 94, 228, 56);
      ctx.strokeStyle = '#ff2a3c';
      ctx.lineWidth = 2;
      ctx.strokeRect(46, 94, 228, 56);
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ARQUIVO — ERRO CRÍTICO', 160, 126);
      ctx.textAlign = 'left';
    }
    for (const s of rt.shards) {
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.w, s.h);
    }
    if (rt.timer > 0.55) {
      drawFloweyFaceLarge(ctx, 160, 108, t, true);
    }
    ctx.restore();
    return;
  }

  if (rt.phase === 'monologue') {
    ctx.fillStyle = '#09030b';
    ctx.fillRect(0, 0, W, H);
    drawFloweyFaceLarge(ctx, 160, 74, t, true);

    ctx.fillStyle = '#0c0714';
    ctx.fillRect(20, 134, 280, 78);
    ctx.strokeStyle = '#ff2a3c';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 134, 280, 78);

    const full = rt.lines[rt.lineIndex] ?? '';
    const vis = full.slice(0, Math.floor(rt.lineCharCount));
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(vis.slice(0, 42), 32, 160);
    if (vis.length > 42) ctx.fillText(vis.slice(42, 84), 32, 174);
    if (vis.length > 84) ctx.fillText(vis.slice(84, 126), 32, 188);

    ctx.fillStyle = '#ff5566';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(rt.deathCount > 0 ? `MORTES: ${rt.deathCount}` : 'ARQUIVO 02', 292, 128);
    if (rt.lineCharCount >= full.length) {
      ctx.fillStyle = '#ffffff';
      ctx.fillText('[Z / ENTER / CLIQUE]', 292, 204);
    }
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }

  if (rt.phase === 'corrupted_gameover') {
    ctx.fillStyle = '#040004';
    ctx.fillRect(0, 0, W, H);
    const jx = Math.round((Math.random() - 0.5) * 8);
    if (rt.laughReveal <= 0.02) {
      ctx.fillStyle = '#ff2a3c';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FIM DE JOGO', 160 + jx, 86);
      ctx.fillStyle = '#ffaa38';
      ctx.font = 'bold 8px monospace';
      ctx.fillText('Isso é tudo um pesadelo...', 160, 122);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('E VOCÊ NUNCA VAI ACORDAR.', 160, 140);
      ctx.textAlign = 'left';
    } else {
      // Suffocating growing wall containing the exact mandatory HAHAHA... sequence!
      const count = Math.max(12, Math.floor(MANDATORY_LAUGH_TEXT.length * rt.laughReveal));
      const slice = MANDATORY_LAUGH_TEXT.slice(0, count);
      ctx.fillStyle = Math.sin(t * 32) > 0 ? '#ff2a3c' : '#ffe44d';
      ctx.font = 'bold 10px monospace';
      const cols = 42;
      let row = 0;
      for (let i = 0; i < slice.length; i += cols) {
        const line = slice.slice(i, i + cols);
        const y = 18 + row * 12;
        if (y > H - 4) break;
        const off = Math.round(Math.sin(t * 26 + row) * 6);
        ctx.fillText(line, 4 + off, y);
        row++;
      }
      // Repeat bottom half suffocatingly if reveal fills high
      if (rt.laughReveal > 0.55) {
        ctx.fillStyle = '#ff2a3c';
        while (18 + row * 12 < H - 2) {
          ctx.fillText(MANDATORY_LAUGH_TEXT.slice(0, cols), Math.round(Math.sin(t * 30 + row) * 8), 18 + row * 12);
          row++;
        }
      }
    }
    ctx.restore();
    return;
  }

  ctx.restore();
}
