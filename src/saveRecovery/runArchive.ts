/**
 * Arquivo de partidas: guarda a partida que está prestes a ser substituída
 * (Reset, rollback ou carregamento de backup) em chaves próprias por slot.
 *
 * Motivo: `shatteredtale_save_backup_v1` acompanha o save mais recente e o
 * histórico tem só 3 entradas, então poucos minutos de uma nova partida
 * apagavam todas as cópias da anterior.
 *
 * Aditivo: nunca apaga nem altera slots, backup, histórico, Timeline ou Chara.
 */
import {
  SAVE_SLOTS,
  getSlotKey,
  isProgressedSave,
  isValidSlotId,
  parseSaveJson,
  readSlotSave,
  safeWriteJsonVerified,
  type SaveInspectionEntry,
  type SaveLike,
  type SaveSlotId,
  type StorageLike,
} from './saveRecovery';

export type ArchiveKind = 'latest' | 'longest';

/** A chave termina no slot para o motor carregar a partida no slot certo. */
export function getArchiveKey(kind: ArchiveKind, slot: SaveSlotId): string {
  return `shatteredtale_run_archive_${kind}_v1_${slot}`;
}

function read(storage: StorageLike, key: string): SaveLike | null {
  try {
    return parseSaveJson(storage.getItem(key));
  } catch {
    return null;
  }
}

const playTime = (save: SaveLike): number => Number(save.playTimeSeconds ?? 0);

/** `latest` recebe sempre a partida; `longest` só se ela não for mais curta. */
export function archiveRun(
  storage: StorageLike | null,
  slot: SaveSlotId,
  save: SaveLike | null | undefined,
): void {
  if (!storage || !save || !isProgressedSave(save)) return;
  const serialized = JSON.stringify({ ...save, slotId: slot });
  safeWriteJsonVerified(storage, getArchiveKey('latest', slot), serialized);
  const longest = read(storage, getArchiveKey('longest', slot));
  if (!longest || playTime(save) >= playTime(longest)) {
    safeWriteJsonVerified(storage, getArchiveKey('longest', slot), serialized);
  }
}

/** Chamar ANTES da gravação: tempo de jogo menor indica outra partida. */
export function archiveBeforeOverwrite(
  storage: StorageLike | null,
  slot: SaveSlotId,
  incoming: SaveLike,
  targetKey: string = getSlotKey(slot),
): void {
  if (!storage) return;
  const existing = read(storage, targetKey);
  if (existing && playTime(incoming) < playTime(existing)) {
    archiveRun(storage, slot, existing);
  }
}

export function archiveAllSlots(storage: StorageLike | null): void {
  if (!storage) return;
  for (const slot of SAVE_SLOTS) archiveRun(storage, slot, readSlotSave(storage, slot));
}

/** Mesmo critério de slot usado por `loadSaveByKey` no motor. */
export function slotForKey(key: string, save: SaveLike | null, activeSlot: string): SaveSlotId {
  const suffix = SAVE_SLOTS.find((slot) => key.endsWith(`_${slot}`));
  if (suffix) return suffix;
  if (isValidSlotId(save?.slotId)) return save.slotId;
  return isValidSlotId(activeSlot) ? activeSlot : 'slot_1';
}

/** Linhas extras para o seletor "Slots / Saves". */
export function inspectRunArchives(storage: StorageLike | null): SaveInspectionEntry[] {
  if (!storage) return [];
  const entries: SaveInspectionEntry[] = [];
  const num = (v: unknown): number | null => (typeof v === 'number' ? v : null);
  for (const slot of SAVE_SLOTS) {
    const seen = new Set<string>();
    for (const kind of ['latest', 'longest'] as const) {
      const key = getArchiveKey(kind, slot);
      const save = read(storage, key);
      if (!save) continue;
      const signature = JSON.stringify(save);
      if (seen.has(signature)) continue;
      seen.add(signature);
      entries.push({
        key,
        label: `${slot.replace('slot_', 'Slot ')}: ${kind === 'latest' ? 'partida anterior' : 'partida mais longa'}`,
        slotId: null,
        isBackup: true,
        valid: true,
        roomId: save.roomId,
        lv: num(save.stats.lv),
        hp: num(save.stats.hp),
        maxHp: num(save.stats.maxHp),
        savedAtIso: typeof save.savedAtIso === 'string' ? save.savedAtIso : null,
        save,
      });
    }
  }
  return entries;
}
