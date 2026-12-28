/**
 * Shatteredtale V7.1 — Non-destructive Save Protection, Integrity Verification,
 * Silent-Downgrade Guard, Rolling History Ring & Checkpoint Recovery.
 *
 * Strictly preserves:
 *  - shatteredtale_timeline_memory_v1 (Timeline history, route clears, menu unlocks)
 *  - shatteredtale_chara_state_v1 (Chara memory)
 *  - All existing save slots (slot_1, slot_2, slot_3)
 *  - Active save key (shatteredtale_ruins_save_v1)
 *
 * NEVER invents flags, stats, inventory, or choices. Only backs up, validates,
 * guards, and recovers real saves that actually exist in storage.
 */

export const PRIMARY_SAVE_KEY = 'shatteredtale_ruins_save_v1';
export const ACTIVE_SLOT_KEY = 'shatteredtale_active_save_slot_v2';
export const BACKUP_SAVE_KEY = 'shatteredtale_save_backup_v1';
export const THRONE_CHECKPOINT_KEY = 'shatteredtale_throne_checkpoint_v1';
export const SAVE_HISTORY_KEY = 'shatteredtale_save_history_v1';
export const MAX_HISTORY_SNAPSHOTS = 3;

export const SAVE_SLOTS = ['slot_1', 'slot_2', 'slot_3'] as const;
export type SaveSlotId = (typeof SAVE_SLOTS)[number];

export interface SaveLike {
  version?: number;
  slotId?: string;
  roomId: string;
  x?: number;
  y?: number;
  facing?: string;
  stats: Record<string, unknown>;
  inventory?: unknown[];
  dimensionalBox?: unknown[];
  flags: Record<string, unknown>;
  memory?: unknown;
  playTimeSeconds?: number;
  savedAtIso?: string;
  _integrity?: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface RecoverableSaveResult {
  save: SaveLike;
  sourceKey: string;
  recoveredFromBackup: boolean;
}

export interface SaveInspectionEntry {
  key: string;
  label: string;
  slotId: SaveSlotId | null;
  isBackup: boolean;
  valid: boolean;
  roomId: string | null;
  lv: number | null;
  hp: number | null;
  maxHp: number | null;
  savedAtIso: string | null;
  save: SaveLike | null;
}

export interface GuardedWriteResult {
  written: boolean;
  blockedReason: 'invalid' | 'silent_downgrade' | 'storage_error' | 'verify_failed' | null;
  preservedKey: string | null;
}

export function getSlotKey(slot: SaveSlotId): string {
  return `${PRIMARY_SAVE_KEY}_${slot}`;
}

export function isValidSlotId(value: unknown): value is SaveSlotId {
  return value === 'slot_1' || value === 'slot_2' || value === 'slot_3';
}

export function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof globalThis !== 'undefined' && (globalThis as { localStorage?: StorageLike }).localStorage) {
      return (globalThis as { localStorage: StorageLike }).localStorage;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function isValidSaveRecord(value: unknown): value is SaveLike {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const obj = value as Record<string, unknown>;
  if (typeof obj.roomId !== 'string' || obj.roomId.trim().length === 0) return false;
  if (!obj.stats || typeof obj.stats !== 'object' || Array.isArray(obj.stats)) return false;
  if (!obj.flags || typeof obj.flags !== 'object' || Array.isArray(obj.flags)) return false;
  const stats = obj.stats as Record<string, unknown>;
  if (stats.hp !== undefined && (typeof stats.hp !== 'number' || !Number.isFinite(stats.hp))) return false;
  if (stats.maxHp !== undefined && (typeof stats.maxHp !== 'number' || !Number.isFinite(stats.maxHp))) return false;
  if (stats.lv !== undefined && (typeof stats.lv !== 'number' || !Number.isFinite(stats.lv) || stats.lv < 1)) return false;
  if (obj.inventory !== undefined && !Array.isArray(obj.inventory)) return false;
  if (obj.dimensionalBox !== undefined && !Array.isArray(obj.dimensionalBox)) return false;
  if (obj.playTimeSeconds !== undefined && (typeof obj.playTimeSeconds !== 'number' || !Number.isFinite(obj.playTimeSeconds) || obj.playTimeSeconds < 0)) {
    return false;
  }
  return true;
}

/** Deterministic lightweight FNV-1a integrity fingerprint over canonical save payload. */
export function computeSaveIntegrityHash(save: SaveLike): string {
  const payload = JSON.stringify({
    roomId: save.roomId,
    x: save.x ?? 0,
    y: save.y ?? 0,
    lv: save.stats.lv ?? 1,
    hp: save.stats.hp ?? 0,
    maxHp: save.stats.maxHp ?? 0,
    gold: save.stats.gold ?? 0,
    invLen: Array.isArray(save.inventory) ? save.inventory.length : 0,
    kills: Number(save.flags.killsCount ?? 0),
    spares: Number(save.flags.sparesCount ?? 0),
    play: Math.floor(Number(save.playTimeSeconds ?? 0)),
    floweyMet: Boolean(save.flags.floweyMet),
    torielMet: Boolean(save.flags.torielMet),
    ruinsCompleted: Boolean(save.flags.ruinsCompleted),
    omegaFloweyDefeated: Boolean(save.flags.omegaFloweyDefeated),
    barrierBroken: Boolean(save.flags.barrierBroken),
    genocideCompleted: Boolean(save.flags.genocideCompleted),
  });
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `st71-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function parseSaveJson(raw: string | null | undefined): SaveLike | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValidSaveRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function getSaveTimestampMs(save: SaveLike | null | undefined): number {
  if (!save || typeof save.savedAtIso !== 'string') return 0;
  const ts = Date.parse(save.savedAtIso);
  return Number.isFinite(ts) && ts > 0 ? ts : 0;
}

/** Returns true when a save holds real narrative, spatial, or stat progress. */
export function isProgressedSave(save: SaveLike | null | undefined): boolean {
  if (!save || !isValidSaveRecord(save)) return false;
  if (save.roomId !== 'ruins_start') return true;
  if (Number(save.playTimeSeconds ?? 0) >= 30) return true;
  if (Number(save.stats.lv ?? 1) > 1) return true;
  if (Number(save.stats.gold ?? 0) > 0) return true;
  if (Array.isArray(save.inventory) && save.inventory.length > 0) return true;
  const f = save.flags;
  if (Number(f.killsCount ?? 0) > 0 || Number(f.sparesCount ?? 0) > 0) return true;
  return Boolean(
    f.floweyMet ||
      f.torielMet ||
      f.ruinsCompleted ||
      f.torielBossDone ||
      f.snowdinCompleted ||
      f.waterfallCompleted ||
      f.hotlandCompleted ||
      f.omegaFloweyDefeated ||
      f.act5Completed ||
      f.barrierBroken ||
      f.genocideCompleted ||
      f.postGameUnlocked,
  );
}

/** Returns true when an incoming save looks like a blank/fresh start state. */
export function isFreshEmptySave(save: SaveLike | null | undefined): boolean {
  if (!save || !isValidSaveRecord(save)) return false;
  if (save.roomId !== 'ruins_start') return false;
  if (Number(save.playTimeSeconds ?? 0) >= 10) return false;
  if (Number(save.stats.lv ?? 1) > 1) return false;
  if (Number(save.stats.gold ?? 0) > 0) return false;
  if (Array.isArray(save.inventory) && save.inventory.length > 0) return false;
  const f = save.flags;
  if (Number(f.killsCount ?? 0) > 0 || Number(f.sparesCount ?? 0) > 0) return false;
  if (
    f.floweyMet ||
    f.torielMet ||
    f.ruinsCompleted ||
    f.torielBossDone ||
    f.snowdinCompleted ||
    f.waterfallCompleted ||
    f.hotlandCompleted ||
    f.omegaFloweyDefeated ||
    f.act5Completed ||
    f.barrierBroken ||
    f.genocideCompleted ||
    f.postGameUnlocked
  ) {
    return false;
  }
  return true;
}

/**
 * V7.1 Silent-Downgrade Guard: blocks automatic/accidental writes that would
 * replace a valid progressed save with a blank fresh `ruins_start` snapshot.
 */
export function wouldSilentlyDowngradeSave(
  existing: SaveLike | null | undefined,
  incoming: SaveLike | null | undefined,
): boolean {
  if (!existing || !incoming) return false;
  return isProgressedSave(existing) && isFreshEmptySave(incoming);
}

function readActiveSlot(storage: StorageLike, preferredSlot?: string): SaveSlotId {
  if (isValidSlotId(preferredSlot)) return preferredSlot;
  try {
    const stored = storage.getItem(ACTIVE_SLOT_KEY);
    if (isValidSlotId(stored)) return stored;
  } catch {
    // ignore storage errors
  }
  return 'slot_1';
}

function safeSetItem(storage: StorageLike, key: string, value: string): boolean {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Writes JSON safely and verifies that read-back succeeds and matches identically.
 * On quota/write failure or corrupted read-back, attempts to restore `prevRaw`.
 */
export function safeWriteJsonVerified(
  storage: StorageLike | null,
  key: string,
  serialized: string,
): boolean {
  if (!storage || !key) return false;
  let prevRaw: string | null = null;
  try {
    prevRaw = storage.getItem(key);
  } catch {
    prevRaw = null;
  }
  if (!safeSetItem(storage, key, serialized)) {
    return false;
  }
  try {
    const verify = storage.getItem(key);
    if (verify !== serialized) {
      if (prevRaw !== null) safeSetItem(storage, key, prevRaw);
      return false;
    }
    if (!parseSaveJson(verify)) {
      if (prevRaw !== null) safeSetItem(storage, key, prevRaw);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function snapshotSignature(save: SaveLike): string {
  return [
    save.roomId,
    String(save.stats.lv ?? 1),
    String(Number(save.flags.killsCount ?? 0)),
    String(Number(save.flags.sparesCount ?? 0)),
    String(Math.floor(Number(save.playTimeSeconds ?? 0) / 60)),
  ].join('|');
}

/** Reads the rolling backup history ring safely (strictly read-only). */
export function readSaveHistory(storage: StorageLike | null = getDefaultStorage()): SaveLike[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(SAVE_HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSaveRecord).slice(0, MAX_HISTORY_SNAPSHOTS);
  } catch {
    return [];
  }
}

/**
 * Pushes a valid progressed save into the 3-entry rolling backup history ring.
 * Never lets empty fresh `ruins_start` saves evict progressed snapshots!
 */
export function pushSaveHistory(storage: StorageLike | null, save: SaveLike): void {
  if (!storage || !isValidSaveRecord(save)) return;
  const current = readSaveHistory(storage);
  if (isFreshEmptySave(save) && current.some(isProgressedSave)) {
    return;
  }
  const sig = snapshotSignature(save);
  const filtered = current.filter((item) => snapshotSignature(item) !== sig);
  const next = [save, ...filtered].slice(0, MAX_HISTORY_SNAPSHOTS);
  try {
    safeSetItem(storage, SAVE_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors without touching primary saves
  }
}

/** Persists a safe rolling backup copy, history entry, and throne_room checkpoint. */
export function persistBackupCopy(storage: StorageLike | null, save: SaveLike): void {
  if (!storage || !isValidSaveRecord(save)) return;
  const existingBackup = parseSaveJson(storage.getItem(BACKUP_SAVE_KEY));
  if (wouldSilentlyDowngradeSave(existingBackup, save)) {
    return;
  }
  let serialized = '';
  try {
    const stamped: SaveLike = { ...save, _integrity: computeSaveIntegrityHash(save) };
    serialized = JSON.stringify(stamped);
  } catch {
    return;
  }
  safeWriteJsonVerified(storage, BACKUP_SAVE_KEY, serialized);
  if (save.roomId === 'throne_room') {
    safeWriteJsonVerified(storage, THRONE_CHECKPOINT_KEY, serialized);
  }
  pushSaveHistory(storage, save);
}

/**
 * V7.1 Guarded Write for `saveNow()` / `Zh()` / `eb()`:
 *  1. Validates incoming save schema.
 *  2. Backs up the existing valid save BEFORE replacing it.
 *  3. Refuses to silently overwrite a progressed save with a blank fresh save.
 *  4. Verifies JSON read-back integrity after writing.
 */
export function guardAutoSaveWrite(
  storage: StorageLike | null,
  slotId: string,
  incoming: SaveLike,
  targetKey?: string,
): GuardedWriteResult {
  if (!isValidSaveRecord(incoming)) {
    return { written: false, blockedReason: 'invalid', preservedKey: null };
  }
  if (!storage) {
    return { written: false, blockedReason: 'storage_error', preservedKey: null };
  }
  const safeSlot: SaveSlotId = isValidSlotId(slotId) ? slotId : readActiveSlot(storage);
  const slotKey = targetKey ?? getSlotKey(safeSlot);

  let existingSlot: SaveLike | null = null;
  let existingPrimary: SaveLike | null = null;
  try {
    existingSlot = parseSaveJson(storage.getItem(slotKey));
    existingPrimary = parseSaveJson(storage.getItem(PRIMARY_SAVE_KEY));
  } catch {
    existingSlot = null;
    existingPrimary = null;
  }

  // Always snapshot the previous valid save before any replacement
  if (existingSlot && isProgressedSave(existingSlot)) {
    persistBackupCopy(storage, existingSlot);
  } else if (existingPrimary && isProgressedSave(existingPrimary) && slotKey === PRIMARY_SAVE_KEY) {
    persistBackupCopy(storage, existingPrimary);
  }

  // Block silent downgrade of a progressed save with an empty fresh state
  if (wouldSilentlyDowngradeSave(existingSlot, incoming)) {
    return { written: false, blockedReason: 'silent_downgrade', preservedKey: slotKey };
  }
  if (slotKey === PRIMARY_SAVE_KEY && wouldSilentlyDowngradeSave(existingPrimary, incoming)) {
    return { written: false, blockedReason: 'silent_downgrade', preservedKey: PRIMARY_SAVE_KEY };
  }

  let serialized = '';
  try {
    const stamped: SaveLike = {
      ...incoming,
      slotId: incoming.slotId ?? safeSlot,
      _integrity: computeSaveIntegrityHash(incoming),
    };
    serialized = JSON.stringify(stamped);
  } catch {
    return { written: false, blockedReason: 'invalid', preservedKey: null };
  }

  const ok = safeWriteJsonVerified(storage, slotKey, serialized);
  if (!ok) {
    return { written: false, blockedReason: 'verify_failed', preservedKey: slotKey };
  }

  // Mirror to legacy primary key ONLY when this is the active slot and doesn't downgrade primary
  if (slotKey !== PRIMARY_SAVE_KEY && safeSlot === readActiveSlot(storage)) {
    if (!wouldSilentlyDowngradeSave(existingPrimary, incoming)) {
      safeWriteJsonVerified(storage, PRIMARY_SAVE_KEY, serialized);
    }
  }

  persistBackupCopy(storage, incoming);
  return { written: true, blockedReason: null, preservedKey: null };
}

/** Non-destructively inspects a single slot key (plus legacy primary key for slot_1). */
export function readSlotSave(storage: StorageLike | null, slot: SaveSlotId): SaveLike | null {
  if (!storage) return null;
  try {
    const slotRaw = storage.getItem(getSlotKey(slot));
    const parsedSlot = parseSaveJson(slotRaw);
    if (parsedSlot) return parsedSlot;
    if (slot === 'slot_1') {
      return parseSaveJson(storage.getItem(PRIMARY_SAVE_KEY));
    }
  } catch {
    return null;
  }
  return null;
}

/** Reads a specific storage key (including `SAVE_HISTORY_KEY#idx`) safely without modifying storage. */
export function loadSaveFromKey(
  storage: StorageLike | null = getDefaultStorage(),
  key: string,
): SaveLike | null {
  if (!storage || !key) return null;
  if (key.startsWith(`${SAVE_HISTORY_KEY}#`)) {
    const idx = Number.parseInt(key.slice(SAVE_HISTORY_KEY.length + 1), 10);
    if (!Number.isFinite(idx) || idx < 0) return null;
    const history = readSaveHistory(storage);
    return history[idx] ?? null;
  }
  try {
    return parseSaveJson(storage.getItem(key));
  } catch {
    return null;
  }
}

/**
 * Finds the best valid save to continue from:
 *  1. Checks the player's active slot FIRST (never hijacking a healthy active slot!).
 *  2. Only if the active slot is missing/corrupted, searches the legacy primary key,
 *     other slots, rolling backup, throne_room checkpoint backup, and rolling history ring,
 *     selecting the most recent valid save (never overwriting or erasing any other slot).
 */
export function findBestRecoverableSave(
  storage: StorageLike | null = getDefaultStorage(),
  preferredSlot?: string,
): RecoverableSaveResult | null {
  if (!storage) return null;
  const activeSlot = readActiveSlot(storage, preferredSlot);

  // 1. Active slot always wins if valid
  try {
    const directKey = getSlotKey(activeSlot);
    const direct = parseSaveJson(storage.getItem(directKey));
    if (direct) {
      return {
        save: { ...direct, slotId: direct.slotId ?? activeSlot },
        sourceKey: directKey,
        recoveredFromBackup: false,
      };
    }
    if (activeSlot === 'slot_1') {
      const legacy = parseSaveJson(storage.getItem(PRIMARY_SAVE_KEY));
      if (legacy) {
        return {
          save: { ...legacy, slotId: legacy.slotId ?? 'slot_1' },
          sourceKey: PRIMARY_SAVE_KEY,
          recoveredFromBackup: false,
        };
      }
    }
  } catch {
    // proceed to fallback search
  }

  // 2. Fallback: scan all remaining candidate keys (strictly read-only!)
  const candidates: Array<{ key: string; save: SaveLike; ts: number; isThrone: boolean; priority: number }> = [];
  const checkKey = (key: string, priority: number) => {
    try {
      const parsed = parseSaveJson(storage.getItem(key));
      if (!parsed) return;
      candidates.push({
        key,
        save: parsed,
        ts: getSaveTimestampMs(parsed),
        isThrone: parsed.roomId === 'throne_room',
        priority,
      });
    } catch {
      // ignore
    }
  };

  checkKey(PRIMARY_SAVE_KEY, 5);
  for (const s of SAVE_SLOTS) checkKey(getSlotKey(s), 4);
  checkKey(BACKUP_SAVE_KEY, 3);
  checkKey(THRONE_CHECKPOINT_KEY, 2);

  const history = readSaveHistory(storage);
  history.forEach((h, idx) => {
    candidates.push({
      key: `${SAVE_HISTORY_KEY}#${idx}`,
      save: h,
      ts: getSaveTimestampMs(h),
      isThrone: h.roomId === 'throne_room',
      priority: 1,
    });
  });

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (a.ts !== b.ts) return b.ts - a.ts;
    if (a.isThrone !== b.isThrone) return a.isThrone ? -1 : 1;
    return b.priority - a.priority;
  });

  const best = candidates[0];
  return {
    save: best.save,
    sourceKey: best.key,
    recoveredFromBackup:
      best.key === BACKUP_SAVE_KEY ||
      best.key === THRONE_CHECKPOINT_KEY ||
      best.key.startsWith(`${SAVE_HISTORY_KEY}#`) ||
      best.key !== getSlotKey(activeSlot),
  };
}

export function hasAnyRecoverableSave(
  storage: StorageLike | null = getDefaultStorage(),
  preferredSlot?: string,
): boolean {
  return findBestRecoverableSave(storage, preferredSlot) !== null;
}

/**
 * Safely backs up existing valid saves BEFORE an explicit reset / startNewGame(!1).
 * NEVER deletes or modifies Timeline, Chara memory, menu unlocks, or other slots.
 */
export function backupBeforeReset(
  storage: StorageLike | null = getDefaultStorage(),
  preferredSlot?: string,
): RecoverableSaveResult | null {
  if (!storage) return null;
  const best = findBestRecoverableSave(storage, preferredSlot);
  if (best) {
    persistBackupCopy(storage, best.save);
  }
  // Snapshot every other valid slot into rolling history too before a manual reset
  for (const slot of SAVE_SLOTS) {
    const slotSave = readSlotSave(storage, slot);
    if (slotSave && isProgressedSave(slotSave)) {
      pushSaveHistory(storage, slotSave);
    }
  }
  try {
    const existingThrone = parseSaveJson(storage.getItem(THRONE_CHECKPOINT_KEY));
    if (!existingThrone) {
      let newestThrone: SaveLike | null = null;
      let newestTs = -1;
      for (const key of [PRIMARY_SAVE_KEY, ...SAVE_SLOTS.map(getSlotKey), BACKUP_SAVE_KEY]) {
        const parsed = parseSaveJson(storage.getItem(key));
        if (parsed && parsed.roomId === 'throne_room') {
          const ts = getSaveTimestampMs(parsed);
          if (ts > newestTs) {
            newestTs = ts;
            newestThrone = parsed;
          }
        }
      }
      if (newestThrone) {
        safeWriteJsonVerified(storage, THRONE_CHECKPOINT_KEY, JSON.stringify(newestThrone));
      }
    }
  } catch {
    // ignore
  }
  return best;
}

/** Mirror-syncs a valid throne_room or normal save into backup without affecting other slots. */
export function onSavePersisted(
  save: SaveLike | null | undefined,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage || !save || !isValidSaveRecord(save)) return;
  persistBackupCopy(storage, save);
}

/**
 * Restores a backup save non-destructively into the legacy key if primary key was missing
 * while a valid slot or backup exists — NEVER overwriting a healthy primary save.
 */
export function repairMissingPrimaryMirror(
  storage: StorageLike | null = getDefaultStorage(),
  preferredSlot?: string,
): RecoverableSaveResult | null {
  if (!storage) return null;
  const existingPrimary = parseSaveJson(storage.getItem(PRIMARY_SAVE_KEY));
  if (existingPrimary) {
    return {
      save: existingPrimary,
      sourceKey: PRIMARY_SAVE_KEY,
      recoveredFromBackup: false,
    };
  }
  const best = findBestRecoverableSave(storage, preferredSlot);
  if (!best) return null;
  try {
    safeWriteJsonVerified(storage, PRIMARY_SAVE_KEY, JSON.stringify(best.save));
  } catch {
    // ignore
  }
  return best;
}

export function inspectAllSaveSources(
  storage: StorageLike | null = getDefaultStorage(),
): SaveInspectionEntry[] {
  if (!storage) return [];
  const defs: Array<{ key: string; label: string; slotId: SaveSlotId | null; isBackup: boolean }> = [
    { key: getSlotKey('slot_1'), label: 'Slot 1', slotId: 'slot_1', isBackup: false },
    { key: getSlotKey('slot_2'), label: 'Slot 2', slotId: 'slot_2', isBackup: false },
    { key: getSlotKey('slot_3'), label: 'Slot 3', slotId: 'slot_3', isBackup: false },
    { key: THRONE_CHECKPOINT_KEY, label: 'Checkpoint Sala do Trono', slotId: null, isBackup: true },
    { key: BACKUP_SAVE_KEY, label: 'Backup Automático', slotId: null, isBackup: true },
    { key: PRIMARY_SAVE_KEY, label: 'Save Principal (Espelho)', slotId: null, isBackup: true },
  ];

  const entries: SaveInspectionEntry[] = defs.map((d) => {
    let raw: string | null = null;
    try {
      raw = storage.getItem(d.key);
    } catch {
      raw = null;
    }
    const parsed = parseSaveJson(raw);
    if (!parsed) {
      return {
        ...d,
        valid: false,
        roomId: null,
        lv: null,
        hp: null,
        maxHp: null,
        savedAtIso: null,
        save: null,
      };
    }
    return {
      ...d,
      valid: true,
      roomId: parsed.roomId,
      lv: typeof parsed.stats.lv === 'number' ? parsed.stats.lv : null,
      hp: typeof parsed.stats.hp === 'number' ? parsed.stats.hp : null,
      maxHp: typeof parsed.stats.maxHp === 'number' ? parsed.stats.maxHp : null,
      savedAtIso: typeof parsed.savedAtIso === 'string' ? parsed.savedAtIso : null,
      save: parsed,
    };
  });

  // Append valid rolling history entries so players can recover earlier snapshots too
  const history = readSaveHistory(storage);
  history.forEach((h, idx) => {
    entries.push({
      key: `${SAVE_HISTORY_KEY}#${idx}`,
      label: `Histórico de Backup #${idx + 1}`,
      slotId: null,
      isBackup: true,
      valid: true,
      roomId: h.roomId,
      lv: typeof h.stats.lv === 'number' ? h.stats.lv : null,
      hp: typeof h.stats.hp === 'number' ? h.stats.hp : null,
      maxHp: typeof h.stats.maxHp === 'number' ? h.stats.maxHp : null,
      savedAtIso: typeof h.savedAtIso === 'string' ? h.savedAtIso : null,
      save: h,
    });
  });

  return entries;
}
