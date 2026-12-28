/**
 * Shatteredtale V5.3 — 14-Room Interconnected True Lab Horror Labyrinth
 * + Regional Mandatory Pre-True-Lab Event Placement.
 *
 * Tile conventions (exact match to native Shatteredtale R4 True Lab):
 *   - 37 = walkable sterile lab floor
 *   - 38 = solid lab wall / partition
 */

import type { FlagsRecord, RoomDef, RoomDoor, StatsRecord } from './types';
import { isExpansionActive, canOpenTrueLabV53 } from './events';

const FLOOR = 37;
const WALL = 38;

function makeGrid(width: number, height: number): number[][] {
  const g: number[][] = [];
  for (let y = 0; y < height; y += 1) {
    const row: number[] = [];
    for (let x = 0; x < width; x += 1) {
      const border = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      const topWall = y === 1;
      row.push(border || topWall ? WALL : FLOOR);
    }
    g.push(row);
  }
  return g;
}

function carveRect(g: number[][], x0: number, y0: number, w: number, h: number, tile = FLOOR): void {
  for (let y = y0; y < y0 + h; y += 1) {
    if (y < 0 || y >= g.length) continue;
    for (let x = x0; x < x0 + w; x += 1) {
      if (x < 0 || x >= g[y].length) continue;
      g[y][x] = tile;
    }
  }
}

function carveDoor(g: number[][], side: 'n' | 's' | 'w' | 'e', pos: number, span = 4): void {
  const h = g.length;
  const w = g[0].length;
  if (side === 'n') carveRect(g, pos, 0, span, 3, FLOOR);
  if (side === 's') carveRect(g, pos, h - 2, span, 2, FLOOR);
  if (side === 'w') carveRect(g, 0, pos, 2, span, FLOOR);
  if (side === 'e') carveRect(g, w - 2, pos, 2, span, FLOOR);
}

/**
 * Builds the 8 brand-new handcrafted labyrinth rooms for the expanded True Lab.
 */
export function buildNewTrueLabRooms(_flags: FlagsRecord): Record<string, RoomDef> {
  // 1. Central Hub (Nexus) — 4-way branching crossroads!
  const nexusTiles = makeGrid(24, 18);
  carveDoor(nexusTiles, 'w', 7, 4); // to true_lab_entry
  carveDoor(nexusTiles, 'n', 10, 4); // to true_lab_power (shortcut once restored)
  carveDoor(nexusTiles, 'e', 7, 4); // to true_lab_mirror
  carveDoor(nexusTiles, 's', 10, 4); // to true_lab_archive
  // Decorative pillar dividers framing the 4 wings
  carveRect(nexusTiles, 6, 4, 1, 2, WALL);
  carveRect(nexusTiles, 17, 4, 1, 2, WALL);
  carveRect(nexusTiles, 6, 12, 1, 2, WALL);
  carveRect(nexusTiles, 17, 12, 1, 2, WALL);

  const true_lab_nexus: RoomDef = {
    id: 'true_lab_nexus',
    name: 'True Lab — Nexus Central',
    width: 24,
    height: 18,
    tiles: nexusTiles,
    music: 'true_lab',
    doors: [
      { x: 0, y: 112, w: 18, h: 64, targetRoom: 'true_lab_entry', spawnX: 300, spawnY: 112, spawnFacing: 'left' },
      {
        x: 160,
        y: 0,
        w: 64,
        h: 18,
        targetRoom: 'true_lab_power',
        spawnX: 168,
        spawnY: 204,
        spawnFacing: 'up',
        requiredFlag: 'trueLabPowerRestored',
        lockedMessage: 'A porta blindada para o Gerador só abre por dentro — ou depois que a energia central for restaurada.',
      },
      { x: 366, y: 112, w: 18, h: 64, targetRoom: 'true_lab_mirror', spawnX: 28, spawnY: 120, spawnFacing: 'right' },
      { x: 160, y: 270, w: 64, h: 18, targetRoom: 'true_lab_archive', spawnX: 168, spawnY: 48, spawnFacing: 'down' },
    ],
    objects: [
      { id: 'tl_nexus_map', x: 176, y: 116, w: 32, h: 20, solid: true, sprite: 'terminal', onInteractId: 'tl53_nexus_map' },
      { id: 'tl_nexus_sign_w', x: 46, y: 80, w: 20, h: 20, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_nexus_west_sign' },
      { id: 'tl_nexus_sign_e', x: 316, y: 80, w: 20, h: 20, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_nexus_east_sign' },
      { id: 'tl_nexus_sign_s', x: 238, y: 210, w: 20, h: 20, solid: true, sprite: 'crack_lore', onInteractId: 'tl53_nexus_south_sign' },
    ],
  };
  // Add West-North auxiliary wing door to true_lab_sinks (explicitly carved on top-left wall)
  carveDoor(nexusTiles, 'n', 3, 4);
  true_lab_nexus.doors.push({
    x: 48,
    y: 0,
    w: 64,
    h: 18,
    targetRoom: 'true_lab_sinks',
    spawnX: 28,
    spawnY: 112,
    spawnFacing: 'right',
  });

  // 2. Archive Wing (South from Nexus) — Fragmented logs + Code 4-1-9 + Relay blueprint A -> C -> B!
  const archiveTiles = makeGrid(24, 16);
  carveDoor(archiveTiles, 'n', 10, 4); // back to nexus
  carveDoor(archiveTiles, 'e', 6, 4); // to quarantine
  carveRect(archiveTiles, 8, 5, 2, 4, WALL); // shelving partition
  carveRect(archiveTiles, 15, 5, 2, 4, WALL);

  const true_lab_archive: RoomDef = {
    id: 'true_lab_archive',
    name: 'True Lab — Arquivo Lacrado',
    width: 24,
    height: 16,
    tiles: archiveTiles,
    music: 'true_lab',
    doors: [
      { x: 160, y: 0, w: 64, h: 18, targetRoom: 'true_lab_nexus', spawnX: 184, spawnY: 220, spawnFacing: 'up' },
      { x: 366, y: 96, w: 18, h: 64, targetRoom: 'true_lab_quarantine', spawnX: 28, spawnY: 112, spawnFacing: 'right' },
    ],
    objects: [
      { id: 'tl_arc_log18', x: 56, y: 66, w: 20, h: 22, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_log_18' },
      { id: 'tl_arc_log19', x: 56, y: 158, w: 20, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_log_19' },
      { id: 'tl_arc_blueprint', x: 176, y: 158, w: 24, h: 20, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_relay_blueprint' },
      { id: 'tl_arc_log21', x: 294, y: 66, w: 20, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_log_21' },
      { id: 'tl_arc_crack', x: 176, y: 110, w: 18, h: 18, solid: false, sprite: 'crack_lore', onInteractId: 'tl53_archive_whisper' },
    ],
  };

  // 3. Quarantine Wing (East from Archive) — Contains Main Fuse + Cryo Valve B + Disturbing Dead-End Bulkhead!
  const quarTiles = makeGrid(22, 16);
  carveDoor(quarTiles, 'w', 6, 4); // back to archive
  carveRect(quarTiles, 11, 4, 1, 5, WALL); // containment glass divider
  carveRect(quarTiles, 11, 11, 1, 3, WALL);

  const true_lab_quarantine: RoomDef = {
    id: 'true_lab_quarantine',
    name: 'True Lab — Ala de Quarentena',
    width: 22,
    height: 16,
    tiles: quarTiles,
    music: 'true_lab',
    doors: [
      { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_archive', spawnX: 334, spawnY: 112, spawnFacing: 'left' },
    ],
    objects: [
      { id: 'tl_quar_fuse', x: 76, y: 60, w: 20, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_quarantine_fuse' },
      { id: 'tl_quar_valve_b', x: 248, y: 56, w: 22, h: 22, solid: true, sprite: 'lab_vat', onInteractId: 'tl53_valve_b' },
      { id: 'tl_quar_log24', x: 248, y: 182, w: 20, h: 22, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_log_24' },
      { id: 'tl_quar_deadend', x: 318, y: 102, w: 16, h: 36, solid: true, sprite: 'crack_lore', onInteractId: 'tl53_deadend_bulkhead' },
    ],
  };

  // 4. Mirror Hallway (East from Nexus) — Uncanny delayed reflection + Biometric Code Lock (4-1-9)!
  const mirrorTiles = makeGrid(22, 16);
  carveDoor(mirrorTiles, 'w', 6, 4); // back to nexus
  carveDoor(mirrorTiles, 'e', 6, 4); // to DT core (requires trueLabMirrorUnlocked)
  carveRect(mirrorTiles, 7, 3, 8, 1, WALL); // mirror backing wall

  const true_lab_mirror: RoomDef = {
    id: 'true_lab_mirror',
    name: 'True Lab — Corredor do Espelho',
    width: 22,
    height: 16,
    tiles: mirrorTiles,
    music: 'true_lab',
    doors: [
      { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_nexus', spawnX: 334, spawnY: 120, spawnFacing: 'left' },
      {
        x: 334,
        y: 96,
        w: 18,
        h: 64,
        targetRoom: 'true_lab_dt_core',
        spawnX: 28,
        spawnY: 112,
        spawnFacing: 'right',
        requiredFlag: 'trueLabMirrorUnlocked',
        lockedMessage: 'A porta biométrica exige o código de 3 dígitos do Arquivo Lacrado.',
      },
    ],
    objects: [
      { id: 'tl_mirror_glass', x: 152, y: 66, w: 48, h: 24, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_uncanny_mirror' },
      { id: 'tl_mirror_keypad', x: 282, y: 68, w: 20, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_mirror_keypad' },
      { id: 'tl_mirror_note', x: 76, y: 174, w: 18, h: 18, solid: false, sprite: 'crack_lore', onInteractId: 'tl53_mirror_floor_note' },
    ],
  };

  // 5. DT Extractor Core (East from Mirror) — Massive humming Determination Extractor!
  const dtTiles = makeGrid(24, 16);
  carveDoor(dtTiles, 'w', 6, 4); // back to mirror
  carveDoor(dtTiles, 's', 10, 4); // to ventilation relay room
  // Containment flanks around central reactor
  carveRect(dtTiles, 5, 11, 2, 2, WALL);
  carveRect(dtTiles, 17, 11, 2, 2, WALL);

  const true_lab_dt_core: RoomDef = {
    id: 'true_lab_dt_core',
    name: 'True Lab — Extrator de Determinação',
    width: 24,
    height: 16,
    tiles: dtTiles,
    music: 'true_lab',
    doors: [
      { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_mirror', spawnX: 300, spawnY: 112, spawnFacing: 'left' },
      { x: 160, y: 238, w: 64, h: 18, targetRoom: 'true_lab_vent', spawnX: 168, spawnY: 48, spawnFacing: 'down' },
    ],
    objects: [
      { id: 'tl_dt_extractor', x: 164, y: 54, w: 56, h: 48, solid: true, sprite: 'lab_vat', onInteractId: 'tl53_dt_extractor' },
      { id: 'tl_dt_terminal', x: 92, y: 66, w: 22, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_log_25' },
      { id: 'tl_dt_vat_r', x: 280, y: 66, w: 22, h: 26, solid: true, sprite: 'lab_vat', onInteractId: 'tl53_dt_side_vat' },
    ],
  };

  // 6. Ventilation & Relay Circuit Room (South from DT Core → Shortcut North-East to Corridor!)
  const ventTiles = makeGrid(22, 16);
  carveDoor(ventTiles, 'n', 9, 4); // back to dt core
  carveDoor(ventTiles, 'w', 6, 4); // shortcut into true_lab_corridor once circuit solved!

  const true_lab_vent: RoomDef = {
    id: 'true_lab_vent',
    name: 'True Lab — Quadro de Relés',
    width: 22,
    height: 16,
    tiles: ventTiles,
    music: 'true_lab',
    doors: [
      { x: 144, y: 0, w: 64, h: 18, targetRoom: 'true_lab_dt_core', spawnX: 184, spawnY: 204, spawnFacing: 'up' },
      {
        x: 0,
        y: 96,
        w: 18,
        h: 64,
        targetRoom: 'true_lab_corridor',
        spawnX: 204,
        spawnY: 200,
        spawnFacing: 'up',
        requiredFlag: 'trueLabCircuitSolved',
        lockedMessage: 'O duto de acesso à Galeria da Determinação está travado por falta de corrente nos relés.',
      },
    ],
    objects: [
      { id: 'tl_relay_a', x: 74, y: 58, w: 22, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_relay_a' },
      { id: 'tl_relay_b', x: 164, y: 158, w: 22, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_relay_b' },
      { id: 'tl_relay_c', x: 254, y: 58, w: 22, h: 22, solid: true, sprite: 'terminal', onInteractId: 'tl53_relay_c' },
      { id: 'tl_relay_status', x: 164, y: 58, w: 22, h: 20, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_relay_status' },
    ],
  };

  // 7. Cryo Freezer Chamber (North from true_lab_corridor) — Valve A + connects East to Observation!
  const freezerTiles = makeGrid(22, 16);
  carveDoor(freezerTiles, 's', 9, 4); // back to corridor
  carveDoor(freezerTiles, 'e', 6, 4); // to observation deck
  carveRect(freezerTiles, 5, 5, 2, 3, WALL); // frosty storage pillar
  carveRect(freezerTiles, 15, 11, 2, 2, WALL);

  const true_lab_freezer: RoomDef = {
    id: 'true_lab_freezer',
    name: 'True Lab — Câmara Criogênica',
    width: 22,
    height: 16,
    tiles: freezerTiles,
    music: 'true_lab',
    doors: [
      { x: 144, y: 238, w: 64, h: 18, targetRoom: 'true_lab_corridor', spawnX: 204, spawnY: 56, spawnFacing: 'down' },
      { x: 334, y: 96, w: 18, h: 64, targetRoom: 'true_lab_observation', spawnX: 28, spawnY: 112, spawnFacing: 'right' },
    ],
    objects: [
      { id: 'tl_freezer_valve_a', x: 160, y: 58, w: 24, h: 24, solid: true, sprite: 'lab_vat', onInteractId: 'tl53_valve_a' },
      { id: 'tl_freezer_fridge', x: 64, y: 158, w: 22, h: 26, solid: true, sprite: 'fridge', onInteractId: 'tl53_freezer_shadow' },
      { id: 'tl_freezer_log26', x: 256, y: 58, w: 20, h: 22, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_log_26' },
    ],
  };

  // 8. One-Way Observation Deck (East from Freezer) — Auxiliary Battery Vault (unlocked by Valves A + B)!
  const obsTiles = makeGrid(22, 16);
  carveDoor(obsTiles, 'w', 6, 4); // back to freezer
  carveRect(obsTiles, 12, 3, 2, 10, WALL); // thick observation glass divider
  carveRect(obsTiles, 12, 6, 2, 4, FLOOR); // wide cracked maintenance door gap

  const true_lab_observation: RoomDef = {
    id: 'true_lab_observation',
    name: 'True Lab — Sala de Observação',
    width: 22,
    height: 16,
    tiles: obsTiles,
    music: 'true_lab',
    doors: [
      { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_freezer', spawnX: 300, spawnY: 112, spawnFacing: 'left' },
    ],
    objects: [
      { id: 'tl_obs_battery', x: 274, y: 100, w: 24, h: 24, solid: true, sprite: 'terminal', onInteractId: 'tl53_aux_battery' },
      { id: 'tl_obs_window', x: 96, y: 54, w: 28, h: 22, solid: true, sprite: 'lab_monitor', onInteractId: 'tl53_obs_glass' },
      { id: 'tl_obs_tape', x: 270, y: 178, w: 20, h: 22, solid: true, sprite: 'crack_lore', onInteractId: 'tl53_obs_final_tape' },
    ],
  };

  return {
    true_lab_nexus,
    true_lab_archive,
    true_lab_quarantine,
    true_lab_mirror,
    true_lab_dt_core,
    true_lab_vent,
    true_lab_freezer,
    true_lab_observation,
  };
}

/**
 * Safely adds or replaces a door in a room without creating duplicate targets.
 */
function upsertDoor(room: RoomDef, door: RoomDoor): void {
  const idx = room.doors.findIndex((d) => d.targetRoom === door.targetRoom);
  if (idx >= 0) room.doors[idx] = door;
  else room.doors.push(door);
}

/**
 * Augments the full world room map with:
 *  1. The 8 new True Lab labyrinth rooms + bidirectional rewired doors on the 6 existing True Lab rooms.
 *  2. The 7 mandatory pre-True-Lab character event triggers/NPCs (when `isExpansionActive`).
 *  3. Strict gating on `hotland_lab` → `true_lab_entry` secret passage until ALL 7 events are done!
 */
export function augmentRoomsV53(
  rooms: Record<string, RoomDef>,
  flags: FlagsRecord,
  stats?: StatsRecord | null,
): Record<string, RoomDef> {
  // 1. Add the 8 new True Lab rooms
  const added = buildNewTrueLabRooms(flags);
  Object.assign(rooms, added);

  // 2. Rewire existing 6 True Lab rooms into the non-linear labyrinth (zero softlocks!)
  const entry = rooms.true_lab_entry;
  if (entry) {
    carveDoor(entry.tiles, 'e', 6, 4);
    upsertDoor(entry, {
      x: 334,
      y: 96,
      w: 18,
      h: 64,
      targetRoom: 'true_lab_nexus',
      spawnX: 28,
      spawnY: 120,
      spawnFacing: 'right',
    });
  }

  const sinks = rooms.true_lab_sinks;
  if (sinks) {
    carveDoor(sinks.tiles, 'w', 6, 4);
    upsertDoor(sinks, {
      x: 0,
      y: 96,
      w: 18,
      h: 64,
      targetRoom: 'true_lab_nexus',
      spawnX: 68,
      spawnY: 44,
      spawnFacing: 'down',
    });
  }

  const corridor = rooms.true_lab_corridor;
  if (corridor) {
    // North door → Cryo Freezer (carve through decorative stripe row 1..2 as well!)
    carveDoor(corridor.tiles, 'n', 11, 4);
    upsertDoor(corridor, {
      x: 176,
      y: 0,
      w: 64,
      h: 18,
      targetRoom: 'true_lab_freezer',
      spawnX: 168,
      spawnY: 204,
      spawnFacing: 'up',
    });
    // South door → Ventilation Relay shortcut
    carveDoor(corridor.tiles, 's', 11, 4);
    upsertDoor(corridor, {
      x: 176,
      y: 238,
      w: 64,
      h: 18,
      targetRoom: 'true_lab_vent',
      spawnX: 28,
      spawnY: 112,
      spawnFacing: 'right',
      requiredFlag: 'trueLabCircuitSolved',
      lockedMessage: 'O duto para o Quadro de Relés só abre quando os relés do lado leste forem religados.',
    });
  }

  const power = rooms.true_lab_power;
  if (power) {
    // South shortcut door back to Central Nexus once power is restored!
    carveDoor(power.tiles, 's', 9, 4);
    upsertDoor(power, {
      x: 144,
      y: 238,
      w: 64,
      h: 18,
      targetRoom: 'true_lab_nexus',
      spawnX: 184,
      spawnY: 44,
      spawnFacing: 'down',
      requiredFlag: 'trueLabPowerRestored',
      lockedMessage: 'O portão blindado para o Nexus Central só destrava depois que a energia do gerador voltar.',
    });
  }

  // 3. Enforce strict V5.3 gating on the Secret Passage in Alphys's normal lab (`hotland_lab`)
  const lab = rooms.hotland_lab;
  if (lab) {
    const tlDoor = lab.doors.find((d) => d.targetRoom === 'true_lab_entry');
    const canEnter = canOpenTrueLabV53(flags, stats);
    if (tlDoor) {
      if (canEnter) {
        tlDoor.requiredFlag = 'tpV53_secretPassageOpen';
        tlDoor.lockedMessage = 'A passagem secreta atrás dos monitores ainda está selada.';
      } else {
        tlDoor.requiredFlag = 'tpV53_secretPassageOpen';
        tlDoor.lockedMessage =
          'A parede metálica com a placa "Banheiro" não cede. Ainda existem pessoas esperando por você antes que Alphys tenha coragem de abri-la.';
      }
    }
  }

  // 4. Inject mandatory pre-True-Lab character event hotspots when expansion is active!
  if (isExpansionActive(flags, stats)) {
    // 4a. Blue & Zack — Casa dos Irmãos (Snowdin)
    const broHouse = rooms.snowdin_brothers_house;
    if (broHouse && !broHouse.objects.some((o) => o.id === 'tpv53_blue_zack_spot')) {
      broHouse.objects.push({
        id: 'tpv53_blue_zack_spot',
        x: 178,
        y: 88,
        w: 24,
        h: 24,
        solid: false,
        sprite: 'save_star',
        onInteractId: 'tpv53_event_blue_zack',
      });
    }

    // 4b. My Lady & A Gata Preta — Clareira Oculta (Snowdin)
    const glade = rooms.snowdin_secret_glade;
    if (glade && !glade.objects.some((o) => o.id === 'tpv53_mylady_cat_spot')) {
      glade.objects.push({
        id: 'tpv53_mylady_cat_spot',
        x: 126,
        y: 92,
        w: 24,
        h: 24,
        solid: true,
        sprite: 'tpv53_mylady_npc',
        onInteractId: 'tpv53_event_mylady_cat',
      });
      glade.objects.push({
        id: 'tpv53_black_cat_spot',
        x: 152,
        y: 100,
        w: 18,
        h: 16,
        solid: true,
        sprite: 'tpv53_black_cat_npc',
        onInteractId: 'tpv53_event_mylady_cat',
      });
    }

    // Subtle glowing hint pawprint clue in Snowdin Town leading to the Glade & Brothers' House
    const sTown = rooms.snowdin_town;
    if (sTown && !flags.tpV53_myLadyCatDone && !sTown.objects.some((o) => o.id === 'tpv53_snowdin_clue')) {
      sTown.objects.push({
        id: 'tpv53_snowdin_clue',
        x: 256,
        y: 186,
        w: 18,
        h: 16,
        solid: false,
        sprite: 'crack_lore',
        onInteractId: 'tpv53_hint_beacon',
      });
    }

    // 4c. Undyne — Casa de Undyne (Waterfall)
    const uHouse = rooms.waterfall_undyne_house;
    if (uHouse && !uHouse.objects.some((o) => o.id === 'tpv53_undyne_spot')) {
      uHouse.objects.push({
        id: 'tpv53_undyne_spot',
        x: 164,
        y: 126,
        w: 24,
        h: 22,
        solid: false,
        sprite: 'save_star',
        onInteractId: 'tpv53_event_undyne',
      });
    }

    // 4d. Monster Kid — Ponte Silenciosa (Waterfall)
    const qBridge = rooms.waterfall_quiet_bridge;
    if (qBridge && !qBridge.objects.some((o) => o.id === 'tpv53_mk_spot')) {
      qBridge.objects.push({
        id: 'tpv53_mk_spot',
        x: 204,
        y: 104,
        w: 22,
        h: 22,
        solid: true,
        sprite: 'tpv53_kid_npc',
        onInteractId: 'tpv53_event_monster_kid',
      });
    }

    // 4e. Mettaton — MTT Resort Lobby (Hotland)
    const mttLobby = rooms.mtt_resort_lobby;
    if (mttLobby && !mttLobby.objects.some((o) => o.id === 'tpv53_mettaton_spot')) {
      mttLobby.objects.push({
        id: 'tpv53_mettaton_spot',
        x: 202,
        y: 174,
        w: 24,
        h: 24,
        solid: true,
        sprite: 'mettaton_npc',
        onInteractId: 'tpv53_event_mettaton',
      });
    }

    // 4f. Alphys Prep — Anexo DT (Hotland)
    const annex = rooms.hotland_lab_annex;
    if (annex && !annex.objects.some((o) => o.id === 'tpv53_alphys_prep_spot')) {
      annex.objects.push({
        id: 'tpv53_alphys_prep_spot',
        x: 158,
        y: 80,
        w: 22,
        h: 22,
        solid: true,
        sprite: 'alphys_npc',
        onInteractId: 'tpv53_event_alphys_prep',
      });
    }

    // 4g. Alphys Confession & Secret Passage — Laboratório Normal (`hotland_lab`)
    if (lab && !lab.objects.some((o) => o.id === 'tpv53_alphys_secret_spot')) {
      lab.objects.push({
        id: 'tpv53_alphys_secret_spot',
        x: 178,
        y: 44,
        w: 26,
        h: 22,
        solid: false,
        sprite: 'save_star',
        onInteractId: 'tpv53_event_alphys_secret',
      });
    }
  }

  return rooms;
}
