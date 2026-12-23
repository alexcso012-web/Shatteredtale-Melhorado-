/**
 * Shatteredtale V5.5 — Expressive Pixel-Art Sprite & VFX Renderers.
 *
 * Crisp, readable 320x240 pixel-art sprites for every actor in the finale:
 *   - Frisk, Toriel, Asgore, Undyne, Zack, Blue Natsuki, Alphys
 *   - Flowey (with animated petals, menacing grin, maniacal laugh)
 *   - Asriel Child (front, back, crying, hugging)
 *   - Asriel God of Hyperdeath (Phase 1) & Angel of Death (Phase 2 giant prism wings!)
 *   - Spared Monsters (Monster Kid, Muffet, Mettaton, Froggit, My Lady & Black Cat)
 */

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
  const flip = actor.facing === 'left' ? -1 : 1;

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
  const breathe = Math.sin(t * 2.6) * 0.6;
  // Legs
  ctx.fillStyle = '#2d4678';
  ctx.fillRect(x - 4, y + 6, 3, 5);
  ctx.fillRect(x + 1, y + 6, 3, 5);
  // Striped sweater
  ctx.fillStyle = '#4074d6';
  ctx.fillRect(x - 6, y - 4 + breathe, 12, 10);
  ctx.fillStyle = '#c94c8a';
  ctx.fillRect(x - 6, y - 1 + breathe, 12, 2);
  ctx.fillRect(x - 6, y + 2 + breathe, 12, 2);
  // Head
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(x - 6, y - 15 + breathe, 12, 11);
  // Hair
  ctx.fillStyle = '#4a2b18';
  ctx.fillRect(x - 7, y - 17 + breathe, 14, 6);
  ctx.fillRect(x - 7, y - 13 + breathe, 2, 7);
  ctx.fillRect(x + 5, y - 13 + breathe, 2, 7);
  if (!back) {
    ctx.fillStyle = '#24140d';
    ctx.fillRect(x - 4, y - 10 + breathe, 3, 1);
    ctx.fillRect(x + 1, y - 10 + breathe, 3, 1);
    if (expr === 'shocked' || expr === 'worried') {
      ctx.fillRect(x - 1, y - 7 + breathe, 2, 1);
    }
  }
}

function drawToriel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: number,
): void {
  const b = Math.sin(t * 2.2) * 0.7;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Robe
  ctx.fillStyle = '#5c2d91';
  ctx.fillRect(-10, -10 + b, 20, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-6, -10 + b, 12, 22);
  // Delta Rune emblem
  ctx.fillStyle = '#5c2d91';
  ctx.fillRect(-3, -4 + b, 6, 2);
  ctx.fillRect(-2, -1 + b, 4, 2);
  // Head + ears
  ctx.fillStyle = '#fff5f0';
  ctx.fillRect(-7, -23 + b, 14, 13);
  ctx.fillRect(-10, -21 + b, 4, 9);
  ctx.fillRect(6, -21 + b, 4, 9);
  // Small horns
  ctx.fillStyle = '#e8dfd5';
  ctx.fillRect(-5, -26 + b, 2, 4);
  ctx.fillRect(3, -26 + b, 2, 4);
  // Eyes
  ctx.fillStyle = expr === 'angry' || expr === 'fierce' ? '#a0182a' : '#4a1b2d';
  const eh = expr === 'warm' || expr === 'happy' ? 1 : 2;
  ctx.fillRect(-4, -18 + b, 2, eh);
  ctx.fillRect(2, -18 + b, 2, eh);
  if (expr === 'angry' || expr === 'fierce') {
    ctx.fillStyle = '#5c2d91';
    ctx.fillRect(-5, -20 + b, 4, 1);
    ctx.fillRect(1, -20 + b, 4, 1);
  }
  ctx.restore();
}

function drawAsgore(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: number,
): void {
  const b = Math.sin(t * 1.8) * 0.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Crimson royal cape
  ctx.fillStyle = '#6c162b';
  ctx.fillRect(-14, -16 + b, 28, 28);
  // Armor
  ctx.fillStyle = '#3b3c4a';
  ctx.fillRect(-10, -14 + b, 20, 24);
  ctx.fillStyle = '#d9b54a';
  ctx.fillRect(-11, -15 + b, 22, 4);
  // Mane & head
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-11, -28 + b, 22, 16);
  ctx.fillStyle = '#fff3e8';
  ctx.fillRect(-7, -26 + b, 14, 12);
  // Crown
  ctx.fillStyle = '#ffe04d';
  ctx.fillRect(-6, -32 + b, 12, 4);
  ctx.fillRect(-6, -34 + b, 2, 2);
  ctx.fillRect(-1, -35 + b, 2, 3);
  ctx.fillRect(4, -34 + b, 2, 2);
  // Horns
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(-10, -33 + b, 3, 7);
  ctx.fillRect(7, -33 + b, 3, 7);
  // Eyes
  ctx.fillStyle = '#1b1414';
  const eh = expr === 'shocked' ? 3 : expr === 'sad' ? 1 : 2;
  ctx.fillRect(-4, -22 + b, 2, eh);
  ctx.fillRect(2, -22 + b, 2, eh);
  ctx.restore();
}

function drawUndyne(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: number,
): void {
  const b = Math.sin(t * 3.1) * 0.8;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Ponytail
  ctx.fillStyle = '#d93829';
  ctx.fillRect(-11, -25 + b, 7, 10 + Math.sin(t * 5) * 1.5);
  // Body tank/armor
  ctx.fillStyle = '#1e2436';
  ctx.fillRect(-7, -10 + b, 14, 20);
  ctx.fillStyle = '#38b6ff';
  ctx.fillRect(-5, -10 + b, 10, 8);
  // Head
  ctx.fillStyle = '#3aa0e8';
  ctx.fillRect(-6, -22 + b, 12, 12);
  // Eyepatch
  ctx.fillStyle = '#12121a';
  ctx.fillRect(-5, -19 + b, 5, 4);
  ctx.fillRect(-6, -20 + b, 12, 1);
  // Fierce yellow eye
  ctx.fillStyle = '#ffe94d';
  ctx.fillRect(1, -18 + b, 3, 3);
  // Grin / blush
  if (expr === 'blush' || expr === 'warm') {
    ctx.fillStyle = '#ff6688';
    ctx.fillRect(-5, -14 + b, 3, 2);
    ctx.fillRect(2, -14 + b, 3, 2);
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-3, -13 + b, 6, expr === 'shocked' ? 3 : 2);
  ctx.restore();
}

function drawZack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: number,
): void {
  const b = Math.sin(t * 3.8) * 1.0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Energetic crimson scarf
  ctx.fillStyle = '#ff5733';
  ctx.fillRect(-8, -11 + b, 16, 4);
  ctx.fillRect(6, -9 + b, 4, 9);
  // Battle armor vest
  ctx.fillStyle = '#f2f2f8';
  ctx.fillRect(-7, -8 + b, 14, 17);
  ctx.fillStyle = '#ffba33';
  ctx.fillRect(-7, -8 + b, 14, 3);
  // Head
  ctx.fillStyle = '#fff5f0';
  ctx.fillRect(-6, -21 + b, 12, 12);
  ctx.fillStyle = '#2d2438';
  ctx.fillRect(-4, -17 + b, 2, expr === 'shocked' ? 3 : 2);
  ctx.fillRect(2, -17 + b, 2, expr === 'shocked' ? 3 : 2);
  // Proud grin
  ctx.fillStyle = '#d93829';
  ctx.fillRect(-4, -12 + b, 8, 2);
  ctx.restore();
}

function drawBlue(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: number,
): void {
  const b = Math.sin(t * 2.0) * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Signature royal blue hoodie (Blue Natsuki)
  ctx.fillStyle = '#2659d4';
  ctx.fillRect(-8, -10 + b, 16, 18);
  ctx.fillStyle = '#d9ecff';
  ctx.fillRect(-5, -9 + b, 10, 14);
  ctx.fillStyle = '#182440';
  ctx.fillRect(-6, 8, 5, 4);
  ctx.fillRect(1, 8, 5, 4);
  // Head
  ctx.fillStyle = '#eef4ff';
  ctx.fillRect(-7, -22 + b, 14, 12);
  // Cyan glowing eye quirk
  ctx.fillStyle = '#1b1d2e';
  ctx.fillRect(-5, -18 + b, 3, expr === 'smirk' ? 2 : 3);
  ctx.fillRect(2, -18 + b, 3, 3);
  if (expr === 'angry' || expr === 'fierce' || expr === 'determined') {
    ctx.fillStyle = '#38f0ff';
    ctx.fillRect(2, -18 + b, 3, 3);
  }
  // Small smirk/smile
  ctx.fillStyle = '#1b1d2e';
  ctx.fillRect(-3, -13 + b, 6, 1);
  if (expr === 'blush' || expr === 'warm') {
    ctx.fillStyle = '#75d8ff';
    ctx.fillRect(-6, -14 + b, 2, 1);
    ctx.fillRect(4, -14 + b, 2, 1);
  }
  ctx.restore();
}

function drawAlphys(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  flip: number,
): void {
  const b = Math.sin(t * 2.5) * 0.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Lab coat
  ctx.fillStyle = '#f2f2f5';
  ctx.fillRect(-7, -7 + b, 14, 17);
  // Yellow head
  ctx.fillStyle = '#f5d442';
  ctx.fillRect(-7, -18 + b, 14, 11);
  ctx.fillRect(-9, -20 + b, 4, 4);
  ctx.fillRect(5, -20 + b, 4, 4);
  // Glasses
  ctx.fillStyle = '#242430';
  ctx.fillRect(-6, -15 + b, 5, 4);
  ctx.fillRect(1, -15 + b, 5, 4);
  ctx.fillStyle = expr === 'happy' || expr === 'warm' ? '#ffffff' : '#d8f0ff';
  ctx.fillRect(-5, -14 + b, 3, 2);
  ctx.fillRect(2, -14 + b, 3, 2);
  ctx.restore();
}

export function drawFloweySprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expr: Expression,
  t: number,
  scale = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Stem
  ctx.fillStyle = '#2e8b3d';
  ctx.fillRect(-2, -2, 4, 13);
  ctx.fillRect(-6, 7, 5, 3);
  ctx.fillRect(2, 7, 5, 3);
  // 6 golden petals
  const sway = Math.sin(t * (expr === 'laugh' || expr === 'wicked' ? 14 : 3)) * 1.4;
  ctx.fillStyle = '#ffd93b';
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + sway * 0.05;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 9, -9 + Math.sin(a) * 8, 5.5, 4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  // White face
  ctx.fillStyle = '#fffdf0';
  ctx.beginPath();
  ctx.arc(0, -9, 7, 0, Math.PI * 2);
  ctx.fill();
  // Face expressions
  ctx.fillStyle = '#120d16';
  if (expr === 'wicked' || expr === 'laugh') {
    ctx.fillRect(-4, -12, 2, 4);
    ctx.fillRect(2, -12, 2, 4);
    ctx.fillStyle = expr === 'laugh' ? '#ff2244' : '#120d16';
    ctx.fillRect(-5, -6, 10, expr === 'laugh' ? 5 : 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -6, 2, 2);
    ctx.fillRect(2, -6, 2, 2);
  } else if (expr === 'worried' || expr === 'shocked') {
    ctx.fillRect(-4, -12, 3, 3);
    ctx.fillRect(1, -12, 3, 3);
    ctx.fillRect(-2, -6, 4, 2);
  } else if (expr === 'angry') {
    ctx.fillRect(-4, -11, 3, 2);
    ctx.fillRect(1, -11, 3, 2);
    ctx.fillRect(-3, -6, 6, 1);
  } else {
    ctx.fillRect(-3, -12, 2, 3);
    ctx.fillRect(1, -12, 2, 3);
    ctx.fillRect(-3, -7, 6, 1);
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
  armRaise = 0, // 0..1 body-recovery observation / hug pose!
): void {
  const b = Math.sin(t * 2.2) * 0.7;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Legs
  ctx.fillStyle = '#2d2438';
  ctx.fillRect(-5, 6, 4, 6);
  ctx.fillRect(1, 6, 4, 6);

  // Iconic green & yellow striped sweater
  ctx.fillStyle = '#3c9a42';
  ctx.fillRect(-7, -6 + b, 14, 12);
  ctx.fillStyle = '#ffe15d';
  ctx.fillRect(-7, -2 + b, 14, 3);

  // Arms (can lift up to inspect hands or embrace Frisk!)
  ctx.fillStyle = '#3c9a42';
  const armY = -6 + b - armRaise * 7;
  ctx.fillRect(-10, armY, 3, 8);
  ctx.fillRect(7, armY, 3, 8);
  ctx.fillStyle = '#fff5f0';
  ctx.fillRect(-10, armY + (armRaise > 0.4 ? -2 : 7), 3, 3);
  ctx.fillRect(7, armY + (armRaise > 0.4 ? -2 : 7), 3, 3);

  // Long floppy goat ears
  ctx.fillStyle = '#fff5f0';
  const earSway = Math.sin(t * 2.5) * 1.1;
  ctx.fillRect(-11, -18 + b + earSway * 0.4, 4, 11);
  ctx.fillRect(7, -18 + b - earSway * 0.4, 4, 11);

  // Head
  ctx.fillRect(-7, -20 + b, 14, 14);
  // Tiny horns
  ctx.fillStyle = '#e8dfd5';
  ctx.fillRect(-5, -23 + b, 2, 3);
  ctx.fillRect(3, -23 + b, 2, 3);

  if (!fromBack) {
    // Eyes
    ctx.fillStyle = '#1b1422';
    if (expr === 'crying') {
      ctx.fillRect(-4, -14 + b, 3, 2);
      ctx.fillRect(1, -14 + b, 3, 2);
      // Animated tears streaming down!
      ctx.fillStyle = '#75e6ff';
      const ty = (t * 22) % 8;
      ctx.fillRect(-4, -12 + b + ty, 2, 3);
      ctx.fillRect(2, -12 + b + ((ty + 4) % 8), 2, 3);
      ctx.fillStyle = '#1b1422';
      ctx.fillRect(-2, -9 + b, 4, 2);
    } else if (expr === 'warm' || expr === 'happy' || expr === 'saved') {
      ctx.fillRect(-4, -14 + b, 3, 1);
      ctx.fillRect(1, -14 + b, 3, 1);
      ctx.fillRect(-3, -10 + b, 6, 1);
    } else if (expr === 'shocked') {
      ctx.fillRect(-4, -15 + b, 3, 4);
      ctx.fillRect(1, -15 + b, 3, 4);
      ctx.fillRect(-1, -9 + b, 2, 2);
    } else {
      ctx.fillRect(-4, -15 + b, 2, 3);
      ctx.fillRect(2, -15 + b, 2, 3);
      ctx.fillRect(-2, -9 + b, 4, 1);
    }
  }
  ctx.restore();
}

/**
 * Draws Asriel Dreemurr — Phase 1 (God of Hyperdeath) & Phase 2 (Final Angel of Death!).
 */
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

  // Massive radiant prism wings in Phase 2 (Angel of Death)!
  if (phase === 2) {
    for (let side of [-1, 1]) {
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
    // Giant halo ring behind head
    ctx.strokeStyle = rc;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -12, 34, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Phase 1 royal shoulder aura
    const grad = ctx.createRadialGradient(0, -6, 6, 0, -6, 48);
    grad.addColorStop(0, 'rgba(255,255,255,0.28)');
    grad.addColorStop(1, 'rgba(130,60,220,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -6, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  // Royal robe
  ctx.fillStyle = phase === 2 ? '#120820' : '#1b102c';
  ctx.beginPath();
  ctx.moveTo(-22, 26);
  ctx.lineTo(-14, -10);
  ctx.lineTo(14, -10);
  ctx.lineTo(22, 26);
  ctx.closePath();
  ctx.fill();

  // Delta Rune mantle
  ctx.fillStyle = phase === 2 ? rc : '#d8c3ff';
  ctx.fillRect(-16, -12, 32, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-3, -4, 6, 18);

  // Shoulders / spiked pauldrons
  ctx.fillStyle = '#f8f2ff';
  ctx.fillRect(-20, -14, 7, 6);
  ctx.fillRect(13, -14, 7, 6);

  // Head + sweeping horns
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-10, -32, 20, 20);
  // Long curved horns
  ctx.fillStyle = '#ebe4f8';
  ctx.fillRect(-16, -42, 6, 12);
  ctx.fillRect(10, -42, 6, 12);
  // Floppy ears
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-17, -28, 7, 16);
  ctx.fillRect(10, -28, 7, 16);

  // Face lines (classic Dreemurr cheek markings)
  ctx.fillStyle = '#0c0814';
  ctx.fillRect(-7, -20, 2, 7);
  ctx.fillRect(5, -20, 2, 7);

  // Eyes & emotion
  if (isCrying || expr === 'crying') {
    ctx.fillRect(-6, -25, 4, 2);
    ctx.fillRect(2, -25, 4, 2);
    ctx.fillStyle = '#70ecff';
    const ty = (t * 28) % 14;
    ctx.fillRect(-5, -23 + ty, 2, 4);
    ctx.fillRect(3, -23 + ((ty + 7) % 14), 2, 4);
    ctx.fillStyle = '#0c0814';
    ctx.fillRect(-3, -16, 6, 2);
  } else if (expr === 'smug' || expr === 'proud') {
    ctx.fillStyle = '#0c0814';
    ctx.fillRect(-6, -26, 4, 3);
    ctx.fillRect(2, -26, 4, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -17, 8, 2);
  } else if (expr === 'angry' || expr === 'fierce') {
    ctx.fillStyle = phase === 2 ? rc : '#ff4d79';
    ctx.fillRect(-6, -26, 4, 4);
    ctx.fillRect(2, -26, 4, 4);
    ctx.fillStyle = '#0c0814';
    ctx.fillRect(-4, -17, 8, 3);
  } else if (expr === 'shocked') {
    ctx.fillStyle = '#0c0814';
    ctx.fillRect(-6, -27, 4, 5);
    ctx.fillRect(2, -27, 4, 5);
    ctx.fillRect(-2, -16, 4, 3);
  } else {
    ctx.fillStyle = '#0c0814';
    ctx.fillRect(-6, -25, 4, 3);
    ctx.fillRect(2, -25, 4, 3);
    ctx.fillRect(-3, -16, 6, 1);
  }
  ctx.restore();
}

/**
 * Draws a spared secondary monster silhouette cheering along the edge of the Barrier!
 */
export function drawSparedMonster(
  ctx: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  t: number,
): void {
  const hop = Math.abs(Math.sin(t * 4.5 + x * 0.1)) * 2.5;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - hop));
  if (kind === 'monster_kid') {
    ctx.fillStyle = '#e6c246';
    ctx.fillRect(-5, -10, 10, 9);
    ctx.fillStyle = '#9e6b2b';
    ctx.fillRect(-5, -3, 10, 3);
  } else if (kind === 'muffet') {
    ctx.fillStyle = '#9f6be8';
    ctx.fillRect(-6, -12, 12, 10);
    ctx.fillStyle = '#331a48';
    ctx.fillRect(-5, -2, 10, 8);
  } else if (kind === 'mettaton') {
    ctx.fillStyle = '#ff66b2';
    ctx.fillRect(-6, -12, 12, 12);
    ctx.fillStyle = '#38f0ff';
    ctx.fillRect(-4, -9, 8, 3);
  } else if (kind === 'mylady') {
    ctx.fillStyle = '#c94c76';
    ctx.fillRect(-5, -8, 10, 10);
    ctx.fillStyle = '#ffe0c2';
    ctx.fillRect(-4, -15, 8, 7);
    ctx.strokeStyle = '#ffe46b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -18, 5, 1.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'black_cat') {
    ctx.fillStyle = '#14141e';
    ctx.fillRect(-4, -6, 8, 6);
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect(-2, -4, 2, 2);
    ctx.fillRect(1, -4, 2, 2);
  } else {
    // Generic cheerful Froggit / Snowdrake
    ctx.fillStyle = '#c8c8dc';
    ctx.fillRect(-5, -9, 10, 9);
    ctx.fillStyle = '#181822';
    ctx.fillRect(-3, -6, 2, 2);
    ctx.fillRect(1, -6, 2, 2);
  }
  ctx.restore();
}
