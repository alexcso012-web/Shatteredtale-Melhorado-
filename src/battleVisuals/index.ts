/**
 * Shatteredtale V4.2 — Battle Visual Refinement Engine entrypoint.
 * Attaches `window.__ST_BATTLE_FX__` strictly for visual presentation:
 * ZERO changes to battle rounds, order, hitboxes, damage, speeds, or logic.
 */
import {
  drawBattleBackdrop,
  drawBattleBox,
  drawCommandButtons,
  drawFightTarget,
  drawHpBar,
} from './arena';
import {
  BattleBoxRect,
  BattleBullet,
  drawBullet,
  drawBulletRingVfx,
  drawBulletTelegraph,
} from './bullets';
import { ALL_BATTLE_ENEMIES, ALL_BULLET_KINDS, getBattleTheme } from './themes';

export interface STBattleFxAPI {
  version: string;
  drawBattleBackdrop: typeof drawBattleBackdrop;
  drawBattleBox: typeof drawBattleBox;
  drawFightTarget: typeof drawFightTarget;
  drawHpBar: typeof drawHpBar;
  drawCommandButtons: typeof drawCommandButtons;
  drawBulletRingVfx: typeof drawBulletRingVfx;
  drawBulletTelegraph: typeof drawBulletTelegraph;
  drawBullet: typeof drawBullet;
  getBattleTheme: typeof getBattleTheme;
}

export const STBattleFx: STBattleFxAPI = {
  version: '4.2-battle-fx',
  drawBattleBackdrop,
  drawBattleBox,
  drawFightTarget,
  drawHpBar,
  drawCommandButtons,
  drawBulletRingVfx,
  drawBulletTelegraph,
  drawBullet,
  getBattleTheme,
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_BATTLE_FX__: STBattleFxAPI }).__ST_BATTLE_FX__ = STBattleFx;
}

export { ALL_BATTLE_ENEMIES, ALL_BULLET_KINDS, type BattleBoxRect, type BattleBullet };
