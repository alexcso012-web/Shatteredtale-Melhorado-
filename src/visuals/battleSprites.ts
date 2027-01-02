/**
 * Remastered High-Detail Battle Sprites for Shatteredtale V7.1.2.
 * Uses PixelBuf composite 1px outlining, 3-tone shading ramps, grounded feet,
 * and expressive Undertale-tier anatomy across all bosses and regular enemies.
 */
import { CHAR, OUTLINE } from './palette';
import {
  Ctx,
  PixelBuf,
  drawHeartPx,
  drawSparkle,
  linePx,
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
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawBlueBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean, pose: string): void {
  const exhausted = pose === 'exhausted';
  const mercyOffer = pose === 'mercy_offer';
  const trapCold = pose === 'trap_cold';
  const tired = pose === 'tired' || exhausted;
  const attacking = pose === 'attacking';
  const angry = pose === 'angry';
  const bob = exhausted
    ? Math.round(Math.sin(t * 2.8) * 2.1)
    : Math.round(Math.sin(t * 3.0) * 1.4);
  const x = Math.round(cx + (hurt ? -7 : attacking ? -2 : 0));
  const y = Math.round(cy + bob + (exhausted ? 5 : tired ? 3 : mercyOffer ? 2 : 0));

  shadow(ctx, x, cy + 33, 17, 4, 0.46);
  if (attacking || angry || trapCold) {
    softHalo(ctx, x, y - 4, trapCold ? 42 : 34, trapCold ? 'rgba(40, 232, 255, 0.34)' : 'rgba(72, 224, 255, 0.24)');
  }

  // Buffer origin at (34, 42) => maps local (0,0) to (x, y)
  const b = new PixelBuf(68, 78);
  const ox = 34;
  const oy = 42;
  const sd = exhausted ? 2 : mercyOffer ? 1 : 0;

  // Dynamic curved fluffy wolf tail
  const wag = Math.round(Math.sin(t * (exhausted ? 1.1 : tired ? 2 : 5)) * (exhausted ? 1.2 : 2.5));
  b.poly([
    [ox - 9, oy + 12],
    [ox - 20, oy + (exhausted ? 17 : 12) + wag],
    [ox - 25, oy + (exhausted ? 13 : 4) + wag],
    [ox - 21, oy + (exhausted ? 10 : 1) + wag],
    [ox - 16, oy + (exhausted ? 12 : 7) + wag],
    [ox - 12, oy + 9],
  ], CHAR.blue.hairMid);
  b.poly([
    [ox - 22, oy + (exhausted ? 14 : 6) + wag],
    [ox - 25, oy + (exhausted ? 13 : 4) + wag],
    [ox - 21, oy + (exhausted ? 10 : 1) + wag],
    [ox - 19, oy + (exhausted ? 11 : 4) + wag],
  ], CHAR.blue.tailTip);
  b.line(ox - 18, oy + 9 + wag, ox - 12, oy + 11, CHAR.blue.hair);

  // Relaxed wide stance legs & sneakers (inspired by Sans battle silhouette)
  b.rect(ox - 11, oy + 14, 9, 12, CHAR.blue.pants);
  b.rect(ox + 2, oy + 14, 9, 12, CHAR.blue.pants);
  b.rect(ox - 11, oy + 14, 2, 11, '#393d54');
  b.rect(ox + 9, oy + 14, 2, 11, CHAR.blue.pantsShade);
  // White side stripes on shorts/pants
  b.rect(ox - 10, oy + 15, 1, 9, CHAR.blue.shirtShade);
  b.rect(ox + 9, oy + 15, 1, 9, CHAR.blue.shirtShade);
  // Fluffy white sneakers / slippers
  b.ellipse(ox - 8, oy + 28, 6.5, 3.2, CHAR.blue.boot);
  b.ellipse(ox + 8, oy + 28, 6.5, 3.2, CHAR.blue.boot);
  b.rect(ox - 13, oy + 29, 10, 2, CHAR.blue.bootShade);
  b.rect(ox + 3, oy + 29, 10, 2, CHAR.blue.bootShade);

  // Slouchy open royal-blue hoodie (wide rounded shoulders, hanging flaps)
  b.poly([
    [ox - 16, oy - 7 + sd],
    [ox + 16, oy - 7 + sd],
    [ox + 15, oy + 16],
    [ox + 10, oy + 17],
    [ox - 10, oy + 17],
    [ox - 15, oy + 16],
  ], CHAR.blue.jacket);
  // Left highlight flap & right shaded flap
  b.poly([
    [ox - 15, oy - 6 + sd],
    [ox - 7, oy - 6 + sd],
    [ox - 6, oy + 16],
    [ox - 14, oy + 15],
  ], CHAR.blue.jacketLight);
  b.poly([
    [ox + 7, oy - 6 + sd],
    [ox + 15, oy - 6 + sd],
    [ox + 14, oy + 15],
    [ox + 6, oy + 16],
  ], CHAR.blue.jacketShade);
  // Open white inner tee & rib shade
  b.poly([
    [ox - 6, oy - 7 + sd],
    [ox + 6, oy - 7 + sd],
    [ox + 5, oy + 15],
    [ox - 5, oy + 15],
  ], CHAR.blue.shirt);
  b.rect(ox - 4, oy - 3 + sd, 8, 2, CHAR.blue.shirtShade);
  b.rect(ox - 3, oy + 4 + sd, 6, 1, CHAR.blue.shirtShade);
  // Zipper trim pixels down both inner flaps
  for (let zy = oy - 5 + sd; zy < oy + 15; zy += 3) {
    b.set(ox - 6, zy, CHAR.blue.shirtShade);
    b.set(ox + 6, zy, '#243c70');
  }
  // Waist hem cuff
  b.rect(ox - 14, oy + 14, 28, 2, '#1e325e');

  // Fluffy bunched hood collar
  b.poly([
    [ox - 15, oy - 11 + sd],
    [ox + 15, oy - 11 + sd],
    [ox + 13, oy - 4 + sd],
    [ox - 13, oy - 4 + sd],
  ], CHAR.blue.scarfDark);
  b.rect(ox - 12, oy - 10 + sd, 24, 2, '#414d78');
  b.rect(ox - 10, oy - 6 + sd, 20, 2, '#141726');
  // Drawstrings
  b.rect(ox - 4, oy - 4 + sd, 1, 5, CHAR.blue.shirt);
  b.rect(ox + 3, oy - 4 + sd, 1, 5, CHAR.blue.shirt);

  // Expressive arms (hands in pockets idle, cast up attacking/trapCold, drooping exhausted)
  const lSwing = Math.round(Math.sin(t * (exhausted ? 1.8 : tired ? 2.2 : attacking ? 6.5 : 2.8)) * (exhausted ? 1 : 1.6));
  const rLift = attacking || trapCold
    ? Math.round(Math.sin(t * 7.5) * 2.5)
    : Math.round(Math.sin(t * (exhausted ? 1.7 : 2.8) + 1.1) * 1.4);

  if (exhausted || mercyOffer) {
    b.rect(ox - 20, oy - 2 + sd + lSwing, 6, 17, CHAR.blue.jacket);
    b.rect(ox - 19, oy - 1 + sd + lSwing, 2, 13, CHAR.blue.jacketLight);
    b.ellipse(ox - 17, oy + 16 + sd + lSwing, 3, 2.8, CHAR.blue.skin);
    b.rect(ox + 14, oy - 2 + sd + rLift, 6, 17, CHAR.blue.jacketShade);
    b.ellipse(ox + 17, oy + 16 + sd + rLift, 3, 2.8, CHAR.blue.skin);
  } else if (attacking || angry || trapCold) {
    // Left arm poised back
    b.poly([
      [ox - 15, oy - 6],
      [ox - 22, oy + 4 + lSwing],
      [ox - 16, oy + 10 + lSwing],
      [ox - 12, oy + 2],
    ], CHAR.blue.jacket);
    b.ellipse(ox - 18, oy + 10 + lSwing, 3.2, 2.8, CHAR.blue.skin);
    // Right arm thrust upward summoning cyan magic
    b.poly([
      [ox + 13, oy - 6],
      [ox + 22, oy - 16 + rLift],
      [ox + 17, oy - 20 + rLift],
      [ox + 10, oy - 9],
    ], CHAR.blue.jacketLight);
    b.ellipse(ox + 20, oy - 20 + rLift, 3.8, 3.6, CHAR.blue.skin);
  } else if (hurt) {
    b.poly([[ox - 14, oy - 5], [ox - 22, oy - 12], [ox - 18, oy - 15], [ox - 11, oy - 8]], CHAR.blue.jacket);
    b.ellipse(ox - 20, oy - 14, 3, 2.8, CHAR.blue.skin);
    b.poly([[ox + 14, oy - 5], [ox + 22, oy - 10], [ox + 18, oy - 14], [ox + 11, oy - 8]], CHAR.blue.jacketShade);
    b.ellipse(ox + 20, oy - 13, 3, 2.8, CHAR.blue.skin);
  } else {
    // Relaxed hands tucked near hoodie pockets
    b.poly([[ox - 15, oy - 6], [ox - 20, oy + 5 + lSwing], [ox - 14, oy + 13], [ox - 11, oy + 8]], CHAR.blue.jacket);
    b.rect(ox - 19, oy - 2 + lSwing, 2, 8, CHAR.blue.jacketLight);
    b.poly([[ox + 15, oy - 6], [ox + 20, oy + 5 + rLift], [ox + 14, oy + 13], [ox + 11, oy + 8]], CHAR.blue.jacketShade);
    b.set(ox - 13, oy + 10, CHAR.blue.skin);
    b.set(ox + 13, oy + 10, CHAR.blue.skin);
  }

  // Wolf ears (droop when exhausted, soften when offering mercy)
  const earTwitch = angry ? 1 : Math.sin(t * 1.9) > 0.92 ? -1 : 0;
  const hTilt = exhausted ? 1 : 0;
  if (exhausted) {
    const dr = Math.round(Math.sin(t * 2.8) * 1.2);
    b.poly([[ox - 10, oy - 22 + hTilt], [ox - 20, oy - 25 + dr], [ox - 6, oy - 27 + hTilt]], CHAR.blue.hair);
    b.poly([[ox - 10, oy - 23 + hTilt], [ox - 16, oy - 25 + dr], [ox - 8, oy - 26 + hTilt]], CHAR.blue.earInner);
    b.poly([[ox + 10, oy - 22 + hTilt], [ox + 20, oy - 25 + dr], [ox + 6, oy - 27 + hTilt]], CHAR.blue.hair);
    b.poly([[ox + 10, oy - 23 + hTilt], [ox + 16, oy - 25 + dr], [ox + 8, oy - 26 + hTilt]], CHAR.blue.earInner);
  } else if (mercyOffer) {
    b.poly([[ox - 11, oy - 24], [ox - 16, oy - 32], [ox - 4, oy - 27]], CHAR.blue.hair);
    b.poly([[ox - 10, oy - 26], [ox - 13, oy - 30], [ox - 6, oy - 27]], CHAR.blue.earInner);
    b.poly([[ox + 11, oy - 24], [ox + 16, oy - 32], [ox + 4, oy - 27]], CHAR.blue.hair);
    b.poly([[ox + 10, oy - 26], [ox + 13, oy - 30], [ox + 6, oy - 27]], CHAR.blue.earInner);
  } else {
    b.poly([[ox - 12, oy - 24], [ox - 11, oy - 37 + earTwitch], [ox - 3, oy - 27]], CHAR.blue.hair);
    b.poly([[ox - 10, oy - 26], [ox - 10, oy - 34 + earTwitch], [ox - 5, oy - 27]], CHAR.blue.earInner);
    b.poly([[ox + 12, oy - 24], [ox + 11, oy - 37], [ox + 3, oy - 27]], CHAR.blue.hair);
    b.poly([[ox + 10, oy - 26], [ox + 10, oy - 34], [ox + 5, oy - 27]], CHAR.blue.earInner);
  }

  // Head & sculpted jawline
  b.ellipse(ox, oy - 19 + hTilt, 12.2, 10.6, CHAR.blue.skin);
  b.rect(ox - 8, oy - 11 + hTilt, 16, 2, CHAR.blue.skinShade);

  // Swept messy dark-indigo hair with highlights
  b.ellipse(ox, oy - 25 + hTilt, 12.6, 5.8, CHAR.blue.hair);
  b.poly([[ox - 13, oy - 26 + hTilt], [ox - 13, oy - 13 + hTilt], [ox - 9, oy - 15 + hTilt], [ox - 9, oy - 24 + hTilt]], CHAR.blue.hair);
  b.poly([[ox + 13, oy - 26 + hTilt], [ox + 13, oy - 13 + hTilt], [ox + 9, oy - 15 + hTilt], [ox + 9, oy - 24 + hTilt]], CHAR.blue.hair);
  b.poly([[ox - 5, oy - 25 + hTilt], [ox - 2, oy - 19 + hTilt], [ox + 1, oy - 25 + hTilt]], CHAR.blue.hair);
  b.rect(ox - 8, oy - 29 + hTilt, 7, 2, CHAR.blue.hairHi);
  b.rect(ox + 1, oy - 28 + hTilt, 4, 1, CHAR.blue.hairMid);

  // Composite clean 1px dark outline
  b.outline(OUTLINE.battle);

  // Blit to screen
  b.blit(ctx, x - ox, y - oy, 1);

  // Expressive facial details drawn crisp above blit
  const fy = y + hTilt;
  const blink = !hurt && !spare && !tired && !trapCold && !mercyOffer && Math.sin(t * 1.15) > 0.965;

  if (attacking || angry || trapCold) {
    softHalo(ctx, x + 20, y - 21 + rLift, (trapCold ? 18 : 14) + Math.round(Math.sin(t * 10) * 2), trapCold ? 'rgba(60, 244, 255, 0.72)' : 'rgba(95, 240, 255, 0.55)');
    drawSparkle(ctx, x + 20, y - 21 + rLift, '#e8fbff', Math.sin(t * 12) > 0 ? 3 : 2);
  }

  if (trapCold) {
    rect(ctx, x - 11, fy - 24, 22, 8, 'rgba(6, 10, 22, 0.74)');
    rect(ctx, x - 8, fy - 20, 5, 3, '#05060b');
    rect(ctx, x + 3, fy - 20, 5, 3, '#04121b');
    rect(ctx, x + 4, fy - 20, 3, 3, '#38f4ff');
    px(ctx, x + 5, fy - 19, '#ffffff');
    softHalo(ctx, x + 5, fy - 19, 9 + Math.round(Math.sin(t * 14) * 2), 'rgba(56, 244, 255, 0.62)');
    drawSparkle(ctx, x + 5, fy - 19, '#e0fcff', 3);
    rect(ctx, x - 5, fy - 13, 9, 1, OUTLINE.battle);
    px(ctx, x + 4, fy - 14, OUTLINE.battle);
    px(ctx, x + 5, fy - 15, OUTLINE.battle);
  } else if (hurt) {
    linePx(ctx, x - 7, fy - 21, x - 3, fy - 18, OUTLINE.battle);
    linePx(ctx, x - 7, fy - 18, x - 3, fy - 21, OUTLINE.battle);
    linePx(ctx, x + 3, fy - 21, x + 7, fy - 18, OUTLINE.battle);
    linePx(ctx, x + 3, fy - 18, x + 7, fy - 21, OUTLINE.battle);
    rect(ctx, x - 4, fy - 13, 8, 3, '#521a26');
    rect(ctx, x - 3, fy - 13, 6, 1, OUTLINE.battle);
  } else if (spare || mercyOffer) {
    linePx(ctx, x - 8, fy - 19, x - 6, fy - 21, OUTLINE.battle);
    linePx(ctx, x - 6, fy - 21, x - 3, fy - 19, OUTLINE.battle);
    linePx(ctx, x + 3, fy - 19, x + 6, fy - 21, OUTLINE.battle);
    linePx(ctx, x + 6, fy - 21, x + 8, fy - 19, OUTLINE.battle);
    linePx(ctx, x - 4, fy - 13, x, fy - 12, OUTLINE.battle);
    linePx(ctx, x, fy - 12, x + 4, fy - 14, OUTLINE.battle);
  } else if (tired) {
    const pant = Math.sin(t * (exhausted ? 3.8 : 4.5)) > (exhausted ? 0 : 0.2) ? 1 : 0;
    rect(ctx, x - 8, fy - 19, 5, 2, OUTLINE.battle);
    rect(ctx, x + 3, fy - 19, 5, 2, OUTLINE.battle);
    linePx(ctx, x - 8, fy - 22, x - 3, fy - 21, OUTLINE.battle);
    linePx(ctx, x + 3, fy - 21, x + 8, fy - 22, OUTLINE.battle);
    rect(ctx, x - 4, fy - 13, 8, 2 + pant, '#3b2434');
    rect(ctx, x - 3, fy - 13, 6, 1, OUTLINE.battle);
    const dropY = Math.round((t * 3) % 4);
    px(ctx, x + 10, fy - 23 + dropY, '#8de6ff');
    rect(ctx, x + 9, fy - 22 + dropY, 3, 2, '#4ac6f5');
    if (exhausted) {
      const dropY2 = Math.round((t * 2.5 + 2) % 4);
      px(ctx, x - 10, fy - 22 + dropY2, '#8de6ff');
    }
  } else {
    if (angry || attacking) {
      linePx(ctx, x - 9, fy - 23, x - 3, fy - 21, OUTLINE.battle);
      linePx(ctx, x + 9, fy - 23, x + 3, fy - 21, OUTLINE.battle);
    } else {
      linePx(ctx, x - 8, fy - 22, x - 3, fy - 22, OUTLINE.battle);
      linePx(ctx, x + 3, fy - 22, x + 8, fy - 22, OUTLINE.battle);
    }
    if (blink) {
      rect(ctx, x - 8, fy - 19, 5, 1, OUTLINE.battle);
      rect(ctx, x + 3, fy - 19, 5, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 8, fy - 20, 5, 3, '#171426');
      px(ctx, x - 6, fy - 20, '#ffffff');
      rect(ctx, x + 3, fy - 20, 5, 3, '#0e0c18');
      rect(ctx, x + 4, fy - 20, 3, 3, CHAR.blue.eye);
      px(ctx, x + 5, fy - 19, '#e0fcff');
      if (attacking || angry || Math.sin(t * 9) > 0.1) {
        drawSparkle(ctx, x + 5, fy - 19, '#a6f9ff', attacking || angry ? 3 : 2);
      }
    }
    if (angry) {
      rect(ctx, x - 5, fy - 14, 10, 3, '#ffffff');
      rect(ctx, x - 5, fy - 14, 10, 1, OUTLINE.battle);
      rect(ctx, x - 5, fy - 11, 10, 1, OUTLINE.battle);
      px(ctx, x - 2, fy - 13, OUTLINE.battle);
      px(ctx, x + 1, fy - 13, OUTLINE.battle);
    } else {
      const smirkLift = attacking ? 1 : 0;
      rect(ctx, x - 5, fy - 13, 8, 1, OUTLINE.battle);
      px(ctx, x + 3, fy - 14 - smirkLift, OUTLINE.battle);
      px(ctx, x + 4, fy - 15 - smirkLift, OUTLINE.battle);
    }
  }
}

function drawZackBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean, pose: string): void {
  const bob = Math.round(Math.sin(t * 3.4) * 1.4);
  const attacking = pose === 'attacking';
  const tired = pose === 'tired';
  const x = Math.round(cx + (hurt ? -5 : 0));
  const y = Math.round(cy + bob + (tired ? 3 : 0));

  shadow(ctx, x, cy + 34, 17, 4, 0.46);

  const b = new PixelBuf(72, 82);
  const ox = 36;
  const oy = 46;

  // Sleek flowing crimson scarf ribbon (Papyrus ref!)
  const wave = Math.round(Math.sin(t * 5.2) * 2.5);
  b.poly([
    [ox + 6, oy - 12],
    [ox + 28, oy - 10 + wave],
    [ox + 33, oy - 6 + wave],
    [ox + 27, oy - 1 + wave],
    [ox + 18, oy - 4 + wave * 0.5],
    [ox + 9, oy - 7],
  ], CHAR.zack.scarf);
  b.poly([
    [ox + 9, oy - 11],
    [ox + 27, oy - 9 + wave],
    [ox + 25, oy - 6 + wave],
    [ox + 12, oy - 8],
  ], CHAR.zack.scarfHi);
  b.poly([
    [ox + 14, oy - 6],
    [ox + 27, oy - 1 + wave],
    [ox + 21, oy - 2 + wave * 0.5],
  ], CHAR.zack.scarfShade);

  // Athletic tall legs & cuffed heroic boots
  b.rect(ox - 8, oy + 11, 6, 12, CHAR.zack.pants);
  b.rect(ox + 2, oy + 11, 6, 12, CHAR.zack.pants);
  // Boots with scarlet/gold cuffs
  b.poly([[ox - 10, oy + 20], [ox - 2, oy + 20], [ox - 1, oy + 31], [ox - 12, oy + 31]], CHAR.zack.scarf);
  b.poly([[ox + 2, oy + 20], [ox + 10, oy + 20], [ox + 12, oy + 31], [ox + 1, oy + 31]], CHAR.zack.scarf);
  b.rect(ox - 10, oy + 20, 8, 2, CHAR.zack.scarfHi);
  b.rect(ox + 2, oy + 20, 8, 2, CHAR.zack.scarfHi);
  b.rect(ox - 12, oy + 29, 11, 2, CHAR.zack.scarfShade);
  b.rect(ox + 1, oy + 29, 11, 2, CHAR.zack.scarfShade);

  // Sculpted Royal Guard Battle Body (V-tapered plate + blue trunks/belt)
  b.poly([[ox - 9, oy + 6], [ox + 9, oy + 6], [ox + 8, oy + 13], [ox - 8, oy + 13]], '#2d4d9c');
  b.rect(ox - 9, oy + 5, 18, 3, CHAR.zack.gold);
  b.rect(ox - 2, oy + 5, 4, 4, '#fff099');
  b.poly([
    [ox - 14, oy - 10],
    [ox + 14, oy - 10],
    [ox + 9, oy + 6],
    [ox - 9, oy + 6],
  ], CHAR.zack.armor);
  b.poly([[ox - 12, oy - 8], [ox - 1, oy - 8], [ox - 3, oy + 4], [ox - 8, oy + 3]], CHAR.zack.armorHi);
  b.poly([[ox + 3, oy - 8], [ox + 12, oy - 8], [ox + 8, oy + 4], [ox + 3, oy + 4]], CHAR.zack.armorShade);
  // Gold crest on chest
  b.rect(ox - 4, oy - 6, 8, 5, CHAR.zack.gold);
  b.rect(ox - 2, oy - 4, 4, 2, '#fff5a8');

  // Expressive arms & red gauntlets (hands-on-hip confident pose idle, raised strike attacking)
  const zSwing = attacking ? Math.round(Math.sin(t * 8) * 2) : Math.round(Math.sin(t * 3.1) * 1);
  if (attacking) {
    b.poly([[ox - 13, oy - 9], [ox - 22, oy - 17 + zSwing], [ox - 18, oy - 21 + zSwing], [ox - 10, oy - 11]], CHAR.zack.armor);
    b.ellipse(ox - 20, oy - 20 + zSwing, 4, 3.8, CHAR.zack.scarf);
    b.set(ox - 21, oy - 21 + zSwing, CHAR.zack.scarfHi);
  } else {
    // Classic confident elbow-out hand-on-hip!
    b.poly([[ox - 13, oy - 9], [ox - 20, oy - 2], [ox - 17, oy + 2], [ox - 11, oy - 4]], CHAR.zack.armor);
    b.poly([[ox - 18, oy + 1], [ox - 11, oy + 6], [ox - 9, oy + 3], [ox - 15, oy - 2]], CHAR.zack.armorShade);
    b.ellipse(ox - 10, oy + 5, 3.4, 3, CHAR.zack.scarf);
  }
  // Right arm poised at hip/side
  b.poly([[ox + 13, oy - 9], [ox + 19, oy + 1 - zSwing], [ox + 15, oy + 4 - zSwing], [ox + 10, oy - 4]], CHAR.zack.armorShade);
  b.ellipse(ox + 17, oy + 5 - zSwing, 3.6, 3.2, CHAR.zack.scarf);
  b.set(ox + 16, oy + 4 - zSwing, CHAR.zack.scarfHi);

  // Broad rounded Papyrus-style pauldrons
  b.ellipse(ox - 14, oy - 9, 5.5, 4.5, CHAR.zack.armorHi);
  b.ellipse(ox + 14, oy - 9, 5.5, 4.5, CHAR.zack.armor);
  b.rect(ox - 18, oy - 6, 8, 2, CHAR.zack.gold);
  b.rect(ox + 10, oy - 6, 8, 2, CHAR.zack.gold);

  // Thick wrapped scarlet scarf collar
  b.ellipse(ox, oy - 12, 12.5, 4.2, CHAR.zack.scarf);
  b.rect(ox - 10, oy - 14, 20, 2, CHAR.zack.scarfHi);
  b.rect(ox - 9, oy - 10, 18, 2, CHAR.zack.scarfShade);

  // Head & energetic spiky brown hair
  b.ellipse(ox, oy - 23, 10.5, 9.2, CHAR.zack.skin);
  b.rect(ox - 7, oy - 16, 14, 2, CHAR.zack.skinShade);
  b.poly([
    [ox - 11, oy - 24],
    [ox - 13, oy - 32],
    [ox - 6, oy - 37],
    [ox - 1, oy - 32],
    [ox + 4, oy - 40],
    [ox + 9, oy - 32],
    [ox + 13, oy - 32],
    [ox + 11, oy - 24],
  ], CHAR.zack.hair);
  b.rect(ox - 7, oy - 33, 4, 2, CHAR.zack.hairHi);
  b.rect(ox + 2, oy - 35, 3, 4, CHAR.zack.hairHi);

  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  if (hurt) {
    linePx(ctx, x - 6, y - 25, x - 2, y - 22, OUTLINE.battle);
    linePx(ctx, x - 6, y - 22, x - 2, y - 25, OUTLINE.battle);
    linePx(ctx, x + 2, y - 25, x + 6, y - 22, OUTLINE.battle);
    linePx(ctx, x + 2, y - 22, x + 6, y - 25, OUTLINE.battle);
    rect(ctx, x - 4, y - 18, 8, 3, '#541820');
  } else if (spare || pose === 'happy' || pose === 'proud') {
    linePx(ctx, x - 7, y - 22, x - 5, y - 24, OUTLINE.battle);
    linePx(ctx, x - 5, y - 24, x - 3, y - 22, OUTLINE.battle);
    linePx(ctx, x + 3, y - 22, x + 5, y - 24, OUTLINE.battle);
    linePx(ctx, x + 5, y - 24, x + 7, y - 22, OUTLINE.battle);
    rect(ctx, x - 6, y - 19, 12, 3, '#ffffff');
    rect(ctx, x - 6, y - 19, 12, 1, OUTLINE.battle);
    rect(ctx, x - 6, y - 16, 12, 1, OUTLINE.battle);
  } else {
    linePx(ctx, x - 7, y - 26, x - 2, y - 24, OUTLINE.battle);
    linePx(ctx, x + 7, y - 26, x + 2, y - 24, OUTLINE.battle);
    const zBlink = Math.sin(t * 1.35) > 0.965;
    if (zBlink) {
      rect(ctx, x - 6, y - 22, 4, 1, OUTLINE.battle);
      rect(ctx, x + 2, y - 22, 4, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 6, y - 23, 4, 3, OUTLINE.battle);
      rect(ctx, x + 2, y - 23, 4, 3, OUTLINE.battle);
      px(ctx, x - 5, y - 23, '#ffffff');
      px(ctx, x + 3, y - 23, '#ffffff');
    }
    rect(ctx, x - 6, y - 19, 12, attacking ? 4 : 3, '#ffffff');
    rect(ctx, x - 6, y - 19, 12, 1, OUTLINE.battle);
    rect(ctx, x - 6, y - (attacking ? 15 : 16), 12, 1, OUTLINE.battle);
    px(ctx, x - 2, y - 18, OUTLINE.battle);
    px(ctx, x + 2, y - 18, OUTLINE.battle);
    if (attacking) drawSparkle(ctx, x - 20, y - 22 + zSwing, '#59e8ff', 2);
  }
}

function drawUndyneBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean, pose: string): void {
  const isUndying = pose.startsWith('undying');
  const bob = Math.round(Math.sin(t * (isUndying ? 4.2 : 3.2)) * 1.5);
  const x = Math.round(cx + (hurt ? -5 : 0));
  const y = Math.round(cy + bob);
  const hairCol = isUndying ? CHAR.undyne.undyingGold : CHAR.undyne.hair;
  const hairHi = isUndying ? '#fff6b8' : CHAR.undyne.hairHi;
  const hairSh = isUndying ? CHAR.undyne.undyingGoldShade : CHAR.undyne.hairShade;
  const armorCol = isUndying ? CHAR.undyne.undyingGold : CHAR.undyne.armor;
  const armorHi = isUndying ? '#fff6b8' : CHAR.undyne.armorHi;
  const armorShade = isUndying ? CHAR.undyne.undyingGoldShade : CHAR.undyne.armorShade;
  const spearCol = isUndying ? '#ffe866' : '#5cf0ff';

  shadow(ctx, x, cy + 34, 19, 4.2, 0.46);
  if (isUndying) softHalo(ctx, x, y - 4, 42, 'rgba(255, 224, 90, 0.30)');

  const b = new PixelBuf(84, 82);
  const ox = 42;
  const oy = 46;

  // HUGE sweeping fiery ponytail (Timtwist ref!)
  const whip = Math.round(Math.sin(t * (isUndying ? 7 : 4.5)) * 4);
  b.poly([
    [ox + 5, oy - 31],
    [ox + 20, oy - 37 + whip * 0.25],
    [ox + 30, oy - 26 + whip * 0.5],
    [ox + 35, oy - 13 + whip],
    [ox + 26, oy - 15 + whip * 0.7],
    [ox + 20, oy - 22 + whip * 0.4],
    [ox + 9, oy - 26],
  ], hairCol);
  b.line(ox + 12, oy - 32, ox + 28, oy - 21 + whip * 0.6, hairHi, 2);
  b.line(ox + 16, oy - 25, ox + 29, oy - 15 + whip * 0.8, hairSh, 1);

  // Diagonal spear gripped in right hand (behind shoulder / in front of grip)
  const spSway = Math.round(Math.sin(t * (isUndying ? 5.2 : 3.4)) * 1.8);
  b.line(ox - 19, oy + 29 + spSway, ox - 16, oy - 30 - spSway, spearCol, 2);
  // Spearhead diamond
  b.poly([
    [ox - 16, oy - 39 - spSway],
    [ox - 12, oy - 28 - spSway],
    [ox - 16, oy - 31 - spSway],
    [ox - 20, oy - 28 - spSway],
  ], '#e8fbff');

  // Athletic legs with striped knee greaves
  b.poly([[ox - 10, oy + 12], [ox - 3, oy + 12], [ox - 5, oy + 31], [ox - 12, oy + 31]], '#222638');
  b.poly([[ox + 3, oy + 12], [ox + 10, oy + 12], [ox + 12, oy + 31], [ox + 5, oy + 31]], '#222638');
  // Boot bands & steel toe caps
  for (let by = oy + 18; by <= oy + 26; by += 4) {
    b.rect(ox - 11, by, 7, 2, armorCol);
    b.rect(ox + 4, by, 7, 2, armorCol);
  }
  b.ellipse(ox - 9, oy + 31, 4.5, 2.2, armorHi);
  b.ellipse(ox + 9, oy + 31, 4.5, 2.2, armorHi);

  // Armored tassets (hip skirt plates)
  b.poly([[ox - 13, oy + 8], [ox + 13, oy + 8], [ox + 15, oy + 16], [ox - 15, oy + 16]], armorShade);
  b.poly([[ox - 11, oy + 9], [ox - 2, oy + 9], [ox - 3, oy + 15], [ox - 13, oy + 15]], armorCol);
  b.poly([[ox + 2, oy + 9], [ox + 11, oy + 9], [ox + 13, oy + 15], [ox + 3, oy + 15]], armorCol);

  // Sleek warrior chestplate
  b.poly([
    [ox - 13, oy - 11],
    [ox + 13, oy - 11],
    [ox + 9, oy + 9],
    [ox - 9, oy + 9],
  ], armorCol);
  b.poly([[ox - 10, oy - 9], [ox - 2, oy - 9], [ox - 3, oy + 7], [ox - 7, oy + 6]], armorHi);
  b.poly([[ox + 2, oy - 9], [ox + 10, oy - 9], [ox + 7, oy + 6], [ox + 3, oy + 7]], armorShade);
  // Belt buckle
  b.rect(ox - 9, oy + 5, 18, 3, armorHi);
  b.rect(ox - 2, oy + 4, 4, 5, isUndying ? '#fff6b8' : '#2a324a');

  // BOTH articulated arms! Left arm holds the upright energy spear; right arm clenched fist!
  b.poly([[ox - 13, oy - 10], [ox - 21, oy - 2], [ox - 17, oy + 3], [ox - 11, oy - 5]], armorShade);
  b.ellipse(ox - 17, oy + 2, 3.8, 3.2, armorHi); // gauntlet gripping spear shaft
  b.poly([[ox + 13, oy - 10], [ox + 21, oy + 3], [ox + 17, oy + 6], [ox + 10, oy - 5]], armorShade);
  b.ellipse(ox + 19, oy + 8, 3.8, 3.6, armorHi); // clenched right fist

  // Sharp spiked shoulder pauldrons
  b.poly([[ox - 21, oy - 9], [ox - 10, oy - 14], [ox - 9, oy - 6], [ox - 19, oy - 5]], armorHi);
  b.poly([[ox + 21, oy - 9], [ox + 10, oy - 14], [ox + 9, oy - 6], [ox + 19, oy - 5]], armorCol);

  // Head fins (iconic shark/fish warrior silhouette)
  b.poly([[ox - 9, oy - 27], [ox - 18, oy - 25], [ox - 15, oy - 18], [ox - 9, oy - 17]], CHAR.undyne.scaleShade);
  b.poly([[ox + 9, oy - 27], [ox + 18, oy - 25], [ox + 15, oy - 18], [ox + 9, oy - 17]], CHAR.undyne.scaleShade);
  b.line(ox - 16, oy - 23, ox - 10, oy - 22, CHAR.undyne.scaleHi);
  b.line(ox + 16, oy - 23, ox + 10, oy - 22, CHAR.undyne.scaleHi);

  // Scaled blue warrior head & fierce jaw
  b.ellipse(ox, oy - 22, 10.2, 9.4, CHAR.undyne.scale);
  b.rect(ox - 7, oy - 15, 14, 2, CHAR.undyne.scaleShade);
  // Swept bang hair crest
  b.poly([
    [ox - 10, oy - 26],
    [ox - 8, oy - 32],
    [ox + 6, oy - 33],
    [ox + 11, oy - 25],
    [ox + 3, oy - 22],
    [ox + 1, oy - 27],
    [ox - 5, oy - 27],
  ], hairCol);
  b.rect(ox - 6, oy - 31, 9, 2, hairHi);

  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  drawSparkle(ctx, x - 16, y - 38 - spSway, '#ffffff', isUndying ? 3 : 2);
  if (isUndying) drawSparkle(ctx, x, y - 1, '#fff6b0', 2);

  // Eyepatch strap & patch
  linePx(ctx, x - 9, y - 26, x + 9, y - 20, CHAR.undyne.patch, 2);
  rect(ctx, x + 2, y - 25, 7, 6, CHAR.undyne.patch);
  if (isUndying) drawSparkle(ctx, x + 5, y - 22, '#fff27a', 3);

  // Fierce golden eye
  rect(ctx, x - 8, y - 24, 6, 4, CHAR.undyne.eye);
  px(ctx, x - 5, y - 23, '#12080a');
  px(ctx, x - 7, y - 24, '#ffffff');
  if (spare) {
    rect(ctx, x - 9, y - 19, 4, 2, CHAR.undyne.blush);
    rect(ctx, x + 5, y - 19, 4, 2, CHAR.undyne.blush);
    linePx(ctx, x - 4, y - 16, x, y - 15, OUTLINE.battle);
    linePx(ctx, x, y - 15, x + 4, y - 16, OUTLINE.battle);
  } else {
    // Classic sharp shark-tooth grin
    rect(ctx, x - 7, y - 18, 14, 4, '#ffffff');
    rect(ctx, x - 7, y - 18, 14, 1, OUTLINE.battle);
    rect(ctx, x - 7, y - 14, 14, 1, OUTLINE.battle);
    px(ctx, x - 4, y - 17, OUTLINE.battle);
    px(ctx, x - 1, y - 16, OUTLINE.battle);
    px(ctx, x + 2, y - 17, OUTLINE.battle);
    px(ctx, x + 5, y - 16, OUTLINE.battle);
  }
}

function drawTorielBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean): void {
  const bob = Math.round(Math.sin(t * 2.2) * 1.1);
  const x = Math.round(cx + (hurt ? -4 : 0));
  const y = Math.round(cy + bob);

  shadow(ctx, x, cy + 33, 21, 4.5, 0.44);
  if (!spare && !hurt) {
    const f = Math.sin(t * 8) * 1.5;
    softHalo(ctx, x - 22, y + 6 + f, 12, 'rgba(255, 165, 65, 0.46)');
    softHalo(ctx, x + 22, y + 6 - f, 12, 'rgba(255, 165, 65, 0.46)');
  }

  const b = new PixelBuf(72, 82);
  const ox = 36;
  const oy = 46;

  // Gentle grounded paws peeking under hem
  b.ellipse(ox - 10, oy + 31, 4.5, 2.4, CHAR.toriel.furShade);
  b.ellipse(ox + 10, oy + 31, 4.5, 2.4, CHAR.toriel.furShade);

  // Draped regal A-line Delta Rune gown (160907 battle ref!)
  b.poly([
    [ox - 13, oy - 11],
    [ox + 13, oy - 11],
    [ox + 21, oy + 29],
    [ox + 14, oy + 31],
    [ox - 14, oy + 31],
    [ox - 21, oy + 29],
  ], CHAR.toriel.robe);
  // Central white tabard
  b.poly([
    [ox - 8, oy - 11],
    [ox + 8, oy - 11],
    [ox + 11, oy + 31],
    [ox - 11, oy + 31],
  ], CHAR.toriel.robeWhite);
  // Vertical fabric folds on skirt
  b.line(ox - 14, oy - 2, ox - 17, oy + 29, CHAR.toriel.robeLight, 2);
  b.line(ox + 14, oy - 2, ox + 17, oy + 29, CHAR.toriel.robeShade, 2);
  b.line(ox - 10, oy + 6, ox - 12, oy + 29, CHAR.toriel.robeShade, 1);
  b.line(ox + 10, oy + 6, ox + 12, oy + 29, CHAR.toriel.robeShade, 1);
  // Soft shading along bottom edge of white tabard
  b.rect(ox - 11, oy + 28, 22, 3, CHAR.toriel.furShade);

  // Violet & Gold Delta Rune crest on chest
  b.rect(ox - 5, oy - 1, 10, 2, CHAR.toriel.robe);
  b.set(ox - 2, oy - 3, CHAR.toriel.gold);
  b.set(ox + 1, oy - 3, CHAR.toriel.gold);
  b.poly([[ox - 4, oy + 2], [ox + 4, oy + 2], [ox, oy + 7]], CHAR.toriel.gold);
  b.set(ox - 1, oy + 3, '#fff5a8');
  b.rect(ox - 4, oy + 11, 8, 1, CHAR.toriel.goldShade);

  // Draped wide sleeves & clasped/raised paws
  const lift = !spare && !hurt ? Math.round(Math.sin(t * 2.6) * 2.0) : 0;
  b.poly([
    [ox - 12, oy - 10],
    [ox - 24, oy + 5 - lift],
    [ox - 18, oy + 10 - lift],
    [ox - 10, oy - 1],
  ], CHAR.toriel.robe);
  b.poly([
    [ox + 12, oy - 10],
    [ox + 24, oy + 5 + lift],
    [ox + 18, oy + 10 + lift],
    [ox + 10, oy - 1],
  ], CHAR.toriel.robe);
  b.ellipse(ox - 21, oy + 9 - lift, 4, 3.6, CHAR.toriel.fur);
  b.ellipse(ox + 21, oy + 9 + lift, 4, 3.6, CHAR.toriel.fur);

  // Shaded floppy goat ears
  b.ellipse(ox - 11, oy - 19, 4.2, 9.5, CHAR.toriel.furShade);
  b.ellipse(ox + 11, oy - 19, 4.2, 9.5, CHAR.toriel.furShade);
  b.ellipse(ox - 11, oy - 19, 2.2, 6, CHAR.toriel.furDeep);
  b.ellipse(ox + 11, oy - 19, 2.2, 6, CHAR.toriel.furDeep);

  // Curved cream horns
  b.poly([[ox - 7, oy - 28], [ox - 11, oy - 38], [ox - 5, oy - 35], [ox - 3, oy - 29]], CHAR.toriel.horn);
  b.poly([[ox + 7, oy - 28], [ox + 11, oy - 38], [ox + 5, oy - 35], [ox + 3, oy - 29]], CHAR.toriel.horn);

  // Gentle sculpted goat head
  b.ellipse(ox, oy - 22, 10.8, 10.2, CHAR.toriel.fur);
  b.rect(ox - 7, oy - 14, 14, 2, CHAR.toriel.furShade);
  // Subtle forehead fur tuft
  b.poly([[ox - 3, oy - 32], [ox, oy - 34], [ox + 3, oy - 32]], CHAR.toriel.fur);

  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  if (!spare && !hurt) {
    const f = Math.sin(t * 8) * 1.5;
    drawSparkle(ctx, x - 22, y + 6 + f, '#ffe28c', 2);
    drawSparkle(ctx, x + 22, y + 6 - f, '#ffe28c', 2);
  }

  if (hurt) {
    linePx(ctx, x - 7, y - 25, x - 3, y - 22, OUTLINE.battle);
    linePx(ctx, x + 7, y - 25, x + 3, y - 22, OUTLINE.battle);
    rect(ctx, x - 4, y - 16, 8, 2, OUTLINE.battle);
  } else if (spare) {
    rect(ctx, x - 7, y - 24, 4, 1, OUTLINE.battle);
    rect(ctx, x + 3, y - 24, 4, 1, OUTLINE.battle);
    linePx(ctx, x - 4, y - 16, x, y - 15, OUTLINE.battle);
    linePx(ctx, x, y - 15, x + 4, y - 16, OUTLINE.battle);
  } else {
    const tBlink = Math.sin(t * 0.95) > 0.97;
    if (tBlink) {
      rect(ctx, x - 7, y - 24, 4, 1, OUTLINE.battle);
      rect(ctx, x + 3, y - 24, 4, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 7, y - 25, 4, 3, CHAR.toriel.eye);
      px(ctx, x - 6, y - 25, '#ffffff');
      rect(ctx, x + 3, y - 25, 4, 3, CHAR.toriel.eye);
      px(ctx, x + 4, y - 25, '#ffffff');
    }
    // Gentle snout smile & tiny nose
    px(ctx, x - 1, y - 20, OUTLINE.battle);
    px(ctx, x + 1, y - 20, OUTLINE.battle);
    linePx(ctx, x - 4, y - 16, x, y - 17, OUTLINE.battle);
    linePx(ctx, x, y - 17, x + 4, y - 16, OUTLINE.battle);
  }
}

function drawMettatonBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, isNeo: boolean, pose: string): void {
  const bob = Math.round(Math.sin(t * 4) * 1.5);
  const x = Math.round(cx + (hurt ? -5 : 0));
  const y = Math.round(cy + bob);
  const limbsOff = !isNeo && pose === 'limbs_off';

  shadow(ctx, x, cy + 34, isNeo ? 25 : 17, 4.5, 0.46);

  if (isNeo) {
    softHalo(ctx, x, y, 40, 'rgba(255, 64, 152, 0.28)');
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

  const b = new PixelBuf(96, 86);
  const ox = 48;
  const oy = 48;

  // Giant angular NEO wings
  if (isNeo) {
    for (let i = 0; i < 4; i++) {
      const ang = i * 7;
      b.line(ox - 6, oy - 6, ox - 42 + i * 5, oy - 30 + ang * 1.4, i % 2 === 0 ? CHAR.mettaton.pink : '#a81f6e', 5);
      b.line(ox + 6, oy - 6, ox + 42 - i * 5, oy - 30 + ang * 1.4, i % 2 === 0 ? CHAR.mettaton.pink : '#a81f6e', 5);
    }
  }

  // Long glamorous legs & high heeled boots
  if (!limbsOff) {
    b.poly([[ox - 7, oy + 7], [ox - 2, oy + 7], [ox - 6, oy + 29], [ox - 12, oy + 29]], CHAR.mettaton.pink);
    b.poly([[ox + 2, oy + 7], [ox + 7, oy + 7], [ox + 12, oy + 29], [ox + 6, oy + 29]], CHAR.mettaton.pink);
    b.rect(ox - 12, oy + 24, 6, 8, CHAR.mettaton.dark);
    b.rect(ox + 6, oy + 24, 6, 8, CHAR.mettaton.dark);
    b.rect(ox - 14, oy + 29, 8, 3, CHAR.mettaton.dark);
    b.rect(ox + 6, oy + 29, 8, 3, CHAR.mettaton.dark);
  }

  // Sculpted hourglass armor torso
  b.poly([
    [ox - 16, oy - 13],
    [ox + 16, oy - 13],
    [ox + 8, oy + 8],
    [ox - 8, oy + 8],
  ], CHAR.mettaton.pink);
  b.poly([[ox - 13, oy - 11], [ox - 6, oy - 11], [ox - 6, oy + 6], [ox - 9, oy + 6]], CHAR.mettaton.pinkHi);
  b.poly([[ox + 6, oy - 11], [ox + 13, oy - 11], [ox + 9, oy + 6], [ox + 6, oy + 6]], CHAR.mettaton.pinkShade);
  // Central dark panel
  b.rect(ox - 6, oy - 9, 12, 14, CHAR.mettaton.dark);

  // Arms or NEO arm cannon
  if (isNeo) {
    b.rect(ox + 12, oy - 10, 22, 9, CHAR.mettaton.dark);
    b.rect(ox + 14, oy - 8, 17, 3, CHAR.mettaton.pink);
    b.rect(ox + 30, oy - 9, 3, 7, CHAR.mettaton.pinkHi);
    b.line(ox - 14, oy - 10, ox - 23, oy + 4, CHAR.mettaton.metal, 4);
  } else if (!limbsOff) {
    b.line(ox - 14, oy - 10, ox - 24, oy + 4, CHAR.mettaton.metal, 4);
    b.line(ox + 14, oy - 10, ox + 25, oy - 17, CHAR.mettaton.metal, 4);
    b.ellipse(ox + 26, oy - 18, 2.5, 2.5, CHAR.mettaton.skin);
  }

  // Head & sweeping dramatic hair over one eye
  b.ellipse(ox, oy - 24, 9, 9.5, CHAR.mettaton.skin);
  b.poly([
    [ox - 10, oy - 34],
    [ox + 10, oy - 34],
    [ox + 11, oy - 15],
    [ox + 7, oy - 15],
    [ox + 6, oy - 27],
    [ox - 1, oy - 28],
    [ox - 2, oy - 16],
    [ox - 11, oy - 18],
  ], CHAR.mettaton.hair);
  b.rect(ox - 7, oy - 32, 8, 2, CHAR.mettaton.hairHi);

  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  drawHeartPx(ctx, x, y - 2, isNeo ? '#ff2952' : '#ff66cc', '#ffffff', 1);
  if (Math.sin(t * 9) > 0.2) drawSparkle(ctx, x, y - 2, '#fff', 2);
  if (isNeo) softHalo(ctx, x + 34, y - 5, 13, 'rgba(255, 80, 120, 0.58)');
  else if (!limbsOff) drawSparkle(ctx, x + 26, y - 19, '#ffe44d', 2);

  // One glamorous glowing eye
  rect(ctx, x + 1, y - 25, 5, 3, isNeo ? '#ff334d' : CHAR.mettaton.pink);
  px(ctx, x + 3, y - 24, '#ffffff');
}

function drawMuffetBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, spare: boolean): void {
  const bob = Math.round(Math.sin(t * 3.8) * 1.8);
  const x = Math.round(cx + (hurt ? -5 : 0));
  const y = Math.round(cy + bob);

  shadow(ctx, x, cy + 33, 18, 4, 0.42);
  const b = new PixelBuf(76, 80);
  const ox = 38;
  const oy = 46;

  // 6 articulated slender spider arms (middle pair holding dainty teacup!)
  const armWave = Math.round(Math.sin(t * 4.5) * 1.5);
  // Upper pair
  b.line(ox - 7, oy - 7, ox - 20, oy - 16 + armWave, '#c79cf2', 2);
  b.line(ox + 7, oy - 7, ox + 20, oy - 16 - armWave, '#c79cf2', 2);
  // Middle pair
  b.line(ox - 8, oy - 2, ox - 24, oy - 2 - armWave, '#c79cf2', 2);
  b.line(ox + 8, oy - 2, ox + 24, oy - 2 + armWave, '#c79cf2', 2);
  // Lower pair resting near waist
  b.line(ox - 7, oy + 4, ox - 20, oy + 12 + armWave, '#a87bd9', 2);
  b.line(ox + 7, oy + 4, ox + 20, oy + 12 - armWave, '#a87bd9', 2);

  // Cute pink porcelain teacup in left middle hand
  b.rect(ox - 27, oy - 7 - armWave, 6, 5, '#ff85b8');
  b.rect(ox - 26, oy - 6 - armWave, 4, 1, '#fff0f7');

  // Slender spider legs & tiny purple boots
  b.rect(ox - 6, oy + 16, 3, 12, '#3d2252');
  b.rect(ox + 3, oy + 16, 3, 12, '#3d2252');
  b.ellipse(ox - 6, oy + 29, 3.8, 2.2, '#241333');
  b.ellipse(ox + 6, oy + 29, 3.8, 2.2, '#241333');

  // Flared baker dress & puffed maroon bloomers
  b.ellipse(ox, oy + 12, 13.5, 7.5, '#6e214d');
  b.poly([[ox - 10, oy + 14], [ox + 10, oy + 14], [ox + 12, oy + 18], [ox - 12, oy + 18]], '#a83c72');
  // Stripe folds
  b.rect(ox - 6, oy + 7, 2, 10, '#4f1536');
  b.rect(ox + 4, oy + 7, 2, 10, '#4f1536');
  // Fitted bodice & white lace bow
  b.poly([[ox - 8, oy - 9], [ox + 8, oy - 9], [ox + 6, oy + 7], [ox - 6, oy + 7]], '#8a2d5e');
  b.rect(ox - 4, oy - 8, 8, 3, '#fff0f8');
  b.rect(ox - 6, oy - 7, 2, 2, '#ff4d88');
  b.rect(ox + 4, oy - 7, 2, 2, '#ff4d88');

  // Twin hair buns & ribbons!
  b.ellipse(ox - 14, oy - 24, 6, 6.2, '#2a163b');
  b.ellipse(ox + 14, oy - 24, 6, 6.2, '#2a163b');
  b.rect(ox - 13, oy - 29, 4, 2, '#d93870');
  b.rect(ox + 9, oy - 29, 4, 2, '#d93870');

  // Lavender head & dark hair cap
  b.ellipse(ox, oy - 20, 10, 9.2, '#c79cf2');
  b.poly([
    [ox - 10, oy - 22],
    [ox - 9, oy - 29],
    [ox + 9, oy - 29],
    [ox + 10, oy - 22],
    [ox + 5, oy - 24],
    [ox, oy - 26],
    [ox - 5, oy - 24],
  ], '#2a163b');

  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  // 5 expressive eyes (classic Muffet!)
  const eyeColor = spare ? '#2a163b' : '#12081c';
  if (hurt) {
    linePx(ctx, x - 6, y - 21, x - 2, y - 18, eyeColor);
    linePx(ctx, x + 6, y - 21, x + 2, y - 18, eyeColor);
  } else {
    // 2 main lower eyes + 3 tiny upper eyes
    rect(ctx, x - 6, y - 20, 3, 3, eyeColor);
    rect(ctx, x + 3, y - 20, 3, 3, eyeColor);
    px(ctx, x - 5, y - 20, '#ffffff');
    px(ctx, x + 4, y - 20, '#ffffff');
    rect(ctx, x - 4, y - 24, 2, 2, eyeColor);
    rect(ctx, x - 1, y - 25, 2, 2, eyeColor);
    rect(ctx, x + 2, y - 24, 2, 2, eyeColor);
  }
  // Mischievous smile with tiny fangs
  linePx(ctx, x - 4, y - 14, x, y - 13, eyeColor);
  linePx(ctx, x, y - 13, x + 4, y - 14, eyeColor);
  px(ctx, x - 3, y - 13, '#ffffff');
  px(ctx, x + 2, y - 13, '#ffffff');
}

function drawAsgoreBoss(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean, pose: string): void {
  const bob = Math.round(Math.sin(t * 1.9) * 1.2);
  const x = Math.round(cx + (hurt ? -4 : 0));
  const y = Math.round(cy + bob);

  shadow(ctx, x, cy + 36, 27, 5, 0.48);

  const b = new PixelBuf(88, 92);
  const ox = 44;
  const oy = 52;

  // Massive billowing royal purple cape (Pepeztyle ref!)
  b.poly([
    [ox - 20, oy - 12],
    [ox + 20, oy - 12],
    [ox + 33, oy + 32],
    [ox + 20, oy + 34],
    [ox - 20, oy + 34],
    [ox - 33, oy + 32],
  ], CHAR.asgore.cape);
  b.poly([[ox - 20, oy - 10], [ox - 11, oy - 10], [ox - 18, oy + 32], [ox - 29, oy + 30]], CHAR.asgore.capeHi);
  b.poly([[ox + 11, oy - 10], [ox + 20, oy - 10], [ox + 29, oy + 30], [ox + 18, oy + 32]], CHAR.asgore.capeShade);
  b.rect(ox - 22, oy + 30, 44, 3, CHAR.asgore.capeShade);

  // Clawed white paws grounded at base
  b.ellipse(ox - 12, oy + 32, 6, 3, CHAR.asgore.fur);
  b.ellipse(ox + 12, oy + 32, 6, 3, CHAR.asgore.fur);
  b.set(ox - 15, oy + 33, CHAR.asgore.furShade);
  b.set(ox + 15, oy + 33, CHAR.asgore.furShade);

  // Heavy gold-trimmed armor torso
  b.poly([
    [ox - 16, oy - 10],
    [ox + 16, oy - 10],
    [ox + 12, oy + 28],
    [ox - 12, oy + 28],
  ], CHAR.asgore.armor);
  b.rect(ox - 12, oy - 8, 8, 22, CHAR.asgore.armorHi);
  b.rect(ox + 5, oy - 8, 7, 22, CHAR.asgore.armorShade);
  // Gold breastplate trim & Delta Rune medallion
  b.rect(ox - 14, oy + 10, 28, 3, CHAR.asgore.crown);
  b.rect(ox - 6, oy - 2, 12, 8, CHAR.asgore.crown);
  b.rect(ox - 4, oy, 8, 4, CHAR.asgore.maneShade);

  // Broad imposing golden-trimmed pauldrons
  b.poly([[ox - 26, oy - 8], [ox - 12, oy - 14], [ox - 11, oy + 3], [ox - 24, oy + 2]], CHAR.asgore.crown);
  b.poly([[ox + 26, oy - 8], [ox + 12, oy - 14], [ox + 11, oy + 3], [ox + 24, oy + 2]], CHAR.asgore.crownShade);

  // Massive flowing golden lion mane & beard
  b.poly([
    [ox - 16, oy - 28],
    [ox, oy - 34],
    [ox + 16, oy - 28],
    [ox + 19, oy - 12],
    [ox + 11, oy - 4],
    [ox, oy - 2],
    [ox - 11, oy - 4],
    [ox - 19, oy - 12],
  ], CHAR.asgore.mane);
  b.line(ox - 13, oy - 25, ox - 15, oy - 10, CHAR.asgore.maneHi, 2);
  b.line(ox + 13, oy - 25, ox + 15, oy - 10, CHAR.asgore.maneShade, 2);

  // Sweeping curved royal horns
  b.poly([[ox - 10, oy - 28], [ox - 20, oy - 39], [ox - 12, oy - 36], [ox - 6, oy - 26]], CHAR.asgore.horn);
  b.poly([[ox + 10, oy - 28], [ox + 20, oy - 39], [ox + 12, oy - 36], [ox + 6, oy - 26]], CHAR.asgore.horn);

  // Crown
  b.rect(ox - 8, oy - 37, 16, 6, CHAR.asgore.crown);
  b.rect(ox - 8, oy - 39, 2, 2, CHAR.asgore.crown);
  b.rect(ox - 1, oy - 40, 2, 3, CHAR.asgore.crown);
  b.rect(ox + 6, oy - 39, 2, 2, CHAR.asgore.crown);
  b.rect(ox - 6, oy - 35, 12, 2, CHAR.asgore.crownShade);

  // Sculpted face & full golden beard
  b.ellipse(ox, oy - 20, 10.8, 9.2, CHAR.asgore.fur);
  b.poly([[ox - 9, oy - 15], [ox + 9, oy - 15], [ox + 7, oy - 6], [ox, oy - 4], [ox - 7, oy - 6]], CHAR.asgore.mane);
  b.rect(ox - 6, oy - 13, 12, 2, CHAR.asgore.maneHi);

  // Crimson royal trident gripped diagonally across torso with crisp symmetrical prongs
  const trSway = pose === 'sad' || pose === 'hesitant' ? 3 : Math.round(Math.sin(t * 2.1) * 1.4);
  b.line(ox - 34, oy + 28 + trSway, ox + 26, oy - 24 + trSway, CHAR.asgore.trident, 2);
  // Crossbar + 3 sharp glowing prongs
  b.line(ox + 21, oy - 28 + trSway, ox + 29, oy - 20 + trSway, CHAR.asgore.trident, 2);
  b.line(ox + 22, oy - 27 + trSway, ox + 32, oy - 36 + trSway, CHAR.asgore.trident, 2);
  b.line(ox + 25, oy - 24 + trSway, ox + 37, oy - 33 + trSway, CHAR.asgore.tridentGlow, 2);
  b.line(ox + 28, oy - 21 + trSway, ox + 36, oy - 27 + trSway, CHAR.asgore.trident, 2);

  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  drawSparkle(ctx, x + 36, y - 30 + trSway, CHAR.asgore.tridentGlow, 3);

  if (pose === 'sad' || pose === 'hesitant') {
    rect(ctx, x - 6, y - 22, 4, 1, OUTLINE.battle);
    rect(ctx, x + 2, y - 22, 4, 1, OUTLINE.battle);
  } else {
    const aBlink = Math.sin(t * 0.9) > 0.972;
    if (aBlink) {
      rect(ctx, x - 6, y - 22, 4, 1, OUTLINE.battle);
      rect(ctx, x + 2, y - 22, 4, 1, OUTLINE.battle);
    } else {
      rect(ctx, x - 6, y - 23, 4, 3, '#1f1310');
      rect(ctx, x + 2, y - 23, 4, 3, '#1f1310');
      px(ctx, x - 4, y - 22, '#ff7733');
      px(ctx, x + 4, y - 22, '#ff7733');
    }
  }
}

function drawOmegaFlowey(ctx: Ctx, cx: number, cy: number, t: number, hurt: boolean): void {
  const x = Math.round(cx + (hurt ? Math.sin(t * 70) * 4 : 0));
  const y = Math.round(cy);
  const pulse = Math.round(Math.sin(t * 3.8) * 1.5);

  softHalo(ctx, x, y, 54, 'rgba(200, 30, 60, 0.30)');

  // Menacing organic vines & mechanical pipes radiating behind
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const sw = Math.round(Math.sin(t * 3 + i) * 4);
    linePx(ctx, x + i * 7, y + 6, x + i * 18 + sw, y - 28 + Math.abs(i) * 4, OUTLINE.battle, 7);
    linePx(ctx, x + i * 7, y + 6, x + i * 18 + sw, y - 28 + Math.abs(i) * 4, i % 2 === 0 ? '#2f7a3d' : '#4a4e5c', 4);
    linePx(ctx, x + i * 7, y + 6, x + i * 18 + sw, y - 28 + Math.abs(i) * 4, i % 2 === 0 ? '#50ad5c' : '#73798c', 1);
  }

  // Jagged horror petal halo behind TV head
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + t * 0.18;
    drawPoly(ctx, [
      [x + Math.cos(a) * 24, y - 14 + Math.sin(a) * 18],
      [x + Math.cos(a + 0.36) * 43, y - 14 + Math.sin(a + 0.36) * 30],
      [x + Math.cos(a - 0.36) * 41, y - 14 + Math.sin(a - 0.36) * 28],
    ], i % 2 === 0 ? '#6e1930' : '#4a3614', OUTLINE.battle);
  }

  const b = new PixelBuf(76, 80);
  const ox = 38;
  const oy = 40;

  // Massive CRT TV head
  b.rect(ox - 29, oy - 34, 58, 36, '#363b47');
  b.rect(ox - 28, oy - 33, 56, 3, '#5c6375');
  // Antenna horns
  b.line(ox - 10, oy - 34, ox - 20, oy - 42, '#5c6375', 2);
  b.line(ox + 10, oy - 34, ox + 20, oy - 42, '#5c6375', 2);
  // Dark screen recess
  b.rect(ox - 24, oy - 29, 48, 26, Math.sin(t * 24) > 0 ? '#182b2e' : '#241428');

  // Monstrous gaping lower plant maw
  b.ellipse(ox, oy + 14 + pulse, 25, 16, '#2b6b33');
  b.ellipse(ox, oy + 12 + pulse, 20, 12, '#12050a');
  // Jagged rows of fangs
  for (let i = -3; i <= 3; i++) {
    b.poly([[ox + i * 5 - 2, oy + 2 + pulse], [ox + i * 5 + 2, oy + 2 + pulse], [ox + i * 5, oy + 9 + pulse]], '#fff8e0');
    b.poly([[ox + i * 5 - 2, oy + 22 + pulse], [ox + i * 5 + 2, oy + 22 + pulse], [ox + i * 5, oy + 15 + pulse]], '#fff8e0');
  }

  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  // Bloodshot glowing TV eyes & maniacal grin
  rect(ctx, x - 18, y - 23, 12, 9, '#ff2640');
  rect(ctx, x + 6, y - 23, 12, 9, '#ff2640');
  rect(ctx, x - 14, y - 20, 4, 4, '#fff07a');
  rect(ctx, x + 10, y - 20, 4, 4, '#fff07a');
  rect(ctx, x - 18, y - 10, 36, 5, '#ffffff');
  for (let i = 0; i < 8; i++) rect(ctx, x - 16 + i * 4.5, y - 9, 1, 4, '#09050a');
}

function drawAsrielBoss(ctx: Ctx, cx: number, cy: number, t: number, pose: string): void {
  const float = Math.round(Math.sin(t * 2.8) * 3.5);
  const x = Math.round(cx);
  const y = Math.round(cy + float);

  if (pose === 'saved') {
    shadow(ctx, x, cy + 29, 13, 3.2, 0.38);
    const b = new PixelBuf(48, 56);
    const ox = 24;
    const oy = 30;
    // Feet
    b.rect(ox - 6, oy + 17, 5, 5, '#2b2438');
    b.rect(ox + 1, oy + 17, 5, 5, '#2b2438');
    // Green & yellow striped sweater with arms!
    b.rect(ox - 9, oy + 1, 18, 16, CHAR.asriel.sweater);
    b.rect(ox - 9, oy + 7, 18, 4, CHAR.asriel.sweaterStripe);
    b.rect(ox - 13, oy + 2, 4, 10, CHAR.asriel.sweater);
    b.rect(ox + 9, oy + 2, 4, 10, CHAR.asriel.sweater);
    b.ellipse(ox - 11, oy + 13, 2.5, 2.4, CHAR.asriel.fur);
    b.ellipse(ox + 11, oy + 13, 2.5, 2.4, CHAR.asriel.fur);
    // Floppy ears & gentle kid goat head
    b.ellipse(ox - 11, oy - 9, 3.6, 8.5, CHAR.asriel.furShade);
    b.ellipse(ox + 11, oy - 9, 3.6, 8.5, CHAR.asriel.furShade);
    b.ellipse(ox, oy - 10, 10.5, 9.6, CHAR.asriel.fur);
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy, 1);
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

  const b = new PixelBuf(68, 86);
  const ox = 34;
  const oy = 46;
  // Flowing divine robe & Delta Rune mantle
  b.poly([
    [ox - 14, oy - 9],
    [ox + 14, oy - 9],
    [ox + 21, oy + 29],
    [ox, oy + 36],
    [ox - 21, oy + 29],
  ], CHAR.asriel.robe);
  b.poly([[ox - 8, oy - 9], [ox + 8, oy - 9], [ox + 6, oy + 25], [ox - 6, oy + 25]], '#140e24');
  b.rect(ox - 15, oy - 10, 30, 5, CHAR.asriel.robeLight);
  b.rect(ox - 6, oy - 4, 12, 5, CHAR.asriel.gold);
  // Sweeping noble horns
  b.poly([[ox - 8, oy - 25], [ox - 18, oy - 38], [ox - 9, oy - 33], [ox - 4, oy - 26]], '#e8dcc2');
  b.poly([[ox + 8, oy - 25], [ox + 18, oy - 38], [ox + 9, oy - 33], [ox + 4, oy - 26]], '#e8dcc2');
  // Ears & head
  b.ellipse(ox - 11, oy - 16, 4, 9.2, CHAR.asriel.furShade);
  b.ellipse(ox + 11, oy - 16, 4, 9.2, CHAR.asriel.furShade);
  b.ellipse(ox, oy - 19, 10.6, 9.8, CHAR.asriel.fur);
  b.outline(OUTLINE.battle);
  b.blit(ctx, x - ox, y - oy, 1);

  drawSparkle(ctx, x, y + 7, '#ffe44d', 2);
  // Classic cheek marks & glowing God of Hyperdeath eyes
  rect(ctx, x - 7, y - 16, 1, 5, '#0c0814');
  rect(ctx, x + 6, y - 16, 1, 5, '#0c0814');
  rect(ctx, x - 7, y - 20, 4, 4, '#1a1126');
  rect(ctx, x + 3, y - 20, 4, 4, '#1a1126');
  rect(ctx, x - 7, y - 22, 4, 2, '#ff77e6');
  rect(ctx, x + 3, y - 22, 4, 2, '#59e8ff');
  rect(ctx, x - 4, y - 13, 8, 1, OUTLINE.battle);
}

function drawFloweyTutorial(ctx: Ctx, cx: number, cy: number, t: number, pose: string): void {
  const sway = Math.round(Math.sin(t * 3.5) * 1.5);
  const x = Math.round(cx + sway);
  const y = Math.round(cy);
  shadow(ctx, cx, cy + 31, 11, 3, 0.36);

  const b = new PixelBuf(62, 68);
  const ox = 31;
  const oy = 34;

  // Curved stem & shaded leaves
  b.poly([[ox - 2, oy + 7], [ox + 2, oy + 7], [ox + 3, oy + 29], [ox - 3, oy + 29]], CHAR.flowey.stem);
  b.rect(ox - 1, oy + 9, 2, 18, CHAR.flowey.stemLight);
  b.ellipse(ox - 9, oy + 27, 6.5, 3, CHAR.flowey.stemDark);
  b.ellipse(ox + 9, oy + 27, 6.5, 3, CHAR.flowey.stemDark);

  // Six lush shaded golden petals (76943 ref!)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.sin(t * 1.5) * 0.05;
    const px_ = ox + sway + Math.cos(a) * 15;
    const py_ = oy - 4 + Math.sin(a) * 14;
    b.ellipse(px_, py_, 9.2, 8.8, CHAR.flowey.petal);
    b.ellipse(px_ - 1, py_ - 2, 4.5, 4, CHAR.flowey.petalHi);
  }
  b.ellipse(ox + sway, oy - 4, 12.2, 11.2, CHAR.flowey.face);
  b.rect(ox + sway - 8, oy + 3, 16, 2, CHAR.flowey.faceShade);

  b.outline(OUTLINE.battle);
  b.blit(ctx, cx - ox, cy - oy, 1);

  if (pose === 'wicked') {
    rect(ctx, x - 7, y - 9, 4, 7, '#080308');
    rect(ctx, x + 3, y - 9, 4, 7, '#080308');
    px(ctx, x - 5, y - 6, '#ffe44d');
    px(ctx, x + 5, y - 6, '#ffe44d');
    rect(ctx, x - 8, y + 1, 16, 5, '#080308');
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
    shadow(ctx, x, cy + 25, 18, 4, 0.38);
    const b = new PixelBuf(56, 50);
    const ox = 28;
    const oy = 26;
    b.ellipse(ox - 14, oy + 14, 7.5, 5, isFinal ? '#4a3d5c' : '#d6dae6');
    b.ellipse(ox + 14, oy + 14, 7.5, 5, isFinal ? '#4a3d5c' : '#d6dae6');
    b.ellipse(ox, oy + 4, 17.5, 14.5, isFinal ? '#edeaf5' : '#f7f8fc');
    b.rect(ox - 11, oy + 11, 22, 4, isFinal ? '#b89de0' : '#d4d9e6');
    b.ellipse(ox - 7, oy - 6, 4.5, 4.5, '#ffffff');
    b.ellipse(ox + 7, oy - 6, 4.5, 4.5, '#ffffff');
    if (isFinal) {
      b.rect(ox - 18, oy + 2, 6, 11, '#3d2852');
      b.rect(ox + 12, oy + 2, 6, 11, '#3d2852');
    }
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy, 1);
    rect(ctx, x - 8, y - 7, 3, 3, isFinal ? '#ff9944' : OUTLINE.battle);
    rect(ctx, x + 5, y - 7, 3, 3, isFinal ? '#ff9944' : OUTLINE.battle);
    rect(ctx, x - 8, y + 4, 16, 2, OUTLINE.battle);
    px(ctx, x - 9, y + 3, OUTLINE.battle);
    px(ctx, x + 8, y + 3, OUTLINE.battle);
    return true;
  }

  if (id === 'napstablook') {
    const fl = Math.round(Math.sin(t * 2.5) * 3);
    const ny = cy + fl;
    const b = new PixelBuf(44, 62);
    const ox = 22;
    const oy = 36;
    b.ellipse(ox, oy - 6, 13, 14, '#f2f4fa');
    b.rect(ox - 13, oy - 5, 26, 20, '#f2f4fa');
    b.ellipse(ox - 9, oy + 15, 4.5, 4, '#f2f4fa');
    b.ellipse(ox, oy + 15, 4.5, 4, '#f2f4fa');
    b.ellipse(ox + 9, oy + 15, 4.5, 4, '#f2f4fa');
    b.rect(ox - 10, oy - 2, 4, 14, '#dfe4f2');
    if (spare) {
      b.rect(ox - 10, oy - 21, 20, 4, '#241e33');
      b.rect(ox - 6, oy - 33, 12, 13, '#332a47');
      b.rect(ox - 5, oy - 24, 10, 2, '#f5d24e');
    }
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, ny - oy, 1);
    rect(ctx, x - 7, ny - 9, 4, 4, OUTLINE.battle);
    rect(ctx, x + 3, ny - 9, 4, 4, OUTLINE.battle);
    rect(ctx, x - 7, ny - 4, 2, 7, '#75d4ff');
    rect(ctx, x + 5, ny - 4, 2, 7, '#75d4ff');
    rect(ctx, x - 4, ny + 2, 8, 2, OUTLINE.battle);
    return true;
  }

  if (id === 'dummy') {
    shadow(ctx, x, cy + 28, 12, 3, 0.36);
    const b = new PixelBuf(40, 62);
    const ox = 20;
    const oy = 32;
    b.rect(ox - 2, oy + 14, 4, 14, '#8a6b48');
    b.rect(ox - 10, oy + 26, 20, 3, '#6e5234');
    b.ellipse(ox, oy + 4, 10, 12, '#cbb48e');
    b.ellipse(ox, oy - 14, 8, 9, '#d6c19c');
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy, 1);
    rect(ctx, x - 4, y - 16, 2, 3, OUTLINE.battle);
    rect(ctx, x + 2, y - 16, 2, 3, OUTLINE.battle);
    rect(ctx, x - 3, y - 10, 6, 1, OUTLINE.battle);
    return true;
  }

  if (id === 'whimsun') {
    const fl = Math.round(Math.sin(t * 9) * 3);
    const b = new PixelBuf(56, 48);
    const ox = 28;
    const oy = 24;
    b.poly([[ox - 6, oy - 4], [ox - 22, oy - 10 + fl], [ox - 19, oy + 8 + fl], [ox - 5, oy + 4]], '#e8edf7');
    b.poly([[ox + 6, oy - 4], [ox + 22, oy - 10 + fl], [ox + 19, oy + 8 + fl], [ox + 5, oy + 4]], '#e8edf7');
    b.ellipse(ox, oy, 7, 10, '#fcfaff');
    b.line(ox - 3, oy - 10, ox - 6, oy - 16, '#cfd6e8');
    b.line(ox + 3, oy - 10, ox + 6, oy - 16, '#cfd6e8');
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy - 4, 1);
    rect(ctx, x - 3, y - 6, 2, 2, OUTLINE.battle);
    rect(ctx, x + 1, y - 6, 2, 2, OUTLINE.battle);
    return true;
  }

  if (id === 'moldsmal') {
    const sq = Math.round(Math.sin(t * 4) * 2);
    shadow(ctx, x, cy + 20, 15, 3.5, 0.36);
    const b = new PixelBuf(44, 40);
    const ox = 22;
    const oy = 22;
    b.ellipse(ox, oy + 6 - sq * 0.4, 16 + sq * 0.5, 11 - sq * 0.5, '#cbd4e6');
    b.ellipse(ox - 4, oy + 2, 7, 4, '#eef3fc');
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy, 1);
    px(ctx, x - 5, y + 6, OUTLINE.battle);
    px(ctx, x + 4, y + 6, OUTLINE.battle);
    return true;
  }

  if (id === 'snowdrake' || id === 'chilldrake') {
    const icy = id === 'chilldrake';
    shadow(ctx, x, cy + 28, 15, 4, 0.38);
    const b = new PixelBuf(52, 60);
    const ox = 26;
    const oy = 32;
    b.rect(ox - 7, oy + 16, 4, 10, '#f5b849');
    b.rect(ox + 3, oy + 16, 4, 10, '#f5b849');
    b.ellipse(ox, oy + 6, 12, 12, icy ? '#d8efff' : '#f2f6ff');
    b.ellipse(ox, oy - 10, 10, 9, icy ? '#b8e0ff' : '#dce8ff');
    if (icy) {
      b.rect(ox - 10, oy - 14, 20, 4, '#1b1d2e');
    }
    // Crest feathers
    b.poly([[ox - 4, oy - 19], [ox, oy - 26], [ox + 4, oy - 19]], icy ? '#63c5ff' : '#85a3ff');
    // Beak
    b.poly([[ox - 5, oy - 10], [ox + 5, oy - 10], [ox, oy - 5]], '#f5b849');
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy, 1);
    rect(ctx, x - 5, y - 13, 2, 2, OUTLINE.battle);
    rect(ctx, x + 3, y - 13, 2, 2, OUTLINE.battle);
    return true;
  }

  if (id === 'icecap') {
    shadow(ctx, x, cy + 28, 13, 3.5, 0.36);
    const b = new PixelBuf(44, 58);
    const ox = 22;
    const oy = 32;
    b.rect(ox - 6, oy + 14, 4, 11, '#a9e6ff');
    b.rect(ox + 2, oy + 14, 4, 11, '#a9e6ff');
    b.ellipse(ox, oy + 4, 11, 12, '#75c2f0');
    b.poly([[ox - 12, oy - 4], [ox, oy - 24], [ox + 12, oy - 4]], '#d8f4ff');
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy, 1);
    rect(ctx, x - 5, y + 1, 3, 2, OUTLINE.battle);
    rect(ctx, x + 2, y + 1, 3, 2, OUTLINE.battle);
    return true;
  }

  if (id === 'doggo' || id === 'lesser_dog' || id === 'greater_dog') {
    const big = id === 'greater_dog';
    shadow(ctx, x, cy + 29, big ? 21 : 15, 4, 0.40);
    const b = new PixelBuf(64, 68);
    const ox = 32;
    const oy = 38;
    const bw = big ? 17 : 11;
    const bh = big ? 18 : 13;
    b.rect(ox - 7, oy + 14, 5, 11, '#d8dee8');
    b.rect(ox + 2, oy + 14, 5, 11, '#d8dee8');
    b.ellipse(ox, oy + 2, bw, bh, big ? '#9aa4ba' : '#cbd2e0');
    b.ellipse(ox, oy - (big ? 16 : 13), 10, 9, '#fcfdff');
    // Dog ears
    b.poly([[ox - 9, oy - 19], [ox - 11, oy - 29], [ox - 4, oy - 22]], '#e6eaf2');
    b.poly([[ox + 9, oy - 19], [ox + 11, oy - 29], [ox + 4, oy - 22]], '#e6eaf2');
    b.outline(OUTLINE.battle);
    b.blit(ctx, x - ox, y - oy, 1);
    const ey = y - (big ? 17 : 14);
    rect(ctx, x - 5, ey, 2, 2, OUTLINE.battle);
    rect(ctx, x + 3, ey, 2, 2, OUTLINE.battle);
    rect(ctx, x - 2, ey + 3, 4, 2, OUTLINE.battle);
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
    case 'muffet_boss':
      drawMuffetBoss(ctx, cx, cy, t, hurt, spareable);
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
