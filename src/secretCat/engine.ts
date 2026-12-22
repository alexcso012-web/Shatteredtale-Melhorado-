/**
 * Pure controller logic for Shatteredtale's secret "Gato Preto do Criador" encounter.
 * Keeps all rules, round progression, ACT handling, Genocide 0-damage flee,
 * and animation state cleanly isolated and unit-testable.
 */
import { CAT_ROUNDS, getCatRound } from './attacks';
import {
  ASK_CREATOR_REACTIONS,
  BLACK_CAT_ACTS,
  BLACK_CAT_CHECK_TEXT,
  FOOD_REACTIONS,
  GENOCIDE_ACT_RESPONSES,
  GENOCIDE_EXACT_LINE,
  getIntroLines,
  getOutroLines,
  MY_LADY_REACTIONS,
  PET_REACTIONS,
  PLAY_REACTIONS,
  TOTAL_PACIFIST_ROUNDS,
} from './dialogues';
import {
  hasSeenCatForRoute,
  markCatSeenForRoute,
  normalizeRoute,
  StorageLike,
} from './persistence';
import type {
  CatActResult,
  CatBattleState,
  CatBoxRect,
  CatBullet,
  CatRoute,
  CatSeenRegistry,
  RoomLike,
} from './types';

export const SECRET_CAT_GOLD_THRESHOLD = 1000;
export const SECRET_CAT_INTRO_DURATION = 1.05;
export const SECRET_CAT_FLEE_DURATION = 0.85;

export function isEligibleEncounterRoom(room: RoomLike | null | undefined): boolean {
  return Boolean(
    room &&
      Array.isArray(room.encounterPool) &&
      room.encounterPool.length > 0 &&
      typeof room.encounterRate === 'number' &&
      room.encounterRate > 0,
  );
}

/**
 * Activation rule:
 * - Strictly more than 1000G (`gold > 1000`). Exactly 1000G does NOT trigger.
 * - Room normally has random encounters.
 * - Has NOT been encountered yet on this specific route.
 * - When true, activation probability is 100% on the next eligible movement.
 */
export function shouldTriggerCatEncounter(
  gold: number,
  flags: Record<string, unknown> | null | undefined,
  rawRoute: string | null | undefined,
  room: RoomLike | null | undefined,
  storage?: StorageLike | null,
): boolean {
  if (typeof gold !== 'number' || !Number.isFinite(gold) || gold <= SECRET_CAT_GOLD_THRESHOLD) {
    return false;
  }
  if (!isEligibleEncounterRoom(room)) {
    return false;
  }
  const route = normalizeRoute(rawRoute);
  if (hasSeenCatForRoute(route, flags, storage)) {
    return false;
  }
  return true;
}

export function registerCatEncounterStart(
  rawRoute: string | null | undefined,
  flags: Record<string, unknown> | null | undefined,
  storage?: StorageLike | null,
): CatSeenRegistry {
  return markCatSeenForRoute(normalizeRoute(rawRoute), flags, storage);
}

export function createCatBattleState(rawRoute: string | null | undefined): CatBattleState {
  const route = normalizeRoute(rawRoute);
  const intro = getIntroLines(route);
  return {
    route,
    phase: 'intro',
    round: 0,
    introTimer: SECRET_CAT_INTRO_DURATION,
    fleeTimer: 0,
    mood: route === 'genocide' ? 'unimpressed' : 'smug',
    petCount: 0,
    foodCount: 0,
    playCount: 0,
    askCount: 0,
    myLadyCount: 0,
    dodgeAttemptCount: 0,
    heartBurstTimer: 0,
    purrWaveTimer: 0,
    dustPuffs: [],
    pendingSpeechQueue: intro.slice(1),
    postSpeechAction: 'menu',
    lastRoundTitle: '',
    attackPatternTag: '',
    catOffsetX: 118,
    catOffsetY: 0,
    catFacing: 1,
  };
}

export function getInitialCatSpeech(rawRoute: string | null | undefined): string {
  return getIntroLines(normalizeRoute(rawRoute))[0];
}

export function tickCatState(
  state: CatBattleState,
  dt: number,
): 'none' | 'flee_done' {
  const safeDt = Math.max(0, Math.min(0.1, dt));

  if (state.heartBurstTimer > 0) state.heartBurstTimer = Math.max(0, state.heartBurstTimer - safeDt);
  if (state.purrWaveTimer > 0) state.purrWaveTimer = Math.max(0, state.purrWaveTimer - safeDt);

  // Update dust puffs
  for (const p of state.dustPuffs) {
    p.age += safeDt;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
  }
  state.dustPuffs = state.dustPuffs.filter((p) => p.age < p.maxAge);

  // Entrance trotting slide from right into center
  if (state.introTimer > 0) {
    const prev = state.introTimer;
    state.introTimer = Math.max(0, state.introTimer - safeDt);
    const frac = 1 - state.introTimer / SECRET_CAT_INTRO_DURATION;
    const eased = 1 - Math.pow(1 - frac, 3);
    state.catOffsetX = Math.round((1 - eased) * 118);
    state.catOffsetY = state.introTimer > 0 ? Math.round(-Math.abs(Math.sin(frac * Math.PI * 3)) * 5) : 0;
    state.catFacing = 1;
    if (Math.floor(prev * 12) !== Math.floor(state.introTimer * 12) && state.introTimer > 0.1) {
      state.dustPuffs.push({
        x: 160 + state.catOffsetX + 14,
        y: 79,
        vx: 14,
        vy: -6,
        age: 0,
        maxAge: 0.42,
      });
    }
  } else if (state.phase !== 'genocide_flee') {
    state.catOffsetX = 0;
    state.catOffsetY = 0;
  }

  // Genocide animated flee sprint right off-screen!
  if (state.phase === 'genocide_flee') {
    const prev = state.fleeTimer;
    state.fleeTimer += safeDt;
    const frac = Math.min(1, state.fleeTimer / SECRET_CAT_FLEE_DURATION);
    // Tiny windup hop then super-fast zoom off-screen right
    if (frac < 0.22) {
      const hop = frac / 0.22;
      state.catFacing = -1;
      state.catOffsetX = -Math.round(hop * 8);
      state.catOffsetY = -Math.round(Math.sin(hop * Math.PI) * 11);
    } else {
      const run = (frac - 0.22) / 0.78;
      const eased = run * run;
      state.catFacing = -1;
      state.catOffsetX = Math.round(-8 + eased * 210);
      state.catOffsetY = -Math.round(Math.abs(Math.sin(run * Math.PI * 4)) * 7);
    }
    state.mood = 'fleeing';
    if (Math.floor(prev * 18) !== Math.floor(state.fleeTimer * 18)) {
      state.dustPuffs.push({
        x: 160 + state.catOffsetX - 10,
        y: 78 + state.catOffsetY,
        vx: -24,
        vy: -8,
        age: 0,
        maxAge: 0.45,
      });
    }
    if (state.fleeTimer >= SECRET_CAT_FLEE_DURATION) {
      state.phase = 'done';
      return 'flee_done';
    }
  }

  return 'none';
}

export function handleCatAct(state: CatBattleState, actId: string): CatActResult {
  if (state.route === 'genocide') {
    const res = GENOCIDE_ACT_RESPONSES[actId] ?? GENOCIDE_ACT_RESPONSES.check;
    if (actId === 'my_lady') {
      const ladyLine = MY_LADY_REACTIONS[state.myLadyCount % MY_LADY_REACTIONS.length];
      state.myLadyCount += 1;
      state.heartBurstTimer = 2.6;
      state.mood = 'my_lady';
      return {
        ...ladyLine,
        messageText: `* Mesmo aqui, o botão "My Lady" funciona.\n${ladyLine.messageText}`,
      };
    }
    state.mood = res.mood;
    return res;
  }

  switch (actId) {
    case 'check':
      return {
        messageText: BLACK_CAT_CHECK_TEXT,
        speech: 'Checando minha ficha? Vai aparecer só "gata comum" mesmo.',
        mood: 'smug',
        flavorText: '* Ela balança a cauda orgulhosa dos próprios atributos misteriosos.',
      };
    case 'pet': {
      const res = PET_REACTIONS[Math.min(PET_REACTIONS.length - 1, state.petCount)];
      state.petCount += 1;
      state.mood = res.mood;
      if (res.triggerPurr) state.purrWaveTimer = 2.4;
      return res;
    }
    case 'food': {
      const res = FOOD_REACTIONS[Math.min(FOOD_REACTIONS.length - 1, state.foodCount)];
      state.foodCount += 1;
      state.mood = res.mood;
      if (res.triggerPurr) state.purrWaveTimer = 2.2;
      return res;
    }
    case 'my_lady': {
      // Repeatable forever with rotating affectionate variations explicitly addressed to My Lady
      const res = MY_LADY_REACTIONS[state.myLadyCount % MY_LADY_REACTIONS.length];
      state.myLadyCount += 1;
      state.mood = 'my_lady';
      state.heartBurstTimer = 3.0;
      if (res.triggerPurr) state.purrWaveTimer = 2.6;
      return res;
    }
    case 'play': {
      const res = PLAY_REACTIONS[state.playCount % PLAY_REACTIONS.length];
      state.playCount += 1;
      state.mood = res.mood;
      return res;
    }
    case 'ask_creator': {
      const res = ASK_CREATOR_REACTIONS[state.askCount % ASK_CREATOR_REACTIONS.length];
      state.askCount += 1;
      state.mood = res.mood;
      return res;
    }
    default:
      return {
        messageText: '* A Gata Preta pisca lentamente para você.',
        speech: 'Miau?',
        mood: 'normal',
        flavorText: '* Ela parece curiosa.',
      };
  }
}

export interface CatFightOutcome {
  damage: 0;
  speech: string;
  mood: CatBattleState['mood'];
  triggerGenocideLine: boolean;
  messageText: string;
}

export function handleCatFightAttempt(state: CatBattleState): CatFightOutcome {
  if (state.route === 'genocide') {
    state.phase = 'genocide_line';
    state.mood = 'unimpressed';
    state.pendingSpeechQueue = [];
    state.postSpeechAction = 'genocide_flee';
    return {
      damage: 0,
      speech: GENOCIDE_EXACT_LINE,
      mood: 'unimpressed',
      triggerGenocideLine: true,
      messageText: '* 0 de dano. A Gata Preta permanece completamente ilesa.',
    };
  }

  state.dodgeAttemptCount += 1;
  state.mood = 'smug';
  return {
    damage: 0,
    speech:
      state.dodgeAttemptCount === 1
        ? 'Ei! Sem bater em gato! Essa aqui é protegida pelos bastidores.'
        : 'Ainda tentando? Nem adianta, meu pelo é blindado contra botão LUTAR.',
    mood: 'smug',
    triggerGenocideLine: false,
    messageText: '* A gata desvia com preguiça felina. 0 de dano.',
  };
}

export function prepareCatRoundAttack(
  state: CatBattleState,
  box: CatBoxRect,
): {
  roundNumber: number;
  title: string;
  duration: number;
  speech: string;
  flavor: string;
  bullets: CatBullet[];
} {
  const spec = getCatRound(state.round);
  state.mood = 'attacking';
  state.lastRoundTitle = spec.title;
  state.attackPatternTag = `ROUND ${spec.round}/${TOTAL_PACIFIST_ROUNDS}: ${spec.title}`;
  return {
    roundNumber: spec.round,
    title: spec.title,
    duration: spec.duration,
    speech: spec.speech,
    flavor: spec.flavor,
    bullets: spec.buildBullets(box),
  };
}

export function completeCatRound(state: CatBattleState): {
  battleRoundsComplete: boolean;
  outroLines: string[];
  flavorText: string;
} {
  state.round = Math.min(TOTAL_PACIFIST_ROUNDS, state.round + 1);
  if (state.round >= TOTAL_PACIFIST_ROUNDS) {
    state.phase = 'outro';
    state.mood = 'tired';
    const outroLines = getOutroLines(state.route);
    state.pendingSpeechQueue = outroLines.slice(1);
    state.postSpeechAction = 'spare_ready';
    return {
      battleRoundsComplete: true,
      outroLines,
      flavorText: '* A Gata Preta se espreguiça depois dos 12 rounds. Ela está pronta para ser poupada!',
    };
  }
  state.mood = 'normal';
  return {
    battleRoundsComplete: false,
    outroLines: [],
    flavorText: `* Round ${state.round}/${TOTAL_PACIFIST_ROUNDS} completo! Próximo: ${CAT_ROUNDS[state.round].title}.`,
  };
}

export function startGenocideFlee(state: CatBattleState): void {
  state.phase = 'genocide_flee';
  state.fleeTimer = 0;
  state.mood = 'fleeing';
  state.catFacing = -1;
}

export function getCatActsForBattle(): typeof BLACK_CAT_ACTS {
  return BLACK_CAT_ACTS;
}

export function getCatBattleHudLabel(state: CatBattleState, spareable: boolean): string {
  if (state.route === 'genocide') return 'GATA PRETA';
  if (spareable || state.round >= TOTAL_PACIFIST_ROUNDS) return 'POUPÁVEL!';
  return `ROUND ${Math.min(TOTAL_PACIFIST_ROUNDS, state.round + 1)}/${TOTAL_PACIFIST_ROUNDS}`;
}
