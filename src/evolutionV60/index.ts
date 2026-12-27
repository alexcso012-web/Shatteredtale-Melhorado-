/**
 * Shatteredtale V6.0 — Evolution Engine Entrypoint.
 * Attaches `window.__ST_EVO_V60__` providing 100% free procedural WebAudio foley,
 * living overworld atmosphere, region arrival plaques, step micro-particles,
 * subtle [Z] interact prompts, and purely visual battle presentation juice.
 */
import {
  classifyRegion,
  createRegionParticles,
  drawInteractPrompt,
  drawRegionParticles,
  drawRegionPlaque,
  drawStepPuffs,
  REGION_META,
  spawnStepPuff,
  tickAtmosphere,
  triggerRegionPlaque,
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
  reset: () => void;
  onRoomChange: (
    fromRoom: string,
    toRoom: string,
    ctx: AudioContext | null | undefined,
    muted: boolean,
    sfxVolume: number,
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
  version: '6.0-evolution',
  classifyRegion,

  reset(): void {
    const fresh = createInitialState();
    Object.assign(state, fresh);
  },

  onRoomChange(fromRoom, toRoom, audioCtx, muted, sfxVolume): void {
    if (!toRoom) return;
    const prevRegion = fromRoom ? classifyRegion(fromRoom) : state.currentRegion;
    const nextRegion = classifyRegion(toRoom);
    state.currentRoom = toRoom;
    state.currentRegion = nextRegion;
    state.stepPuffs = [];
    state.stepAccum = 0;

    if (fromRoom && fromRoom !== toRoom) {
      playDoorSfx(audioCtx, muted, sfxVolume, REGION_META[nextRegion].doorMaterial);
    }
    if (!fromRoom || prevRegion !== nextRegion) {
      triggerRegionPlaque(state, nextRegion);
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

  tickWorld(dt, roomId, mode, audioCtx, muted, musicVolume): void {
    if (mode === 'paused' || mode === 'title' || mode === 'gameover') return;
    tickAtmosphere(state, dt, roomId);
    if (mode === 'overworld') {
      const region = classifyRegion(roomId);
      state.ambienceTimer += Math.max(0, Math.min(0.05, dt));
      if (state.ambienceTimer >= state.ambienceCooldown) {
        state.ambienceTimer = 0;
        state.ambienceCooldown = 3.2 + Math.random() * 4.4;
        playAmbiencePulse(audioCtx, muted, musicVolume, region);
      }
    }
  },

  renderWorldOverlay(ctx, roomId, camX, camY, isGenocide, nearestInteract, mode, t): void {
    const region = classifyRegion(roomId);
    drawStepPuffs(ctx, state, camX, camY);
    drawRegionParticles(ctx, state, region, isGenocide);
    if (mode === 'overworld' && nearestInteract) {
      drawInteractPrompt(ctx, nearestInteract.x - camX, nearestInteract.y - camY, t);
    }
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
