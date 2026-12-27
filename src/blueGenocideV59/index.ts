import {
  BLUE_V59_BREAK_ROUND,
  BLUE_V59_CONTINUE_FIGHT_REACTION,
  BLUE_V59_FALSE_MERCY_DEATH_LINES,
  BLUE_V59_FALSE_MERCY_LINES,
  BLUE_V59_TOTAL_ROUNDS,
  BLUE_V59_TURN_16_MONOLOGUE,
  BLUE_V59_TURN_DIALOGUES,
  getAllBlueV59TurnNumbers,
  getBlueV59TurnDialogue,
} from './dialogues';
import {
  activateFalseMercyTrap,
  advanceBlueV59Sequence,
  createBlueV59State,
  getActiveSequenceLine,
  shouldTriggerTurn16Break,
  startContinueFightReaction,
  startFalseMercySequence,
  startTurn16Break,
} from './state';
import { createBlueTrapState, drawBlueTrapOverlay, stepBlueTrapState } from './trap';

export * from './types';
export {
  BLUE_V59_BREAK_ROUND,
  BLUE_V59_CONTINUE_FIGHT_REACTION,
  BLUE_V59_FALSE_MERCY_DEATH_LINES,
  BLUE_V59_FALSE_MERCY_LINES,
  BLUE_V59_TOTAL_ROUNDS,
  BLUE_V59_TURN_16_MONOLOGUE,
  BLUE_V59_TURN_DIALOGUES,
  activateFalseMercyTrap,
  advanceBlueV59Sequence,
  createBlueTrapState,
  createBlueV59State,
  drawBlueTrapOverlay,
  getActiveSequenceLine,
  getAllBlueV59TurnNumbers,
  getBlueV59TurnDialogue,
  shouldTriggerTurn16Break,
  startContinueFightReaction,
  startFalseMercySequence,
  startTurn16Break,
  stepBlueTrapState,
};

export const STBlueV59 = {
  version: '5.9',
  TOTAL_ROUNDS: BLUE_V59_TOTAL_ROUNDS,
  BREAK_ROUND: BLUE_V59_BREAK_ROUND,
  FALSE_MERCY_DEATH_LINES: BLUE_V59_FALSE_MERCY_DEATH_LINES,
  createState: createBlueV59State,
  getTurnDialogue: getBlueV59TurnDialogue,
  shouldTriggerTurn16Break,
  startTurn16Break,
  startContinueFightReaction,
  startFalseMercySequence,
  advanceSequence: advanceBlueV59Sequence,
  getActiveSequenceLine,
  activateTrap: activateFalseMercyTrap,
  stepTrap: stepBlueTrapState,
  drawTrap: drawBlueTrapOverlay,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_BLUE_V59__: typeof STBlueV59 }).__ST_BLUE_V59__ = STBlueV59;
}
