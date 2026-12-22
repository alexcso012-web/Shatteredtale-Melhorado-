/**
 * Shatteredtale Creative Charm Module:
 * 1. Personality-faithful repeat-visit character expansions.
 * 2. Undertale-inspired comedic timing & escalating prop gags.
 * 3. Original multi-voice WebAudio leitmotif soundtrack engine.
 */
import { CHARACTER_EXPANSIONS } from './characterExpansions';
import { HUMOR_EVENTS, isCharmSafeEventId } from './humorEvents';
import {
  SHATTEREDTALE_CORE_MOTIF,
  SOUNDTRACK_TRACKS,
  playComicSting,
  playTrackStep,
  resolveTrackDef,
} from './soundtrack';
import type { CharmEntry, CharmLine, CharmRoute, ComicStingKind } from './types';

export interface FollowupResult {
  visitCount: number;
  lines: CharmLine[];
  sting: ComicStingKind;
}

const visitCounts = new Map<string, number>();

export function resetVisits(): void {
  visitCounts.clear();
}

export function getVisitCount(eventId: string): number {
  return visitCounts.get(eventId) ?? 0;
}

function normalizeRoute(route?: string): CharmRoute {
  if (route === 'genocide') return 'genocide';
  if (route === 'neutral') return 'neutral';
  return 'pacifist';
}

function pickEntryForVisit(
  entries: readonly CharmEntry[],
  visitCount: number,
  route: CharmRoute,
): CharmEntry | null {
  let best: CharmEntry | null = null;
  let bestScore = -1;

  for (const entry of entries) {
    if (visitCount < entry.minVisit) continue;

    if (entry.routes && entry.routes.length > 0) {
      if (!entry.routes.includes(route)) continue;
    } else if (route === 'genocide') {
      // Never inject lighthearted/comedic fallback entries into Genocide
      continue;
    }

    // Prefer exact/highest minVisit match; prefer route-specific over generic
    const routeBonus = entry.routes && entry.routes.length > 0 ? 10 : 0;
    const score = entry.minVisit * 100 + routeBonus;
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }

  return best;
}

/**
 * Look up an additive repeat-visit dialogue for `eventId`.
 * Always returns `null` on visit 1 so original V4.2 dialogue plays untouched.
 */
export function getFollowupDialogue(
  eventId: string,
  routeInput?: string,
): FollowupResult | null {
  if (!isCharmSafeEventId(eventId)) return null;

  const entries = CHARACTER_EXPANSIONS[eventId] ?? HUMOR_EVENTS[eventId];
  if (!entries || entries.length === 0) return null;

  const nextVisit = (visitCounts.get(eventId) ?? 0) + 1;
  visitCounts.set(eventId, nextVisit);

  // First visit ALWAYS plays original V4.2 dialogue untouched
  if (nextVisit < 2) return null;

  const route = normalizeRoute(routeInput);
  const chosen = pickEntryForVisit(entries, nextVisit, route);
  if (!chosen) return null;

  return {
    visitCount: nextVisit,
    lines: chosen.lines.map((line) => ({ ...line })),
    sting: chosen.sting ?? 'none',
  };
}

export function getTrackTempoMs(trackId: string): number {
  const def = resolveTrackDef(trackId);
  return def ? def.tempoMs : 240;
}

export function hasTrack(trackId: string): boolean {
  return resolveTrackDef(trackId) !== null;
}

export const ST_CHARM_API = {
  version: '1.0.0',
  coreMotif: SHATTEREDTALE_CORE_MOTIF,
  tracks: Object.keys(SOUNDTRACK_TRACKS).map((id) => ({
    id,
    title: SOUNDTRACK_TRACKS[id].title,
    motifGroup: SOUNDTRACK_TRACKS[id].motifGroup,
    tempoMs: SOUNDTRACK_TRACKS[id].tempoMs,
  })),
  resetVisits,
  getVisitCount,
  getFollowupDialogue,
  resolveTrackDef,
  hasTrack,
  getTrackTempoMs,
  playTrackStep,
  playComicSting,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_CHARM__?: typeof ST_CHARM_API }).__ST_CHARM__ = ST_CHARM_API;
}

export {
  CHARACTER_EXPANSIONS,
  HUMOR_EVENTS,
  SHATTEREDTALE_CORE_MOTIF,
  SOUNDTRACK_TRACKS,
  isCharmSafeEventId,
  playComicSting,
  playTrackStep,
  resolveTrackDef,
};
export type { CharmEntry, CharmLine, CharmRoute, ComicStingKind };
