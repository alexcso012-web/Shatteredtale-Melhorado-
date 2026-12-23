/**
 * Shatteredtale V5.6 — Complete Post-Asriel Epilogue, Free Exploration,
 * Interactive Credits, Final Photo Remake & Animated Toriel Pie Scene Types.
 */

export type FlagsMap = Record<string, unknown>;

export type EpilogueMode =
  | 'idle'
  | 'awakening'
  | 'sunset'
  | 'credits';

export type EpilogueLine = {
  speaker?: string;
  portrait?: string;
  voice?: string;
  text: string;
  glitch?: boolean;
  onCompleteAction?: string;
};

export interface EpilogueCastEntry {
  id: string;
  name: string;
  category:
    | 'protagonista'
    | 'chefe'
    | 'inimigo'
    | 'npc'
    | 'secreto'
    | 'dev';
  region:
    | 'Ruínas'
    | 'Snowdin'
    | 'Waterfall'
    | 'Hotland'
    | 'CORE'
    | 'New Home'
    | 'Verdadeiro Lab'
    | 'Bastidores';
}

export interface RoomObjectDef {
  id: string;
  kind: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  eventId?: string;
  sprite?: string;
  solid?: boolean;
}

export interface RoomLike {
  id: string;
  name: string;
  width: number;
  height: number;
  tiles?: number[][];
  music?: string;
  doors?: Array<{
    x: number;
    y: number;
    w: number;
    h: number;
    targetRoom: string;
    spawnX: number;
    spawnY: number;
    spawnFacing: string;
  }>;
  objects?: RoomObjectDef[];
  encounterPool?: string[];
  encounterRate?: number;
}

export interface CreditsDodgeBullet {
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  color: string;
  age: number;
  maxAge: number;
  isDev: boolean;
  hitFlash: number;
}

export interface V56Callbacks {
  playTrack: (trackId: string) => void;
  isMuted: () => boolean;
  saveNow: () => void;
  onAwakeningDone: (flags: FlagsMap) => void;
  onSunsetChoice: (choice: 'stay' | 'leave', flags: FlagsMap) => void;
  onCreditsDone: (flags: FlagsMap) => void;
}

export interface EpilogueActionResult {
  handled: boolean;
  save?: boolean;
  rebuildRooms?: boolean;
  playSfx?: 'confirm' | 'save' | 'spare' | 'hurt';
  followupDialogue?: EpilogueLine[];
}
