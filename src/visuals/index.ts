/**
 * Shatteredtale V4.2 — Visual Refinement Engine entrypoint.
 * Attaches crisp pixel-art renderers on `window.__ST_VISUALS__` without altering
 * any gameplay mechanics, story, dialogue, collisions, battle math, or audio.
 */
import { drawBattleEnemy, ENHANCED_BATTLE_ENEMIES } from './battleSprites';
import {
  drawInteractPrompt,
  drawSlashEffect,
  drawSoul,
  drawSunsetSky,
} from './effects';
import {
  Dir,
  drawAlphys,
  drawAnnoyingDog,
  drawAsgore,
  drawBlackCat,
  drawBlue,
  drawChara,
  drawFlowey,
  drawFrisk,
  drawFroggit,
  drawGaster,
  drawMonsterKid,
  drawMuffet,
  drawMyLady,
  drawNapstablook,
  drawOverworldChar,
  drawToriel,
  drawUndyne,
  drawZack,
} from './overworldSprites';
import { rect } from './pixel';
import { drawPortrait, KNOWN_PORTRAIT_PREFIXES, supportsPortrait } from './portraits';
import { drawObject, GameObj } from './props';
import {
  drawDoorDepth,
  drawRoomAtmosphere,
  drawTile,
  TOTAL_TILE_IDS,
} from './tiles';

export interface STVisualsAPI {
  version: string;
  crispRect: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => void;
  drawTile: typeof drawTile;
  drawDoorDepth: typeof drawDoorDepth;
  drawRoomAtmosphere: typeof drawRoomAtmosphere;
  drawOverworldChar: typeof drawOverworldChar;
  drawFrisk: typeof drawFrisk;
  drawToriel: typeof drawToriel;
  drawBlue: typeof drawBlue;
  drawZack: typeof drawZack;
  drawUndyne: typeof drawUndyne;
  drawAlphys: typeof drawAlphys;
  drawAsgore: typeof drawAsgore;
  drawFlowey: typeof drawFlowey;
  drawMonsterKid: typeof drawMonsterKid;
  drawAnnoyingDog: typeof drawAnnoyingDog;
  drawMyLady: typeof drawMyLady;
  drawBlackCat: typeof drawBlackCat;
  drawNapstablook: typeof drawNapstablook;
  drawMuffet: typeof drawMuffet;
  drawFroggit: typeof drawFroggit;
  drawChara: typeof drawChara;
  drawGaster: typeof drawGaster;
  drawObject: (ctx: CanvasRenderingContext2D, obj: GameObj, t: number) => boolean;
  drawPortrait: typeof drawPortrait;
  drawBattleEnemy: typeof drawBattleEnemy;
  drawSoul: typeof drawSoul;
  drawInteractPrompt: typeof drawInteractPrompt;
  drawSlashEffect: typeof drawSlashEffect;
  drawSunsetSky: typeof drawSunsetSky;
}

export const STVisuals: STVisualsAPI = {
  version: '4.2-visual-refined',
  crispRect: rect,
  drawTile,
  drawDoorDepth,
  drawRoomAtmosphere,
  drawOverworldChar,
  drawFrisk: (ctx, x, y, dir: Dir = 'down', walkPhase = 0) =>
    drawFrisk(ctx, x, y, dir, walkPhase),
  drawToriel: (ctx, x, y, dir: Dir = 'down', walkPhase = 0, t = 0) =>
    drawToriel(ctx, x, y, dir, walkPhase, t),
  drawBlue: (ctx, x, y, dir: Dir = 'down', walkPhase = 0, t = 0) =>
    drawBlue(ctx, x, y, dir, walkPhase, t),
  drawZack: (ctx, x, y, dir: Dir = 'down', walkPhase = 0, t = 0) =>
    drawZack(ctx, x, y, dir, walkPhase, t),
  drawUndyne,
  drawAlphys,
  drawAsgore,
  drawFlowey,
  drawMonsterKid,
  drawAnnoyingDog,
  drawMyLady,
  drawBlackCat,
  drawNapstablook,
  drawMuffet,
  drawFroggit,
  drawChara,
  drawGaster,
  drawObject,
  drawPortrait,
  drawBattleEnemy,
  drawSoul,
  drawInteractPrompt,
  drawSlashEffect,
  drawSunsetSky,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_VISUALS__: STVisualsAPI }).__ST_VISUALS__ = STVisuals;
}

export {
  ENHANCED_BATTLE_ENEMIES,
  KNOWN_PORTRAIT_PREFIXES,
  supportsPortrait,
  TOTAL_TILE_IDS,
};
