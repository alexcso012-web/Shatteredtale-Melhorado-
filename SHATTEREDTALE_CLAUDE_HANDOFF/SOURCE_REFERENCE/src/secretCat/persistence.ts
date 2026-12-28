/**
 * Per-route persistent registry for the secret Black Cat encounter.
 *
 * GUARANTEES:
 * - Stored independently for `pacifist`, `neutral`, and `genocide`.
 * - Persists across room changes, deaths, reloads, restarts, and new games on the same route.
 * - Marked immediately when the encounter BEGINS (before any intro flash or battle completes).
 * - Never interferes between the three routes.
 */
import type { CatRoute, CatSeenRegistry } from './types';

export const SECRET_CAT_STORAGE_KEY = 'shatteredtale_secret_cat_seen_v1';

export const ROUTE_FLAG_KEYS: Readonly<Record<CatRoute, string>> = {
  pacifist: 'secretCatSeenPacifist',
  neutral: 'secretCatSeenNeutral',
  genocide: 'secretCatSeenGenocide',
};

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors (private browsing / sandboxed context)
  }
  return null;
}

export function createEmptySeenRegistry(): CatSeenRegistry {
  return {
    pacifist: false,
    neutral: false,
    genocide: false,
  };
}

export function normalizeRoute(raw: string | undefined | null): CatRoute {
  if (raw === 'genocide') return 'genocide';
  if (raw === 'neutral') return 'neutral';
  return 'pacifist';
}

export function readSeenRegistry(storage: StorageLike | null = getDefaultStorage()): CatSeenRegistry {
  const base = createEmptySeenRegistry();
  if (!storage) return base;
  try {
    const raw = storage.getItem(SECRET_CAT_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<CatSeenRegistry> | null;
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      pacifist: Boolean(parsed.pacifist),
      neutral: Boolean(parsed.neutral),
      genocide: Boolean(parsed.genocide),
    };
  } catch {
    return base;
  }
}

export function writeSeenRegistry(
  reg: CatSeenRegistry,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(
      SECRET_CAT_STORAGE_KEY,
      JSON.stringify({
        pacifist: Boolean(reg.pacifist),
        neutral: Boolean(reg.neutral),
        genocide: Boolean(reg.genocide),
      }),
    );
  } catch {
    // Ignore quota errors
  }
}

export function hasSeenCatForRoute(
  route: CatRoute,
  flags?: Record<string, unknown> | null,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  const reg = readSeenRegistry(storage);
  if (reg[route]) return true;
  const flagKey = ROUTE_FLAG_KEYS[route];
  if (flags && Boolean(flags[flagKey])) return true;
  return false;
}

export function markCatSeenForRoute(
  route: CatRoute,
  flags?: Record<string, unknown> | null,
  storage: StorageLike | null = getDefaultStorage(),
): CatSeenRegistry {
  const reg = readSeenRegistry(storage);
  reg[route] = true;
  writeSeenRegistry(reg, storage);
  if (flags) {
    flags[ROUTE_FLAG_KEYS[route]] = true;
  }
  return reg;
}

export function syncSeenFlagsToObject(
  flags: Record<string, unknown>,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  const reg = readSeenRegistry(storage);
  if (reg.pacifist) flags[ROUTE_FLAG_KEYS.pacifist] = true;
  if (reg.neutral) flags[ROUTE_FLAG_KEYS.neutral] = true;
  if (reg.genocide) flags[ROUTE_FLAG_KEYS.genocide] = true;
}

export function syncFlagsIntoRegistry(
  flags: Record<string, unknown> | null | undefined,
  storage: StorageLike | null = getDefaultStorage(),
): CatSeenRegistry {
  const reg = readSeenRegistry(storage);
  if (flags) {
    let changed = false;
    (['pacifist', 'neutral', 'genocide'] as const).forEach((r) => {
      if (flags[ROUTE_FLAG_KEYS[r]] && !reg[r]) {
        reg[r] = true;
        changed = true;
      }
    });
    if (changed) writeSeenRegistry(reg, storage);
  }
  return reg;
}
