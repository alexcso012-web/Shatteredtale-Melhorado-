/**
 * Types for Shatteredtale's Expanded Chara Companion System.
 * Inspired by Undertale Red & Yellow's room-aware, expressive TALK companion
 * design — tailored 100% to Shatteredtale's existing Chara & world.
 */

export type CharaMood =
  | 'neutral'
  | 'amused'
  | 'cold'
  | 'annoyed'
  | 'curious'
  | 'surprised'
  | 'soft'
  | 'smug'
  | 'blush'
  | 'tired'
  | 'glitch'
  | 'silent';

export type CharaPortraitId = `chara_${CharaMood}`;

export type CharaRoute = 'pacifist' | 'neutral' | 'genocide' | 'aborted_genocide';

export type CharaFxKind = 'none' | 'sparkle' | 'fade' | 'glitch' | 'silent_dot' | 'heart_tiny' | 'irritated';

export interface CharaDialogueChoice {
  label: string;
  responseLines: CharaDialogueLine[];
}

export interface CharaDialogueLine {
  text: string;
  speaker: 'Chara' | 'Frisk' | 'Narrador';
  portrait?: CharaPortraitId | 'none';
  voice: 'chara' | 'narrator';
  glitch?: boolean;
  choices?: CharaDialogueChoice[];
  fx?: CharaFxKind;
}

export interface CharaLineSpec {
  id: string;
  lines: Array<{
    t: string;
    m?: CharaMood;
    sp?: 'Chara' | 'Narrador';
    gl?: boolean;
    fx?: CharaFxKind;
    ch?: Array<{
      l: string;
      r: Array<{ t: string; m?: CharaMood; sp?: 'Chara' | 'Narrador'; fx?: CharaFxKind }>;
    }>;
  }>;
  routes?: CharaRoute[];
  priority?: number;
  requiresFlag?: string;
  forbidsFlag?: string;
  minTalkCount?: number;
  minVisitCount?: number;
  requiresReset?: boolean;
  once?: boolean;
}

export interface CharaTimelineSnapshot {
  resetCount: number;
  truePacifistCleared: boolean;
  lastCompletedRoute: string;
  timelines: Array<{
    index: number;
    route: string;
    endedAt: string;
    kills: number;
    spares: number;
    deaths: number;
    bossOutcomes: Record<string, string>;
  }>;
  memories?: {
    chara?: {
      aware: boolean;
      knownResets: number;
      lastSeenRoute: string;
    };
  };
}

export interface CharaState {
  version: number;
  globalTalkCount: number;
  roomVisits: Record<string, number>;
  roomTalkCounts: Record<string, number>;
  seenLineIds: string[];
  inspectedObjects: Record<string, number>;
  objectReactCooldown: number;
  proactiveFiredIds: string[];
  idleFiredRooms: string[];
  lastRoomId: string;
  lastEventReacted: string[];
  currentRunRoomEntrySeen: string[];
  resetAwareSeenIds: string[];
  lastKnownResetCount: number;
  lastInteractionAt: number;
  abortedGenocideDetected: boolean;
}

export interface CharaContext {
  roomId: string;
  roomName: string;
  route: CharaRoute;
  flags: Record<string, unknown>;
  stats?: { lv?: number; hp?: number; maxHp?: number; gold?: number; kills?: number; spares?: number };
  inventoryCount: number;
  mode?: string;
  timeline?: CharaTimelineSnapshot | null;
}

export interface CharaProactiveResult {
  trigger: 'room_entry' | 'idle' | 'event_aftermath' | 'silent_cue' | 'reset_echo';
  id: string;
  lines: CharaDialogueLine[];
  fx: CharaFxKind;
  silentOnly?: boolean;
}
