/**
 * Entrypoint for Shatteredtale's reimagined Omega Flowey boss battle.
 * Exposes `window.__ST_OMEGA_FLOWEY__` strictly isolated to `enemyId === "omega_flowey_boss"`.
 */
import { getOmegaTempoMs, playOmegaMusicStep, playOmegaSfx } from './audio';
import { createOmegaFloweyState, tickOmegaFlowey } from './engine';
import { renderOmegaFlowey } from './renderer';
import { HUMAN_SOULS } from './types';

export const ST_OMEGA_FLOWEY_API = {
  version: '2.0.0',
  souls: HUMAN_SOULS,
  createState: createOmegaFloweyState,
  tick: tickOmegaFlowey,
  render: renderOmegaFlowey,
  playMusicStep: playOmegaMusicStep,
  getTempoMs: getOmegaTempoMs,
  playSfx: playOmegaSfx,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_OMEGA_FLOWEY__?: typeof ST_OMEGA_FLOWEY_API }).__ST_OMEGA_FLOWEY__ =
    ST_OMEGA_FLOWEY_API;
}

export {
  HUMAN_SOULS,
  createOmegaFloweyState,
  getOmegaTempoMs,
  playOmegaMusicStep,
  playOmegaSfx,
  renderOmegaFlowey,
  tickOmegaFlowey,
};
