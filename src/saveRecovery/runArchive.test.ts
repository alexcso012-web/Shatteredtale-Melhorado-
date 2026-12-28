import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSlotKey, guardAutoSaveWrite, parseSaveJson, persistBackupCopy, type SaveLike, type SaveSlotId, type StorageLike } from './saveRecovery';
import { archiveAllSlots, archiveBeforeOverwrite, getArchiveKey, inspectRunArchives, slotForKey } from './runArchive';

function memory(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}
const run = (roomId: string, playTimeSeconds: number, lv = 1): SaveLike => ({
  roomId, playTimeSeconds, stats: { lv, hp: 20, maxHp: 20 }, flags: { floweyMet: true },
});
function write(s: StorageLike, save: SaveLike, slot: SaveSlotId = 'slot_1') {
  archiveBeforeOverwrite(s, slot, save);
  guardAutoSaveWrite(s, slot, save);
}
const roomAt = (s: StorageLike, key: string) => parseSaveJson(s.getItem(key))?.roomId;

test('a partida anterior sobrevive a um Reset seguido de nova partida', () => {
  const s = memory();
  write(s, run('core_hall', 7200, 8));
  archiveAllSlots(s);
  persistBackupCopy(s, run('core_hall', 7200, 8));
  for (const t of [40, 100, 160, 220]) write(s, run('ruins_hall', t));
  assert.equal(roomAt(s, getArchiveKey('latest', 'slot_1')), 'core_hall');
  assert.equal(roomAt(s, getArchiveKey('longest', 'slot_1')), 'core_hall');
  assert.equal(roomAt(s, getSlotKey('slot_1')), 'ruins_hall');
});

test('rollback sem passar pelo Reset também arquiva', () => {
  const s = memory();
  write(s, run('core_hall', 7200));
  write(s, run('ruins_hall', 50));
  assert.equal(roomAt(s, getArchiveKey('longest', 'slot_1')), 'core_hall');
});

test('um segundo Reset curto não substitui a partida mais longa', () => {
  const s = memory();
  write(s, run('core_hall', 7200));
  write(s, run('ruins_hall', 300));
  write(s, run('ruins_exit', 40));
  assert.equal(roomAt(s, getArchiveKey('latest', 'slot_1')), 'ruins_hall');
  assert.equal(roomAt(s, getArchiveKey('longest', 'slot_1')), 'core_hall');
});

test('jogo normal não cria arquivo, e os slots ficam separados', () => {
  const s = memory();
  write(s, run('a', 100));
  write(s, run('b', 200));
  write(s, run('c', 50), 'slot_2');
  assert.equal(inspectRunArchives(s).length, 0);
});

test('o seletor não repete entradas iguais e devolve ao slot certo', () => {
  const s = memory();
  write(s, run('core_hall', 7200), 'slot_2');
  archiveAllSlots(s);
  const entries = inspectRunArchives(s);
  assert.equal(entries.length, 1);
  assert.equal(slotForKey(entries[0].key, entries[0].save, 'slot_1'), 'slot_2');
});

test('armazenamento cheio não lança erro nem altera o slot', () => {
  const s = memory();
  write(s, run('core_hall', 7200));
  const before = s.getItem(getSlotKey('slot_1'));
  const full: StorageLike = { getItem: s.getItem, setItem: () => { throw new Error('quota'); } };
  assert.doesNotThrow(() => archiveAllSlots(full));
  assert.equal(s.getItem(getSlotKey('slot_1')), before);
});
