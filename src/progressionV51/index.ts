/**
 * Shatteredtale V5.1 — Progression & Post-Omega Flowey Engine Entry Point.
 * Exposes `window.__ST_V51__` for clean integration inside `scripts/build-refined-html.mjs`.
 */

import {
  canCompleteTrueLab,
  canEnterTrueLab,
  canTriggerTruePacifistFinale,
  canUnlockTrueLab,
  getMissingTrueLabPrerequisites,
  hasAllPacifistFriendships,
  hasAllPacifistPrerequisites,
  hasAllTrueLabKeys,
  hasMettatonClearedPacifist,
  hasZeroKillsAndExp,
  isTruePacifistRoute,
  resolveEffectiveAct5Route,
  sanitizeSaveFlags,
  shouldAllowAsgoreTorielInterruptInBattle,
  shouldShowFloweyAfterCall,
  shouldTriggerSpecialPhoneCall,
} from './rules';
import {
  buildFloweyAfterCallLines,
  buildSpecialNeutralPacifistCall,
} from './specialCall';
import type { EpilogueCallLine } from './specialCall';
import type { FlagsLike, StatsLike } from './rules';

export * from './rules';
export * from './specialCall';

export interface STV51Api {
  version: string;
  hasZeroKillsAndExp: typeof hasZeroKillsAndExp;
  hasAllPacifistFriendships: typeof hasAllPacifistFriendships;
  hasMettatonClearedPacifist: typeof hasMettatonClearedPacifist;
  hasAllPacifistPrerequisites: typeof hasAllPacifistPrerequisites;
  canUnlockTrueLab: typeof canUnlockTrueLab;
  canEnterTrueLab: typeof canEnterTrueLab;
  hasAllTrueLabKeys: typeof hasAllTrueLabKeys;
  canCompleteTrueLab: typeof canCompleteTrueLab;
  isTruePacifistRoute: typeof isTruePacifistRoute;
  canTriggerTruePacifistFinale: typeof canTriggerTruePacifistFinale;
  shouldAllowAsgoreTorielInterruptInBattle: typeof shouldAllowAsgoreTorielInterruptInBattle;
  resolveEffectiveAct5Route: typeof resolveEffectiveAct5Route;
  shouldTriggerSpecialPhoneCall: typeof shouldTriggerSpecialPhoneCall;
  shouldShowFloweyAfterCall: typeof shouldShowFloweyAfterCall;
  getMissingTrueLabPrerequisites: typeof getMissingTrueLabPrerequisites;
  sanitizeSaveFlags: typeof sanitizeSaveFlags;
  buildSpecialNeutralPacifistCall: typeof buildSpecialNeutralPacifistCall;
  buildFloweyAfterCallLines: typeof buildFloweyAfterCallLines;
  getLockedTrueLabMessage: (flags: FlagsLike, stats?: StatsLike | null) => string;
  getEpilogueLines: (
    flags: FlagsLike,
    stats?: StatsLike | null,
    fallbackLines?: EpilogueCallLine[] | null,
    previousNeutralClears?: number,
  ) => EpilogueCallLine[] | null;
}

const api: STV51Api = {
  version: '5.1',
  hasZeroKillsAndExp,
  hasAllPacifistFriendships,
  hasMettatonClearedPacifist,
  hasAllPacifistPrerequisites,
  canUnlockTrueLab,
  canEnterTrueLab,
  hasAllTrueLabKeys,
  canCompleteTrueLab,
  isTruePacifistRoute,
  canTriggerTruePacifistFinale,
  shouldAllowAsgoreTorielInterruptInBattle,
  resolveEffectiveAct5Route,
  shouldTriggerSpecialPhoneCall,
  shouldShowFloweyAfterCall,
  getMissingTrueLabPrerequisites,
  sanitizeSaveFlags,
  buildSpecialNeutralPacifistCall,
  buildFloweyAfterCallLines,

  getLockedTrueLabMessage(flags, stats) {
    if (!flags?.omegaFloweyDefeated) {
      return 'Uma porta metálica com a placa "Banheiro". Está trancada por dentro — parece que algo maior ainda precisa acontecer na Barreira antes que ela se abra.';
    }
    if (!hasZeroKillsAndExp(flags, stats)) {
      return 'Uma porta metálica com a placa "Banheiro". Está firmemente selada e não reage a você.';
    }
    return 'Uma porta metálica com a placa "Banheiro". Ainda está trancada — talvez ainda existam pessoas para conhecer melhor e tempo a compartilhar pelo Subterrâneo.';
  },

  getEpilogueLines(flags, stats, fallbackLines = null, previousNeutralClears = 0) {
    const special = buildSpecialNeutralPacifistCall(flags, stats, previousNeutralClears);
    if (special && special.length > 0) return special;
    return fallbackLines;
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_V51__: STV51Api }).__ST_V51__ = api;
}

export default api;
