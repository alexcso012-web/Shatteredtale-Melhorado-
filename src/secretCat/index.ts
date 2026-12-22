/**
 * Shatteredtale Secret Encounter — "O Gato Preto do Criador" entrypoint.
 * Attaches `window.__ST_SECRET_CAT__` with clean, isolated hooks so existing
 * rooms, battles, economy, and routes remain 100% untouched.
 */
import { CAT_ROUNDS, getCatRound } from './attacks';
import {
  BLACK_CAT_ACTS,
  BLACK_CAT_CHECK_TEXT,
  GENOCIDE_EXACT_LINE,
  MY_LADY_REACTIONS,
  TOTAL_PACIFIST_ROUNDS,
} from './dialogues';
import {
  completeCatRound,
  createCatBattleState,
  getCatActsForBattle,
  getCatBattleHudLabel,
  getInitialCatSpeech,
  handleCatAct,
  handleCatFightAttempt,
  isEligibleEncounterRoom,
  prepareCatRoundAttack,
  registerCatEncounterStart,
  SECRET_CAT_FLEE_DURATION,
  SECRET_CAT_GOLD_THRESHOLD,
  SECRET_CAT_INTRO_DURATION,
  shouldTriggerCatEncounter,
  startGenocideFlee,
  tickCatState,
} from './engine';
import {
  hasSeenCatForRoute,
  markCatSeenForRoute,
  normalizeRoute,
  readSeenRegistry,
  ROUTE_FLAG_KEYS,
  SECRET_CAT_STORAGE_KEY,
  syncFlagsIntoRegistry,
  syncSeenFlagsToObject,
} from './persistence';
import { drawBlackCatSprite, drawCatBackdrop, drawCatBullet } from './sprites';
import type { CatBattleState, CatBoxRect, CatBullet, CatRoute, RoomLike } from './types';

export interface STSecretCatAPI {
  version: string;
  enemyId: 'black_cat';
  enemyName: string;
  goldThreshold: number;
  totalRounds: number;
  genocideExactLine: string;
  storageKey: string;
  routeFlagKeys: typeof ROUTE_FLAG_KEYS;
  acts: typeof BLACK_CAT_ACTS;
  checkText: string;
  shouldTriggerEncounter: (
    gold: number,
    flags: Record<string, unknown> | null | undefined,
    route: string | null | undefined,
    room: RoomLike | null | undefined,
  ) => boolean;
  registerEncounterStart: (
    route: string | null | undefined,
    flags: Record<string, unknown> | null | undefined,
  ) => ReturnType<typeof registerCatEncounterStart>;
  hasSeenForRoute: (
    route: string | null | undefined,
    flags?: Record<string, unknown> | null,
  ) => boolean;
  syncSeenFlagsToObject: (flags: Record<string, unknown>) => void;
  syncFlagsIntoRegistry: (flags: Record<string, unknown> | null | undefined) => void;
  readSeenRegistry: () => ReturnType<typeof readSeenRegistry>;
  createBattleState: (route: string | null | undefined) => CatBattleState;
  getInitialSpeech: (route: string | null | undefined) => string;
  tickState: typeof tickCatState;
  handleAct: typeof handleCatAct;
  handleFightAttempt: typeof handleCatFightAttempt;
  prepareRoundAttack: (state: CatBattleState, box: CatBoxRect) => ReturnType<typeof prepareCatRoundAttack>;
  completeRound: typeof completeCatRound;
  startGenocideFlee: typeof startGenocideFlee;
  getHudLabel: typeof getCatBattleHudLabel;
  drawBackdrop: typeof drawCatBackdrop;
  drawSprite: (
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
    t: number,
    state: CatBattleState,
  ) => void;
  drawBullet: (ctx: CanvasRenderingContext2D, b: CatBullet, t: number) => void;
  getEnemyDef: () => {
    id: 'black_cat';
    name: string;
    hp: number;
    maxHp: number;
    atk: number;
    def: number;
    xpReward: number;
    goldReward: number;
    checkText: string;
    flavorTexts: string[];
    acts: ReadonlyArray<{ id: string; name: string }>;
    fleeable: boolean;
  };
}

export const STSecretCat: STSecretCatAPI = {
  version: '1.0-secret-black-cat',
  enemyId: 'black_cat',
  enemyName: 'Gata Preta',
  goldThreshold: SECRET_CAT_GOLD_THRESHOLD,
  totalRounds: TOTAL_PACIFIST_ROUNDS,
  genocideExactLine: GENOCIDE_EXACT_LINE,
  storageKey: SECRET_CAT_STORAGE_KEY,
  routeFlagKeys: ROUTE_FLAG_KEYS,
  acts: BLACK_CAT_ACTS,
  checkText: BLACK_CAT_CHECK_TEXT,
  shouldTriggerEncounter: (gold, flags, route, room) =>
    shouldTriggerCatEncounter(gold, flags, route, room),
  registerEncounterStart: (route, flags) => registerCatEncounterStart(route, flags),
  hasSeenForRoute: (route, flags) => hasSeenCatForRoute(normalizeRoute(route), flags),
  syncSeenFlagsToObject: (flags) => syncSeenFlagsToObject(flags),
  syncFlagsIntoRegistry: (flags) => {
    syncFlagsIntoRegistry(flags);
  },
  readSeenRegistry: () => readSeenRegistry(),
  createBattleState: (route) => createCatBattleState(route),
  getInitialSpeech: (route) => getInitialCatSpeech(route),
  tickState: tickCatState,
  handleAct: handleCatAct,
  handleFightAttempt: handleCatFightAttempt,
  prepareRoundAttack: (state, box) => prepareCatRoundAttack(state, box),
  completeRound: completeCatRound,
  startGenocideFlee,
  getHudLabel: getCatBattleHudLabel,
  drawBackdrop: drawCatBackdrop,
  drawSprite: (ctx, baseX, baseY, t, state) => {
    drawBlackCatSprite(
      ctx,
      baseX + state.catOffsetX,
      baseY + state.catOffsetY,
      t,
      state.mood,
      state.catFacing,
      state.heartBurstTimer,
      state.purrWaveTimer,
      state.dustPuffs,
    );
  },
  drawBullet: (ctx, b, t) => drawCatBullet(ctx, b, t),
  getEnemyDef: () => ({
    id: 'black_cat',
    name: 'Gata Preta',
    hp: 999,
    maxHp: 999,
    atk: 0,
    def: 999,
    xpReward: 0,
    goldReward: 0,
    checkText: BLACK_CAT_CHECK_TEXT,
    flavorTexts: [
      '* Uma gata preta comum observa você com olhos dourados.',
      '* Ela parece confortavelmente em casa nos bastidores do jogo.',
      '* O som de um ronronar suave mistura-se com a música.',
    ],
    acts: getCatActsForBattle().map((a) => ({ id: a.id, name: a.name })),
    fleeable: false,
  }),
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_SECRET_CAT__: STSecretCatAPI }).__ST_SECRET_CAT__ = STSecretCat;
}

export {
  BLACK_CAT_ACTS,
  CAT_ROUNDS,
  GENOCIDE_EXACT_LINE,
  getCatRound,
  isEligibleEncounterRoom,
  markCatSeenForRoute,
  MY_LADY_REACTIONS,
  SECRET_CAT_FLEE_DURATION,
  SECRET_CAT_INTRO_DURATION,
  TOTAL_PACIFIST_ROUNDS,
};
export type { CatBattleState, CatBoxRect, CatBullet, CatRoute, RoomLike };
