/**
 * Unified room dialogue index covering ALL 146 overworld rooms in Shatteredtale.
 */
import { ROOM_DIALOGUES_PART1 } from './rooms_part1';
import { ROOM_DIALOGUES_PART2 } from './rooms_part2';
import type { CharaLineSpec } from './types';

export const ROOM_DIALOGUES: Record<string, CharaLineSpec[]> = {
  ...ROOM_DIALOGUES_PART1,
  ...ROOM_DIALOGUES_PART2,
};

export function getAllCoveredRoomIds(): string[] {
  return Object.keys(ROOM_DIALOGUES);
}
