/**
 * Shatteredtale V5.5 — Complete Remade Asriel Dreemurr Battle Engine (Phases 1 & 2).
 *
 * Features:
 *   - Invisible Checkpoint #1 before Phase 1 (silent save, ZERO UI prompt or SAVE star).
 *   - Phase 1 (God of Hyperdeath): 8 distinct escalating attacks + Hyper Goner vortex +
 *     dynamic expressions + Determination "But It Refused!" recovery + Hope/Dream acts.
 *   - Grand Phase 2 Transformation Cinematic (prism nebula sky, Angel of Death giant wings,
 *     music shifts to `asriel_phase2`) + Invisible Checkpoint #2.
 *   - Phase 2 (Angel of Death): 4 distinct Angel rounds + command glitch/distortion until
 *     AGIR transforms into golden SALVAR.
 *   - 4 Playable Lost Souls mini-battles (custom attacks + 3 memory ACTs each):
 *       * Toriel & Asgore (bit 1)
 *       * Undyne (bit 2 — honors Undyne × Blue canon!)
 *       * Alphys (bit 4)
 *       * Blue & Zack (bit 8)
 *     Syncs `flags.asrielLostSoulsMask = 15`.
 *   - Final Soul (ASRIEL) → 6 animated pixel-art memory scenes in the starry void.
 *   - Asriel breaks down crying → Final Rainbow Beam Attack:
 *       * Command buttons shatter one by one (0..4)
 *       * Screen floods with rainbow energy
 *       * HP visibly drains through decimal digits down to 0.0000000001 HP!
 */

import { playV55Sfx } from './audio';
import { drawAsrielBoss, drawAsrielChild, drawSoulHeart } from './sprites';
import type {
  AsrielBattleState,
  BattleBullet,
  Expression,
  FlagsMap,
  LostSoulDef,
  V55Callbacks,
} from './types';

export interface BattleInput {
  axisX: number;
  axisY: number;
  confirmPressed: boolean;
  cancelPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
}

export const PHASE1_ATTACK_ORDER = [
  'fire_magic',
  'star_blazing_1',
  'shocker_1',
  'chaos_saber',
  'chaos_buster',
  'star_blazing_2',
  'shocker_2',
  'hyper_goner',
] as const;

export const PHASE2_ATTACK_ORDER = [
  'angel_feathers',
  'beam_walls',
  'orbit_orbs',
  'prism_storm',
] as const;

export const FINAL_DECIMAL_SEQUENCE = [
  '20',
  '10',
  '5',
  '1',
  '0.90',
  '0.50',
  '0.10',
  '0.01',
  '0.001',
  '0.0001',
  '0.000001',
  '0.0000000001',
] as const;

export const LOST_SOULS: LostSoulDef[] = [
  {
    id: 'toriel_asgore',
    bit: 1,
    name: 'Toriel & Asgore',
    color: '#ff9d52',
    intro: 'Eles parecem perdidos em cinzas antigas... mas uma chama suave ainda brilha.',
    acts: [
      { label: 'Lembrar da Torta', reply: 'Toriel pisca... o cheiro de canela aquece seu olhar.', nextExpr: 'warm' },
      { label: 'Reconciliar', reply: 'Asgore abaixa o tridente. Ambos olham para você juntos.', nextExpr: 'sad' },
      { label: 'Abraçar', reply: 'Eles se lembram de quem você é — a criança que amam!', nextExpr: 'saved' },
    ],
    savedLine: '* Toriel e Asgore se lembram! As almas deles retornam em calor dourado!',
  },
  {
    id: 'undyne',
    bit: 2,
    name: 'Undyne',
    color: '#42b8ff',
    intro: 'Undyne encara você com fúria vazia... mas hesita ao ouvir um nome familiar.',
    acts: [
      { label: 'Bater na Armadura', reply: 'Ela solta uma faísca teimosa. O espírito de luta acorda!', nextExpr: 'fierce' },
      { label: 'Falar do Blue', reply: 'Undyne cora violentamente! "...o-o blue?! ...ei, EU LEMBREI!!"', nextExpr: 'blush' },
      { label: 'Sorrir', reply: '"NGAAAHH! Acaba logo com esse deus metido, Frisk!!"', nextExpr: 'saved' },
    ],
    savedLine: '* Undyne se lembra de você — e do Blue esperando por ela!',
  },
  {
    id: 'alphys',
    bit: 4,
    name: 'Alphys',
    color: '#f5e158',
    intro: 'Alphys murmura desculpas sem parar, presa em medo e dúvidas.',
    acts: [
      { label: 'Apoiar', reply: 'Os óculos dela brilham devagar. "E-eu não tô sozinha...?"', nextExpr: 'worried' },
      { label: 'Agradecer', reply: '"Você... confiou em mim mesmo depois de tudo...!"', nextExpr: 'warm' },
      { label: 'Animar', reply: 'Alphys endireita a postura com coragem verdadeira!', nextExpr: 'saved' },
    ],
    savedLine: '* Alphys se lembra! Ela enxerga o próprio valor!',
  },
  {
    id: 'blue_zack',
    bit: 8,
    name: 'Blue & Zack',
    color: '#38f0ff',
    intro: 'Blue está em silêncio absoluto. Zack segura o cachecol como se esquecesse como sorrir.',
    acts: [
      { label: 'Fazer Piada', reply: 'blue solta um risinho baixo: "...he. clássica, pirralha."', nextExpr: 'smirk' },
      { label: 'Lembrar Promessa', reply: 'Zack ergue o punho: "A gente prometeu sair juntos daqui!!"', nextExpr: 'determined' },
      { label: 'Confiar', reply: 'blue pisca ciano e Zack sorri largo. Dupla de volta!', nextExpr: 'saved' },
    ],
    savedLine: '* Blue e Zack se lembram! "a gente tá com você, frisk."',
  },
];

export const MEMORY_SCENES: { title: string; caption: string }[] = [
  { title: 'Jardim Dourado', caption: 'Asriel e Chara riem sob as flores douradas de New Home.' },
  { title: 'Um Lar Quente', caption: 'Toriel e Asgore observam os filhos brincarem em paz.' },
  { title: 'A Queda', caption: 'Pétalas douradas caem devagar... o silêncio depois da despedida.' },
  { title: 'O Despertar', caption: 'Sozinho no jardim, Flowey acorda sem sentir lágrimas.' },
  { title: 'O Vazio', caption: 'Um mundo cinza sem sentimentos, repetindo os mesmos dias.' },
  { title: 'Sua Mão', caption: 'No meio do escuro, Frisk estende a mão para salvar quem ainda estava lá.' },
];

export function createAsrielBattleState(
  startStage: 1 | 2,
  flags: FlagsMap,
  callbacks?: V55Callbacks,
): AsrielBattleState {
  const isP2 = startStage === 2;
  const state: AsrielBattleState = {
    phase: isP2 ? 2 : 1,
    subStage: isP2 ? 'phase2_intro' : 'phase1_intro',
    turn: 0,
    phase2Turn: 0,
    hp: 20,
    maxHp: 20,
    hpDisplay: '20',
    soulX: 160,
    soulY: 146,
    soulInvuln: 0,
    soulRefuseCount: 0,
    refuseTimer: 0,
    box: { x: 100, y: 106, w: 120, h: 74 },
    bullets: [],
    dodgeTimer: 0,
    stageTimer: 0,
    totalTime: 0,
    asrielExpr: isP2 ? 'fierce' : 'smug',
    asrielSpeech: isP2
      ? 'Você quer ver meu verdadeiro poder? Então admire o Anjo da Morte!'
      : 'Finalmente chegou a hora de brincar pra valer, Frisk!',
    flavorText: isP2
      ? '* Asriel Dreemurr — Forma Final. Suas asas rasgam as estrelas!'
      : '* Asriel Dreemurr bloqueia o fim do mundo!',
    mainIdx: 0,
    subIdx: 0,
    saveUnlocked: isP2,
    commandGlitch: isP2 ? 0.5 : 0,
    shatteredButtons: 0,
    savedMask: isP2 ? Number(flags.asrielLostSoulsMask ?? 0) : 0,
    activeSoulId: null,
    activeSoulProgress: 0,
    activeSoulMessage: '',
    memoryIndex: 0,
    memoryTimer: 0,
    beamPhase: 0,
    beamIntensity: 0,
    finalDecimalIdx: 0,
    checkpoint1Saved: false,
    checkpoint2Saved: false,
    items: [
      { name: 'Sonho', heal: 8 },
      { name: 'Torta de Canela', heal: 20 },
      { name: 'Chá Dourado', heal: 14 },
      { name: 'Biscoito do Lab', heal: 12 },
    ],
    hopeBoost: 0,
    lastAttackId: '',
  };

  // Invisible Checkpoint #1 or #2 (silent save, zero UI notification!)
  flags.asrielCheckpoint = true;
  flags.asrielV55Stage = isP2 ? 2 : 1;
  if (isP2) {
    state.checkpoint2Saved = true;
    callbacks?.playTrack('asriel_phase2');
  } else {
    state.checkpoint1Saved = true;
    callbacks?.playTrack('asriel_hopes');
  }
  callbacks?.saveSilent(flags);

  return state;
}

export function setPhase1Bullets(state: AsrielBattleState, attackId: string): number {
  const b = state.box;
  const cx = b.x + b.w / 2;
  state.bullets = [];
  state.lastAttackId = attackId;
  const list = state.bullets;

  switch (attackId) {
    case 'fire_magic':
      for (let i = 0; i < 16; i += 1) {
        const fromLeft = i % 2 === 0;
        list.push({
          x: fromLeft ? b.x - 10 : b.x + b.w + 10,
          y: b.y + 10 + ((i * 19) % (b.h - 20)),
          vx: fromLeft ? 58 : -58,
          vy: 0,
          radius: 4.5,
          color: '#ff9632',
          kind: 'fire',
          age: 0,
          maxAge: 3.4,
          delay: i * 0.22,
          waveAmp: 12,
          waveFreq: 4.5,
          damage: 3,
        });
      }
      playV55Sfx('fireball');
      return 4.5;
    case 'star_blazing_1':
      for (let i = 0; i < 7; i += 1) {
        list.push({
          x: b.x + 12 + ((i * 31) % (b.w - 24)),
          y: b.y - 18,
          vx: (i % 2 === 0 ? 1 : -1) * 16,
          vy: 42,
          radius: 6,
          color: '#ffe44d',
          kind: 'star',
          age: 0,
          maxAge: 3.8,
          delay: i * 0.42,
          splitAt: 0.9,
          damage: 4,
        });
      }
      playV55Sfx('save_bell');
      return 4.8;
    case 'shocker_1':
      for (let i = 0; i < 6; i += 1) {
        list.push({
          x: b.x + 14 + ((i * 23) % (b.w - 28)),
          y: b.y,
          vx: 0,
          vy: 0,
          w: 10,
          h: b.h,
          radius: 5,
          color: '#fff58a',
          kind: 'lightning',
          age: 0,
          maxAge: 0.85,
          delay: 0.45 + i * 0.55,
          damage: 4,
        });
      }
      playV55Sfx('zap');
      return 4.4;
    case 'chaos_saber':
      for (let i = 0; i < 5; i += 1) {
        const fromLeft = i % 2 === 0;
        list.push({
          x: fromLeft ? b.x - 16 : b.x + b.w + 16,
          y: b.y + 8 + i * 13,
          vx: fromLeft ? 135 : -135,
          vy: 0,
          w: 24,
          h: 6,
          radius: 5,
          color: '#ffffff',
          kind: 'saber',
          age: 0,
          maxAge: 1.8,
          delay: i * 0.58,
          damage: 5,
        });
      }
      playV55Sfx('slash');
      return 4.2;
    case 'chaos_buster':
      for (let i = 0; i < 12; i += 1) {
        list.push({
          x: b.x - 14,
          y: b.y + 12 + ((i * 21) % (b.h - 24)),
          vx: 95,
          vy: 0,
          radius: 4,
          color: i % 3 === 0 ? '#58f2ff' : '#ff66bb',
          kind: 'buster',
          age: 0,
          maxAge: 2.2,
          delay: i * 0.25,
          damage: 4,
        });
      }
      list.push({
        x: b.x,
        y: b.y + b.h / 2 - 12,
        vx: 0,
        vy: 0,
        w: b.w,
        h: 24,
        radius: 8,
        color: '#ffe4ff',
        kind: 'laser',
        age: 0,
        maxAge: 1.1,
        delay: 3.3,
        damage: 5,
      });
      playV55Sfx('beam');
      return 4.7;
    case 'star_blazing_2':
      for (let i = 0; i < 10; i += 1) {
        list.push({
          x: cx + Math.sin(i * 1.1) * 44,
          y: b.y - 16,
          vx: Math.cos(i * 1.3) * 28,
          vy: 50,
          radius: 6,
          color: i % 2 === 0 ? '#58f2ff' : '#ff7ad9',
          kind: 'star',
          age: 0,
          maxAge: 3.6,
          delay: i * 0.3,
          splitAt: 0.72,
          damage: 4,
        });
      }
      playV55Sfx('save_bell');
      return 4.8;
    case 'shocker_2':
      for (let i = 0; i < 9; i += 1) {
        list.push({
          x: b.x + 10 + ((i * 29) % (b.w - 20)),
          y: b.y,
          vx: 0,
          vy: 0,
          w: 11,
          h: b.h,
          radius: 5,
          color: i % 2 === 0 ? '#ffe44d' : '#ff55aa',
          kind: 'lightning',
          age: 0,
          maxAge: 0.75,
          delay: 0.35 + i * 0.38,
          damage: 5,
        });
      }
      playV55Sfx('zap');
      return 4.6;
    case 'hyper_goner':
    default:
      for (let i = 0; i < 20; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        const sy = b.y + 8 + ((i * 17) % (b.h - 16));
        list.push({
          x: cx + side * 66,
          y: sy,
          vx: -side * 72,
          vy: (b.y + b.h / 2 - sy) * 0.65,
          radius: 4.5,
          color: i % 2 === 0 ? '#ffffff' : '#c084ff',
          kind: 'orb',
          age: 0,
          maxAge: 2.2,
          delay: i * 0.16,
          damage: 6,
        });
      }
      playV55Sfx('hyper_goner');
      return 4.8;
  }
}

export function spawnPhase2Attack(state: AsrielBattleState, attackId: string): number {
  const b = state.box;
  state.bullets = [];
  state.lastAttackId = attackId;
  const list = state.bullets;
  const colors = ['#ff55aa', '#ffe04d', '#58f2ff', '#a8ff78', '#b878ff'];

  switch (attackId) {
    case 'angel_feathers':
      for (let i = 0; i < 18; i += 1) {
        const fromLeft = i % 2 === 0;
        list.push({
          x: fromLeft ? b.x - 10 : b.x + b.w + 10,
          y: b.y - 8 + ((i * 15) % b.h),
          vx: fromLeft ? 70 : -70,
          vy: 28,
          radius: 4.5,
          color: colors[i % colors.length],
          kind: 'wing_feather',
          age: 0,
          maxAge: 2.8,
          delay: i * 0.18,
          damage: 4,
        });
      }
      playV55Sfx('transform');
      return 4.6;
    case 'beam_walls':
      for (let i = 0; i < 4; i += 1) {
        const horiz = i % 2 === 0;
        list.push({
          x: horiz ? b.x : b.x + (i === 1 ? 14 : b.w - 30),
          y: horiz ? b.y + (i === 0 ? 12 : b.h - 24) : b.y,
          vx: 0,
          vy: 0,
          w: horiz ? b.w : 16,
          h: horiz ? 12 : b.h,
          radius: 6,
          color: colors[i % colors.length],
          kind: 'beam_wall',
          age: 0,
          maxAge: 1.0,
          delay: 0.45 + i * 0.85,
          damage: 5,
        });
      }
      playV55Sfx('beam');
      return 4.4;
    case 'orbit_orbs':
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * Math.PI * 2;
        list.push({
          x: b.x + b.w / 2 + Math.cos(a) * 60,
          y: b.y + b.h / 2 + Math.sin(a) * 44,
          vx: -Math.cos(a) * 44,
          vy: -Math.sin(a) * 32,
          radius: 4.5,
          color: colors[i % colors.length],
          kind: 'orb',
          age: 0,
          maxAge: 3.1,
          delay: i * 0.22,
          damage: 4,
        });
      }
      playV55Sfx('save_bell');
      return 4.5;
    case 'prism_storm':
    default:
      for (let i = 0; i < 16; i += 1) {
        list.push({
          x: b.x + 10 + ((i * 27) % (b.w - 20)),
          y: b.y - 12,
          vx: Math.sin(i) * 26,
          vy: 64,
          radius: 4.5,
          color: colors[i % colors.length],
          kind: 'wing_feather',
          age: 0,
          maxAge: 2.6,
          delay: i * 0.18,
          damage: 5,
        });
      }
      playV55Sfx('hyper_goner');
      return 4.3;
  }
}

export function spawnLostSoulAttack(state: AsrielBattleState, id: LostSoulDef['id']): number {
  const b = state.box;
  state.bullets = [];
  const list = state.bullets;
  if (id === 'toriel_asgore') {
    for (let i = 0; i < 10; i += 1) {
      const fromLeft = i % 2 === 0;
      list.push({
        x: fromLeft ? b.x - 8 : b.x + b.w + 8,
        y: b.y + 12 + ((i * 19) % (b.h - 24)),
        vx: fromLeft ? 48 : -48,
        vy: 0,
        radius: 4,
        color: '#ff9632',
        kind: 'fire',
        age: 0,
        maxAge: 3.2,
        delay: i * 0.26,
        damage: 3,
      });
    }
  } else if (id === 'undyne') {
    for (let i = 0; i < 9; i += 1) {
      list.push({
        x: b.x + 10 + ((i * 29) % (b.w - 20)),
        y: b.y - 10,
        vx: 0,
        vy: 74,
        radius: 4,
        color: '#42b8ff',
        kind: 'spear',
        age: 0,
        maxAge: 2.2,
        delay: i * 0.24,
        damage: 3,
      });
    }
  } else if (id === 'alphys') {
    for (let i = 0; i < 8; i += 1) {
      list.push({
        x: b.x + 12 + ((i * 31) % (b.w - 24)),
        y: b.y,
        vx: 0,
        vy: 0,
        w: 8,
        h: b.h,
        radius: 4,
        color: '#f5e158',
        kind: 'lightning',
        age: 0,
        maxAge: 0.7,
        delay: 0.4 + i * 0.32,
        damage: 3,
      });
    }
  } else {
    // Blue & Zack: cyan bone sweep + star orbs
    for (let i = 0; i < 10; i += 1) {
      const top = i % 2 === 0;
      list.push({
        x: b.x - 8,
        y: top ? b.y + 12 : b.y + b.h - 24,
        vx: 62,
        vy: 0,
        w: 6,
        h: 18,
        radius: 4,
        color: top ? '#38f0ff' : '#ffba33',
        kind: 'bone',
        age: 0,
        maxAge: 2.6,
        delay: i * 0.25,
        damage: 3,
      });
    }
  }
  return 2.9;
}

export function triggerRefusal(state: AsrielBattleState): void {
  state.soulRefuseCount += 1;
  state.refuseTimer = 1.6;
  state.hp = state.maxHp;
  state.hpDisplay = `${state.maxHp}`;
  state.subStage = 'refuse';
  state.bullets = [];
  playV55Sfx('refuse');
  state.flavorText =
    state.soulRefuseCount === 1
      ? '* ...Mas recusou.'
      : '* Sua Determinação se recusa a desaparecer!';
}

function hitTestBullet(b: BattleBullet, sx: number, sy: number): boolean {
  if (b.w && b.h) {
    return sx >= b.x - 2 && sx <= b.x + b.w + 2 && sy >= b.y - 2 && sy <= b.y + b.h + 2;
  }
  return Math.hypot(sx - b.x, sy - b.y) < b.radius + 3.5;
}

function updateBullets(state: AsrielBattleState, dt: number, input: BattleInput): boolean {
  const box = state.box;
  const speed = 82;
  state.soulX = Math.max(box.x + 6, Math.min(box.x + box.w - 6, state.soulX + input.axisX * speed * dt));
  state.soulY = Math.max(box.y + 6, Math.min(box.y + box.h - 6, state.soulY + input.axisY * speed * dt));

  const spawned: BattleBullet[] = [];
  for (const b of state.bullets) {
    b.age += dt;
    if (b.age < b.delay) continue;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.waveAmp && b.waveFreq) {
      b.y += Math.sin(b.age * b.waveFreq) * b.waveAmp * dt * 2.2;
    }
    // Star Blazing explodes into tiny shards!
    if (b.kind === 'star' && b.splitAt && !b.didSplit && b.age >= b.delay + b.splitAt) {
      b.didSplit = true;
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2;
        spawned.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(a) * 58,
          vy: Math.sin(a) * 58,
          radius: 3,
          color: b.color,
          kind: 'star_shard',
          age: 0,
          maxAge: 1.6,
          delay: 0,
          damage: 2,
        });
      }
    }
    const isHazard = !(
      (b.kind === 'lightning' || b.kind === 'beam_wall' || b.kind === 'laser') &&
      b.age < b.delay + 0.34
    );
    if (isHazard && hitTestBullet(b, state.soulX, state.soulY) && state.soulInvuln <= 0) {
      state.soulInvuln = 0.55;
      playV55Sfx('hurt');
      const dmg = Math.max(1, b.damage - state.hopeBoost);
      state.hp = Math.max(0, state.hp - dmg);
      state.hpDisplay = `${state.hp}`;
      if (state.hp <= 0) {
        triggerRefusal(state);
        return true;
      }
    }
  }
  state.bullets = [...state.bullets.filter((b) => b.age < b.delay + b.maxAge), ...spawned];
  return false;
}

export function getUnsavedLostSouls(state: AsrielBattleState): LostSoulDef[] {
  return LOST_SOULS.filter((ls) => (state.savedMask & ls.bit) === 0);
}

export function startPhase2Transformation(
  state: AsrielBattleState,
  flags: FlagsMap,
  callbacks?: V55Callbacks,
): void {
  state.phase = 2;
  state.subStage = 'phase2_transform';
  state.stageTimer = 0;
  state.bullets = [];
  state.asrielExpr = 'fierce';
  state.asrielSpeech = 'Basta! Vou usar minha FORMA FINAL!';
  state.flavorText = '* O céu se parte em luz prismática!';
  playV55Sfx('transform');
  callbacks?.playTrack('asriel_phase2');
  // Invisible Checkpoint #2 (silent save, zero UI notice!)
  flags.asrielCheckpoint = true;
  flags.asrielV55Stage = 2;
  state.checkpoint2Saved = true;
  callbacks?.saveSilent(flags);
}

export function tickAsrielBattle(
  state: AsrielBattleState,
  dtRaw: number,
  input: BattleInput,
  flags: FlagsMap,
  callbacks?: V55Callbacks,
): { finished: boolean } {
  const dt = Math.min(0.05, Math.max(0, dtRaw));
  state.totalTime += dt;
  state.stageTimer += dt;
  state.soulInvuln = Math.max(0, state.soulInvuln - dt);

  switch (state.subStage) {
    case 'phase1_intro':
      if (input.confirmPressed || state.stageTimer > 2.6) {
        state.subStage = 'menu';
        state.stageTimer = 0;
      }
      break;

    case 'phase2_transform':
      if (state.stageTimer >= 2.8) {
        state.subStage = 'phase2_intro';
        state.stageTimer = 0;
        state.asrielSpeech = 'Admire o Anjo da Morte. Nenhum botão vai te salvar agora!';
        state.flavorText = '* Os comandos tremem sob a gravidade do infinito...';
      }
      break;

    case 'phase2_intro':
      if (input.confirmPressed || state.stageTimer > 2.5) {
        state.subStage = 'dodge';
        state.stageTimer = 0;
        state.dodgeTimer = spawnPhase2Attack(state, PHASE2_ATTACK_ORDER[0]);
        state.phase2Turn = 1;
        state.commandGlitch = 0.85;
      }
      break;

    case 'menu': {
      if (input.leftPressed) {
        state.mainIdx = (state.mainIdx + 3) % 4;
        playV55Sfx('cursor');
      }
      if (input.rightPressed) {
        state.mainIdx = (state.mainIdx + 1) % 4;
        playV55Sfx('cursor');
      }
      if (input.confirmPressed) {
        playV55Sfx('confirm');
        if (state.phase === 1) {
          if (state.mainIdx === 1) {
            // Hope / Dream!
            state.hopeBoost = Math.min(2, state.hopeBoost + 1);
            state.hp = Math.min(state.maxHp, state.hp + 4);
            state.hpDisplay = `${state.hp}`;
            state.flavorText = '* Você segura sua Esperança firme! O dano recebido diminui!';
          } else if (state.mainIdx === 2) {
            const it = state.items.shift();
            if (it) {
              state.hp = Math.min(state.maxHp, state.hp + it.heal);
              state.hpDisplay = `${state.hp}`;
              state.flavorText = `* Você usou ${it.name}! (+${it.heal} HP)`;
            } else {
              state.flavorText = '* Seus bolsos estão cheios de determinação.';
            }
          } else if (state.mainIdx === 0) {
            state.flavorText = '* Você ataca... mas o infinito absorve o impacto!';
          } else {
            state.flavorText = '* Ainda não dá pra poupá-lo... ele não lembra quem é.';
          }
          const idx = Math.min(PHASE1_ATTACK_ORDER.length - 1, state.turn);
          const atk = PHASE1_ATTACK_ORDER[idx];
          state.turn += 1;
          const exprCycle: Expression[] = ['smug', 'proud', 'angry', 'fierce', 'shocked', 'smug', 'angry', 'fierce'];
          state.asrielExpr = exprCycle[idx % exprCycle.length];
          if (atk === 'hyper_goner') {
            state.subStage = 'hyper_goner';
            state.stageTimer = 0;
            state.dodgeTimer = setPhase1Bullets(state, 'hyper_goner');
            state.asrielSpeech = 'Acabou! Vou apagar essa linha do tempo com o HYPER GONER!!';
          } else {
            state.subStage = 'dodge';
            state.dodgeTimer = setPhase1Bullets(state, atk);
            state.asrielSpeech = `Round ${state.turn}: você não vai escapar disso!`;
          }
        } else if (state.phase === 2 && state.saveUnlocked) {
          // Golden SALVAR!
          const remaining = getUnsavedLostSouls(state);
          if (remaining.length > 0) {
            state.activeSoulId = remaining[0].id;
            state.activeSoulProgress = 0;
            state.subIdx = 0;
            state.activeSoulMessage = remaining[0].intro;
            state.subStage = 'lost_soul_menu';
          } else {
            // All 4 Lost Souls saved — save ASRIEL!
            state.subStage = 'memories';
            state.memoryIndex = 0;
            state.memoryTimer = 0;
            playV55Sfx('music_box');
            callbacks?.playTrack('his_theme');
          }
        }
      }
      break;
    }

    case 'dodge': {
      state.dodgeTimer -= dt;
      const refused = updateBullets(state, dt, input);
      if (refused) return { finished: false };
      if (state.dodgeTimer <= 0) {
        state.bullets = [];
        if (state.phase === 1) {
          state.subStage = 'menu';
          state.flavorText = '* Sua Determinação brilha sob o céu de estrelas.';
        } else {
          if (state.phase2Turn < PHASE2_ATTACK_ORDER.length) {
            const nextAtk = PHASE2_ATTACK_ORDER[state.phase2Turn];
            state.phase2Turn += 1;
            state.dodgeTimer = spawnPhase2Attack(state, nextAtk);
            state.commandGlitch = Math.max(0.15, 0.85 - state.phase2Turn * 0.2);
          } else {
            state.saveUnlocked = true;
            state.commandGlitch = 0;
            state.subStage = 'save_unlock';
            state.stageTimer = 0;
            state.mainIdx = 1;
            playV55Sfx('save_bell');
            state.flavorText = '* Algo dentro do seu coração brilha... AGIR se transformou em SALVAR!';
          }
        }
      }
      break;
    }

    case 'hyper_goner': {
      state.dodgeTimer -= dt;
      // Gently pull SOUL toward vortex center
      state.soulX += (160 - state.soulX) * dt * 0.55;
      const refused = updateBullets(state, dt, input);
      if (refused) return { finished: false };
      if (state.dodgeTimer <= 0) {
        state.hp = Math.max(1, state.hp);
        state.hpDisplay = `${state.hp}`;
        startPhase2Transformation(state, flags, callbacks);
      }
      break;
    }

    case 'refuse':
      state.refuseTimer -= dt;
      if (state.refuseTimer <= 0 || input.confirmPressed) {
        state.subStage = state.phase === 2 && state.saveUnlocked ? 'lost_soul_menu' : 'menu';
        state.stageTimer = 0;
      }
      break;

    case 'save_unlock':
      if (input.confirmPressed || state.stageTimer > 2.4) {
        state.subStage = 'menu';
        state.stageTimer = 0;
      }
      break;

    case 'lost_soul_menu': {
      const def = LOST_SOULS.find((l) => l.id === state.activeSoulId);
      if (!def) {
        state.subStage = 'menu';
        break;
      }
      if (input.upPressed) {
        state.subIdx = (state.subIdx + def.acts.length - 1) % def.acts.length;
        playV55Sfx('cursor');
      }
      if (input.downPressed) {
        state.subIdx = (state.subIdx + 1) % def.acts.length;
        playV55Sfx('cursor');
      }
      if (input.confirmPressed) {
        const act = def.acts[state.subIdx];
        state.activeSoulMessage = act.reply;
        state.activeSoulProgress += 1;
        state.asrielExpr = act.nextExpr;
        playV55Sfx('save_bell');
        if (state.activeSoulProgress >= 3) {
          state.savedMask |= def.bit;
          flags.asrielLostSoulsMask = state.savedMask;
          state.activeSoulMessage = def.savedLine;
          state.subStage = 'lost_soul_saved';
          state.stageTimer = 0;
          callbacks?.saveSilent(flags);
        } else {
          state.dodgeTimer = spawnLostSoulAttack(state, def.id);
          state.subStage = 'lost_soul_dodge';
        }
      }
      break;
    }

    case 'lost_soul_dodge': {
      state.dodgeTimer -= dt;
      const refused = updateBullets(state, dt, input);
      if (refused) return { finished: false };
      if (state.dodgeTimer <= 0) {
        state.bullets = [];
        state.subStage = 'lost_soul_menu';
      }
      break;
    }

    case 'lost_soul_saved':
      if (input.confirmPressed || state.stageTimer > 2.2) {
        state.activeSoulId = null;
        if ((state.savedMask & 15) === 15) {
          state.flavorText = '* Todos voltaram... só falta UMA alma para SALVAR: ASRIEL!';
        } else {
          state.flavorText = '* Mais uma alma brilha de volta! Continue salvando seus amigos!';
        }
        state.subStage = 'menu';
        state.stageTimer = 0;
      }
      break;

    case 'memories':
      state.memoryTimer += dt;
      if (input.confirmPressed || state.memoryTimer >= 2.7) {
        state.memoryTimer = 0;
        state.memoryIndex += 1;
        playV55Sfx('music_box');
        if (state.memoryIndex >= MEMORY_SCENES.length) {
          state.subStage = 'asriel_breakdown';
          state.stageTimer = 0;
          state.asrielExpr = 'crying';
          state.asrielSpeech = 'Para... PARA! Por que você continua vindo até mim?! Eu só queria vencer uma vez...';
        }
      }
      break;

    case 'asriel_breakdown':
      if (input.confirmPressed || state.stageTimer > 3.2) {
        state.subStage = 'final_beam';
        state.stageTimer = 0;
        state.beamPhase = 0;
        state.beamIntensity = 0.2;
        state.finalDecimalIdx = 0;
        state.shatteredButtons = 0;
        playV55Sfx('beam');
      }
      break;

    case 'final_beam': {
      state.beamIntensity = Math.min(1, state.beamIntensity + dt * 0.45);
      // Progressively shatter all 4 command buttons
      state.shatteredButtons = Math.min(4, Math.floor(state.stageTimer / 0.85));
      // Progressively drain HP down to 0.0000000001!
      const targetIdx = Math.min(
        FINAL_DECIMAL_SEQUENCE.length - 1,
        Math.floor(state.stageTimer / 0.45),
      );
      if (targetIdx > state.finalDecimalIdx) {
        state.finalDecimalIdx = targetIdx;
        state.hpDisplay = FINAL_DECIMAL_SEQUENCE[targetIdx];
        if (targetIdx === FINAL_DECIMAL_SEQUENCE.length - 1) {
          state.hp = 1e-10;
        }
      }
      if (state.stageTimer >= 6.0) {
        state.hpDisplay = '0.0000000001';
        state.subStage = 'final_survive';
        state.stageTimer = 0;
        playV55Sfx('save_bell');
      }
      break;
    }

    case 'final_survive':
      if (input.confirmPressed || state.stageTimer > 2.8) {
        state.subStage = 'done';
        flags.asrielLostSoulsMask = 15;
        return { finished: true };
      }
      break;

    case 'done':
      return { finished: true };
  }

  return { finished: false };
}

export function renderAsrielBattle(ctx: CanvasRenderingContext2D, state: AsrielBattleState): void {
  const t = state.totalTime;

  // Dynamic cosmic backdrop (Phase 2 explodes with rainbow nebula!)
  if (state.phase === 2 || state.subStage === 'phase2_transform') {
    const grad = ctx.createLinearGradient(0, 0, 320, 240);
    const hue = (t * 48) % 360;
    grad.addColorStop(0, `hsl(${hue}, 65%, 14%)`);
    grad.addColorStop(0.5, `hsl(${(hue + 90) % 360}, 70%, 10%)`);
    grad.addColorStop(1, `hsl(${(hue + 180) % 360}, 65%, 14%)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 320, 240);
  } else {
    ctx.fillStyle = '#07040e';
    ctx.fillRect(0, 0, 320, 240);
  }

  // Scrolling stars
  for (let i = 0; i < 40; i += 1) {
    const px = (i * 53 + Math.floor(t * (state.phase === 2 ? 32 : 12))) % 320;
    const py = (i * 37) % 190;
    ctx.fillStyle = state.phase === 2 ? 'rgba(255,240,255,0.65)' : 'rgba(200,180,255,0.45)';
    ctx.fillRect(px, py, i % 4 === 0 ? 2 : 1, 1);
  }

  // Memory Cinema Vignettes (6 animated pixel-art scenes!)
  if (state.subStage === 'memories') {
    const scene = MEMORY_SCENES[Math.min(MEMORY_SCENES.length - 1, state.memoryIndex)];
    ctx.fillStyle = 'rgba(0,0,0,0.84)';
    ctx.fillRect(0, 0, 320, 240);
    const colors = ['#ffe478', '#ffad78', '#b88aff', '#3c8d40', '#707080', '#ff6688'];
    const c = colors[state.memoryIndex % colors.length];
    const g = ctx.createRadialGradient(160, 102, 8, 160, 102, 74);
    g.addColorStop(0, `${c}55`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(160, 102, 74, 0, Math.PI * 2);
    ctx.fill();
    drawAsrielChild(ctx, 146, 104, state.memoryIndex >= 3 ? 'crying' : 'happy', t, false, 1.25);
    if (state.memoryIndex === 5) {
      drawSoulHeart(ctx, 182, 102, '#ff2233', 7);
    }
    ctx.fillStyle = '#ffe46b';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(scene.title, 20, 186);
    ctx.fillStyle = '#ffffff';
    ctx.font = '8px monospace';
    ctx.fillText(scene.caption.slice(0, 48), 20, 202);
    if (scene.caption.length > 48) {
      ctx.fillText(scene.caption.slice(48), 20, 214);
    }
    return;
  }

  // Draw Asriel God of Hyperdeath / Angel of Death!
  drawAsrielBoss(
    ctx,
    160,
    56,
    state.phase,
    state.asrielExpr,
    t,
    state.subStage === 'asriel_breakdown' || state.subStage === 'final_beam',
  );

  // Final Rainbow Beam flooding the screen!
  if (state.subStage === 'final_beam' || state.subStage === 'final_survive') {
    const rb = ['#ff55aa', '#ffe04d', '#58f2ff', '#a8ff78', '#b878ff'];
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = rb[(i + Math.floor(t * 14)) % rb.length];
      ctx.globalAlpha = 0.25 + state.beamIntensity * 0.45;
      const w = 12 + state.beamIntensity * 22;
      ctx.fillRect(160 - w * 2 + i * (w * 0.65), 62, w, 130);
    }
    ctx.globalAlpha = 1;
  }

  // Speech bubble
  if (
    state.asrielSpeech &&
    (state.subStage === 'phase1_intro' ||
      state.subStage === 'phase2_transform' ||
      state.subStage === 'phase2_intro' ||
      state.subStage === 'hyper_goner' ||
      state.subStage === 'asriel_breakdown')
  ) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(202, 24, 110, 46);
    ctx.fillStyle = '#120d1c';
    ctx.font = '7px monospace';
    ctx.fillText(state.asrielSpeech.slice(0, 22), 206, 36);
    ctx.fillText(state.asrielSpeech.slice(22, 44), 206, 46);
    ctx.fillText(state.asrielSpeech.slice(44, 66), 206, 56);
  }

  // Battle Box
  const b = state.box;
  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = state.saveUnlocked ? '#ffe04d' : '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x, b.y, b.w, b.h);

  if (state.subStage === 'dodge' || state.subStage === 'hyper_goner' || state.subStage === 'lost_soul_dodge') {
    for (const p of state.bullets) {
      if (p.age < p.delay) continue;
      const telegraph =
        (p.kind === 'lightning' || p.kind === 'beam_wall' || p.kind === 'laser') &&
        p.age < p.delay + 0.34;
      ctx.save();
      ctx.globalAlpha = telegraph ? 0.35 : 1;
      ctx.fillStyle = p.color;
      if (p.w && p.h) {
        ctx.fillRect(p.x, p.y, p.w, p.h);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    const blink = state.soulInvuln > 0 && Math.floor(t * 20) % 2 === 0;
    if (!blink) drawSoulHeart(ctx, state.soulX, state.soulY, '#ff2233', 5);
  } else if (state.subStage === 'refuse') {
    drawSoulHeart(ctx, 160, 142, '#ff2233', 9 + Math.sin(t * 14) * 1.5);
    ctx.fillStyle = '#ffe46b';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(state.flavorText, 64, 170);
  } else if (state.subStage === 'lost_soul_menu' || state.subStage === 'lost_soul_saved') {
    const def = LOST_SOULS.find((l) => l.id === state.activeSoulId);
    if (def) {
      ctx.fillStyle = def.color;
      ctx.font = 'bold 8px monospace';
      ctx.fillText(`${def.name} (${state.activeSoulProgress}/3)`, b.x + 8, b.y + 13);
      if (state.subStage === 'lost_soul_menu') {
        def.acts.forEach((act, idx) => {
          ctx.fillStyle = idx === state.subIdx ? '#ffe04d' : '#ffffff';
          ctx.font = '7px monospace';
          ctx.fillText(`${idx === state.subIdx ? '♥ ' : '  '}${act.label}`, b.x + 8, b.y + 30 + idx * 14);
        });
      } else {
        ctx.fillStyle = '#ffe46b';
        ctx.font = '7px monospace';
        ctx.fillText(state.activeSoulMessage.slice(0, 28), b.x + 8, b.y + 38);
      }
    }
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = '7px monospace';
    ctx.fillText(state.flavorText.slice(0, 28), b.x + 6, b.y + 22);
    ctx.fillText(state.flavorText.slice(28, 56), b.x + 6, b.y + 34);
    ctx.fillText(state.flavorText.slice(56, 84), b.x + 6, b.y + 46);
  }

  // HP Bar (displays exact decimal "0.0000000001" during Final Beam!)
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 8px monospace';
  ctx.fillText(`FRISK  LV 1`, 14, 196);
  ctx.fillStyle = '#ff2233';
  ctx.fillRect(102, 189, 58, 7);
  ctx.fillStyle = '#ffe04d';
  const ratio = Math.max(0, Math.min(1, state.hp / state.maxHp));
  ctx.fillRect(102, 189, 58 * ratio, 7);
  ctx.fillStyle = state.hp < 1 ? '#ff88aa' : '#ffffff';
  ctx.fillText(`HP ${state.hpDisplay}/${state.maxHp}`, 168, 196);

  // Saved Lost Souls dots
  for (let i = 0; i < 4; i += 1) {
    const bit = 1 << i;
    ctx.fillStyle = (state.savedMask & bit) !== 0 ? '#ffe04d' : '#403850';
    ctx.fillRect(280 + i * 8, 189, 5, 5);
  }

  // 4 Command Buttons (shatter progressively during Final Beam!)
  const labels = [
    'LUTAR',
    state.saveUnlocked ? 'SALVAR' : 'AGIR',
    'ITENS',
    'POUPAR',
  ];
  for (let i = 0; i < 4; i += 1) {
    if (i < state.shatteredButtons) continue; // Shattered!
    const bx = 12 + i * 76;
    const by = 204;
    const active = state.mainIdx === i && state.subStage === 'menu';
    const glitchOff = state.commandGlitch > 0 ? Math.sin(t * 45 + i * 3) * state.commandGlitch * 3 : 0;
    const isSaveBtn = i === 1 && state.saveUnlocked;
    ctx.fillStyle = isSaveBtn ? 'rgba(80,60,0,0.9)' : '#0a0612';
    ctx.fillRect(bx + glitchOff, by, 68, 24);
    ctx.strokeStyle = isSaveBtn ? '#ffe44d' : active ? '#ffe04d' : '#ff8c3a';
    ctx.lineWidth = active || isSaveBtn ? 2 : 1;
    ctx.strokeRect(bx + glitchOff, by, 68, 24);
    ctx.fillStyle = isSaveBtn ? '#ffe44d' : active ? '#ffe04d' : '#ff8c3a';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(labels[i], bx + 12 + glitchOff, by + 15);
  }
}
