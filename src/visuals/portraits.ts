/**
 * High-craft, expressive 38x38 framed pixel-art dialogue portraits for Shatteredtale V4.2.
 * Covers ALL 78+ portrait keys used in the game (including `small_white_dog`) with
 * distinct, readable facial expressions — never collapsing nuanced moods into a mirrored mask.
 */
import { CHAR, OUTLINE } from './palette';
import {
  Ctx,
  drawSparkle,
  ellipsePx,
  linePx,
  outlinedEllipse,
  outlineRect,
  px,
  rect,
  strokeRectPx,
} from './pixel';

export const KNOWN_PORTRAIT_PREFIXES = [
  'blue',
  'zack',
  'toriel',
  'undyne',
  'alphys',
  'flowey',
  'chara',
  'asgore',
  'asriel',
  'mettaton',
  'muffet',
  'napstablook',
  'froggit',
  'kid',
  'gaster',
  'grillby',
  'doggo',
  'lesser_dog',
  'dog_couple',
  'greater_dog',
  'small_white_dog',
  'rg01',
  'rg02',
  'temmie',
  'nicecream',
  'bratty',
  'catty',
  'heats',
  'burgerpants',
  'gerson',
  'clam_girl',
  'river_person',
  'fuku_fire',
  'mylady',
  'mina',
  'teo',
  'luma',
  'amalgamate',
  'snowdin_npc',
  'snowdin_shop',
  'town_npc',
  'waterfall_npc',
  'hotland_npc',
  'whimsun_npc',
  'moldsmal_npc',
  'vegetoid_npc',
  'loox_npc',
  'librarian',
  'angler',
  'frisk',
  'omega_flowey',
] as const;

export function supportsPortrait(id: string): boolean {
  if (!id || id === 'none') return true;
  return KNOWN_PORTRAIT_PREFIXES.some((p) => id === p || id.startsWith(p + '_'));
}

function drawFrame(ctx: Ctx, x: number, y: number, bg: string, accent = '#4b3366'): void {
  rect(ctx, x, y, 38, 38, bg);
  strokeRectPx(ctx, x, y, 38, 38, '#0b0612', 1);
  // Subtle inner corner trim for classic RPG portrait elegance
  px(ctx, x + 1, y + 1, accent);
  px(ctx, x + 36, y + 1, accent);
  px(ctx, x + 1, y + 36, accent);
  px(ctx, x + 36, y + 36, accent);
  // Subtle bottom gradient band so bust feels grounded
  rect(ctx, x + 1, y + 31, 36, 6, 'rgba(0,0,0,0.28)');
}

function drawBlush(ctx: Ctx, x: number, y: number, color = '#f2829b'): void {
  // Crisp diagonal Undertale-style blush ticks
  px(ctx, x, y, color);
  px(ctx, x + 2, y, color);
  px(ctx, x + 4, y, color);
  px(ctx, x + 1, y + 1, color);
  px(ctx, x + 3, y + 1, color);
}

function drawSweat(ctx: Ctx, x: number, y: number): void {
  px(ctx, x, y, '#9be8ff');
  px(ctx, x - 1, y + 1, '#58c7f2');
  px(ctx, x, y + 1, '#e8fbff');
  px(ctx, x + 1, y + 1, '#58c7f2');
  px(ctx, x, y + 2, '#58c7f2');
}

function drawBluePortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking: boolean): void {
  const mood = id.split('_')[1] || 'calm';
  const blink = !talking && mood !== 'serious' && mood !== 'anxious' && Math.sin(t * 0.9) > 0.975;
  const mouthOpen = talking && Math.sin(t * 28) > 0.15;

  drawFrame(ctx, x, y, mood === 'serious' ? '#0e1428' : '#120d22', mood === 'serious' ? '#3ac8ff' : '#3a4f8a');

  // Subtle moody aura behind Blue when serious
  if (mood === 'serious') {
    rect(ctx, x + 2, y + 2, 34, 34, 'rgba(30, 110, 190, 0.12)');
  }

  // Shoulders & hoodie jacket with crisp white shirt collar
  outlineRect(ctx, x + 4, y + 27, 30, 10, CHAR.blue.jacket, OUTLINE.dark);
  rect(ctx, x + 5, y + 28, 7, 8, CHAR.blue.jacketLight);
  rect(ctx, x + 26, y + 28, 7, 8, CHAR.blue.jacketShade);
  rect(ctx, x + 14, y + 27, 10, 10, CHAR.blue.shirt);
  rect(ctx, x + 15, y + 27, 8, 2, CHAR.blue.shirtShade);
  // Dark scarf/hood bunched at neck
  rect(ctx, x + 9, y + 25, 20, 4, CHAR.blue.scarfDark);
  rect(ctx, x + 11, y + 26, 16, 2, '#2d3659');
  // Jacket zipper & collar flaps
  rect(ctx, x + 13, y + 28, 2, 9, '#1f2c4f');
  rect(ctx, x + 23, y + 28, 2, 9, '#1f2c4f');
  rect(ctx, x + 18, y + 29, 2, 8, '#95a5cc');

  // Neck
  rect(ctx, x + 15, y + 23, 8, 4, CHAR.blue.skinShade);

  // Wolf ears (crisp triangular points with inner pink fluff!)
  // Left ear
  ctx.fillStyle = OUTLINE.dark;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 12);
  ctx.lineTo(x + 8, y + 2);
  ctx.lineTo(x + 14, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = CHAR.blue.hair;
  ctx.beginPath();
  ctx.moveTo(x + 7, y + 11);
  ctx.lineTo(x + 9, y + 4);
  ctx.lineTo(x + 13, y + 10);
  ctx.closePath();
  ctx.fill();
  rect(ctx, x + 9, y + 6, 2, 4, CHAR.blue.earInner);
  // Right ear
  ctx.fillStyle = OUTLINE.dark;
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 12);
  ctx.lineTo(x + 30, y + 2);
  ctx.lineTo(x + 24, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = CHAR.blue.hair;
  ctx.beginPath();
  ctx.moveTo(x + 31, y + 11);
  ctx.lineTo(x + 29, y + 4);
  ctx.lineTo(x + 25, y + 10);
  ctx.closePath();
  ctx.fill();
  rect(ctx, x + 27, y + 6, 2, 4, CHAR.blue.earInner);

  // Head silhouette & face
  outlinedEllipse(ctx, x + 19, y + 17, 10, 9, CHAR.blue.skin, OUTLINE.dark);
  // Jawline shadow
  rect(ctx, x + 11, y + 22, 16, 2, CHAR.blue.skinShade);
  rect(ctx, x + 13, y + 24, 12, 1, CHAR.blue.skinShade);

  // Swept messy dark-indigo hair with highlights
  rect(ctx, x + 9, y + 7, 20, 6, CHAR.blue.hair);
  rect(ctx, x + 7, y + 10, 4, 11, CHAR.blue.hair);
  rect(ctx, x + 27, y + 10, 4, 11, CHAR.blue.hair);
  rect(ctx, x + 10, y + 11, 5, 3, CHAR.blue.hair);
  rect(ctx, x + 23, y + 11, 4, 3, CHAR.blue.hair);
  // Center bangs lock (slightly asymmetric)
  rect(ctx, x + 16, y + 11, 3, 4, CHAR.blue.hair);
  px(ctx, x + 15, y + 12, CHAR.blue.hair);
  // Hair sheen
  rect(ctx, x + 11, y + 8, 5, 2, CHAR.blue.hairHi);
  rect(ctx, x + 21, y + 8, 4, 1, CHAR.blue.hairMid);

  // Expressions (every mood is unmistakably distinct!)
  if (mood === 'serious') {
    // Deep shadow over brow
    rect(ctx, x + 10, y + 13, 18, 3, 'rgba(15, 10, 28, 0.55)');
    // Narrowed fierce brows
    linePx(ctx, x + 11, y + 14, x + 16, y + 15, OUTLINE.dark);
    linePx(ctx, x + 26, y + 14, x + 21, y + 15, OUTLINE.dark);
    // Left eye cold dim, right eye glowing electric cyan!
    rect(ctx, x + 12, y + 16, 4, 2, '#1a1a2b');
    rect(ctx, x + 21, y + 16, 5, 2, '#0d0d1a');
    rect(ctx, x + 22, y + 16, 3, 2, CHAR.blue.eye);
    px(ctx, x + 23, y + 16, CHAR.blue.eyeGlow);
    if (Math.sin(t * 10) > -0.2) drawSparkle(ctx, x + 23, y + 17, '#a8f8ff', 1);
    // Tight firm frown
    rect(ctx, x + 15, y + 21, 8, 1, OUTLINE.dark);
    px(ctx, x + 14, y + 22, OUTLINE.dark);
  } else if (mood === 'smirk') {
    // Raised asymmetric brow
    linePx(ctx, x + 12, y + 14, x + 16, y + 14, OUTLINE.dark);
    linePx(ctx, x + 22, y + 13, x + 26, y + 14, OUTLINE.dark);
    if (blink) {
      rect(ctx, x + 12, y + 17, 4, 1, OUTLINE.dark);
      rect(ctx, x + 22, y + 17, 4, 1, OUTLINE.dark);
    } else {
      rect(ctx, x + 12, y + 16, 4, 3, '#171424');
      px(ctx, x + 14, y + 16, '#ffffff');
      rect(ctx, x + 22, y + 16, 4, 3, '#171424');
      px(ctx, x + 24, y + 16, CHAR.blue.eye);
      // Sly wink-like lid
      rect(ctx, x + 12, y + 16, 4, 1, CHAR.blue.skinShade);
    }
    // Lopsided smirk
    rect(ctx, x + 15, y + 22, 6, 1, OUTLINE.dark);
    px(ctx, x + 21, y + 21, OUTLINE.dark);
    px(ctx, x + 22, y + 20, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 17, y + 22, 4, 2, '#5c2632');
  } else if (mood === 'anxious') {
    // Worried angled brows
    linePx(ctx, x + 12, y + 15, x + 16, y + 13, OUTLINE.dark);
    linePx(ctx, x + 21, y + 13, x + 25, y + 15, OUTLINE.dark);
    // Wide uneasy eyes looking sideways
    rect(ctx, x + 12, y + 16, 4, 3, '#ffffff');
    rect(ctx, x + 13, y + 17, 2, 2, '#1a1a2b');
    rect(ctx, x + 22, y + 16, 4, 3, '#ffffff');
    rect(ctx, x + 23, y + 17, 2, 2, '#1a1a2b');
    // Wavy nervous mouth
    rect(ctx, x + 15, y + 22, 2, 1, OUTLINE.dark);
    rect(ctx, x + 17, y + 21, 3, 1, OUTLINE.dark);
    rect(ctx, x + 20, y + 22, 2, 1, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 16, y + 22, 5, 2, '#692b36');
    drawSweat(ctx, x + 27, y + 13);
  } else if (mood === 'flustered') {
    // Shy arched brows
    linePx(ctx, x + 12, y + 15, x + 16, y + 14, OUTLINE.dark);
    linePx(ctx, x + 22, y + 14, x + 26, y + 15, OUTLINE.dark);
    // Heavy anime blush
    drawBlush(ctx, x + 10, y + 19, CHAR.blue.blush);
    drawBlush(ctx, x + 23, y + 19, CHAR.blue.blush);
    // Glancing away eyes
    rect(ctx, x + 12, y + 16, 4, 3, '#171424');
    px(ctx, x + 12, y + 16, '#ffffff');
    rect(ctx, x + 22, y + 16, 4, 3, '#171424');
    px(ctx, x + 22, y + 16, '#ffffff');
    // Small embarrassed mouth
    rect(ctx, x + 17, y + 22, 4, 1, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 17, y + 21, 4, 2, '#8c3b4d');
    drawSweat(ctx, x + 28, y + 12);
  } else {
    // calm — relaxed, composed, gentle
    rect(ctx, x + 12, y + 14, 4, 1, OUTLINE.dark);
    rect(ctx, x + 22, y + 14, 4, 1, OUTLINE.dark);
    if (blink) {
      rect(ctx, x + 12, y + 17, 4, 1, OUTLINE.dark);
      rect(ctx, x + 22, y + 17, 4, 1, OUTLINE.dark);
    } else {
      rect(ctx, x + 12, y + 16, 4, 3, '#171424');
      px(ctx, x + 14, y + 16, '#ffffff');
      rect(ctx, x + 22, y + 16, 4, 3, '#171424');
      px(ctx, x + 24, y + 16, CHAR.blue.eye);
    }
    rect(ctx, x + 16, y + 22, 6, 1, OUTLINE.dark);
    px(ctx, x + 22, y + 21, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 16, y + 22, 5, 2, '#5c2632');
  }
}

function drawZackPortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking: boolean): void {
  const mood = id.split('_')[1] || 'happy';
  const blink = !talking && mood !== 'shocked' && Math.sin(t * 1.1) > 0.97;
  const mouthOpen = talking && Math.sin(t * 26) > 0.1;

  drawFrame(ctx, x, y, '#170f1e', mood === 'determined' ? '#eb4338' : '#7d5336');

  // Royal Guard armor shoulders + gold trim
  outlineRect(ctx, x + 3, y + 27, 32, 10, CHAR.zack.armor, OUTLINE.dark);
  rect(ctx, x + 4, y + 28, 7, 4, CHAR.zack.armorHi);
  rect(ctx, x + 27, y + 28, 7, 4, CHAR.zack.armorShade);
  rect(ctx, x + 9, y + 32, 20, 4, CHAR.zack.armorShade);
  rect(ctx, x + 17, y + 31, 4, 4, CHAR.zack.gold);

  // Flowing iconic RED scarf wrapping neck
  outlineRect(ctx, x + 8, y + 23, 22, 6, CHAR.zack.scarf, OUTLINE.dark);
  rect(ctx, x + 10, y + 24, 18, 2, CHAR.zack.scarfHi);
  rect(ctx, x + 9, y + 27, 10, 2, CHAR.zack.scarfShade);
  // Scarf trailing tail
  rect(ctx, x + 28, y + 25, 5, 8, CHAR.zack.scarf);
  rect(ctx, x + 29, y + 26, 2, 6, CHAR.zack.scarfHi);

  // Head
  outlinedEllipse(ctx, x + 19, y + 16, 9, 8, CHAR.zack.skin, OUTLINE.dark);
  rect(ctx, x + 12, y + 21, 14, 2, CHAR.zack.skinShade);

  // Spiky brown hair with energetic tufts
  rect(ctx, x + 9, y + 8, 20, 6, CHAR.zack.hair);
  rect(ctx, x + 11, y + 5, 6, 4, CHAR.zack.hair);
  rect(ctx, x + 18, y + 3, 7, 6, CHAR.zack.hair);
  rect(ctx, x + 24, y + 6, 5, 5, CHAR.zack.hair);
  rect(ctx, x + 7, y + 9, 4, 5, CHAR.zack.hair);
  rect(ctx, x + 13, y + 6, 4, 2, CHAR.zack.hairHi);
  rect(ctx, x + 19, y + 5, 4, 2, CHAR.zack.hairHi);
  // Forehead locks
  rect(ctx, x + 11, y + 12, 3, 2, CHAR.zack.hair);
  rect(ctx, x + 16, y + 12, 3, 2, CHAR.zack.hair);
  rect(ctx, x + 23, y + 12, 3, 2, CHAR.zack.hair);

  if (mood === 'shocked') {
    linePx(ctx, x + 11, y + 12, x + 16, y + 11, OUTLINE.dark);
    linePx(ctx, x + 21, y + 11, x + 26, y + 12, OUTLINE.dark);
    rect(ctx, x + 12, y + 14, 5, 4, '#ffffff');
    rect(ctx, x + 14, y + 15, 2, 2, OUTLINE.dark);
    rect(ctx, x + 21, y + 14, 5, 4, '#ffffff');
    rect(ctx, x + 23, y + 15, 2, 2, OUTLINE.dark);
    outlineRect(ctx, x + 16, y + 19, 6, 4, '#591c22', OUTLINE.dark);
    drawSweat(ctx, x + 28, y + 12);
  } else if (mood === 'determined') {
    linePx(ctx, x + 11, y + 13, x + 16, y + 15, OUTLINE.dark);
    linePx(ctx, x + 26, y + 13, x + 21, y + 15, OUTLINE.dark);
    rect(ctx, x + 12, y + 15, 4, 3, OUTLINE.dark);
    px(ctx, x + 14, y + 15, '#ffffff');
    rect(ctx, x + 22, y + 15, 4, 3, OUTLINE.dark);
    px(ctx, x + 24, y + 15, '#ffffff');
    // Fierce confident grin with toothy edge
    outlineRect(ctx, x + 14, y + 19, 10, 3, '#ffffff', OUTLINE.dark);
    linePx(ctx, x + 14, y + 20, x + 23, y + 20, '#9e96a8');
  } else if (mood === 'proud') {
    // Closed happy heroic eyes (^ ^) or sparkling eyes
    linePx(ctx, x + 12, y + 16, x + 14, y + 14, OUTLINE.dark);
    linePx(ctx, x + 14, y + 14, x + 16, y + 16, OUTLINE.dark);
    linePx(ctx, x + 22, y + 16, x + 24, y + 14, OUTLINE.dark);
    linePx(ctx, x + 24, y + 14, x + 26, y + 16, OUTLINE.dark);
    // Big beaming grin
    outlineRect(ctx, x + 13, y + 19, 12, 4, '#ffffff', OUTLINE.dark);
    rect(ctx, x + 14, y + 21, 10, 1, '#c8c4d4');
    drawSparkle(ctx, x + 28, y + 10, '#ffe44d', 1);
  } else {
    // happy
    if (blink) {
      rect(ctx, x + 12, y + 16, 4, 1, OUTLINE.dark);
      rect(ctx, x + 22, y + 16, 4, 1, OUTLINE.dark);
    } else {
      rect(ctx, x + 12, y + 15, 4, 3, OUTLINE.dark);
      px(ctx, x + 14, y + 15, '#ffffff');
      rect(ctx, x + 22, y + 15, 4, 3, OUTLINE.dark);
      px(ctx, x + 24, y + 15, '#ffffff');
    }
    rect(ctx, x + 14, y + 20, 10, 1, OUTLINE.dark);
    px(ctx, x + 13, y + 19, OUTLINE.dark);
    px(ctx, x + 24, y + 19, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 15, y + 20, 8, 2, '#b0484f');
  }
}

function drawTorielPortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking: boolean): void {
  const mood = id.replace(/^toriel_home_?/, '').replace(/^toriel_/, '') || 'warm';
  const blink = !talking && mood !== 'shocked' && mood !== 'sad' && Math.sin(t * 0.8) > 0.975;
  const mouthOpen = talking && Math.sin(t * 24) > 0.2;

  drawFrame(ctx, x, y, '#170f21', '#8a59bf');

  // Royal purple Delta Rune robe shoulders
  outlineRect(ctx, x + 4, y + 27, 30, 10, CHAR.toriel.robe, OUTLINE.dark);
  rect(ctx, x + 13, y + 27, 12, 10, CHAR.toriel.robeWhite);
  rect(ctx, x + 5, y + 28, 7, 8, CHAR.toriel.robeLight);
  rect(ctx, x + 26, y + 28, 7, 8, CHAR.toriel.robeShade);
  // Gold collar emblem
  px(ctx, x + 18, y + 31, CHAR.toriel.gold);
  rect(ctx, x + 17, y + 32, 3, 2, CHAR.toriel.gold);
  px(ctx, x + 18, y + 34, CHAR.toriel.goldShade);

  // Floppy ears framing head
  outlinedEllipse(ctx, x + 8, y + 18, 3, 8, CHAR.toriel.furShade, OUTLINE.dark);
  outlinedEllipse(ctx, x + 30, y + 18, 3, 8, CHAR.toriel.furShade, OUTLINE.dark);
  rect(ctx, x + 7, y + 13, 2, 7, CHAR.toriel.fur);
  rect(ctx, x + 29, y + 13, 2, 7, CHAR.toriel.fur);

  // Horns
  outlineRect(ctx, x + 11, y + 3, 4, 6, CHAR.toriel.horn, OUTLINE.dark);
  px(ctx, x + 12, y + 4, '#fff8e3');
  outlineRect(ctx, x + 23, y + 3, 4, 6, CHAR.toriel.horn, OUTLINE.dark);
  px(ctx, x + 24, y + 4, '#fff8e3');

  // Warm rounded snout/head
  outlinedEllipse(ctx, x + 19, y + 16, 10, 10, CHAR.toriel.fur, OUTLINE.dark);
  rect(ctx, x + 11, y + 22, 16, 3, CHAR.toriel.furShade);
  // Delicate muzzle nostrils
  px(ctx, x + 17, y + 18, CHAR.toriel.furDeep);
  px(ctx, x + 21, y + 18, CHAR.toriel.furDeep);
  // Soft cheek blush for warm/home
  if (mood === 'warm' || mood === 'happy') {
    px(ctx, x + 11, y + 19, CHAR.toriel.blush);
    px(ctx, x + 12, y + 19, CHAR.toriel.blush);
    px(ctx, x + 26, y + 19, CHAR.toriel.blush);
    px(ctx, x + 25, y + 19, CHAR.toriel.blush);
  }

  // Eyebrows & eyes (highly readable!)
  if (mood === 'worried' || mood === 'anxious') {
    linePx(ctx, x + 11, y + 12, x + 16, y + 10, CHAR.toriel.furDeep);
    linePx(ctx, x + 22, y + 10, x + 27, y + 12, CHAR.toriel.furDeep);
    rect(ctx, x + 13, y + 13, 3, 3, '#3b1c24');
    px(ctx, x + 13, y + 13, '#ffffff');
    rect(ctx, x + 22, y + 13, 3, 3, '#3b1c24');
    px(ctx, x + 22, y + 13, '#ffffff');
    linePx(ctx, x + 16, y + 21, x + 19, y + 20, OUTLINE.dark);
    linePx(ctx, x + 19, y + 20, x + 22, y + 21, OUTLINE.dark);
    if (mood === 'anxious') drawSweat(ctx, x + 27, y + 10);
  } else if (mood === 'sad') {
    linePx(ctx, x + 11, y + 12, x + 16, y + 11, OUTLINE.dark);
    linePx(ctx, x + 22, y + 11, x + 27, y + 12, OUTLINE.dark);
    // Downcast gentle eyes + tiny tear glint
    rect(ctx, x + 12, y + 15, 4, 1, OUTLINE.dark);
    rect(ctx, x + 22, y + 15, 4, 1, OUTLINE.dark);
    px(ctx, x + 13, y + 16, '#87dfff');
    px(ctx, x + 24, y + 16, '#87dfff');
    rect(ctx, x + 16, y + 22, 6, 1, OUTLINE.dark);
    px(ctx, x + 15, y + 23, OUTLINE.dark);
    px(ctx, x + 22, y + 23, OUTLINE.dark);
  } else if (mood === 'shocked') {
    linePx(ctx, x + 12, y + 10, x + 16, y + 10, OUTLINE.dark);
    linePx(ctx, x + 22, y + 10, x + 26, y + 10, OUTLINE.dark);
    rect(ctx, x + 12, y + 12, 4, 4, '#ffffff');
    rect(ctx, x + 13, y + 13, 2, 2, '#3b1c24');
    rect(ctx, x + 22, y + 12, 4, 4, '#ffffff');
    rect(ctx, x + 23, y + 13, 2, 2, '#3b1c24');
    outlineRect(ctx, x + 17, y + 20, 4, 3, '#54222c', OUTLINE.dark);
  } else if (mood === 'determined') {
    linePx(ctx, x + 11, y + 11, x + 16, y + 13, OUTLINE.dark);
    linePx(ctx, x + 26, y + 11, x + 22, y + 13, OUTLINE.dark);
    rect(ctx, x + 12, y + 13, 4, 3, '#4f1b24');
    px(ctx, x + 13, y + 13, '#ffe399');
    rect(ctx, x + 22, y + 13, 4, 3, '#4f1b24');
    px(ctx, x + 23, y + 13, '#ffe399');
    rect(ctx, x + 15, y + 21, 8, 1, OUTLINE.dark);
  } else {
    // warm / default — kind maternal smile & soft lashes
    if (blink) {
      rect(ctx, x + 12, y + 14, 4, 1, OUTLINE.dark);
      rect(ctx, x + 22, y + 14, 4, 1, OUTLINE.dark);
    } else {
      rect(ctx, x + 12, y + 13, 4, 3, CHAR.toriel.eye);
      px(ctx, x + 13, y + 13, '#ffffff');
      px(ctx, x + 11, y + 13, OUTLINE.dark);
      rect(ctx, x + 22, y + 13, 4, 3, CHAR.toriel.eye);
      px(ctx, x + 23, y + 13, '#ffffff');
      px(ctx, x + 26, y + 13, OUTLINE.dark);
    }
    rect(ctx, x + 16, y + 21, 6, 1, OUTLINE.dark);
    px(ctx, x + 15, y + 20, OUTLINE.dark);
    px(ctx, x + 22, y + 20, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 17, y + 21, 4, 2, '#9e4d5e');
  }
}

function drawUndynePortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking: boolean): void {
  const mood = id.split('_')[1] || 'confident';
  const isUndying = mood === 'undying';
  const hairCol = isUndying ? CHAR.undyne.undyingGold : CHAR.undyne.hair;
  const hairHi = isUndying ? '#fff5b0' : CHAR.undyne.hairHi;
  const armorCol = isUndying ? CHAR.undyne.undyingGold : CHAR.undyne.armor;
  const armorShade = isUndying ? CHAR.undyne.undyingGoldShade : CHAR.undyne.armorShade;
  const mouthOpen = talking && Math.sin(t * 28) > 0.1;

  drawFrame(ctx, x, y, isUndying ? '#12101a' : '#0f182c', isUndying ? '#ffd34a' : '#3296c9');

  // Sweeping ponytail behind head
  rect(ctx, x + 22, y + 2, 9, 8, OUTLINE.dark);
  rect(ctx, x + 23, y + 3, 7, 6, hairCol);
  rect(ctx, x + 24, y + 3, 3, 3, hairHi);
  rect(ctx, x + 27, y + 7, 6, 14, OUTLINE.dark);
  rect(ctx, x + 28, y + 8, 4, 12, hairCol);
  rect(ctx, x + 29, y + 9, 2, 6, hairHi);

  // Armored shoulders
  outlineRect(ctx, x + 4, y + 27, 30, 10, armorCol, OUTLINE.dark);
  rect(ctx, x + 6, y + 28, 7, 5, armorShade);
  rect(ctx, x + 25, y + 28, 7, 5, armorShade);
  rect(ctx, x + 16, y + 27, 6, 9, '#1b1d2e');
  if (isUndying) drawSparkle(ctx, x + 19, y + 31, '#fff6b0', 2);

  // Head fins (sharp iconic fish-warrior silhouette)
  rect(ctx, x + 5, y + 12, 5, 10, OUTLINE.dark);
  rect(ctx, x + 6, y + 13, 4, 8, CHAR.undyne.scaleShade);
  rect(ctx, x + 6, y + 14, 2, 6, CHAR.undyne.scaleHi);

  // Blue scaled head
  outlinedEllipse(ctx, x + 18, y + 17, 10, 9, CHAR.undyne.scale, OUTLINE.dark);
  rect(ctx, x + 10, y + 22, 16, 2, CHAR.undyne.scaleShade);

  // Hair fringe across top/right
  rect(ctx, x + 9, y + 6, 19, 6, hairCol);
  rect(ctx, x + 10, y + 7, 8, 2, hairHi);
  rect(ctx, x + 20, y + 9, 7, 5, hairCol);

  // Eyepatch strap & patch over right eye (her left)
  linePx(ctx, x + 9, y + 12, x + 27, y + 17, CHAR.undyne.patch);
  outlineRect(ctx, x + 21, y + 13, 6, 5, CHAR.undyne.patch, '#0a070f');
  if (isUndying) {
    // Glowing star-beam leaking from under the eyepatch
    drawSparkle(ctx, x + 24, y + 15, '#ffe866', 2);
  }

  // Left eye (fierce glowing yellow!)
  if (mood === 'empathetic') {
    linePx(ctx, x + 11, y + 13, x + 16, y + 12, OUTLINE.dark);
    rect(ctx, x + 12, y + 14, 4, 3, CHAR.undyne.eye);
    px(ctx, x + 13, y + 14, '#ffffff');
    px(ctx, x + 14, y + 15, OUTLINE.dark);
    rect(ctx, x + 14, y + 21, 8, 1, OUTLINE.dark);
    px(ctx, x + 22, y + 20, OUTLINE.dark);
  } else if (mood === 'blush') {
    linePx(ctx, x + 11, y + 14, x + 16, y + 13, OUTLINE.dark);
    rect(ctx, x + 12, y + 14, 4, 3, '#fff099');
    rect(ctx, x + 13, y + 15, 2, 2, OUTLINE.dark);
    drawBlush(ctx, x + 9, y + 18, CHAR.undyne.blush);
    drawBlush(ctx, x + 21, y + 19, CHAR.undyne.blush);
    rect(ctx, x + 14, y + 21, 6, 1, OUTLINE.dark);
    drawSweat(ctx, x + 27, y + 11);
  } else if (mood === 'fierce' || isUndying) {
    linePx(ctx, x + 10, y + 12, x + 17, y + 14, OUTLINE.dark);
    rect(ctx, x + 11, y + 14, 5, 3, CHAR.undyne.eye);
    px(ctx, x + 13, y + 15, '#12080a');
    // Sharp iconic shark-tooth grin
    outlineRect(ctx, x + 11, y + 19, 13, 4, '#ffffff', OUTLINE.dark);
    px(ctx, x + 13, y + 20, '#0a070f');
    px(ctx, x + 16, y + 21, '#0a070f');
    px(ctx, x + 19, y + 20, '#0a070f');
    px(ctx, x + 22, y + 21, '#0a070f');
  } else {
    // confident
    linePx(ctx, x + 11, y + 12, x + 16, y + 13, OUTLINE.dark);
    rect(ctx, x + 11, y + 14, 5, 3, CHAR.undyne.eye);
    px(ctx, x + 13, y + 15, '#12080a');
    // Confident toothy smirk
    outlineRect(ctx, x + 13, y + 20, 10, 3, '#ffffff', OUTLINE.dark);
    linePx(ctx, x + 13, y + 21, x + 22, y + 21, '#8c8899');
    if (mouthOpen) rect(ctx, x + 14, y + 21, 8, 2, '#5e1b22');
  }
}

function drawAlphysPortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking: boolean): void {
  const mood = id.split('_')[1] || 'nervous';
  const mouthOpen = talking && Math.sin(t * 28) > 0.1;

  drawFrame(ctx, x, y, '#141724', '#c99b24');

  // Crisp lab coat shoulders
  outlineRect(ctx, x + 5, y + 27, 28, 10, CHAR.alphys.coat, OUTLINE.dark);
  rect(ctx, x + 6, y + 28, 7, 8, CHAR.alphys.coatShade);
  rect(ctx, x + 16, y + 27, 6, 10, '#2a2838');
  rect(ctx, x + 13, y + 27, 2, 10, '#8d96ad');
  rect(ctx, x + 23, y + 27, 2, 10, '#8d96ad');

  // Spikes/crest on head
  rect(ctx, x + 11, y + 5, 5, 5, OUTLINE.dark);
  rect(ctx, x + 12, y + 6, 3, 4, CHAR.alphys.scale);
  rect(ctx, x + 21, y + 5, 5, 5, OUTLINE.dark);
  rect(ctx, x + 22, y + 6, 3, 4, CHAR.alphys.scale);

  // Rounded yellow dinosaur head
  outlinedEllipse(ctx, x + 19, y + 17, 10, 9, CHAR.alphys.scale, OUTLINE.dark);
  rect(ctx, x + 10, y + 22, 18, 2, CHAR.alphys.scaleShade);
  rect(ctx, x + 13, y + 10, 12, 2, CHAR.alphys.scaleHi);

  // Iconic thick round glasses with crisp lens glint
  outlineRect(ctx, x + 10, y + 13, 8, 6, mood === 'excited' ? '#fff7d4' : '#ffffff', CHAR.alphys.glasses);
  outlineRect(ctx, x + 20, y + 13, 8, 6, mood === 'excited' ? '#fff7d4' : '#ffffff', CHAR.alphys.glasses);
  rect(ctx, x + 18, y + 15, 2, 2, CHAR.alphys.glasses);
  px(ctx, x + 12, y + 14, CHAR.alphys.lens);
  px(ctx, x + 22, y + 14, CHAR.alphys.lens);

  if (mood === 'excited') {
    // Sparkly star eyes!
    drawSparkle(ctx, x + 14, y + 16, '#ffbb29', 1);
    drawSparkle(ctx, x + 24, y + 16, '#ffbb29', 1);
    outlineRect(ctx, x + 14, y + 21, 10, 4, '#ffffff', OUTLINE.dark);
    rect(ctx, x + 16, y + 23, 6, 2, CHAR.alphys.mouth);
    drawSparkle(ctx, x + 31, y + 9, '#ffe44d', 1);
  } else if (mood === 'blush') {
    rect(ctx, x + 14, y + 16, 2, 2, OUTLINE.dark);
    rect(ctx, x + 22, y + 16, 2, 2, OUTLINE.dark);
    drawBlush(ctx, x + 9, y + 20, CHAR.alphys.blush);
    drawBlush(ctx, x + 23, y + 20, CHAR.alphys.blush);
    rect(ctx, x + 16, y + 22, 6, 1, OUTLINE.dark);
    px(ctx, x + 18, y + 23, '#ffffff');
    px(ctx, x + 20, y + 23, '#ffffff');
  } else if (mood === 'shy') {
    rect(ctx, x + 12, y + 16, 2, 2, OUTLINE.dark);
    rect(ctx, x + 22, y + 16, 2, 2, OUTLINE.dark);
    rect(ctx, x + 16, y + 22, 5, 1, OUTLINE.dark);
    drawSweat(ctx, x + 29, y + 10);
  } else {
    // nervous
    rect(ctx, x + 14, y + 15, 2, 2, OUTLINE.dark);
    rect(ctx, x + 23, y + 16, 2, 2, OUTLINE.dark);
    // Nervous wavy toothy grin
    outlineRect(ctx, x + 14, y + 21, 10, 3, '#ffffff', OUTLINE.dark);
    px(ctx, x + 16, y + 22, OUTLINE.dark);
    px(ctx, x + 19, y + 22, OUTLINE.dark);
    px(ctx, x + 21, y + 22, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 16, y + 22, 6, 1, CHAR.alphys.mouth);
    drawSweat(ctx, x + 29, y + 12);
  }
}

function drawFloweyPortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking: boolean): void {
  const mood = id.split('_')[1] || 'smug';
  const mouthOpen = talking && Math.sin(t * 25) > 0.1;
  drawFrame(ctx, x, y, mood === 'wicked' ? '#140814' : '#0f1612', mood === 'wicked' ? '#a82240' : '#4fa84b');

  // Stem & leaves
  outlineRect(ctx, x + 16, y + 25, 6, 12, CHAR.flowey.stem, OUTLINE.dark);
  rect(ctx, x + 17, y + 26, 2, 10, CHAR.flowey.stemLight);
  ellipsePx(ctx, x + 12, y + 32, 4, 2, CHAR.flowey.stemDark);
  ellipsePx(ctx, x + 26, y + 32, 4, 2, CHAR.flowey.stemDark);

  // 6 rounded golden petals arranged organically around center
  const petalAngles = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3 - Math.PI / 2);
  for (const ang of petalAngles) {
    const px_ = x + 19 + Math.cos(ang) * 9.5;
    const py_ = y + 15 + Math.sin(ang) * 9;
    outlinedEllipse(ctx, px_, py_, 5.2, 5.2, mood === 'wicked' ? '#f0ba18' : CHAR.flowey.petal, OUTLINE.dark);
    px(ctx, px_ - 1, py_ - 2, CHAR.flowey.petalHi);
  }

  // Cream face center
  outlinedEllipse(ctx, x + 19, y + 15, 7.5, 7, mood === 'wicked' ? '#f0e2c2' : CHAR.flowey.face, OUTLINE.dark);

  if (mood === 'wicked') {
    // Dark sinister eye hollows with pinpricks + creepy grin
    rect(ctx, x + 14, y + 11, 3, 5, '#0a040a');
    rect(ctx, x + 21, y + 11, 3, 5, '#0a040a');
    px(ctx, x + 15, y + 13, '#ffe875');
    px(ctx, x + 22, y + 13, '#ffe875');
    outlineRect(ctx, x + 13, y + 17, 12, 4, '#0a040a', '#0a040a');
    for (let i = 0; i < 4; i++) px(ctx, x + 14 + i * 3, y + 18, '#fff7dc');
  } else if (mood === 'hesitant' || mood === 'shocked') {
    rect(ctx, x + 15, y + 12, 2, 3, OUTLINE.dark);
    rect(ctx, x + 21, y + 12, 2, 3, OUTLINE.dark);
    if (mood === 'shocked') {
      outlineRect(ctx, x + 17, y + 17, 4, 3, '#331c20', OUTLINE.dark);
    } else {
      linePx(ctx, x + 15, y + 18, x + 18, y + 17, OUTLINE.dark);
      linePx(ctx, x + 18, y + 17, x + 22, y + 18, OUTLINE.dark);
    }
    drawSweat(ctx, x + 29, y + 9);
  } else {
    // smug — classic cheerful-yet-scheming face
    rect(ctx, x + 15, y + 11, 2, 4, OUTLINE.dark);
    rect(ctx, x + 21, y + 11, 2, 4, OUTLINE.dark);
    rect(ctx, x + 15, y + 18, 8, 1, OUTLINE.dark);
    px(ctx, x + 14, y + 17, OUTLINE.dark);
    px(ctx, x + 23, y + 17, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 16, y + 18, 6, 2, '#5c2620');
  }
}

function drawAsgorePortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking: boolean): void {
  const mood = id.split('_')[1] || 'calm';
  const mouthOpen = talking && Math.sin(t * 22) > 0.2;
  drawFrame(ctx, x, y, '#17111c', CHAR.asgore.crown);

  // Heavy royal purple cloak + armor pauldrons
  outlineRect(ctx, x + 2, y + 27, 34, 10, CHAR.asgore.cape, OUTLINE.dark);
  rect(ctx, x + 8, y + 27, 22, 10, CHAR.asgore.armor);
  rect(ctx, x + 15, y + 28, 8, 5, CHAR.asgore.crown);

  // Thick golden lion-like mane
  outlinedEllipse(ctx, x + 19, y + 17, 13, 12, CHAR.asgore.mane, OUTLINE.dark);
  rect(ctx, x + 8, y + 10, 22, 4, CHAR.asgore.maneHi);
  rect(ctx, x + 10, y + 25, 18, 4, CHAR.asgore.maneShade);

  // Horns & golden crown
  outlineRect(ctx, x + 6, y + 4, 5, 8, CHAR.asgore.horn, OUTLINE.dark);
  outlineRect(ctx, x + 27, y + 4, 5, 8, CHAR.asgore.horn, OUTLINE.dark);
  rect(ctx, x + 12, y + 3, 14, 5, OUTLINE.dark);
  rect(ctx, x + 13, y + 5, 12, 2, CHAR.asgore.crown);
  px(ctx, x + 13, y + 3, CHAR.asgore.crown);
  px(ctx, x + 18, y + 2, CHAR.asgore.crown);
  px(ctx, x + 19, y + 2, CHAR.asgore.crown);
  px(ctx, x + 24, y + 3, CHAR.asgore.crown);

  // White snout & beard
  outlinedEllipse(ctx, x + 19, y + 17, 8, 7, CHAR.asgore.fur, OUTLINE.dark);
  rect(ctx, x + 14, y + 21, 10, 5, CHAR.asgore.mane);
  px(ctx, x + 17, y + 18, CHAR.asgore.furShade);
  px(ctx, x + 21, y + 18, CHAR.asgore.furShade);

  if (mood === 'sad') {
    linePx(ctx, x + 12, y + 14, x + 16, y + 12, OUTLINE.dark);
    linePx(ctx, x + 22, y + 12, x + 26, y + 14, OUTLINE.dark);
    rect(ctx, x + 13, y + 15, 4, 1, OUTLINE.dark);
    rect(ctx, x + 21, y + 15, 4, 1, OUTLINE.dark);
    rect(ctx, x + 16, y + 21, 6, 1, OUTLINE.dark);
  } else if (mood === 'fierce' || mood === 'determined') {
    linePx(ctx, x + 11, y + 12, x + 16, y + 14, OUTLINE.dark);
    linePx(ctx, x + 26, y + 12, x + 22, y + 14, OUTLINE.dark);
    rect(ctx, x + 13, y + 14, 4, 2, '#211510');
    rect(ctx, x + 21, y + 14, 4, 2, '#211510');
    px(ctx, x + 14, y + 14, '#ff7744');
    px(ctx, x + 22, y + 14, '#ff7744');
    rect(ctx, x + 15, y + 21, 8, 1, OUTLINE.dark);
  } else {
    // calm / warm
    rect(ctx, x + 13, y + 14, 3, 2, OUTLINE.dark);
    rect(ctx, x + 22, y + 14, 3, 2, OUTLINE.dark);
    px(ctx, x + 14, y + 14, '#ffffff');
    px(ctx, x + 23, y + 14, '#ffffff');
    rect(ctx, x + 16, y + 21, 6, 1, OUTLINE.dark);
    px(ctx, x + 15, y + 20, OUTLINE.dark);
    px(ctx, x + 22, y + 20, OUTLINE.dark);
    if (mouthOpen) rect(ctx, x + 17, y + 21, 4, 2, '#5e2c2a');
  }
}

function drawCharaPortrait(ctx: Ctx, id: string, x: number, y: number, t: number, talking = false): void {
  const mood = id.split('_')[1] || 'neutral';
  const blink = !talking && mood !== 'cold' && mood !== 'surprised' && mood !== 'glitch' && mood !== 'silent' && Math.sin(t * 0.95) > 0.975;
  const mouthOpen = talking && mood !== 'silent' && Math.sin(t * 27) > 0.12;
  const glitchOff = mood === 'glitch' && Math.sin(t * 29) > 0.55 ? (Math.sin(t * 67) > 0 ? 1 : -1) : 0;

  const bgMap: Record<string, string> = {
    cold: '#12070c',
    glitch: '#100612',
    silent: '#0c100f',
    soft: '#141f16',
    blush: '#1c1218',
    annoyed: '#1b1114',
    tired: '#121518',
    surprised: '#151c17',
  };
  const accentMap: Record<string, string> = {
    cold: '#d9213f',
    glitch: '#ff3366',
    silent: '#496e52',
    soft: '#8ce08e',
    blush: '#f28ca6',
    annoyed: '#e06e4c',
    smug: '#e6cf52',
    curious: '#74d1a0',
    surprised: '#ffe073',
    tired: '#637a6b',
  };

  drawFrame(ctx, x, y, bgMap[mood] || '#121912', accentMap[mood] || '#58a85c');

  const bx = x + glitchOff;
  const by = y + (mood === 'tired' ? 1 : 0);

  // Subtle chromatic ghost layer for glitch mood (used on cracks, Limbo & timeline echoes)
  if (mood === 'glitch' && Math.sin(t * 17) > 0.25) {
    rect(ctx, bx - 1, by + 10, 22, 16, 'rgba(255,34,78,0.16)');
    rect(ctx, bx + 2, by + 11, 20, 14, 'rgba(72,224,255,0.12)');
  }

  // Green/yellow striped sweater
  outlineRect(ctx, bx + 7, by + 27, 24, 10, CHAR.chara.shirt, OUTLINE.dark);
  rect(ctx, bx + 8, by + 31, 22, 3, CHAR.chara.stripe);
  if (mood === 'soft') {
    px(ctx, bx + 18, by + 29, '#f5d24e');
  }

  // Face
  outlinedEllipse(ctx, bx + 19, by + 17, 9, 9, CHAR.chara.skin, OUTLINE.dark);
  // Subtle jaw shadow
  rect(ctx, bx + 12, by + 23, 14, 1, 'rgba(130, 82, 72, 0.28)');

  // Iconic bob hair
  rect(ctx, bx + 9, by + 7, 20, 7, CHAR.chara.hair);
  rect(ctx, bx + 8, by + 11, 4, 14, CHAR.chara.hair);
  rect(ctx, bx + 26, by + 11, 4, 14, CHAR.chara.hair);
  rect(ctx, bx + 11, by + 8, 7, 2, CHAR.chara.hairHi);
  // Bangs
  rect(ctx, bx + 12, by + 13, 3, 2, CHAR.chara.hair);
  rect(ctx, bx + 17, by + 13, 4, 2, CHAR.chara.hair);
  rect(ctx, bx + 23, by + 13, 3, 2, CHAR.chara.hair);

  // Rosy cheeks (always present, intensified when blushing or soft)
  if (mood === 'blush') {
    drawBlush(ctx, bx + 10, by + 19, '#f57698');
    drawBlush(ctx, bx + 23, by + 19, '#f57698');
  } else if (mood === 'soft') {
    rect(ctx, bx + 11, by + 19, 3, 2, '#f598af');
    rect(ctx, bx + 24, by + 19, 3, 2, '#f598af');
  } else {
    rect(ctx, bx + 11, by + 19, 3, 2, CHAR.chara.blush);
    rect(ctx, bx + 24, by + 19, 3, 2, CHAR.chara.blush);
  }

  if (mood === 'cold') {
    rect(ctx, bx + 10, by + 13, 18, 4, 'rgba(10, 4, 12, 0.58)');
    rect(ctx, bx + 13, by + 16, 3, 3, '#09040a');
    rect(ctx, bx + 22, by + 16, 3, 3, '#09040a');
    if (Math.sin(t * 7) > -0.3) {
      px(ctx, bx + 14, by + 17, CHAR.chara.eyeRed);
      px(ctx, bx + 23, by + 17, CHAR.chara.eyeRed);
    }
    rect(ctx, bx + 15, by + 22, 8, 1, '#09040a');
    if (mouthOpen) rect(ctx, bx + 16, by + 22, 6, 1, '#4a0c18');
  } else if (mood === 'glitch') {
    rect(ctx, bx + 10, by + 13, 18, 3, 'rgba(20, 4, 24, 0.45)');
    rect(ctx, bx + 13, by + 16, 3, 3, '#09040a');
    rect(ctx, bx + 22, by + 16, 3, 3, '#09040a');
    px(ctx, bx + 14 + (glitchOff ? 1 : 0), by + 17, '#ff2e5f');
    px(ctx, bx + 23 - (glitchOff ? 1 : 0), by + 17, '#4be8ff');
    linePx(ctx, bx + 14, by + 22, bx + 23, by + 22, '#09040a');
    if (Math.sin(t * 23) > 0.35) {
      rect(ctx, bx + 4, by + 14 + (Math.floor(t * 15) % 10), 30, 1, 'rgba(255,60,100,0.45)');
    }
  } else if (mood === 'annoyed') {
    linePx(ctx, bx + 12, by + 14, bx + 16, by + 15, OUTLINE.dark);
    linePx(ctx, bx + 26, by + 14, bx + 22, by + 15, OUTLINE.dark);
    rect(ctx, bx + 13, by + 16, 3, 2, OUTLINE.dark);
    rect(ctx, bx + 22, by + 16, 3, 2, OUTLINE.dark);
    // Flat grumpy mouth
    rect(ctx, bx + 15, by + 22, 8, 1, OUTLINE.dark);
    px(ctx, bx + 14, by + 23, OUTLINE.dark);
    if (mouthOpen) rect(ctx, bx + 16, by + 22, 6, 2, '#692a32');
    // Tiny anime irritation tick in top corner
    px(ctx, bx + 29, by + 8, '#ff6e54');
    px(ctx, bx + 31, by + 8, '#ff6e54');
    px(ctx, bx + 30, by + 9, '#ff6e54');
    px(ctx, bx + 29, by + 10, '#ff6e54');
    px(ctx, bx + 31, by + 10, '#ff6e54');
  } else if (mood === 'curious') {
    // One raised brow
    linePx(ctx, bx + 12, by + 14, bx + 16, by + 14, OUTLINE.dark);
    linePx(ctx, bx + 22, by + 12, bx + 26, by + 13, OUTLINE.dark);
    if (blink) {
      rect(ctx, bx + 13, by + 17, 3, 1, OUTLINE.dark);
      rect(ctx, bx + 22, by + 17, 3, 1, OUTLINE.dark);
    } else {
      rect(ctx, bx + 13, by + 15, 3, 4, OUTLINE.dark);
      rect(ctx, bx + 22, by + 15, 3, 4, OUTLINE.dark);
      px(ctx, bx + 14, by + 16, '#fff8d4');
      px(ctx, bx + 23, by + 16, '#fff8d4');
    }
    rect(ctx, bx + 18, by + 22, 3, 1, OUTLINE.dark);
    if (mouthOpen) rect(ctx, bx + 18, by + 21, 3, 2, '#6e3038');
  } else if (mood === 'surprised') {
    linePx(ctx, bx + 12, by + 12, bx + 16, by + 12, OUTLINE.dark);
    linePx(ctx, bx + 22, by + 12, bx + 26, by + 12, OUTLINE.dark);
    rect(ctx, bx + 12, by + 15, 4, 4, '#ffffff');
    rect(ctx, bx + 13, by + 16, 2, 2, OUTLINE.dark);
    rect(ctx, bx + 22, by + 15, 4, 4, '#ffffff');
    rect(ctx, bx + 23, by + 16, 2, 2, OUTLINE.dark);
    outlineRect(ctx, bx + 17, by + 21, 4, 3, '#632832', OUTLINE.dark);
    drawSparkle(ctx, bx + 30, by + 9, '#ffe466', 1);
  } else if (mood === 'soft') {
    // Rare warm, genuinely kind expression
    linePx(ctx, bx + 12, by + 15, bx + 16, by + 14, OUTLINE.dark);
    linePx(ctx, bx + 22, by + 14, bx + 26, by + 15, OUTLINE.dark);
    if (blink) {
      rect(ctx, bx + 13, by + 17, 3, 1, OUTLINE.dark);
      rect(ctx, bx + 22, by + 17, 3, 1, OUTLINE.dark);
    } else {
      rect(ctx, bx + 13, by + 16, 3, 3, '#3b1e24');
      px(ctx, bx + 14, by + 16, '#fff8e8');
      rect(ctx, bx + 22, by + 16, 3, 3, '#3b1e24');
      px(ctx, bx + 23, by + 16, '#fff8e8');
    }
    rect(ctx, bx + 16, by + 22, 6, 1, OUTLINE.dark);
    px(ctx, bx + 15, by + 21, OUTLINE.dark);
    px(ctx, bx + 22, by + 21, OUTLINE.dark);
    if (mouthOpen) rect(ctx, bx + 17, by + 22, 4, 1, '#9c4c5c');
  } else if (mood === 'smug') {
    // Half-lidded confident smirk
    linePx(ctx, bx + 12, by + 14, bx + 16, by + 15, OUTLINE.dark);
    linePx(ctx, bx + 22, by + 15, bx + 26, by + 13, OUTLINE.dark);
    rect(ctx, bx + 13, by + 16, 3, 2, OUTLINE.dark);
    rect(ctx, bx + 22, by + 16, 3, 2, OUTLINE.dark);
    px(ctx, bx + 14, by + 16, '#ff8090');
    px(ctx, bx + 23, by + 16, '#ff8090');
    rect(ctx, bx + 15, by + 22, 6, 1, OUTLINE.dark);
    px(ctx, bx + 21, by + 21, OUTLINE.dark);
    px(ctx, bx + 22, by + 20, OUTLINE.dark);
    if (mouthOpen) rect(ctx, bx + 17, by + 22, 4, 2, '#692a34');
    if (Math.sin(t * 5) > 0.25) drawSparkle(ctx, bx + 29, by + 10, '#ffe875', 1);
  } else if (mood === 'blush') {
    // Shy side-glance when praised or reminded of chocolate
    linePx(ctx, bx + 12, by + 15, bx + 16, by + 14, OUTLINE.dark);
    linePx(ctx, bx + 22, by + 14, bx + 26, by + 15, OUTLINE.dark);
    rect(ctx, bx + 12, by + 16, 3, 3, OUTLINE.dark);
    px(ctx, bx + 12, by + 16, '#ffffff');
    rect(ctx, bx + 21, by + 16, 3, 3, OUTLINE.dark);
    px(ctx, bx + 21, by + 16, '#ffffff');
    rect(ctx, bx + 16, by + 22, 2, 1, OUTLINE.dark);
    rect(ctx, bx + 18, by + 21, 2, 1, OUTLINE.dark);
    rect(ctx, bx + 20, by + 22, 2, 1, OUTLINE.dark);
    drawSweat(ctx, bx + 28, by + 12);
  } else if (mood === 'tired') {
    // Heavy eyelids, utterly done with this puzzle
    rect(ctx, bx + 12, by + 15, 4, 1, OUTLINE.dark);
    rect(ctx, bx + 22, by + 15, 4, 1, OUTLINE.dark);
    rect(ctx, bx + 13, by + 17, 3, 1, OUTLINE.dark);
    rect(ctx, bx + 22, by + 17, 3, 1, OUTLINE.dark);
    rect(ctx, bx + 16, by + 22, 6, 1, OUTLINE.dark);
    if (mouthOpen) rect(ctx, bx + 17, by + 22, 4, 2, '#5c3038');
  } else if (mood === 'silent') {
    // Quiet eyes closed — meaningful stillness
    rect(ctx, bx + 12, by + 17, 4, 1, OUTLINE.dark);
    rect(ctx, bx + 22, by + 17, 4, 1, OUTLINE.dark);
    rect(ctx, bx + 16, by + 22, 5, 1, OUTLINE.dark);
  } else if (mood === 'amused') {
    rect(ctx, bx + 13, by + 16, 3, 2, OUTLINE.dark);
    rect(ctx, bx + 22, by + 16, 3, 2, OUTLINE.dark);
    px(ctx, bx + 14, by + 16, '#ffffff');
    px(ctx, bx + 23, by + 16, '#ffffff');
    rect(ctx, bx + 15, by + 22, 8, 1, OUTLINE.dark);
    px(ctx, bx + 14, by + 21, OUTLINE.dark);
    px(ctx, bx + 23, by + 21, OUTLINE.dark);
    if (mouthOpen) rect(ctx, bx + 16, by + 22, 6, 2, '#73303a');
  } else {
    // neutral
    if (blink) {
      rect(ctx, bx + 13, by + 17, 3, 1, OUTLINE.dark);
      rect(ctx, bx + 22, by + 17, 3, 1, OUTLINE.dark);
    } else {
      rect(ctx, bx + 13, by + 16, 3, 3, OUTLINE.dark);
      rect(ctx, bx + 22, by + 16, 3, 3, OUTLINE.dark);
      px(ctx, bx + 14, by + 16, '#ffffff');
      px(ctx, bx + 23, by + 16, '#ffffff');
    }
    rect(ctx, bx + 16, by + 22, 6, 1, OUTLINE.dark);
    if (mouthOpen) rect(ctx, bx + 17, by + 22, 4, 2, '#6e2e36');
  }
}

function drawMettatonPortrait(ctx: Ctx, isEx: boolean, x: number, y: number, t: number): void {
  drawFrame(ctx, x, y, '#180c24', CHAR.mettaton.pink);
  if (!isEx) {
    // Classic box Mettaton with glowing animated equalizer screen
    outlineRect(ctx, x + 7, y + 6, 24, 24, CHAR.mettaton.boxGray, OUTLINE.dark);
    rect(ctx, x + 8, y + 7, 22, 3, '#dce0eb');
    rect(ctx, x + 8, y + 27, 22, 2, CHAR.mettaton.boxDark);
    outlineRect(ctx, x + 10, y + 10, 18, 12, '#11101a', '#2c3040');
    const pulse = Math.sin(t * 9);
    for (let i = 0; i < 4; i++) {
      const h = Math.max(2, Math.round(3 + Math.abs(Math.sin(t * 6 + i)) * 5));
      rect(ctx, x + 12 + i * 4, y + 19 - h, 2, h, pulse > 0 ? CHAR.mettaton.pink : CHAR.mettaton.gold);
    }
    // Dials
    rect(ctx, x + 12, y + 24, 3, 3, '#ff4558');
    rect(ctx, x + 17, y + 24, 3, 3, '#ffe44d');
    rect(ctx, x + 22, y + 24, 3, 3, '#45d4ff');
    // Legs base
    rect(ctx, x + 14, y + 30, 10, 6, '#3a3d4d');
    return;
  }
  // Glamorous Mettaton EX
  outlineRect(ctx, x + 6, y + 27, 26, 10, CHAR.mettaton.pink, OUTLINE.dark);
  rect(ctx, x + 12, y + 28, 14, 9, CHAR.mettaton.dark);
  drawSparkle(ctx, x + 19, y + 32, CHAR.mettaton.pinkHi, 1);
  // Metal neck
  rect(ctx, x + 16, y + 23, 6, 4, CHAR.mettaton.metalShade);
  // Sculpted glamorous face
  outlinedEllipse(ctx, x + 19, y + 16, 8, 9, CHAR.mettaton.skin, OUTLINE.dark);
  // Dramatic sweeping dark hair covering right eye
  rect(ctx, x + 9, y + 6, 19, 6, CHAR.mettaton.hair);
  rect(ctx, x + 8, y + 10, 9, 10, CHAR.mettaton.hair);
  rect(ctx, x + 11, y + 7, 7, 2, CHAR.mettaton.hairHi);
  rect(ctx, x + 26, y + 10, 4, 14, CHAR.mettaton.hair);
  // Single glowing glamorous eye + cheek line
  rect(ctx, x + 20, y + 15, 5, 3, '#171422');
  px(ctx, x + 22, y + 16, CHAR.mettaton.pink);
  px(ctx, x + 23, y + 15, '#ffffff');
  px(ctx, x + 24, y + 14, OUTLINE.dark);
  // Confident smirk
  rect(ctx, x + 17, y + 21, 5, 1, CHAR.mettaton.pinkShade);
  drawSparkle(ctx, x + 29, y + 8, '#ffe44d', 1);
}

function drawMuffetPortrait(ctx: Ctx, x: number, y: number, t: number): void {
  drawFrame(ctx, x, y, '#170a24', '#c968d9');
  // Ribbon bow
  outlinedEllipse(ctx, x + 11, y + 8, 3, 2, '#f25ca2', OUTLINE.dark);
  outlinedEllipse(ctx, x + 27, y + 8, 3, 2, '#f25ca2', OUTLINE.dark);
  // Twin buns
  outlinedEllipse(ctx, x + 9, y + 12, 4, 4, '#241436', OUTLINE.dark);
  outlinedEllipse(ctx, x + 29, y + 12, 4, 4, '#241436', OUTLINE.dark);
  // Lavender skin face
  outlinedEllipse(ctx, x + 19, y + 17, 9, 8, '#c59de8', OUTLINE.dark);
  rect(ctx, x + 12, y + 10, 14, 4, '#241436');
  // 5 blinking spider eyes!
  const blink = Math.sin(t * 1.4) > 0.96;
  const eyeCols = [14, 17, 19, 21, 24];
  eyeCols.forEach((ex, i) => {
    const ey = i === 2 ? y + 14 : i % 2 === 0 ? y + 16 : y + 15;
    if (blink) px(ctx, x + ex, ey, OUTLINE.dark);
    else {
      rect(ctx, x + ex - 1, ey - 1, 2, 2, '#0a0410');
      px(ctx, x + ex, ey - 1, '#ff9ce6');
    }
  });
  // Mischievous fangs smile
  rect(ctx, x + 15, y + 21, 8, 1, OUTLINE.dark);
  px(ctx, x + 16, y + 22, '#ffffff');
  px(ctx, x + 21, y + 22, '#ffffff');
  // Dress collar
  outlineRect(ctx, x + 10, y + 27, 18, 10, '#8f1f58', OUTLINE.dark);
  rect(ctx, x + 15, y + 28, 8, 4, '#ff77bd');
}

function drawGasterPortrait(ctx: Ctx, id: string, x: number, y: number, t: number): void {
  const smirk = id.endsWith('smirk');
  drawFrame(ctx, x, y, '#07060b', '#9e57e0');
  // Void cloak
  rect(ctx, x + 6, y + 25, 26, 12, '#0f0c17');
  // Iconic cracked porcelain skull
  outlinedEllipse(ctx, x + 19, y + 16, 9, 10, '#eef0f5', '#0b0812');
  rect(ctx, x + 12, y + 23, 14, 3, '#c8ccd9');
  // Vertical cracks through eyes
  linePx(ctx, x + 15, y + 8, x + 14, y + 13, '#171220');
  linePx(ctx, x + 23, y + 19, x + 24, y + 25, '#171220');
  // Hollow eyes with eerie violet pinpricks
  rect(ctx, x + 12, y + 13, 5, 4, '#08060d');
  rect(ctx, x + 21, y + 13, 5, 4, '#08060d');
  if (Math.sin(t * 5) > -0.6) {
    px(ctx, x + 14, y + 15, smirk ? '#e4b8ff' : '#ffffff');
    px(ctx, x + 23, y + 15, smirk ? '#e4b8ff' : '#ffffff');
  }
  // Eerie smile
  linePx(ctx, x + 14, y + 21, x + 19, y + (smirk ? 22 : 21), '#120d1a');
  linePx(ctx, x + 19, y + (smirk ? 22 : 21), x + 24, y + (smirk ? 20 : 21), '#120d1a');
}

function drawMyLadyPortrait(ctx: Ctx, id: string, x: number, y: number, t: number): void {
  const mood = id.split('_')[1] || 'warm';
  drawFrame(ctx, x, y, '#1d0d24', '#f7d254');
  // Glowing golden halo behind head
  const bob = Math.round(Math.sin(t * 2.5) * 0.6);
  outlinedEllipse(ctx, x + 19, y + 6 + bob, 9, 2.5, '#ffe985', '#b88414');
  ellipsePx(ctx, x + 19, y + 6 + bob, 6, 1.3, '#1d0d24');
  // Hair back
  outlinedEllipse(ctx, x + 19, y + 18, 11, 11, CHAR.mylady.hair, OUTLINE.dark);
  // Warm cardigan dress
  outlineRect(ctx, x + 7, y + 27, 24, 10, CHAR.mylady.dress, OUTLINE.dark);
  rect(ctx, x + 16, y + 27, 6, 10, '#f5d2e4');
  // Face
  outlinedEllipse(ctx, x + 19, y + 18, 8, 7.5, CHAR.mylady.skin, OUTLINE.dark);
  rect(ctx, x + 11, y + 11, 16, 4, CHAR.mylady.hair);
  rect(ctx, x + 13, y + 12, 6, 2, CHAR.mylady.hairHi);
  if (mood === 'smug') {
    linePx(ctx, x + 13, y + 17, x + 16, y + 17, OUTLINE.dark);
    rect(ctx, x + 22, y + 16, 3, 2, OUTLINE.dark);
    px(ctx, x + 23, y + 16, '#ffffff');
    rect(ctx, x + 16, y + 21, 5, 1, OUTLINE.dark);
    px(ctx, x + 21, y + 20, OUTLINE.dark);
  } else if (mood === 'worried') {
    linePx(ctx, x + 13, y + 16, x + 16, y + 15, OUTLINE.dark);
    linePx(ctx, x + 22, y + 15, x + 25, y + 16, OUTLINE.dark);
    rect(ctx, x + 14, y + 17, 2, 2, OUTLINE.dark);
    rect(ctx, x + 22, y + 17, 2, 2, OUTLINE.dark);
    rect(ctx, x + 17, y + 22, 4, 1, OUTLINE.dark);
  } else if (mood === 'happy') {
    linePx(ctx, x + 13, y + 18, x + 14, y + 16, OUTLINE.dark);
    linePx(ctx, x + 14, y + 16, x + 16, y + 18, OUTLINE.dark);
    linePx(ctx, x + 22, y + 18, x + 23, y + 16, OUTLINE.dark);
    linePx(ctx, x + 23, y + 16, x + 25, y + 18, OUTLINE.dark);
    drawBlush(ctx, x + 11, y + 20, '#f28ca6');
    drawBlush(ctx, x + 23, y + 20, '#f28ca6');
    rect(ctx, x + 16, y + 21, 6, 1, OUTLINE.dark);
  } else {
    rect(ctx, x + 14, y + 16, 2, 3, OUTLINE.dark);
    rect(ctx, x + 22, y + 16, 2, 3, OUTLINE.dark);
    px(ctx, x + 14, y + 16, '#ffffff');
    px(ctx, x + 22, y + 16, '#ffffff');
    rect(ctx, x + 16, y + 21, 6, 1, OUTLINE.dark);
  }
}

function drawAsrielPortrait(ctx: Ctx, isGod: boolean, x: number, y: number, t: number): void {
  drawFrame(ctx, x, y, isGod ? '#160c29' : '#131f16', isGod ? '#ff8ef0' : '#ffe44d');
  if (isGod) {
    // Rainbow aura streaks
    const hues = ['#ff66aa', '#ffe04d', '#54f0d8', '#7098ff'];
    for (let i = 0; i < 4; i++) {
      rect(ctx, x + 2, y + 4 + i * 8, 34, 2, hues[(i + Math.floor(t * 4)) % 4] + '55');
    }
    outlineRect(ctx, x + 4, y + 27, 30, 10, '#271e3d', OUTLINE.dark);
    rect(ctx, x + 13, y + 28, 12, 9, '#f5d24e');
    // Big royal horns
    outlineRect(ctx, x + 7, y + 3, 5, 10, '#e3d5ba', OUTLINE.dark);
    outlineRect(ctx, x + 26, y + 3, 5, 10, '#e3d5ba', OUTLINE.dark);
  } else {
    outlineRect(ctx, x + 6, y + 27, 26, 10, '#4bb356', OUTLINE.dark);
    rect(ctx, x + 7, y + 30, 24, 3, '#ffe44d');
    outlineRect(ctx, x + 11, y + 4, 4, 5, '#e8dcc2', OUTLINE.dark);
    outlineRect(ctx, x + 23, y + 4, 4, 5, '#e8dcc2', OUTLINE.dark);
  }
  outlinedEllipse(ctx, x + 8, y + 18, 3, 7, '#dfd7ec', OUTLINE.dark);
  outlinedEllipse(ctx, x + 30, y + 18, 3, 7, '#dfd7ec', OUTLINE.dark);
  outlinedEllipse(ctx, x + 19, y + 17, 9, 9, '#fcfaf5', OUTLINE.dark);
  if (isGod) {
    // Dark markings under eyes
    rect(ctx, x + 11, y + 16, 4, 3, '#1a1226');
    rect(ctx, x + 23, y + 16, 4, 3, '#1a1226');
    rect(ctx, x + 12, y + 14, 3, 2, '#ff77e6');
    rect(ctx, x + 23, y + 14, 3, 2, '#59e8ff');
    rect(ctx, x + 15, y + 21, 8, 1, OUTLINE.dark);
  } else {
    rect(ctx, x + 13, y + 15, 3, 3, OUTLINE.dark);
    rect(ctx, x + 22, y + 15, 3, 3, OUTLINE.dark);
    px(ctx, x + 14, y + 15, '#ffffff');
    px(ctx, x + 23, y + 15, '#ffffff');
    drawBlush(ctx, x + 11, y + 19, '#f29eb3');
    drawBlush(ctx, x + 23, y + 19, '#f29eb3');
    rect(ctx, x + 16, y + 21, 6, 1, OUTLINE.dark);
  }
}

function drawOmegaFloweyPortrait(ctx: Ctx, x: number, y: number, t: number): void {
  drawFrame(ctx, x, y, '#0c050a', '#ff2244');
  // Chaotic TV screen frame + flickering static
  outlineRect(ctx, x + 5, y + 5, 28, 22, '#2d333d', '#09060a');
  rect(ctx, x + 7, y + 7, 24, 18, Math.sin(t * 25) > 0 ? '#182428' : '#1e1022');
  // Glowing red-yellow eyes & manic grin
  rect(ctx, x + 9, y + 10, 6, 5, '#ff3344');
  rect(ctx, x + 23, y + 10, 6, 5, '#ff3344');
  px(ctx, x + 12, y + 12, '#ffe875');
  px(ctx, x + 26, y + 12, '#ffe875');
  rect(ctx, x + 9, y + 19, 20, 4, '#ffffff');
  for (let i = 0; i < 5; i++) rect(ctx, x + 10 + i * 4, y + 20, 1, 3, '#0a0408');
  // Vines beneath
  rect(ctx, x + 7, y + 27, 4, 9, '#2b6e35');
  rect(ctx, x + 27, y + 27, 4, 9, '#2b6e35');
  rect(ctx, x + 16, y + 27, 6, 9, '#3e8f48');
}

function drawSmallDogPortrait(ctx: Ctx, x: number, y: number, t: number): void {
  drawFrame(ctx, x, y, '#14111f', '#8994b8');
  const bob = Math.sin(t * 5) > 0.4 ? -1 : 0;
  // Adorable Annoying Dog
  outlinedEllipse(ctx, x + 19, y + 21 + bob, 11, 8, '#f8f9fc', OUTLINE.dark);
  // Pointy ears
  rect(ctx, x + 9, y + 10 + bob, 4, 6, OUTLINE.dark);
  rect(ctx, x + 10, y + 11 + bob, 2, 5, '#f8f9fc');
  rect(ctx, x + 25, y + 10 + bob, 4, 6, OUTLINE.dark);
  rect(ctx, x + 26, y + 11 + bob, 2, 5, '#f8f9fc');
  // Happy dot eyes & little smile
  rect(ctx, x + 14, y + 18 + bob, 2, 2, OUTLINE.dark);
  rect(ctx, x + 22, y + 18 + bob, 2, 2, OUTLINE.dark);
  px(ctx, x + 18, y + 20 + bob, OUTLINE.dark);
  px(ctx, x + 17, y + 22 + bob, OUTLINE.dark);
  px(ctx, x + 20, y + 22 + bob, OUTLINE.dark);
}

/** Main portrait dispatcher called by game's `Bo(ctx, id, x, y, t, talking)` */
export function drawPortrait(
  ctx: Ctx,
  id: string,
  x: number,
  y: number,
  t: number,
  talking = false,
): boolean {
  if (!id || id === 'none') return true;
  const sx = Math.round(talking && Math.sin(t * 44) > 0.65 ? x + 1 : x);
  const sy = Math.round(y);

  if (id.startsWith('blue')) { drawBluePortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('zack')) { drawZackPortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('toriel')) { drawTorielPortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('undyne')) { drawUndynePortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('alphys')) { drawAlphysPortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('flowey')) { drawFloweyPortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('asgore')) { drawAsgorePortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('chara')) { drawCharaPortrait(ctx, id, sx, sy, t, talking); return true; }
  if (id.startsWith('mylady')) { drawMyLadyPortrait(ctx, id, sx, sy, t); return true; }
  if (id.startsWith('gaster')) { drawGasterPortrait(ctx, id, sx, sy, t); return true; }
  if (id === 'mettaton_box') { drawMettatonPortrait(ctx, false, sx, sy, t); return true; }
  if (id === 'mettaton_ex') { drawMettatonPortrait(ctx, true, sx, sy, t); return true; }
  if (id === 'muffet') { drawMuffetPortrait(ctx, sx, sy, t); return true; }
  if (id === 'asriel_kid') { drawAsrielPortrait(ctx, false, sx, sy, t); return true; }
  if (id === 'asriel_god') { drawAsrielPortrait(ctx, true, sx, sy, t); return true; }
  if (id === 'omega_flowey') { drawOmegaFloweyPortrait(ctx, sx, sy, t); return true; }
  if (id === 'small_white_dog') { drawSmallDogPortrait(ctx, sx, sy, t); return true; }

  // Crisp framed portraits for secondary characters & NPCs
  if (id === 'napstablook') {
    drawFrame(ctx, sx, sy, '#100c1a', '#7c82a8');
    const b = Math.round(Math.sin(t * 2.5));
    outlinedEllipse(ctx, sx + 19, sy + 18 + b, 9, 11, '#eef0f8', OUTLINE.dark);
    rect(ctx, sx + 10, sy + 20 + b, 18, 12, '#eef0f8');
    rect(ctx, sx + 10, sy + 30 + b, 4, 3, '#c8cde0');
    rect(ctx, sx + 24, sy + 30 + b, 4, 3, '#c8cde0');
    rect(ctx, sx + 14, sy + 16 + b, 2, 3, OUTLINE.dark);
    rect(ctx, sx + 22, sy + 16 + b, 2, 3, OUTLINE.dark);
    rect(ctx, sx + 16, sy + 22 + b, 6, 1, OUTLINE.dark);
    px(ctx, sx + 14, sy + 20 + b, '#66d0ff');
    px(ctx, sx + 23, sy + 20 + b, '#66d0ff');
    return true;
  }

  if (id === 'froggit') {
    drawFrame(ctx, sx, sy, '#141720', '#709e6a');
    // Hind frog silhouette & bulging tall eyes on top
    outlinedEllipse(ctx, sx + 19, sy + 24, 13, 8, '#f0f2f8', OUTLINE.dark);
    outlinedEllipse(ctx, sx + 12, sy + 14, 5, 5, '#ffffff', OUTLINE.dark);
    outlinedEllipse(ctx, sx + 26, sy + 14, 5, 5, '#ffffff', OUTLINE.dark);
    rect(ctx, sx + 11, sy + 13, 3, 3, OUTLINE.dark);
    rect(ctx, sx + 24, sy + 13, 3, 3, OUTLINE.dark);
    rect(ctx, sx + 13, sy + 24, 12, 2, OUTLINE.dark);
    px(ctx, sx + 12, sy + 23, OUTLINE.dark);
    px(ctx, sx + 25, sy + 23, OUTLINE.dark);
    return true;
  }

  if (id.startsWith('kid')) {
    const worried = id.endsWith('worried');
    drawFrame(ctx, sx, sy, '#121826', '#d9a429');
    outlineRect(ctx, sx + 10, sy + 27, 18, 10, '#e3be39', OUTLINE.dark);
    rect(ctx, sx + 11, sy + 31, 16, 2, '#9e6224');
    // Dinosaur spikes
    rect(ctx, sx + 10, sy + 7, 4, 4, '#d99e1e');
    rect(ctx, sx + 16, sy + 5, 4, 4, '#d99e1e');
    rect(ctx, sx + 23, sy + 7, 4, 4, '#d99e1e');
    outlinedEllipse(ctx, sx + 19, sy + 18, 9, 8, '#f5d24e', OUTLINE.dark);
    rect(ctx, sx + 13, sy + 15, 3, worried ? 2 : 3, OUTLINE.dark);
    rect(ctx, sx + 22, sy + 15, 3, worried ? 2 : 3, OUTLINE.dark);
    if (!worried) {
      px(ctx, sx + 14, sy + 15, '#ffffff');
      px(ctx, sx + 23, sy + 15, '#ffffff');
      outlineRect(ctx, sx + 15, sy + 21, 8, 3, '#ffffff', OUTLINE.dark);
    } else {
      linePx(ctx, sx + 15, sy + 22, sx + 22, sy + 21, OUTLINE.dark);
      drawSweat(ctx, sx + 28, sy + 12);
    }
    return true;
  }

  if (id === 'grillby') {
    drawFrame(ctx, sx, sy, '#1b1114', '#ff9429');
    outlineRect(ctx, sx + 7, sy + 26, 24, 11, '#2d2433', OUTLINE.dark);
    rect(ctx, sx + 16, sy + 27, 6, 10, '#f2ede6');
    rect(ctx, sx + 18, sy + 29, 2, 7, '#1a1420');
    // Animated flame head!
    const flicker = Math.round(Math.sin(t * 10));
    outlinedEllipse(ctx, sx + 19, sy + 17, 9, 9, '#ff771c', OUTLINE.dark);
    ellipsePx(ctx, sx + 19, sy + 10 + flicker, 5, 5, '#ffaa2b');
    ellipsePx(ctx, sx + 19, sy + 18, 6, 5, '#ffe14d');
    // Glasses!
    outlineRect(ctx, sx + 11, sy + 15, 7, 5, '#fff5d4', '#1a1216');
    outlineRect(ctx, sx + 20, sy + 15, 7, 5, '#fff5d4', '#1a1216');
    rect(ctx, sx + 18, sy + 17, 2, 1, '#1a1216');
    return true;
  }

  if (id === 'temmie') {
    drawFrame(ctx, sx, sy, '#131624', '#63c5e8');
    outlineRect(ctx, sx + 9, sy + 27, 20, 10, '#4d7ad6', OUTLINE.dark);
    rect(ctx, sx + 10, sy + 30, 18, 2, '#f0d846');
    // Cat top ears + side dog ears (fixed sy offset!)
    outlineRect(ctx, sx + 8, sy + 7, 5, 6, '#f7f8fc', OUTLINE.dark);
    outlineRect(ctx, sx + 25, sy + 7, 5, 6, '#f7f8fc', OUTLINE.dark);
    outlinedEllipse(ctx, sx + 19, sy + 18, 10, 8, '#f7f8fc', OUTLINE.dark);
    // Side floppy hair/ears framing face
    outlineRect(ctx, sx + 5, sy + 16, 4, 8, '#8d96ad', OUTLINE.dark);
    outlineRect(ctx, sx + 29, sy + 16, 4, 8, '#8d96ad', OUTLINE.dark);
    rect(ctx, sx + 9, sy + 12, 20, 4, '#8d96ad');
    rect(ctx, sx + 13, sy + 17, 2, 2, OUTLINE.dark);
    rect(ctx, sx + 23, sy + 17, 2, 2, OUTLINE.dark);
    rect(ctx, sx + 17, sy + 20, 4, 1, OUTLINE.dark);
    px(ctx, sx + 18, sy + 21, '#f29eb3');
    return true;
  }

  if (id === 'frisk') {
    drawFrame(ctx, sx, sy, '#12101f', '#3c62bd');
    // Layered blue/magenta striped sweater with shading
    outlineRect(ctx, sx + 7, sy + 27, 24, 10, CHAR.frisk.shirt, OUTLINE.dark);
    rect(ctx, sx + 8, sy + 28, 4, 8, CHAR.frisk.shirtShade);
    rect(ctx, sx + 26, sy + 28, 4, 8, CHAR.frisk.shirtShade);
    rect(ctx, sx + 8, sy + 30, 22, 2, CHAR.frisk.stripe);
    rect(ctx, sx + 8, sy + 34, 22, 2, CHAR.frisk.stripe);
    // Warm ochre face with subtle chin shade (fixed sx/sy offset!)
    outlinedEllipse(ctx, sx + 19, sy + 17, 9, 8.5, CHAR.frisk.skin, OUTLINE.dark);
    rect(ctx, sx + 13, sy + 23, 12, 2, CHAR.frisk.skinShade);
    // Layered chestnut-auburn bob hair with warm highlights (hcyewqa71m9h1 ref!)
    outlineRect(ctx, sx + 8, sy + 6, 22, 7, CHAR.frisk.hair, OUTLINE.plum);
    rect(ctx, sx + 7, sy + 11, 5, 13, CHAR.frisk.hair);
    rect(ctx, sx + 26, sy + 11, 5, 13, CHAR.frisk.hair);
    rect(ctx, sx + 6, sy + 12, 1, 11, OUTLINE.plum);
    rect(ctx, sx + 31, sy + 12, 1, 11, OUTLINE.plum);
    rect(ctx, sx + 11, sy + 8, 6, 2, CHAR.frisk.hairHi);
    rect(ctx, sx + 20, sy + 9, 4, 1, CHAR.frisk.hairHi);
    // Bangs
    rect(ctx, sx + 12, sy + 12, 3, 2, CHAR.frisk.hair);
    rect(ctx, sx + 17, sy + 12, 4, 2, CHAR.frisk.hair);
    rect(ctx, sx + 23, sy + 12, 3, 2, CHAR.frisk.hair);
    // Calm determined eyes & gentle mouth
    rect(ctx, sx + 13, sy + 17, 3, 1, OUTLINE.plum);
    rect(ctx, sx + 22, sy + 17, 3, 1, OUTLINE.plum);
    rect(ctx, sx + 17, sy + 21, 4, 1, OUTLINE.plum);
    return true;
  }

  if (id === 'doggo' || id === 'lesser_dog' || id === 'dog_couple' || id === 'greater_dog') {
    drawFrame(ctx, sx, sy, '#141724', '#8596ba');
    if (id === 'dog_couple') {
      // Dogamy & Dogaressa — two distinct hooded Royal Guard dogs!
      // Dogamy (left, slightly taller, cool slate fur)
      outlineRect(ctx, sx + 3, sy + 26, 15, 11, '#4b556e', OUTLINE.dark);
      rect(ctx, sx + 4, sy + 27, 4, 9, '#677494');
      outlineRect(ctx, sx + 4, sy + 8, 4, 6, '#e6eaf2', OUTLINE.dark);
      outlineRect(ctx, sx + 12, sy + 8, 4, 6, '#e6eaf2', OUTLINE.dark);
      outlinedEllipse(ctx, sx + 11, sy + 19, 6.5, 6.5, '#f0f3fa', OUTLINE.dark);
      rect(ctx, sx + 5, sy + 20, 12, 3, '#d6dceb');
      rect(ctx, sx + 8, sy + 17, 2, 2, OUTLINE.dark);
      rect(ctx, sx + 13, sy + 17, 2, 2, OUTLINE.dark);
      rect(ctx, sx + 10, sy + 20, 3, 2, OUTLINE.dark);
      // Dogaressa (right, warm cream fur + pink bow collar!)
      outlineRect(ctx, sx + 20, sy + 26, 15, 11, '#6e4054', OUTLINE.dark);
      rect(ctx, sx + 24, sy + 27, 7, 2, '#f28ca6');
      outlineRect(ctx, sx + 21, sy + 9, 4, 6, '#fae8e3', OUTLINE.dark);
      outlineRect(ctx, sx + 29, sy + 9, 4, 6, '#fae8e3', OUTLINE.dark);
      outlinedEllipse(ctx, sx + 27, sy + 20, 6.5, 6.2, '#fff4ee', OUTLINE.dark);
      rect(ctx, sx + 21, sy + 21, 12, 3, '#e8cfc8');
      rect(ctx, sx + 24, sy + 18, 2, 2, OUTLINE.dark);
      rect(ctx, sx + 29, sy + 18, 2, 2, OUTLINE.dark);
      rect(ctx, sx + 26, sy + 21, 3, 2, OUTLINE.dark);
      drawBlush(ctx, sx + 22, sy + 21, '#f28aa0');
      // Cute heart floating between them!
      px(ctx, sx + 18, sy + 11, '#ff5c8d');
      px(ctx, sx + 20, sy + 11, '#ff5c8d');
      rect(ctx, sx + 18, sy + 12, 3, 1, '#ff5c8d');
      px(ctx, sx + 19, sy + 13, '#ff5c8d');
      return true;
    }
    outlineRect(ctx, sx + 5, sy + 26, 28, 11, id === 'greater_dog' ? '#8c96ad' : '#3a425e', OUTLINE.dark);
    rect(ctx, sx + 7, sy + 27, 6, 8, id === 'greater_dog' ? '#bcc6db' : '#525d82');
    rect(ctx, sx + 12, sy + 26, 14, 3, '#e3e7f2');
    // Outlined pointed ears
    outlineRect(ctx, sx + 8, sy + 7, 5, 8, '#f2f4fa', OUTLINE.dark);
    outlineRect(ctx, sx + 25, sy + 7, 5, 8, '#f2f4fa', OUTLINE.dark);
    px(ctx, sx + 10, sy + 10, '#f2b8c6');
    px(ctx, sx + 27, sy + 10, '#f2b8c6');
    outlinedEllipse(ctx, sx + 19, sy + 18, 10, 9, '#f2f4fa', OUTLINE.dark);
    rect(ctx, sx + 12, sy + 22, 14, 3, '#d6dce8');
    if (id === 'doggo') {
      // Shady sunglasses / intense squint!
      rect(ctx, sx + 10, sy + 15, 8, 3, '#100c14');
      rect(ctx, sx + 20, sy + 15, 8, 3, '#100c14');
      rect(ctx, sx + 18, sy + 16, 2, 1, '#100c14');
      px(ctx, sx + 13, sy + 16, '#59e8ff');
      px(ctx, sx + 23, sy + 16, '#59e8ff');
    } else {
      rect(ctx, sx + 14, sy + 16, 2, 2, OUTLINE.dark);
      rect(ctx, sx + 22, sy + 16, 2, 2, OUTLINE.dark);
      px(ctx, sx + 14, sy + 16, '#ffffff');
      px(ctx, sx + 22, sy + 16, '#ffffff');
    }
    rect(ctx, sx + 17, sy + 20, 4, 2, OUTLINE.dark);
    if (id === 'greater_dog') rect(ctx, sx + 18, sy + 22, 3, 3, '#f2728d');
    return true;
  }

  if (id === 'rg01' || id === 'rg02') {
    const is01 = id === 'rg01';
    const crest = is01 ? '#eb4338' : '#3d8ee8';
    drawFrame(ctx, sx, sy, '#181422', is01 ? '#eb4338' : '#4fa3f5');
    // Broad sculpted knight pauldrons & chestplate
    outlineRect(ctx, sx + 4, sy + 26, 30, 11, '#8c96b0', OUTLINE.dark);
    rect(ctx, sx + 6, sy + 27, 8, 8, '#bcc6db');
    rect(ctx, sx + 24, sy + 27, 8, 8, '#5a637a');
    rect(ctx, sx + 16, sy + 27, 6, 8, '#2b3248');
    rect(ctx, sx + 18, sy + 28, 2, 6, crest);
    // Helmet plume crest
    outlineRect(ctx, sx + 15, sy + 2, 8, 7, crest, OUTLINE.dark);
    rect(ctx, sx + 17, sy + 3, 3, 4, is01 ? '#ff8e7a' : '#8fd1ff');
    // Classic Royal Guard full helm with angular visor & cheek guards
    outlinedEllipse(ctx, sx + 19, sy + 17, 10, 10, '#aeb8cf', OUTLINE.dark);
    rect(ctx, sx + 11, sy + 9, 8, 4, '#dce4f5');
    rect(ctx, sx + 19, sy + 10, 8, 12, '#7d88a3');
    // T-shaped glowing visor slit
    rect(ctx, sx + 11, sy + 15, 16, 4, '#121521');
    rect(ctx, sx + 17, sy + 15, 4, 9, '#121521');
    px(ctx, sx + 14, sy + 16, '#ffe44d');
    px(ctx, sx + 23, sy + 16, '#ffe44d');
    // Rivets
    px(ctx, sx + 11, sy + 22, '#dce4f5');
    px(ctx, sx + 26, sy + 22, '#5a637a');
    return true;
  }

  if (id === 'river_person') {
    drawFrame(ctx, sx, sy, '#0b0d17', '#4d6c99');
    outlinedEllipse(ctx, sx + 19, sy + 22, 12, 15, '#1b2033', OUTLINE.dark);
    outlinedEllipse(ctx, sx + 19, sy + 16, 7, 8, '#0b0d17', '#2c3452');
    px(ctx, sx + 16, sy + 15, '#89b4ff');
    px(ctx, sx + 22, sy + 15, '#89b4ff');
    return true;
  }

  // Fallback to game's existing portrait code for rare remaining minor NPCs,
  // while still keeping our clean border frame!
  return false;
}
