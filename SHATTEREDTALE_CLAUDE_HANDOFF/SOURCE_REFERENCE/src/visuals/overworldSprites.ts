/**
 * Refined asymmetric pixel-art overworld character sprites for Shatteredtale V4.2.
 * Preserves every character's V4.2 identity and scale hierarchy while adding:
 * - True 4-direction silhouettes (down / up / left / right)
 * - Smooth 2-step walk cycles & subtle idle breathing
 * - Crisp `#110818` outer outlines & grounded contact shadows
 * - Zero generic plastic bevel artifacts
 */
import { CHAR, OUTLINE } from './palette';
import {
  Ctx,
  drawSparkle,
  ellipsePx,
  outlinedEllipse,
  outlineRect,
  px,
  rect,
  shadow,
} from './pixel';

export type Dir = 'down' | 'up' | 'left' | 'right';

export function drawFrisk(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase * 8) > 0.25 ? 1 : Math.sin(walkPhase * 8) < -0.25 ? -1 : 0) : 0;
  const bob = moving && step !== 0 ? -1 : 0;

  shadow(ctx, rx + 8, ry + 16, 5.5, 2, 0.36);

  // Legs & boots (animated stride)
  const leftLegY = ry + 13 + (step === 1 ? -1 : 0);
  const rightLegY = ry + 13 + (step === -1 ? -1 : 0);
  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;
    rect(ctx, rx + 6 + step * f, ry + 13, 3, 2, CHAR.frisk.pants);
    rect(ctx, rx + 5 + step * f, ry + 15, 4, 2, CHAR.frisk.boots);
    rect(ctx, rx + 7 - step * f, ry + 13, 3, 2, '#1f2e61');
    rect(ctx, rx + 7 - step * f, ry + 15, 4, 2, CHAR.frisk.bootsDark);
  } else {
    rect(ctx, rx + 5, leftLegY, 3, 2, CHAR.frisk.pants);
    rect(ctx, rx + 4, leftLegY + 2, 4, 2, CHAR.frisk.boots);
    rect(ctx, rx + 8, rightLegY, 3, 2, CHAR.frisk.pants);
    rect(ctx, rx + 8, rightLegY + 2, 4, 2, CHAR.frisk.boots);
  }

  // Torso (blue sweater with magenta stripes)
  outlineRect(ctx, rx + 3, ry + 7 + bob, 10, 7, CHAR.frisk.shirt, OUTLINE.dark);
  rect(ctx, rx + 4, ry + 9 + bob, 8, 2, CHAR.frisk.stripe);
  rect(ctx, rx + 4, ry + 12 + bob, 8, 1, CHAR.frisk.shirtShade);
  // Arms swinging subtly
  rect(ctx, rx + 2, ry + 8 + bob + (step === -1 ? 1 : 0), 2, 4, OUTLINE.dark);
  rect(ctx, rx + 3, ry + 9 + bob + (step === -1 ? 1 : 0), 1, 2, CHAR.frisk.shirt);
  px(ctx, rx + 3, ry + 11 + bob + (step === -1 ? 1 : 0), CHAR.frisk.skin);
  rect(ctx, rx + 12, ry + 8 + bob + (step === 1 ? 1 : 0), 2, 4, OUTLINE.dark);
  rect(ctx, rx + 12, ry + 9 + bob + (step === 1 ? 1 : 0), 1, 2, CHAR.frisk.shirt);
  px(ctx, rx + 12, ry + 11 + bob + (step === 1 ? 1 : 0), CHAR.frisk.skin);

  // Head & expressive bob hair
  outlinedEllipse(ctx, rx + 8, ry + 4 + bob, 5, 4.2, dir === 'up' ? CHAR.frisk.hair : CHAR.frisk.skin, OUTLINE.dark);
  if (dir === 'up') {
    rect(ctx, rx + 3, ry + 1 + bob, 10, 7, CHAR.frisk.hair);
    rect(ctx, rx + 5, ry + 1 + bob, 5, 2, CHAR.frisk.hairHi);
    rect(ctx, rx + 4, ry + 6 + bob, 8, 1, CHAR.frisk.hairDark);
  } else if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    rect(ctx, rx + 3, ry + bob, 10, 4, CHAR.frisk.hair);
    rect(ctx, rx + (r ? 3 : 9), ry + 2 + bob, 4, 5, CHAR.frisk.hair);
    rect(ctx, rx + 5, ry + 1 + bob, 5, 1, CHAR.frisk.hairHi);
    // Iconic closed Frisk eye in profile
    rect(ctx, rx + (r ? 9 : 5), ry + 4 + bob, 2, 1, OUTLINE.dark);
    px(ctx, rx + (r ? 11 : 4), ry + 6 + bob, CHAR.frisk.skinShade);
  } else {
    rect(ctx, rx + 3, ry + bob, 10, 3, CHAR.frisk.hair);
    rect(ctx, rx + 2, ry + 2 + bob, 2, 5, CHAR.frisk.hair);
    rect(ctx, rx + 12, ry + 2 + bob, 2, 5, CHAR.frisk.hair);
    rect(ctx, rx + 5, ry + 1 + bob, 5, 1, CHAR.frisk.hairHi);
    // Signature calm eyes & small mouth
    rect(ctx, rx + 5, ry + 4 + bob, 2, 1, OUTLINE.dark);
    rect(ctx, rx + 9, ry + 4 + bob, 2, 1, OUTLINE.dark);
    px(ctx, rx + 7, ry + 6 + bob, CHAR.frisk.skinShade);
  }
}

export function drawToriel(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const moving = Math.abs(walkPhase) > 0.02;
  const bob = moving && Math.sin(walkPhase * 7) > 0.3 ? -1 : 0;

  shadow(ctx, rx + 9, ry + 20, 7, 2.5, 0.36);

  // Flowing royal purple robe
  outlineRect(ctx, rx + 3, ry + 7 + bob, 12, 13, CHAR.toriel.robe, OUTLINE.dark);
  rect(ctx, rx + 2, ry + 14 + bob, 14, 5, CHAR.toriel.robe);
  rect(ctx, rx + 1, ry + 18 + bob, 16, 2, OUTLINE.dark);
  if (dir !== 'up') {
    rect(ctx, rx + 6, ry + 7 + bob, 6, 12, CHAR.toriel.robeWhite);
    px(ctx, rx + 8, ry + 11 + bob, CHAR.toriel.gold);
    rect(ctx, rx + 7, ry + 12 + bob, 3, 2, CHAR.toriel.gold);
  } else {
    rect(ctx, rx + 5, ry + 9 + bob, 8, 9, CHAR.toriel.robeShade);
  }
  // White sleeves/paws
  rect(ctx, rx + 2, ry + 10 + bob, 2, 4, CHAR.toriel.furShade);
  rect(ctx, rx + 14, ry + 10 + bob, 2, 4, CHAR.toriel.furShade);
  // Feet peeking under robe
  rect(ctx, rx + 5, ry + 19, 3, 2, CHAR.toriel.fur);
  rect(ctx, rx + 10, ry + 19, 3, 2, CHAR.toriel.fur);

  // Head + floppy ears + horns
  rect(ctx, rx + 3, ry + 1 + bob, 2, 7, OUTLINE.dark);
  rect(ctx, rx + 13, ry + 1 + bob, 2, 7, OUTLINE.dark);
  outlinedEllipse(ctx, rx + 9, ry + 3 + bob, 5, 4.5, CHAR.toriel.fur, OUTLINE.dark);
  rect(ctx, rx + 3, ry + 2 + bob, 2, 5, CHAR.toriel.furShade);
  rect(ctx, rx + 13, ry + 2 + bob, 2, 5, CHAR.toriel.furShade);
  // Horns
  rect(ctx, rx + 5, ry - 3 + bob, 2, 3, CHAR.toriel.horn);
  rect(ctx, rx + 11, ry - 3 + bob, 2, 3, CHAR.toriel.horn);
  if (dir !== 'up') {
    const blink = (t + x * 0.07) % 4.3 > 4.18;
    if (blink) {
      rect(ctx, rx + 6, ry + 3 + bob, 2, 1, OUTLINE.dark);
      rect(ctx, rx + 10, ry + 3 + bob, 2, 1, OUTLINE.dark);
    } else {
      rect(ctx, rx + 6, ry + 2 + bob, 2, 2, CHAR.toriel.eye);
      rect(ctx, rx + 10, ry + 2 + bob, 2, 2, CHAR.toriel.eye);
    }
    px(ctx, rx + 8, ry + 5 + bob, CHAR.toriel.furDeep);
  }
}

export function drawBlue(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase) >= 0 ? 1 : -1) : 0;
  const bob = moving ? (Math.abs(Math.sin(walkPhase)) > 0.5 ? -1 : 0) : Math.sin(t * 2.5) > 0.4 ? -1 : 0;
  const tailWag = Math.round(Math.sin(t * (moving ? 9 : 4.2)) * 1.4);

  shadow(ctx, rx + 8, ry + 17, 6, 2.2, 0.36);

  // Expressive wolf tail behind body
  rect(ctx, rx + 1 + (dir === 'left' ? 11 : 0), ry + 11 + bob + tailWag, 3, 2, OUTLINE.dark);
  rect(ctx, rx + 2 + (dir === 'left' ? 10 : 0), ry + 11 + bob + tailWag, 2, 1, CHAR.blue.tailTip);

  // Dark pants & white slippers/boots
  rect(ctx, rx + 5, ry + 14 + (step === 1 ? -1 : 0), 3, 3, CHAR.blue.pants);
  rect(ctx, rx + 4, ry + 16 + (step === 1 ? -1 : 0), 4, 2, CHAR.blue.boot);
  rect(ctx, rx + 8, ry + 14 + (step === -1 ? -1 : 0), 3, 3, CHAR.blue.pants);
  rect(ctx, rx + 8, ry + 16 + (step === -1 ? -1 : 0), 4, 2, CHAR.blue.boot);

  // Blue hoodie jacket + white shirt
  outlineRect(ctx, rx + 3, ry + 8 + bob, 10, 7, CHAR.blue.jacket, OUTLINE.dark);
  rect(ctx, rx + 4, ry + 9 + bob, 2, 5, CHAR.blue.jacketLight);
  rect(ctx, rx + 10, ry + 9 + bob, 2, 5, CHAR.blue.jacketShade);
  if (dir !== 'up') {
    rect(ctx, rx + 6, ry + 8 + bob, 4, 6, CHAR.blue.shirt);
    rect(ctx, rx + 7, ry + 9 + bob, 2, 5, CHAR.blue.shirtShade);
  }
  rect(ctx, rx + 4, ry + 7 + bob, 8, 2, CHAR.blue.scarfDark);

  // Head + wolf ears
  rect(ctx, rx + 3, ry - 2 + bob, 3, 4, OUTLINE.dark);
  rect(ctx, rx + 4, ry - 1 + bob, 1, 3, CHAR.blue.earInner);
  rect(ctx, rx + 10, ry - 2 + bob, 3, 4, OUTLINE.dark);
  rect(ctx, rx + 11, ry - 1 + bob, 1, 3, CHAR.blue.earInner);
  outlinedEllipse(ctx, rx + 8, ry + 4 + bob, 5, 4.2, dir === 'up' ? CHAR.blue.hair : CHAR.blue.skin, OUTLINE.dark);
  rect(ctx, rx + 3, ry + bob, 10, 3, CHAR.blue.hair);
  rect(ctx, rx + 5, ry + 1 + bob, 4, 1, CHAR.blue.hairHi);
  if (dir !== 'up') {
    const blink = (t + x * 0.11 + 1.1) % 4.7 > 4.58;
    if (dir === 'left') {
      if (blink) {
        rect(ctx, rx + 4, ry + 5 + bob, 2, 1, OUTLINE.dark);
      } else {
        rect(ctx, rx + 4, ry + 4 + bob, 2, 2, OUTLINE.dark);
        px(ctx, rx + 4, ry + 4 + bob, CHAR.blue.eye);
      }
    } else if (dir === 'right') {
      if (blink) {
        rect(ctx, rx + 10, ry + 5 + bob, 2, 1, OUTLINE.dark);
      } else {
        rect(ctx, rx + 10, ry + 4 + bob, 2, 2, OUTLINE.dark);
        px(ctx, rx + 11, ry + 4 + bob, CHAR.blue.eye);
      }
    } else {
      if (blink) {
        rect(ctx, rx + 5, ry + 5 + bob, 2, 1, OUTLINE.dark);
        rect(ctx, rx + 9, ry + 5 + bob, 2, 1, OUTLINE.dark);
      } else {
        rect(ctx, rx + 5, ry + 4 + bob, 2, 2, OUTLINE.dark);
        rect(ctx, rx + 9, ry + 4 + bob, 2, 2, OUTLINE.dark);
        px(ctx, rx + 10, ry + 4 + bob, CHAR.blue.eye);
      }
    }
  }
}

export function drawZack(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const bob = Math.abs(walkPhase) > 0.02 && Math.sin(walkPhase * 7) > 0.3 ? -1 : 0;
  const flutter = Math.round(Math.sin(t * 5) * 1.1);

  shadow(ctx, rx + 8, ry + 18, 6, 2.2, 0.36);

  // Flowing red scarf tail
  rect(ctx, rx + 12, ry + 8 + bob + flutter, 4, 3, OUTLINE.dark);
  rect(ctx, rx + 12, ry + 9 + bob + flutter, 3, 2, CHAR.zack.scarf);

  // Legs/boots
  rect(ctx, rx + 5, ry + 14, 3, 3, CHAR.zack.pants);
  rect(ctx, rx + 4, ry + 16, 4, 2, CHAR.zack.boots);
  rect(ctx, rx + 8, ry + 14, 3, 3, CHAR.zack.pants);
  rect(ctx, rx + 8, ry + 16, 4, 2, CHAR.zack.boots);

  // Armor body
  outlineRect(ctx, rx + 3, ry + 8 + bob, 10, 7, CHAR.zack.armor, OUTLINE.dark);
  rect(ctx, rx + 4, ry + 9 + bob, 3, 3, CHAR.zack.armorHi);
  rect(ctx, rx + 7, ry + 11 + bob, 2, 2, CHAR.zack.gold);
  // Iconic red scarf collar
  outlineRect(ctx, rx + 3, ry + 6 + bob, 10, 3, CHAR.zack.scarf, OUTLINE.dark);
  rect(ctx, rx + 4, ry + 7 + bob, 8, 1, CHAR.zack.scarfHi);

  // Head & spiky hair
  outlinedEllipse(ctx, rx + 8, ry + 3 + bob, 4.5, 4, dir === 'up' ? CHAR.zack.hair : CHAR.zack.skin, OUTLINE.dark);
  rect(ctx, rx + 3, ry - 1 + bob, 10, 3, CHAR.zack.hair);
  rect(ctx, rx + 5, ry - 2 + bob, 6, 2, CHAR.zack.hair);
  rect(ctx, rx + 6, ry - 1 + bob, 3, 1, CHAR.zack.hairHi);
  if (dir !== 'up') {
    const blink = (t + x * 0.09 + 2.3) % 3.9 > 3.79;
    if (blink) {
      rect(ctx, rx + 5, ry + 4 + bob, 2, 1, OUTLINE.dark);
      rect(ctx, rx + 9, ry + 4 + bob, 2, 1, OUTLINE.dark);
    } else {
      rect(ctx, rx + 5, ry + 3 + bob, 2, 2, OUTLINE.dark);
      rect(ctx, rx + 9, ry + 3 + bob, 2, 2, OUTLINE.dark);
    }
  }
}

export function drawUndyne(
  ctx: Ctx,
  x: number,
  y: number,
  t = 0,
  dir: Dir = 'down',
  walkPhase = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const safeT = Number.isFinite(t) ? t : 0;
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase * 7) > 0.25 ? 1 : Math.sin(walkPhase * 7) < -0.25 ? -1 : 0) : 0;
  const bob = moving ? (step !== 0 ? -1 : 0) : Math.sin(safeT * 2.5) > 0.35 ? -1 : 0;
  shadow(ctx, rx + 9, ry + 20, 6.5, 2.3, 0.36);
  // Ponytail flowing opposite to facing direction
  const tailX = dir === 'left' ? rx + 12 : dir === 'right' ? rx + 1 : rx + 12;
  rect(ctx, tailX, ry - 2 + bob, 4, 8, OUTLINE.dark);
  rect(ctx, tailX + 1, ry - 1 + bob, 2, 6, CHAR.undyne.hair);
  // Boots & legs
  rect(ctx, rx + 5, ry + 15 + (step === 1 ? -1 : 0), 3, 4, '#2b3048');
  rect(ctx, rx + 4, ry + 18 + (step === 1 ? -1 : 0), 4, 2, CHAR.undyne.armorHi);
  rect(ctx, rx + 10, ry + 15 + (step === -1 ? -1 : 0), 3, 4, '#2b3048');
  rect(ctx, rx + 10, ry + 18 + (step === -1 ? -1 : 0), 4, 2, CHAR.undyne.armorHi);
  // Armored torso
  outlineRect(ctx, rx + 4, ry + 8 + bob, 10, 8, CHAR.undyne.armor, OUTLINE.dark);
  rect(ctx, rx + 5, ry + 9 + bob, 3, 3, CHAR.undyne.armorHi);
  // Head & eyepatch
  outlinedEllipse(ctx, rx + 9, ry + 4 + bob, 5, 4.5, CHAR.undyne.scale, OUTLINE.dark);
  rect(ctx, rx + 4, ry + bob, 10, 3, CHAR.undyne.hair);
  if (dir === 'up') {
    rect(ctx, rx + 5, ry + 2 + bob, 8, 5, CHAR.undyne.hair);
  } else {
    const blink = (safeT + x * 0.05 + 0.6) % 4.5 > 4.38;
    const eyeShift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    if (blink) {
      rect(ctx, rx + 5 + eyeShift, ry + 5 + bob, 3, 1, OUTLINE.dark);
    } else {
      rect(ctx, rx + 5 + eyeShift, ry + 4 + bob, 3, 2, CHAR.undyne.eye);
    }
    if (dir !== 'left') {
      rect(ctx, rx + 10 + (dir === 'right' ? 0 : 0), ry + 3 + bob, 3, 3, CHAR.undyne.patch);
    } else {
      rect(ctx, rx + 4, ry + 3 + bob, 2, 3, CHAR.undyne.patch);
    }
  }
}

export function drawAlphys(
  ctx: Ctx,
  x: number,
  y: number,
  t = 0,
  dir: Dir = 'down',
  walkPhase = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const safeT = Number.isFinite(t) ? t : 0;
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase * 7) > 0.25 ? 1 : Math.sin(walkPhase * 7) < -0.25 ? -1 : 0) : 0;
  const bob = moving ? (step !== 0 ? -1 : 0) : Math.sin(safeT * 2.2) > 0.4 ? -1 : 0;
  shadow(ctx, rx + 9, ry + 19, 6, 2.2, 0.35);
  // Lab coat
  outlineRect(ctx, rx + 4, ry + 8 + bob, 10, 10, CHAR.alphys.coat, OUTLINE.dark);
  if (dir !== 'up') {
    rect(ctx, rx + 8, ry + 9 + bob, 2, 8, '#bbc2d4');
  } else {
    rect(ctx, rx + 6, ry + 10 + bob, 6, 7, '#cfd5e6');
  }
  // Feet
  rect(ctx, rx + 5, ry + 17 + (step === 1 ? -1 : 0), 3, 2, CHAR.alphys.scale);
  rect(ctx, rx + 10, ry + 17 + (step === -1 ? -1 : 0), 3, 2, CHAR.alphys.scale);
  // Head & glasses
  outlinedEllipse(ctx, rx + 9, ry + 4 + bob, 5, 4.2, CHAR.alphys.scale, OUTLINE.dark);
  if (dir !== 'up') {
    const eyeShift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    rect(ctx, rx + 5 + eyeShift, ry + 3 + bob, 3, 2, '#fff');
    rect(ctx, rx + 10 + eyeShift, ry + 3 + bob, 3, 2, '#fff');
    const blink = (safeT + x * 0.13 + 1.8) % 3.6 > 3.5;
    if (!blink) {
      px(ctx, rx + 6 + eyeShift, ry + 4 + bob, OUTLINE.dark);
      px(ctx, rx + 11 + eyeShift, ry + 4 + bob, OUTLINE.dark);
    }
  }
}

export function drawMettaton(ctx: Ctx, x: number, y: number, t = 0, ex = true): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const safeT = Number.isFinite(t) ? t : 0;
  const bob = Math.round(Math.sin(safeT * 3) * 0.8);
  shadow(ctx, rx + 9, ry + 21, 6, 2.2, 0.36);
  if (!ex) {
    outlineRect(ctx, rx + 3, ry + 4 + bob, 12, 12, CHAR.mettaton.boxGray, OUTLINE.dark);
    rect(ctx, rx + 5, ry + 6 + bob, 8, 5, '#131020');
    rect(ctx, rx + 6, ry + 8 + bob, 2, 2, CHAR.mettaton.pink);
    rect(ctx, rx + 10, ry + 7 + bob, 2, 3, CHAR.mettaton.gold);
    rect(ctx, rx + 8, ry + 16, 2, 4, '#444');
    return;
  }
  rect(ctx, rx + 6, ry + 14, 2, 6, CHAR.mettaton.pink);
  rect(ctx, rx + 10, ry + 14, 2, 6, CHAR.mettaton.pink);
  outlineRect(ctx, rx + 5, ry + 7 + bob, 8, 8, CHAR.mettaton.pink, OUTLINE.dark);
  rect(ctx, rx + 7, ry + 8 + bob, 4, 6, CHAR.mettaton.dark);
  outlinedEllipse(ctx, rx + 9, ry + 3 + bob, 4, 4, CHAR.mettaton.skin, OUTLINE.dark);
  rect(ctx, rx + 5, ry - 1 + bob, 8, 3, CHAR.mettaton.hair);
  rect(ctx, rx + 5, ry + 2 + bob, 3, 4, CHAR.mettaton.hair);
  px(ctx, rx + 11, ry + 3 + bob, CHAR.mettaton.pink);
}

export function drawAsgore(
  ctx: Ctx,
  x: number,
  y: number,
  t = 0,
  dir: Dir = 'down',
  walkPhase = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const safeT = Number.isFinite(t) ? t : 0;
  const moving = Math.abs(walkPhase) > 0.02;
  const bob = moving ? (Math.sin(walkPhase * 6) > 0.35 ? -1 : 0) : Math.sin(safeT * 2) > 0.4 ? -1 : 0;
  shadow(ctx, rx + 12, ry + 29, 10, 3, 0.4);
  // Wide regal purple cape
  outlineRect(ctx, rx + 2, ry + 10 + bob, 20, 18, CHAR.asgore.cape, OUTLINE.dark);
  if (dir !== 'up') {
    rect(ctx, rx + 6, ry + 10 + bob, 12, 16, CHAR.asgore.armor);
    rect(ctx, rx + 10, ry + 12 + bob, 4, 4, CHAR.asgore.crown);
  } else {
    rect(ctx, rx + 4, ry + 12 + bob, 16, 14, CHAR.asgore.cape);
  }
  // Mane, crown, horns
  outlinedEllipse(ctx, rx + 12, ry + 6 + bob, 8, 6.5, CHAR.asgore.mane, OUTLINE.dark);
  outlinedEllipse(ctx, rx + 12, ry + 6 + bob, 5, 4.5, dir === 'up' ? CHAR.asgore.mane : CHAR.asgore.fur, OUTLINE.dark);
  rect(ctx, rx + 4, ry - 2 + bob, 3, 5, CHAR.asgore.horn);
  rect(ctx, rx + 17, ry - 2 + bob, 3, 5, CHAR.asgore.horn);
  rect(ctx, rx + 8, ry - 3 + bob, 8, 3, CHAR.asgore.crown);
  if (dir !== 'up') {
    const blink = (safeT + x * 0.08 + 0.4) % 5.1 > 4.98;
    const eyeShift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    if (blink) {
      rect(ctx, rx + 9 + eyeShift, ry + 6 + bob, 2, 1, OUTLINE.dark);
      rect(ctx, rx + 13 + eyeShift, ry + 6 + bob, 2, 1, OUTLINE.dark);
    } else {
      rect(ctx, rx + 9 + eyeShift, ry + 5 + bob, 2, 2, OUTLINE.dark);
      rect(ctx, rx + 13 + eyeShift, ry + 5 + bob, 2, 2, OUTLINE.dark);
    }
  }
}

export function drawFlowey(
  ctx: Ctx,
  x: number,
  y: number,
  t = 0,
  mood = 'smug',
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const sway = Math.round(Math.sin(t * 3.2) * 0.9);
  shadow(ctx, rx + 8, ry + 15, 5, 1.8, 0.34);
  rect(ctx, rx + 7, ry + 9, 2, 6, CHAR.flowey.stem);
  ellipsePx(ctx, rx + 5, ry + 14, 2.5, 1.2, CHAR.flowey.stemDark);
  ellipsePx(ctx, rx + 11, ry + 14, 2.5, 1.2, CHAR.flowey.stemDark);
  // Petals
  outlinedEllipse(ctx, rx + 8 + sway, ry + 6, 5.5, 5.5, CHAR.flowey.petal, OUTLINE.dark);
  ellipsePx(ctx, rx + 8 + sway, ry + 6, 3.6, 3.5, CHAR.flowey.face);
  if (mood === 'wicked') {
    rect(ctx, rx + 6 + sway, ry + 4, 1, 2, '#0a0408');
    rect(ctx, rx + 9 + sway, ry + 4, 1, 2, '#0a0408');
    rect(ctx, rx + 6 + sway, ry + 7, 4, 2, '#0a0408');
  } else if (mood === 'hesitant') {
    px(ctx, rx + 6 + sway, ry + 5, OUTLINE.dark);
    px(ctx, rx + 9 + sway, ry + 5, OUTLINE.dark);
    rect(ctx, rx + 7 + sway, ry + 7, 2, 1, OUTLINE.dark);
  } else {
    px(ctx, rx + 6 + sway, ry + 4, OUTLINE.dark);
    px(ctx, rx + 9 + sway, ry + 4, OUTLINE.dark);
    rect(ctx, rx + 6 + sway, ry + 7, 4, 1, OUTLINE.dark);
  }
}

/**
 * Canonical Monster Kid overworld sprite.
 * Preserves the 4th parameter as `t` (time/phase) for full backwards compatibility
 * with the base game's `Rd(ctx, x, y, t)` and `drawSurpriseScene()`.
 * Supports 4-direction silhouettes (`down`/`up`/`left`/`right`) and walk stride.
 */
export function drawMonsterKid(
  ctx: Ctx,
  x: number,
  y: number,
  t = 0,
  dir: Dir = 'down',
  walkPhase = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const safeT = Number.isFinite(t) ? t : 0;
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving
    ? Math.sin(walkPhase * 8) > 0.25
      ? 1
      : Math.sin(walkPhase * 8) < -0.25
        ? -1
        : 0
    : 0;
  const bounce = moving
    ? step !== 0
      ? -1
      : 0
    : Math.abs(Math.sin(safeT * 6)) > 0.45
      ? -1
      : 0;

  shadow(ctx, rx + 8, ry + 15, 5, 1.8, 0.34);

  // Tail behind body (flips with left/right facing)
  if (dir === 'left') {
    rect(ctx, rx + 11, ry + 10 + bounce, 4, 2, '#d9a429');
    rect(ctx, rx + 14, ry + 9 + bounce, 2, 2, '#b8821d');
  } else if (dir === 'right') {
    rect(ctx, rx + 1, ry + 10 + bounce, 4, 2, '#d9a429');
    rect(ctx, rx, ry + 9 + bounce, 2, 2, '#b8821d');
  } else if (dir === 'up') {
    rect(ctx, rx + 7, ry + 11 + bounce, 2, 3, '#b8821d');
  } else {
    rect(ctx, rx + 11, ry + 11 + bounce, 3, 2, '#d9a429');
  }

  // Animated legs/feet
  const leftLegY = ry + 12 + (step === 1 ? -1 : 0);
  const rightLegY = ry + 12 + (step === -1 ? -1 : 0);
  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;
    rect(ctx, rx + 6 + step * f, ry + 12, 2, 3, '#d9a429');
    rect(ctx, rx + 8 - step * f, ry + 12, 2, 3, '#b8821d');
  } else {
    rect(ctx, rx + 5, leftLegY, 2, 3, '#d9a429');
    rect(ctx, rx + 9, rightLegY, 2, 3, '#d9a429');
  }

  // Signature striped yellow-and-brown sweater (no arms — Monster Kid canon!)
  outlineRect(ctx, rx + 4, ry + 7 + bounce, 8, 6, '#e8c23e', OUTLINE.dark);
  rect(ctx, rx + 5, ry + 10 + bounce, 6, 1, '#9e6224');

  // Dino head & dorsal crest spikes
  outlinedEllipse(ctx, rx + 8, ry + 3 + bounce, 4.5, 4, '#f5d24e', OUTLINE.dark);
  if (dir === 'left') {
    px(ctx, rx + 10, ry - 1 + bounce, '#d99e1e');
    px(ctx, rx + 12, ry + 1 + bounce, '#d99e1e');
    px(ctx, rx + 12, ry + 3 + bounce, '#d99e1e');
    // Snout facing left
    rect(ctx, rx + 3, ry + 3 + bounce, 2, 2, '#f5d24e');
    rect(ctx, rx + 5, ry + 3 + bounce, 2, 2, OUTLINE.dark);
  } else if (dir === 'right') {
    px(ctx, rx + 5, ry - 1 + bounce, '#d99e1e');
    px(ctx, rx + 3, ry + 1 + bounce, '#d99e1e');
    px(ctx, rx + 3, ry + 3 + bounce, '#d99e1e');
    // Snout facing right
    rect(ctx, rx + 11, ry + 3 + bounce, 2, 2, '#f5d24e');
    rect(ctx, rx + 9, ry + 3 + bounce, 2, 2, OUTLINE.dark);
  } else if (dir === 'up') {
    rect(ctx, rx + 7, ry - 2 + bounce, 2, 2, '#d99e1e');
    rect(ctx, rx + 7, ry + 1 + bounce, 2, 2, '#d99e1e');
    rect(ctx, rx + 7, ry + 4 + bounce, 2, 2, '#d99e1e');
  } else {
    px(ctx, rx + 5, ry - 1 + bounce, '#d99e1e');
    px(ctx, rx + 8, ry - 2 + bounce, '#d99e1e');
    px(ctx, rx + 11, ry - 1 + bounce, '#d99e1e');
    rect(ctx, rx + 5, ry + 3 + bounce, 2, 2, OUTLINE.dark);
    rect(ctx, rx + 9, ry + 3 + bounce, 2, 2, OUTLINE.dark);
  }
}

export function drawAnnoyingDog(ctx: Ctx, x: number, y: number, t = 0, sleeping = true): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const breath = Math.round(Math.sin(t * 2.2) * 0.6);
  shadow(ctx, rx, ry + 7, 11, 2.8, 0.38);
  outlinedEllipse(ctx, rx, ry + 2 + breath, 10, 5.5, '#f6f7fb', OUTLINE.dark);
  // Ears
  rect(ctx, rx - 8, ry - 4 + breath, 3, 4, OUTLINE.dark);
  rect(ctx, rx - 7, ry - 3 + breath, 1, 3, '#f6f7fb');
  rect(ctx, rx + 5, ry - 4 + breath, 3, 4, OUTLINE.dark);
  rect(ctx, rx + 6, ry - 3 + breath, 1, 3, '#f6f7fb');
  if (sleeping) {
    rect(ctx, rx - 4, ry + 1 + breath, 2, 1, OUTLINE.dark);
    rect(ctx, rx + 2, ry + 1 + breath, 2, 1, OUTLINE.dark);
    // Tiny floating Z
    if (Math.sin(t * 2) > -0.3) {
      drawSparkle(ctx, rx + 10, ry - 6 + breath, '#ffe44d', 0);
    }
  } else {
    px(ctx, rx - 3, ry + 1 + breath, OUTLINE.dark);
    px(ctx, rx + 3, ry + 1 + breath, OUTLINE.dark);
  }
  px(ctx, rx, ry + 3 + breath, OUTLINE.dark);
}

/**
 * Canonical My Lady overworld sprite matching CHAR.mylady & portraits.ts:
 * plum hair (#45285e/#7b4da3), rose-berry dress (#a83c72) with cream center panel,
 * warm skin (#f7d8c2), golden halo (#ffe875/#b88414), 4-direction facing,
 * gentle eye blinks, grounded shadow, and clean walk stride.
 */
export function drawMyLady(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase * 7) > 0.3 ? 1 : Math.sin(walkPhase * 7) < -0.3 ? -1 : 0) : 0;
  const bob = moving ? (step !== 0 ? -1 : 0) : Math.sin(t * 2.4) > 0.55 ? -1 : 0;
  const haloFloat = Math.round(Math.sin(t * 2.6 + x * 0.07) * 0.7);

  shadow(ctx, rx + 8, ry + 19, 6, 2.2, 0.35);

  // Subtle floating golden halo glow & ring
  ctx.save();
  ctx.globalAlpha = 0.24 + 0.1 * Math.sin(t * 3.1);
  ellipsePx(ctx, rx + 8, ry - 3 + bob + haloFloat, 7.5, 3, CHAR.mylady.halo);
  ctx.restore();
  outlinedEllipse(ctx, rx + 8, ry - 3 + bob + haloFloat, 4.8, 1.5, CHAR.mylady.halo, '#b88414');
  ellipsePx(ctx, rx + 8, ry - 3 + bob + haloFloat, 2.8, 0.8, '#fffbe0');

  // Boots / feet peeking beneath dress
  rect(ctx, rx + 5, ry + 17 + (step === 1 ? -1 : 0), 3, 2, '#32182d');
  rect(ctx, rx + 9, ry + 17 + (step === -1 ? -1 : 0), 3, 2, '#32182d');

  // Flowing rose-berry dress with cream panel and golden sash trim
  outlineRect(ctx, rx + 3, ry + 8 + bob, 10, 9, CHAR.mylady.dress, OUTLINE.dark);
  rect(ctx, rx + 2, ry + 13 + bob, 12, 4, CHAR.mylady.dress);
  rect(ctx, rx + 2, ry + 16 + bob, 12, 1, OUTLINE.dark);
  rect(ctx, rx + 3, ry + 15 + bob, 10, 1, CHAR.mylady.dressShade);
  if (dir !== 'up') {
    rect(ctx, rx + 6, ry + 8 + bob, 4, 7, '#f5d2e4');
    rect(ctx, rx + 4, ry + 11 + bob, 8, 1, CHAR.mylady.gold);
  } else {
    rect(ctx, rx + 4, ry + 10 + bob, 8, 5, CHAR.mylady.dressShade);
    rect(ctx, rx + 4, ry + 11 + bob, 8, 1, '#c9a332');
  }

  // Sleeves & hands
  rect(ctx, rx + 2, ry + 9 + bob + (step === -1 ? 1 : 0), 2, 4, OUTLINE.dark);
  rect(ctx, rx + 3, ry + 9 + bob + (step === -1 ? 1 : 0), 1, 3, CHAR.mylady.dressShade);
  px(ctx, rx + 3, ry + 12 + bob + (step === -1 ? 1 : 0), CHAR.mylady.skin);
  rect(ctx, rx + 12, ry + 9 + bob + (step === 1 ? 1 : 0), 2, 4, OUTLINE.dark);
  rect(ctx, rx + 12, ry + 9 + bob + (step === 1 ? 1 : 0), 1, 3, CHAR.mylady.dressShade);
  px(ctx, rx + 12, ry + 12 + bob + (step === 1 ? 1 : 0), CHAR.mylady.skin);

  // Head & flowing plum hair
  outlinedEllipse(
    ctx,
    rx + 8,
    ry + 4 + bob,
    4.6,
    4.1,
    dir === 'up' ? CHAR.mylady.hair : CHAR.mylady.skin,
    OUTLINE.dark,
  );
  if (dir === 'up') {
    rect(ctx, rx + 3, ry + bob, 10, 8, CHAR.mylady.hair);
    rect(ctx, rx + 4, ry + 1 + bob, 6, 2, CHAR.mylady.hairHi);
    rect(ctx, rx + 4, ry + 7 + bob, 8, 2, CHAR.mylady.hair);
  } else if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    rect(ctx, rx + 3, ry + bob, 10, 3, CHAR.mylady.hair);
    rect(ctx, rx + (r ? 3 : 9), ry + 2 + bob, 4, 7, CHAR.mylady.hair);
    rect(ctx, rx + 5, ry + 1 + bob, 4, 1, CHAR.mylady.hairHi);
    const blink = (t + x * 0.12 + 0.9) % 4.4 > 4.28;
    if (blink) {
      rect(ctx, rx + (r ? 9 : 5), ry + 4 + bob, 2, 1, OUTLINE.dark);
    } else {
      rect(ctx, rx + (r ? 9 : 5), ry + 3 + bob, 2, 2, OUTLINE.dark);
    }
    px(ctx, rx + (r ? 10 : 5), ry + 5 + bob, '#e89ba8');
  } else {
    rect(ctx, rx + 3, ry + bob, 10, 3, CHAR.mylady.hair);
    rect(ctx, rx + 2, ry + 2 + bob, 2, 7, CHAR.mylady.hair);
    rect(ctx, rx + 12, ry + 2 + bob, 2, 7, CHAR.mylady.hair);
    rect(ctx, rx + 5, ry + 1 + bob, 5, 1, CHAR.mylady.hairHi);
    const blink = (t + x * 0.12 + 0.9) % 4.4 > 4.28;
    if (blink) {
      rect(ctx, rx + 5, ry + 4 + bob, 2, 1, OUTLINE.dark);
      rect(ctx, rx + 9, ry + 4 + bob, 2, 1, OUTLINE.dark);
    } else {
      rect(ctx, rx + 5, ry + 3 + bob, 2, 2, OUTLINE.dark);
      rect(ctx, rx + 9, ry + 3 + bob, 2, 2, OUTLINE.dark);
    }
    px(ctx, rx + 5, ry + 5 + bob, '#e89ba8');
    px(ctx, rx + 10, ry + 5 + bob, '#e89ba8');
  }
}

/**
 * Canonical Black Cat overworld sprite ("A Gata Preta") with sleek fur,
 * crimson scarf ribbon, wagging tail, golden eyes, slow blink & walk bob.
 */
export function drawBlackCat(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase * 9) > 0.25 ? 1 : -1) : 0;
  const bob = moving && step > 0 ? -1 : 0;
  const tailWag = Math.round(Math.sin(t * (moving ? 9.5 : 4.2)) * 1.6);

  shadow(ctx, rx + 8, ry + 15, 5.5, 2, 0.36);

  // Expressive curled tail
  const tailX = dir === 'left' ? rx + 12 : rx + 1;
  rect(ctx, tailX, ry + 8 + bob + tailWag, 3, 2, '#1d1629');
  rect(ctx, tailX + (dir === 'left' ? 1 : 0), ry + 5 + bob + Math.round(tailWag * 0.6), 2, 4, '#110c19');

  // Paws
  rect(ctx, rx + 4, ry + 13 + (step === 1 ? -1 : 0), 2, 2, '#110c19');
  rect(ctx, rx + 10, ry + 13 + (step === -1 ? -1 : 0), 2, 2, '#110c19');

  // Body & crimson scarf ribbon
  outlineRect(ctx, rx + 3, ry + 7 + bob, 10, 6, '#181424', '#09060e');
  rect(ctx, rx + 3, ry + 7 + bob, 10, 2, '#d93d5a');
  px(ctx, rx + 7, ry + 9 + bob, '#ffe066');

  // Head & pointed ears
  rect(ctx, rx + 3, ry + bob, 3, 4, '#09060e');
  px(ctx, rx + 4, ry + 1 + bob, '#a85a78');
  rect(ctx, rx + 10, ry + bob, 3, 4, '#09060e');
  px(ctx, rx + 11, ry + 1 + bob, '#a85a78');
  outlinedEllipse(ctx, rx + 8, ry + 4 + bob, 4.5, 3.5, '#1b1629', '#09060e');

  // Slow-blinking bright golden eyes
  if (dir !== 'up') {
    const blink = (t + x * 0.08 + 1.4) % 4.1 > 3.96;
    const eyeOff = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    if (blink) {
      rect(ctx, rx + 5 + eyeOff, ry + 4 + bob, 2, 1, '#5e5070');
      rect(ctx, rx + 9 + eyeOff, ry + 4 + bob, 2, 1, '#5e5070');
    } else {
      rect(ctx, rx + 5 + eyeOff, ry + 3 + bob, 2, 2, '#ffd94a');
      rect(ctx, rx + 9 + eyeOff, ry + 3 + bob, 2, 2, '#ffd94a');
      px(ctx, rx + 6 + eyeOff, ry + 4 + bob, '#110818');
      px(ctx, rx + 10 + eyeOff, ry + 4 + bob, '#110818');
    }
  }
}

export function drawNapstablook(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const safeT = Number.isFinite(t) ? t : 0;
  const ry = Math.round(y + Math.sin(safeT * 3 + walkPhase * 0.4) * 2);
  shadow(ctx, rx + 8, Math.round(y) + 19, 5.5, 1.8, 0.22);
  outlinedEllipse(ctx, rx + 8, ry + 6, 5.5, 5.5, '#f0f4ff', OUTLINE.dark);
  rect(ctx, rx + 2, ry + 6, 12, 9, '#f0f4ff');
  rect(ctx, rx + 2, ry + 6, 1, 9, OUTLINE.dark);
  rect(ctx, rx + 13, ry + 6, 1, 9, OUTLINE.dark);
  rect(ctx, rx + 2, ry + 14, 3, 3, '#d7e2f5');
  rect(ctx, rx + 7, ry + 15, 3, 3, '#d7e2f5');
  rect(ctx, rx + 11, ry + 14, 3, 3, '#d7e2f5');
  if (dir !== 'up') {
    const eyeOff = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    rect(ctx, rx + 5 + eyeOff, ry + 6, 2, 2, '#181828');
    rect(ctx, rx + 9 + eyeOff, ry + 6, 2, 2, '#181828');
    rect(ctx, rx + 6 + eyeOff, ry + 10, 4, 1, '#3a3a52');
  }
}

export function drawMuffet(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const safeT = Number.isFinite(t) ? t : 0;
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase * 8) > 0.25 ? 1 : -1) : 0;
  const bob = moving ? (step > 0 ? -1 : 0) : Math.sin(safeT * 2.6) > 0.45 ? -1 : 0;
  shadow(ctx, rx + 8, ry + 20, 6, 2, 0.34);
  rect(ctx, rx + 5, ry + 16 + (step === 1 ? -1 : 0), 2, 4, '#36164a');
  rect(ctx, rx + 9, ry + 16 + (step === -1 ? -1 : 0), 2, 4, '#36164a');
  outlineRect(ctx, rx + 3, ry + 8 + bob, 10, 9, '#d63f76', OUTLINE.dark);
  rect(ctx, rx + 1, ry + 2 + bob, 3, 4, '#b85fe0');
  rect(ctx, rx + 12, ry + 2 + bob, 3, 4, '#b85fe0');
  outlinedEllipse(ctx, rx + 8, ry + 4 + bob, 5, 4, '#6e3a8c', OUTLINE.dark);
  if (dir !== 'up') {
    const eyeOff = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    rect(ctx, rx + 5 + eyeOff, ry + 4 + bob, 2, 2, OUTLINE.dark);
    rect(ctx, rx + 9 + eyeOff, ry + 4 + bob, 2, 2, OUTLINE.dark);
    px(ctx, rx + 7 + eyeOff, ry + 2 + bob, OUTLINE.dark);
    px(ctx, rx + 9 + eyeOff, ry + 2 + bob, OUTLINE.dark);
  }
}

export function drawFroggit(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const safeT = Number.isFinite(t) ? t : 0;
  const hop = Math.abs(walkPhase) > 0.02
    ? (Math.abs(Math.sin(walkPhase * 7)) > 0.45 ? -2 : 0)
    : (Math.sin(safeT * 3) > 0.72 ? -1 : 0);
  shadow(ctx, rx + 8, ry + 13, 6.5, 2, 0.34);
  rect(ctx, rx + 1, ry + 9 + hop, 4, 3, '#cfd8d3');
  rect(ctx, rx + 11, ry + 9 + hop, 4, 3, '#cfd8d3');
  outlineRect(ctx, rx + 2, ry + 2 + hop, 12, 8, '#eef3f0', OUTLINE.dark);
  rect(ctx, rx + 4, ry + hop, 3, 3, '#ffffff');
  rect(ctx, rx + 9, ry + hop, 3, 3, '#ffffff');
  if (dir !== 'up') {
    const eyeOff = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    rect(ctx, rx + 5 + eyeOff, ry + 1 + hop, 1, 2, OUTLINE.dark);
    rect(ctx, rx + 10 + eyeOff, ry + 1 + hop, 1, 2, OUTLINE.dark);
    rect(ctx, rx + 5, ry + 6 + hop, 6, 1, '#5d6b66');
  }
}

export function drawChara(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  _t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const moving = Math.abs(walkPhase) > 0.02;
  const step = moving ? (Math.sin(walkPhase * 8) > 0.25 ? 1 : Math.sin(walkPhase * 8) < -0.25 ? -1 : 0) : 0;
  const bob = moving && step !== 0 ? -1 : 0;
  shadow(ctx, rx + 8, ry + 20, 5.5, 2, 0.36);
  rect(ctx, rx + 4, ry + 16 + (step === 1 ? -1 : 0), 3, 4, '#4a2f1e');
  rect(ctx, rx + 9, ry + 16 + (step === -1 ? -1 : 0), 3, 4, '#4a2f1e');
  outlineRect(ctx, rx + 3, ry + 8 + bob, 10, 8, '#2d7a46', OUTLINE.dark);
  rect(ctx, rx + 4, ry + 11 + bob, 8, 2, '#e6d85c');
  outlinedEllipse(ctx, rx + 8, ry + 4 + bob, 4.8, 4.2, dir === 'up' ? '#5c3824' : '#f0d4bc', OUTLINE.dark);
  rect(ctx, rx + 2, ry + bob, 12, 3, '#5c3824');
  if (dir === 'up') {
    rect(ctx, rx + 3, ry + 2 + bob, 10, 5, '#5c3824');
  } else {
    const eyeOff = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    rect(ctx, rx + 5 + eyeOff, ry + 4 + bob, 2, 2, '#8b1e2d');
    rect(ctx, rx + 9 + eyeOff, ry + 4 + bob, 2, 2, '#8b1e2d');
    px(ctx, rx + 4 + eyeOff, ry + 6 + bob, '#e89ba8');
    px(ctx, rx + 11 + eyeOff, ry + 6 + bob, '#e89ba8');
  }
}

export function drawGaster(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const safeT = Number.isFinite(t) ? t : 0;
  const ry = Math.round(y + Math.sin(safeT * 2.1 + walkPhase * 0.2) * 1.2);
  shadow(ctx, rx + 8, Math.round(y) + 21, 6, 2, 0.42);
  outlineRect(ctx, rx + 2, ry + 8, 12, 13, '#090910', '#030306');
  rect(ctx, rx + 6, ry + 11, 4, 2, '#e8ecf5');
  outlinedEllipse(ctx, rx + 8, ry + 4, 4.2, 4.6, '#f4f6fc', '#030306');
  if (dir !== 'up') {
    const eyeOff = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    rect(ctx, rx + 5 + eyeOff, ry + 3, 2, 3, '#05050a');
    rect(ctx, rx + 9 + eyeOff, ry + 3, 2, 3, '#05050a');
    rect(ctx, rx + 6 + eyeOff, ry + 1, 1, 2, '#05050a');
    rect(ctx, rx + 9 + eyeOff, ry + 6, 1, 2, '#05050a');
  }
}

/**
 * Single canonical overworld character dispatcher used by both the base game (`ls`)
 * and `STDirector` (`drawActiveActors` / `drawObjectWithFacing`).
 * Covers every `ActorSprite` in `src/director/scenes.ts` plus static NPC sprite aliases.
 */
export function drawOverworldChar(
  ctx: Ctx,
  key: string,
  cx: number,
  by: number,
  dir: Dir = 'down',
  walkStep = 0,
  t = 0,
): boolean {
  switch (key) {
    case 'frisk':
      drawFrisk(ctx, cx - 8, by - 16, dir, walkStep);
      return true;
    case 'toriel':
      drawToriel(ctx, cx - 9, by - 20, dir, walkStep, t);
      return true;
    case 'flowey':
      drawFlowey(ctx, cx - 8, by - 16, t, 'smug');
      return true;
    case 'blue':
    case 'blue_npc':
      drawBlue(ctx, cx - 8, by - 18, dir, walkStep, t);
      return true;
    case 'zack':
    case 'zack_npc':
      drawZack(ctx, cx - 8, by - 18, dir, walkStep, t);
      return true;
    case 'undyne':
    case 'undyne_npc':
      drawUndyne(ctx, cx - 9, by - 20, t, dir, walkStep);
      return true;
    case 'alphys':
    case 'alphys_npc':
      drawAlphys(ctx, cx - 9, by - 19, t, dir, walkStep);
      return true;
    case 'mettaton':
    case 'mettaton_npc':
    case 'mettaton_ex_npc':
      drawMettaton(ctx, cx - 9, by - 21, t, true);
      return true;
    case 'asgore':
    case 'asgore_npc':
      drawAsgore(ctx, cx - 12, by - 29, t, dir, walkStep);
      return true;
    case 'mylady':
    case 'mylady_npc':
    case 'tpv53_mylady_npc':
      drawMyLady(ctx, cx - 8, by - 19, dir, walkStep, t);
      return true;
    case 'black_cat':
    case 'tpv53_black_cat_npc':
      drawBlackCat(ctx, cx - 8, by - 15, dir, walkStep, t);
      return true;
    case 'kid':
    case 'monster_kid':
    case 'kid_monster_npc':
    case 'tpv53_kid_npc':
      drawMonsterKid(ctx, cx - 8, by - 16, t, dir, walkStep);
      return true;
    case 'annoying_dog':
    case 'dog':
      drawAnnoyingDog(ctx, cx, by - 7, t, false);
      return true;
    case 'napstablook':
      drawNapstablook(ctx, cx - 8, by - 19, dir, walkStep, t);
      return true;
    case 'muffet':
    case 'muffet_npc':
      drawMuffet(ctx, cx - 8, by - 20, dir, walkStep, t);
      return true;
    case 'froggit':
    case 'froggit_npc':
      drawFroggit(ctx, cx - 8, by - 13, dir, walkStep, t);
      return true;
    case 'chara':
      drawChara(ctx, cx - 8, by - 20, dir, walkStep, t);
      return true;
    case 'gaster':
    case 'gaster_npc':
      drawGaster(ctx, cx - 8, by - 21, dir, walkStep, t);
      return true;
    default:
      return false;
  }
}
