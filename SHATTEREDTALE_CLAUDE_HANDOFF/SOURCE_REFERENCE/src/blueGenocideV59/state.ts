import {
  BLUE_V59_BREAK_ROUND,
  BLUE_V59_CONTINUE_FIGHT_REACTION,
  BLUE_V59_FALSE_MERCY_LINES,
  BLUE_V59_TURN_16_MONOLOGUE,
} from './dialogues';
import { createBlueTrapState } from './trap';
import type { BlueSeqLine, BlueV59BattleState } from './types';

export function createBlueV59State(): BlueV59BattleState {
  return {
    active: true,
    mercyUnlocked: false,
    breakTriggered: false,
    breakDone: false,
    postBreakChoice: 'none',
    sequenceKind: 'none',
    sequenceLines: [],
    sequenceIndex: 0,
    prevMusicTrack: 'none',
    trap: null,
    killedByFalseMercy: false,
    lastShownTurn: -1,
  };
}

/** Returns true strictly once right after Turn 16's attack finishes (round transitions 16 -> 17). */
export function shouldTriggerTurn16Break(
  state: BlueV59BattleState,
  prevRound: number,
  nextRound: number,
): boolean {
  return (
    state.active &&
    !state.breakTriggered &&
    prevRound === BLUE_V59_BREAK_ROUND &&
    nextRound === BLUE_V59_BREAK_ROUND + 1
  );
}

export function startTurn16Break(
  state: BlueV59BattleState,
  currentMusicTrack: string,
): BlueSeqLine {
  state.breakTriggered = true;
  state.mercyUnlocked = false;
  state.sequenceKind = 'turn16_break';
  state.sequenceLines = [...BLUE_V59_TURN_16_MONOLOGUE];
  state.sequenceIndex = 0;
  state.prevMusicTrack = currentMusicTrack || 'none';
  return state.sequenceLines[0];
}

export function startContinueFightReaction(state: BlueV59BattleState): BlueSeqLine {
  state.postBreakChoice = 'fight';
  state.mercyUnlocked = false; // Player rejected mercy; button locks back cleanly
  state.sequenceKind = 'continue_fight';
  state.sequenceLines = [...BLUE_V59_CONTINUE_FIGHT_REACTION];
  state.sequenceIndex = 0;
  return state.sequenceLines[0];
}

export function startFalseMercySequence(state: BlueV59BattleState): BlueSeqLine {
  state.postBreakChoice = 'mercy';
  state.mercyUnlocked = false;
  state.sequenceKind = 'false_mercy';
  state.sequenceLines = [...BLUE_V59_FALSE_MERCY_LINES];
  state.sequenceIndex = 0;
  return state.sequenceLines[0];
}

export interface AdvanceSequenceResult {
  done: boolean;
  finishedKind: 'none' | 'turn16_break' | 'continue_fight' | 'false_mercy';
  line: BlueSeqLine | null;
}

export function advanceBlueV59Sequence(state: BlueV59BattleState): AdvanceSequenceResult {
  const kind = state.sequenceKind;
  if (kind === 'none') {
    return { done: true, finishedKind: 'none', line: null };
  }
  const nextIdx = state.sequenceIndex + 1;
  if (nextIdx < state.sequenceLines.length) {
    state.sequenceIndex = nextIdx;
    return { done: false, finishedKind: 'none', line: state.sequenceLines[nextIdx] };
  }

  state.sequenceKind = 'none';
  state.sequenceLines = [];
  state.sequenceIndex = 0;
  if (kind === 'turn16_break') {
    state.breakDone = true;
    state.mercyUnlocked = true;
  }
  return { done: true, finishedKind: kind, line: null };
}

export function activateFalseMercyTrap(
  state: BlueV59BattleState,
  currentBox?: { x: number; y: number; w: number; h: number },
): void {
  state.trap = createBlueTrapState(currentBox);
  state.killedByFalseMercy = true;
}

export function getActiveSequenceLine(state: BlueV59BattleState): BlueSeqLine | null {
  if (state.sequenceKind === 'none') return null;
  return state.sequenceLines[state.sequenceIndex] ?? null;
}
