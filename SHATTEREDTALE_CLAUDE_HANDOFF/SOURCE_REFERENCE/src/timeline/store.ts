/**
 * Persistent Timeline History, Route-Completion Reset & Character Memory Store.
 *
 * Isolation & memory rules:
 * - Stored strictly under `localStorage["shatteredtale_timeline_memory_v1"]` —
 *   NEVER overwrites real save slots or battle logic.
 * - Regular loading of a SAVE file NEVER counts as a Reset.
 * - Route-completion Reset (and manual Reset) archives the timeline into `timelines[]`,
 *   updates persistent menu unlocks, wipes conscious memories of Blue / Flowey / Gaster
 *   back to baseline, and preserves Chara's full memories across every timeline.
 */
import {
  ALL_CHARACTER_UNLOCK_IDS,
  type CharacterUnlockId,
  type GameFlagsLike,
  type GameStatsLike,
  type MenuStage,
  type MenuViewState,
  type RouteOutcome,
  type TimelineSnapshot,
  type TimelineStoreData,
} from './types';

export const TIMELINE_STORAGE_KEY = 'shatteredtale_timeline_memory_v1';

const BOSS_OUTCOME_FIELDS: ReadonlyArray<{ id: string; flag: string; label: string }> = [
  { id: 'toriel_boss', flag: 'torielOutcome', label: 'Toriel' },
  { id: 'zack_boss', flag: 'zackOutcome', label: 'Zack' },
  { id: 'undyne_boss', flag: 'undyneOutcome', label: 'Undyne' },
  { id: 'royal_guards', flag: 'rgOutcome', label: 'Guarda Real' },
  { id: 'muffet_boss', flag: 'muffetOutcome', label: 'Muffet' },
  { id: 'mettaton_boss', flag: 'mettatonOutcome', label: 'Mettaton' },
  { id: 'asgore_boss', flag: 'asgoreOutcome', label: 'Asgore' },
];

export function createEmptyUnlocks(): Record<CharacterUnlockId, boolean> {
  return {
    flowey: false,
    toriel: false,
    napstablook: false,
    zack: false,
    blue: false,
    undyne: false,
    muffet: false,
    alphys: false,
    mettaton: false,
    asgore: false,
    asriel: false,
    gaster: false,
  };
}

export function createDefaultStore(): TimelineStoreData {
  return {
    version: 1,
    resetCount: 0,
    currentDeaths: {},
    currentGenocidePeak: 0,
    currentGenocideEntered: false,
    timelines: [],
    menuUnlocks: createEmptyUnlocks(),
    truePacifistCleared: false,
    lastCompletedRoute: null,
    memories: {
      blue: { aware: false, resetCountSeen: 0, dejaVuLevel: 0, wipedAtReset: 0 },
      flowey: { aware: false, resetCountSeen: 0, dejaVuLevel: 0, wipedAtReset: 0 },
      gaster: { aware: false, resetCountSeen: 0, dejaVuLevel: 0, wipedAtReset: 0 },
      chara: {
        aware: true,
        rememberedTimelines: 0,
        totalKillsRemembered: 0,
        genocidesCompleted: 0,
        abortedGenocides: 0,
        killedBossesEver: [],
        sparedAllEver: false,
        lastRouteRemembered: null,
      },
    },
    lastUpdatedAt: 0,
  };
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

export function loadTimelineStore(): TimelineStoreData {
  const ls = getStorage();
  if (!ls) return createDefaultStore();
  try {
    const raw = ls.getItem(TIMELINE_STORAGE_KEY);
    if (!raw) return createDefaultStore();
    const parsed = JSON.parse(raw) as Partial<TimelineStoreData>;
    const base = createDefaultStore();
    const unlocks = createEmptyUnlocks();
    if (parsed.menuUnlocks && typeof parsed.menuUnlocks === 'object') {
      for (const id of ALL_CHARACTER_UNLOCK_IDS) {
        unlocks[id] = Boolean(parsed.menuUnlocks[id]);
      }
    }
    const timelines = Array.isArray(parsed.timelines) ? parsed.timelines.slice(-50) : [];
    const mem = parsed.memories;
    return {
      version: 1,
      resetCount: Math.max(0, Math.floor(Number(parsed.resetCount) || 0)),
      currentDeaths:
        parsed.currentDeaths && typeof parsed.currentDeaths === 'object' ? { ...parsed.currentDeaths } : {},
      currentGenocidePeak: Math.max(0, Math.floor(Number(parsed.currentGenocidePeak) || 0)),
      currentGenocideEntered: Boolean(parsed.currentGenocideEntered),
      timelines,
      menuUnlocks: unlocks,
      truePacifistCleared: Boolean(parsed.truePacifistCleared),
      lastCompletedRoute: (parsed.lastCompletedRoute as RouteOutcome | null) ?? null,
      memories: {
        blue: {
          aware: Boolean(mem?.blue?.aware),
          resetCountSeen: Math.max(0, Math.floor(Number(mem?.blue?.resetCountSeen) || 0)),
          dejaVuLevel: Math.max(0, Math.floor(Number(mem?.blue?.dejaVuLevel) || 0)),
          wipedAtReset: Math.max(0, Math.floor(Number(mem?.blue?.wipedAtReset) || 0)),
        },
        flowey: {
          aware: Boolean(mem?.flowey?.aware),
          resetCountSeen: Math.max(0, Math.floor(Number(mem?.flowey?.resetCountSeen) || 0)),
          dejaVuLevel: Math.max(0, Math.floor(Number(mem?.flowey?.dejaVuLevel) || 0)),
          wipedAtReset: Math.max(0, Math.floor(Number(mem?.flowey?.wipedAtReset) || 0)),
        },
        gaster: {
          aware: Boolean(mem?.gaster?.aware),
          resetCountSeen: Math.max(0, Math.floor(Number(mem?.gaster?.resetCountSeen) || 0)),
          dejaVuLevel: Math.max(0, Math.floor(Number(mem?.gaster?.dejaVuLevel) || 0)),
          wipedAtReset: Math.max(0, Math.floor(Number(mem?.gaster?.wipedAtReset) || 0)),
        },
        chara: {
          aware: true,
          rememberedTimelines: Math.max(0, Math.floor(Number(mem?.chara?.rememberedTimelines) || timelines.length)),
          totalKillsRemembered: Math.max(0, Math.floor(Number(mem?.chara?.totalKillsRemembered) || 0)),
          genocidesCompleted: Math.max(0, Math.floor(Number(mem?.chara?.genocidesCompleted) || 0)),
          abortedGenocides: Math.max(0, Math.floor(Number(mem?.chara?.abortedGenocides) || 0)),
          killedBossesEver: Array.isArray(mem?.chara?.killedBossesEver)
            ? Array.from(new Set(mem.chara.killedBossesEver.map(String)))
            : [],
          sparedAllEver: Boolean(mem?.chara?.sparedAllEver),
          lastRouteRemembered: (mem?.chara?.lastRouteRemembered as RouteOutcome | null) ?? null,
        },
      },
      lastUpdatedAt: Number(parsed.lastUpdatedAt) || 0,
    };
  } catch {
    return createDefaultStore();
  }
}

export function saveTimelineStore(store: TimelineStoreData): void {
  store.lastUpdatedAt = Date.now();
  const ls = getStorage();
  if (!ls) return;
  try {
    ls.setItem(TIMELINE_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors safely
  }
}

function asStr(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

function asNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}

function asBool(v: unknown): boolean {
  return Boolean(v);
}

/**
 * Evaluates Shatteredtale's REAL narrative flags to decide which characters
 * belong on the living main menu. Merely encountering a boss does NOT unlock
 * them (except Flowey, whose iconic Undertale slot appears after meeting him).
 */
export function computeMenuUnlocksFromFlags(flags: GameFlagsLike): Record<CharacterUnlockId, boolean> {
  const zackSpared = asStr(flags.zackOutcome) === 'spared';
  const undyneSpared = asStr(flags.undyneOutcome) === 'spared';
  return {
    flowey: asBool(flags.floweyMet),
    toriel: asStr(flags.torielOutcome) === 'spared',
    napstablook: asStr(flags.napstablookOutcome) === 'spared',
    zack: zackSpared,
    blue:
      zackSpared &&
      (asBool(flags.grillbysVisited) ||
        asBool(flags.brothersHouseVisited) ||
        asBool(flags.hlBlueWalkDone) ||
        asBool(flags.blueUndyneDateDone)),
    undyne: undyneSpared,
    muffet: asStr(flags.muffetOutcome) === 'spared',
    alphys:
      asBool(flags.alphysDateRecruited) ||
      asBool(flags.blueUndyneDateDone) ||
      asBool(flags.trueLabCompleted),
    mettaton: asStr(flags.mettatonOutcome) === 'spared',
    asgore:
      asStr(flags.asgoreOutcome) === 'spared' ||
      asBool(flags.asrielBattleDone) ||
      asBool(flags.barrierBroken),
    asriel: asBool(flags.asrielBattleDone) || asBool(flags.barrierBroken),
    gaster: asBool(flags.gasterChessSeen),
  };
}

/** Merges newly earned character unlocks into persistent storage without revoking prior unlocks. */
export function syncProgressToMenuUnlocks(flags: GameFlagsLike): TimelineStoreData {
  const store = loadTimelineStore();
  const next = computeMenuUnlocksFromFlags(flags);
  let changed = false;
  for (const id of ALL_CHARACTER_UNLOCK_IDS) {
    if (next[id] && !store.menuUnlocks[id]) {
      store.menuUnlocks[id] = true;
      changed = true;
    }
  }
  const tracked = trackGenocideSignal(store, flags);
  if (changed || tracked) saveTimelineStore(store);
  return store;
}

function trackGenocideSignal(store: TimelineStoreData, flags: GameFlagsLike): boolean {
  const kills = asNum(flags.killsCount);
  const act5 = asStr(flags.act5Route);
  let changed = false;
  if (kills > store.currentGenocidePeak) {
    store.currentGenocidePeak = kills;
    changed = true;
  }
  // Signals that the player genuinely started pursuing a Genocide run in this timeline
  const entered =
    act5 === 'genocide' ||
    asBool(flags.genocideRuinsCleared) ||
    asBool(flags.genocideSnowdinCleared) ||
    asNum(flags.killsRuins) >= 6 ||
    asNum(flags.killsSnowdin) >= 6 ||
    asNum(flags.killsWaterfall) >= 6 ||
    kills >= 8;
  if (entered && !store.currentGenocideEntered) {
    store.currentGenocideEntered = true;
    changed = true;
  }
  return changed;
}

export function trackCurrentRunFlags(flags: GameFlagsLike): void {
  syncProgressToMenuUnlocks(flags);
}

/** Records a player death against an enemy/boss during the active timeline. */
export function recordBattleDeath(enemyId: string): void {
  if (!enemyId) return;
  const store = loadTimelineStore();
  store.currentDeaths[enemyId] = (store.currentDeaths[enemyId] ?? 0) + 1;
  saveTimelineStore(store);
}

/** Builds a rich, non-redundant archive snapshot from Shatteredtale's existing flags. */
export function buildTimelineSnapshot(
  store: TimelineStoreData,
  flags: GameFlagsLike,
  stats: GameStatsLike,
  playTimeSeconds: number,
  routeOutcome: RouteOutcome,
  options?: { neutralEndingId?: string; manualReset?: boolean },
): TimelineSnapshot {
  const sparedBosses: string[] = [];
  const killedBosses: string[] = [];
  for (const b of BOSS_OUTCOME_FIELDS) {
    const out = asStr(flags[b.flag]);
    if (out === 'spared') sparedBosses.push(b.id);
    else if (out === 'killed') killedBosses.push(b.id);
  }
  if (asStr(flags.napstablookOutcome) === 'spared') sparedBosses.push('napstablook');

  const befriended: string[] = [];
  if (asStr(flags.torielOutcome) === 'spared') befriended.push('toriel');
  if (asStr(flags.zackOutcome) === 'spared') befriended.push('zack');
  if (asBool(flags.grillbysVisited) || asBool(flags.hlBlueWalkDone) || asBool(flags.blueUndyneDateDone)) {
    befriended.push('blue');
  }
  if (asBool(flags.wfUndyneHouseBondGranted) || asStr(flags.undyneOutcome) === 'spared') befriended.push('undyne');
  if (asBool(flags.alphysDateRecruited) || asBool(flags.blueUndyneDateDone)) befriended.push('alphys');
  if (asBool(flags.asrielBattleDone)) befriended.push('asriel');

  const totalKills = asNum(flags.killsCount);
  const bossKills = killedBosses.length;
  const commonKills = Math.max(0, totalKills - bossKills);
  const sparesCount = asNum(flags.sparesCount);

  const genocideCompleted = routeOutcome === 'genocide';
  const pacifistCompleted = routeOutcome === 'true_pacifist';
  const neutralCompleted = routeOutcome === 'neutral';
  const genocideAttempted =
    genocideCompleted ||
    store.currentGenocideEntered ||
    asStr(flags.act5Route) === 'genocide' ||
    totalKills >= 8 ||
    (options?.manualReset === true && totalKills >= 5);
  const genocideAborted = genocideAttempted && !genocideCompleted;
  const sparedAll = totalKills === 0 && (sparesCount > 0 || sparedBosses.length > 0 || pacifistCompleted);

  return {
    timelineNumber: store.timelines.length + 1,
    timestamp: Date.now(),
    routeOutcome,
    neutralEndingId: options?.neutralEndingId,
    playTimeSeconds: Math.max(0, Math.round(playTimeSeconds || 0)),
    lv: Math.max(1, asNum(stats.lv) || 1),
    sparesCount,
    commonKills,
    bossKills,
    totalKills,
    sparedAll,
    sparedBosses,
    killedBosses,
    befriended: Array.from(new Set(befriended)),
    genocideAttempted,
    genocideAborted,
    genocideCompleted,
    pacifistCompleted,
    neutralCompleted,
    bossDeaths: { ...store.currentDeaths },
    floweyEndChoice: asStr(flags.floweyEndChoice) || 'none',
    asgorePlayerChoice: asStr(flags.asgorePlayerChoice) || 'none',
    manualReset: Boolean(options?.manualReset),
  };
}

/**
 * Resets Blue, Flowey, and W.D. Gaster conscious memories to baseline while
 * KEEPING the archive (`store.timelines[]`) and Chara's full memories intact.
 */
function applyCharacterMemoryRules(store: TimelineStoreData, snap: TimelineSnapshot): void {
  const nextReset = store.resetCount;
  // Blue, Flowey & Gaster MUST return to baseline conscious memory on route-completion Reset
  store.memories.blue = { aware: false, resetCountSeen: 0, dejaVuLevel: 0, wipedAtReset: nextReset };
  store.memories.flowey = { aware: false, resetCountSeen: 0, dejaVuLevel: 0, wipedAtReset: nextReset };
  store.memories.gaster = { aware: false, resetCountSeen: 0, dejaVuLevel: 0, wipedAtReset: nextReset };

  // Chara ALWAYS retains FULL memory across every Reset!
  const chara = store.memories.chara;
  chara.aware = true;
  chara.rememberedTimelines = store.timelines.length;
  chara.totalKillsRemembered += snap.totalKills;
  if (snap.genocideCompleted) chara.genocidesCompleted += 1;
  if (snap.genocideAborted) chara.abortedGenocides += 1;
  if (snap.sparedAll) chara.sparedAllEver = true;
  chara.killedBossesEver = Array.from(new Set([...chara.killedBossesEver, ...snap.killedBosses]));
  chara.lastRouteRemembered = snap.routeOutcome;
}

/**
 * Called ONLY when the player completes a route ending and initiates a new timeline
 * (or hits Reset on the Main Menu). Loading a normal SAVE NEVER invokes this!
 */
export function performRouteCompletionReset(
  flags: GameFlagsLike,
  stats: GameStatsLike,
  playTimeSeconds: number,
  routeOutcome: RouteOutcome,
  options?: { neutralEndingId?: string; manualReset?: boolean },
): TimelineStoreData {
  const store = loadTimelineStore();
  // Persist any characters unlocked right up through the end of the run
  const earnedUnlocks = computeMenuUnlocksFromFlags(flags);
  for (const id of ALL_CHARACTER_UNLOCK_IDS) {
    if (earnedUnlocks[id]) store.menuUnlocks[id] = true;
  }
  trackGenocideSignal(store, flags);

  const hasRunActivity =
    routeOutcome !== 'incomplete' ||
    asNum(flags.killsCount) > 0 ||
    asNum(flags.sparesCount) > 0 ||
    asBool(flags.floweyMet) ||
    playTimeSeconds > 15;

  if (hasRunActivity) {
    const snap = buildTimelineSnapshot(store, flags, stats, playTimeSeconds, routeOutcome, options);
    store.timelines.push(snap);
    if (store.timelines.length > 50) store.timelines = store.timelines.slice(-50);
    store.resetCount += 1;
    if (routeOutcome === 'true_pacifist') {
      store.truePacifistCleared = true;
      store.lastCompletedRoute = 'true_pacifist';
    } else if (routeOutcome === 'neutral' || routeOutcome === 'genocide') {
      store.lastCompletedRoute = routeOutcome;
    }
    applyCharacterMemoryRules(store, snap);
  }

  // Clear per-run death counters & genocide tracker for the new timeline
  store.currentDeaths = {};
  store.currentGenocidePeak = 0;
  store.currentGenocideEntered = false;
  saveTimelineStore(store);
  return store;
}

/** Convenience helper for manual Reset button from the Main Menu. */
export function performManualReset(
  flags: GameFlagsLike,
  stats: GameStatsLike,
  playTimeSeconds: number,
): TimelineStoreData {
  const routeHint: RouteOutcome =
    asBool(flags.genocideCompleted)
      ? 'genocide'
      : asBool(flags.barrierBroken) && asBool(flags.act5Completed)
        ? 'true_pacifist'
        : asBool(flags.act5Completed) && (asStr(flags.act5Route) === 'true_pacifist' || asStr(flags.act5Route) === 'neutral' || asStr(flags.act5Route) === 'genocide')
          ? (asStr(flags.act5Route) as RouteOutcome)
          : 'incomplete';
  return performRouteCompletionReset(flags, stats, playTimeSeconds, routeHint, {
    manualReset: routeHint === 'incomplete',
  });
}

export function getMenuUnlockCount(store = loadTimelineStore()): number {
  let count = 0;
  for (const id of ALL_CHARACTER_UNLOCK_IDS) {
    if (store.menuUnlocks[id]) count += 1;
  }
  return count;
}

/**
 * Computes Undertale-style musical layer stage (0..6):
 * 0 = minimal melody + snare
 * 1 = + bassline (Flowey met)
 * 2 = + piano harmony (Toriel or Napstablook spared)
 * 3 = + second square + percussion (Zack / Blue befriended)
 * 4 = + sustained strings + claves (Undyne / Muffet spared)
 * 5 = + glockenspiel bells + deep bass (Alphys / Mettaton / Gaster)
 * 6 = Full Ensemble ("Menu Full" — True Pacifist cleared or 9+ cast gathered!)
 */
export function getMenuMusicStage(store = loadTimelineStore()): MenuStage {
  const u = store.menuUnlocks;
  const count = getMenuUnlockCount(store);
  if (store.truePacifistCleared || count >= 9 || u.asriel) return 6;
  if (u.alphys || u.mettaton || u.gaster || count >= 7) return 5;
  if (u.undyne || u.muffet || count >= 5) return 4;
  if (u.zack || u.blue || count >= 3) return 3;
  if (u.toriel || u.napstablook) return 2;
  if (u.flowey) return 1;
  return 0;
}

export function getMenuViewState(): MenuViewState {
  const store = loadTimelineStore();
  return {
    unlocks: { ...store.menuUnlocks },
    unlockCount: getMenuUnlockCount(store),
    musicStage: getMenuMusicStage(store),
    truePacifistCleared: store.truePacifistCleared,
    lastCompletedRoute: store.lastCompletedRoute,
    resetCount: store.resetCount,
    hasHistory: store.timelines.length > 0,
  };
}
