/**
 * Shatteredtale V5.3 — True Pacifist Expansion & Horror True Lab Labyrinth Types.
 */

export type FlagsRecord = Record<string, unknown>;

export interface DialogueChoice {
  label: string;
  reply: DialogueLine[];
  triggerAction?: string;
}

export interface DialogueLine {
  text: string;
  speaker?: string;
  portrait?: string;
  voice?: string;
  glitch?: boolean;
  onCompleteAction?: string;
  choices?: DialogueChoice[];
}

export interface StatsRecord {
  lv?: number;
  xp?: number;
  exp?: number;
  hp?: number;
  maxHp?: number;
}

export interface RoomDoor {
  x: number;
  y: number;
  w: number;
  h: number;
  targetRoom: string;
  spawnX: number;
  spawnY: number;
  spawnFacing?: 'up' | 'down' | 'left' | 'right';
  requiredFlag?: string;
  lockedMessage?: string;
}

export interface RoomObject {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  solid?: boolean;
  sprite: string;
  onInteractId: string;
}

export interface RoomTrigger {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  onceFlag: string;
  eventId: string;
}

export interface RoomDef {
  id: string;
  name: string;
  width: number;
  height: number;
  tiles: number[][];
  music: string;
  doors: RoomDoor[];
  objects: RoomObject[];
  triggers?: RoomTrigger[];
}

/**
 * The 7 strictly mandatory pre-True-Lab milestones (covering all 8 requested characters:
 * Blue, Zack, My Lady, A Gata Preta, Undyne, Monster Kid, Mettaton, Alphys).
 */
export const MANDATORY_TP_FLAGS = [
  'tpV53_blueZackDone',
  'tpV53_myLadyCatDone',
  'tpV53_undyneDone',
  'tpV53_monsterKidDone',
  'tpV53_mettatonDone',
  'tpV53_alphysPrepDone',
  'tpV53_alphysSecretDone',
] as const;

export type MandatoryTpFlag = (typeof MANDATORY_TP_FLAGS)[number];

/**
 * All 8 new rooms added to expand the True Lab into a 14-room interconnected horror labyrinth.
 */
export const NEW_TRUE_LAB_ROOM_IDS = [
  'true_lab_nexus',
  'true_lab_archive',
  'true_lab_quarantine',
  'true_lab_mirror',
  'true_lab_dt_core',
  'true_lab_vent',
  'true_lab_freezer',
  'true_lab_observation',
] as const;

export type NewTrueLabRoomId = (typeof NEW_TRUE_LAB_ROOM_IDS)[number];

export const ALL_TRUE_LAB_ROOM_IDS = [
  'true_lab_entry',
  'true_lab_nexus',
  'true_lab_sinks',
  'true_lab_bedroom',
  'true_lab_archive',
  'true_lab_quarantine',
  'true_lab_mirror',
  'true_lab_dt_core',
  'true_lab_vent',
  'true_lab_corridor',
  'true_lab_freezer',
  'true_lab_observation',
  'true_lab_bath',
  'true_lab_power',
] as const;

/**
 * All True Lab labyrinth puzzle flags required (in addition to the 4 colored keys)
 * to restore power at the central generator and unlock the elevator to New Home.
 */
export const TRUE_LAB_LABYRINTH_FLAGS = [
  'trueLabDtStabilized',
  'trueLabCircuitSolved',
  'trueLabBatteryFound',
] as const;

export interface HintInfo {
  flag: MandatoryTpFlag;
  roomId: string;
  regionLabel: string;
  speaker: string;
  portrait: string;
  text: string;
  shortWhisper: string;
}
