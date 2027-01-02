/**
 * Shatteredtale V7.1.2 — Remastered Asriel Finale Pixel-Art Sprites.
 * Upgraded from flat un-outlined rectangles to crisp PixelBuf composite-outlined
 * sprites matching the main remastered cast palette and relative height hierarchy.
 */
import { CHAR, OUTLINE } from '../visuals/palette';
import { PixelBuf, linePx, px, rect } from '../visuals/pixel';
import type { ActorId, ActorState, Expression } from './types';

function drawSoulHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  size = 5,
): void {
  const s = size / 5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 4 * s);
  ctx.bezierCurveTo(cx - 6 * s, cy, cx - 6 * s, cy - 5 * s, cx, cy - 1.5 * s);
  ctx.bezierCurveTo(cx + 6 * s, cy - 5 * s, cx + 6 * s, cy, cx, cy + 4 * s);
  ctx.fill();
}

export { drawSoulHeart };

export function drawActor(
  ctx: CanvasRenderingContext2D,
  actor: ActorState,
  t: number,
): void {
  if (!actor.visible || actor.opacity <= 0.01) return;
  const x = Math.round(actor.x);
  const y = Math.round(actor.y - actor.captureLift * 14 + actor.bob);

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, actor.opacity));
  if (actor.scale !== 1) {
    ctx.translate(x, y);
    ctx.scale(actor.scale, actor.scale);
    ctx.translate(-x, -y);
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(x, actor.y + 12, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const expr = actor.expr;
  const flip = actor.facing === 'left';

  if (actor.id === 'frisk') {
    drawFrisk(ctx, x, y, expr, t, actor.facing === 'back');
  } else if (actor.id === 'toriel') {
    drawToriel(ctx, x, y, expr, t, flip);
  } else if (actor.id === 'asgore') {
    drawAsgore(ctx, x, y, expr, t, flip);
  } else if (actor.id === 'undyne') {
    drawUndyne(ctx, x, y, expr, t, flip);
  } else if (actor.id === 'zack') {
    drawZack(ctx, x, y, expr, t, flip);
  } else if (actor.id === 'blue') {
    drawBlue(ctx, x, y, expr, t, flip);
  } else if (actor.id === 'alphys') {
    drawAlphys(ctx, x, y, expr, t, flip);
  } else if (actor.id === 'flowey') {
    drawFloweySprite(ctx, x, y, expr, t, 1);
  } else if (actor.id === 'asriel') {
    drawAsrielChild(ctx, x, y, expr, t, actor.facing === 'back', 1);
  }

  // Individual magic shield halo when defending Frisk!
  if (actor.shielding) {
    const shieldColors: Record<ActorId, string> = {
      frisk: '#ff2233',
      toriel: '#ff9632',
      asgore: '#ff4252',
      undyne: '#42b8ff',
      zack: '#ffe04d',
      blue: '#38f0ff',
      alphys: '#b8ff6e',
      flowey: '#ffe04d',
      asriel: '#ffffff',
    };
    const sc = shieldColors[actor.id] || '#ffffff';
    ctx.strokeStyle = sc;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y - 4, 15 + Math.sin(t * 14) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFrisk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  back: boolean,
): void {
  const breathe = Math.round(Math.sin(t * 2.6) * 0.5);
  const b = new PixelBuf(24, 34);
  const ox = 12;
  const oy = 21;
  // Boots & legs
  b.rect(ox - 4, oy + 6, 3, 5, CHAR.frisk.pants);
  b.rect(ox + 1, oy + 6, 3, 5, CHAR.frisk.pants);
  b.rect(ox - 4, oy + 10, 3, 2, CHAR.frisk.boots);
  b.rect(ox + 1, oy + 10, 3, 2, CHAR.frisk.boots);
  // Blue & magenta striped sweater
  b.rect(ox - 6, oy - 3 + breathe, 12, 9, CHAR.frisk.shirt);
  b.rect(ox - 6, oy + breathe, 12, 2, CHAR.frisk.stripe);
  b.rect(ox - 6, oy + 3 + breathe, 12, 1, CHAR.frisk.stripe);
  b.rect(ox - 5, oy - 3 + breathe, 2, 8, CHAR.frisk.shirtShade);
  // Warm ochre head & auburn bob hair
  b.ellipse(ox, oy - 9 + breathe, 5.5, 5.2, CHAR.frisk.skin);
  b.rect(ox - 6, oy - 15 + breathe, 12, 5, CHAR.frisk.hair);
  b.rect(ox - 7, oy - 12 + breathe, 3, 7, CHAR.frisk.hair);
  b.rect(ox + 4, oy - 12 + breathe, 3, 7, CHAR.frisk.hair);
  b.rect(ox - 3, oy - 14 + breathe, 4, 2, CHAR.frisk.hairHi);
  if (back) b.rect(ox - 5, oy - 11 + breathe, 10, 6, CHAR.frisk.hair);
  b.outline(OUTLINE.plum);
  b.blit(ctx, x - ox, y - oy, 1);
  if (!back) {
    rect(ctx, x - 4, y - 9 + breathe, 3, 1, OUTLINE.plum);
    rect(ctx, x + 1, y - 9 + breathe, 3, 1, OUTLINE.plum);
    if (expr === 'shocked' || expr === 'worried') {
      rect(ctx, x - 1, y - 6 + breathe, 2, 1, OUTLINE.plum);
    }
  }
}

function drawToriel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: boolean,
): void {
  const bv = Math.round(Math.sin(t * 2.2) * 0.6);
  const b = new PixelBuf(30, 44);
  const ox = 15;
  const oy = 31;
  // Draped violet Delta Rune gown
  b.poly([[ox - 8, oy - 9 + bv], [ox + 8, oy - 9 + bv], [ox + 11, oy + 11], [ox - 11, oy + 11]], CHAR.toriel.robe);
  b.poly([[ox - 5, oy - 9 + bv], [ox + 5, oy - 9 + bv], [ox + 6, oy + 11], [ox - 6, oy + 11]], CHAR.toriel.robeWhite);
  b.rect(ox - 3, oy - 4 + bv, 6, 2, CHAR.toriel.gold);
  b.rect(ox - 2, oy - 1 + bv, 4, 2, CHAR.toriel.gold);
  // Ears, horns & gentle goat head
  b.ellipse(ox - 8, oy - 15 + bv, 2.5, 5.5, CHAR.toriel.furShade);
  b.ellipse(ox + 8, oy - 15 + bv, 2.5, 5.5, CHAR.toriel.furShade);
  b.rect(ox - 5, oy - 26 + bv, 2, 4, CHAR.toriel.horn);
  b.rect(ox + 3, oy - 26 + bv, 2, 4, CHAR.toriel.horn);
  b.ellipse(ox, oy - 17 + bv, 6.8, 6.5, CHAR.toriel.fur);
  b.outline(OUTLINE.dark);
  b.blit(ctx, x - ox, y - oy, 1, flip);
  const ec = expr === 'angry' || expr === 'fierce' ? '#a0182a' : CHAR.toriel.eye;
  const eh = expr === 'warm' || expr === 'happy' ? 1 : 2;
  rect(ctx, x - 4, y - 18 + bv, 2, eh, ec);
  rect(ctx, x + 2, y - 18 + bv, 2, eh, ec);
  if (expr === 'angry' || expr === 'fierce') {
    rect(ctx, x - 5, y - 20 + bv, 4, 1, CHAR.toriel.robe);
    rect(ctx, x + 1, y - 20 + bv, 4, 1, CHAR.toriel.robe);
  }
}

function drawAsgore(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: boolean,
): void {
  const bv = Math.round(Math.sin(t * 1.8) * 0.5);
  const b = new PixelBuf(36, 52);
  const ox = 18;
  const oy = 39;
  // Sweeping royal cape
  b.poly([[ox - 12, oy - 15 + bv], [ox + 12, oy - 15 + bv], [ox + 15, oy + 12], [ox - 15, oy + 12]], CHAR.asgore.cape);
  b.poly([[ox - 9, oy - 13 + bv], [ox + 9, oy - 13 + bv], [ox + 8, oy + 11], [ox - 8, oy + 11]], CHAR.asgore.armor);
  b.rect(ox - 12, oy - 15 + bv, 24, 5, CHAR.asgore.crown);
  // Golden mane, curved horns & crown
  b.ellipse(ox, oy - 21 + bv, 10.5, 8.5, CHAR.asgore.mane);
  b.poly([[ox - 7, oy - 26 + bv], [ox - 12, oy - 35 + bv], [ox - 6, oy - 31 + bv]], CHAR.asgore.horn);
  b.poly([[ox + 7, oy - 26 + bv], [ox + 12, oy - 35 + bv], [ox + 6, oy - 31 + bv]], CHAR.asgore.horn);
  b.rect(ox - 6, oy - 32 + bv, 12, 4, CHAR.asgore.crown);
  b.rect(ox - 6, oy - 34 + bv, 2, 2, CHAR.asgore.crown);
  b.rect(ox - 1, oy - 35 + bv, 2, 3, CHAR.asgore.crown);
  b.rect(ox + 4, oy - 34 + bv, 2, 2, CHAR.asgore.crown);
  // Face & golden beard
  b.ellipse(ox, oy - 21 + bv, 6.8, 5.5, CHAR.asgore.fur);
  b.rect(ox - 5, oy - 17 + bv, 10, 4, CHAR.asgore.mane);
  b.outline(OUTLINE.dark);
  b.blit(ctx, x - ox, y - oy, 1, flip);
  const eh = expr === 'shocked' ? 3 : expr === 'sad' ? 1 : 2;
  rect(ctx, x - 4, y - 22 + bv, 2, eh, '#1b1414');
  rect(ctx, x + 2, y - 22 + bv, 2, eh, '#1b1414');
}

function drawUndyne(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: boolean,
): void {
  const bv = Math.round(Math.sin(t * 3.1) * 0.7);
  const b = new PixelBuf(32, 42);
  const ox = 16;
  const oy = 29;
  const pw = Math.round(Math.sin(t * 5) * 1.5);
  // Fiery ponytail
  b.poly([[ox - 4, oy - 21 + bv], [ox - 13, oy - 24 + bv], [ox - 14, oy - 13 + bv + pw], [ox - 7, oy - 14 + bv]], CHAR.undyne.hair);
  // Armor torso & greaves
  b.rect(ox - 5, oy + 2, 4, 9, '#222638');
  b.rect(ox + 1, oy + 2, 4, 9, '#222638');
  b.poly([[ox - 7, oy - 9 + bv], [ox + 7, oy - 9 + bv], [ox + 5, oy + 3 + bv], [ox - 5, oy + 3 + bv]], CHAR.undyne.armor);
  b.rect(ox - 5, oy - 9 + bv, 10, 3, CHAR.undyne.armorHi);
  // Head & ear fins
  b.poly([[ox - 5, oy - 18 + bv], [ox - 10, oy - 16 + bv], [ox - 5, oy - 13 + bv]], CHAR.undyne.scaleShade);
  b.poly([[ox + 5, oy - 18 + bv], [ox + 10, oy - 16 + bv], [ox + 5, oy - 13 + bv]], CHAR.undyne.scaleShade);
  b.ellipse(ox, oy - 16 + bv, 6, 5.8, CHAR.undyne.scale);
  b.rect(ox - 6, oy - 22 + bv, 12, 4, CHAR.undyne.hair);
  b.outline(OUTLINE.dark);
  b.blit(ctx, x - ox, y - oy, 1, flip);
  // Eyepatch & fiery eye
  const dir = flip ? -1 : 1;
  rect(ctx, x - 5 * dir - (flip ? 5 : 0), y - 18 + bv, 5, 4, CHAR.undyne.patch);
  rect(ctx, x - 6, y - 19 + bv, 12, 1, CHAR.undyne.patch);
  rect(ctx, x + (flip ? -4 : 1), y - 17 + bv, 3, 3, CHAR.undyne.eye);
  if (expr === 'blush' || expr === 'warm') {
    rect(ctx, x - 5, y - 13 + bv, 3, 2, CHAR.undyne.blush);
    rect(ctx, x + 2, y - 13 + bv, 3, 2, CHAR.undyne.blush);
  }
  rect(ctx, x - 3, y - 12 + bv, 6, expr === 'shocked' ? 3 : 2, '#ffffff');
}

function drawZack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: boolean,
): void {
  const bv = Math.round(Math.sin(t * 3.8) * 0.8);
  const b = new PixelBuf(30, 42);
  const ox = 15;
  const oy = 29;
  // Flowing scarf tail
  b.poly([[ox + 5, oy - 10 + bv], [ox + 13, oy - 7 + bv], [ox + 11, oy + 2 + bv], [ox + 6, oy - 2 + bv]], CHAR.zack.scarf);
  // Boots & greaves
  b.rect(ox - 5, oy + 3, 4, 8, CHAR.zack.scarf);
  b.rect(ox + 1, oy + 3, 4, 8, CHAR.zack.scarf);
  // White Royal Guard armor + gold trim
  b.poly([[ox - 7, oy - 8 + bv], [ox + 7, oy - 8 + bv], [ox + 5, oy + 3 + bv], [ox - 5, oy + 3 + bv]], CHAR.zack.armor);
  b.rect(ox - 7, oy - 8 + bv, 14, 3, CHAR.zack.gold);
  // Red scarf collar
  b.rect(ox - 8, oy - 11 + bv, 16, 4, CHAR.zack.scarf);
  b.rect(ox - 6, oy - 10 + bv, 12, 1, CHAR.zack.scarfHi);
  // Head & spiky brown hair
  b.ellipse(ox, oy - 17 + bv, 5.8, 5.5, CHAR.zack.skin);
  b.poly([[ox - 6, oy - 19 + bv], [ox - 7, oy - 24 + bv], [ox, oy - 27 + bv], [ox + 6, oy - 24 + bv], [ox + 6, oy - 19 + bv]], CHAR.zack.hair);
  b.outline(OUTLINE.dark);
  b.blit(ctx, x - ox, y - oy, 1, flip);
  rect(ctx, x - 4, y - 17 + bv, 2, expr === 'shocked' ? 3 : 2, '#2d2438');
  rect(ctx, x + 2, y - 17 + bv, 2, expr === 'shocked' ? 3 : 2, '#2d2438');
  rect(ctx, x - 4, y - 13 + bv, 8, 2, '#d93829');
}

function drawBlue(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: boolean,
): void {
  const bv = Math.round(Math.sin(t * 2.0) * 0.5);
  const b = new PixelBuf(30, 40);
  const ox = 15;
  const oy = 27;
  // Legs & white sneakers
  b.rect(ox - 5, oy + 5, 4, 5, CHAR.blue.pants);
  b.rect(ox + 1, oy + 5, 4, 5, CHAR.blue.pants);
  b.rect(ox - 6, oy + 9, 5, 3, CHAR.blue.boot);
  b.rect(ox + 1, oy + 9, 5, 3, CHAR.blue.boot);
  // Signature royal blue hoodie + open white shirt
  b.poly([[ox - 8, oy - 8 + bv], [ox + 8, oy - 8 + bv], [ox + 7, oy + 6 + bv], [ox - 7, oy + 6 + bv]], CHAR.blue.jacket);
  b.rect(ox - 4, oy - 8 + bv, 8, 13, CHAR.blue.shirt);
  b.rect(ox - 7, oy - 10 + bv, 14, 3, CHAR.blue.scarfDark);
  // Wolf ears
  b.poly([[ox - 6, oy - 18 + bv], [ox - 6, oy - 25 + bv], [ox - 2, oy - 20 + bv]], CHAR.blue.hair);
  b.poly([[ox + 6, oy - 18 + bv], [ox + 6, oy - 25 + bv], [ox + 2, oy - 20 + bv]], CHAR.blue.hair);
  b.set(ox - 4, oy - 22 + bv, CHAR.blue.earInner);
  b.set(ox + 4, oy - 22 + bv, CHAR.blue.earInner);
  // Head & swept hair
  b.ellipse(ox, oy - 16 + bv, 6.2, 5.5, CHAR.blue.skin);
  b.rect(ox - 6, oy - 21 + bv, 12, 4, CHAR.blue.hair);
  b.rect(ox - 7, oy - 19 + bv, 2, 6, CHAR.blue.hair);
  b.rect(ox + 5, oy - 19 + bv, 2, 6, CHAR.blue.hair);
  b.outline(OUTLINE.dark);
  b.blit(ctx, x - ox, y - oy, 1, flip);
  rect(ctx, x - 5, y - 16 + bv, 3, expr === 'smirk' ? 2 : 3, '#1b1d2e');
  rect(ctx, x + 2, y - 16 + bv, 3, 3, expr === 'angry' || expr === 'fierce' || expr === 'determined' ? '#38f0ff' : '#1b1d2e');
  rect(ctx, x - 3, y - 12 + bv, 6, 1, '#1b1d2e');
  if (expr === 'blush' || expr === 'warm') {
    rect(ctx, x - 6, y - 13 + bv, 2, 1, CHAR.blue.blush);
    rect(ctx, x + 4, y - 13 + bv, 2, 1, CHAR.blue.blush);
  }
}

function drawAlphys(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: boolean,
): void {
  const bv = Math.round(Math.sin(t * 2.5) * 0.5);
  const b = new PixelBuf(26, 34);
  const ox = 13;
  const oy = 21;
  // Short lab coat & tail
  b.poly([[ox + 5, oy + 4], [ox + 11, oy + 6], [ox + 9, oy + 10], [ox + 4, oy + 9]], CHAR.alphys.scaleShade);
  b.poly([[ox - 6, oy - 3 + bv], [ox + 6, oy - 3 + bv], [ox + 7, oy + 10], [ox - 7, oy + 10]], CHAR.alphys.coat);
  b.rect(ox - 2, oy - 3 + bv, 4, 12, '#3a66bd');
  // Head & dino spikes
  b.poly([[ox - 5, oy - 14 + bv], [ox - 3, oy - 19 + bv], [ox - 1, oy - 15 + bv]], CHAR.alphys.scale);
  b.poly([[ox + 1, oy - 15 + bv], [ox + 3, oy - 19 + bv], [ox + 5, oy - 14 + bv]], CHAR.alphys.scale);
  b.ellipse(ox, oy - 10 + bv, 6.2, 5.2, CHAR.alphys.scale);
  b.outline(OUTLINE.dark);
  b.blit(ctx, x - ox, y - oy, 1, flip);
  // Round glasses
  rect(ctx, x - 6, y - 12 + bv, 5, 4, CHAR.alphys.glasses);
  rect(ctx, x + 1, y - 12 + bv, 5, 4, CHAR.alphys.glasses);
  rect(ctx, x - 5, y - 11 + bv, 3, 2, expr === 'happy' || expr === 'warm' ? '#ffffff' : CHAR.alphys.lens);
  rect(ctx, x + 2, y - 11 + bv, 3, 2, expr === 'happy' || expr === 'warm' ? '#ffffff' : CHAR.alphys.lens);
}

export function drawFloweySprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  scale = 1,
): void {
  const b = new PixelBuf(30, 32);
  const ox = 15;
  const oy = 18;
  // Stem & leaves
  b.rect(ox - 2, oy, 4, 11, CHAR.flowey.stem);
  b.ellipse(ox - 5, oy + 9, 3.5, 1.8, CHAR.flowey.stemDark);
  b.ellipse(ox + 5, oy + 9, 3.5, 1.8, CHAR.flowey.stemDark);
  // 6 golden petals
  const sway = Math.sin(t * (expr === 'laugh' || expr === 'wicked' ? 14 : 3)) * 0.08;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + sway;
    const px_ = ox + Math.cos(a) * 8.5;
    const py_ = oy - 6 + Math.sin(a) * 7.5;
    b.ellipse(px_, py_, 4.8, 4.4, CHAR.flowey.petal);
    b.set(Math.round(px_ - 1), Math.round(py_ - 1), CHAR.flowey.petalHi);
  }
  b.ellipse(ox, oy - 6, 6.8, 6.2, CHAR.flowey.face);
  b.outline(OUTLINE.dark);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  b.blit(ctx, -ox, -oy, 1);
  if (expr === 'wicked' || expr === 'laugh') {
    rect(ctx, -4, -9, 2, 4, '#120d16');
    rect(ctx, 2, -9, 2, 4, '#120d16');
    rect(ctx, -5, -3, 10, expr === 'laugh' ? 5 : 2, expr === 'laugh' ? '#ff2244' : '#120d16');
    rect(ctx, -4, -3, 2, 2, '#ffffff');
    rect(ctx, 2, -3, 2, 2, '#ffffff');
  } else if (expr === 'worried' || expr === 'shocked') {
    rect(ctx, -4, -9, 3, 3, '#120d16');
    rect(ctx, 1, -9, 3, 3, '#120d16');
    rect(ctx, -2, -3, 4, 2, '#120d16');
  } else if (expr === 'angry') {
    rect(ctx, -4, -8, 3, 2, '#120d16');
    rect(ctx, 1, -8, 3, 2, '#120d16');
    rect(ctx, -3, -3, 6, 1, '#120d16');
  } else {
    rect(ctx, -3, -9, 2, 3, '#120d16');
    rect(ctx, 1, -9, 2, 3, '#120d16');
    rect(ctx, -3, -4, 6, 1, '#120d16');
  }
  ctx.restore();
}

export function drawAsrielChild(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  fromBack = false,
  scale = 1,
  armRaise = 0,
): void {
  const bv = Math.round(Math.sin(t * 2.2) * 0.6);
  const b = new PixelBuf(32, 42);
  const ox = 16;
  const oy = 27;
  // Legs
  b.rect(ox - 5, oy + 6, 4, 6, '#2d2438');
  b.rect(ox + 1, oy + 6, 4, 6, '#2d2438');
  // Green & yellow striped sweater
  b.rect(ox - 7, oy - 5 + bv, 14, 11, CHAR.asriel.sweater);
  b.rect(ox - 7, oy - 1 + bv, 14, 3, CHAR.asriel.sweaterStripe);
  // Arms lifting for inspect/hug!
  const armY = Math.round(oy - 5 + bv - armRaise * 7);
  b.rect(ox - 10, armY, 3, 8, CHAR.asriel.sweater);
  b.rect(ox + 7, armY, 3, 8, CHAR.asriel.sweater);
  b.rect(ox - 10, armY + (armRaise > 0.4 ? -2 : 7), 3, 3, CHAR.asriel.fur);
  b.rect(ox + 7, armY + (armRaise > 0.4 ? -2 : 7), 3, 3, CHAR.asriel.fur);
  // Floppy ears & tiny horns
  const earSway = Math.round(Math.sin(t * 2.5) * 0.8);
  b.ellipse(ox - 9, oy - 11 + bv + earSway, 2.8, 6, CHAR.asriel.furShade);
  b.ellipse(ox + 9, oy - 11 + bv - earSway, 2.8, 6, CHAR.asriel.furShade);
  b.rect(ox - 5, oy - 22 + bv, 2, 3, '#e8dfd5');
  b.rect(ox + 3, oy - 22 + bv, 2, 3, '#e8dfd5');
  // Head
  b.ellipse(ox, oy - 12 + bv, 7, 6.8, CHAR.asriel.fur);
  b.outline(OUTLINE.dark);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  b.blit(ctx, -ox, -oy, 1);
  if (!fromBack) {
    if (expr === 'crying') {
      rect(ctx, -4, -13 + bv, 3, 2, '#1b1422');
      rect(ctx, 1, -13 + bv, 3, 2, '#1b1422');
      const ty = Math.round((t * 22) % 8);
      rect(ctx, -4, -11 + bv + ty, 2, 3, '#75e6ff');
      rect(ctx, 2, -11 + bv + ((ty + 4) % 8), 2, 3, '#75e6ff');
      rect(ctx, -2, -8 + bv, 4, 2, '#1b1422');
    } else if (expr === 'warm' || expr === 'happy' || expr === 'saved') {
      rect(ctx, -4, -13 + bv, 3, 1, '#1b1422');
      rect(ctx, 1, -13 + bv, 3, 1, '#1b1422');
      rect(ctx, -3, -9 + bv, 6, 1, '#1b1422');
    } else if (expr === 'shocked') {
      rect(ctx, -4, -14 + bv, 3, 4, '#1b1422');
      rect(ctx, 1, -14 + bv, 3, 4, '#1b1422');
      rect(ctx, -1, -8 + bv, 2, 2, '#1b1422');
    } else {
      rect(ctx, -4, -14 + bv, 2, 3, '#1b1422');
      rect(ctx, 2, -14 + bv, 2, 3, '#1b1422');
      rect(ctx, -2, -8 + bv, 4, 1, '#1b1422');
    }
  }
  ctx.restore();
}

export function drawAsrielBoss(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phase: 1 | 2,
  expr: Expression,
  t: number,
  isCrying = false,
): void {
  const rainbow = ['#ff55aa', '#ffe04d', '#58f2ff', '#a8ff78', '#b878ff'];
  const rc = rainbow[Math.floor(t * 6) % rainbow.length];
  const hover = Math.sin(t * (phase === 2 ? 2.4 : 3.2)) * (phase === 2 ? 4 : 2.5);
  ctx.save();
  ctx.translate(cx, cy + hover);

  if (phase === 2) {
    for (const side of [-1, 1]) {
      for (let f = 0; f < 5; f += 1) {
        const wingAngle = side * (0.28 + f * 0.22) + Math.sin(t * 2.5 + f) * 0.08;
        ctx.save();
        ctx.rotate(wingAngle);
        ctx.fillStyle = rainbow[(f + Math.floor(t * 4)) % rainbow.length];
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(side * (62 + f * 12), -34 - f * 4);
        ctx.lineTo(side * (50 + f * 9), 10 + f * 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = rc;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -12, 34, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const grad = ctx.createRadialGradient(0, -6, 6, 0, -6, 48);
    grad.addColorStop(0, 'rgba(255,255,255,0.28)');
    grad.addColorStop(1, 'rgba(130,60,220,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -6, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  const b = new PixelBuf(56, 80);
  const ox = 28;
  const oy = 46;
  // Tapered royal robe
  b.poly([[ox - 14, oy - 11], [ox + 14, oy - 11], [ox + 22, oy + 26], [ox - 22, oy + 26]], phase === 2 ? '#120820' : '#1b102c');
  // Delta Rune mantle & collar
  b.rect(ox - 16, oy - 12, 32, 7, phase === 2 ? rc : '#d8c3ff');
  b.rect(ox - 3, oy - 4, 6, 19, '#ffffff');
  b.rect(ox - 20, oy - 14, 7, 6, '#f8f2ff');
  b.rect(ox + 13, oy - 14, 7, 6, '#f8f2ff');
  // Sweeping curved horns & floppy ears
  b.poly([[ox - 9, oy - 30], [ox - 19, oy - 43], [ox - 10, oy - 38], [ox - 4, oy - 31]], '#ebe4f8');
  b.poly([[ox + 9, oy - 30], [ox + 19, oy - 43], [ox + 10, oy - 38], [ox + 4, oy - 31]], '#ebe4f8');
  b.ellipse(ox - 13, oy - 20, 4, 8.5, CHAR.asriel.furShade);
  b.ellipse(ox + 13, oy - 20, 4, 8.5, CHAR.asriel.furShade);
  b.ellipse(ox, oy - 22, 10.5, 10, '#ffffff');
  b.outline(OUTLINE.battle);
  b.blit(ctx, -ox, -oy, 1);

  // Cheek markings & expressive eyes
  rect(ctx, -7, -20, 2, 7, '#0c0814');
  rect(ctx, 5, -20, 2, 7, '#0c0814');
  if (isCrying || expr === 'crying') {
    rect(ctx, -6, -25, 4, 2, '#0c0814');
    rect(ctx, 2, -25, 4, 2, '#0c0814');
    const ty = Math.round((t * 28) % 14);
    rect(ctx, -5, -23 + ty, 2, 4, '#70ecff');
    rect(ctx, 3, -23 + ((ty + 7) % 14), 2, 4, '#70ecff');
    rect(ctx, -3, -16, 6, 2, '#0c0814');
  } else if (expr === 'smug' || expr === 'proud') {
    rect(ctx, -6, -26, 4, 3, '#0c0814');
    rect(ctx, 2, -26, 4, 3, '#0c0814');
    rect(ctx, -4, -17, 8, 2, '#ffffff');
  } else if (expr === 'angry' || expr === 'fierce') {
    rect(ctx, -6, -26, 4, 4, phase === 2 ? rc : '#ff4d79');
    rect(ctx, 2, -26, 4, 4, phase === 2 ? rc : '#ff4d79');
    rect(ctx, -4, -17, 8, 3, '#0c0814');
  } else if (expr === 'shocked') {
    rect(ctx, -6, -27, 4, 5, '#0c0814');
    rect(ctx, 2, -27, 4, 5, '#0c0814');
    rect(ctx, -2, -16, 4, 3, '#0c0814');
  } else {
    rect(ctx, -6, -25, 4, 3, '#0c0814');
    rect(ctx, 2, -25, 4, 3, '#0c0814');
    rect(ctx, -3, -16, 6, 1, '#0c0814');
  }
  ctx.restore();
}

export function drawSparedMonster(
  ctx: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  t: number,
): void {
  const hop = Math.round(Math.abs(Math.sin(t * 4.5 + x * 0.1)) * 2.5);
  const b = new PixelBuf(20, 26);
  const ox = 10;
  const oy = 18;
  if (kind === 'monster_kid') {
    b.ellipse(ox, oy - 7, 4.8, 4.2, '#f5d44e');
    b.rect(ox - 5, oy - 3, 10, 6, '#e6b83e');
    b.rect(ox - 5, oy - 1, 10, 2, '#9e6b2b');
    b.rect(ox - 4, oy + 3, 3, 3, '#c99b24');
    b.rect(ox + 1, oy + 3, 3, 3, '#c99b24');
  } else if (kind === 'muffet') {
    b.ellipse(ox - 5, oy - 10, 2.5, 2.5, '#2a163b');
    b.ellipse(ox + 5, oy - 10, 2.5, 2.5, '#2a163b');
    b.ellipse(ox, oy - 8, 4.5, 4, '#c79cf2');
    b.poly([[ox - 5, oy - 4], [ox + 5, oy - 4], [ox + 6, oy + 4], [ox - 6, oy + 4]], '#8a2d5e');
  } else if (kind === 'mettaton') {
    b.rect(ox - 5, oy - 10, 10, 12, '#ff66b2');
    b.rect(ox - 4, oy - 7, 8, 4, '#252236');
    b.rect(ox - 3, oy + 2, 2, 4, '#3a3d4d');
    b.rect(ox + 1, oy + 2, 2, 4, '#3a3d4d');
  } else if (kind === 'mylady') {
    b.poly([[ox - 4, oy - 4], [ox + 4, oy - 4], [ox + 5, oy + 5], [ox - 5, oy + 5]], CHAR.mylady.dress);
    b.ellipse(ox, oy - 9, 4, 3.8, CHAR.mylady.skin);
    b.rect(ox - 4, oy - 12, 8, 3, CHAR.mylady.hair);
  } else if (kind === 'black_cat') {
    b.poly([[ox - 4, oy - 6], [ox - 3, oy - 10], [ox - 1, oy - 7]], '#1a1829');
    b.poly([[ox + 4, oy - 6], [ox + 3, oy - 10], [ox + 1, oy - 7]], '#1a1829');
    b.ellipse(ox, oy - 2, 4.5, 4, '#1a1829');
  } else {
    b.ellipse(ox, oy - 3, 5.5, 4.5, '#e8ecf5');
    b.ellipse(ox - 3, oy - 7, 2, 2, '#ffffff');
    b.ellipse(ox + 3, oy - 7, 2, 2, '#ffffff');
  }
  b.outline(OUTLINE.dark);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - hop));
  b.blit(ctx, -ox, -oy, 1);
  if (kind === 'mylady') {
    linePx(ctx, -4, -15, 4, -15, CHAR.mylady.halo);
  } else if (kind === 'black_cat') {
    px(ctx, -2, -3, '#ffd94a');
    px(ctx, 1, -3, '#ffd94a');
  } else if (kind === 'mettaton') {
    rect(ctx, -3, -6, 6, 2, '#38f0ff');
  } else if (kind === 'froggit' || kind === 'snowdrake' || kind === 'monster_kid') {
    px(ctx, -2, -7, OUTLINE.dark);
    px(ctx, 2, -7, OUTLINE.dark);
  }
  ctx.restore();
}
