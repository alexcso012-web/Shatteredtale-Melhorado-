/**
 * Shatteredtale World Expansion — 7 handcrafted new exploration rooms +
 * rich prop additions inside sparse existing rooms across ALL 7 regions.
 *
 * ZERO changes to battles, combat rules, hitboxes, turns, or boss stats.
 */

export interface RoomDoor {
  x: number;
  y: number;
  w: number;
  h: number;
  targetRoom: string;
  spawnX: number;
  spawnY: number;
  spawnFacing: 'up' | 'down' | 'left' | 'right';
  requiredFlag?: string;
  lockedMessage?: string;
}

export interface RoomObject {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  solid: boolean;
  sprite: string;
  onInteractId: string;
  hiddenIfFlag?: string;
  visibleIfFlag?: string;
}

export interface WorldRoom {
  id: string;
  name: string;
  width: number;
  height: number;
  tiles: number[][];
  music: string;
  doors: RoomDoor[];
  objects: RoomObject[];
  triggers: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    onceFlag?: string;
    eventId: string;
  }>;
  encounterPool?: string[];
  encounterRate?: number;
}

export const NEW_ROOM_IDS = [
  'ruins_bell_tower',
  'toriel_home_sunroom',
  'snowdin_hot_cocoa_hut',
  'waterfall_lantern_cove',
  'hotland_observation_deck',
  'core_turbine_catwalk',
  'new_home_royal_balcony',
] as const;

export const SOLID_TILE_IDS = new Set([1, 4, 5, 6, 9, 16, 17, 19, 22, 24, 30, 31, 33, 36, 38, 40, 42, 45, 49, 52, 59]);

export function isSolidTileId(tile: number): boolean {
  return SOLID_TILE_IDS.has(tile);
}

function makeGrid(w: number, h: number, floor: number, wall: number): number[][] {
  const g: number[][] = [];
  for (let y = 0; y < h; y++) {
    const row: number[] = [];
    for (let x = 0; x < w; x++) {
      row.push(y === 0 || y === h - 1 || x === 0 || x === w - 1 ? wall : floor);
    }
    g.push(row);
  }
  return g;
}

function fillRect(g: number[][], x: number, y: number, w: number, h: number, tile: number): void {
  for (let r = y; r < y + h; r++) {
    if (!g[r]) continue;
    for (let c = x; c < x + w; c++) {
      if (g[r][c] !== undefined) g[r][c] = tile;
    }
  }
}

function carveDoorTiles(room: WorldRoom | undefined, x: number, y: number, w: number, h: number, floorTile: number): void {
  if (!room || !room.tiles) return;
  const x0 = Math.max(0, Math.floor(x / 16));
  const y0 = Math.max(0, Math.floor(y / 16));
  const x1 = Math.min(room.width - 1, Math.floor((x + w - 1) / 16));
  const y1 = Math.min(room.height - 1, Math.floor((y + h - 1) / 16));
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (room.tiles[ty]?.[tx] !== undefined && isSolidTileId(room.tiles[ty][tx])) {
        room.tiles[ty][tx] = floorTile;
      }
    }
  }
}

export function buildNewRooms(flags: Record<string, unknown>, route: string): Record<string, WorldRoom> {
  const isGeno = route === 'genocide';
  const torielGone = Boolean(flags.torielDefeated || flags.torielOutcome === 'killed' || flags.torielOutcome === 'spared');

  // 1. RUÍNAS — Campanário Antigo
  const bellTiles = makeGrid(22, 16, 0, 1);
  fillRect(bellTiles, 9, 0, 4, 2, 0); // North doorway back to ruins_plaza
  fillRect(bellTiles, 9, 2, 4, 11, 2); // Crimson runner carpet
  fillRect(bellTiles, 3, 4, 4, 4, 3); // Mossy stone alcove
  fillRect(bellTiles, 15, 4, 4, 4, 3);
  const ruinsBellTower: WorldRoom = {
    id: 'ruins_bell_tower',
    name: 'As Ruínas — Campanário Antigo',
    width: 22,
    height: 16,
    tiles: bellTiles,
    music: isGeno ? 'tense' : 'ruins',
    doors: [
      { x: 144, y: 0, w: 64, h: 18, targetRoom: 'ruins_plaza', spawnX: 184, spawnY: 238, spawnFacing: 'up' },
    ],
    objects: [
      { id: 'we_bell_obj', x: 164, y: 102, w: 24, h: 24, solid: true, sprite: 'bell_gold', onInteractId: 'we_ruins_bell_ring' },
      { id: 'we_bell_tapestry', x: 64, y: 36, w: 22, h: 20, solid: true, sprite: 'war_plaque', onInteractId: 'we_ruins_tapestry' },
      { id: 'we_bell_tea', x: 258, y: 54, w: 20, h: 18, solid: true, sprite: 'tea_table', onInteractId: 'we_ruins_bell_tea' },
      { id: 'we_bell_sign', x: 96, y: 182, w: 18, h: 18, solid: true, sprite: 'sign', onInteractId: 'we_ruins_bell_sign' },
      { id: 'we_bell_flowers', x: 242, y: 178, w: 18, h: 18, solid: true, sprite: 'flower_vase', onInteractId: 'we_ruins_bell_flowers' },
      { id: 'we_bell_brick', x: 40, y: 178, w: 18, h: 18, solid: false, sprite: 'loose_brick', onInteractId: 'we_ruins_bell_brick' },
      ...(isGeno ? [] : [{ id: 'we_bell_froggit', x: 280, y: 120, w: 18, h: 18, solid: true, sprite: 'froggit_npc', onInteractId: 'we_ruins_bell_froggit' }]),
    ],
    triggers: [],
  };

  // 2. CASA DE TORIEL — Estufa de Chá
  const sunTiles = makeGrid(22, 15, 8, 9);
  fillRect(sunTiles, 9, 0, 4, 2, 8); // North door back to toriel_home_garden
  fillRect(sunTiles, 6, 4, 10, 7, 10); // Warm central woven rug
  const torielSunroom: WorldRoom = {
    id: 'toriel_home_sunroom',
    name: 'Casa de Toriel — Estufa de Chá',
    width: 22,
    height: 15,
    tiles: sunTiles,
    music: isGeno ? 'tense' : 'home',
    doors: [
      { x: 144, y: 0, w: 64, h: 18, targetRoom: 'toriel_home_garden', spawnX: 152, spawnY: 178, spawnFacing: 'up' },
    ],
    objects: [
      { id: 'we_sun_table', x: 158, y: 84, w: 28, h: 20, solid: true, sprite: 'tea_table', onInteractId: 'we_toriel_tea_scene' },
      { id: 'we_sun_herbs', x: 44, y: 36, w: 24, h: 20, solid: true, sprite: 'planter_box', onInteractId: 'we_sun_herbs' },
      { id: 'we_sun_books', x: 256, y: 34, w: 24, h: 22, solid: true, sprite: 'bookshelf_small', onInteractId: 'we_sun_recipes' },
      { id: 'we_sun_chair', x: 106, y: 88, w: 18, h: 18, solid: true, sprite: 'chair', onInteractId: 'we_sun_chair' },
      { id: 'we_sun_lamp', x: 276, y: 156, w: 16, h: 20, solid: true, sprite: 'lamp_warm', onInteractId: 'we_sun_lamp' },
      { id: 'we_sun_window', x: 152, y: 18, w: 24, h: 16, solid: true, sprite: 'window_ruins', onInteractId: 'we_sun_window' },
      { id: 'we_sun_letter', x: 52, y: 158, w: 18, h: 16, solid: true, sprite: 'diary_desk', onInteractId: 'we_sun_letter' },
      ...(torielGone || isGeno
        ? []
        : [{ id: 'we_sun_toriel', x: 196, y: 82, w: 18, h: 22, solid: true, sprite: 'toriel', onInteractId: 'we_toriel_tea_scene' }]),
    ],
    triggers: [],
  };

  // 3. SNOWDIN — Cabana do Chocolate Quente
  const cocoaTiles = makeGrid(24, 16, 8, 9);
  fillRect(cocoaTiles, 10, 14, 4, 2, 8); // South door back to snowdin_town
  fillRect(cocoaTiles, 5, 5, 14, 6, 10); // Cozy central rug
  const snowdinCocoaHut: WorldRoom = {
    id: 'snowdin_hot_cocoa_hut',
    name: 'Snowdin — Cabana do Chocolate Quente',
    width: 24,
    height: 16,
    tiles: cocoaTiles,
    music: isGeno ? 'tense' : 'grillbys',
    doors: [
      { x: 160, y: 238, w: 64, h: 18, targetRoom: 'snowdin_town', spawnX: 60, spawnY: 222, spawnFacing: 'up' },
    ],
    objects: [
      { id: 'we_cocoa_stove', x: 54, y: 26, w: 22, h: 20, solid: true, sprite: 'stove', onInteractId: 'we_cocoa_stove' },
      { id: 'we_cocoa_counter', x: 132, y: 36, w: 48, h: 18, solid: true, sprite: 'counter', onInteractId: 'we_cocoa_menu' },
      { id: 'we_cocoa_juke', x: 294, y: 34, w: 20, h: 22, solid: true, sprite: 'jukebox_fancy', onInteractId: 'we_cocoa_juke' },
      { id: 'we_cocoa_board', x: 212, y: 24, w: 22, h: 16, solid: true, sprite: 'menu_board', onInteractId: 'we_cocoa_board' },
      { id: 'we_cocoa_table', x: 100, y: 112, w: 26, h: 18, solid: true, sprite: 'cafe_table', onInteractId: 'we_cocoa_brothers_scene' },
      { id: 'we_cocoa_mug', x: 246, y: 116, w: 18, h: 18, solid: true, sprite: 'tea_mug', onInteractId: 'we_cocoa_secret_note' },
      ...(isGeno
        ? []
        : [
            { id: 'we_cocoa_blue', x: 76, y: 112, w: 18, h: 22, solid: true, sprite: 'blue_npc', onInteractId: 'we_cocoa_brothers_scene' },
            { id: 'we_cocoa_zack', x: 132, y: 112, w: 18, h: 22, solid: true, sprite: 'zack_npc', onInteractId: 'we_cocoa_brothers_scene' },
            { id: 'we_cocoa_bear', x: 280, y: 122, w: 18, h: 20, solid: true, sprite: 'town_bear', onInteractId: 'we_cocoa_regular' },
          ]),
    ],
    triggers: [],
  };

  // 4. WATERFALL — Enseada das Lanternas Azuis
  const coveTiles = makeGrid(26, 17, 21, 22);
  fillRect(coveTiles, 11, 15, 4, 2, 21); // South door back to waterfall_hub_crossroads
  fillRect(coveTiles, 2, 2, 22, 11, 24); // Deep bioluminescent underground lake
  fillRect(coveTiles, 11, 10, 4, 6, 25); // Central mossy wooden dock
  fillRect(coveTiles, 5, 6, 16, 4, 25); // Cross pier walkway
  fillRect(coveTiles, 6, 3, 4, 3, 23); // Glowing crystal island
  fillRect(coveTiles, 16, 3, 4, 3, 23);
  fillRect(coveTiles, 8, 5, 2, 2, 25); // Tiny bridge steps to crystal islands
  fillRect(coveTiles, 16, 5, 2, 2, 25);
  const wfLanternCove: WorldRoom = {
    id: 'waterfall_lantern_cove',
    name: 'Waterfall — Enseada das Lanternas Azuis',
    width: 26,
    height: 17,
    tiles: coveTiles,
    music: isGeno ? 'tense' : 'waterfall',
    doors: [
      { x: 176, y: 254, w: 64, h: 18, targetRoom: 'waterfall_hub_crossroads', spawnX: 336, spawnY: 50, spawnFacing: 'down' },
    ],
    objects: [
      { id: 'we_cove_echo', x: 112, y: 60, w: 18, h: 18, solid: false, sprite: 'echo_flower', onInteractId: 'we_wf_lantern_echo' },
      { id: 'we_cove_crystal_l', x: 108, y: 98, w: 18, h: 18, solid: true, sprite: 'crystal_pillar', onInteractId: 'we_cove_crystal_note' },
      { id: 'we_cove_crystal_r', x: 274, y: 98, w: 18, h: 18, solid: true, sprite: 'crystal_pillar', onInteractId: 'we_cove_lantern_wish' },
      { id: 'we_cove_bench', x: 196, y: 120, w: 22, h: 18, solid: true, sprite: 'garden_bench', onInteractId: 'we_cove_bench' },
      { id: 'we_cove_fish', x: 256, y: 146, w: 18, h: 18, solid: false, sprite: 'fishing_spot', onInteractId: 'we_cove_fishing' },
      { id: 'we_cove_mush', x: 142, y: 184, w: 18, h: 18, solid: true, sprite: 'glowing_mushroom', onInteractId: 'we_cove_mushroom' },
      { id: 'we_cove_lantern', x: 248, y: 184, w: 16, h: 20, solid: true, sprite: 'lantern_post', onInteractId: 'we_cove_lantern_sign' },
    ],
    triggers: [],
  };

  // 5. HOTLAND — Deck de Observação Vulcânica
  const obsTiles = makeGrid(24, 16, 29, 31);
  fillRect(obsTiles, 10, 14, 4, 2, 29); // South door back to hotland_lab
  fillRect(obsTiles, 2, 2, 20, 3, 30); // Magma river along north panoramic glass
  fillRect(obsTiles, 4, 7, 16, 5, 34); // Observation steel deck grating
  const hlObsDeck: WorldRoom = {
    id: 'hotland_observation_deck',
    name: 'Hotland — Deck de Observação Vulcânica',
    width: 24,
    height: 16,
    tiles: obsTiles,
    music: isGeno ? 'tense' : 'lab',
    doors: [
      { x: 160, y: 238, w: 64, h: 18, targetRoom: 'hotland_lab', spawnX: 78, spawnY: 50, spawnFacing: 'down' },
    ],
    objects: [
      { id: 'we_obs_screen', x: 168, y: 84, w: 24, h: 22, solid: true, sprite: 'lab_monitor', onInteractId: 'we_hl_obs_scene' },
      { id: 'we_obs_console_l', x: 86, y: 88, w: 20, h: 20, solid: true, sprite: 'terminal', onInteractId: 'we_obs_telemetry' },
      { id: 'we_obs_console_r', x: 258, y: 88, w: 20, h: 20, solid: true, sprite: 'terminal', onInteractId: 'we_obs_ratings' },
      { id: 'we_obs_scope', x: 128, y: 82, w: 18, h: 18, solid: true, sprite: 'telescope', onInteractId: 'we_obs_magma_view' },
      { id: 'we_obs_whiteboard', x: 214, y: 82, w: 22, h: 18, solid: true, sprite: 'whiteboard', onInteractId: 'we_obs_notes' },
      { id: 'we_obs_snacks', x: 64, y: 162, w: 20, h: 18, solid: true, sprite: 'cookie_crate', onInteractId: 'we_obs_snacks' },
      ...(isGeno
        ? []
        : [{ id: 'we_obs_alphys', x: 188, y: 132, w: 18, h: 22, solid: true, sprite: 'alphys_npc', onInteractId: 'we_hl_obs_scene' }]),
    ],
    triggers: [],
  };

  // 6. CORE — Passarela das Turbinas
  const coreTiles = makeGrid(26, 16, 35, 36);
  fillRect(coreTiles, 11, 0, 4, 2, 35); // North door back to core_crossroads
  fillRect(coreTiles, 2, 4, 6, 8, 36); // West reactor chasm (solid border)
  fillRect(coreTiles, 18, 4, 6, 8, 36); // East reactor chasm (solid border)
  fillRect(coreTiles, 10, 2, 6, 12, 34); // Suspended reinforced steel catwalk
  const coreTurbine: WorldRoom = {
    id: 'core_turbine_catwalk',
    name: 'CORE — Passarela das Turbinas',
    width: 26,
    height: 16,
    tiles: coreTiles,
    music: isGeno ? 'tense' : 'core',
    doors: [
      { x: 176, y: 0, w: 64, h: 18, targetRoom: 'core_crossroads', spawnX: 184, spawnY: 206, spawnFacing: 'up' },
    ],
    objects: [
      { id: 'we_core_con', x: 180, y: 102, w: 20, h: 20, solid: true, sprite: 'terminal', onInteractId: 'we_core_turbine_log' },
      { id: 'we_core_sign', x: 148, y: 48, w: 18, h: 18, solid: true, sprite: 'sign', onInteractId: 'we_core_warning' },
      { id: 'we_core_gen', x: 204, y: 192, w: 22, h: 20, solid: true, sprite: 'power_generator', onInteractId: 'we_core_reactor_hum' },
      { id: 'we_core_crate', x: 148, y: 192, w: 18, h: 18, solid: true, sprite: 'patrol_crate', onInteractId: 'we_core_tool_crate' },
      { id: 'we_core_crack', x: 222, y: 54, w: 20, h: 20, solid: false, sprite: 'crack_lore', onInteractId: 'we_core_crack_whisper' },
    ],
    triggers: [],
  };

  // 7. NEW HOME — Sacada Real
  const nhTiles = makeGrid(24, 16, 41, 42);
  fillRect(nhTiles, 10, 14, 4, 2, 41); // South door back to new_home_house
  fillRect(nhTiles, 3, 2, 18, 4, 46); // Golden flower garden overlook edge
  fillRect(nhTiles, 8, 7, 8, 6, 39); // Carved royal balcony tiles
  const nhBalcony: WorldRoom = {
    id: 'new_home_royal_balcony',
    name: 'New Home — Sacada Real',
    width: 24,
    height: 16,
    tiles: nhTiles,
    music: isGeno ? 'tense' : 'his_theme',
    doors: [
      { x: 160, y: 238, w: 64, h: 18, targetRoom: 'new_home_house', spawnX: 200, spawnY: 36, spawnFacing: 'down' },
    ],
    objects: [
      { id: 'we_nh_bench', x: 112, y: 120, w: 24, h: 18, solid: true, sprite: 'garden_bench', onInteractId: 'we_nh_balcony_scene' },
      { id: 'we_nh_can', x: 244, y: 120, w: 18, h: 18, solid: true, sprite: 'watering_can', onInteractId: 'we_nh_watering_can' },
      { id: 'we_nh_box', x: 180, y: 108, w: 18, h: 18, solid: true, sprite: 'velvet_box', onInteractId: 'we_nh_balcony_musicbox' },
      { id: 'we_nh_lamp_l', x: 64, y: 108, w: 16, h: 20, solid: true, sprite: 'lantern_post', onInteractId: 'we_nh_city_view' },
      { id: 'we_nh_lamp_r', x: 292, y: 108, w: 16, h: 20, solid: true, sprite: 'lantern_post', onInteractId: 'we_nh_skyline_note' },
      { id: 'we_nh_flowers', x: 158, y: 68, w: 18, h: 18, solid: false, sprite: 'flower_vase', onInteractId: 'we_nh_memory_flowers' },
    ],
    triggers: [],
  };

  return {
    ruins_bell_tower: ruinsBellTower,
    toriel_home_sunroom: torielSunroom,
    snowdin_hot_cocoa_hut: snowdinCocoaHut,
    waterfall_lantern_cove: wfLanternCove,
    hotland_observation_deck: hlObsDeck,
    core_turbine_catwalk: coreTurbine,
    new_home_royal_balcony: nhBalcony,
  };
}

function addDoorIfMissing(room: WorldRoom | undefined, door: RoomDoor, floorTile: number): void {
  if (!room) return;
  if (room.doors.some((d) => d.targetRoom === door.targetRoom)) return;
  room.doors.push(door);
  carveDoorTiles(room, door.x, door.y, door.w, door.h, floorTile);
}

function addPropIfMissing(room: WorldRoom | undefined, prop: RoomObject): void {
  if (!room) return;
  if (room.objects.some((o) => o.id === prop.id)) return;
  room.objects.push(prop);
}

/**
 * Safely augments the compiled rooms map with the 7 new rooms, bidirectional doors
 * carved walkable into parent walls, and extra rich props in sparse existing rooms.
 * NEVER modifies battle objects, encounter pools, or existing locked progression doors.
 */
export function augmentRooms(rooms: Record<string, WorldRoom>, flags: Record<string, unknown>, route: string): Record<string, WorldRoom> {
  const created = buildNewRooms(flags, route);
  for (const [id, r] of Object.entries(created)) {
    rooms[id] = r;
  }

  // Bidirectional doors on the 7 parent rooms (all placed on open walls without overlapping existing doors!)
  addDoorIfMissing(
    rooms.ruins_plaza,
    { x: 160, y: 270, w: 64, h: 18, targetRoom: 'ruins_bell_tower', spawnX: 168, spawnY: 32, spawnFacing: 'down' },
    0,
  );
  addDoorIfMissing(
    rooms.toriel_home_garden,
    { x: 128, y: 206, w: 64, h: 18, targetRoom: 'toriel_home_sunroom', spawnX: 168, spawnY: 32, spawnFacing: 'down' },
    8,
  );
  addDoorIfMissing(
    rooms.snowdin_town,
    { x: 48, y: 238, w: 32, h: 18, targetRoom: 'snowdin_hot_cocoa_hut', spawnX: 184, spawnY: 208, spawnFacing: 'up' },
    13,
  );
  addDoorIfMissing(
    rooms.waterfall_hub_crossroads,
    { x: 320, y: 16, w: 48, h: 22, targetRoom: 'waterfall_lantern_cove', spawnX: 200, spawnY: 224, spawnFacing: 'up' },
    21,
  );
  addDoorIfMissing(
    rooms.hotland_lab,
    { x: 64, y: 16, w: 36, h: 22, targetRoom: 'hotland_observation_deck', spawnX: 184, spawnY: 208, spawnFacing: 'up' },
    29,
  );
  addDoorIfMissing(
    rooms.core_crossroads,
    { x: 160, y: 238, w: 64, h: 18, targetRoom: 'core_turbine_catwalk', spawnX: 200, spawnY: 32, spawnFacing: 'down' },
    35,
  );
  addDoorIfMissing(
    rooms.new_home_house,
    { x: 176, y: 0, w: 64, h: 18, targetRoom: 'new_home_royal_balcony', spawnX: 184, spawnY: 208, spawnFacing: 'up' },
    41,
  );

  // Enrich sparse existing rooms uncovered by our full-game audit
  addPropIfMissing(rooms.ruins_napstablook, { id: 'we_prop_nb_note', x: 62, y: 52, w: 18, h: 16, solid: true, sprite: 'fanfic_note', onInteractId: 'we_prop_napsta_mixtape' });
  addPropIfMissing(rooms.ruins_napstablook, { id: 'we_prop_nb_sign', x: 266, y: 52, w: 18, h: 18, solid: true, sprite: 'sign', onInteractId: 'we_prop_mossy_sign' });

  addPropIfMissing(rooms.snowdin_library, { id: 'we_prop_lib_lamp', x: 244, y: 46, w: 16, h: 20, solid: true, sprite: 'lamp_warm', onInteractId: 'we_prop_lib_lamp' });
  addPropIfMissing(rooms.snowdin_library, { id: 'we_prop_lib_stack', x: 64, y: 148, w: 18, h: 18, solid: true, sprite: 'book_stack', onInteractId: 'we_prop_lib_bookmark' });

  addPropIfMissing(rooms.snowdin_frozen_river, { id: 'we_prop_river_lantern', x: 88, y: 56, w: 16, h: 20, solid: true, sprite: 'snow_lantern', onInteractId: 'we_prop_frozen_lantern' });
  addPropIfMissing(rooms.snowdin_frozen_river, { id: 'we_prop_river_sign', x: 242, y: 56, w: 18, h: 18, solid: true, sprite: 'sign', onInteractId: 'we_prop_skate_sign' });

  addPropIfMissing(rooms.snowdin_secret_glade, { id: 'we_prop_glade_bench', x: 160, y: 132, w: 22, h: 18, solid: true, sprite: 'village_bench', onInteractId: 'we_prop_glade_bench' });
  addPropIfMissing(rooms.snowdin_secret_glade, { id: 'we_prop_glade_rune', x: 82, y: 66, w: 20, h: 20, solid: true, sprite: 'frost_monolith', onInteractId: 'we_prop_glade_rune' });

  addPropIfMissing(rooms.snowdin_zack_atelier, { id: 'we_prop_za_pot', x: 94, y: 62, w: 18, h: 18, solid: true, sprite: 'cooking_pot', onInteractId: 'we_prop_zack_spaghetti' });
  addPropIfMissing(rooms.snowdin_zack_atelier, { id: 'we_prop_za_sign', x: 246, y: 62, w: 18, h: 18, solid: true, sprite: 'zp_sign', onInteractId: 'we_prop_zack_pose_board' });

  addPropIfMissing(rooms.snowdin_zack_outpost, { id: 'we_prop_zo_mug', x: 88, y: 56, w: 18, h: 18, solid: true, sprite: 'tea_mug', onInteractId: 'we_prop_zack_thermos' });
  addPropIfMissing(rooms.snowdin_zack_outpost, { id: 'we_prop_zo_crate', x: 246, y: 56, w: 18, h: 18, solid: true, sprite: 'patrol_crate', onInteractId: 'we_prop_zack_checklist' });

  addPropIfMissing(rooms.core_entrance, { id: 'we_prop_ce_map', x: 84, y: 48, w: 20, h: 18, solid: true, sprite: 'terminal', onInteractId: 'we_prop_core_map' });
  addPropIfMissing(rooms.core_entrance, { id: 'we_prop_ce_cart', x: 246, y: 158, w: 20, h: 18, solid: true, sprite: 'patrol_crate', onInteractId: 'we_prop_core_cart' });

  addPropIfMissing(rooms.core_warrior_arena, { id: 'we_prop_cwa_sign', x: 86, y: 48, w: 18, h: 18, solid: true, sprite: 'sign', onInteractId: 'we_prop_core_warrior_sign' });

  addPropIfMissing(rooms.judgement_hall, { id: 'we_prop_jh_plaque', x: 96, y: 46, w: 18, h: 18, solid: true, sprite: 'stone_plaque', onInteractId: 'we_prop_jh_plaque' });

  return rooms;
}
