/**
 * Shatteredtale V5.3 — True Pacifist Expansion & Horror True Lab Labyrinth Entry Point.
 * Exposes `window.__ST_V53__` for surgical, battle-free integration into
 * `scripts/build-refined-html.mjs`.
 */

import {
  areAllMandatoryEventsDone,
  canCompleteTrueLabV53,
  canOpenTrueLabV53,
  countCompletedMandatoryEvents,
  executeEventAction,
  getHintDialogueLines,
  getMandatoryEventDialogue,
  getNextOrganicHint,
  getRoomWhisper,
  hasAllOuterBondEvents,
  hasZeroKillsAndExpV53,
  isExpansionActive,
} from './events';
import {
  drawCustomObject,
  onRoomEnterV53,
  renderScreenFx,
  syncHorrorAudio,
  tickV53Fx,
} from './horrorFx';
import { executeTrueLabAction, getTrueLabV53Dialogue } from './trueLabDialogues';
import { augmentRoomsV53, buildNewTrueLabRooms } from './trueLabRooms';
import type { DialogueLine, FlagsRecord, RoomDef, StatsRecord } from './types';
import {
  ALL_TRUE_LAB_ROOM_IDS,
  MANDATORY_TP_FLAGS,
  NEW_TRUE_LAB_ROOM_IDS,
  TRUE_LAB_LABYRINTH_FLAGS,
} from './types';

export * from './types';
export * from './events';
export * from './trueLabRooms';
export * from './trueLabDialogues';
export * from './horrorFx';

export interface STV53Api {
  version: string;
  mandatoryFlags: typeof MANDATORY_TP_FLAGS;
  newTrueLabRoomIds: typeof NEW_TRUE_LAB_ROOM_IDS;
  allTrueLabRoomIds: typeof ALL_TRUE_LAB_ROOM_IDS;
  labyrinthFlags: typeof TRUE_LAB_LABYRINTH_FLAGS;
  isExpansionActive: typeof isExpansionActive;
  hasAllOuterBondEvents: typeof hasAllOuterBondEvents;
  areAllMandatoryEventsDone: typeof areAllMandatoryEventsDone;
  countCompletedMandatoryEvents: typeof countCompletedMandatoryEvents;
  canOpenTrueLab: typeof canOpenTrueLabV53;
  canCompleteTrueLab: typeof canCompleteTrueLabV53;
  getNextHint: typeof getNextOrganicHint;
  getRoomWhisper: typeof getRoomWhisper;
  getHintDialogue: typeof getHintDialogueLines;
  getLockedPassageMessage: (flags: FlagsRecord, stats?: StatsRecord | null) => string;
  augmentRooms: (
    rooms: Record<string, RoomDef>,
    flags: FlagsRecord,
    stats?: StatsRecord | null,
  ) => Record<string, RoomDef>;
  getDialogue: (
    eventId: string,
    flags: FlagsRecord,
    stats?: StatsRecord | null,
  ) => DialogueLine[] | null;
  executeAction: (
    action: string,
    flags: FlagsRecord,
  ) => ReturnType<typeof executeEventAction>;
  sanitizeFlags: (flags: FlagsRecord, stats?: StatsRecord | null) => FlagsRecord;
  drawObject: typeof drawCustomObject;
  renderScreenFx: typeof renderScreenFx;
  tickFx: typeof tickV53Fx;
  onRoomEnter: typeof onRoomEnterV53;
  syncHorrorAudio: typeof syncHorrorAudio;
}

const api: STV53Api = {
  version: '5.3',
  mandatoryFlags: MANDATORY_TP_FLAGS,
  newTrueLabRoomIds: NEW_TRUE_LAB_ROOM_IDS,
  allTrueLabRoomIds: ALL_TRUE_LAB_ROOM_IDS,
  labyrinthFlags: TRUE_LAB_LABYRINTH_FLAGS,
  isExpansionActive,
  hasAllOuterBondEvents,
  areAllMandatoryEventsDone,
  countCompletedMandatoryEvents,
  canOpenTrueLab: canOpenTrueLabV53,
  canCompleteTrueLab: canCompleteTrueLabV53,
  getNextHint: getNextOrganicHint,
  getRoomWhisper,
  getHintDialogue: getHintDialogueLines,

  getLockedPassageMessage(flags, stats) {
    if (!flags?.omegaFloweyDefeated) {
      return 'Uma parede metálica com a placa "Banheiro". Está trancada por dentro — algo maior ainda precisa acontecer na Barreira antes que ela ceda.';
    }
    if (!hasZeroKillsAndExpV53(flags, stats)) {
      return 'Uma parede metálica selada com a placa "Banheiro". Ela não reage a você.';
    }
    const hint = getNextOrganicHint(flags, stats);
    if (hint) {
      return `A passagem secreta ainda está trancada. (${hint.shortWhisper})`;
    }
    return 'A parede metálica com a placa "Banheiro" continua selada até que Alphys revele o mecanismo.';
  },

  augmentRooms: augmentRoomsV53,

  getDialogue(eventId, flags, stats) {
    if (eventId === 'tpv53_hint_beacon') {
      const h = getHintDialogueLines(flags, stats);
      return h.length > 0 ? h : null;
    }
    const ev = getMandatoryEventDialogue(eventId, flags, stats);
    if (ev) return ev;
    return getTrueLabV53Dialogue(eventId, flags);
  },

  executeAction(action, flags) {
    const r1 = executeEventAction(action, flags);
    if (r1.handled) return r1;
    return executeTrueLabAction(action, flags);
  },

  sanitizeFlags(flags, stats) {
    if (!flags || flags._isDevTestShortcut === true) return flags;

    // Never allow premature secret passage or True Lab entry/completion without V5.3 milestones!
    const eligible = canOpenTrueLabV53(flags, stats);
    if (!eligible) {
      flags.tpV53_secretPassageOpen = false;
      flags.trueLabUnlocked = false;
      if (flags.trueLabEntered || flags.trueLabCompleted || flags.trueLabPowerRestored) {
        flags.trueLabEntered = false;
        flags.trueLabCompleted = false;
        flags.trueLabPowerRestored = false;
      }
    } else {
      flags.trueLabUnlocked = true;
    }

    // Never allow trueLabCompleted without all 4 keys + all 3 labyrinth puzzles
    if (flags.trueLabCompleted && !canCompleteTrueLabV53(flags, stats)) {
      flags.trueLabCompleted = false;
      flags.trueLabPowerRestored = false;
    }

    flags._v53Validated = true;
    return flags;
  },

  drawObject: drawCustomObject,
  renderScreenFx,
  tickFx: tickV53Fx,
  onRoomEnter: onRoomEnterV53,
  syncHorrorAudio,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_V53__: STV53Api }).__ST_V53__ = api;
}

export default api;
export { buildNewTrueLabRooms };
