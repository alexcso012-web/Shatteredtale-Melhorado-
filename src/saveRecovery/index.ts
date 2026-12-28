import { closeSlotPickerModal, openSlotPickerModal } from './modal';
import {
  ACTIVE_SLOT_KEY,
  BACKUP_SAVE_KEY,
  PRIMARY_SAVE_KEY,
  SAVE_HISTORY_KEY,
  SAVE_SLOTS,
  THRONE_CHECKPOINT_KEY,
  backupBeforeReset,
  findBestRecoverableSave,
  getDefaultStorage,
  guardAutoSaveWrite,
  hasAnyRecoverableSave,
  inspectAllSaveSources,
  isValidSlotId,
  loadSaveFromKey,
  onSavePersisted,
  readSaveHistory,
  readSlotSave,
  repairMissingPrimaryMirror,
  wouldSilentlyDowngradeSave,
  type GuardedWriteResult,
  type RecoverableSaveResult,
  type SaveInspectionEntry,
  type SaveLike,
} from './saveRecovery';
import {
  archiveAllSlots,
  archiveBeforeOverwrite,
  archiveRun,
  inspectRunArchives,
  slotForKey,
} from './runArchive';

export interface STSavePickerBinding {
  getActiveSlot: () => string;
  loadByKey: (key: string) => boolean;
  getRoomName?: (roomId: string) => string | undefined;
}

export interface STSaveV703Api {
  version: string;
  PRIMARY_SAVE_KEY: string;
  ACTIVE_SLOT_KEY: string;
  BACKUP_SAVE_KEY: string;
  THRONE_CHECKPOINT_KEY: string;
  SAVE_HISTORY_KEY: string;
  SAVE_SLOTS: readonly string[];
  findBestSave: (preferredSlot?: string) => RecoverableSaveResult | null;
  hasAnySave: (preferredSlot?: string) => boolean;
  loadFromKey: (key: string) => SaveLike | null;
  backupBeforeReset: (preferredSlot?: string) => RecoverableSaveResult | null;
  onSavePersisted: (save: SaveLike | null | undefined) => void;
  guardAutoSave: (slotId: string, save: SaveLike, targetKey?: string) => GuardedWriteResult;
  wouldDowngrade: (existing: SaveLike | null | undefined, incoming: SaveLike | null | undefined) => boolean;
  readHistory: () => SaveLike[];
  repairMissingPrimaryMirror: (preferredSlot?: string) => RecoverableSaveResult | null;
  inspectAll: () => SaveInspectionEntry[];
  bindEngine: (binding: STSavePickerBinding) => void;
  openSlotPicker: () => void;
  closeSlotPicker: () => void;
}

let activeBinding: STSavePickerBinding | null = null;

const currentSlot = (): string => {
  try {
    return activeBinding?.getActiveSlot?.() ?? getDefaultStorage()?.getItem(ACTIVE_SLOT_KEY) ?? 'slot_1';
  } catch {
    return 'slot_1';
  }
};

const inspectWithArchives = (): SaveInspectionEntry[] => [
  ...inspectAllSaveSources(getDefaultStorage()),
  ...inspectRunArchives(getDefaultStorage()),
];

/** Carrega pelo seletor guardando antes a partida que ocupava o slot de destino. */
function loadKeepingCurrent(key: string): boolean {
  if (!activeBinding) return false;
  const storage = getDefaultStorage();
  // Lê antes de carregar: o motor pode gravar no slot durante o carregamento.
  const slot = slotForKey(key, loadSaveFromKey(storage, key), currentSlot());
  const previous = readSlotSave(storage, slot);
  const loaded = activeBinding.loadByKey(key);
  if (loaded) archiveRun(storage, slot, previous);
  return loaded;
}

export const ST_SAVE_V703_API: STSaveV703Api = {
  version: '7.1.0-save-integrity',
  PRIMARY_SAVE_KEY,
  ACTIVE_SLOT_KEY,
  BACKUP_SAVE_KEY,
  THRONE_CHECKPOINT_KEY,
  SAVE_HISTORY_KEY,
  SAVE_SLOTS,
  findBestSave: (preferredSlot?: string) => findBestRecoverableSave(getDefaultStorage(), preferredSlot),
  hasAnySave: (preferredSlot?: string) => hasAnyRecoverableSave(getDefaultStorage(), preferredSlot),
  loadFromKey: (key: string) => loadSaveFromKey(getDefaultStorage(), key),
  backupBeforeReset: (preferredSlot?: string) => {
    archiveAllSlots(getDefaultStorage());
    return backupBeforeReset(getDefaultStorage(), preferredSlot);
  },
  onSavePersisted: (save: SaveLike | null | undefined) => onSavePersisted(save, getDefaultStorage()),
  guardAutoSave: (slotId: string, save: SaveLike, targetKey?: string) => {
    const slot = isValidSlotId(slotId) ? slotId : slotForKey('', null, currentSlot());
    archiveBeforeOverwrite(getDefaultStorage(), slot, save, targetKey);
    return guardAutoSaveWrite(getDefaultStorage(), slotId, save, targetKey);
  },
  wouldDowngrade: (existing: SaveLike | null | undefined, incoming: SaveLike | null | undefined) =>
    wouldSilentlyDowngradeSave(existing, incoming),
  readHistory: () => readSaveHistory(getDefaultStorage()),
  repairMissingPrimaryMirror: (preferredSlot?: string) => repairMissingPrimaryMirror(getDefaultStorage(), preferredSlot),
  inspectAll: () => inspectWithArchives(),
  bindEngine: (binding: STSavePickerBinding) => {
    activeBinding = binding;
  },
  openSlotPicker: () => {
    const entries = inspectWithArchives();
    const activeSlot = activeBinding?.getActiveSlot?.() ?? 'slot_1';
    openSlotPickerModal({
      entries,
      activeSlot,
      getRoomName: activeBinding?.getRoomName,
      onSelectKey: loadKeepingCurrent,
    });
  },
  closeSlotPicker: () => closeSlotPickerModal(),
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_SAVE_V703__: STSaveV703Api }).__ST_SAVE_V703__ = ST_SAVE_V703_API;
  try {
    ST_SAVE_V703_API.repairMissingPrimaryMirror();
  } catch {
    // ignore storage errors on boot
  }
}

export default ST_SAVE_V703_API;
