import { test } from 'node:test';
import assert from 'node:assert/strict';
import STV53, {
  ALL_TRUE_LAB_ROOM_IDS,
  MANDATORY_TP_FLAGS,
  NEW_TRUE_LAB_ROOM_IDS,
  augmentRoomsV53,
  buildNewTrueLabRooms,
  canCompleteTrueLabV53,
  canOpenTrueLabV53,
  executeEventAction,
  executeTrueLabAction,
  getHintDialogueLines,
  getMandatoryEventDialogue,
  getNextOrganicHint,
  isExpansionActive,
} from './index';
import type { FlagsRecord, RoomDef } from './types';

function makePostOmegaPacifistFlags(): FlagsRecord {
  return {
    killsCount: 0,
    killsRuins: 0,
    killsSnowdin: 0,
    killsWaterfall: 0,
    killsHotland: 0,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    rgOutcome: 'spared',
    muffetOutcome: 'spared',
    mettatonBossDone: true,
    mettatonOutcome: 'spared',
    blueUndyneDateDone: true,
    alphysLabVisited: true,
    asgoreDefeated: true,
    omegaFloweyDefeated: true,
    floweyEndChoice: 'spared',
  };
}

function makeFloorGrid(w: number, h: number): number[][] {
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? 38 : 37)),
  );
}

function makeMockBaseRooms(): Record<string, RoomDef> {
  return {
    snowdin_town: { id: 'snowdin_town', name: 'Snowdin', width: 32, height: 22, tiles: makeFloorGrid(32, 22), music: 'snowdin', doors: [], objects: [] },
    snowdin_brothers_house: { id: 'snowdin_brothers_house', name: 'Irmãos', width: 24, height: 16, tiles: makeFloorGrid(24, 16), music: 'snowdin', doors: [], objects: [] },
    snowdin_secret_glade: { id: 'snowdin_secret_glade', name: 'Clareira', width: 18, height: 14, tiles: makeFloorGrid(18, 14), music: 'snowdin', doors: [], objects: [] },
    waterfall_undyne_house: { id: 'waterfall_undyne_house', name: 'Undyne', width: 22, height: 15, tiles: makeFloorGrid(22, 15), music: 'waterfall', doors: [], objects: [] },
    waterfall_quiet_bridge: { id: 'waterfall_quiet_bridge', name: 'Ponte', width: 28, height: 15, tiles: makeFloorGrid(28, 15), music: 'waterfall', doors: [], objects: [] },
    mtt_resort_lobby: { id: 'mtt_resort_lobby', name: 'Resort', width: 28, height: 20, tiles: makeFloorGrid(28, 20), music: 'hotland', doors: [], objects: [] },
    hotland_lab_annex: { id: 'hotland_lab_annex', name: 'Anexo', width: 22, height: 16, tiles: makeFloorGrid(22, 16), music: 'lab', doors: [], objects: [] },
    hotland_lab: {
      id: 'hotland_lab',
      name: 'Lab',
      width: 24,
      height: 18,
      tiles: makeFloorGrid(24, 18),
      music: 'lab',
      doors: [{ x: 176, y: 16, w: 32, h: 22, targetRoom: 'true_lab_entry', spawnX: 168, spawnY: 204, spawnFacing: 'up' }],
      objects: [],
    },
    true_lab_entry: {
      id: 'true_lab_entry',
      name: 'Entry',
      width: 22,
      height: 16,
      tiles: makeFloorGrid(22, 16),
      music: 'true_lab',
      doors: [{ x: 144, y: 238, w: 64, h: 18, targetRoom: 'hotland_lab', spawnX: 184, spawnY: 56 }],
      objects: [],
    },
    true_lab_sinks: {
      id: 'true_lab_sinks',
      name: 'Sinks',
      width: 24,
      height: 16,
      tiles: makeFloorGrid(24, 16),
      music: 'true_lab',
      doors: [{ x: 366, y: 96, w: 18, h: 64, targetRoom: 'true_lab_bedroom', spawnX: 28, spawnY: 112, requiredFlag: 'trueLabRedKey' }],
      objects: [],
    },
    true_lab_bedroom: {
      id: 'true_lab_bedroom',
      name: 'Bedroom',
      width: 24,
      height: 16,
      tiles: makeFloorGrid(24, 16),
      music: 'true_lab',
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_sinks', spawnX: 334, spawnY: 112 },
        { x: 366, y: 96, w: 18, h: 64, targetRoom: 'true_lab_corridor', spawnX: 28, spawnY: 112, requiredFlag: 'trueLabYellowKey' },
      ],
      objects: [],
    },
    true_lab_corridor: {
      id: 'true_lab_corridor',
      name: 'Corridor',
      width: 26,
      height: 16,
      tiles: makeFloorGrid(26, 16),
      music: 'true_lab',
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_bedroom', spawnX: 334, spawnY: 112 },
        { x: 398, y: 96, w: 18, h: 64, targetRoom: 'true_lab_bath', spawnX: 28, spawnY: 112, requiredFlag: 'amalgamateDone' },
      ],
      objects: [],
    },
    true_lab_bath: {
      id: 'true_lab_bath',
      name: 'Bath',
      width: 24,
      height: 16,
      tiles: makeFloorGrid(24, 16),
      music: 'true_lab',
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_corridor', spawnX: 368, spawnY: 112 },
        { x: 366, y: 96, w: 18, h: 64, targetRoom: 'true_lab_power', spawnX: 28, spawnY: 112, requiredFlag: 'trueLabGreenKey' },
      ],
      objects: [],
    },
    true_lab_power: {
      id: 'true_lab_power',
      name: 'Power',
      width: 22,
      height: 16,
      tiles: makeFloorGrid(22, 16),
      music: 'true_lab',
      doors: [
        { x: 0, y: 96, w: 18, h: 64, targetRoom: 'true_lab_bath', spawnX: 334, spawnY: 112 },
        { x: 144, y: 0, w: 64, h: 18, targetRoom: 'new_home_entry', spawnX: 44, spawnY: 112, requiredFlag: 'trueLabPowerRestored' },
      ],
      objects: [],
    },
  };
}

test('1. True Lab secret passage is strictly locked until ALL 7 mandatory V5.3 events complete', () => {
  const flags = makePostOmegaPacifistFlags();
  assert.equal(isExpansionActive(flags, { lv: 1, xp: 0 }), true);
  assert.equal(canOpenTrueLabV53(flags, { lv: 1, xp: 0 }), false);

  // Even trying to force Alphys secret passage early MUST be rejected!
  executeEventAction('tpv53_complete_alphys_prep', flags);
  executeEventAction('tpv53_open_secret_passage', flags);
  assert.equal(Boolean(flags.tpV53_alphysPrepDone), false);
  assert.equal(Boolean(flags.tpV53_secretPassageOpen), false);
  assert.equal(canOpenTrueLabV53(flags), false);

  // Complete first 5 outer events one by one — still locked until BOTH Alphys events finish
  const actions = [
    'tpv53_complete_blue_zack_cook',
    'tpv53_complete_mylady_cat_tribute',
    'tpv53_complete_undyne_heart',
    'tpv53_complete_mk_promise',
    'tpv53_complete_mettaton_chance',
  ];
  for (const a of actions) {
    executeEventAction(a, flags);
    assert.equal(canOpenTrueLabV53(flags), false, `Should remain locked after ${a}`);
  }

  // Alphys prep alone is NOT enough!
  executeEventAction('tpv53_complete_alphys_prep', flags);
  assert.equal(canOpenTrueLabV53(flags), false);

  // Alphys confession finally opens the secret passage!
  executeEventAction('tpv53_open_secret_passage', flags);
  assert.equal(canOpenTrueLabV53(flags, { lv: 1, xp: 0 }), true);
  assert.equal(MANDATORY_TP_FLAGS.every((k) => Boolean(flags[k])), true);
});

test('2. Organic mini-hints step cleanly through every mandatory event & location', () => {
  const flags = makePostOmegaPacifistFlags();
  const expectedOrder = [
    ['snowdin_brothers_house', 'tpv53_complete_blue_zack_talk'],
    ['snowdin_secret_glade', 'tpv53_complete_mylady_cat_pet'],
    ['waterfall_undyne_house', 'tpv53_complete_undyne_brave'],
    ['waterfall_quiet_bridge', 'tpv53_complete_mk_thanks'],
    ['mtt_resort_lobby', 'tpv53_complete_mettaton_backstage'],
    ['hotland_lab_annex', 'tpv53_complete_alphys_prep'],
    ['hotland_lab', 'tpv53_open_secret_passage'],
  ] as const;

  for (const [roomId, action] of expectedOrder) {
    const hint = getNextOrganicHint(flags, { lv: 1, xp: 0 });
    assert.ok(hint, `Hint should exist before ${action}`);
    assert.equal(hint.roomId, roomId);
    const lines = getHintDialogueLines(flags, { lv: 1, xp: 0 });
    assert.ok(lines.length >= 2);
    executeEventAction(action, flags);
  }
  assert.equal(getNextOrganicHint(flags, { lv: 1, xp: 0 }), null);
});

test('3. My Lady & Black Cat event specifically takes place in Snowdin Secret Glade preserving lore', () => {
  const flags = makePostOmegaPacifistFlags();
  const rooms = augmentRoomsV53(makeMockBaseRooms(), flags, { lv: 1, xp: 0 });
  const glade = rooms.snowdin_secret_glade;
  assert.ok(glade.objects.some((o) => o.sprite === 'tpv53_mylady_npc' && o.onInteractId === 'tpv53_event_mylady_cat'));
  assert.ok(glade.objects.some((o) => o.sprite === 'tpv53_black_cat_npc' && o.onInteractId === 'tpv53_event_mylady_cat'));

  const dlg = getMandatoryEventDialogue('tpv53_event_mylady_cat', flags);
  assert.ok(dlg && dlg.length >= 5);
  const fullText = dlg.map((l) => l.text).join(' ');
  assert.match(fullText, /My Lady/i);
  assert.match(fullText, /Gata Preta|gata preta/i);
  assert.match(fullText, /Snowdin|Clareira Oculta/i);
  assert.match(fullText, /auréola/i);
});

test('4. All 14 True Lab labyrinth rooms exist with walkable carved doors & zero deadlocks (BFS proof)', () => {
  const flags = makePostOmegaPacifistFlags();
  const newRooms = buildNewTrueLabRooms(flags);
  assert.equal(Object.keys(newRooms).length, NEW_TRUE_LAB_ROOM_IDS.length);

  const rooms = augmentRoomsV53(makeMockBaseRooms(), flags, { lv: 1, xp: 0 });
  for (const id of ALL_TRUE_LAB_ROOM_IDS) {
    assert.ok(rooms[id], `Missing room ${id}`);
    // Every spawn landing point must be on walkable tile 37!
    for (const d of rooms[id].doors) {
      if (d.targetRoom === 'new_home_entry' || d.targetRoom === 'hotland_lab') continue;
      const target = rooms[d.targetRoom];
      assert.ok(target, `Door target missing: ${id} -> ${d.targetRoom}`);
      const tx = Math.floor(d.spawnX / 16);
      const ty = Math.floor(d.spawnY / 16);
      assert.equal(
        target.tiles[ty]?.[tx],
        37,
        `Non-walkable spawn for ${id} -> ${d.targetRoom} at (${tx},${ty})`,
      );
    }
  }

  // BFS reachability when puzzles & keys are solved
  const solved: FlagsRecord = {
    ...flags,
    trueLabRedKey: true,
    trueLabYellowKey: true,
    trueLabGreenKey: true,
    trueLabBlueKey: true,
    amalgamateDone: true,
    trueLabMirrorUnlocked: true,
    trueLabDtStabilized: true,
    trueLabCircuitSolved: true,
    trueLabBatteryFound: true,
    trueLabPowerRestored: true,
  };
  const visited = new Set<string>(['true_lab_entry']);
  const queue = ['true_lab_entry'];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const room = rooms[cur];
    if (!room) continue;
    for (const d of room.doors) {
      if (d.requiredFlag && !solved[d.requiredFlag]) continue;
      if (!visited.has(d.targetRoom) && d.targetRoom.startsWith('true_lab_')) {
        visited.add(d.targetRoom);
        queue.push(d.targetRoom);
      }
    }
  }
  assert.equal(
    visited.size,
    ALL_TRUE_LAB_ROOM_IDS.length,
    `Unreachable rooms: ${ALL_TRUE_LAB_ROOM_IDS.filter((r) => !visited.has(r)).join(', ')}`,
  );
});

test('5. All cross-room True Lab puzzles (code, fuse, relays A->C->B, valves A/B, battery) solve & reset cleanly', () => {
  const flags = makePostOmegaPacifistFlags();
  // Complete mandatory events first
  for (const a of [
    'tpv53_complete_blue_zack_cook',
    'tpv53_complete_mylady_cat_cocoa',
    'tpv53_complete_undyne_heart',
    'tpv53_complete_mk_promise',
    'tpv53_complete_mettaton_chance',
    'tpv53_complete_alphys_prep',
    'tpv53_open_secret_passage',
  ]) {
    executeEventAction(a, flags);
  }
  flags.trueLabEntered = true;
  flags.trueLabRedKey = true;
  flags.trueLabYellowKey = true;
  flags.trueLabGreenKey = true;
  flags.trueLabBlueKey = true;

  // Wrong relay order resets cleanly to 0 (no softlock!)
  executeTrueLabAction('tl53_press_relay_b', flags);
  assert.equal(flags.trueLabRelayStep, 0);
  executeTrueLabAction('tl53_press_relay_a', flags);
  assert.equal(flags.trueLabRelayStep, 1);
  executeTrueLabAction('tl53_press_relay_b', flags);
  assert.equal(flags.trueLabRelayStep, 0);

  // Cannot take battery before valves A & B
  executeTrueLabAction('tl53_take_battery', flags);
  assert.equal(Boolean(flags.trueLabBatteryFound), false);

  // Cannot stabilize DT without fuse
  executeTrueLabAction('tl53_stabilize_dt', flags);
  assert.equal(Boolean(flags.trueLabDtStabilized), false);

  // Now solve every single puzzle properly!
  executeTrueLabAction('tl53_take_fuse', flags);
  executeTrueLabAction('tl53_stabilize_dt', flags);
  executeTrueLabAction('tl53_press_relay_a', flags);
  executeTrueLabAction('tl53_press_relay_c', flags);
  executeTrueLabAction('tl53_press_relay_b', flags);
  executeTrueLabAction('tl53_turn_valve_a', flags);
  executeTrueLabAction('tl53_turn_valve_b', flags);
  executeTrueLabAction('tl53_take_battery', flags);

  assert.equal(canCompleteTrueLabV53(flags, { lv: 1, xp: 0 }), true);
});

test('6. Save sanitization blocks premature True Lab skips while preserving earned progress & Genocide immunity', () => {
  const premature = makePostOmegaPacifistFlags();
  premature.trueLabEntered = true;
  premature.trueLabCompleted = true;
  premature.trueLabPowerRestored = true;
  premature.tpV53_secretPassageOpen = true;
  STV53.sanitizeFlags(premature, { lv: 1, xp: 0 });
  assert.equal(premature.tpV53_secretPassageOpen, false);
  assert.equal(premature.trueLabEntered, false);
  assert.equal(premature.trueLabCompleted, false);

  // Genocide player never gets V5.3 Pacifist events injected
  const geno: FlagsRecord = { killsCount: 55, omegaFloweyDefeated: false };
  assert.equal(isExpansionActive(geno, { lv: 19, xp: 50000 }), false);
  assert.equal(getNextOrganicHint(geno, { lv: 19, xp: 50000 }), null);
});

test('7. V5.4 continuity fix: Undyne event and hint feature Blue (NOT Alphys) and stay save-compatible', () => {
  const flags = makePostOmegaPacifistFlags();
  flags.tpV53_blueZackDone = true;
  flags.tpV53_myLadyCatDone = true;

  const hint = getNextOrganicHint(flags, { lv: 1, xp: 0 });
  assert.ok(hint);
  assert.equal(hint.flag, 'tpV53_undyneDone');
  assert.match(hint.text, /Blue/i);
  assert.doesNotMatch(hint.text, /Alphys/i);

  const preDlg = getMandatoryEventDialogue('tpv53_event_undyne', flags, { lv: 1, xp: 0 });
  assert.ok(preDlg && preDlg.length >= 6);
  const preSerialized = JSON.stringify(preDlg);
  assert.match(preSerialized, /Blue Natsuki/i);
  assert.match(preSerialized, /blue_flustered|blue_smirk|blue_calm/i);
  assert.match(preSerialized, /undyne_blush/i);
  assert.match(preSerialized, /Zack/i);
  assert.doesNotMatch(preSerialized, /Alphys/i);
  assert.doesNotMatch(preSerialized, /carta/i);

  // Action IDs stay identical so V5.3 saves remain 100% compatible
  assert.match(preSerialized, /tpv53_complete_undyne_heart/);
  assert.match(preSerialized, /tpv53_complete_undyne_brave/);

  // Simulate an old V5.3 save where tpV53_undyneDone is already true
  flags.tpV53_undyneDone = true;
  const postDlg = getMandatoryEventDialogue('tpv53_event_undyne', flags, { lv: 1, xp: 0 });
  assert.ok(postDlg && postDlg.length >= 3);
  const undyneOwnLines = JSON.stringify(postDlg.slice(0, 3));
  assert.match(undyneOwnLines, /Blue Natsuki/i);
  assert.doesNotMatch(undyneOwnLines, /envelope|carta|Alphys/i);
});
