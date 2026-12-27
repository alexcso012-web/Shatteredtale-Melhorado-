/**
 * Entrypoint for Shatteredtale's reimagined Omega Flowey boss battle
 * + persistent game-hijack invasion & corrupted Game Over sequence.
 * Exposes `window.__ST_OMEGA_FLOWEY__` strictly isolated to `enemyId === "omega_flowey_boss"`.
 */
import { getOmegaTempoMs, playOmegaMusicStep, playOmegaSfx } from './audio';
import { createOmegaFloweyState, tickOmegaFlowey } from './engine';
import {
  HIJACK_STORAGE_KEY,
  MANDATORY_LAUGH_TEXT,
  beginHijack,
  clearHijackState,
  getMonologueLinesForDeathCount,
  hasActiveHijack,
  loadHijackPersist,
  markInBattle,
  renderHijack,
  resumeHijackOnBoot,
  saveHijackPersist,
  tickHijack,
  triggerCorruptedGameOver,
} from './hijack';
import { renderOmegaFlowey } from './renderer';
import { HUMAN_SOULS } from './types';

export const ST_OMEGA_FLOWEY_API = {
  version: '2.2.0-v702',
  souls: HUMAN_SOULS,
  createState: createOmegaFloweyState,
  tick: tickOmegaFlowey,
  render: renderOmegaFlowey,
  playMusicStep: playOmegaMusicStep,
  getTempoMs: getOmegaTempoMs,
  playSfx: playOmegaSfx,
  // Persistent Hijack & Corrupted Game Over API
  HIJACK_STORAGE_KEY,
  MANDATORY_LAUGH_TEXT,
  hasActiveHijack,
  loadHijackPersist,
  saveHijackPersist,
  beginHijack,
  resumeHijackOnBoot,
  triggerCorruptedGameOver,
  markInBattle,
  clearHijackState,
  getMonologueLinesForDeathCount,
  tickHijack,
  renderHijack,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_OMEGA_FLOWEY__?: typeof ST_OMEGA_FLOWEY_API }).__ST_OMEGA_FLOWEY__ =
    ST_OMEGA_FLOWEY_API;
}

export {
  HIJACK_STORAGE_KEY,
  HUMAN_SOULS,
  MANDATORY_LAUGH_TEXT,
  beginHijack,
  clearHijackState,
  createOmegaFloweyState,
  getMonologueLinesForDeathCount,
  getOmegaTempoMs,
  hasActiveHijack,
  loadHijackPersist,
  markInBattle,
  playOmegaMusicStep,
  playOmegaSfx,
  renderHijack,
  renderOmegaFlowey,
  resumeHijackOnBoot,
  saveHijackPersist,
  tickHijack,
  tickOmegaFlowey,
  triggerCorruptedGameOver,
};
