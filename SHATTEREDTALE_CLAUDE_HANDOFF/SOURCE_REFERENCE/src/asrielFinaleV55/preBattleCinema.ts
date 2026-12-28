/**
 * Shatteredtale V5.5 — Directed 10-Act Pre-Battle Cinematic Engine (320×240 Pixel Art).
 *
 * Replaces static text slides in `toriel_intervention` with a living, animated, playable scene:
 *   Act 0: Frisk & Asgore stand face-to-face before the trembling Barrier.
 *   Act 1: Toriel walks in physically & throws an animated fireball pushing Asgore back.
 *   Act 2: Undyne, Zack, Blue Natsuki & Alphys run/walk in one by one with changing expressions,
 *          respecting Shatteredtale canon (Blue lowercase, Blue×Undyne, Blue×Toriel first meeting).
 *   Act 3: Flowey sprouts physically, fakes worry/annoyance, then turns wicked — revealing the trap.
 *   Act 4: Living black vines sprout from the marble floor, grow, grab, lift & immobilize all 6 friends.
 *   Act 5: PLAYABLE Flowey torture dodge! Moving SOUL dodges tightening petals down to strictly 1 HP
 *          (cannot kill the player before their friends intervene).
 *   Act 6: Friends ignite individual magic shields (fire, trident, spears, stars, cyan dome, green tech
 *          barrier) — shattering the vines' attack & shouting "Nós acreditamos em você, Frisk!".
 *   Act 7: Spared secondary monsters (strictly filtered by real route flags!) appear along the edges.
 *   Act 8: Flowey enraged laugh → absorbs 6 human souls + monster glow → blinding whiteout flash.
 *   Act 9: Dark cosmic void → Asriel child seen FROM BEHIND slowly recovering his body (moving arms,
 *          observing hands, ears) → turns around gently → "sou eu... seu melhor amigo" → flash to battle!
 */

import { playV55Sfx } from './audio';
import {
  drawActor,
  drawAsrielChild,
  drawFloweySprite,
  drawSoulHeart,
  drawSparedMonster,
} from './sprites';
import type {
  ActorId,
  ActorState,
  BattleBullet,
  CinemaLine,
  Expression,
  FlagsMap,
  V55Callbacks,
} from './types';

export interface PreBattleInput {
  axisX: number;
  axisY: number;
  confirmPressed: boolean;
  cancelPressed: boolean;
}

export interface SparedEntry {
  kind: 'monster_kid' | 'muffet' | 'mettaton' | 'froggit' | 'mylady' | 'black_cat';
  x: number;
  y: number;
  label: string;
}

export interface VineTentacle {
  targetId: ActorId;
  rootX: number;
  rootY: number;
  progress: number; // 0..1 growing toward target
  seed: number;
}

export interface FireballProj {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  hit: boolean;
  burstTimer: number;
}

export interface PreBattleState {
  act: number; // 0..9
  lineIdx: number;
  lineTimer: number;
  actTimer: number;
  totalTime: number;
  actors: Record<ActorId, ActorState>;
  fireball: FireballProj;
  vines: VineTentacle[];
  vinesAlpha: number;
  sparedMonsters: SparedEntry[];
  sparedReveal: number; // 0..1
  tortureBox: { x: number; y: number; w: number; h: number };
  soulX: number;
  soulY: number;
  soulHp: number;
  soulMaxHp: number;
  soulInvuln: number;
  tortureTimer: number;
  tortureWave: number;
  tortureHits: number;
  bullets: BattleBullet[];
  shieldGlow: number; // 0..1
  soulOrbsAngle: number;
  soulOrbsRadius: number;
  soulOrbsVisible: boolean;
  absorbProgress: number; // 0..1
  whiteout: number; // 0..1
  shake: number;
  asrielVoidArmRaise: number;
  asrielTurnProgress: number; // 0 = back, 1 = front
  asrielFromBack: boolean;
  done: boolean;
  flagsRef: FlagsMap;
}

const HUMAN_SOUL_COLORS = ['#38f0ff', '#ff9632', '#3878ff', '#a855f7', '#55ee68', '#ffe44d'];

export function computeSparedMonsters(flags: FlagsMap): SparedEntry[] {
  const list: SparedEntry[] = [];
  // Froggit & Snowdrake are spared whenever player didn't kill any monsters
  const kills = Number(flags.killsCount ?? 0);
  if (kills === 0) {
    list.push({ kind: 'froggit', x: 24, y: 122, label: 'Froggit' });
  }
  if (flags.tpV53_monsterKidDone || (kills === 0 && flags.monsterKidOutcome !== 'killed')) {
    list.push({ kind: 'monster_kid', x: 46, y: 130, label: 'Monster Kid' });
  }
  if (flags.muffetOutcome && flags.muffetOutcome !== 'killed') {
    list.push({ kind: 'muffet', x: 274, y: 128, label: 'Muffet' });
  } else if (!flags.muffetOutcome && kills === 0) {
    list.push({ kind: 'muffet', x: 274, y: 128, label: 'Muffet' });
  }
  if (flags.mettatonOutcome && flags.mettatonOutcome !== 'killed') {
    list.push({ kind: 'mettaton', x: 296, y: 120, label: 'Mettaton' });
  } else if (!flags.mettatonOutcome && kills === 0) {
    list.push({ kind: 'mettaton', x: 296, y: 120, label: 'Mettaton' });
  }
  if (flags.tpV53_myLadyCatDone) {
    list.push({ kind: 'mylady', x: 20, y: 148, label: 'My Lady' });
    list.push({ kind: 'black_cat', x: 300, y: 148, label: 'Gata Preta' });
  }
  return list;
}

const ACT_LINES: Record<number, CinemaLine[]> = {
  0: [
    {
      text: '* A luz branca da Barreira treme sob o silêncio do castelo.',
      focus: 'barrier',
      expr: { asgore: 'sad', frisk: 'determined' },
    },
    {
      speaker: 'Asgore',
      text: 'Humano... você não deveria ter que carregar esse peso.',
      expr: { asgore: 'sad', frisk: 'neutral' },
    },
  ],
  1: [
    {
      text: '* Antes que o tridente se erga, uma chama quente atravessa o salão!',
      sfx: 'fireball',
      onEnter: 'launch_fireball',
      expr: { toriel: 'angry', asgore: 'shocked' },
    },
    {
      speaker: 'Toriel',
      text: 'Que criatura patética! Atacando uma criança inocente outra vez!',
      expr: { toriel: 'fierce', asgore: 'worried', frisk: 'shocked' },
    },
    {
      speaker: 'Asgore',
      text: 'T-Tori...? Você... voltou...?',
      expr: { asgore: 'shocked', toriel: 'angry' },
    },
    {
      speaker: 'Toriel',
      text: 'Não me chame assim. Não agora. Você não encosta mais em Frisk!',
      expr: { toriel: 'angry', asgore: 'sad', frisk: 'warm' },
    },
  ],
  2: [
    {
      speaker: 'Undyne',
      text: 'EI!! PAREM A LUTA! Ninguém machuca minha amiga humana hoje!',
      onEnter: 'friends_run_in',
      sfx: 'confirm',
      expr: { undyne: 'fierce', toriel: 'shocked', asgore: 'shocked' },
    },
    {
      speaker: 'Zack',
      text: 'UOU! É a rainha das Ruínas em pessoa?! Que entrada épica!',
      expr: { zack: 'happy', toriel: 'warm', undyne: 'smirk' },
    },
    {
      speaker: 'Blue',
      text: '...oi. então você é a famosa toriel. frisk fala bastante bem da sua torta.',
      onEnter: 'record_blue_toriel',
      expr: { blue: 'smirk', toriel: 'happy', undyne: 'blush' },
    },
    {
      speaker: 'Toriel',
      text: 'Oh! Que jovem educado! E você, Undyne... cuide bem desse seu sorriso corado.',
      expr: { toriel: 'warm', blue: 'blush', undyne: 'shocked' },
    },
    {
      speaker: 'Undyne',
      text: 'E-EU NÃO TÔ CORADA, MAJESTADE! (blue, para de rir!!)',
      expr: { undyne: 'blush', blue: 'happy', zack: 'happy' },
    },
    {
      speaker: 'Alphys',
      text: 'G-gente, desculpa o atraso! Eu reuni todo mundo pra... espera. A energia da sala...',
      expr: { alphys: 'worried', blue: 'determined', frisk: 'worried' },
    },
  ],
  3: [
    {
      speaker: 'Flowey',
      text: 'Aww, que reunião fofinha. De verdade, quase chorei.',
      onEnter: 'flowey_sprout',
      sfx: 'vine',
      expr: { flowey: 'worried', toriel: 'shocked', asgore: 'shocked', frisk: 'shocked' },
    },
    {
      speaker: 'Blue',
      text: 'opa. essa erva daninha de novo. todo mundo atrás de mim.',
      expr: { blue: 'determined', undyne: 'fierce', zack: 'angry' },
    },
    {
      speaker: 'Flowey',
      text: 'Eu só queria dizer... *OBRIGADO!*',
      sfx: 'laugh',
      expr: { flowey: 'wicked', alphys: 'shocked', zack: 'shocked' },
    },
    {
      speaker: 'Flowey',
      text: 'Enquanto você se divertia fazendo amigos, EU esperei todos virem até aqui!',
      expr: { flowey: 'laugh', toriel: 'worried', asgore: 'angry', blue: 'angry' },
    },
  ],
  4: [
    {
      text: '* Vinhas negras rasgam o chão de mármore e envolvem cada um deles!',
      onEnter: 'sprout_vines',
      sfx: 'vine',
      expr: {
        flowey: 'laugh',
        toriel: 'shocked',
        asgore: 'shocked',
        undyne: 'angry',
        zack: 'shocked',
        blue: 'angry',
        alphys: 'shocked',
      },
    },
    {
      speaker: 'Toriel',
      text: 'Urgh! Frisk, corra—!',
      expr: { toriel: 'worried', flowey: 'wicked' },
    },
    {
      speaker: 'Undyne',
      text: 'SOLTA O BLUE E TODO MUNDO, SUA FLOR COVARDE!!',
      expr: { undyne: 'angry', blue: 'worried', zack: 'angry' },
    },
    {
      speaker: 'Flowey',
      text: 'Calma, calma... É só uma questão de pegar as almas de TODOS vocês!',
      expr: { flowey: 'laugh', frisk: 'shocked' },
    },
    {
      speaker: 'Flowey',
      text: 'Primeiro, vamos brincar um pouquinho com você, Frisk.',
      expr: { flowey: 'wicked', frisk: 'worried' },
    },
  ],
  // Act 5 is interactive dodge down to strictly 1 HP!
  5: [
    {
      speaker: 'Flowey',
      text: 'Desvie se quiser. Não importa quantas vezes eu tente... você vai cair!',
      onEnter: 'start_torture',
      expr: { flowey: 'laugh', frisk: 'determined' },
    },
  ],
  6: [
    {
      text: '* Uma chama dourada bloqueia o golpe! Depois lanças, estrelas, um escudo ciano e uma barreira verde!',
      onEnter: 'friends_shield',
      sfx: 'shield',
      expr: {
        toriel: 'determined',
        asgore: 'determined',
        undyne: 'fierce',
        zack: 'determined',
        blue: 'determined',
        alphys: 'determined',
        flowey: 'shocked',
      },
    },
    {
      speaker: 'Toriel',
      text: 'Você não está sozinha, minha criança! Nós acreditamos em você!',
      expr: { toriel: 'warm', frisk: 'happy' },
    },
    {
      speaker: 'Blue',
      text: 'é sério, flor. mexeu com a pessoa errada.',
      expr: { blue: 'smirk', undyne: 'proud', zack: 'proud' },
    },
    {
      speaker: 'Alphys',
      text: 'V-você salvou todo mundo, Frisk! Agora a gente te protege!',
      expr: { alphys: 'happy', frisk: 'warm' },
    },
  ],
  7: [
    {
      text: '* Passos e vozes ressoam por todo o salão... os monstros que você poupou chegaram!',
      onEnter: 'reveal_spared',
      sfx: 'save_bell',
      expr: { flowey: 'shocked', frisk: 'happy', toriel: 'happy', asgore: 'warm' },
    },
    {
      speaker: 'Todos',
      text: 'Nós acreditamos em você, Frisk!!',
      expr: {
        toriel: 'happy',
        asgore: 'happy',
        undyne: 'proud',
        zack: 'happy',
        blue: 'warm',
        alphys: 'happy',
        flowey: 'angry',
      },
    },
  ],
  8: [
    {
      speaker: 'Flowey',
      text: 'IDIOTA! VOCÊ NÃO ENTENDE?! VOCÊ TROUXE A ALMA DE TODO MUNDO... PRA MIM!!',
      sfx: 'laugh',
      onEnter: 'flowey_absorb',
      expr: { flowey: 'laugh', toriel: 'shocked', undyne: 'shocked', blue: 'shocked', alphys: 'shocked' },
    },
    {
      speaker: 'Flowey',
      text: 'HAHAHA... HAHAHAHAHA!! FINALMENTE!!',
      sfx: 'absorb',
      expr: { flowey: 'laugh' },
    },
  ],
  9: [
    {
      text: '* ...',
      onEnter: 'asriel_void_enter',
      expr: { asriel: 'neutral' },
    },
    {
      text: '* No silêncio do cosmos, uma silhueta pequena recupera a forma aos poucos.',
      onEnter: 'asriel_arms_up',
      expr: { asriel: 'neutral' },
    },
    {
      speaker: '???',
      text: 'Ah... é tão estranho ter mãos de novo... e sentir as orelhas se movendo...',
      onEnter: 'asriel_turn',
      expr: { asriel: 'neutral' },
    },
    {
      speaker: 'Asriel',
      text: 'Oi, Frisk... sou eu. Seu melhor amigo.',
      sfx: 'music_box',
      expr: { asriel: 'warm' },
    },
    {
      speaker: 'Asriel',
      text: 'Eu não quero que esse sonho acabe nunca mais...',
      expr: { asriel: 'determined' },
    },
  ],
};

function makeActor(id: ActorId, x: number, y: number, facing: ActorState['facing'], visible = true): ActorState {
  return {
    id,
    x,
    y,
    targetX: x,
    targetY: y,
    speed: 110,
    visible,
    facing,
    expr: 'neutral',
    bob: 0,
    captured: false,
    captureLift: 0,
    shielding: false,
    opacity: visible ? 1 : 0,
    scale: 1,
  };
}

export function createPreBattleState(flags: FlagsMap, callbacks?: V55Callbacks): PreBattleState {
  const sparedMonsters = computeSparedMonsters(flags);
  const actors: Record<ActorId, ActorState> = {
    frisk: makeActor('frisk', 160, 148, 'back', true),
    asgore: makeActor('asgore', 160, 104, 'front', true),
    toriel: makeActor('toriel', -28, 104, 'right', false),
    undyne: makeActor('undyne', -36, 128, 'right', false),
    zack: makeActor('zack', -64, 140, 'right', false),
    blue: makeActor('blue', 356, 128, 'left', false),
    alphys: makeActor('alphys', 384, 142, 'left', false),
    flowey: makeActor('flowey', 160, 82, 'front', false),
    asriel: makeActor('asriel', 160, 114, 'back', false),
  };

  callbacks?.playTrack('new_home');

  return {
    act: 0,
    lineIdx: 0,
    lineTimer: 0,
    actTimer: 0,
    totalTime: 0,
    actors,
    fireball: { active: false, x: 48, y: 100, vx: 195, hit: false, burstTimer: 0 },
    vines: [],
    vinesAlpha: 0,
    sparedMonsters,
    sparedReveal: 0,
    tortureBox: { x: 108, y: 112, w: 104, h: 72 },
    soulX: 160,
    soulY: 148,
    soulHp: 20,
    soulMaxHp: 20,
    soulInvuln: 0,
    tortureTimer: 0,
    tortureWave: 0,
    tortureHits: 0,
    bullets: [],
    shieldGlow: 0,
    soulOrbsAngle: 0,
    soulOrbsRadius: 56,
    soulOrbsVisible: false,
    absorbProgress: 0,
    whiteout: 0,
    shake: 0,
    asrielVoidArmRaise: 0,
    asrielTurnProgress: 0,
    asrielFromBack: true,
    done: false,
    flagsRef: flags,
  };
}

function applyLineMeta(state: PreBattleState, line: CinemaLine, callbacks?: V55Callbacks): void {
  if (line.expr) {
    for (const [k, v] of Object.entries(line.expr)) {
      const a = state.actors[k as ActorId];
      if (a && v) a.expr = v;
    }
  }
  if (line.sfx) playV55Sfx(line.sfx);

  switch (line.onEnter) {
    case 'launch_fireball':
      state.actors.toriel.visible = true;
      state.actors.toriel.opacity = 1;
      state.actors.toriel.x = 18;
      state.actors.toriel.y = 108;
      state.actors.toriel.targetX = 106;
      state.actors.toriel.targetY = 108;
      state.actors.toriel.speed = 115;
      state.fireball = { active: true, x: 40, y: 100, vx: 215, hit: false, burstTimer: 0 };
      callbacks?.playTrack('toriel_theme');
      break;
    case 'friends_run_in': {
      const setup: [ActorId, number, number, number, number][] = [
        ['undyne', -20, 74, 128, 125],
        ['zack', -50, 98, 140, 140],
        ['blue', 340, 244, 128, 110],
        ['alphys', 376, 220, 142, 92],
      ];
      for (const [id, sx, tx, ty, sp] of setup) {
        const a = state.actors[id];
        a.visible = true;
        a.opacity = 1;
        a.x = sx;
        a.y = ty;
        a.targetX = tx;
        a.targetY = ty;
        a.speed = sp;
      }
      state.actors.toriel.targetX = 128;
      state.actors.asgore.targetX = 192;
      break;
    }
    case 'record_blue_toriel':
      state.flagsRef.blueTorielMet = true;
      callbacks?.recordBlueTorielFirstMeeting?.(state.flagsRef);
      break;
    case 'flowey_sprout':
      state.actors.flowey.visible = true;
      state.actors.flowey.opacity = 0;
      state.actors.flowey.scale = 0.2;
      state.actors.flowey.x = 160;
      state.actors.flowey.y = 84;
      callbacks?.playTrack('flowey');
      break;
    case 'sprout_vines':
      state.vines = (['toriel', 'asgore', 'undyne', 'zack', 'blue', 'alphys'] as ActorId[]).map(
        (id, i) => ({
          targetId: id,
          rootX: state.actors[id].x + (i % 2 === 0 ? -12 : 12),
          rootY: 224,
          progress: 0,
          seed: i * 1.37,
        }),
      );
      state.vinesAlpha = 1;
      state.shake = 5;
      callbacks?.playTrack('flowey_menace');
      break;
    case 'start_torture':
      state.tortureTimer = 0;
      state.tortureWave = 0;
      state.bullets = [];
      state.soulX = state.tortureBox.x + state.tortureBox.w / 2;
      state.soulY = state.tortureBox.y + state.tortureBox.h / 2;
      state.soulHp = 20;
      state.soulMaxHp = 20;
      break;
    case 'friends_shield':
      state.shieldGlow = 1;
      state.bullets = [];
      state.shake = 4;
      (['toriel', 'asgore', 'undyne', 'zack', 'blue', 'alphys'] as ActorId[]).forEach((id) => {
        state.actors[id].shielding = true;
        state.actors[id].captureLift = 0.2;
      });
      callbacks?.playTrack('toriel_theme');
      break;
    case 'reveal_spared':
      state.sparedReveal = 0.05;
      state.soulOrbsVisible = true;
      state.soulOrbsRadius = 68;
      break;
    case 'flowey_absorb':
      state.soulOrbsVisible = true;
      state.absorbProgress = 0.01;
      state.shake = 7;
      callbacks?.playTrack('flowey_menace');
      break;
    case 'asriel_void_enter':
      state.whiteout = 0.9;
      state.actors.asriel.visible = true;
      state.actors.asriel.opacity = 1;
      state.actors.asriel.x = 160;
      state.actors.asriel.y = 118;
      state.actors.asriel.facing = 'back';
      state.asrielFromBack = true;
      state.asrielVoidArmRaise = 0;
      state.asrielTurnProgress = 0;
      state.vines = [];
      state.soulOrbsVisible = false;
      callbacks?.playTrack('his_theme');
      break;
    case 'asriel_arms_up':
      state.asrielVoidArmRaise = 0.02;
      break;
    case 'asriel_turn':
      state.asrielFromBack = false;
      state.actors.asriel.facing = 'front';
      state.asrielTurnProgress = 1;
      break;
    default:
      break;
  }
}

function spawnTortureWave(state: PreBattleState): void {
  const b = state.tortureBox;
  const wave = state.tortureWave;
  state.tortureWave += 1;
  const count = 8 + Math.min(4, wave);
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + wave * 0.35;
    const dist = 56;
    const sx = b.x + b.w / 2 + Math.cos(a) * dist;
    const sy = b.y + b.h / 2 + Math.sin(a) * dist;
    const speed = 34 + wave * 5;
    state.bullets.push({
      x: sx,
      y: sy,
      vx: -Math.cos(a) * speed,
      vy: -Math.sin(a) * speed,
      radius: 4,
      color: '#ffe46b',
      kind: 'petal',
      age: 0,
      maxAge: 2.2,
      delay: i * 0.04,
      damage: 4 + (wave >= 2 ? 3 : 0),
    });
  }
  playV55Sfx('vine');
}

export function enterPreBattleAct(state: PreBattleState, act: number, callbacks?: V55Callbacks): void {
  state.act = act;
  state.lineIdx = 0;
  state.lineTimer = 0;
  state.actTimer = 0;
  const lines = ACT_LINES[act] || [];
  if (lines[0]) applyLineMeta(state, lines[0], callbacks);
}

export function tickPreBattle(
  state: PreBattleState,
  dtRaw: number,
  input: PreBattleInput,
  callbacks?: V55Callbacks,
): { finished: boolean } {
  const dt = Math.min(0.05, Math.max(0, dtRaw));
  state.totalTime += dt;
  state.actTimer += dt;
  state.lineTimer += dt;
  state.shake = Math.max(0, state.shake - dt * 14);
  state.soulInvuln = Math.max(0, state.soulInvuln - dt);

  // Move actors physically toward their targets with crisp walk bob
  for (const actor of Object.values(state.actors)) {
    if (!actor.visible) continue;
    const dx = actor.targetX - actor.x;
    const dy = actor.targetY - actor.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
      const step = Math.min(dist, actor.speed * dt);
      actor.x += (dx / dist) * step;
      actor.y += (dy / dist) * step;
      actor.bob = -Math.abs(Math.sin(state.totalTime * 12)) * 2.5;
    } else {
      actor.bob = 0;
    }
    if (actor.id === 'flowey') {
      actor.opacity = Math.min(1, actor.opacity + dt * 2.4);
      actor.scale = Math.min(1, actor.scale + dt * 2.6);
    }
    if (actor.captured) {
      actor.captureLift = Math.min(1, actor.captureLift + dt * 1.6);
    }
  }

  // Fireball animation pushing Asgore backward!
  if (state.fireball.active) {
    state.fireball.x += state.fireball.vx * dt;
    if (!state.fireball.hit && state.fireball.x >= state.actors.asgore.x - 14) {
      state.fireball.hit = true;
      state.fireball.active = false;
      state.fireball.burstTimer = 0.55;
      state.actors.asgore.targetX = 216;
      state.actors.asgore.speed = 190;
      state.shake = 6;
      playV55Sfx('impact');
    }
  } else if (state.fireball.burstTimer > 0) {
    state.fireball.burstTimer = Math.max(0, state.fireball.burstTimer - dt);
  }

  // Growing living black vines capturing everyone
  for (const vine of state.vines) {
    if (vine.progress < 1) {
      vine.progress = Math.min(1, vine.progress + dt * 1.8);
      if (vine.progress >= 1) {
        state.actors[vine.targetId].captured = true;
      }
    }
  }

  // Spared monsters fade in
  if (state.sparedReveal > 0 && state.sparedReveal < 1) {
    state.sparedReveal = Math.min(1, state.sparedReveal + dt * 0.9);
  }

  // 6 Human souls + absorb convergence
  if (state.soulOrbsVisible) {
    state.soulOrbsAngle += dt * (state.absorbProgress > 0 ? 5.2 : 1.8);
    if (state.absorbProgress > 0) {
      state.absorbProgress = Math.min(1, state.absorbProgress + dt * 0.52);
      state.soulOrbsRadius = 68 * (1 - state.absorbProgress * 0.92);
      if (state.absorbProgress > 0.65) {
        state.whiteout = Math.min(1, state.whiteout + dt * 1.8);
      }
      if (state.absorbProgress >= 1 && state.act === 8) {
        enterPreBattleAct(state, 9, callbacks);
        return { finished: false };
      }
    }
  }

  // Void Asriel body-recovery animation
  if (state.act === 9) {
    state.whiteout = Math.max(0, state.whiteout - dt * 1.15);
    if (state.lineIdx >= 1) {
      state.asrielVoidArmRaise = Math.min(1, state.asrielVoidArmRaise + dt * 0.9);
    }
    if (state.lineIdx >= 2) {
      state.asrielVoidArmRaise = Math.max(0.15, state.asrielVoidArmRaise - dt * 0.65);
    }
  }

  // Act 5: PLAYABLE Flowey torture dodge down to strictly 1 HP (NEVER kills!)
  if (state.act === 5) {
    state.tortureTimer += dt;
    const b = state.tortureBox;
    const speed = 78;
    state.soulX = Math.max(b.x + 6, Math.min(b.x + b.w - 6, state.soulX + input.axisX * speed * dt));
    state.soulY = Math.max(b.y + 6, Math.min(b.y + b.h - 6, state.soulY + input.axisY * speed * dt));

    // Spawn waves every 1.15s until HP is 1 or 4.8s elapsed
    if (state.tortureTimer >= state.tortureWave * 1.15 && state.tortureWave < 4) {
      spawnTortureWave(state);
    }

    // Update petals
    for (const p of state.bullets) {
      p.age += dt;
      if (p.age < p.delay) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const d = Math.hypot(p.x - state.soulX, p.y - state.soulY);
      if (d < p.radius + 4 && state.soulInvuln <= 0) {
        state.soulInvuln = 0.42;
        state.tortureHits += 1;
        state.shake = 3.5;
        playV55Sfx('hurt');
        // Hard floor at 1 HP — Flowey tortures Frisk, friends ALWAYS save at 1 HP!
        state.soulHp = Math.max(1, state.soulHp - p.damage);
      }
    }
    state.bullets = state.bullets.filter((p) => p.age < p.maxAge);

    // Force final squeeze down to 1 HP if player dodged almost everything, then rescue!
    if (state.tortureTimer >= 4.2 && state.soulHp > 1) {
      state.soulHp = 1;
      state.shake = 5;
      playV55Sfx('hurt');
    }
    if (state.tortureTimer >= 5.0 || (state.soulHp === 1 && state.tortureTimer >= 2.6)) {
      enterPreBattleAct(state, 6, callbacks);
    }
    return { finished: false };
  }

  // Advance dialogue on confirm/cancel (after tiny debounce)
  const lines = ACT_LINES[state.act] || [];
  const wantsAdvance = (input.confirmPressed || input.cancelPressed) && state.lineTimer > 0.14;
  if (wantsAdvance) {
    if (state.act === 8 && state.absorbProgress > 0 && state.absorbProgress < 0.9) {
      return { finished: false };
    }
    state.lineIdx += 1;
    state.lineTimer = 0;
    if (state.lineIdx < lines.length) {
      applyLineMeta(state, lines[state.lineIdx], callbacks);
    } else if (state.act < 9) {
      if (state.act === 8) {
        // wait for absorbProgress transition
        return { finished: false };
      }
      enterPreBattleAct(state, state.act + 1, callbacks);
    } else {
      state.whiteout = 1;
      state.done = true;
      playV55Sfx('transform');
      return { finished: true };
    }
  }

  return { finished: false };
}

export function renderPreBattle(ctx: CanvasRenderingContext2D, state: PreBattleState): void {
  const sx = state.shake > 0 ? Math.round((Math.random() - 0.5) * state.shake) : 0;
  const sy = state.shake > 0 ? Math.round((Math.random() - 0.5) * state.shake) : 0;
  ctx.save();
  ctx.translate(sx, sy);

  // Cosmic Void in Act 9 (Asriel recovering his body from behind!)
  if (state.act === 9) {
    ctx.fillStyle = '#05020b';
    ctx.fillRect(0, 0, 320, 240);
    // Soft distant stars
    for (let i = 0; i < 42; i += 1) {
      const px = (i * 73 + Math.floor(state.totalTime * 6)) % 320;
      const py = (i * 41) % 240;
      const tw = 0.25 + 0.55 * Math.abs(Math.sin(state.totalTime * 2 + i));
      ctx.fillStyle = `rgba(210,190,255,${tw.toFixed(2)})`;
      ctx.fillRect(px, py, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
    const aura = ctx.createRadialGradient(160, 118, 4, 160, 118, 66);
    aura.addColorStop(0, 'rgba(255,240,210,0.22)');
    aura.addColorStop(1, 'rgba(60,20,110,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(160, 118, 66, 0, Math.PI * 2);
    ctx.fill();

    drawAsrielChild(
      ctx,
      160,
      118,
      state.actors.asriel.expr,
      state.totalTime,
      state.asrielFromBack,
      1.7,
      state.asrielVoidArmRaise,
    );
  } else {
    // Classic grand Barrier Hall background
    const bg = ctx.createLinearGradient(0, 0, 0, 240);
    bg.addColorStop(0, '#090612');
    bg.addColorStop(0.55, '#1d1830');
    bg.addColorStop(1, '#0d0916');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 320, 240);

    // Living shimmering Barrier curtain at top
    const pulse = 0.25 + 0.14 * Math.sin(state.totalTime * 2.4);
    for (let x = 0; x < 320; x += 12) {
      const h = 72 + Math.sin(x * 0.08 + state.totalTime * 2.2) * 6;
      ctx.fillStyle = `rgba(235,240,255,${(pulse * (0.6 + 0.4 * Math.sin(x + state.totalTime))).toFixed(3)})`;
      ctx.fillRect(x, 0, 10, h);
    }
    // Marble floor
    ctx.fillStyle = '#1b1628';
    ctx.fillRect(0, 112, 320, 128);
    ctx.strokeStyle = '#33294a';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < 320; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, 112);
      ctx.lineTo(gx + (gx - 160) * 0.5, 240);
      ctx.stroke();
    }

    // Spared secondary monsters cheering at edges!
    if (state.sparedReveal > 0) {
      ctx.save();
      ctx.globalAlpha = state.sparedReveal;
      for (const m of state.sparedMonsters) {
        drawSparedMonster(ctx, m.kind, m.x, m.y, state.totalTime);
      }
      ctx.restore();
    }

    // Actors sorted by Y for natural depth
    const ordered = Object.values(state.actors)
      .filter((a) => a.id !== 'asriel')
      .sort((a, b) => a.y - b.y);
    for (const actor of ordered) {
      drawActor(ctx, actor, state.totalTime);
    }

    // Toriel's animated fireball & impact burst
    if (state.fireball.active) {
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.arc(state.fireball.x, state.fireball.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5b5';
      ctx.beginPath();
      ctx.arc(state.fireball.x, state.fireball.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (state.fireball.burstTimer > 0) {
      const r = (1 - state.fireball.burstTimer / 0.55) * 28;
      ctx.strokeStyle = `rgba(255,190,90,${(state.fireball.burstTimer / 0.55).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.actors.asgore.x - 16, 100, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Living animated black vines capturing friends!
    for (const vine of state.vines) {
      const target = state.actors[vine.targetId];
      const tx = target.x;
      const ty = target.y - target.captureLift * 14 - 4;
      const cx = vine.rootX + (tx - vine.rootX) * vine.progress;
      const cy = vine.rootY + (ty - vine.rootY) * vine.progress;
      ctx.strokeStyle = '#070907';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(vine.rootX, vine.rootY);
      const midX = (vine.rootX + cx) / 2 + Math.sin(state.totalTime * 6 + vine.seed) * 8;
      const midY = (vine.rootY + cy) / 2;
      ctx.quadraticCurveTo(midX, midY, cx, cy);
      ctx.stroke();
      ctx.strokeStyle = '#2d5c2b';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (vine.progress >= 0.92) {
        // Wrapping coil around chest
        ctx.strokeStyle = '#183817';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(tx, ty + 2, 10, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Friends united radiant shield dome around Frisk
    if (state.shieldGlow > 0.1 && state.act === 6) {
      const pulseR = 22 + Math.sin(state.totalTime * 10) * 3;
      ctx.strokeStyle = '#ffe875';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(state.actors.frisk.x, state.actors.frisk.y - 4, pulseR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Orbiting 6 Human Souls during absorption!
    if (state.soulOrbsVisible) {
      for (let i = 0; i < 6; i += 1) {
        const a = state.soulOrbsAngle + (i / 6) * Math.PI * 2;
        const ox = 160 + Math.cos(a) * state.soulOrbsRadius;
        const oy = 84 + Math.sin(a) * (state.soulOrbsRadius * 0.55);
        drawSoulHeart(ctx, ox, oy, HUMAN_SOUL_COLORS[i], 5.5);
      }
    }

    // Interactive Flowey torture dodge overlay (Act 5)
    if (state.act === 5) {
      const b = state.tortureBox;
      ctx.fillStyle = 'rgba(0,0,0,0.86)';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      for (const p of state.bullets) {
        if (p.age < p.delay) continue;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 4, 2.5, p.age * 8, 0, Math.PI * 2);
        ctx.fill();
      }
      const blink = state.soulInvuln > 0 && Math.floor(state.totalTime * 20) % 2 === 0;
      if (!blink) {
        drawSoulHeart(ctx, state.soulX, state.soulY, '#ff2233', 5);
      }
      ctx.fillStyle = '#ffe04d';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(`HP ${state.soulHp}/${state.soulMaxHp}`, b.x, b.y - 5);
      drawFloweySprite(ctx, 160, 74, 'laugh', state.totalTime, 1.35);
    }
  }

  // Dialogue box (except pure absorb flash)
  const lines = ACT_LINES[state.act] || [];
  const line = lines[state.lineIdx];
  if (line && state.whiteout < 0.72) {
    ctx.fillStyle = 'rgba(6,4,12,0.92)';
    ctx.fillRect(10, 174, 300, 58);
    ctx.strokeStyle = '#f8f8ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 174, 300, 58);
    ctx.fillStyle = '#ffe46b';
    ctx.font = 'bold 8px monospace';
    if (line.speaker) {
      ctx.fillText(line.speaker, 18, 187);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '8px monospace';
    wrapText(ctx, line.text, 18, line.speaker ? 199 : 191, 282, 11);
    if (Math.floor(state.totalTime * 3) % 2 === 0 && state.act !== 5) {
      ctx.fillStyle = '#ffe46b';
      ctx.fillText('▼', 296, 224);
    }
  }

  // Whiteout transition flash
  if (state.whiteout > 0.01) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(1, state.whiteout).toFixed(3)})`;
    ctx.fillRect(0, 0, 320, 240);
  }

  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
): void {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
