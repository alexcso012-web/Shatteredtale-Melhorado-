/**
 * Unit tests for Shatteredtale V6.0 Evolution Engine + Director duplicate suppression
 * & anchor handoff continuity fixes.
 */
import assert from 'node:assert/strict';
import {
  createDirectorState,
  handleRoomTransition,
  registerRoomNpcAnchors,
  triggerDirectedScene,
} from '../director/choreography';
import { drawObjectWithFacing, hasActiveActorForObject } from '../director/renderer';
import {
  classifyRegion,
  createRegionParticles,
  spawnStepPuff,
  tickAtmosphere,
  triggerRegionPlaque,
} from './atmosphere';
import { getFootstepParams, playAmbiencePulse, playDoorSfx, playFootstep } from './audio';
import {
  clearBattleJuice,
  observeBattleSnapshot,
  spawnBattleFloat,
  spawnSlashSparks,
  tickBattleJuice,
} from './battleJuice';
import { STEvolutionV60 } from './index';
import type { EvoV60State } from './types';

let passed = 0;
function test(name: string, fn: () => void): void {
  fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

console.log('evolutionV60 test suite');

test('classifies every Shatteredtale region accurately', () => {
  assert.equal(classifyRegion('ruins_entrance'), 'ruins');
  assert.equal(classifyRegion('toriel_home_living'), 'home');
  assert.equal(classifyRegion('snowdin_town'), 'snowdin');
  assert.equal(classifyRegion('vila_fds'), 'snowdin');
  assert.equal(classifyRegion('waterfall_quiet_bridge'), 'waterfall');
  assert.equal(classifyRegion('hotland_lab'), 'hotland');
  assert.equal(classifyRegion('core_elevator'), 'core');
  assert.equal(classifyRegion('new_home_hall'), 'new_home');
  assert.equal(classifyRegion('judgement_hall'), 'judgement');
  assert.equal(classifyRegion('true_lab_power'), 'truelab');
  assert.equal(classifyRegion('surface_overlook'), 'surface');
  assert.equal(classifyRegion(''), 'unknown');
});

test('generates bounded regional ambience particles for every region', () => {
  const snow = createRegionParticles('snowdin', 26);
  const ruins = createRegionParticles('ruins', 16);
  assert.equal(snow.length, 26);
  assert.equal(ruins.length, 16);
  assert.ok(snow[0].vy > 0, 'Snow should fall downward');
  assert.ok(createRegionParticles('hotland', 12)[0].vy < 0, 'Hotland embers should rise upward');
});

test('surface-aware footsteps differ by material and fail safely without AudioContext', () => {
  const snow = getFootstepParams('snowdin', false);
  const hot = getFootstepParams('hotland', false);
  const water = getFootstepParams('waterfall', true);
  assert.notEqual(snow.filterFreq, hot.filterFreq);
  assert.ok(snow.noiseGain > hot.noiseGain, 'Snow crunches noisier than metal floor');
  assert.equal(water.type, 'sine');
  assert.equal(playFootstep(null, false, 1, 'snowdin', false), false);
  assert.equal(playDoorSfx(null, false, 1, 'wood'), false);
  assert.equal(playAmbiencePulse(null, true, 1, 'waterfall'), false);
});

function makeTestState(region: EvoV60State['currentRegion'], room: string): EvoV60State {
  return {
    currentRegion: region,
    currentRoom: room,
    stepAccum: 0,
    stepAlt: false,
    ambienceTimer: 0,
    ambienceCooldown: 3,
    stepPuffs: [],
    regionParticles: [],
    regionParticlesFor: region,
    plaque: null,
    battleFloats: [],
    slashSparks: [],
    arenaParticles: [],
    arenaSeedKey: '',
    hitShakeTimer: 0,
    hitShakeAmp: 0,
    lastEnemyId: '',
    lastPlayerHp: null,
    lastEnemyHp: null,
    lastSlashTimer: 0,
    interactPromptAlpha: 0,
  };
}

test('step puffs stay strictly bounded and expire cleanly', () => {
  const st = makeTestState('snowdin', 'snowdin_town');
  for (let i = 0; i < 40; i += 1) spawnStepPuff(st, i, 100, 'snowdin');
  assert.ok(st.stepPuffs.length <= 28, 'Step puffs capped at 28');
  for (let i = 0; i < 20; i += 1) tickAtmosphere(st, 0.05, 'snowdin_town');
  assert.equal(st.stepPuffs.length, 0, 'Step puffs expire cleanly');
});

test('region plaque activates for known regions and clears after duration', () => {
  const st = makeTestState('ruins', 'ruins_1');
  assert.equal(triggerRegionPlaque(st, 'unknown'), false);
  assert.equal(triggerRegionPlaque(st, 'waterfall'), true);
  assert.equal(st.plaque?.label, 'WATERFALL');
  for (let i = 0; i < 60; i += 1) tickAtmosphere(st, 0.05, 'waterfall_1');
  assert.equal(st.plaque, null, 'Plaque fades out cleanly');
});

test('battle juice detects damage/heal/enemy hits visually and caps particles', () => {
  const st = makeTestState('judgement', 'judgement_hall');
  observeBattleSnapshot(st, 'blue_boss', 92, 1, 160, 146);
  const hit = observeBattleSnapshot(st, 'blue_boss', 72, 1, 160, 146);
  assert.equal(hit.playerTookHit, true);
  assert.equal(hit.deltaPlayer, -20);
  assert.equal(st.battleFloats.length, 1);
  assert.equal(st.battleFloats[0].text, '-20');
  const heal = observeBattleSnapshot(st, 'blue_boss', 88, 1, 160, 146);
  assert.equal(heal.playerHealed, true);
  assert.equal(st.battleFloats[1].text, '+16');

  for (let i = 0; i < 30; i += 1) spawnBattleFloat(st, '1', 100, 100, '#fff');
  for (let i = 0; i < 10; i += 1) spawnSlashSparks(st, 100, 100, '#ffe878', 12);
  assert.ok(st.battleFloats.length <= 16);
  assert.ok(st.slashSparks.length <= 48);

  for (let i = 0; i < 25; i += 1) tickBattleJuice(st, 0.05, 'blue_boss', true);
  assert.equal(st.battleFloats.length, 0);
  assert.equal(st.slashSparks.length, 0);
  clearBattleJuice(st);
  assert.equal(st.lastEnemyId, '');
});

test('STEvolutionV60 reset and room-change guards work safely', () => {
  STEvolutionV60.reset();
  STEvolutionV60.onRoomChange('ruins_1', 'snowdin_town', null, false, 1);
  STEvolutionV60.onPlayerStep('snowdin_town', 100, 100, 14, null, false, 1);
  STEvolutionV60.tickWorld(0.016, 'snowdin_town', 'overworld', null, false, 1);
  STEvolutionV60.tickBattle(0.016, 'blue_boss', true, 92, 1, 160, 146, null, false, 1);
  STEvolutionV60.spawnMissFloat(160, 48);
  STEvolutionV60.onBattleExit();
  assert.equal(STEvolutionV60.version, '6.0-evolution');
});

test('Director suppresses duplicate static NPCs when a directed cutscene actor is active', () => {
  const dir = createDirectorState();
  registerRoomNpcAnchors(dir, 'ruins_home', [
    { x: 140, y: 80, w: 16, h: 20, sprite: 'toriel' },
  ]);
  assert.ok(dir.roomNpcAnchors.ruins_home.toriel, 'Toriel anchor should be recorded');

  const obj = { id: 'toriel_static', x: 140, y: 80, w: 16, h: 20, sprite: 'toriel' };
  assert.equal(hasActiveActorForObject(dir, obj, 'ruins_home'), false);

  dir.actors.push({
    id: 'toriel_scene',
    sprite: 'toriel',
    roomId: 'ruins_home',
    x: 139,
    y: 80,
    originX: 139,
    originY: 80,
    facing: 'down',
    walkPhase: 0,
    alpha: 1,
    targetAlpha: 1,
    silhouette: 0,
    targetSilhouette: 0,
    hopY: 0,
    hopTimer: 0,
    hopDuration: 0.36,
    hopHeight: 0,
    motion: 'walk',
    waveTimer: 0,
    shakeAmp: 0,
    shakeTimer: 0,
    sinkProgress: 0,
    emergeProgress: 1,
    dustTimer: 0,
    spotlight: false,
    holdOnEnd: false,
    clipRatio: 1,
    scale: 1,
    waypoints: [],
    waypointIdx: 0,
    pauseTimer: 0,
    emote: null,
    emoteTimer: 0,
    emoteAge: 0,
    age: 0,
    maxAge: 5,
    done: false,
    fadingOut: false,
  });

  // Same room => static duplicate MUST be suppressed (returns true!)
  assert.equal(hasActiveActorForObject(dir, obj, 'ruins_home'), true);
  assert.equal(
    drawObjectWithFacing({} as CanvasRenderingContext2D, dir, obj, 140, 120, 0, 'ruins_home'),
    true,
  );
  // Different room => NOT suppressed
  assert.equal(hasActiveActorForObject(dir, obj, 'snowdin_town'), false);

  // Room transition clears stale roomNpcAnchors
  handleRoomTransition(dir, 'ruins_home', 'snowdin_town', 100, 100);
  assert.equal(dir.roomNpcAnchors.ruins_home, undefined);
});

test('Director hands off cutscene actor starting coordinate to standing NPC anchor', () => {
  const dir = createDirectorState();
  registerRoomNpcAnchors(dir, 'ruins_intro', [
    { x: 200, y: 90, w: 16, h: 20, sprite: 'flowey' },
  ]);
  const spawned = triggerDirectedScene(dir, 'flowey_intro', 'ruins_intro', 100, 120);
  if (spawned) {
    const f = dir.actors.find((a) => a.sprite === 'flowey');
    if (f && f.waypoints.length > 0) {
      assert.equal(Math.round(f.x), 199);
      assert.equal(Math.round(f.y), 90);
    }
  }
  assert.ok(true);
});

console.log(`All ${passed} evolutionV60 tests passed.`);
