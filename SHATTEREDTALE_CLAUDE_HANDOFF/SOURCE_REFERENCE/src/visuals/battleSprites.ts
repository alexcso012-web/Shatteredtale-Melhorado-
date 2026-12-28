/**
 * Round 2 High-Detail Battle Sprites for Shatteredtale V4.2.
 * Upgraded from round oval torsos to crisp, heroic, Undertale-inspired
 * angular silhouettes with tapered coats/armor, draped robes, pointed wolf ears,
 * majestic curved horns, dynamic wing/petal layers, and crisp tinted outlines.
 */
import { CHAR, OUTLINE } from './palette';
import {
  Ctx,
  drawHeartPx,
  drawSparkle,
  ellipsePx,
  linePx,
  outlinedEllipse,
  outlineRect,
  px,
  rect,
  shadow,
  softHalo,
} from './pixel';

export const ENHANCED_BATTLE_ENEMIES = [
  'blue_boss',
  'zack_boss',
  'undyne_boss',
  'toriel_boss',
  'mettaton_boss',
  'mettaton_neo',
  'muffet_boss',
  'asgore_boss',
  'omega_flowey_boss',
  'asriel_boss',
  'flowey_tutorial',
  'dummy',
  'froggit',
  'whimsun',
  'moldsmal',
  'napstablook',
  'snowdrake',
  'icecap',
  'chilldrake',
  'doggo',
  'lesser_dog',
  'greater_dog',
  'final_froggit',
] as const;

function drawPoly(ctx: Ctx, pts: Array<[number, number]>, fill: string, stroke?: string): void {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
  for (let i = 1; i < pts.length; i++) ctx.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawBlueBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean, pose: string): void {
  const exhausted = pose === 'exhausted';
  const mercyOffer = pose === 'mercy_offer';
  const trapCold = pose === 'trap_cold';
  const tired = pose === 'tired' || exhausted;
  const attacking = pose === 'attacking';
  const bob = exhausted
    ? Math.round(Math.sin(t * 2.8) * 2.1)
    : Math.round(Math.sin(t * 3.0) * 1.4);
  const x = Math.round(cx + (hurt ? -8 : attacking ? -2 : 0));
  const y = Math.round(cy + bob + (exhausted ? 5 : tired ? 3 : mercyOffer ? 2 : 0));

  shadow(ctx, x, cy + 32, 16, 4, 0.44);
  if (attacking || pose === 'angry' || trapCold) {
    softHalo(ctx, x, y - 4, trapCold ? 40 : 34, trapCold ? 'rgba(40, 232, 255, 0.34)' : 'rgba(72, 224, 255, 0.24)');
  }

  // Curved dynamic wolf tail
  const wag = Math.round(Math.sin(t * (exhausted ? 1.1 : tired ? 2 : 5)) * (exhausted ? 1.4 : 3));
  drawPoly(ctx, [
    [x - 8, y + 10],
    [x - 21, y + (exhausted ? 18 : 14) + wag],
    [x - 26, y + (exhausted ? 13 : 6) + wag],
    [x - 16, y + (exhausted ? 12 : 7) + wag * 0.5],
  ], CHAR.blue.hairMid, OUTLINE.battle);
  drawPoly(ctx, [
    [x - 21, y + (exhausted ? 18 : 14) + wag],
    [x - 26, y + (exhausted ? 13 : 6) + wag],
    [x - 21, y + (exhausted ? 12 : 7) + wag],
  ], CHAR.blue.tailTip);

  // Legs & white sneakers/slippers
  outlineRect(ctx, x - 9, y + 15, 7, 13, CHAR.blue.pants, OUTLINE.battle);
  outlineRect(ctx, x + 2, y + 15, 7, 13, CHAR.blue.pants, OUTLINE.battle);
  outlinedEllipse(ctx, x - 7, y + 29, 6.5, 3.2, CHAR.blue.boot, OUTLINE.battle);
  outlinedEllipse(ctx, x + 7, y + 29, 6.5, 3.2, CHAR.blue.boot, OUTLINE.battle);

  // Crisp structured open hoodie jacket (tapered shoulders -> waist!)
  const shoulderDrop = exhausted ? 2 : mercyOffer ? 1 : 0;
  drawPoly(ctx, [
    [x - 15, y - 7 + shoulderDrop],
    [x + 15, y - 7 + shoulderDrop],
    [x + 13, y + 16],
    [x - 13, y + 16],
  ], CHAR.blue.jacket, OUTLINE.battle);
  // Light/shade jacket flaps
  rect(ctx, x - 13, y - 5 + shoulderDrop, 5, 19 - shoulderDrop, CHAR.blue.jacketLight);
  rect(ctx, x + 8, y - 5 + shoulderDrop, 5, 19 - shoulderDrop, CHAR.blue.jacketShade);
  // Open white inner shirt
  drawPoly(ctx, [
    [x - 6, y - 8 + shoulderDrop],
    [x + 6, y - 8 + shoulderDrop],
    [x + 4, y + 16],
    [x - 4, y + 16],
  ], CHAR.blue.shirt, OUTLINE.battle);
  rect(ctx, x - 1, y - 6 + shoulderDrop, 2, 22 - shoulderDrop, '#2d395c');
  // Hood collar bunched around neck
  drawPoly(ctx, [
    [x - 14, y - 10 + shoulderDrop],
    [x + 14, y - 10 + shoulderDrop],
    [x + 11, y - 4 + shoulderDrop],
    [x - 11, y - 4 + shoulderDrop],
  ], CHAR.blue.scarfDark, OUTLINE.battle);
  rect(ctx, x - 10, y - 9 + shoulderDrop, 20, 2, '#343f66');

  // Expressive visual-only arm animations (independent of battle logic/timing/hitboxes)
  const leftArmSwing = Math.round(Math.sin(t * (exhausted ? 1.8 : tired ? 2.2 : attacking ? 6.5 : 2.8)) * (exhausted ? 1.1 : tired ? 1.5 : attacking ? 2.4 : 1.6));
  const rightArmLift = attacking || trapCold
    ? Math.round(Math.sin(t * 7.5) * 3.0)
    : hurt
      ? 2
      : Math.round(Math.sin(t * (exhausted ? 1.7 : tired ? 2.0 : 2.8) + 1.1) * (exhausted ? 1.0 : tired ? 1.4 : 1.8));
  const angry = pose === 'angry';
  const blink = !hurt && !spare && !tired && !trapCold && !mercyOffer && Math.sin(t * 1.15) > 0.965;

  // Left arm (dropped low when exhausted/mercy_offer; raised defensively when hurt/angry)
  const lArmY = hurt ? y - 9 : angry ? y - 8 + leftArmSwing : exhausted ? y - 2 + leftArmSwing : mercyOffer ? y - 4 + leftArmSwing : y - 6 + leftArmSwing;
  const armLen = exhausted ? 19 : tired ? 18 : 17;
  outlineRect(ctx, x - 19, lArmY, 6, armLen, CHAR.blue.jacket, OUTLINE.battle);
  rect(ctx, x - 18, lArmY + 1, 2, armLen - 4, CHAR.blue.jacketLight);
  outlinedEllipse(ctx, x - 16, lArmY + armLen, 3.1, 3.1, CHAR.blue.skin, OUTLINE.battle);

  // Right arm (casting sweep when attacking/trap_cold, heavy drooping arm when exhausted)
  if (attacking || angry || trapCold) {
    const castX = x + 13;
    const castY = y - 16 + rightArmLift;
    outlineRect(ctx, castX, castY, 6, 15, CHAR.blue.jacketShade, OUTLINE.battle);
    rect(ctx, castX + 1, castY + 1, 2, 11, CHAR.blue.jacketLight);
    outlinedEllipse(ctx, castX + 3, castY - 2, 4, 4, CHAR.blue.skin, OUTLINE.battle);
    softHalo(ctx, castX + 3, castY - 3, (trapCold ? 18 : 14) + Math.round(Math.sin(t * 10) * 2), trapCold ? 'rgba(60, 244, 255, 0.72)' : 'rgba(95, 240, 255, 0.55)');
    drawSparkle(ctx, castX + 3, castY - 3, '#e8fbff', Math.sin(t * 12) > 0 ? 3 : 2);
  } else if (hurt) {
    outlineRect(ctx, x + 13, y - 9, 6, 16, CHAR.blue.jacketShade, OUTLINE.battle);
    outlinedEllipse(ctx, x + 16, y + 7, 3.2, 3.2, CHAR.blue.skin, OUTLINE.battle);
  } else {
    const rArmY = exhausted ? y - 2 + rightArmLift : mercyOffer ? y - 4 + rightArmLift : y - 6 + rightArmLift;
    outlineRect(ctx, x + 13, rArmY, 6, armLen, CHAR.blue.jacketShade, OUTLINE.battle);
    outlinedEllipse(ctx, x + 16, rArmY + armLen, 3.2, 3.2, CHAR.blue.skin, OUTLINE.battle);
  }

  // Head pivot with subtle tilt when exhausted or offering mercy
  ctx.save();
  const headPivotX = x;
  const headPivotY = y - 12 + shoulderDrop;
  ctx.translate(headPivotX, headPivotY);
  if (exhausted) {
    ctx.rotate(0.09 + Math.sin(t * 2.4) * 0.025);
  } else if (mercyOffer) {
    ctx.rotate(-0.04);
  }
  ctx.translate(-headPivotX, -headPivotY);

  // Wolf ears (drooping outward/downward when exhausted or softened!)
  const earTwitch = angry ? 1 : Math.sin(t * 1.9) > 0.92 ? -1 : 0;
  if (exhausted) {
    // Visibly drooping ears catching breath
    const droop = Math.round(Math.sin(t * 2.8) * 1.2);
    drawPoly(ctx, [[x - 11, y - 23], [x - 19, y - 26 + droop], [x - 6, y - 27]], CHAR.blue.hair, OUTLINE.battle);
    drawPoly(ctx, [[x - 10, y - 24], [x - 16, y - 26 + droop], [x - 7, y - 26]], CHAR.blue.earInner);
    drawPoly(ctx, [[x + 11, y - 23], [x + 19, y - 26 + droop], [x + 6, y - 27]], CHAR.blue.hair, OUTLINE.battle);
    drawPoly(ctx, [[x + 10, y - 24], [x + 16, y - 26 + droop], [x + 7, y - 26]], CHAR.blue.earInner);
  } else if (mercyOffer) {
    // Soft lowered ears
    drawPoly(ctx, [[x - 12, y - 24], [x - 14, y - 32], [x - 4, y - 27]], CHAR.blue.hair, OUTLINE.battle);
    drawPoly(ctx, [[x - 10, y - 26], [x - 12, y - 30], [x - 6, y - 27]], CHAR.blue.earInner);
    drawPoly(ctx, [[x + 12, y - 24], [x + 14, y - 32], [x + 4, y - 27]], CHAR.blue.hair, OUTLINE.battle);
    drawPoly(ctx, [[x + 10, y - 26], [x + 12, y - 30], [x + 6, y - 27]], CHAR.blue.earInner);
  } else {
    drawPoly(ctx, [[x - 12, y - 24], [x - 10, y - 36 + earTwitch], [x - 4, y - 27]], CHAR.blue.hair, OUTLINE.battle);
    drawPoly(ctx, [[x - 10, y - 26], [x - 9, y - 33 + earTwitch], [x - 6, y - 27]], CHAR.blue.earInner);
    drawPoly(ctx, [[x + 12, y - 24], [x + 10, y - 36], [x + 4, y - 27]], CHAR.blue.hair, OUTLINE.battle);
    drawPoly(ctx, [[x + 10, y - 26], [x + 9, y - 33], [x + 6, y - 27]], CHAR.blue.earInner);
  }

  // Head & sculpted jawline
  outlinedEllipse(ctx, x, y - 19, 12, 11, CHAR.blue.skin, OUTLINE.battle);
  rect(ctx, x - 9, y - 13, 18, 2, CHAR.blue.skinShade);
  // Swept messy dark-indigo hair
  ellipsePx(ctx, x, y - 25, 12.5, 5.5, CHAR.blue.hair);
  rect(ctx, x - 13, y - 24, 4, 11, CHAR.blue.hair);
  rect(ctx, x + 9, y - 24, 4, 11, CHAR.blue.hair);
  rect(ctx, x - 3, y - 23, 3, 5, CHAR.blue.hair);
  rect(ctx, x - 8, y - 28, 6, 2, CHAR.blue.hairHi);

  // Expressive facial animations (blink, brows, smirk, grimace, fatigue, spare warmth, trap cold)
  if (trapCold) {
    // Deep shadow across upper face + piercing cyan magic eye + cold smile
    rect(ctx, x - 11, y - 24, 22, 8, 'rgba(6, 10, 22, 0.72)');
    rect(ctx, x - 8, y - 20, 5, 3, '#05060b'); // dark hollow left eye
    rect(ctx, x + 3, y - 20, 5, 3, '#04121b');
    rect(ctx, x + 4, y - 20, 3, 3, '#38f4ff');
    px(ctx, x + 5, y - 19, '#ffffff');
    softHalo(ctx, x + 5, y - 19, 9 + Math.round(Math.sin(t * 14) * 2), 'rgba(56, 244, 255, 0.6)');
    drawSparkle(ctx, x + 5, y - 19, '#e0fcff', 3);
    // Taut cold grin
    rect(ctx, x - 5, y - 13, 9, 1, OUTLINE.battle);
    px(ctx, x + 4, y - 14, OUTLINE.battle);
    px(ctx, x + 5, y - 15, OUTLINE.battle);
  } else if (hurt) {
    linePx(ctx, x - 7, y - 21, x - 3, y - 18, OUTLINE.battle);
    linePx(ctx, x - 7, y - 18, x - 3, y - 21, OUTLINE.battle);
    linePx(ctx, x + 3, y - 21, x + 7, y - 18, OUTLINE.battle);
    linePx(ctx, x + 3, y - 18, x + 7, y - 21, OUTLINE.battle);
    linePx(ctx, x - 8, y - 24, x - 3, y - 22, OUTLINE.battle);
    linePx(ctx, x + 8, y - 24, x + 3, y - 22, OUTLINE.battle);
    outlineRect(ctx, x - 4, y - 13, 8, 3, '#521a26', OUTLINE.battle);
  } else if (spare || mercyOffer) {
    // Softened relieved expression
    linePx(ctx, x - 8, y - 19, x - 6, y - 21, OUTLINE.battle);
    linePx(ctx, x - 6, y - 21, x - 3, y - 19, OUTLINE.battle);
    linePx(ctx, x + 3, y - 19, x + 6, y - 21, OUTLINE.battle);
    linePx(ctx, x + 6, y - 21, x + 8, y - 19, OUTLINE.battle);
    linePx(ctx, x - 4, y - 13, x, y - 12, OUTLINE.battle);
    linePx(ctx, x, y - 12, x + 4, y - 14, OUTLINE.battle);
  } else if (tired) {
    // Heavy-lidded exhausted eyes & animated panting breath
    const pant = Math.sin(t * (exhausted ? 3.8 : 4.5)) > (exhausted ? 0 : 0.2) ? 1 : 0;
    rect(ctx, x - 8, y - 19, 5, 2, OUTLINE.battle);
    rect(ctx, x + 3, y - 19, 5, 2, OUTLINE.battle);
    linePx(ctx, x - 8, y - 22, x - 3, y - 21, OUTLINE.battle);
    linePx(ctx, x + 3, y - 21, x + 8, y - 22, OUTLINE.battle);
    rect(ctx, x - 4, y - 13, 8, 2 + pant, '#3b2434');
    rect(ctx, x - 3, y - 13, 6, 1, OUTLINE.battle);
    // Sweat drop sliding subtly (extra drop when exhausted)
    const dropY = Math.round((t * 3) % 4);
    px(ctx, x + 10, y - 23 + dropY, '#8de6ff');
    rect(ctx, x + 9, y - 22 + dropY, 3, 2, '#4ac6f5');
    if (exhausted) {
      const dropY2 = Math.round(((t * 2.5) + 2) % 4);
      px(ctx, x - 10, y - 22 + dropY2, '#8de6ff');
    }
  } else {
    // Expressive brows reacting to angry / attacking / calm smirk
    if (angry || attacking) {
      linePx(ctx, x - 9, y - 24, x - 3, y - 21, OUTLINE.battle);
      linePx(ctx, x + 9, y - 24, x + 3, y - 21, OUTLINE.battle);
    } else {
      linePx(ctx, x - 8, y - 23, x - 3, y - 22, OUTLINE.battle);
      linePx(ctx, x + 3, y - 23, x + 8, y - 22, OUTLINE.battle);
    }
    if (blink) {
      rect(ctx, x - 8, y - 19, 5, 1, OUTLINE.battle);
      rect(ctx, x + 3, y - 19, 5, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 8, y - 20, 5, 3, '#171426');
      px(ctx, x - 6, y - 20, '#ffffff');
      rect(ctx, x + 3, y - 20, 5, 3, '#0e0c18');
      rect(ctx, x + 4, y - 20, 3, 3, CHAR.blue.eye);
      px(ctx, x + 5, y - 19, '#e0fcff');
      if (attacking || angry || Math.sin(t * 9) > 0.1) {
        drawSparkle(ctx, x + 5, y - 19, '#a6f9ff', attacking || angry ? 3 : 2);
      }
    }
    // Dynamic mouth (intense grit while angry/attacking, classic wry smirk while calm)
    if (angry) {
      outlineRect(ctx, x - 5, y - 14, 10, 3, '#ffffff', OUTLINE.battle);
      px(ctx, x - 2, y - 13, OUTLINE.battle);
      px(ctx, x + 1, y - 13, OUTLINE.battle);
    } else {
      const smirkLift = attacking ? 1 : 0;
      rect(ctx, x - 5, y - 13, 8, 1, OUTLINE.battle);
      px(ctx, x + 3, y - 14 - smirkLift, OUTLINE.battle);
      px(ctx, x + 4, y - 15 - smirkLift, OUTLINE.battle);
    }
  }

  ctx.restore();
}

function drawZackBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean, pose: string): void {
  const bob = Math.round(Math.sin(t * 3.4) * 1.4);
  const attacking = pose === 'attacking';
  const tired = pose === 'tired';
  const x = Math.round(cx + (hurt ? -5 : 0));
  const y = Math.round(cy + bob + (tired ? 3 : 0));

  shadow(ctx, x, cy + 32, 16, 4, 0.44);

  // Flowing heroic red scarf cape!
  const wave = Math.round(Math.sin(t * 5.2) * 3.5);
  drawPoly(ctx, [
    [x + 8, y - 8],
    [x + 28, y - 4 + wave],
    [x + 24, y + 14 + wave],
    [x + 12, y + 9],
  ], CHAR.zack.scarf, OUTLINE.battle);
  drawPoly(ctx, [
    [x + 10, y - 6],
    [x + 26, y - 2 + wave],
    [x + 22, y + 2 + wave],
  ], CHAR.zack.scarfHi);

  // Boots & tapered greaves
  outlineRect(ctx, x - 9, y + 14, 7, 13, CHAR.zack.pants, OUTLINE.battle);
  outlineRect(ctx, x + 2, y + 14, 7, 13, CHAR.zack.pants, OUTLINE.battle);
  outlineRect(ctx, x - 10, y + 24, 9, 6, CHAR.zack.armor, OUTLINE.battle);
  outlineRect(ctx, x + 1, y + 24, 9, 6, CHAR.zack.armor, OUTLINE.battle);
  rect(ctx, x - 9, y + 25, 7, 2, CHAR.zack.armorHi);
  rect(ctx, x + 2, y + 25, 7, 2, CHAR.zack.armorHi);

  // Heroic V-tapered Royal Guard breastplate!
  drawPoly(ctx, [
    [x - 15, y - 7],
    [x + 15, y - 7],
    [x + 10, y + 14],
    [x - 10, y + 14],
  ], CHAR.zack.armor, OUTLINE.battle);
  drawPoly(ctx, [[x - 12, y - 5], [x - 2, y - 5], [x - 4, y + 6], [x - 10, y + 4]], CHAR.zack.armorHi);
  drawPoly(ctx, [[x + 4, y - 5], [x + 13, y - 5], [x + 9, y + 12], [x + 4, y + 12]], CHAR.zack.armorShade);
  // Belt & gold emblem
  rect(ctx, x - 10, y + 9, 20, 4, CHAR.zack.armorDeep);
  outlineRect(ctx, x - 4, y - 2, 8, 6, CHAR.zack.gold, OUTLINE.battle);

  // Angled battle pauldrons
  drawPoly(ctx, [[x - 22, y - 7], [x - 12, y - 9], [x - 12, y + 1], [x - 20, y + 1]], CHAR.zack.armorHi, OUTLINE.battle);
  drawPoly(ctx, [[x + 22, y - 7], [x + 12, y - 9], [x + 12, y + 1], [x + 20, y + 1]], CHAR.zack.armor, OUTLINE.battle);
  rect(ctx, x - 20, y - 1, 8, 2, CHAR.zack.scarf);
  rect(ctx, x + 12, y - 1, 8, 2, CHAR.zack.scarf);

  // Expressive arms & red gloves (visual-only breathing & salute/attack sway)
  const zLeftSwing = attacking ? Math.round(Math.sin(t * 8) * 2.5) : Math.round(Math.sin(t * 3.1) * 1.5);
  const zRightSwing = Math.round(Math.sin(t * 3.1 + 1.4) * 1.6);
  outlineRect(ctx, x - 20, y + (attacking ? -10 : 1) + zLeftSwing, 6, 13, CHAR.zack.armor, OUTLINE.battle);
  outlinedEllipse(ctx, x - 17, y + (attacking ? -12 : 14) + zLeftSwing, 3.5, 3.5, CHAR.zack.scarf, OUTLINE.battle);
  outlineRect(ctx, x + 14, y + 1 + zRightSwing, 6, 13, CHAR.zack.armorShade, OUTLINE.battle);
  outlinedEllipse(ctx, x + 17, y + 14 + zRightSwing, 3.5, 3.5, CHAR.zack.scarf, OUTLINE.battle);

  // Thick wrapped red scarf
  drawPoly(ctx, [
    [x - 14, y - 11],
    [x + 14, y - 11],
    [x + 11, y - 4],
    [x - 11, y - 4],
  ], CHAR.zack.scarf, OUTLINE.battle);
  rect(ctx, x - 11, y - 10, 22, 2, CHAR.zack.scarfHi);

  // Head & energetic spiky brown hair
  outlinedEllipse(ctx, x, y - 20, 11, 9.5, CHAR.zack.skin, OUTLINE.battle);
  drawPoly(ctx, [
    [x - 12, y - 21],
    [x - 13, y - 29],
    [x - 6, y - 34],
    [x - 1, y - 29],
    [x + 4, y - 37],
    [x + 9, y - 29],
    [x + 13, y - 29],
    [x + 11, y - 21],
  ], CHAR.zack.hair, OUTLINE.battle);
  rect(ctx, x + 1, y - 32, 4, 3, CHAR.zack.hairHi);
  rect(ctx, x - 7, y - 31, 3, 2, CHAR.zack.hairHi);

  if (hurt) {
    linePx(ctx, x - 6, y - 22, x - 2, y - 19, OUTLINE.battle);
    linePx(ctx, x - 6, y - 19, x - 2, y - 22, OUTLINE.battle);
    linePx(ctx, x + 2, y - 22, x + 6, y - 19, OUTLINE.battle);
    linePx(ctx, x + 2, y - 19, x + 6, y - 22, OUTLINE.battle);
    outlineRect(ctx, x - 4, y - 15, 8, 3, '#541820', OUTLINE.battle);
  } else if (spare || pose === 'happy' || pose === 'proud') {
    linePx(ctx, x - 7, y - 19, x - 5, y - 21, OUTLINE.battle);
    linePx(ctx, x - 5, y - 21, x - 3, y - 19, OUTLINE.battle);
    linePx(ctx, x + 3, y - 19, x + 5, y - 21, OUTLINE.battle);
    linePx(ctx, x + 5, y - 21, x + 7, y - 19, OUTLINE.battle);
    outlineRect(ctx, x - 6, y - 16, 12, 3, '#ffffff', OUTLINE.battle);
  } else {
    linePx(ctx, x - 7, y - 23, x - 2, y - 21, OUTLINE.battle);
    linePx(ctx, x + 7, y - 23, x + 2, y - 21, OUTLINE.battle);
    const zBlink = Math.sin(t * 1.35) > 0.965;
    if (zBlink) {
      rect(ctx, x - 6, y - 19, 4, 1, OUTLINE.battle);
      rect(ctx, x + 2, y - 19, 4, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 6, y - 20, 4, 2, OUTLINE.battle);
      rect(ctx, x + 2, y - 20, 4, 2, OUTLINE.battle);
    }
    outlineRect(ctx, x - 6, y - 16, 12, attacking ? 4 : 3, '#ffffff', OUTLINE.battle);
    if (attacking) drawSparkle(ctx, x - 17, y - 15, '#59e8ff', 2);
  }
}

function drawUndyneBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean, pose: string): void {
  const isUndying = pose.startsWith('undying');
  const bob = Math.round(Math.sin(t * (isUndying ? 4.2 : 3.2)) * 1.5);
  const x = Math.round(cx + (hurt ? -5 : 0));
  const y = Math.round(cy + bob);
  const hairCol = isUndying ? CHAR.undyne.undyingGold : CHAR.undyne.hair;
  const hairHi = isUndying ? '#fff6b8' : CHAR.undyne.hairHi;
  const armorCol = isUndying ? CHAR.undyne.undyingGold : CHAR.undyne.armor;
  const armorShade = isUndying ? CHAR.undyne.undyingGoldShade : CHAR.undyne.armorShade;

  shadow(ctx, x, cy + 33, 18, 4.2, 0.44);
  if (isUndying) softHalo(ctx, x, y - 4, 42, 'rgba(255, 224, 90, 0.28)');

  // Dynamic sweeping ponytail
  const whip = Math.round(Math.sin(t * (isUndying ? 7 : 4.5)) * 4);
  drawPoly(ctx, [
    [x + 8, y - 27],
    [x + 22, y - 34 + whip * 0.3],
    [x + 28, y - 14 + whip],
    [x + 20, y - 18 + whip * 0.5],
  ], hairCol, OUTLINE.battle);
  linePx(ctx, x + 15, y - 28, x + 23, y - 19 + whip * 0.5, hairHi, 2);

  // Diagonal glowing energy spear with gentle breathing sway (visual-only)
  const spearCol = isUndying ? '#ffe866' : '#5cf0ff';
  const spearShift = Math.round(Math.sin(t * (isUndying ? 5.2 : 3.4)) * 2.2);
  linePx(ctx, x - 31, y + 26 + spearShift, x + 29, y - 24 - spearShift, OUTLINE.battle, 4);
  linePx(ctx, x - 31, y + 26 + spearShift, x + 29, y - 24 - spearShift, spearCol, 2);
  drawSparkle(ctx, x + 29, y - 24 - spearShift, '#ffffff', isUndying ? 3 : 2);

  // Greaves & athletic stance
  outlineRect(ctx, x - 10, y + 14, 7, 17, '#2b3148', OUTLINE.battle);
  outlineRect(ctx, x + 3, y + 14, 7, 17, '#2b3148', OUTLINE.battle);
  rect(ctx, x - 10, y + 21, 7, 4, armorCol);
  rect(ctx, x + 3, y + 21, 7, 4, armorCol);

  // Sleek warrior chestplate + pointed waist
  drawPoly(ctx, [
    [x - 15, y - 9],
    [x + 15, y - 9],
    [x + 9, y + 14],
    [x - 9, y + 14],
  ], armorCol, OUTLINE.battle);
  drawPoly(ctx, [[x - 7, y - 9], [x + 7, y - 9], [x + 4, y + 12], [x - 4, y + 12]], armorShade);
  drawPoly(ctx, [[x - 21, y - 9], [x - 12, y - 11], [x - 12, y - 2], [x - 20, y - 1]], armorCol, OUTLINE.battle);
  drawPoly(ctx, [[x + 21, y - 9], [x + 12, y - 11], [x + 12, y - 2], [x + 20, y - 1]], armorCol, OUTLINE.battle);
  if (isUndying) drawSparkle(ctx, x, y + 1, '#fff6b0', 2);

  // Head fins & scaled blue face
  drawPoly(ctx, [[x - 11, y - 24], [x - 17, y - 21], [x - 11, y - 15]], CHAR.undyne.scaleShade, OUTLINE.battle);
  drawPoly(ctx, [[x + 11, y - 24], [x + 17, y - 21], [x + 11, y - 15]], CHAR.undyne.scaleShade, OUTLINE.battle);
  outlinedEllipse(ctx, x, y - 20, 10.5, 9.5, CHAR.undyne.scale, OUTLINE.battle);
  rect(ctx, x - 10, y - 28, 20, 5, hairCol);
  rect(ctx, x - 8, y - 27, 8, 2, hairHi);

  // Eyepatch
  linePx(ctx, x - 10, y - 23, x + 10, y - 18, CHAR.undyne.patch, 2);
  outlineRect(ctx, x + 2, y - 23, 7, 6, CHAR.undyne.patch, OUTLINE.battle);
  if (isUndying) drawSparkle(ctx, x + 5, y - 20, '#fff27a', 3);

  rect(ctx, x - 8, y - 22, 6, 4, CHAR.undyne.eye);
  px(ctx, x - 5, y - 21, '#12080a');
  if (spare) {
    rect(ctx, x - 9, y - 17, 4, 2, CHAR.undyne.blush);
    rect(ctx, x + 5, y - 17, 4, 2, CHAR.undyne.blush);
    rect(ctx, x - 4, y - 14, 8, 2, OUTLINE.battle);
  } else {
    outlineRect(ctx, x - 7, y - 16, 14, 4, '#ffffff', OUTLINE.battle);
    px(ctx, x - 4, y - 15, OUTLINE.battle);
    px(ctx, x - 1, y - 14, OUTLINE.battle);
    px(ctx, x + 2, y - 15, OUTLINE.battle);
    px(ctx, x + 5, y - 14, OUTLINE.battle);
  }
}

function drawTorielBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean): void {
  const bob = Math.round(Math.sin(t * 2.2) * 1.1);
  const x = Math.round(cx + (hurt ? -4 : 0));
  const y = Math.round(cy + bob);

  shadow(ctx, x, cy + 33, 21, 4.5, 0.42);
  if (!spare && !hurt) {
    const f = Math.sin(t * 8) * 1.5;
    softHalo(ctx, x - 21, y + 8 + f, 11, 'rgba(255, 165, 65, 0.45)');
    softHalo(ctx, x + 21, y + 8 - f, 11, 'rgba(255, 165, 65, 0.45)');
  }

  // Draped regal A-line Delta Rune gown (shoulders -> flaring hem!)
  drawPoly(ctx, [
    [x - 14, y - 7],
    [x + 14, y - 7],
    [x + 21, y + 31],
    [x - 21, y + 31],
  ], CHAR.toriel.robe, OUTLINE.battle);
  drawPoly(ctx, [
    [x - 8, y - 7],
    [x + 8, y - 7],
    [x + 10, y + 31],
    [x - 10, y + 31],
  ], CHAR.toriel.robeWhite, OUTLINE.battle);
  rect(ctx, x - 14, y - 2, 5, 29, CHAR.toriel.robeLight);
  rect(ctx, x + 9, y - 2, 5, 29, CHAR.toriel.robeShade);
  // Gold Delta Rune crest
  rect(ctx, x - 4, y + 3, 8, 2, CHAR.toriel.gold);
  px(ctx, x - 2, y + 1, CHAR.toriel.gold);
  px(ctx, x + 1, y + 1, CHAR.toriel.gold);
  rect(ctx, x - 2, y + 6, 4, 3, CHAR.toriel.gold);
  px(ctx, x - 1, y + 9, CHAR.toriel.goldShade);
  px(ctx, x, y + 9, CHAR.toriel.goldShade);

  // Draped sleeves & gentle paws with soft breathing motion (visual-only)
  const sleeveLift = !spare && !hurt ? Math.round(Math.sin(t * 2.6) * 2.0) : 0;
  drawPoly(ctx, [[x - 14, y - 6], [x - 22, y + 10 - sleeveLift], [x - 16, y + 12 - sleeveLift], [x - 12, y + 2]], CHAR.toriel.robe, OUTLINE.battle);
  drawPoly(ctx, [[x + 14, y - 6], [x + 22, y + 10 + sleeveLift], [x + 16, y + 12 + sleeveLift], [x + 12, y + 2]], CHAR.toriel.robe, OUTLINE.battle);
  outlinedEllipse(ctx, x - 19, y + 12 - sleeveLift, 3.8, 3.8, CHAR.toriel.fur, OUTLINE.battle);
  outlinedEllipse(ctx, x + 19, y + 12 + sleeveLift, 3.8, 3.8, CHAR.toriel.fur, OUTLINE.battle);

  // Ears, horns & gentle head
  outlinedEllipse(ctx, x - 11, y - 16, 3.8, 9, CHAR.toriel.furShade, OUTLINE.battle);
  outlinedEllipse(ctx, x + 11, y - 16, 3.8, 9, CHAR.toriel.furShade, OUTLINE.battle);
  drawPoly(ctx, [[x - 8, y - 25], [x - 10, y - 34], [x - 4, y - 28]], CHAR.toriel.horn, OUTLINE.battle);
  drawPoly(ctx, [[x + 8, y - 25], [x + 10, y - 34], [x + 4, y - 28]], CHAR.toriel.horn, OUTLINE.battle);
  outlinedEllipse(ctx, x, y - 19, 11, 10.5, CHAR.toriel.fur, OUTLINE.battle);
  rect(ctx, x - 8, y - 12, 16, 3, CHAR.toriel.furShade);

  if (hurt) {
    linePx(ctx, x - 7, y - 22, x - 3, y - 19, OUTLINE.battle);
    linePx(ctx, x + 7, y - 22, x + 3, y - 19, OUTLINE.battle);
    rect(ctx, x - 4, y - 14, 8, 2, OUTLINE.battle);
  } else if (spare) {
    rect(ctx, x - 7, y - 21, 4, 1, OUTLINE.battle);
    rect(ctx, x + 3, y - 21, 4, 1, OUTLINE.battle);
    rect(ctx, x - 4, y - 14, 8, 1, OUTLINE.battle);
    px(ctx, x - 5, y - 15, OUTLINE.battle);
    px(ctx, x + 4, y - 15, OUTLINE.battle);
  } else {
    const tBlink = Math.sin(t * 0.95) > 0.97;
    if (tBlink) {
      rect(ctx, x - 7, y - 21, 4, 1, OUTLINE.battle);
      rect(ctx, x + 3, y - 21, 4, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 7, y - 22, 4, 3, CHAR.toriel.eye);
      px(ctx, x - 6, y - 22, '#ffffff');
      rect(ctx, x + 3, y - 22, 4, 3, CHAR.toriel.eye);
      px(ctx, x + 4, y - 22, '#ffffff');
    }
    linePx(ctx, x - 4, y - 14, x, y - 15, OUTLINE.battle);
    linePx(ctx, x, y - 15, x + 4, y - 14, OUTLINE.battle);
  }
}

function drawMettatonBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, isNeo: boolean, pose: string): void {
  const bob = Math.round(Math.sin(t * 4) * 1.5);
  const x = Math.round(cx + (hurt ? -5 : 0));
  const y = Math.round(cy + bob);
  const limbsOff = !isNeo && pose === 'limbs_off';

  shadow(ctx, x, cy + 34, isNeo ? 24 : 17, 4.5, 0.44);

  if (isNeo) {
    for (let i = 0; i < 4; i++) {
      const ang = i * 5;
      linePx(ctx, x - 8, y - 4, x - 46 + i * 5, y - 28 + ang * 2, OUTLINE.battle, 7);
      linePx(ctx, x - 8, y - 4, x - 44 + i * 5, y - 26 + ang * 2, i % 2 === 0 ? CHAR.mettaton.pink : '#a81f6e', 4);
      linePx(ctx, x + 8, y - 4, x + 46 - i * 5, y - 28 + ang * 2, OUTLINE.battle, 7);
      linePx(ctx, x + 8, y - 4, x + 44 - i * 5, y - 26 + ang * 2, i % 2 === 0 ? CHAR.mettaton.pink : '#a81f6e', 4);
    }
    softHalo(ctx, x, y, 36, 'rgba(255, 64, 152, 0.25)');
  } else {
    ctx.fillStyle = 'rgba(255, 110, 200, 0.11)';
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 42);
    ctx.lineTo(x + 28, y - 42);
    ctx.lineTo(x + 18, y + 36);
    ctx.lineTo(x - 18, y + 36);
    ctx.closePath();
    ctx.fill();
  }

  // Long glamorous legs tapering into high boots
  if (!limbsOff) {
    drawPoly(ctx, [[x - 8, y + 10], [x - 3, y + 10], [x - 6, y + 31], [x - 12, y + 31]], CHAR.mettaton.pink, OUTLINE.battle);
    drawPoly(ctx, [[x + 3, y + 10], [x + 8, y + 10], [x + 12, y + 31], [x + 6, y + 31]], CHAR.mettaton.pink, OUTLINE.battle);
    outlineRect(ctx, x - 13, y + 29, 8, 5, CHAR.mettaton.dark, OUTLINE.battle);
    outlineRect(ctx, x + 5, y + 29, 8, 5, CHAR.mettaton.dark, OUTLINE.battle);
  }

  // Sculpted hourglass waist & flared shoulders!
  drawPoly(ctx, [
    [x - 16, y - 10],
    [x + 16, y - 10],
    [x + 9, y + 11],
    [x - 9, y + 11],
  ], CHAR.mettaton.pink, OUTLINE.battle);
  outlineRect(ctx, x - 7, y - 6, 14, 13, CHAR.mettaton.dark, OUTLINE.battle);
  drawHeartPx(ctx, x, y + 1, isNeo ? '#ff2952' : '#ff66cc', '#ffffff', 1);
  if (Math.sin(t * 9) > 0.2) drawSparkle(ctx, x, y + 1, '#fff', 2);

  if (isNeo) {
    outlineRect(ctx, x + 13, y - 7, 22, 9, CHAR.mettaton.dark, OUTLINE.battle);
    rect(ctx, x + 15, y - 5, 18, 3, CHAR.mettaton.pink);
    softHalo(ctx, x + 35, y - 2, 12, 'rgba(255, 80, 120, 0.55)');
  } else if (!limbsOff) {
    linePx(ctx, x - 15, y - 7, x - 25, y + 6, OUTLINE.battle, 5);
    linePx(ctx, x - 15, y - 7, x - 25, y + 6, CHAR.mettaton.metal, 3);
    linePx(ctx, x + 15, y - 7, x + 25, y - 15, OUTLINE.battle, 5);
    linePx(ctx, x + 15, y - 7, x + 25, y - 15, CHAR.mettaton.metal, 3);
    drawSparkle(ctx, x + 26, y - 17, '#ffe44d', 2);
  }

  outlinedEllipse(ctx, x, y - 21, 9, 10, CHAR.mettaton.skin, OUTLINE.battle);
  rect(ctx, x - 10, y - 31, 20, 7, CHAR.mettaton.hair);
  rect(ctx, x - 11, y - 26, 9, 11, CHAR.mettaton.hair);
  rect(ctx, x - 8, y - 29, 7, 2, CHAR.mettaton.hairHi);
  rect(ctx, x + 7, y - 26, 4, 15, CHAR.mettaton.hair);
  rect(ctx, x + 1, y - 22, 5, 3, isNeo ? '#ff334d' : CHAR.mettaton.pink);
  px(ctx, x + 3, y - 21, '#ffffff');
}

function drawAsgoreBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, pose: string): void {
  const bob = Math.round(Math.sin(t * 1.9) * 1.2);
  const x = Math.round(cx + (hurt ? -4 : 0));
  const y = Math.round(cy + bob);

  shadow(ctx, x, cy + 36, 26, 5, 0.48);

  // Glowing crimson royal trident with solemn breathing sway (visual-only)
  const trSway = pose === 'sad' || pose === 'hesitant' ? 3 : Math.round(Math.sin(t * 2.1) * 1.8);
  linePx(ctx, x - 35, y + 30 + trSway, x + 31, y - 28 + trSway, OUTLINE.battle, 4);
  linePx(ctx, x - 35, y + 30 + trSway, x + 31, y - 28 + trSway, CHAR.asgore.trident, 2);
  drawSparkle(ctx, x + 31, y - 28 + trSway, CHAR.asgore.tridentGlow, 3);

  // Wide sweeping royal cape flaring to ground
  drawPoly(ctx, [
    [x - 21, y - 8],
    [x + 21, y - 8],
    [x + 31, y + 34],
    [x - 31, y + 34],
  ], CHAR.asgore.cape, OUTLINE.battle);
  drawPoly(ctx, [[x - 21, y - 6], [x - 12, y - 6], [x - 18, y + 32], [x - 28, y + 32]], CHAR.asgore.capeHi);
  drawPoly(ctx, [[x + 12, y - 6], [x + 21, y - 6], [x + 28, y + 32], [x + 18, y + 32]], CHAR.asgore.capeShade);

  // Heavy regal armor breastplate & Delta Rune
  drawPoly(ctx, [
    [x - 16, y - 7],
    [x + 16, y - 7],
    [x + 12, y + 29],
    [x - 12, y + 29],
  ], CHAR.asgore.armor, OUTLINE.battle);
  rect(ctx, x - 12, y - 4, 8, 12, CHAR.asgore.armorHi);
  rect(ctx, x - 5, y + 2, 10, 6, CHAR.asgore.crown);
  // Broad imposing pauldrons
  drawPoly(ctx, [[x - 25, y - 7], [x - 13, y - 10], [x - 13, y + 3], [x - 23, y + 3]], CHAR.asgore.armorHi, OUTLINE.battle);
  drawPoly(ctx, [[x + 25, y - 7], [x + 13, y - 10], [x + 13, y + 3], [x + 23, y + 3]], CHAR.asgore.armor, OUTLINE.battle);

  // Lion mane & sweeping curved horns
  drawPoly(ctx, [
    [x - 16, y - 24],
    [x, y - 31],
    [x + 16, y - 24],
    [x + 18, y - 10],
    [x + 9, y - 4],
    [x - 9, y - 4],
    [x - 18, y - 10],
  ], CHAR.asgore.mane, OUTLINE.battle);
  drawPoly(ctx, [[x - 10, y - 25], [x - 18, y - 35], [x - 11, y - 31], [x - 7, y - 23]], CHAR.asgore.horn, OUTLINE.battle);
  drawPoly(ctx, [[x + 10, y - 25], [x + 18, y - 35], [x + 11, y - 31], [x + 7, y - 23]], CHAR.asgore.horn, OUTLINE.battle);
  // Crown
  outlineRect(ctx, x - 8, y - 34, 16, 6, CHAR.asgore.crown, OUTLINE.battle);
  px(ctx, x - 7, y - 35, CHAR.asgore.crown);
  px(ctx, x, y - 36, CHAR.asgore.crown);
  px(ctx, x + 6, y - 35, CHAR.asgore.crown);

  outlinedEllipse(ctx, x, y - 17, 10, 9, CHAR.asgore.fur, OUTLINE.battle);
  rect(ctx, x - 7, y - 12, 14, 7, CHAR.asgore.mane);
  if (pose === 'sad' || pose === 'hesitant') {
    rect(ctx, x - 6, y - 20, 4, 1, OUTLINE.battle);
    rect(ctx, x + 2, y - 20, 4, 1, OUTLINE.battle);
  } else {
    const aBlink = Math.sin(t * 0.9) > 0.972;
    if (aBlink) {
      rect(ctx, x - 6, y - 19, 4, 1, OUTLINE.battle);
      rect(ctx, x + 2, y - 19, 4, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 6, y - 20, 4, 3, '#1f1310');
      rect(ctx, x + 2, y - 20, 4, 3, '#1f1310');
      px(ctx, x - 4, y - 19, '#ff7733');
      px(ctx, x + 4, y - 19, '#ff7733');
    }
  }
}

function drawOmegaFlowey(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean): void {
  const x = Math.round(cx + (hurt ? Math.sin(t * 70) * 4 : 0));
  const y = Math.round(cy);
  const pulse = Math.sin(t * 3.8);

  softHalo(ctx, x, y, 52, 'rgba(200, 30, 60, 0.28)');

  // Menacing mechanical pipes & organic vines radiating outward
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const sw = Math.round(Math.sin(t * 3 + i) * 4);
    linePx(ctx, x + i * 7, y + 6, x + i * 16 + sw, y - 25 + Math.abs(i) * 4, '#183b1f', 6);
    linePx(ctx, x + i * 7, y + 6, x + i * 16 + sw, y - 25 + Math.abs(i) * 4, '#2f7a3d', 3);
  }

  // Jagged petal halo behind TV screen
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + t * 0.2;
    drawPoly(ctx, [
      [x + Math.cos(a) * 26, y - 16 + Math.sin(a) * 18],
      [x + Math.cos(a + 0.35) * 40, y - 16 + Math.sin(a + 0.35) * 28],
      [x + Math.cos(a - 0.35) * 38, y - 16 + Math.sin(a - 0.35) * 26],
    ], i % 2 === 0 ? '#5c1428' : '#3d2c12', OUTLINE.battle);
  }

  outlineRect(ctx, x - 28, y - 34, 56, 36, '#363b47', '#09060a');
  outlineRect(ctx, x - 23, y - 29, 46, 26, Math.sin(t * 24) > 0 ? '#182b2e' : '#241428', '#09060a');
  rect(ctx, x - 16, y - 22, 10, 8, '#ff2640');
  rect(ctx, x + 6, y - 22, 10, 8, '#ff2640');
  px(ctx, x - 11, y - 18, '#fff07a');
  px(ctx, x + 11, y - 18, '#fff07a');
  rect(ctx, x - 17, y - 10, 34, 5, '#ffffff');
  for (let i = 0; i < 7; i++) rect(ctx, x - 15 + i * 5, y - 9, 1, 4, '#09050a');

  outlinedEllipse(ctx, x, y + 14 + pulse, 24, 15, '#2b6b33', OUTLINE.battle);
  outlinedEllipse(ctx, x, y + 12 + pulse, 18, 10, '#12050a', OUTLINE.battle);
  for (let i = -3; i <= 3; i++) {
    rect(ctx, x + i * 5 - 1, y + 6 + pulse, 3, 5, '#fff8e0');
    rect(ctx, x + i * 5 - 1, y + 15 + pulse, 3, 4, '#fff8e0');
  }
}

function drawAsrielBoss(ctx: Ctx, cx: number, cy: number, t: number, pose: string): void {
  const float = Math.round(Math.sin(t * 2.8) * 3.5);
  const x = Math.round(cx);
  const y = Math.round(cy + float);

  if (pose === 'saved') {
    shadow(ctx, x, cy + 29, 12, 3, 0.36);
    outlineRect(ctx, x - 9, y + 2, 18, 20, '#4bb356', OUTLINE.battle);
    rect(ctx, x - 8, y + 9, 16, 4, '#ffe44d');
    outlinedEllipse(ctx, x, y - 10, 11, 10, '#fcfaf5', OUTLINE.battle);
    outlinedEllipse(ctx, x - 12, y - 9, 3, 8, '#d9d0e8', OUTLINE.battle);
    outlinedEllipse(ctx, x + 12, y - 9, 3, 8, '#d9d0e8', OUTLINE.battle);
    rect(ctx, x - 6, y - 11, 3, 2, OUTLINE.battle);
    rect(ctx, x + 3, y - 11, 3, 2, OUTLINE.battle);
    rect(ctx, x - 5, y - 8, 2, 5, '#6cd8ff');
    rect(ctx, x + 3, y - 8, 2, 5, '#6cd8ff');
    return;
  }

  const hues = ['#ff66b8', '#ffe44d', '#5cf2d8', '#75a3ff', '#b56bff'];
  for (let i = 0; i < 5; i++) {
    const col = hues[(i + Math.floor(t * 5)) % hues.length];
    const span = pose === 'angel' ? 54 : 38;
    const fy = y - 22 + i * 9;
    linePx(ctx, x - 8, y - 2, x - span + i * 4, fy, OUTLINE.battle, 7);
    linePx(ctx, x - 8, y - 2, x - span + i * 4, fy, col, 4);
    linePx(ctx, x + 8, y - 2, x + span - i * 4, fy, OUTLINE.battle, 7);
    linePx(ctx, x + 8, y - 2, x + span - i * 4, fy, col, 4);
  }
  softHalo(ctx, x, y - 6, 42, 'rgba(200, 130, 255, 0.28)');

  // Tapered divine robe with Delta Rune emblem
  drawPoly(ctx, [
    [x - 14, y - 8],
    [x + 14, y - 8],
    [x + 19, y + 30],
    [x, y + 35],
    [x - 19, y + 30],
  ], CHAR.asriel.robe, OUTLINE.battle);
  drawPoly(ctx, [[x - 8, y - 8], [x + 8, y - 8], [x + 6, y + 24], [x - 6, y + 24]], '#150f24', OUTLINE.battle);
  rect(ctx, x - 5, y - 3, 10, 5, CHAR.asriel.gold);
  drawSparkle(ctx, x, y + 8, '#ffe44d', 2);

  // Sweeping noble horns
  drawPoly(ctx, [[x - 8, y - 24], [x - 16, y - 36], [x - 9, y - 32], [x - 4, y - 25]], '#e8dcc2', OUTLINE.battle);
  drawPoly(ctx, [[x + 8, y - 24], [x + 16, y - 36], [x + 9, y - 32], [x + 4, y - 25]], '#e8dcc2', OUTLINE.battle);
  outlinedEllipse(ctx, x - 11, y - 16, 3.8, 9, CHAR.asriel.furShade, OUTLINE.battle);
  outlinedEllipse(ctx, x + 11, y - 16, 3.8, 9, CHAR.asriel.furShade, OUTLINE.battle);
  outlinedEllipse(ctx, x, y - 19, 10.5, 9.5, CHAR.asriel.fur, OUTLINE.battle);
  rect(ctx, x - 7, y - 19, 3, 4, '#1a1126');
  rect(ctx, x + 4, y - 19, 3, 4, '#1a1126');
  rect(ctx, x - 7, y - 21, 3, 2, '#ff77e6');
  rect(ctx, x + 4, y - 21, 3, 2, '#59e8ff');
  rect(ctx, x - 4, y - 13, 8, 1, OUTLINE.battle);
}

function drawFloweyTutorial(ctx: Ctx, cx: number, cy: number, t: number, pose: string): void {
  const sway = Math.round(Math.sin(t * 3.5) * 1.5);
  const x = Math.round(cx + sway);
  const y = Math.round(cy);
  shadow(ctx, cx, cy + 31, 11, 3, 0.36);

  outlineRect(ctx, cx - 3, y + 8, 6, 22, CHAR.flowey.stem, OUTLINE.battle);
  rect(ctx, cx - 2, y + 9, 2, 19, CHAR.flowey.stemLight);
  outlinedEllipse(ctx, cx - 9, y + 26, 6, 3, CHAR.flowey.stemDark, OUTLINE.battle);
  outlinedEllipse(ctx, cx + 9, y + 26, 6, 3, CHAR.flowey.stemDark, OUTLINE.battle);

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.sin(t * 1.5) * 0.05;
    outlinedEllipse(ctx, x + Math.cos(a) * 15, y - 4 + Math.sin(a) * 14, 9, 9, CHAR.flowey.petal, OUTLINE.battle);
    px(ctx, x + Math.cos(a) * 15 - 2, y - 4 + Math.sin(a) * 14 - 3, CHAR.flowey.petalHi);
  }
  outlinedEllipse(ctx, x, y - 4, 12, 11, CHAR.flowey.face, OUTLINE.battle);

  if (pose === 'wicked') {
    rect(ctx, x - 7, y - 9, 4, 7, '#080308');
    rect(ctx, x + 3, y - 9, 4, 7, '#080308');
    px(ctx, x - 5, y - 6, '#ffe44d');
    px(ctx, x + 5, y - 6, '#ffe44d');
    outlineRect(ctx, x - 8, y + 1, 16, 5, '#080308', '#080308');
    for (let i = 0; i < 5; i++) px(ctx, x - 6 + i * 3, y + 2, '#fff5d4');
  } else if (pose === 'hesitant') {
    rect(ctx, x - 6, y - 7, 3, 4, OUTLINE.battle);
    rect(ctx, x + 3, y - 7, 3, 4, OUTLINE.battle);
    rect(ctx, x - 4, y + 2, 8, 2, OUTLINE.battle);
  } else {
    rect(ctx, x - 6, y - 9, 3, 6, OUTLINE.battle);
    rect(ctx, x + 3, y - 9, 3, 6, OUTLINE.battle);
    rect(ctx, x - 6, y + 1, 12, 2, OUTLINE.battle);
    px(ctx, x - 7, y, OUTLINE.battle);
    px(ctx, x + 6, y, OUTLINE.battle);
  }
}

function drawRegularEnemy(ctx: Ctx, id: string, cx: number, cy: number, t: number, hurt: boolean, spare: boolean): boolean {
  const x = Math.round(cx + (hurt ? Math.sin(t * 55) * 3 : 0));
  const bob = Math.round(Math.sin(t * 3.0) * 1.6);
  const y = Math.round(cy + bob);

  if (id === 'froggit' || id === 'final_froggit') {
    const isFinal = id === 'final_froggit';
    shadow(ctx, x, cy + 25, 18, 4, 0.36);
    outlinedEllipse(ctx, x - 14, y + 15, 7, 5, isFinal ? '#4a3d5c' : '#e0e3eb', OUTLINE.battle);
    outlinedEllipse(ctx, x + 14, y + 15, 7, 5, isFinal ? '#4a3d5c' : '#e0e3eb', OUTLINE.battle);
    outlinedEllipse(ctx, x, y + 4, 18, 15, isFinal ? '#f0eef7' : '#f7f8fc', OUTLINE.battle);
    rect(ctx, x - 10, y + 11, 20, 4, isFinal ? '#b89de0' : '#d8dce8');
    outlinedEllipse(ctx, x - 7, y - 6, 4.5, 4.5, '#ffffff', OUTLINE.battle);
    outlinedEllipse(ctx, x + 7, y - 6, 4.5, 4.5, '#ffffff', OUTLINE.battle);
    rect(ctx, x - 8, y - 7, 3, 3, isFinal ? '#ff9944' : OUTLINE.battle);
    rect(ctx, x + 5, y - 7, 3, 3, isFinal ? '#ff9944' : OUTLINE.battle);
    if (isFinal) {
      rect(ctx, x - 18, y + 2, 6, 12, '#3d2852');
      rect(ctx, x + 12, y + 2, 6, 12, '#3d2852');
    }
    rect(ctx, x - 8, y + 4, 16, 2, OUTLINE.battle);
    px(ctx, x - 9, y + 3, OUTLINE.battle);
    px(ctx, x + 8, y + 3, OUTLINE.battle);
    return true;
  }

  if (id === 'napstablook') {
    const fl = Math.round(Math.sin(t * 2.5) * 3);
    const ny = cy + fl;
    outlinedEllipse(ctx, x, ny - 6, 13, 14, '#f2f4fa', OUTLINE.battle);
    rect(ctx, x - 13, ny - 5, 26, 20, '#f2f4fa');
    rect(ctx, x - 14, ny - 5, 1, 20, OUTLINE.battle);
    rect(ctx, x + 13, ny - 5, 1, 20, OUTLINE.battle);
    outlinedEllipse(ctx, x - 9, ny + 15, 4.5, 4, '#f2f4fa', OUTLINE.battle);
    outlinedEllipse(ctx, x, ny + 15, 4.5, 4, '#f2f4fa', OUTLINE.battle);
    outlinedEllipse(ctx, x + 9, ny + 15, 4.5, 4, '#f2f4fa', OUTLINE.battle);
    rect(ctx, x - 7, ny - 9, 4, 4, OUTLINE.battle);
    rect(ctx, x + 3, ny - 9, 4, 4, OUTLINE.battle);
    rect(ctx, x - 7, ny - 4, 2, 7, '#75d4ff');
    rect(ctx, x + 5, ny - 4, 2, 7, '#75d4ff');
    rect(ctx, x - 4, ny + 2, 8, 2, OUTLINE.battle);
    if (spare) {
      outlineRect(ctx, x - 10, ny - 21, 20, 4, '#241e33', OUTLINE.battle);
      outlineRect(ctx, x - 6, ny - 33, 12, 13, '#332a47', OUTLINE.battle);
      rect(ctx, x - 5, ny - 24, 10, 2, '#f5d24e');
    }
    return true;
  }

  return false;
}

export function drawBattleEnemy(
  ctx: Ctx,
  id: string,
  cx: number,
  cy: number,
  t: number,
  hurtTimer: number,
  spareable: boolean,
  pose = 'normal',
): boolean {
  const hurt = hurtTimer > 0;
  if (hurt && Math.floor(hurtTimer * 20) % 2 === 0) ctx.globalAlpha = 0.55;

  let handled = true;
  switch (id) {
    case 'blue_boss':
      drawBlueBoss(ctx, cx, cy, t, hurt, spareable, pose);
      break;
    case 'zack_boss':
      drawZackBoss(ctx, cx, cy, t, hurt, spareable, pose);
      break;
    case 'undyne_boss':
      drawUndyneBoss(ctx, cx, cy, t, hurt, spareable, pose);
      break;
    case 'toriel_boss':
      drawTorielBoss(ctx, cx, cy, t, hurt, spareable);
      break;
    case 'mettaton_boss':
      drawMettatonBoss(ctx, cx, cy, t, hurt, false, pose);
      break;
    case 'mettaton_neo':
      drawMettatonBoss(ctx, cx, cy, t, hurt, true, pose);
      break;
    case 'asgore_boss':
      drawAsgoreBoss(ctx, cx, cy, t, hurt, pose);
      break;
    case 'omega_flowey_boss':
      drawOmegaFlowey(ctx, cx, cy, t, hurt);
      break;
    case 'asriel_boss':
      drawAsrielBoss(ctx, cx, cy, t, pose);
      break;
    case 'flowey_tutorial':
      drawFloweyTutorial(ctx, cx, cy, t, pose);
      break;
    default:
      handled = drawRegularEnemy(ctx, id, cx, cy, t, hurt, spareable);
      break;
  }

  ctx.globalAlpha = 1;
  return handled;
}
