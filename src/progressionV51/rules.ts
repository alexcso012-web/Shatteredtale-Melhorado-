/**
 * Shatteredtale V5.1 — Progression Rules & Mandatory Omega Flowey Gating.
 *
 * Enforces the authentic, Undertale-inspired progression order adapted to Shatteredtale:
 *   Asgore (FULL battle, zero early turn-14 / 16%-HP interrupt)
 *     → Flowey ambush & Omega Flowey (MANDATORY, persistent `omegaFloweyDefeated`)
 *     → Neutral Ending + long hopeful collective phone call (when 0 kills, 0 EXP, LV 1)
 *     → Flowey post-call hint (ONLY if `floweyEndChoice === 'spared'`)
 *     → Complete remaining Pacifist prerequisites (if any)
 *     → True Lab (strictly gated until Omega Flowey + all Pacifist prerequisites!)
 *     → Barrier return → Toriel interruption → Asriel Dreemurr → True Pacifist Ending
 */

export interface StatsLike {
  lv?: number;
  xp?: number;
  exp?: number;
  hp?: number;
  maxHp?: number;
}

export type FlagsLike = Record<string, unknown>;

const BOSS_KILL_FLAGS = [
  'torielOutcome',
  'zackOutcome',
  'undyneOutcome',
  'rgOutcome',
  'muffetOutcome',
  'mettatonOutcome',
] as const;

/**
 * True iff the player has killed zero monsters (regular or boss), earned zero EXP,
 * and remained strictly at LV 1.
 */
export function hasZeroKillsAndExp(flags: FlagsLike, stats?: StatsLike | null): boolean {
  if (!flags) return false;
  if (Number(flags.killsCount ?? 0) !== 0) return false;
  if (Number(flags.killsRuins ?? 0) !== 0) return false;
  if (Number(flags.killsSnowdin ?? 0) !== 0) return false;
  if (Number(flags.killsWaterfall ?? 0) !== 0) return false;
  if (Number(flags.killsHotland ?? 0) !== 0) return false;

  for (const key of BOSS_KILL_FLAGS) {
    if (flags[key] === 'killed') return false;
  }

  if (stats) {
    if (Number(stats.xp ?? stats.exp ?? 0) !== 0) return false;
    if (Number(stats.lv ?? 1) !== 1) return false;
  }

  // Also honor synced EXP/LV mirror flags if present (e.g., during route evaluation where stats isn't passed)
  if (flags.statsExp !== undefined && Number(flags.statsExp) !== 0) return false;
  if (flags.statsLv !== undefined && Number(flags.statsLv) !== 1) return false;

  return true;
}

/**
 * True iff all required Shatteredtale friendship events are completed non-lethally.
 * Uses only real existing Shatteredtale flags — no invented friendship tasks.
 */
export function hasAllPacifistFriendships(flags: FlagsLike): boolean {
  if (!flags) return false;
  return (
    flags.torielOutcome === 'spared' &&
    flags.zackOutcome === 'spared' &&
    flags.undyneOutcome === 'spared' &&
    flags.rgOutcome !== 'killed' &&
    flags.muffetOutcome !== 'killed' &&
    Boolean(flags.blueUndyneDateDone) &&
    Boolean(flags.alphysLabVisited)
  );
}

/**
 * True iff Mettaton's mandatory Hotland/CORE confrontation was completed non-lethally.
 */
export function hasMettatonClearedPacifist(flags: FlagsLike): boolean {
  if (!flags) return false;
  return Boolean(flags.mettatonBossDone) && flags.mettatonOutcome === 'spared';
}

/**
 * True iff the player has met every Pacifist requirement EXCEPT Omega Flowey & True Lab.
 */
export function hasAllPacifistPrerequisites(flags: FlagsLike, stats?: StatsLike | null): boolean {
  return (
    hasZeroKillsAndExp(flags, stats) &&
    hasAllPacifistFriendships(flags) &&
    hasMettatonClearedPacifist(flags)
  );
}

/**
 * Strict True Lab unlock condition:
 *   1. Asgore defeated AND Omega Flowey defeated (persistent!)
 *   2. Zero kills, zero EXP, LV 1
 *   3. All required Shatteredtale friendships completed
 *   4. Mettaton completed non-lethally
 */
export function canUnlockTrueLab(flags: FlagsLike, stats?: StatsLike | null): boolean {
  if (!flags) return false;
  return (
    Boolean(flags.omegaFloweyDefeated) &&
    Boolean(flags.asgoreDefeated) &&
    hasAllPacifistPrerequisites(flags, stats)
  );
}

/**
 * Single entry guard used by EVERY True Lab door, elevator action, and room transition.
 */
export function canEnterTrueLab(flags: FlagsLike, stats?: StatsLike | null): boolean {
  return canUnlockTrueLab(flags, stats);
}

/**
 * Verifies all 4 actual True Lab keys were collected before power restoration completes the lab.
 */
export function hasAllTrueLabKeys(flags: FlagsLike): boolean {
  if (!flags) return false;
  return Boolean(
    flags.trueLabRedKey &&
      flags.trueLabYellowKey &&
      flags.trueLabGreenKey &&
      flags.trueLabBlueKey,
  );
}

/**
 * Verifies True Lab can genuinely be marked completed (never via a premature flag).
 */
export function canCompleteTrueLab(flags: FlagsLike, stats?: StatsLike | null): boolean {
  if (!flags) return false;
  return canUnlockTrueLab(flags, stats) && Boolean(flags.trueLabEntered) && hasAllTrueLabKeys(flags);
}

/**
 * True iff the player is eligible for the final True Pacifist route (after BOTH Omega Flowey AND True Lab).
 */
export function isTruePacifistRoute(flags: FlagsLike, stats?: StatsLike | null): boolean {
  if (!flags) return false;
  return canUnlockTrueLab(flags, stats) && Boolean(flags.trueLabCompleted);
}

/**
 * True iff returning to the Barrier should trigger Toriel's True Pacifist interruption → Asriel finale.
 * Only ever true AFTER Asgore + Omega Flowey + True Lab are genuinely completed!
 */
export function canTriggerTruePacifistFinale(flags: FlagsLike, stats?: StatsLike | null): boolean {
  return isTruePacifistRoute(flags, stats) && !flags.barrierBroken;
}

/**
 * First Asgore battle is NEVER interrupted early at turn 14 or 16% HP!
 * Even if someone has Pacifist flags or uses a shortcut, the first battle runs to completion like Neutral.
 */
export function shouldAllowAsgoreTorielInterruptInBattle(_flags: FlagsLike): boolean {
  return false;
}

/**
 * Returns the route override for `Te(a)` so that `true_pacifist` is strictly impossible
 * until Omega Flowey AND True Lab AND all real Pacifist prerequisites are genuinely satisfied.
 */
export function resolveEffectiveAct5Route(
  baseRoute: string,
  flags: FlagsLike,
  stats?: StatsLike | null,
): 'genocide' | 'true_pacifist' | 'neutral' {
  if (baseRoute === 'genocide') return 'genocide';
  if (isTruePacifistRoute(flags, stats)) return 'true_pacifist';
  return 'neutral';
}

/**
 * Determines whether the long hopeful Neutral-Pacifist collective phone call should play.
 * Triggers after Omega Flowey when kills === 0, EXP === 0, and LV === 1 —
 * EVEN IF the player already completed all friendships before fighting Asgore!
 */
export function shouldTriggerSpecialPhoneCall(flags: FlagsLike, stats?: StatsLike | null): boolean {
  if (!flags) return false;
  return Boolean(flags.omegaFloweyDefeated) && hasZeroKillsAndExp(flags, stats);
}

/**
 * Flowey's post-call appearance ONLY happens if Flowey was explicitly spared.
 * Never appears if Flowey was killed.
 */
export function shouldShowFloweyAfterCall(flags: FlagsLike): boolean {
  return Boolean(flags && flags.floweyEndChoice === 'spared');
}

/**
 * Lists human-readable missing prerequisites for the True Lab (used by subtle locked-door messages
 * and test verification — never gives away a blunt spoilery checklist to Flowey's dialogue).
 */
export function getMissingTrueLabPrerequisites(flags: FlagsLike, stats?: StatsLike | null): string[] {
  const missing: string[] = [];
  if (!flags?.asgoreDefeated) missing.push('asgore');
  if (!flags?.omegaFloweyDefeated) missing.push('omega_flowey');
  if (!hasZeroKillsAndExp(flags, stats)) missing.push('zero_kills_exp');
  if (flags?.torielOutcome !== 'spared') missing.push('toriel');
  if (flags?.zackOutcome !== 'spared') missing.push('zack');
  if (flags?.undyneOutcome !== 'spared') missing.push('undyne');
  if (!flags?.blueUndyneDateDone) missing.push('blue_undyne_date');
  if (!flags?.alphysLabVisited) missing.push('alphys_lab');
  if (!hasMettatonClearedPacifist(flags)) missing.push('mettaton');
  return missing;
}

/**
 * Syncs live stats mirror flags & sanitizes save flags carefully on load/save/room-build:
 *  - NEVER erases kills, EXP, LV, `omegaFloweyDefeated`, `asgoreDefeated`,
 *    `floweyEndChoice`, `specialPhoneCallDone`, or `floweyAfterCallDone`.
 *  - Ensures `trueLabUnlocked` is strictly derived from real requirements (clears premature flags).
 *  - Migrates pre-V5.1 saves that marked True Lab entered/completed before Omega Flowey was defeated.
 *  - Respects explicit isolated dev shortcuts (`flags._isDevTestShortcut === true`).
 */
export function sanitizeSaveFlags(
  flags: FlagsLike,
  stats?: StatsLike | null,
  isDevTestShortcut = false,
): FlagsLike {
  if (!flags) return flags;

  if (stats) {
    flags.statsExp = Number(stats.xp ?? stats.exp ?? 0);
    flags.statsLv = Number(stats.lv ?? 1);
  }

  // Dev test shortcuts are isolated from normal progression validation
  if (isDevTestShortcut || flags._isDevTestShortcut === true) {
    return flags;
  }

  const eligible = canUnlockTrueLab(flags, stats);
  flags.trueLabUnlocked = eligible;

  // Migrate legacy saves where True Lab was unlocked/entered/completed BEFORE Omega Flowey was defeated
  if (!flags.omegaFloweyDefeated) {
    if (flags.trueLabCompleted || flags.trueLabEntered || flags.trueLabPowerRestored || flags.trueLabVinesBlocked) {
      flags.trueLabEntered = false;
      flags.trueLabCompleted = false;
      flags.trueLabPowerRestored = false;
      flags.trueLabVinesBlocked = false;
    }
  }

  // Never allow trueLabCompleted without actual keys once validated
  if (flags.trueLabCompleted && (!eligible || !hasAllTrueLabKeys(flags))) {
    flags.trueLabCompleted = false;
    flags.trueLabPowerRestored = false;
    flags.trueLabVinesBlocked = false;
  }

  flags._v51Validated = true;
  return flags;
}
