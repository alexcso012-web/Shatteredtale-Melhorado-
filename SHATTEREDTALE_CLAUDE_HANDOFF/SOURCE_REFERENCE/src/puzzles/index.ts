import {
  drawHotlandPuzzleOverlay,
  stepHotlandPuzzle,
} from './hotlandPuzzles';
import {
  createIdleChaseState,
  drawUndyneChaseOverlay,
  isChaseRoomId,
  startChaseForRoom,
  stepUndyneChase,
  UndyneChaseState,
} from './undyneChase';
import {
  createInitialSpinDemoState,
  drawZackDemoOverlay,
  getZackGauntletDialogue,
  getZackIcePuzzleDialogue,
  startZackDemo,
  stepZackDemo,
  ZackDialogueLine,
  ZackSpinDemoState,
} from './zackPuzzles';

export interface STPuzzleAPI {
  version: string;
  zackDemo: ZackSpinDemoState;
  chase: UndyneChaseState;
  getZackIcePuzzleDialogue: (flags: Record<string, unknown>, route: string) => ZackDialogueLine[];
  getZackGauntletDialogue: (flags: Record<string, unknown>, route: string) => ZackDialogueLine[];
  triggerZackDemo: (
    roomId: string,
    kind: ZackSpinDemoState['kind'],
    zackX: number,
    zackY: number,
    blueX: number,
    blueY: number,
  ) => void;
  tickWorld: (
    roomId: string,
    playerX: number,
    playerY: number,
    playerHp: number,
    flags: Record<string, unknown>,
    route: string,
    t: number,
    dt: number,
  ) => {
    pushX: number;
    pushY: number;
    damage: number;
    died: boolean;
    playHurt: boolean;
    playSpear: boolean;
    warningFlash: boolean;
    statusBanner?: string;
    chaseActive: boolean;
  };
  ensureChaseForRoom: (
    roomId: string,
    playerX: number,
    playerY: number,
    flags: Record<string, unknown>,
    route: string,
  ) => void;
  stopChase: () => void;
  tickDemoOnly: (dt: number) => void;
  drawWorldOverlays: (
    ctx: CanvasRenderingContext2D,
    roomId: string,
    flags: Record<string, unknown>,
    camX: number,
    camY: number,
    playerHp: number,
    playerMaxHp: number,
    t: number,
  ) => void;
}

let lastHazardSfxAt = -10;

const STPuzzles: STPuzzleAPI = {
  version: '4.2-puzzles-chase',
  zackDemo: createInitialSpinDemoState(),
  chase: createIdleChaseState(),
  getZackIcePuzzleDialogue(flags, route) {
    return getZackIcePuzzleDialogue(flags, route, this.zackDemo.repeatCount);
  },
  getZackGauntletDialogue(flags, route) {
    return getZackGauntletDialogue(flags, route);
  },
  triggerZackDemo(roomId, kind, zackX, zackY, blueX, blueY) {
    this.zackDemo = startZackDemo(this.zackDemo, roomId, kind, zackX, zackY, blueX, blueY);
  },
  tickDemoOnly(dt) {
    this.zackDemo = stepZackDemo(this.zackDemo, dt);
  },
  ensureChaseForRoom(roomId, playerX, playerY, flags, route) {
    if (!isChaseRoomId(roomId)) {
      if (this.chase.active) this.chase = createIdleChaseState();
      return;
    }
    const alreadyDone = Boolean(flags.wfChaseRavineDone);
    if (alreadyDone) {
      if (this.chase.active) this.chase = createIdleChaseState();
      return;
    }
    if (!this.chase.active || this.chase.roomId !== roomId) {
      this.chase = startChaseForRoom(roomId, playerX, playerY, route === 'genocide');
    }
  },
  stopChase() {
    this.chase = createIdleChaseState();
  },
  tickWorld(roomId, playerX, playerY, playerHp, flags, route, t, dt) {
    this.zackDemo = stepZackDemo(this.zackDemo, dt);

    const hl = stepHotlandPuzzle(roomId, playerX, playerY, flags, t, dt);
    this.ensureChaseForRoom(roomId, playerX, playerY, flags, route);

    let damage = 0;
    let died = false;
    let playHurt = false;
    let playSpear = false;
    let pushX = hl.pushX;
    let pushY = hl.pushY;

    if (this.chase.active) {
      const ch = stepUndyneChase(this.chase, playerX, playerY, playerHp, dt);
      damage = ch.damage;
      died = ch.died;
      playHurt = ch.playHurtSfx;
      playSpear = ch.playSpearSfx;
      pushX += ch.pushX;
      pushY += ch.pushY;
    }

    let warningFlash = hl.warningFlash;
    if (warningFlash) {
      if (t < lastHazardSfxAt || t - lastHazardSfxAt >= 0.42) {
        lastHazardSfxAt = t;
      } else {
        warningFlash = false;
      }
    }

    return {
      pushX,
      pushY,
      damage,
      died,
      playHurt,
      playSpear,
      warningFlash,
      statusBanner: hl.statusBanner,
      chaseActive: this.chase.active,
    };
  },
  drawWorldOverlays(ctx, roomId, flags, camX, camY, playerHp, playerMaxHp, t) {
    drawHotlandPuzzleOverlay(ctx, roomId, flags, camX, camY, t);
    drawZackDemoOverlay(ctx, this.zackDemo, roomId, camX, camY, t);
    if (this.chase.active && this.chase.roomId === roomId) {
      drawUndyneChaseOverlay(ctx, this.chase, camX, camY, playerHp, playerMaxHp, t);
    }
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_PUZZLES__: STPuzzleAPI }).__ST_PUZZLES__ = STPuzzles;
}

export { STPuzzles };
