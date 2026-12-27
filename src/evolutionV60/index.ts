/**
 * Shatteredtale V6.0 — Evolution Engine Entrypoint.
 * Attaches `window.__ST_EVO_V60__` providing 100% free procedural WebAudio foley,
 * living overworld atmosphere, region arrival plaques, step micro-particles,
 * subtle [Z] interact prompts, and purely visual battle presentation juice.
 */
import {
  classifyRegion,
  createRegionParticles,
  drawRegionParticles,
  drawRegionPlaque,
  drawStepPuffs,
  resolveLocation,
  spawnStepPuff,
  tickAtmosphere,
  triggerLocationPlaque,
} from './atmosphere';
import {
  playAmbiencePulse,
  playDoorSfx,
  playFootstep,
  playHealChime,
  playHeavyHitThump,
} from './audio';
import {
  clearBattleJuice,
  drawArenaMoodParticles,
  drawBattleJuiceOverlay,
  observeBattleSnapshot,
  spawnBattleFloat,
  spawnSlashSparks,
  tickBattleJuice,
} from './battleJuice';
import type { EvoV60State, RegionId } from './types';

function createInitialState(): EvoV60State {
  return {
    currentRegion: 'ruins',
    currentRoom: '',
    currentGroupKey: '',
    stepAccum: 0,
    stepAlt: false,
    ambienceTimer: 0,
    ambienceCooldown: 3.4,
    stepPuffs: [],
    regionParticles: createRegionParticles('ruins', 16),
    regionParticlesFor: 'ruins',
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

const state: EvoV60State = createInitialState();

export interface STEvolutionV60API {
  version: string;
  classifyRegion: (roomId: string) => RegionId;
  resolveLocation: typeof resolveLocation;
  reset: () => void;
  onRoomChange: (
    fromRoom: string,
    toRoom: string,
    ctx: AudioContext | null | undefined,
    muted: boolean,
    sfxVolume: number,
    roomName?: string,
  ) => void;
  onPlayerStep: (
    roomId: string,
    playerX: number,
    playerY: number,
    movedDist: number,
    ctx: AudioContext | null | undefined,
    muted: boolean,
    sfxVolume: number,
  ) => void;
  tickWorld: (
    dt: number,
    roomId: string,
    mode: string,
    ctx: AudioContext | null | undefined,
    muted: boolean,
    musicVolume: number,
    suppressAmbience?: boolean,
  ) => void;
  renderWorldOverlay: (
    ctx: CanvasRenderingContext2D,
    roomId: string,
    camX: number,
    camY: number,
    isGenocide: boolean,
    nearestInteract: { x: number; y: number } | null,
    mode: string,
    t: number,
  ) => void;
  tickBattle: (
    dt: number,
    enemyId: string,
    isGenocide: boolean,
    playerHp: number,
    enemyHp: number,
    soulX: number,
    soulY: number,
    ctx: AudioContext | null | undefined,
    muted: boolean,
    sfxVolume: number,
  ) => void;
  onBattleExit: () => void;
  spawnMissFloat: (x?: number, y?: number) => void;
  renderArenaParticles: (
    ctx: CanvasRenderingContext2D,
    enemyId: string,
    isGenocide: boolean,
  ) => void;
  renderBattleOverlay: (ctx: CanvasRenderingContext2D) => void;
}

export const STEvolutionV60: STEvolutionV60API = {
  version: '6.1-evolution',
  classifyRegion,
  resolveLocation,

  reset(): void {
    const fresh = createInitialState();
    Object.assign(state, fresh);
  },

  onRoomChange(fromRoom, toRoom, audioCtx, muted, sfxVolume, roomName): void {
    if (!toRoom) return;
    const prevGroup = state.currentGroupKey;
    const loc = resolveLocation(toRoom, roomName);
    state.currentRoom = toRoom;
    state.currentRegion = loc.region;
    state.currentGroupKey = loc.groupKey;
    state.stepPuffs = [];
    state.stepAccum = 0;

    if (fromRoom && fromRoom !== toRoom) {
      playDoorSfx(audioCtx, muted, sfxVolume, loc.doorMaterial);
    }
    if (!fromRoom || prevGroup !== loc.groupKey) {
      triggerLocationPlaque(state, loc);
    }
  },

  onPlayerStep(roomId, playerX, playerY, movedDist, audioCtx, muted, sfxVolume): void {
    if (movedDist <= 0.05) return;
    const region = classifyRegion(roomId);
    state.stepAccum += movedDist;
    if (state.stepAccum >= 11.5) {
      state.stepAccum = 0;
      state.stepAlt = !state.stepAlt;
      spawnStepPuff(state, playerX + 8, playerY + 15, region);
      playFootstep(audioCtx, muted, sfxVolume, region, state.stepAlt);
    }
  },

  tickWorld(dt, roomId, mode, audioCtx, muted, musicVolume, suppressAmbience = false): void {
    if (mode === 'paused' || mode === 'title' || mode === 'gameover' || mode === 'chapter_end') return;
    tickAtmosphere(state, dt, roomId);
    if (mode === 'overworld' && !suppressAmbience) {
      const region = classifyRegion(roomId);
      state.ambienceTimer += Math.max(0, Math.min(0.05, dt));
      if (state.ambienceTimer >= state.ambienceCooldown) {
        state.ambienceTimer = 0;
        state.ambienceCooldown = 3.2 + Math.random() * 4.4;
        playAmbiencePulse(audioCtx, muted, musicVolume, region);
      }
    }
  },

  renderWorldOverlay(ctx, roomId, camX, camY, isGenocide): void {
    // V6.1 Root-Cause Fix (Bug A): Do NOT draw a second [Z] interact prompt here!
    // The canonical interaction prompt is already rendered once by base `np()` -> `STVisuals.drawInteractPrompt`.
    const region = classifyRegion(roomId);
    drawStepPuffs(ctx, state, camX, camY);
    drawRegionParticles(ctx, state, region, isGenocide);
    drawRegionPlaque(ctx, state);
  },

  tickBattle(dt, enemyId, isGenocide, playerHp, enemyHp, soulX, soulY, audioCtx, muted, sfxVolume): void {
    const obs = observeBattleSnapshot(state, enemyId, playerHp, enemyHp, soulX, soulY);
    if (obs.playerHealed) {
      playHealChime(audioCtx, muted, sfxVolume);
    } else if (obs.heavyHit) {
      playHeavyHitThump(audioCtx, muted, sfxVolume);
    }
    tickBattleJuice(state, dt, enemyId, isGenocide);
  },

  onBattleExit(): void {
    clearBattleJuice(state);
  },

  spawnMissFloat(x = 160, y = 48): void {
    spawnBattleFloat(state, 'ERROU', x, y, '#d8d8e8', 0.95);
    spawnSlashSparks(state, x, y + 6, '#b8c8e8', 4);
  },

  renderArenaParticles(ctx, enemyId, isGenocide): void {
    drawArenaMoodParticles(ctx, state, enemyId, isGenocide);
  },

  renderBattleOverlay(ctx): void {
    drawBattleJuiceOverlay(ctx, state);
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_EVO_V60__: STEvolutionV60API }).__ST_EVO_V60__ = STEvolutionV60;
}
