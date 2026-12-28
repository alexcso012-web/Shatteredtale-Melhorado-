/**
 * Shatteredtale — Timeline, Reset, Memory & Dynamic Main Menu Engine Entrypoint.
 * Exposes `window.__ST_TIMELINE__` for clean, surgical integration into
 * `public/shatteredtale-refined.html` via `scripts/build-refined-html.mjs`.
 */
import { getBlueLines, getCharaLines, getFloweyLines, getGasterLines, getTimelineDialogueOverlay } from './dialogues';
import { getMenuTempoMs, playMenuMusicStep } from './menuMusic';
import { renderDynamicMenuScene } from './menuScene';
import {
  TIMELINE_STORAGE_KEY,
  buildTimelineSnapshot,
  computeMenuUnlocksFromFlags,
  createDefaultStore,
  getMenuMusicStage,
  getMenuUnlockCount,
  getMenuViewState,
  loadTimelineStore,
  performManualReset,
  performRouteCompletionReset,
  recordBattleDeath,
  saveTimelineStore,
  syncProgressToMenuUnlocks,
  trackCurrentRunFlags,
} from './store';

export const STTimeline = {
  version: '1.0.0',
  storageKey: TIMELINE_STORAGE_KEY,
  loadStore: loadTimelineStore,
  saveStore: saveTimelineStore,
  createDefaultStore,
  computeMenuUnlocksFromFlags,
  syncProgressToMenuUnlocks,
  trackCurrentRunFlags,
  recordBattleDeath,
  buildTimelineSnapshot,
  performRouteCompletionReset,
  performManualReset,
  getMenuUnlockCount,
  getMenuMusicStage,
  getMenuViewState,
  getFloweyLines,
  getBlueLines,
  getGasterLines,
  getCharaLines,
  getTimelineDialogueOverlay,
  getMenuTempoMs,
  playMenuMusicStep,
  renderDynamicMenuScene,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_TIMELINE__: typeof STTimeline }).__ST_TIMELINE__ = STTimeline;
}

export {
  TIMELINE_STORAGE_KEY,
  buildTimelineSnapshot,
  computeMenuUnlocksFromFlags,
  createDefaultStore,
  getBlueLines,
  getCharaLines,
  getFloweyLines,
  getGasterLines,
  getMenuMusicStage,
  getMenuTempoMs,
  getMenuUnlockCount,
  getMenuViewState,
  getTimelineDialogueOverlay,
  loadTimelineStore,
  performManualReset,
  performRouteCompletionReset,
  playMenuMusicStep,
  recordBattleDeath,
  renderDynamicMenuScene,
  saveTimelineStore,
  syncProgressToMenuUnlocks,
  trackCurrentRunFlags,
};
export * from './types';
