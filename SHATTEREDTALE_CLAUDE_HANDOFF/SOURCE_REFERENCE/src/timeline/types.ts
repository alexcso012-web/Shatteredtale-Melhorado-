/**
 * Shatteredtale — Dynamic Main Menu, Reset Timeline History & Character Memory Types.
 *
 * Strictly isolated from gameplay save slots inside
 * `localStorage["shatteredtale_timeline_memory_v1"]` so route-completion Resets
 * never accidentally wipe timeline archives or menu progression.
 */

export type RouteOutcome = 'true_pacifist' | 'neutral' | 'genocide' | 'incomplete';

export type CharacterUnlockId =
  | 'flowey'
  | 'toriel'
  | 'napstablook'
  | 'zack'
  | 'blue'
  | 'undyne'
  | 'muffet'
  | 'alphys'
  | 'mettaton'
  | 'asgore'
  | 'asriel'
  | 'gaster';

export const ALL_CHARACTER_UNLOCK_IDS: readonly CharacterUnlockId[] = [
  'flowey',
  'toriel',
  'napstablook',
  'zack',
  'blue',
  'undyne',
  'muffet',
  'alphys',
  'mettaton',
  'asgore',
  'asriel',
  'gaster',
] as const;

export const MAIN_BOSS_IDS = [
  'toriel_boss',
  'zack_boss',
  'undyne_boss',
  'royal_guards',
  'muffet_boss',
  'mettaton_boss',
  'asgore_boss',
] as const;

export type MenuStage = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface TimelineSnapshot {
  timelineNumber: number;
  timestamp: number;
  routeOutcome: RouteOutcome;
  neutralEndingId?: string;
  playTimeSeconds: number;
  lv: number;
  sparesCount: number;
  commonKills: number;
  bossKills: number;
  totalKills: number;
  sparedAll: boolean;
  sparedBosses: string[];
  killedBosses: string[];
  befriended: string[];
  genocideAttempted: boolean;
  genocideAborted: boolean;
  genocideCompleted: boolean;
  pacifistCompleted: boolean;
  neutralCompleted: boolean;
  bossDeaths: Record<string, number>;
  floweyEndChoice: string;
  asgorePlayerChoice: string;
  manualReset: boolean;
}

export interface ForgetfulMemory {
  /** Always reset to `false` on route-completion Reset (and manual Reset). */
  aware: boolean;
  /** Number of resets explicitly remembered consciously (reset to 0). */
  resetCountSeen: number;
  /** Subtle déjà vu level derived only when triggered during a run (reset to 0). */
  dejaVuLevel: number;
  /** Marker of which reset count last wiped conscious memory. */
  wipedAtReset: number;
}

export interface CharaMemory {
  /** Chara ALWAYS remembers across Resets. */
  aware: true;
  rememberedTimelines: number;
  totalKillsRemembered: number;
  genocidesCompleted: number;
  abortedGenocides: number;
  killedBossesEver: string[];
  sparedAllEver: boolean;
  lastRouteRemembered: RouteOutcome | null;
}

export interface CharacterMemoryState {
  blue: ForgetfulMemory;
  flowey: ForgetfulMemory;
  gaster: ForgetfulMemory;
  chara: CharaMemory;
}

export interface TimelineStoreData {
  version: 1;
  resetCount: number;
  currentDeaths: Record<string, number>;
  currentGenocidePeak: number;
  currentGenocideEntered: boolean;
  timelines: TimelineSnapshot[];
  menuUnlocks: Record<CharacterUnlockId, boolean>;
  truePacifistCleared: boolean;
  lastCompletedRoute: RouteOutcome | null;
  memories: CharacterMemoryState;
  lastUpdatedAt: number;
}

export interface TimelineDialogueLine {
  text: string;
  speaker?: string;
  portrait?: string;
  voice?: string;
}

export interface MenuViewState {
  unlocks: Record<CharacterUnlockId, boolean>;
  unlockCount: number;
  musicStage: MenuStage;
  truePacifistCleared: boolean;
  lastCompletedRoute: RouteOutcome | null;
  resetCount: number;
  hasHistory: boolean;
}

export type GameFlagsLike = Record<string, unknown>;

export interface GameStatsLike {
  lv?: number;
  hp?: number;
  maxHp?: number;
  gold?: number;
}

export interface MenuSummaryInfo {
  hasSave: boolean;
  roomName?: string;
  lv?: number;
  playTimeSeconds?: number;
}
