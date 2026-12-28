/**
 * Shatteredtale V5.2 — Neutral-Route Asgore Rounds Remake Entry Point.
 * Exposes `window.__ST_ASGORE__` for clean, zero-blast-radius hooks in `build-refined-html.mjs`.
 */

import {
  ASGORE_BOX,
  buildAsgoreNeutralRound,
  computeAsgoreDamage,
  pickAsgoreRoundId,
  resolveAsgorePhase,
  ROUND_IDS,
} from './patterns';
import { renderAsgoreBackdropFx, renderAsgoreTelegraphs } from './effects';

export * from './patterns';
export * from './effects';

export interface STAsgoreApi {
  version: string;
  box: typeof ASGORE_BOX;
  roundIds: typeof ROUND_IDS;
  resolvePhase: typeof resolveAsgorePhase;
  computeDamage: typeof computeAsgoreDamage;
  pickRoundId: typeof pickAsgoreRoundId;
  prepareRound: typeof buildAsgoreNeutralRound;
  renderBackdrop: typeof renderAsgoreBackdropFx;
  renderTelegraphs: typeof renderAsgoreTelegraphs;
}

const api: STAsgoreApi = {
  version: '5.2',
  box: ASGORE_BOX,
  roundIds: ROUND_IDS,
  resolvePhase: resolveAsgorePhase,
  computeDamage: computeAsgoreDamage,
  pickRoundId: pickAsgoreRoundId,
  prepareRound: buildAsgoreNeutralRound,
  renderBackdrop: renderAsgoreBackdropFx,
  renderTelegraphs: renderAsgoreTelegraphs,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_ASGORE__: STAsgoreApi }).__ST_ASGORE__ = api;
}

export default api;
