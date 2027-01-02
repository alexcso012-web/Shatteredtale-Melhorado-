/**
 * Shatteredtale V7.2 — Remastered Hand-Crafted Pixel-Art Overworld Sprites.
 *
 * Uses `PixelBuf` composite 1px tinted outlines (inspired by classic Undertale/SNES
 * RPG sprite sheets and the attached character references) with:
 * - Authentic height & proportion hierarchy anchored to exact original feet baselines
 * - True 4-direction silhouettes (down / up / left / right) with profile snouts & crests
 * - Smooth alternating walk cycles, swinging arms, tail/scarf/ponytail physics & blinks
 * - Rich multi-tone shading ramps & clean plum/umber/navy tinted outlines
 * - Zero boxy rectangle artifacts or misaligned feet
 */
import { CHAR, OUTLINE } from './palette';
import {
  Ctx,
  drawSparkle,
  ellipsePx,
  PixelBuf,
  shadow,
} from './pixel';

export type Dir = 'down' | 'up' | 'left' | 'right';

function safeTime(t: number): number {
  return Number.isFinite(t) ? t : 0;
}

function getStride(walkPhase: number, freq = 8): -1 | 0 | 1 {
  if (Math.abs(walkPhase) <= 0.02) return 0;
  const s = Math.sin(walkPhase * freq);
  return s > 0.25 ? 1 : s < -0.25 ? -1 : 0;
}

// ---------------------------------------------------------------------------
// 1. FRISK (Baseline child protagonist — 17px tall, feet at y+16)
// Reference: SmallpryV & shaded RPG bob-hair Frisk sheets
// ---------------------------------------------------------------------------
export function drawFrisk(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const step = getStride(walkPhase, 8);
  const bob = step !== 0 ? -1 : 0;
  const b = new PixelBuf(20, 22); // offset: (2, 4) -> local (x+2, y+4)

  const out = '#271429';
  const hDark = '#3f2014';
  const hMid = '#6b3822';
  const hHi = '#a15d37';
  const skin = '#f5be78';
  const skinSh = '#d49450';
  const blue = '#3a74d6';
  const blueSh = '#244d9e';
  const mag = '#d94fa0';
  const magSh = '#a63375';
  const pants = '#2c3d7a';
  const pantsSh = '#1e2854';
  const boot = '#5c311c';

  shadow(ctx, rx + 8, ry + 16, 5.5, 2, 0.36);

  // Feet & legs (base y = 19 in buf -> ry + 15..16)
  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;
    // Back leg
    b.rect(9 - step * f, 15, 2, 3, pantsSh);
    b.rect(9 - step * f + (f > 0 ? 0 : -1), 18, 3, 2, '#3d2014');
    // Front leg
    b.rect(9 + step * f, 15, 2, 3, pants);
    b.rect(9 + step * f + (f > 0 ? 0 : -1), 18, 3, 2, boot);
  } else {
    const lLift = step === 1 ? -1 : 0;
    const rLift = step === -1 ? -1 : 0;
    b.rect(7, 15 + lLift, 2, 3, pants);
    b.rect(6, 18 + lLift, 3, 2, boot);
    b.rect(11, 15 + rLift, 2, 3, pants);
    b.rect(11, 18 + rLift, 3, 2, boot);
  }

  // Torso (blue sweater with crisp magenta double stripes & shade)
  const ty = 10 + bob;
  if (dir === 'left' || dir === 'right') {
    b.rect(7, ty, 6, 5, blue);
    b.rect(7, ty + 2, 6, 1, mag);
    b.rect(7, ty + 4, 6, 1, magSh);
    b.rect(dir === 'right' ? 7 : 11, ty, 2, 5, blueSh);
    // Swinging arm in profile
    const swing = step * (dir === 'right' ? -1 : 1);
    b.rect(9 + swing, ty + 1, 2, 3, blue);
    b.set(9 + swing, ty + 4, skin);
  } else {
    b.rect(6, ty, 8, 5, blue);
    b.rect(6, ty + 2, 8, 1, mag);
    b.rect(6, ty + 4, 8, 1, blueSh);
    b.rect(7, ty + 3, 6, 1, magSh);
    // Swinging arms
    const lA = step === -1 ? 1 : 0;
    const rA = step === 1 ? 1 : 0;
    b.rect(4, ty + lA, 2, 3, blue);
    b.rect(4, ty + 3 + lA, 2, 1, skin);
    b.rect(14, ty + rA, 2, 3, blueSh);
    b.rect(14, ty + 3 + rA, 2, 1, skinSh);
  }

  // Head & voluminous shaded bob hair
  const hy = 3 + bob;
  if (dir === 'up') {
    b.ellipse(10, hy + 4, 5, 4, hMid);
    b.rect(5, hy + 3, 10, 4, hMid);
    b.rect(5, hy + 6, 10, 2, hDark);
    b.rect(7, hy + 1, 5, 1, hHi);
    b.set(9, hy, hMid); // tiny crown tuft
  } else if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    b.ellipse(10, hy + 4, 4.5, 4, skin);
    b.rect(r ? 5 : 10, hy + 1, 5, 6, hMid);
    b.rect(r ? 4 : 13, hy + 3, 3, 4, hDark);
    b.rect(6, hy, 8, 3, hMid);
    b.rect(r ? 8 : 7, hy + 1, 4, 1, hHi);
    b.set(10, hy - 1, hMid);
    // Closed peaceful Frisk eye & warm cheek shade
    b.rect(r ? 12 : 6, hy + 4, 2, 1, out);
    b.set(r ? 13 : 6, hy + 6, skinSh);
  } else {
    b.ellipse(10, hy + 4, 4.8, 3.8, skin);
    b.rect(7, hy + 7, 6, 1, skinSh);
    // Fluffy layered bob hair
    b.rect(5, hy, 10, 3, hMid);
    b.rect(4, hy + 2, 3, 5, hMid);
    b.rect(13, hy + 2, 3, 5, hMid);
    b.set(4, hy + 7, hDark);
    b.set(15, hy + 7, hDark);
    b.rect(6, hy + 2, 2, 1, hDark);
    b.rect(12, hy + 2, 2, 1, hDark);
    b.rect(7, hy + 1, 5, 1, hHi);
    b.set(9, hy - 1, hMid);
    // Signature calm closed eyes
    b.rect(7, hy + 4, 2, 1, out);
    b.rect(11, hy + 4, 2, 1, out);
    b.set(9, hy + 6, skinSh);
  }

  b.outline(out);
  b.blit(ctx, rx - 2, ry - 4, 1);
}

// ---------------------------------------------------------------------------
// 2. CHARA (EXACT SAME 17px child height as Frisk! Feet at y+20 -> starts y+3)
// ---------------------------------------------------------------------------
export function drawChara(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const step = getStride(walkPhase, 8);
  const bob = step !== 0 ? -1 : 0;
  const b = new PixelBuf(20, 22);

  const out = '#210e16';
  const hDark = '#3a1f13';
  const hMid = '#633720';
  const hHi = '#945a38';
  const skin = '#f7d8b5';
  const skinSh = '#d4ad88';
  const green = '#38a156';
  const greenSh = '#236e3a';
  const stripe = '#f2e25c';
  const pants = '#4f3324';
  const boot = '#382216';

  shadow(ctx, rx + 8, ry + 20, 5.5, 2, 0.36);

  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;
    b.rect(9 - step * f, 15, 2, 3, '#362116');
    b.rect(9 - step * f + (f > 0 ? 0 : -1), 18, 3, 2, boot);
    b.rect(9 + step * f, 15, 2, 3, pants);
    b.rect(9 + step * f + (f > 0 ? 0 : -1), 18, 3, 2, boot);
  } else {
    const lLift = step === 1 ? -1 : 0;
    const rLift = step === -1 ? -1 : 0;
    b.rect(7, 15 + lLift, 2, 3, pants);
    b.rect(6, 18 + lLift, 3, 2, boot);
    b.rect(11, 15 + rLift, 2, 3, pants);
    b.rect(11, 18 + rLift, 3, 2, boot);
  }

  const ty = 10 + bob;
  if (dir === 'left' || dir === 'right') {
    b.rect(7, ty, 6, 5, green);
    b.rect(7, ty + 2, 6, 2, stripe);
    b.rect(dir === 'right' ? 7 : 11, ty, 2, 5, greenSh);
    const swing = step * (dir === 'right' ? -1 : 1);
    b.rect(9 + swing, ty + 1, 2, 3, green);
    b.set(9 + swing, ty + 4, skin);
  } else {
    b.rect(6, ty, 8, 5, green);
    b.rect(6, ty + 2, 8, 2, stripe);
    b.rect(6, ty + 4, 8, 1, greenSh);
    const lA = step === -1 ? 1 : 0;
    const rA = step === 1 ? 1 : 0;
    b.rect(4, ty + lA, 2, 3, green);
    b.rect(4, ty + 3 + lA, 2, 1, skin);
    b.rect(14, ty + rA, 2, 3, greenSh);
    b.rect(14, ty + 3 + rA, 2, 1, skinSh);
  }

  const hy = 3 + bob;
  if (dir === 'up') {
    b.ellipse(10, hy + 4, 5, 4, hMid);
    b.rect(5, hy + 3, 10, 4, hMid);
    b.rect(5, hy + 6, 10, 2, hDark);
    b.rect(7, hy + 1, 5, 1, hHi);
  } else if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    b.ellipse(10, hy + 4, 4.5, 4, skin);
    b.rect(r ? 5 : 10, hy + 1, 5, 6, hMid);
    b.rect(6, hy, 8, 3, hMid);
    b.rect(r ? 8 : 7, hy + 1, 4, 1, hHi);
    b.rect(r ? 11 : 7, hy + 3, 2, 2, '#691b27');
    b.set(r ? 12 : 7, hy + 5, '#eb869c');
  } else {
    b.ellipse(10, hy + 4, 4.8, 3.8, skin);
    b.rect(7, hy + 7, 6, 1, skinSh);
    b.rect(5, hy, 10, 3, hMid);
    b.rect(4, hy + 2, 3, 5, hMid);
    b.rect(13, hy + 2, 3, 5, hMid);
    b.rect(7, hy + 1, 5, 1, hHi);
    // Open crimson eyes + rosy cheeks
    const glint = Math.sin(safeTime(t) * 2.1) > 0.7;
    b.rect(7, hy + 3, 2, 2, '#6e1624');
    b.rect(11, hy + 3, 2, 2, '#6e1624');
    if (glint) {
      b.set(8, hy + 3, '#ff4d6a');
      b.set(12, hy + 3, '#ff4d6a');
    }
    b.set(6, hy + 5, '#ed899c');
    b.set(13, hy + 5, '#ed899c');
    b.rect(9, hy + 6, 2, 1, '#63292f');
  }

  b.outline(out);
  // Shift down +4 relative to Frisk so feet sit at ry+20 (exact baseline!) and height is IDENTICAL 17px!
  b.blit(ctx, rx - 2, ry, 1);
}

// ---------------------------------------------------------------------------
// 3. TORIEL (Tall gentle goat mother — 27px body / 29px w/ horns, feet y+20)
// Reference: Pepeztyle custom Toriel sheet (Frisk reaches Toriel's waist!)
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 7);
  const bob = step !== 0 ? -1 : 0;
  const b = new PixelBuf(24, 34); // feet at buf y=31 -> ry+20 (offset y = ry-11)

  const out = '#1b0d24';
  const fur = '#faf5ef';
  const furSh = '#d4c6e0';
  const furDp = '#ad9bbf';
  const horn = '#efe0be';
  const robe = '#62359e';
  const robeHi = '#8454c2';
  const robeSh = '#401e70';
  const white = '#f7f3fa';
  const gold = '#f5cb52';

  shadow(ctx, rx + 9, ry + 20, 7.5, 2.5, 0.36);

  // Peeking clawed paws
  const lLift = step === 1 ? -1 : 0;
  const rLift = step === -1 ? -1 : 0;
  b.rect(7, 30 + lLift, 3, 2, fur);
  b.rect(14, 30 + rLift, 3, 2, fur);

  // Flowing royal A-line Delta Rune robe
  const ry0 = 14 + bob;
  b.poly([[7, ry0], [17, ry0], [20, 29], [4, 29]], robe);
  b.rect(6, ry0 + 1, 2, 13, robeHi);
  b.rect(16, ry0 + 1, 2, 13, robeSh);
  b.rect(4, 28, 16, 2, robeSh);
  if (dir !== 'up') {
    if (dir === 'left' || dir === 'right') {
      const f = dir === 'right' ? 1 : -1;
      b.rect(11 + f * 2, ry0, 4, 15, white);
      b.rect(12 + f * 2, ry0 + 4, 2, 2, gold);
      // Graceful side sleeve
      b.rect(9 + f * 1, ry0 + 2, 5, 5, white);
      b.rect(10 + f * 2, ry0 + 6, 3, 2, fur);
    } else {
      b.rect(9, ry0, 6, 15, white);
      // Gold Delta Rune crest
      b.rect(10, ry0 + 4, 4, 1, gold);
      b.set(11, ry0 + 3, gold);
      b.set(12, ry0 + 3, gold);
      b.rect(11, ry0 + 6, 2, 2, gold);
      // Gentle draped white sleeves with clasped paws
      b.rect(4, ry0 + 1, 3, 7, white);
      b.rect(17, ry0 + 1, 3, 7, furSh);
      b.rect(5, ry0 + 7, 3, 2, fur);
      b.rect(16, ry0 + 7, 3, 2, fur);
      b.rect(9, ry0 + 7, 6, 2, furSh);
    }
  } else {
    b.rect(8, ry0 + 2, 8, 11, robeSh);
    b.rect(10, ry0 + 2, 4, 11, robe);
  }

  // Head, floppy drooping goat ears, small cream horns
  const hy = 5 + bob;
  // Horns
  b.rect(7, hy - 3, 2, 3, horn);
  b.rect(15, hy - 3, 2, 3, horn);
  if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    // Ear draped softly back
    b.rect(r ? 6 : 15, hy + 2, 3, 7, furSh);
    b.ellipse(12, hy + 4, 5, 4.5, fur);
    // Gentle snout
    b.rect(r ? 15 : 5, hy + 4, 4, 4, fur);
    b.rect(r ? 15 : 5, hy + 7, 4, 1, furSh);
    const blink = (st + x * 0.07) % 4.3 > 4.18;
    b.rect(r ? 13 : 9, hy + 3, 2, blink ? 1 : 2, CHAR.toriel.eye);
  } else {
    // Long drooping ears flanking head
    b.rect(4, hy + 2, 3, 8, furSh);
    b.rect(17, hy + 2, 3, 8, furSh);
    b.rect(5, hy + 2, 2, 7, fur);
    b.rect(17, hy + 2, 2, 7, fur);
    b.ellipse(12, hy + 4, 5.2, 4.5, fur);
    b.rect(8, hy + 7, 8, 2, furSh);
    if (dir !== 'up') {
      const blink = (st + x * 0.07) % 4.3 > 4.18;
      if (blink) {
        b.rect(9, hy + 4, 2, 1, out);
        b.rect(13, hy + 4, 2, 1, out);
      } else {
        b.rect(9, hy + 3, 2, 2, CHAR.toriel.eye);
        b.rect(13, hy + 3, 2, 2, CHAR.toriel.eye);
        b.set(9, hy + 3, '#fff');
        b.set(13, hy + 3, '#fff');
      }
      b.set(11, hy + 6, furDp);
      b.set(12, hy + 6, furDp);
      b.set(8, hy + 6, CHAR.toriel.blush);
      b.set(15, hy + 6, CHAR.toriel.blush);
    }
  }

  b.outline(out);
  b.blit(ctx, rx - 3, ry - 11, 1);
}

// ---------------------------------------------------------------------------
// 4. ASGORE (Towering massive King — 34px tall, 26px wide, feet y+29)
// Reference: Pepeztyle custom Asgore sheet
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 6);
  const bob = step !== 0 ? -1 : Math.sin(st * 1.9) > 0.55 ? -1 : 0;
  const b = new PixelBuf(30, 38); // feet at buf y=35 -> ry+29 (offset y = ry-6)

  const out = '#190b1f';
  const fur = '#faf3e6';
  const furSh = '#d4c3aa';
  const mane = '#e6b235';
  const maneHi = '#ffdf6b';
  const maneSh = '#a87414';
  const horn = '#ede0c2';
  const crown = '#ffd447';
  const armor = '#e8c456';
  const armorSh = '#a37b1d';
  const cape = '#6b2273';
  const capeHi = '#9c3fa3';
  const capeSh = '#3f1045';

  shadow(ctx, rx + 12, ry + 29, 11.5, 3.2, 0.42);

  // Clawed royal feet peeking below cape
  const lLift = step === 1 ? -1 : 0;
  const rLift = step === -1 ? -1 : 0;
  b.rect(9, 34 + lLift, 4, 2, fur);
  b.rect(17, 34 + rLift, 4, 2, fur);

  // Sweeping broad royal purple cape with deep folds
  const cy = 14 + bob;
  b.poly([[4, cy], [26, cy], [28, 33], [2, 33]], cape);
  b.rect(3, cy + 4, 3, 14, capeHi);
  b.rect(24, cy + 4, 3, 14, capeSh);
  b.rect(3, 32, 24, 2, capeSh);
  b.rect(8, 22, 2, 10, capeSh);
  b.rect(20, 22, 2, 10, capeSh);

  // Golden armor chestplate & pauldrons (when facing front/side)
  if (dir !== 'up') {
    if (dir === 'left' || dir === 'right') {
      const f = dir === 'right' ? 1 : -1;
      b.rect(10 + f * 3, cy, 8, 8, armor);
      b.rect(11 + f * 3, cy + 1, 6, 3, '#ffe885');
      b.rect(10 + f * 3, cy + 8, 8, 6, '#555d7a');
    } else {
      b.rect(8, cy + 1, 14, 18, '#555d7a');
      b.rect(9, cy + 1, 12, 7, armor);
      b.rect(10, cy + 2, 10, 2, '#ffeb94');
      b.rect(12, cy + 8, 6, 5, '#424961');
      b.rect(13, cy + 9, 4, 3, crown);
      b.rect(9, cy + 14, 12, 2, armorSh);
      // Heavy gold shoulder pauldrons
      b.ellipse(7, cy + 2, 4, 3, armor);
      b.ellipse(23, cy + 2, 4, 3, armorSh);
    }
  } else {
    b.rect(6, cy + 2, 18, 18, capeSh);
    b.rect(10, cy + 3, 10, 14, cape);
    b.rect(7, cy, 16, 4, armor);
  }

  // Flowing golden lion mane, beard, curved white horns & golden crown
  const hy = 5 + bob;
  // Curved upward royal goat horns
  b.poly([[8, hy + 1], [6, hy - 4], [8, hy - 5], [10, hy - 2]], horn);
  b.poly([[22, hy + 1], [24, hy - 4], [22, hy - 5], [20, hy - 2]], horn);
  // Golden crown
  b.rect(11, hy - 3, 8, 4, crown);
  b.set(11, hy - 4, maneHi);
  b.set(14, hy - 5, maneHi);
  b.set(15, hy - 5, maneHi);
  b.set(18, hy - 4, maneHi);
  // Thick mane framing head
  b.ellipse(15, hy + 5, 7.8, 6.2, mane);
  b.rect(9, hy + 2, 12, 2, maneHi);
  b.rect(9, hy + 10, 12, 3, maneSh);

  if (dir === 'up') {
    b.poly([[9, hy + 3], [21, hy + 3], [22, hy + 13], [15, hy + 15], [8, hy + 13]], mane);
    b.rect(11, hy + 4, 6, 4, maneHi);
    b.rect(12, hy + 11, 6, 3, maneSh);
  } else {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    b.ellipse(15 + f * 2, hy + 5, 5, 4.5, fur);
    b.rect(11 + f * 2, hy + 9, 8, 4, mane);
    b.rect(12 + f * 2, hy + 8, 6, 1, furSh);
    const blink = (st + x * 0.08 + 0.4) % 5.1 > 4.98;
    if (blink) {
      b.rect(12 + f * 2, hy + 5, 2, 1, out);
      b.rect(16 + f * 2, hy + 5, 2, 1, out);
    } else {
      b.rect(12 + f * 2, hy + 4, 2, 2, out);
      b.rect(16 + f * 2, hy + 4, 2, 2, out);
    }
    b.set(14 + f * 2, hy + 7, '#a88f70');
  }

  b.outline(out);
  b.blit(ctx, rx - 3, ry - 6, 1);
}

// ---------------------------------------------------------------------------
// 5. BLUE NATSUKI (Compact relaxed wolf-hoodie brother — 19px body / 22px w/ ears)
// Reference: Sans battle proportions + Blue wolf ears, tail & cyan eye
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 8);
  const bob = step !== 0 ? -1 : Math.sin(st * 2.4) > 0.5 ? -1 : 0;
  const tailWag = Math.round(Math.sin(st * (step !== 0 ? 10 : 4.2)) * 1.4);
  const b = new PixelBuf(22, 26); // feet at buf y=23 -> ry+18 (offset y = ry-5)

  const out = '#120e24';
  const hair = '#1d1933';
  const hairHi = '#4d4682';
  const skin = '#f5dac9';
  const skinSh = '#cfa993';
  const earIn = '#f0a0b5';
  const jacket = '#3b6cd4';
  const jacketHi = '#6b98f5';
  const jacketSh = '#22448f';
  const hood = '#242a42';
  const shirt = '#f5f7fc';
  const shorts = '#242738';
  const slipper = '#e8ecf7';

  shadow(ctx, rx + 8, ry + 18, 6, 2.2, 0.36);

  // Expressive wolf tail
  if (dir === 'left') {
    b.rect(14, 15 + bob + tailWag, 4, 2, hair);
    b.rect(17, 14 + bob + tailWag, 2, 2, slipper);
  } else if (dir === 'right') {
    b.rect(4, 15 + bob + tailWag, 4, 2, hair);
    b.rect(3, 14 + bob + tailWag, 2, 2, slipper);
  } else if (dir === 'up') {
    b.rect(10 + tailWag, 17 + bob, 3, 3, hair);
    b.rect(10 + tailWag, 19 + bob, 2, 2, slipper);
  } else {
    b.rect(3, 15 + bob + tailWag, 4, 2, hair);
    b.set(3, 15 + bob + tailWag, slipper);
  }

  // Shorts & comfy white slippers/sneakers
  const lLift = step === 1 ? -1 : 0;
  const rLift = step === -1 ? -1 : 0;
  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;
    b.rect(10 - step * f, 18, 3, 3, '#171926');
    b.rect(9 - step * f + f, 21, 4, 2, '#b6bfd6');
    b.rect(10 + step * f, 18, 3, 3, shorts);
    b.rect(9 + step * f + f, 21, 4, 2, slipper);
  } else {
    b.rect(7, 18 + lLift, 3, 3, shorts);
    b.rect(6, 21 + lLift, 4, 2, slipper);
    b.rect(12, 18 + rLift, 3, 3, shorts);
    b.rect(12, 21 + rLift, 4, 2, slipper);
  }

  // Open royal blue hoodie with fluffy hood collar
  const ty = 11 + bob;
  if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    b.rect(7, ty, 8, 7, jacket);
    b.rect(r ? 12 : 7, ty, 3, 7, jacketHi);
    b.rect(r ? 7 : 12, ty + 1, 3, 6, jacketSh);
    b.rect(r ? 11 : 7, ty, 2, 6, shirt);
    b.rect(7, ty - 1, 8, 2, hood);
    b.rect(10, ty + 2, 2, 4, jacketSh); // pocket hand
  } else {
    b.rect(5, ty, 12, 7, jacket);
    b.rect(6, ty + 1, 3, 5, jacketHi);
    b.rect(13, ty + 1, 3, 5, jacketSh);
    b.rect(5, ty - 1, 12, 2, hood);
    if (dir !== 'up') {
      b.rect(9, ty + 1, 4, 6, shirt);
      b.rect(10, ty + 2, 2, 5, '#cfd6e8');
      b.rect(6, ty + 6, 3, 1, '#1a2f63');
      b.rect(13, ty + 6, 3, 1, '#1a2f63');
    } else {
      b.rect(7, ty, 8, 4, hood);
      b.rect(8, ty + 1, 6, 2, '#343c5c');
    }
  }

  // Head + pointed wolf ears with inner pink fluff
  const hy = 3 + bob;
  b.poly([[6, hy + 2], [7, hy - 2], [10, hy + 1]], hair);
  b.set(8, hy, earIn);
  b.poly([[16, hy + 2], [15, hy - 2], [12, hy + 1]], hair);
  b.set(14, hy, earIn);

  if (dir === 'up') {
    b.ellipse(11, hy + 4, 5, 4, hair);
    b.rect(8, hy + 1, 5, 2, hairHi);
  } else if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    b.ellipse(11, hy + 4, 4.6, 3.8, skin);
    b.rect(r ? 6 : 11, hy + 1, 5, 5, hair);
    b.rect(7, hy, 8, 3, hair);
    b.rect(8, hy + 1, 4, 1, hairHi);
    const blink = (st + x * 0.11 + 1.1) % 4.7 > 4.58;
    if (blink) {
      b.rect(r ? 13 : 7, hy + 5, 2, 1, out);
    } else {
      b.rect(r ? 13 : 7, hy + 4, 2, 2, out);
      b.set(r ? 14 : 7, hy + 4, CHAR.blue.eye);
    }
  } else {
    b.ellipse(11, hy + 4, 4.8, 3.9, skin);
    b.rect(8, hy + 7, 6, 1, skinSh);
    b.rect(6, hy, 10, 3, hair);
    b.rect(5, hy + 2, 2, 4, hair);
    b.rect(15, hy + 2, 2, 4, hair);
    b.rect(8, hy + 1, 4, 1, hairHi);
    const blink = (st + x * 0.11 + 1.1) % 4.7 > 4.58;
    if (blink) {
      b.rect(8, hy + 5, 2, 1, out);
      b.rect(12, hy + 5, 2, 1, out);
    } else {
      b.rect(8, hy + 4, 2, 2, out);
      b.rect(12, hy + 4, 2, 2, out);
      b.set(13, hy + 4, CHAR.blue.eye);
      b.set(8, hy + 4, '#fff');
    }
    b.rect(10, hy + 7, 3, 1, out);
  }

  b.outline(out);
  b.blit(ctx, rx - 3, ry - 5, 1);
}

// ---------------------------------------------------------------------------
// 6. ZACK NATSUKI (Tall energetic guardian brother — 24px body / 25px w/ hair!)
// Reference: Pepeztyle custom Papyrus tall armored proportions + Zack's identity
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 8);
  const bob = step !== 0 ? -1 : 0;
  const flutter = Math.round(Math.sin(st * 5.4) * 1.2);
  const b = new PixelBuf(24, 30); // feet at buf y=27 -> ry+18 (offset y = ry-9)

  const out = '#1f1018';
  const hair = '#4a2c1c';
  const hairHi = '#855636';
  const skin = '#f5cfb0';
  const skinSh = '#cf9f7c';
  const armor = '#e6edf7';
  const armorSh = '#96a5bf';
  const gold = '#f5c749';
  const scarf = '#e83c36';
  const scarfHi = '#ff7d6b';
  const scarfSh = '#9e1c24';
  const pants = '#2c324a';

  shadow(ctx, rx + 8, ry + 18, 6, 2.2, 0.36);

  // Flowing heroic red scarf tail behind shoulders
  if (dir === 'left') {
    b.poly([[14, 11 + bob], [21, 13 + bob + flutter], [19, 17 + bob + flutter], [13, 14 + bob]], scarf);
    b.line(15, 12 + bob, 20, 14 + bob + flutter, scarfHi);
  } else if (dir === 'right') {
    b.poly([[10, 11 + bob], [3, 13 + bob + flutter], [5, 17 + bob + flutter], [11, 14 + bob]], scarf);
    b.line(9, 12 + bob, 4, 14 + bob + flutter, scarfHi);
  } else {
    b.poly([[15, 11 + bob], [21, 14 + bob + flutter], [19, 18 + bob + flutter], [14, 15 + bob]], scarf);
    b.line(16, 12 + bob, 20, 14 + bob + flutter, scarfHi);
  }

  // Tall athletic legs & cuffed red-trimmed boots
  const lLift = step === 1 ? -1 : 0;
  const rLift = step === -1 ? -1 : 0;
  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;
    b.rect(11 - step * f, 19, 2, 5, '#1d2233');
    b.rect(10 - step * f + f, 23, 4, 4, scarfSh);
    b.rect(11 + step * f, 19, 2, 5, pants);
    b.rect(10 + step * f + f, 23, 4, 4, scarf);
    b.rect(11 + step * f + f, 23, 2, 1, scarfHi);
  } else {
    b.rect(8, 19 + lLift, 3, 5, pants);
    b.rect(7, 23 + lLift, 4, 4, scarf);
    b.rect(8, 23 + lLift, 2, 1, scarfHi);
    b.rect(13, 19 + rLift, 3, 5, pants);
    b.rect(13, 23 + rLift, 4, 4, scarf);
    b.rect(14, 23 + rLift, 2, 1, scarfHi);
  }

  // Sculpted white/silver battle breastplate + red gauntlets + gold belt
  const ty = 11 + bob;
  if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    b.rect(8, ty, 8, 8, armor);
    b.rect(r ? 12 : 8, ty, 4, 6, '#ffffff');
    b.rect(8, ty + 6, 8, 2, pants);
    b.rect(r ? 13 : 9, ty + 6, 2, 2, gold);
    b.rect(7, ty - 2, 10, 3, scarf);
    b.rect(8, ty - 1, 8, 1, scarfHi);
    // Swinging red glove arm
    const sw = step * (r ? -1 : 1);
    b.rect(11 + sw, ty + 1, 2, 4, armorSh);
    b.rect(10 + sw, ty + 5, 3, 3, scarf);
  } else {
    b.poly([[6, ty], [18, ty], [16, ty + 8], [8, ty + 8]], armor);
    b.rect(7, ty + 1, 4, 5, '#ffffff');
    b.rect(14, ty + 1, 3, 6, armorSh);
    b.rect(8, ty + 6, 8, 2, pants);
    b.rect(11, ty + 6, 2, 2, gold);
    if (dir !== 'up') {
      b.rect(10, ty + 2, 4, 3, gold);
    }
    // Red gloves & shoulders
    b.rect(4, ty + 1 + (step === -1 ? 1 : 0), 2, 4, armor);
    b.rect(4, ty + 5 + (step === -1 ? 1 : 0), 3, 2, scarf);
    b.rect(18, ty + 1 + (step === 1 ? 1 : 0), 2, 4, armorSh);
    b.rect(17, ty + 5 + (step === 1 ? 1 : 0), 3, 2, scarf);
    // Bold wrapped red scarf collar
    b.rect(6, ty - 2, 12, 3, scarf);
    b.rect(7, ty - 1, 10, 1, scarfHi);
  }

  // Head & energetic spiky brown hair
  const hy = 3 + bob;
  if (dir === 'up') {
    b.ellipse(12, hy + 4, 4.5, 4, hair);
    b.poly([[7, hy + 2], [9, hy - 1], [12, hy + 1], [15, hy - 2], [17, hy + 2]], hair);
    b.rect(9, hy + 1, 5, 1, hairHi);
  } else if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    b.ellipse(12, hy + 4, 4.4, 3.8, skin);
    b.poly([[7, hy + 2], [9, hy - 1], [12, hy + 1], [15, hy - 2], [17, hy + 2]], hair);
    b.rect(r ? 7 : 13, hy + 2, 4, 4, hair);
    b.rect(10, hy, 4, 1, hairHi);
    b.rect(r ? 14 : 8, hy + 3, 2, 2, out);
  } else {
    b.ellipse(12, hy + 4, 4.4, 3.8, skin);
    b.rect(9, hy + 7, 6, 1, skinSh);
    b.rect(7, hy + 1, 10, 3, hair);
    b.poly([[7, hy + 2], [9, hy - 1], [12, hy + 1], [15, hy - 2], [17, hy + 2]], hair);
    b.rect(9, hy + 1, 4, 1, hairHi);
    const blink = (st + x * 0.09 + 2.3) % 3.9 > 3.79;
    if (blink) {
      b.rect(9, hy + 4, 2, 1, out);
      b.rect(13, hy + 4, 2, 1, out);
    } else {
      b.rect(9, hy + 3, 2, 2, out);
      b.rect(13, hy + 3, 2, 2, out);
    }
    b.rect(10, hy + 6, 4, 1, '#fff');
  }

  b.outline(out);
  b.blit(ctx, rx - 4, ry - 9, 1);
}

// ---------------------------------------------------------------------------
// 7. UNDYNE (Tall fierce armored warrior — 25px body / 27px w/ ponytail, feet y+20)
// Reference: Pepeztyle custom Undyne sheet & Timtwist battle sheet
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 8);
  const bob = step !== 0 ? -1 : Math.sin(st * 2.7) > 0.5 ? -1 : 0;
  const whip = Math.round(Math.sin(st * 4.8) * 1.4);
  const b = new PixelBuf(26, 32); // feet at buf y=29 -> ry+20 (offset y = ry-9)

  const out = '#0f1224';
  const scale = '#42aee0';
  const scaleSh = '#2171a3';
  const scaleHi = '#84dfff';
  const hair = '#e03131';
  const hairHi = '#ff784f';
  const hairSh = '#941820';
  const armor = '#7e8da8';
  const armorHi = '#cad6eb';
  const armorSh = '#46516b';
  const eye = '#ffe647';

  shadow(ctx, rx + 9, ry + 20, 7, 2.4, 0.38);

  // Sweeping huge crimson ponytail
  if (dir === 'left') {
    b.poly([[15, 4 + bob], [23, 2 + bob], [24, 12 + bob + whip], [19, 10 + bob + whip]], hair);
    b.line(17, 4 + bob, 22, 9 + bob + whip, hairHi);
  } else if (dir === 'right') {
    b.poly([[11, 4 + bob], [3, 2 + bob], [2, 12 + bob + whip], [7, 10 + bob + whip]], hair);
    b.line(9, 4 + bob, 4, 9 + bob + whip, hairHi);
  } else {
    b.poly([[15, 4 + bob], [22, 3 + bob], [23, 14 + bob + whip], [18, 12 + bob + whip]], hair);
    b.line(17, 4 + bob, 21, 10 + bob + whip, hairHi);
  }

  // Greaves & athletic boots
  const lLift = step === 1 ? -1 : 0;
  const rLift = step === -1 ? -1 : 0;
  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;
    b.rect(12 - step * f, 20, 3, 6, '#23283d');
    b.rect(11 - step * f + f, 26, 4, 3, armorSh);
    b.rect(12 + step * f, 20, 3, 6, armor);
    b.rect(11 + step * f + f, 26, 4, 3, armorHi);
  } else {
    b.rect(9, 20 + lLift, 3, 6, '#23283d');
    b.rect(8, 26 + lLift, 4, 3, armorHi);
    b.rect(14, 20 + rLift, 3, 6, '#23283d');
    b.rect(14, 26 + rLift, 4, 3, armorHi);
  }

  // Segmented warrior armor & pauldrons
  const ty = 12 + bob;
  b.poly([[7, ty], [19, ty], [16, ty + 8], [10, ty + 8]], armor);
  b.rect(8, ty + 1, 4, 4, armorHi);
  b.rect(14, ty + 1, 4, 6, armorSh);
  b.rect(10, ty + 7, 6, 2, '#1f2336');
  // Broad pauldrons
  b.rect(4, ty, 4, 4, armorHi);
  b.rect(18, ty, 4, 4, armor);
  // Arms
  b.rect(5, ty + 4 + (step === -1 ? 1 : 0), 2, 4, armorSh);
  b.rect(19, ty + 4 + (step === 1 ? 1 : 0), 2, 4, armorSh);

  // Head fins & scaled blue face
  const hy = 4 + bob;
  if (dir === 'up') {
    b.ellipse(13, hy + 4, 5, 4.5, hair);
    b.rect(9, hy + 3, 8, 5, hairSh);
    b.rect(11, hy + 1, 4, 2, hairHi);
    b.poly([[8, hy + 3], [5, hy + 5], [8, hy + 7]], scaleSh);
    b.poly([[18, hy + 3], [21, hy + 5], [18, hy + 7]], scaleSh);
  } else {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    b.poly([[8, hy + 2], [5, hy + 4], [8, hy + 7]], scaleSh);
    b.poly([[18, hy + 2], [21, hy + 4], [18, hy + 7]], scaleSh);
    b.ellipse(13, hy + 4, 4.8, 4.2, scale);
    b.rect(10, hy + 1, 6, 1, scaleHi);
    b.rect(8, hy, 10, 3, hair);
    b.rect(10, hy + 1, 5, 1, hairHi);
    const blink = (st + x * 0.05 + 0.6) % 4.5 > 4.38;
    // Left fierce yellow eye + eyepatch
    if (dir === 'left') {
      b.rect(9, hy + 4, 3, blink ? 1 : 2, eye);
      b.set(9, hy + 4, '#12080a');
    } else if (dir === 'right') {
      b.rect(14, hy + 3, 4, 3, '#100c18');
      b.line(9, hy + 2, 18, hy + 4, '#100c18');
    } else {
      b.rect(9 + f, hy + 4, 3, blink ? 1 : 2, eye);
      b.set(10 + f, hy + 4, '#12080a');
      b.line(8, hy + 2, 18, hy + 5, '#100c18');
      b.rect(14, hy + 3, 4, 3, '#100c18');
    }
    b.rect(11, hy + 7, 5, 1, '#ffffff');
  }

  b.outline(out);
  b.blit(ctx, rx - 4, ry - 9, 1);
}

// ---------------------------------------------------------------------------
// 8. ALPHYS (Short hunched dino scientist — 17px body / 18px w/ crest, feet y+19)
// Reference: Pepeztyle custom Alphys sheet (distinctively short next to Undyne!)
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 7);
  const bob = step !== 0 ? -1 : Math.sin(st * 2.2) > 0.5 ? -1 : 0;
  const b = new PixelBuf(22, 22); // feet at buf y=19 -> ry+19 (offset y = ry)

  const out = '#241812';
  const yMid = '#f5d24e';
  const ySh = '#c99a24';
  const yHi = '#fff099';
  const coat = '#f4f6fc';
  const coatSh = '#bcc4d9';
  const shirt = '#4587c9';

  shadow(ctx, rx + 9, ry + 19, 6.5, 2.2, 0.35);

  // Tail peeking out behind lab coat
  if (dir === 'left') {
    b.poly([[14, 15 + bob], [20, 17 + bob], [19, 14 + bob], [14, 13 + bob]], yMid);
  } else if (dir === 'right') {
    b.poly([[8, 15 + bob], [2, 17 + bob], [3, 14 + bob], [8, 13 + bob]], yMid);
  } else if (dir === 'up') {
    b.rect(10, 16 + bob, 3, 4, yMid);
  }

  // Feet
  const lLift = step === 1 ? -1 : 0;
  const rLift = step === -1 ? -1 : 0;
  b.rect(7, 18 + lLift, 3, 2, ySh);
  b.rect(12, 18 + rLift, 3, 2, ySh);

  // White lab coat (slightly flared hunched silhouette)
  const ty = 10 + bob;
  b.poly([[6, ty], [16, ty], [17, 17], [5, 17]], coat);
  b.rect(14, ty + 1, 2, 7, coatSh);
  if (dir !== 'up') {
    b.rect(10, ty + 1, 2, 4, shirt);
    // Cute clasped nervous hands
    b.rect(9, ty + 4, 4, 2, yMid);
  } else {
    b.rect(8, ty + 2, 6, 5, coatSh);
  }

  // Head with 3-spiked dinosaur crest & round glasses
  const hy = 2 + bob;
  if (dir === 'up') {
    b.ellipse(11, hy + 4, 4.6, 3.8, yMid);
    b.rect(9, hy - 1, 2, 3, ySh);
    b.rect(11, hy - 2, 2, 4, yMid);
    b.rect(13, hy - 1, 2, 3, ySh);
  } else if (dir === 'left' || dir === 'right') {
    const r = dir === 'right';
    b.ellipse(11, hy + 4, 4.4, 3.6, yMid);
    // Snout & crest spikes facing back
    b.rect(r ? 14 : 4, hy + 4, 3, 3, yMid);
    b.set(r ? 5 : 16, hy + 1, ySh);
    b.set(r ? 5 : 16, hy + 3, ySh);
    b.rect(r ? 7 : 12, hy, 4, 1, yHi);
    b.rect(r ? 12 : 7, hy + 2, 3, 3, '#fff');
    b.set(r ? 14 : 7, hy + 3, out);
  } else {
    b.ellipse(11, hy + 4, 4.8, 3.6, yMid);
    b.set(8, hy - 1, ySh);
    b.rect(8, hy, 2, 1, yMid);
    b.set(11, hy - 2, yMid);
    b.rect(10, hy - 1, 2, 2, yMid);
    b.set(14, hy - 1, ySh);
    b.rect(13, hy, 2, 1, yMid);
    b.rect(8, hy + 1, 6, 1, yHi);
    // Thick round glasses
    b.rect(7, hy + 3, 4, 3, '#fff');
    b.rect(12, hy + 3, 4, 3, '#fff');
    b.set(8, hy + 3, '#bfefff');
    b.set(13, hy + 3, '#bfefff');
    const blink = (st + x * 0.13 + 1.8) % 3.6 > 3.5;
    if (!blink) {
      b.set(9, hy + 4, out);
      b.set(13, hy + 4, out);
    }
    b.set(10, hy + 7, '#fff');
    b.set(12, hy + 7, '#fff');
  }

  b.outline(out);
  b.blit(ctx, rx - 2, ry, 1);
}

// ---------------------------------------------------------------------------
// 9. METTATON (EX glamorous 27px tall star / Box 19px, feet y+21)
// ---------------------------------------------------------------------------
export function drawMettaton(ctx: Ctx, x: number, y: number, t = 0, ex = true): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const st = safeTime(t);
  const bob = Math.round(Math.sin(st * 3) * 0.8);
  const b = new PixelBuf(22, 32); // feet at buf y=29 -> ry+21 (offset y = ry-8)

  shadow(ctx, rx + 9, ry + 21, 6.5, 2.3, 0.38);

  if (!ex) {
    b.rect(6, 10 + bob, 10, 12, CHAR.mettaton.boxGray);
    b.rect(7, 11 + bob, 8, 2, '#e2e6f0');
    b.rect(7, 13 + bob, 8, 5, '#131020');
    b.rect(8, 15 + bob, 2, 2, CHAR.mettaton.pink);
    b.rect(11, 14 + bob, 2, 3, CHAR.mettaton.gold);
    b.rect(10, 22, 2, 6, '#5b6173');
    b.rect(7, 27, 8, 2, '#3d4252');
    b.outline(OUTLINE.dark);
    b.blit(ctx, rx - 2, ry - 8, 1);
    return;
  }

  // Long glamorous pink boots
  b.rect(7, 18, 2, 10, CHAR.mettaton.pink);
  b.rect(13, 18, 2, 10, CHAR.mettaton.pink);
  b.rect(6, 27, 4, 2, CHAR.mettaton.dark);
  b.rect(12, 27, 4, 2, CHAR.mettaton.dark);
  // Hourglass flared shoulders & dark waist with glowing core
  b.poly([[5, 10 + bob], [17, 10 + bob], [14, 18 + bob], [8, 18 + bob]], CHAR.mettaton.pink);
  b.rect(9, 12 + bob, 4, 6, CHAR.mettaton.dark);
  b.set(11, 14 + bob, '#ff94d6');
  b.set(10, 14 + bob, '#ff4fb0');
  // Dramatic metal arms
  b.line(5, 11 + bob, 2, 15 + bob, CHAR.mettaton.metal);
  b.line(17, 11 + bob, 20, 7 + bob, CHAR.mettaton.metal);
  // Head & sweeping dark hair
  b.ellipse(11, 6 + bob, 4, 4.2, CHAR.mettaton.skin);
  b.rect(7, 1 + bob, 8, 4, CHAR.mettaton.hair);
  b.rect(6, 4 + bob, 4, 5, CHAR.mettaton.hair);
  b.rect(9, 2 + bob, 3, 1, CHAR.mettaton.hairHi);
  b.rect(12, 5 + bob, 2, 2, CHAR.mettaton.pink);
  b.set(13, 5 + bob, '#fff');

  b.outline(OUTLINE.dark);
  b.blit(ctx, rx - 2, ry - 8, 1);
  if (Math.sin(st * 7) > 0.4) {
    drawSparkle(ctx, rx + 18, ry - 1 + bob, '#ffe44d', 1);
  }
}

// ---------------------------------------------------------------------------
// 10. FLOWEY (Crisp 6-petal shaded flower — 15px tall, base y+15)
// Reference: Official Flowey sprite sheet
// ---------------------------------------------------------------------------
export function drawFlowey(
  ctx: Ctx,
  x: number,
  y: number,
  t = 0,
  mood = 'smug',
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const sway = Math.round(Math.sin(safeTime(t) * 3.2) * 0.8);
  const b = new PixelBuf(18, 18); // base at buf y=15 -> ry+15 (offset y = ry)

  shadow(ctx, rx + 8, ry + 15, 5, 1.8, 0.34);

  // Curved leafy green stem
  b.rect(8, 9, 2, 6, CHAR.flowey.stem);
  b.set(8, 10, CHAR.flowey.stemLight);
  b.ellipse(5, 14, 2.5, 1.2, CHAR.flowey.stemDark);
  b.ellipse(12, 14, 2.5, 1.2, CHAR.flowey.stemDark);

  // 6 distinct golden petals with inner highlight
  const px0 = 9 + sway;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const tx = Math.round(px0 + Math.cos(a) * 4.2);
    const ty = Math.round(6 + Math.sin(a) * 3.8);
    b.ellipse(tx, ty, 2.3, 2.3, CHAR.flowey.petal);
    b.set(tx - 1, ty - 1, CHAR.flowey.petalHi);
  }
  b.ellipse(px0, 6, 3.6, 3.2, CHAR.flowey.face);

  if (mood === 'wicked') {
    b.rect(px0 - 2, 4, 1, 2, '#0a0408');
    b.rect(px0 + 1, 4, 1, 2, '#0a0408');
    b.rect(px0 - 2, 7, 4, 2, '#0a0408');
    b.set(px0 - 1, 7, '#fff');
    b.set(px0 + 1, 7, '#fff');
  } else if (mood === 'hesitant') {
    b.set(px0 - 2, 5, OUTLINE.dark);
    b.set(px0 + 1, 5, OUTLINE.dark);
    b.rect(px0 - 1, 7, 2, 1, OUTLINE.dark);
  } else {
    b.rect(px0 - 2, 4, 1, 2, OUTLINE.dark);
    b.rect(px0 + 1, 4, 1, 2, OUTLINE.dark);
    b.rect(px0 - 2, 7, 4, 1, OUTLINE.dark);
  }

  b.outline('#1c140a');
  b.blit(ctx, rx - 1, ry, 1);
}

// ---------------------------------------------------------------------------
// 11. MONSTER KID (Short armless dino kid — 16px tall, feet y+15)
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 8);
  const bounce = step !== 0 ? -1 : Math.abs(Math.sin(st * 5.5)) > 0.55 ? -1 : 0;
  const b = new PixelBuf(20, 20);

  const out = '#24170c';
  const yMid = '#f5d24e';
  const ySh = '#cf961d';
  const stripe = '#8f5222';

  shadow(ctx, rx + 8, ry + 15, 5, 1.8, 0.34);

  // Tail
  if (dir === 'left') {
    b.poly([[12, 12 + bounce], [17, 11 + bounce], [15, 14 + bounce]], yMid);
  } else if (dir === 'right') {
    b.poly([[8, 12 + bounce], [3, 11 + bounce], [5, 14 + bounce]], yMid);
  } else if (dir === 'up') {
    b.rect(9, 13 + bounce, 2, 3, ySh);
  } else {
    b.rect(13, 13 + bounce, 3, 2, yMid);
  }

  // Legs (NO ARMS — Monster Kid canon!)
  const lLift = step === 1 ? -1 : 0;
  const rLift = step === -1 ? -1 : 0;
  b.rect(7, 14 + lLift, 2, 3, ySh);
  b.rect(11, 14 + rLift, 2, 3, ySh);

  // Striped yellow-brown sweater
  b.rect(6, 9 + bounce, 8, 5, '#e8be38');
  b.rect(6, 11 + bounce, 8, 2, stripe);

  // Dino head & crest spikes
  const hy = 2 + bounce;
  b.ellipse(10, hy + 4, 4.2, 3.6, yMid);
  if (dir === 'left') {
    b.rect(4, hy + 4, 3, 2, yMid);
    b.set(13, hy + 1, ySh);
    b.set(14, hy + 3, ySh);
    b.rect(7, hy + 3, 2, 2, out);
  } else if (dir === 'right') {
    b.rect(13, hy + 4, 3, 2, yMid);
    b.set(6, hy + 1, ySh);
    b.set(5, hy + 3, ySh);
    b.rect(11, hy + 3, 2, 2, out);
  } else if (dir === 'up') {
    b.rect(9, hy - 1, 2, 2, ySh);
    b.rect(9, hy + 2, 2, 2, ySh);
    b.rect(9, hy + 5, 2, 2, ySh);
  } else {
    b.set(7, hy, ySh);
    b.set(10, hy - 1, ySh);
    b.set(12, hy, ySh);
    b.rect(7, hy + 3, 2, 2, out);
    b.rect(11, hy + 3, 2, 2, out);
    b.set(9, hy + 6, '#fff');
    b.set(11, hy + 6, '#fff');
  }

  b.outline(out);
  b.blit(ctx, rx - 2, ry - 2, 1);
}

// ---------------------------------------------------------------------------
// 12. ANNOYING DOG (Tiny fluffy white Toby-dog — 11px tall, base y+7)
// ---------------------------------------------------------------------------
export function drawAnnoyingDog(ctx: Ctx, x: number, y: number, t = 0, sleeping = true): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const st = safeTime(t);
  const breath = Math.round(Math.sin(st * 2.2) * 0.5);
  const b = new PixelBuf(24, 16);

  shadow(ctx, rx, ry + 7, 10, 2.6, 0.36);

  // Cute round fluffy body
  b.ellipse(12, 9 + breath, 8.2, 4.4, '#f8f9fc');
  b.rect(7, 11 + breath, 10, 2, '#d9deeb');
  // Pointed ears
  b.poly([[5, 7 + breath], [6, 2 + breath], [9, 6 + breath]], '#f8f9fc');
  b.poly([[19, 7 + breath], [18, 2 + breath], [15, 6 + breath]], '#f8f9fc');
  if (sleeping) {
    b.rect(8, 8 + breath, 2, 1, OUTLINE.dark);
    b.rect(14, 8 + breath, 2, 1, OUTLINE.dark);
  } else {
    b.set(9, 8 + breath, OUTLINE.dark);
    b.set(15, 8 + breath, OUTLINE.dark);
  }
  b.set(12, 9 + breath, OUTLINE.dark);
  b.set(11, 10 + breath, OUTLINE.dark);
  b.set(13, 10 + breath, OUTLINE.dark);

  b.outline(OUTLINE.dark);
  b.blit(ctx, rx - 12, ry - 6, 1);
  if (sleeping && Math.sin(st * 2) > -0.3) {
    drawSparkle(ctx, rx + 9, ry - 5 + breath, '#ffe44d', 0);
  }
}

// ---------------------------------------------------------------------------
// 13. MY LADY (Graceful adult with halo — 22px body / 26px w/ halo, feet y+19)
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 7);
  const bob = step !== 0 ? -1 : Math.sin(st * 2.4) > 0.55 ? -1 : 0;
  const haloFloat = Math.round(Math.sin(st * 2.6 + x * 0.07) * 0.7);
  const b = new PixelBuf(22, 30); // feet at buf y=26 -> ry+19 (offset y = ry-7)

  shadow(ctx, rx + 8, ry + 19, 6, 2.2, 0.35);

  // Feet
  b.rect(7, 25 + (step === 1 ? -1 : 0), 3, 2, '#32182d');
  b.rect(12, 25 + (step === -1 ? -1 : 0), 3, 2, '#32182d');

  // Flowing rose-berry dress & golden sash
  const ty = 14 + bob;
  b.poly([[6, ty], [16, ty], [18, 24], [4, 24]], CHAR.mylady.dress);
  b.rect(5, 22, 12, 2, CHAR.mylady.dressShade);
  if (dir !== 'up') {
    b.rect(9, ty, 4, 8, '#f5d2e4');
    b.rect(6, ty + 3, 10, 1, CHAR.mylady.gold);
  } else {
    b.rect(6, ty + 3, 10, 1, '#c9a332');
  }
  b.rect(4, ty + 1, 2, 4, CHAR.mylady.dressShade);
  b.set(4, ty + 5, CHAR.mylady.skin);
  b.rect(16, ty + 1, 2, 4, CHAR.mylady.dressShade);
  b.set(17, ty + 5, CHAR.mylady.skin);

  // Head & flowing plum hair
  const hy = 6 + bob;
  if (dir === 'up') {
    b.ellipse(11, hy + 4, 4.8, 4.2, CHAR.mylady.hair);
    b.rect(6, hy + 4, 10, 6, CHAR.mylady.hair);
    b.rect(8, hy + 1, 5, 2, CHAR.mylady.hairHi);
  } else {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    b.rect(6, hy + 2, 10, 8, CHAR.mylady.hair);
    b.ellipse(11 + f, hy + 4, 4.2, 3.8, CHAR.mylady.skin);
    b.rect(7, hy, 8, 3, CHAR.mylady.hair);
    b.rect(9, hy + 1, 4, 1, CHAR.mylady.hairHi);
    const blink = (st + x * 0.12 + 0.9) % 4.4 > 4.28;
    if (blink) {
      b.rect(8 + f, hy + 4, 2, 1, OUTLINE.dark);
      b.rect(12 + f, hy + 4, 2, 1, OUTLINE.dark);
    } else {
      b.rect(8 + f, hy + 3, 2, 2, OUTLINE.dark);
      b.rect(12 + f, hy + 3, 2, 2, OUTLINE.dark);
    }
    b.set(8 + f, hy + 5, '#eb92a6');
    b.set(13 + f, hy + 5, '#eb92a6');
  }

  b.outline(OUTLINE.dark);
  b.blit(ctx, rx - 3, ry - 7, 1);

  // Floating golden halo above head
  ctx.save();
  ctx.globalAlpha = 0.28 + 0.1 * Math.sin(st * 3.1);
  ellipsePx(ctx, rx + 8, ry - 4 + bob + haloFloat, 7, 2.5, CHAR.mylady.halo);
  ctx.restore();
  ellipsePx(ctx, rx + 8, ry - 4 + bob + haloFloat, 4.6, 1.4, '#b88414');
  ellipsePx(ctx, rx + 8, ry - 4 + bob + haloFloat, 3.5, 0.9, CHAR.mylady.halo);
  ellipsePx(ctx, rx + 8, ry - 4 + bob + haloFloat, 2, 0.5, '#fffce0');
}

// ---------------------------------------------------------------------------
// 14. BLACK CAT ("A Gata Preta" — 14px sleek feline, paws y+15)
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 9);
  const bob = step !== 0 ? -1 : 0;
  const tailWag = Math.round(Math.sin(st * (step !== 0 ? 10 : 4.2)) * 1.4);
  const b = new PixelBuf(20, 18); // paws at buf y=15 -> ry+15 (offset y = ry)

  const fur = '#1c162b';
  const rim = '#493c61';

  shadow(ctx, rx + 8, ry + 15, 5.5, 2, 0.36);

  // Curled expressive tail
  if (dir === 'left') {
    b.line(13, 12 + bob, 17, 7 + bob + tailWag, fur, 2);
  } else {
    b.line(6, 12 + bob, 2, 7 + bob + tailWag, fur, 2);
  }
  // Seated paws
  b.rect(6, 14 + (step === 1 ? -1 : 0), 2, 2, '#f0eaf7');
  b.rect(12, 14 + (step === -1 ? -1 : 0), 2, 2, '#f0eaf7');
  // Sleek body & crimson ribbon + bell
  b.ellipse(10, 11 + bob, 4.4, 3.6, fur);
  b.rect(6, 8 + bob, 8, 2, '#d93d5a');
  b.set(10, 10 + bob, '#ffe066');
  // Head & pointed ears
  b.poly([[5, 6 + bob], [6, 1 + bob], [9, 4 + bob]], fur);
  b.set(7, 3 + bob, '#d988a8');
  b.poly([[15, 6 + bob], [14, 1 + bob], [11, 4 + bob]], fur);
  b.set(13, 3 + bob, '#d988a8');
  b.ellipse(10, 5 + bob, 4.4, 3.2, fur);
  if (dir !== 'up') {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    const blink = (st + x * 0.08 + 1.4) % 4.1 > 3.96;
    if (blink) {
      b.rect(7 + f, 5 + bob, 2, 1, '#a38d4f');
      b.rect(11 + f, 5 + bob, 2, 1, '#a38d4f');
    } else {
      b.rect(7 + f, 4 + bob, 2, 2, '#ffd94a');
      b.rect(11 + f, 4 + bob, 2, 2, '#ffd94a');
      b.set(8 + f, 5 + bob, '#110818');
      b.set(12 + f, 5 + bob, '#110818');
    }
    b.set(10 + f, 6 + bob, '#e88ca8');
  }

  b.outline(rim);
  b.blit(ctx, rx - 2, ry, 1);
}

// ---------------------------------------------------------------------------
// 15. NAPSTABLOOK (Floating sheet ghost — 18px tall, base y+19)
// ---------------------------------------------------------------------------
export function drawNapstablook(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const st = safeTime(t);
  const ry = Math.round(y + Math.sin(st * 3 + walkPhase * 0.4) * 2);
  const b = new PixelBuf(18, 22);

  shadow(ctx, rx + 8, Math.round(y) + 19, 5.5, 1.8, 0.24);

  b.ellipse(9, 7, 5, 5, '#f2f5ff');
  b.rect(4, 7, 10, 9, '#f2f5ff');
  b.rect(11, 8, 3, 7, '#d8e0f2');
  b.ellipse(5, 16, 1.6, 2, '#e4ebf7');
  b.ellipse(9, 17, 1.8, 2, '#f2f5ff');
  b.ellipse(13, 16, 1.6, 2, '#d8e0f2');
  if (dir !== 'up') {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    b.rect(6 + f, 7, 2, 2, OUTLINE.dark);
    b.rect(10 + f, 7, 2, 2, OUTLINE.dark);
    b.set(6 + f, 9, '#73d4ff');
    b.set(11 + f, 9, '#73d4ff');
    b.rect(7 + f, 11, 4, 1, '#4a4e66');
  }
  b.outline('#312d47');
  b.blit(ctx, rx - 1, ry, 1);
}

// ---------------------------------------------------------------------------
// 16. MUFFET (Slender spider lady w/ extra arms & twin buns — 22px, feet y+20)
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const step = getStride(walkPhase, 8);
  const bob = step !== 0 ? -1 : Math.sin(st * 2.6) > 0.5 ? -1 : 0;
  const b = new PixelBuf(24, 26); // feet at buf y=23 -> ry+20 (offset y = ry-3)

  shadow(ctx, rx + 8, ry + 20, 6, 2, 0.36);

  // Legs
  b.rect(9, 18 + (step === 1 ? -1 : 0), 2, 5, '#3d1c54');
  b.rect(13, 18 + (step === -1 ? -1 : 0), 2, 5, '#3d1c54');
  // 4 extra slender spider arms!
  b.line(8, 12 + bob, 3, 10 + bob, '#b57ee0');
  b.line(8, 14 + bob, 3, 15 + bob, '#b57ee0');
  b.line(16, 12 + bob, 21, 10 + bob, '#b57ee0');
  b.line(16, 14 + bob, 21, 15 + bob, '#b57ee0');
  // Layered magenta/rose dress
  b.poly([[8, 10 + bob], [16, 10 + bob], [17, 19 + bob], [7, 19 + bob]], '#d63f76');
  b.rect(10, 11 + bob, 4, 3, '#ff9ad0');
  // Twin spider hair buns with pink ribbons
  b.ellipse(6, 5 + bob, 2.5, 2.5, '#2b133d');
  b.ellipse(18, 5 + bob, 2.5, 2.5, '#2b133d');
  b.set(7, 3 + bob, '#ff6cb0');
  b.set(17, 3 + bob, '#ff6cb0');
  // Head & 5 spider eyes
  b.ellipse(12, 6 + bob, 4.4, 3.8, '#c59de8');
  b.rect(8, 2 + bob, 8, 2, '#2b133d');
  if (dir !== 'up') {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    b.set(9 + f, 6 + bob, OUTLINE.dark);
    b.set(11 + f, 5 + bob, OUTLINE.dark);
    b.set(12 + f, 4 + bob, OUTLINE.dark);
    b.set(13 + f, 5 + bob, OUTLINE.dark);
    b.set(15 + f, 6 + bob, OUTLINE.dark);
    b.rect(10 + f, 8 + bob, 4, 1, OUTLINE.dark);
  }
  b.outline(OUTLINE.dark);
  b.blit(ctx, rx - 4, ry - 3, 1);
}

// ---------------------------------------------------------------------------
// 17. FROGGIT (Wide crouched frog — 12px tall, feet y+13)
// ---------------------------------------------------------------------------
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
  const st = safeTime(t);
  const hop = Math.abs(walkPhase) > 0.02
    ? (Math.abs(Math.sin(walkPhase * 7)) > 0.45 ? -2 : 0)
    : (Math.sin(st * 3) > 0.72 ? -1 : 0);
  const b = new PixelBuf(20, 16);

  shadow(ctx, rx + 8, ry + 13, 6.5, 2, 0.34);

  b.ellipse(4, 11 + hop, 2.5, 2, '#d1dbd5');
  b.ellipse(16, 11 + hop, 2.5, 2, '#d1dbd5');
  b.ellipse(10, 8 + hop, 6.2, 4.5, '#f2f7f4');
  b.rect(6, 11 + hop, 8, 1, '#c9d4ce');
  b.ellipse(6, 4 + hop, 2, 2, '#fff');
  b.ellipse(14, 4 + hop, 2, 2, '#fff');
  if (dir !== 'up') {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    b.set(6 + f, 4 + hop, OUTLINE.dark);
    b.set(14 + f, 4 + hop, OUTLINE.dark);
    b.rect(7, 9 + hop, 6, 1, '#586b64');
  }
  b.outline(OUTLINE.dark);
  b.blit(ctx, rx - 2, ry, 1);
}

// ---------------------------------------------------------------------------
// 18. W. D. GASTER (Looming eerie void figure — 27px tall, shadow y+21)
// ---------------------------------------------------------------------------
export function drawGaster(
  ctx: Ctx,
  x: number,
  y: number,
  dir: Dir = 'down',
  walkPhase = 0,
  t = 0,
): void {
  const rx = Math.round(x);
  const st = safeTime(t);
  const ry = Math.round(y + Math.sin(st * 2.1 + walkPhase * 0.2) * 1.2);
  const b = new PixelBuf(20, 30); // base at buf y=26 -> ry+21 (offset y = ry-5)

  shadow(ctx, rx + 8, Math.round(y) + 21, 6.5, 2.2, 0.44);

  // Flowing tattered void cloak
  b.poly([[4, 11], [16, 11], [17, 25], [13, 27], [10, 24], [7, 27], [3, 25]], '#0d0c14');
  b.rect(8, 13, 4, 3, '#e8ecf7');
  // Floating porcelain head
  b.ellipse(10, 6, 4.2, 4.8, '#f5f7fc');
  b.rect(8, 10, 4, 1, '#c8cedd');
  if (dir !== 'up') {
    const f = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
    b.rect(7 + f, 4, 2, 3, '#05050a');
    b.rect(11 + f, 4, 2, 3, '#05050a');
    b.line(8 + f, 2, 8 + f, 4, '#1a1626');
    b.line(12 + f, 7, 12 + f, 9, '#1a1626');
    b.rect(8 + f, 8, 4, 1, '#1a1626');
  }
  b.outline('#3b3252');
  b.blit(ctx, rx - 2, ry - 5, 1);
}

/**
 * Single canonical overworld character dispatcher used by both the base game (`ls`)
 * and `STDirector` (`drawActiveActors` / `drawObjectWithFacing`).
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
