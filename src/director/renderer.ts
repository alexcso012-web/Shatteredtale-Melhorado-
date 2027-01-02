/**
 * Crisp Canvas 2D pixel-art Scene Director renderer for Shatteredtale V4.2.
 * Upgrades character entrances, exits, surprise sequences, Toriel's rescue &
 * basement farewell walk, and NPC proximity turning on the native 320×240 grid.
 */
import type { STVisualsAPI } from '../visuals';
import {
  clamp01,
  computeBlueEntrance,
  computeBridgeBrothers,
  computeFacingToward,
  computeHopOffset,
  easeOutCubic,
  isOverlayOwned,
  lerp,
} from './choreography';
import type { ActorState, Dir, DirectorState, EmoteKind, SurpriseKind } from './types';

const W = 320;
const H = 240;

type Ctx = CanvasRenderingContext2D;

export const NPC_SPRITE_TO_CHAR: Readonly<Record<string, string>> = {
  blue_npc: 'blue',
  zack_npc: 'zack',
  toriel: 'toriel',
  undyne_npc: 'undyne',
  alphys_npc: 'alphys',
  asgore_npc: 'asgore',
  mettaton_npc: 'mettaton',
  mettaton_ex_npc: 'mettaton',
  muffet_npc: 'muffet',
  napstablook: 'napstablook',
  mylady_npc: 'mylady',
  tpv53_mylady_npc: 'mylady',
  tpv53_black_cat_npc: 'black_cat',
  kid_monster_npc: 'kid',
  tpv53_kid_npc: 'kid',
  froggit_npc: 'froggit',
  gaster_npc: 'gaster',
  flowey: 'flowey',
};

const ALL_LIVING_NPC_SPRITES: ReadonlySet<string> = new Set([
  ...Object.keys(NPC_SPRITE_TO_CHAR),
  'doggo_npc',
  'dogs_couple_npc',
  'lesser_dog_npc',
  'greater_dog_npc',
  'gerson_npc',
  'grillby_npc',
  'burgerpants_npc',
  'bratty_npc',
  'catty_npc',
  'shopkeeper_npc',
  'innkeeper_npc',
  'nicecream_npc',
  'river_person_npc',
  'town_bunny',
  'town_bear',
  'town_kid',
  'clam_girl_npc',
  'onion_npc',
  'heats_npc',
  'fuku_fire_npc',
  'temmie_npc',
  'temmie_artist',
  'temmie_chef',
  'temmie_shop',
  'temmie_sleepy',
  'temmie_rival',
  'art_luma_npc',
  'art_mina_npc',
  'art_teo_npc',
  'rg_guard_npc',
  'guard_helper_npc',
  'resort_bellhop_npc',
  'resort_npc',
  'librarian_npc',
  'angler_npc',
  'loox_npc',
  'moldsmal_npc',
  'vegetoid_npc',
  'whimsun_npc',
  'mad_dummy_npc',
  'amalgamate_npc',
  'spider_baker_npc',
]);

function drawFallbackChar(ctx: Ctx, sprite: string, cx: number, feetY: number, facing: Dir, walkPhase: number, t: number): void {
  const bob = Math.abs(Math.sin(walkPhase)) > 0.35 ? -1 : 0;
  const x = Math.round(cx - 8);
  const y = Math.round(feetY - 22 + bob);

  if (sprite === 'napstablook') {
    const floatY = y + Math.round(Math.sin(t * 3) * 2);
    r(ctx, x + 2, floatY + 2, 12, 14, '#f0f4ff');
    r(ctx, x + 3, floatY, 10, 4, '#ffffff');
    r(ctx, x + 2, floatY + 14, 3, 3, '#d7e2f5');
    r(ctx, x + 7, floatY + 15, 3, 3, '#d7e2f5');
    r(ctx, x + 11, floatY + 14, 3, 3, '#d7e2f5');
    r(ctx, x + 5, floatY + 6, 2, 2, '#181828');
    r(ctx, x + 9, floatY + 6, 2, 2, '#181828');
    r(ctx, x + 6, floatY + 10, 4, 1, '#3a3a52');
    return;
  }
  if (sprite === 'mettaton') {
    r(ctx, x + 1, y + 3, 14, 12, '#cfd6e6');
    r(ctx, x + 2, y + 4, 12, 10, '#e6ecf8');
    r(ctx, x + 4, y + 6, 2, 2, '#ff4fc8');
    r(ctx, x + 7, y + 6, 2, 2, '#ffe44d');
    r(ctx, x + 10, y + 6, 2, 2, '#42f5ff');
    r(ctx, x + 4, y + 10, 8, 2, '#222838');
    r(ctx, x + 6, y + 15, 4, 6, '#384056');
    return;
  }
  if (sprite === 'muffet') {
    r(ctx, x + 3, y + 1, 10, 8, '#6e3a8c');
    r(ctx, x + 1, y + 2, 3, 4, '#b85fe0');
    r(ctx, x + 12, y + 2, 3, 4, '#b85fe0');
    r(ctx, x + 5, y + 4, 2, 2, '#110818');
    r(ctx, x + 9, y + 4, 2, 2, '#110818');
    r(ctx, x + 3, y + 9, 10, 9, '#d63f76');
    r(ctx, x + 5, y + 18, 2, 4, '#36164a');
    r(ctx, x + 9, y + 18, 2, 4, '#36164a');
    return;
  }
  if (sprite === 'mylady') {
    const haloY = y - 3 + Math.round(Math.sin(t * 2.6) * 0.7);
    // Golden halo matching canonical CHAR.mylady
    r(ctx, x + 3, haloY, 10, 2, '#ffe875');
    r(ctx, x + 5, haloY - 1, 6, 1, '#fffbe0');
    r(ctx, x + 3, y, 10, 8, '#f7d8c2');
    r(ctx, x + 2, y, 12, 3, '#45285e');
    r(ctx, x + 2, y + 2, 2, 6, '#45285e');
    r(ctx, x + 12, y + 2, 2, 6, '#45285e');
    r(ctx, x + 5, y + 4, 2, 2, '#110818');
    r(ctx, x + 9, y + 4, 2, 2, '#110818');
    r(ctx, x + 2, y + 9, 12, 10, '#a83c72');
    r(ctx, x + 6, y + 9, 4, 8, '#f5d2e4');
    r(ctx, x + 4, y + 12, 8, 1, '#f7d254');
    return;
  }
  if (sprite === 'black_cat') {
    const by = y + 9;
    r(ctx, x + 3, by, 10, 8, '#181424');
    r(ctx, x + 3, by + 4, 10, 2, '#d93d5a');
    r(ctx, x + 3, by - 2, 2, 3, '#181424');
    r(ctx, x + 11, by - 2, 2, 3, '#181424');
    r(ctx, x + 5, by + 2, 2, 2, '#ffd94a');
    r(ctx, x + 9, by + 2, 2, 2, '#ffd94a');
    r(ctx, x + 12, by + 4 + Math.round(Math.sin(t * 5)), 3, 2, '#1d1629');
    r(ctx, x + 4, by + 8, 2, 4, '#110818');
    r(ctx, x + 10, by + 8, 2, 4, '#110818');
    return;
  }
  if (sprite === 'froggit') {
    const fy = y + 10;
    r(ctx, x + 2, fy, 12, 8, '#eef3f0');
    r(ctx, x + 4, fy - 2, 3, 3, '#ffffff');
    r(ctx, x + 9, fy - 2, 3, 3, '#ffffff');
    r(ctx, x + 5, fy - 1, 1, 2, '#110818');
    r(ctx, x + 10, fy - 1, 1, 2, '#110818');
    r(ctx, x + 5, fy + 4, 6, 1, '#5d6b66');
    r(ctx, x + 1, fy + 7, 4, 3, '#cfd8d3');
    r(ctx, x + 11, fy + 7, 4, 3, '#cfd8d3');
    return;
  }
  if (sprite === 'chara') {
    r(ctx, x + 3, y, 10, 9, '#f0d4bc');
    r(ctx, x + 2, y - 1, 12, 4, '#5c3824');
    r(ctx, x + 5, y + 4, 2, 2, '#8b1e2d');
    r(ctx, x + 9, y + 4, 2, 2, '#8b1e2d');
    r(ctx, x + 3, y + 9, 10, 8, '#2d7a46');
    r(ctx, x + 3, y + 12, 10, 2, '#e6d85c');
    r(ctx, x + 4, y + 17, 3, 5, '#4a2f1e');
    r(ctx, x + 9, y + 17, 3, 5, '#4a2f1e');
    return;
  }
  if (sprite === 'gaster') {
    r(ctx, x + 4, y - 1, 8, 9, '#f4f6fc');
    r(ctx, x + 5, y + 2, 2, 3, '#05050a');
    r(ctx, x + 9, y + 2, 2, 3, '#05050a');
    r(ctx, x + 6, y, 1, 3, '#05050a');
    r(ctx, x + 9, y + 5, 1, 3, '#05050a');
    r(ctx, x + 2, y + 8, 12, 14, '#090910');
    r(ctx, x + 6, y + 12, 4, 2, '#e8ecf5');
    return;
  }
  if (sprite === 'kid' || sprite === 'monster_kid' || sprite === 'kid_monster_npc' || sprite === 'tpv53_kid_npc') {
    const ky = y + 6;
    const bounce = Math.abs(Math.sin(t * 6)) > 0.45 ? -1 : 0;
    // Striped yellow sweater & dino head safety fallback (never a purple rectangle!)
    r(ctx, x + 5, ky + 12, 2, 3, '#d9a429');
    r(ctx, x + 9, ky + 12, 2, 3, '#d9a429');
    r(ctx, x + 4, ky + 7 + bounce, 8, 6, '#e8c23e');
    r(ctx, x + 4, ky + 10 + bounce, 8, 1, '#9e6224');
    r(ctx, x + 4, ky + 1 + bounce, 8, 6, '#f5d24e');
    r(ctx, x + (facing === 'right' ? 1 : 11), ky + 10 + bounce, 3, 2, '#d9a429');
    r(ctx, x + 6, ky - 1 + bounce, 2, 2, '#d99e1e');
    r(ctx, x + 9, ky - 1 + bounce, 2, 2, '#d99e1e');
    if (facing !== 'up') {
      const eyeOff = facing === 'left' ? -1 : facing === 'right' ? 1 : 0;
      r(ctx, x + 5 + eyeOff, ky + 3 + bounce, 2, 2, '#110818');
      r(ctx, x + 9 + eyeOff, ky + 3 + bounce, 2, 2, '#110818');
    }
    return;
  }
  if (sprite === 'annoying_dog' || sprite === 'dog') {
    r(ctx, x + 2, y + 10, 12, 7, '#f6f7fb');
    r(ctx, x + 2, y + 7, 3, 4, '#f6f7fb');
    r(ctx, x + 11, y + 7, 3, 4, '#f6f7fb');
    r(ctx, x + 5, y + 12, 1, 1, '#110818');
    r(ctx, x + 10, y + 12, 1, 1, '#110818');
    r(ctx, x + 7, y + 14, 2, 1, '#110818');
    return;
  }
  // Subtle directional marker fallback (only reached for truly unknown sprite keys)
  r(ctx, x + 4, y + 4, 8, 12, facing === 'up' ? '#3a3458' : '#7b6fa8');
}

let silhouetteCanvas: HTMLCanvasElement | null = null;
let silhouetteCtx: CanvasRenderingContext2D | null = null;

function getVisuals(): STVisualsAPI | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { __ST_VISUALS__?: STVisualsAPI }).__ST_VISUALS__;
}

function getSilhouetteBuffer(): { c: HTMLCanvasElement; ctx: Ctx } | null {
  if (typeof document === 'undefined') return null;
  if (!silhouetteCanvas) {
    silhouetteCanvas = document.createElement('canvas');
    silhouetteCanvas.width = 48;
    silhouetteCanvas.height = 56;
    silhouetteCtx = silhouetteCanvas.getContext('2d');
    if (silhouetteCtx) silhouetteCtx.imageSmoothingEnabled = false;
  }
  return silhouetteCtx ? { c: silhouetteCanvas, ctx: silhouetteCtx } : null;
}

function r(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawSoftGlow(ctx: Ctx, cx: number, cy: number, radius: number, color: string): void {
  const g = ctx.createRadialGradient(Math.round(cx), Math.round(cy), 0, Math.round(cx), Math.round(cy), radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(Math.round(cx), Math.round(cy), radius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a character sprite with optional dark silhouette tinting (0 = full color,
 * 1 = pure dark silhouette) while keeping razor-sharp pixel outlines.
 */
function drawSpriteWithSilhouette(
  ctx: Ctx,
  drawFn: (c: Ctx, ox: number, oy: number) => void,
  x: number,
  y: number,
  silhouette: number,
  alpha = 1,
  tintColor = '#0a0816',
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  drawFn(ctx, rx, ry);

  if (silhouette > 0.02) {
    const buf = getSilhouetteBuffer();
    if (buf) {
      buf.ctx.clearRect(0, 0, buf.c.width, buf.c.height);
      buf.ctx.globalCompositeOperation = 'source-over';
      drawFn(buf.ctx, 14, 14);
      buf.ctx.globalCompositeOperation = 'source-in';
      buf.ctx.fillStyle = tintColor;
      buf.ctx.fillRect(0, 0, buf.c.width, buf.c.height);
      buf.ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = clamp01(alpha) * clamp01(silhouette);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buf.c, rx - 14, ry - 14);
    }
  }
  ctx.restore();
}

export function drawDustPuff(
  ctx: Ctx,
  x: number,
  y: number,
  progress: number,
  dir: number = 1,
  color = '#d9e6f7',
): void {
  const p = clamp01(progress);
  const alpha = Math.max(0, 1 - p);
  if (alpha <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = alpha * 0.85;
  for (let i = 0; i < 4; i++) {
    const spread = p * (6 + i * 3);
    const px = Math.round(x + dir * spread + (i % 2 === 0 ? -1 : 1) * p * 2);
    const py = Math.round(y - p * (3 + i * 1.4));
    const sz = Math.max(2, Math.round(4 - p * 2.2));
    r(ctx, px, py, sz, sz, i === 0 ? '#ffffff' : color);
  }
  ctx.restore();
}

export function drawEmoteBubble(
  ctx: Ctx,
  x: number,
  y: number,
  kind: EmoteKind,
  age: number,
  t: number,
): void {
  const pop = easeOutCubic(clamp01(age / 0.14));
  const bounce = age < 0.25 ? Math.round(-Math.sin((age / 0.25) * Math.PI) * 3) : Math.round(Math.sin(t * 6) * 0.7);
  const bx = Math.round(x - 7);
  const by = Math.round(y - 16 + bounce + (1 - pop) * 4);
  const bw = kind === '...' ? 18 : 14;
  const bh = 12;

  ctx.save();
  ctx.globalAlpha = clamp01(pop * 1.15);
  // Crisp bordered bubble + tail
  r(ctx, bx - 1, by - 1, bw + 2, bh + 2, '#110818');
  r(ctx, bx, by, bw, bh, '#fffdf7');
  r(ctx, bx + Math.floor(bw / 2) - 2, by + bh, 4, 2, '#110818');
  r(ctx, bx + Math.floor(bw / 2) - 1, by + bh, 2, 1, '#fffdf7');

  const cx = bx + Math.floor(bw / 2);
  const cy = by + 2;
  if (kind === '!') {
    r(ctx, cx - 1, cy, 2, 5, '#e62e3d');
    r(ctx, cx - 1, cy + 6, 2, 2, '#e62e3d');
  } else if (kind === '?') {
    r(ctx, cx - 2, cy, 4, 1, '#2f5fa8');
    r(ctx, cx + 1, cy + 1, 1, 2, '#2f5fa8');
    r(ctx, cx - 1, cy + 3, 2, 1, '#2f5fa8');
    r(ctx, cx - 1, cy + 4, 1, 1, '#2f5fa8');
    r(ctx, cx - 1, cy + 6, 2, 2, '#2f5fa8');
  } else if (kind === '...') {
    const step = Math.floor(t * 4) % 4;
    for (let i = 0; i < 3; i++) {
      r(ctx, bx + 4 + i * 4, cy + 3 - (step === i ? 1 : 0), 2, 2, step === i ? '#553075' : '#2a2238');
    }
  } else if (kind === 'heart') {
    r(ctx, cx - 3, cy + 1, 2, 2, '#ff355e');
    r(ctx, cx + 1, cy + 1, 2, 2, '#ff355e');
    r(ctx, cx - 3, cy + 2, 6, 2, '#ff355e');
    r(ctx, cx - 2, cy + 4, 4, 2, '#ff355e');
    r(ctx, cx - 1, cy + 6, 2, 1, '#ff355e');
  } else if (kind === 'note') {
    r(ctx, cx, cy, 2, 6, '#38b6ff');
    r(ctx, cx + 1, cy, 3, 2, '#38b6ff');
    r(ctx, cx - 2, cy + 5, 3, 2, '#38b6ff');
  } else if (kind === 'star') {
    r(ctx, cx - 1, cy, 2, 8, '#ffbe26');
    r(ctx, cx - 3, cy + 3, 6, 2, '#ffbe26');
    r(ctx, cx - 1, cy + 3, 2, 2, '#ffffff');
  } else if (kind === 'sweat') {
    const drop = Math.floor(t * 5) % 2;
    r(ctx, cx - 1, cy + drop, 2, 2, '#62c8ff');
    r(ctx, cx - 2, cy + 2 + drop, 4, 3, '#38a6f5');
    r(ctx, cx - 1, cy + 5 + drop, 2, 1, '#1e6ec4');
    r(ctx, cx - 1, cy + 2 + drop, 1, 1, '#ffffff');
  } else if (kind === 'spark') {
    r(ctx, cx, cy, 1, 7, '#ffe44d');
    r(ctx, cx - 3, cy + 3, 7, 1, '#ffe44d');
    r(ctx, cx - 1, cy + 2, 3, 3, '#fff9d6');
  } else if (kind === 'angry') {
    r(ctx, cx - 3, cy + 1, 2, 2, '#ff2e43');
    r(ctx, cx + 1, cy + 1, 2, 2, '#ff2e43');
    r(ctx, cx - 3, cy + 5, 2, 2, '#ff2e43');
    r(ctx, cx + 1, cy + 5, 2, 2, '#ff2e43');
    r(ctx, cx - 1, cy + 3, 2, 2, '#ff8a38');
  } else if (kind === 'shock') {
    r(ctx, cx - 3, cy, 2, 5, '#ff2e43');
    r(ctx, cx - 3, cy + 6, 2, 2, '#ff2e43');
    r(ctx, cx + 1, cy, 2, 5, '#ff2e43');
    r(ctx, cx + 1, cy + 6, 2, 2, '#ff2e43');
  } else if (kind === 'wave') {
    const sw = Math.floor(t * 7) % 2;
    r(ctx, cx - 2, cy + 2, 4, 4, '#f4c095');
    r(ctx, cx - 2 + sw, cy, 1, 3, '#f4c095');
    r(ctx, cx + sw, cy, 1, 3, '#f4c095');
    r(ctx, cx + 2, cy + 1 + sw, 1, 3, '#f4c095');
  }
  ctx.restore();
}

function snowHash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Draws a crisp jagged Undertale-style stepped pixel pine tree with snow caps.
 */
function drawSnowPineSilhouette(ctx: Ctx, x: number, baseY: number, scale: number, tint: string, snowCap: string): void {
  const s = scale;
  const trunkW = Math.max(4, Math.round(5 * s));
  const trunkH = Math.round(9 * s);
  r(ctx, x - Math.floor(trunkW / 2), baseY - trunkH, trunkW, trunkH, '#0f1628');

  // 3 layered stepped conifer boughs with true triangular tapering
  const tiers = [
    { top: baseY - Math.round(22 * s), h: Math.round(14 * s), maxW: Math.round(30 * s) },
    { top: baseY - Math.round(34 * s), h: Math.round(14 * s), maxW: Math.round(24 * s) },
    { top: baseY - Math.round(45 * s), h: Math.round(14 * s), maxW: Math.round(16 * s) },
  ];
  for (const tier of tiers) {
    for (let row = 0; row < tier.h; row++) {
      const k = row / Math.max(1, tier.h - 1);
      const w = Math.max(2, Math.round(2 + (tier.maxW - 2) * k));
      const ry = tier.top + row;
      r(ctx, x - Math.floor(w / 2), ry, w, 1, tint);
      // Natural irregular snow dusting clinging to upper edges of each branch
      if (row <= 3 || (row === tier.h - 1 && tier.maxW > 20)) {
        const sw = Math.max(2, w - (row === 0 ? 0 : 2));
        if (row <= 2) {
          r(ctx, x - Math.floor(sw / 2), ry, sw, 1, row === 0 ? '#dbe9fa' : snowCap);
        }
      }
    }
  }
}

function drawSnowfall(ctx: Ctx, t: number, count = 34, speed = 24): void {
  for (let i = 0; i < count; i++) {
    const sx = snowHash(i * 1.37) * W;
    const sy = snowHash(i * 2.91) * H;
    const drift = (t * (6 + snowHash(i + 7) * 10) + Math.sin(t * (1.2 + snowHash(i + 3)) + i) * 7);
    const fx = ((sx + drift) % (W + 8) + (W + 8)) % (W + 8) - 4;
    const fy = (sy + t * (speed * (0.65 + snowHash(i + 13) * 0.7))) % H;
    const sz = i % 6 === 0 ? 2 : 1;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(238,247,255,0.88)' : 'rgba(182,212,248,0.52)';
    ctx.fillRect(Math.round(fx), Math.round(fy), sz, sz);
  }
}

function drawColdBreathPuff(ctx: Ctx, x: number, y: number, phase: number): void {
  const p = phase % 1;
  if (p > 0.65) return;
  const k = p / 0.65;
  ctx.save();
  ctx.globalAlpha = (1 - k) * 0.6;
  r(ctx, x - k * 6, y - k * 3, Math.round(2 + k * 2), 2, '#e8f5ff');
  ctx.restore();
}

function drawPixelFireball(ctx: Ctx, cx: number, cy: number, radius: number): void {
  const rx = Math.round(cx);
  const ry = Math.round(cy);
  drawSoftGlow(ctx, rx, ry, radius * 2.1, 'rgba(255, 136, 36, 0.62)');
  ctx.fillStyle = '#ff6a1a';
  ctx.beginPath();
  ctx.arc(rx, ry, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffaa2b';
  ctx.beginPath();
  ctx.arc(rx - 1, ry, radius * 0.74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6c4';
  ctx.beginPath();
  ctx.arc(rx - 2, ry - 1, radius * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Renders the upgraded theatrical surprise sequences matching V4.2's `surpriseOverlayKind`.
 */
export function drawSurpriseScene(
  ctx: Ctx,
  kind: SurpriseKind,
  progress: number,
  t: number,
  isGenocide = false,
): boolean {
  const vis = getVisuals();
  if (!vis || kind === 'none') return false;
  const p = clamp01(progress);

  ctx.save();
  switch (kind) {
    case 'blue': {
      // Iconic Snowdin Forest silhouette entrance for Blue Natsuki
      const seq = computeBlueEntrance(p);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      if (isGenocide) {
        bgGrad.addColorStop(0, 'rgba(5, 8, 18, 0.94)');
        bgGrad.addColorStop(0.55, 'rgba(11, 16, 32, 0.9)');
        bgGrad.addColorStop(1, 'rgba(6, 8, 16, 0.95)');
      } else {
        bgGrad.addColorStop(0, 'rgba(10, 16, 36, 0.9)');
        bgGrad.addColorStop(0.55, 'rgba(19, 32, 58, 0.84)');
        bgGrad.addColorStop(1, 'rgba(11, 17, 34, 0.9)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle moonlit fog band behind pine silhouettes
      drawSoftGlow(ctx, 162, 74, 130, isGenocide ? 'rgba(64, 92, 138, 0.14)' : 'rgba(92, 146, 214, 0.18)');

      // Crisp stepped pine silhouettes framing the clearing
      drawSnowPineSilhouette(ctx, 26, 106, 1.25, '#121d38', '#5675a6');
      drawSnowPineSilhouette(ctx, 68, 104, 0.98, '#162647', '#6182b5');
      drawSnowPineSilhouette(ctx, 248, 104, 1.02, '#152342', '#5b7cb0');
      drawSnowPineSilhouette(ctx, 294, 108, 1.32, '#0d162c', '#45618f');

      // Snow-covered forest clearing & crisp path
      r(ctx, 0, 100, W, 36, '#cad9ee');
      r(ctx, 0, 100, W, 2, '#f2f8ff');
      r(ctx, 0, 108, W, 20, '#dde8f7');
      r(ctx, 0, 134, W, 12, '#8fa6cc');
      r(ctx, 0, 136, W, 8, '#384c73');

      // Alternating crisp footprints left behind by Blue in the snow
      const blueX = Math.round(lerp(286, 174, seq.walkAmount));
      let fpIdx = 0;
      for (let fx = 282; fx > blueX + 14; fx -= 13) {
        r(ctx, fx, 118 + (fpIdx % 2 === 0 ? 0 : 3), 5, 2, '#9cb4d6');
        r(ctx, fx + 1, 118 + (fpIdx % 2 === 0 ? 0 : 3), 3, 1, '#7e99c2');
        fpIdx++;
      }

      // Frisk standing still in the snow, turning cautiously toward the footsteps
      const friskFacing: Dir = p > 0.14 ? 'right' : 'down';
      const friskAlert = p > 0.24 && p < 0.6;
      vis.drawFrisk(ctx, 118, 102, friskFacing, 0);
      if (friskAlert) {
        drawEmoteBubble(ctx, 126, 98, '!', p - 0.24, t);
      }

      // Soft shadow vignette on the right where Blue emerges calmly
      const shadowGrad = ctx.createLinearGradient(236, 0, W, 0);
      shadowGrad.addColorStop(0, 'rgba(6,10,20,0)');
      shadowGrad.addColorStop(1, 'rgba(4,6,14,0.88)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(236, 0, W - 236, 160);

      // Subtle foreground bush silhouettes at bottom edges
      drawSnowPineSilhouette(ctx, 16, 224, 0.9, '#0a1226', '#2a3d61');
      drawSnowPineSilhouette(ctx, 304, 226, 0.95, '#0a1226', '#2a3d61');

      // Blue Natsuki walking smoothly from dark silhouette to crisp full color!
      const isWalking = p < 0.56;
      const walkPhase = isWalking ? seq.walkAmount * 16 : 0;
      const greetBob = seq.greetAmount > 0 && !isGenocide ? Math.round(-Math.sin(seq.greetAmount * Math.PI) * 1.5) : 0;
      const blueY = 100 + greetBob;

      drawSpriteWithSilhouette(
        ctx,
        (c, ox, oy) => vis.drawBlue(c, ox, oy, 'left', walkPhase, t),
        blueX,
        blueY,
        seq.silhouette,
        easeOutCubic(clamp01(p / 0.14)),
        '#080a16',
      );

      // Subtle casual raised hand gesture cleanly to the left of Blue's shoulder
      if (!isGenocide && seq.greetAmount > 0.25) {
        const wy = blueY + 9 - Math.round(seq.greetAmount * 2);
        r(ctx, blueX - 2, wy, 4, 3, '#110818');
        r(ctx, blueX - 1, wy + 1, 2, 1, '#f4d1b5');
      }

      // Iconic glowing cyan wolf-eye glint inside the silhouette!
      if (seq.eyeGlow > 0.05) {
        const ex = blueX + 5;
        const ey = blueY + 5;
        drawSoftGlow(ctx, ex, ey, isGenocide ? 10 : 7, `rgba(56, 200, 255, ${seq.eyeGlow * (isGenocide ? 0.88 : 0.72)})`);
        r(ctx, ex - 1, ey - 1, 2, 2, '#5ee6ff');
        r(ctx, ex, ey - 1, 1, 1, '#ffffff');
      }

      if (p > 0.58 && !isGenocide) {
        drawColdBreathPuff(ctx, blueX + 1, blueY + 7, (p - 0.58) * 3.5);
      }

      if (p > 0.72) {
        drawEmoteBubble(ctx, blueX + 8, blueY - 2, isGenocide ? '...' : 'note', p - 0.72, t);
      }

      drawSnowfall(ctx, t, isGenocide ? 20 : 34, isGenocide ? 18 : 26);
      r(ctx, 0, 0, W, 22, '#07050c');
      r(ctx, 0, H - 22, W, 22, '#07050c');
      r(ctx, 0, 22, W, 1, '#2a3c63');
      r(ctx, 0, H - 23, W, 1, '#2a3c63');
      break;
    }

    case 'brothers_bridge': {
      // Blue saunters calmly from the left while Zack dashes in excitedly on the wooden bridge
      const seq = computeBridgeBrothers(p);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, 'rgba(10, 18, 38, 0.92)');
      bgGrad.addColorStop(0.55, 'rgba(13, 22, 44, 0.94)');
      bgGrad.addColorStop(1, 'rgba(5, 8, 18, 0.96)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      drawSnowPineSilhouette(ctx, 36, 98, 1.15, '#12203e', '#5674a6');
      drawSnowPineSilhouette(ctx, 286, 98, 1.2, '#12203e', '#5674a6');

      // Deep snowy chasm cliffs framing beneath the wooden bridge
      r(ctx, 0, 128, 44, 112, '#0d182e');
      r(ctx, W - 44, 128, 44, 112, '#0d182e');
      r(ctx, 0, 128, 44, 3, '#3b5682');
      r(ctx, W - 44, 128, 44, 3, '#3b5682');
      // Timber bridge support beams
      for (let bx = 56; bx < W - 48; bx += 48) {
        r(ctx, bx, 128, 6, 48, '#2d1c14');
      }

      // Snowdin wooden chasm bridge with back rail behind characters!
      r(ctx, 0, 124, W, 8, '#3d281c');
      r(ctx, 0, 102, W, 24, '#5c3f2e');
      r(ctx, 0, 102, W, 2, '#d8e6f7');
      for (let bx = 8; bx < W; bx += 16) {
        r(ctx, bx, 104, 1, 20, '#3b261b');
        if (bx % 48 === 8) {
          r(ctx, bx - 2, 90, 5, 14, '#704d39');
          r(ctx, bx - 2, 88, 5, 3, '#eef6ff');
        }
      }
      r(ctx, 0, 95, W, 2, '#8b634b');

      // Characters grounded cleanly ON TOP of the bridge deck (feet around y=111)
      const friskFacing: Dir = p < 0.36 ? 'left' : 'right';
      vis.drawFrisk(ctx, 152, 94, friskFacing, 0);
      vis.drawBlue(ctx, seq.blueX, 92, seq.blueFacing, seq.blueWalk, t);

      if (seq.dustActive) {
        drawDustPuff(ctx, seq.zackX + 14, 112, (p * 3.2) % 1, 1);
      }
      vis.drawZack(ctx, seq.zackX, 92 + Math.round(seq.zackHopY), seq.zackFacing, seq.zackWalk, t);

      if (seq.alertVisible) {
        drawEmoteBubble(ctx, seq.zackX + 8, 90 + Math.round(seq.zackHopY), '!', p - 0.56, t);
      }

      drawSnowfall(ctx, t, 26, 24);
      r(ctx, 0, 0, W, 20, '#07050c');
      r(ctx, 0, H - 20, W, 20, '#07050c');
      break;
    }

    case 'undyne': {
      // Dramatic Waterfall spear ambush with cyan rim-light backdrop so silhouette pops!
      const shake = p > 0.24 && p < 0.62 ? Math.round(Math.sin(t * 72) * 4 * (1 - p)) : 0;
      ctx.translate(shake, Math.round(shake * 0.45));
      ctx.fillStyle = p > 0.28 && p < 0.38 ? 'rgba(110, 236, 255, 0.52)' : 'rgba(4, 12, 28, 0.92)';
      ctx.fillRect(-10, -10, W + 20, H + 20);

      // Glowing Waterfall rock ledge & jagged cliff spire rim-light behind Undyne
      drawSoftGlow(ctx, 202, 108, 66, 'rgba(66, 204, 245, 0.36)');
      r(ctx, 0, 120, W, 120, '#0d1930');
      r(ctx, 0, 120, W, 3, '#4dc5e8');
      r(ctx, 182, 106, 46, 14, '#13284a');
      r(ctx, 188, 94, 34, 12, '#163056');
      r(ctx, 194, 84, 22, 10, '#1a3864');
      r(ctx, 194, 84, 22, 2, '#4eaad6');
      r(ctx, 182, 106, 6, 2, '#3c8bb5');
      r(ctx, 222, 106, 6, 2, '#3c8bb5');

      // Spear streak slamming diagonally into the rock ledge
      const spearT = clamp01(p / 0.36);
      const sx = Math.round(lerp(-40, 166, spearT));
      const sy = Math.round(lerp(56, 118, spearT));
      drawSoftGlow(ctx, sx, sy, 22, 'rgba(94, 230, 255, 0.48)');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx - 44, sy - 14);
      ctx.lineTo(sx + 8, sy + 2);
      ctx.stroke();
      // Crisp spear arrowhead triangle
      ctx.fillStyle = '#5ee6ff';
      ctx.beginPath();
      ctx.moveTo(sx + 16, sy + 5);
      ctx.lineTo(sx + 2, sy - 4);
      ctx.lineTo(sx + 4, sy + 8);
      ctx.closePath();
      ctx.fill();

      // Impact shards & Undyne dropping onto the glowing rock ridge
      if (p > 0.32) {
        drawDustPuff(ctx, 166, 122, (p - 0.32) / 0.55, 1, '#5ee6ff');
        drawDustPuff(ctx, 158, 122, (p - 0.32) / 0.55, -1, '#5ee6ff');
        const dropT = easeOutCubic(clamp01((p - 0.32) / 0.24));
        const uy = Math.round(lerp(52, 99, dropT));
        const sil = p < 0.62 ? 1 : 1 - easeOutCubic(clamp01((p - 0.62) / 0.28));
        drawSpriteWithSilhouette(ctx, (c, ox, oy) => vis.drawUndyne(c, ox, oy, t), 192, uy, sil, 1, '#040a16');
        if (sil > 0.25) {
          drawSoftGlow(ctx, 198, uy + 4, 8, 'rgba(255, 228, 77, 0.78)');
          r(ctx, 197, uy + 3, 2, 2, '#ffe44d');
        }
        if (p > 0.5) {
          drawEmoteBubble(ctx, 200, uy - 2, '!', p - 0.5, t);
        }
      }
      vis.drawFrisk(ctx, 96, 104, 'right', 0);
      r(ctx, 0, 0, W, 18, '#040812');
      r(ctx, 0, H - 18, W, 18, '#040812');
      break;
    }

    case 'toriel_interrupt': {
      // Warm True Pacifist interruption in New Home corridor with golden pillar framing
      r(ctx, 0, 0, W, H, '#18100d');
      for (let px = 28; px < W; px += 76) {
        r(ctx, px, 0, 16, 122, '#241712');
        r(ctx, px + 2, 0, 2, 122, '#3b251c');
      }
      r(ctx, 0, 122, W, 118, '#2b1b13');
      r(ctx, 0, 122, W, 2, '#e3a84b');
      drawSoftGlow(ctx, 152, 102, 116, 'rgba(255, 196, 78, 0.26)');

      const recoil = p > 0.38 ? easeOutCubic(clamp01((p - 0.38) / 0.35)) * 42 : 0;
      const asgX = Math.round(210 + recoil);
      vis.drawAsgore(ctx, asgX, 92, t);
      vis.drawFrisk(ctx, 134, 106, p > 0.52 ? 'left' : 'right', 0);

      if (p < 0.42) {
        const fx = Math.round(lerp(24, 212, p / 0.42));
        drawPixelFireball(ctx, fx, 104, 10);
      } else {
        if (p < 0.56) {
          ctx.fillStyle = `rgba(255,224,140,${0.55 * (1 - (p - 0.42) / 0.14)})`;
          ctx.fillRect(0, 0, W, H);
        }
        const torT = easeOutCubic(clamp01((p - 0.42) / 0.36));
        const torX = Math.round(lerp(36, 160, torT));
        vis.drawToriel(ctx, torX, 102, 'right', torT < 0.98 ? torT * 14 : 0, t);
        vis.drawAlphys(ctx, 44, 103, t);
        vis.drawUndyne(ctx, 68, 101, t);
        vis.drawBlue(ctx, 90, 103, 'right', 0, t);
        vis.drawZack(ctx, 110, 103, 'right', 0, t);
        if (p > 0.72) {
          drawEmoteBubble(ctx, torX + 9, 98, 'heart', p - 0.72, t);
        }
      }
      break;
    }

    case 'asgore_mercy': {
      // Shattering of the MERCY button with crimson trident arc & legible split text
      r(ctx, 0, 0, W, H, 'rgba(14, 7, 10, 0.88)');
      const bx = 224;
      const by = 192;
      const bw = 72;
      const bh = 24;
      if (p < 0.36) {
        const u = p / 0.36;
        ctx.strokeStyle = 'rgba(255, 80, 32, 0.48)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(260, 186, 56, -Math.PI * 0.92, -Math.PI * 0.92 + u * Math.PI * 0.98);
        ctx.stroke();
        ctx.strokeStyle = '#ff2233';
        ctx.lineWidth = 3;
        ctx.stroke();
        r(ctx, bx, by, bw, bh, '#0d0812');
        ctx.strokeStyle = '#ff9632';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.fillStyle = '#ff9632';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('MERCY', bx + 17, by + 16);
      } else {
        const u = (p - 0.36) / 0.64;
        if (u < 0.24) {
          ctx.fillStyle = `rgba(255, 224, 165, ${0.55 * (1 - u / 0.24)})`;
          ctx.fillRect(bx - 12, by - 14, bw + 24, bh + 28);
        }
        ctx.save();
        ctx.translate(bx + 16 - u * 22, by + 12 + u * 20);
        ctx.rotate(-u * 0.6);
        r(ctx, -18, -11, 36, 22, '#240f08');
        ctx.strokeStyle = '#ff9632';
        ctx.lineWidth = 2;
        ctx.strokeRect(-18, -11, 36, 22);
        ctx.fillStyle = '#ff9632';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('MER', -11, 4);
        ctx.restore();
        ctx.save();
        ctx.translate(bx + 56 + u * 24, by + 12 + u * 22);
        ctx.rotate(u * 0.62);
        r(ctx, -18, -11, 36, 22, '#240f08');
        ctx.strokeStyle = '#ff9632';
        ctx.lineWidth = 2;
        ctx.strokeRect(-18, -11, 36, 22);
        ctx.fillStyle = '#ff9632';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('CY', -7, 4);
        ctx.restore();
        drawDustPuff(ctx, bx + bw / 2, by + bh / 2, u, 1, '#ff9632');
      }
      break;
    }

    case 'barrier_shatter': {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.92, Math.sin(p * Math.PI) * 0.9)})`;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const rad = easeOutCubic(p) * (76 + (i % 4) * 28);
        const sx = Math.round(160 + Math.cos(a) * rad);
        const sy = Math.round(120 + Math.sin(a) * rad * 0.72);
        r(ctx, sx - 3, sy - 3, 6, 6, i % 2 === 0 ? '#5ee6ff' : '#ffe44d');
      }
      break;
    }

    case 'kitchen_burst': {
      const shake = Math.round(Math.sin(t * 68) * 3 * (1 - p));
      ctx.translate(shake, 0);
      ctx.fillStyle = `rgba(255, 110, 42, ${0.42 * (1 - p)})`;
      ctx.fillRect(-6, -6, W + 12, H + 12);
      drawDustPuff(ctx, 160, 112, p, 1, '#fff3dc');
      drawDustPuff(ctx, 160, 112, p, -1, '#ffe44d');
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63;
        const sx = Math.round(160 + Math.cos(a) * p * 84);
        const sy = Math.round(112 + Math.sin(a) * p * 54);
        r(ctx, sx - 2, sy - 2, 5, 5, i % 2 === 0 ? '#ffe44d' : '#ff6a22');
      }
      break;
    }

    case 'kid_fall': {
      const shake = Math.round(Math.sin(t * 58) * 3 * (1 - p * 0.4));
      ctx.translate(shake, 0);
      r(ctx, -8, -8, W + 16, H + 16, 'rgba(5, 12, 28, 0.9)');
      drawSoftGlow(ctx, 210, 190, 96, 'rgba(54, 134, 214, 0.22)');
      // Diagonal Waterfall rain streaks
      for (let i = 0; i < 24; i++) {
        const rx = Math.round(((snowHash(i * 3.1) * W) - t * 48) % W + W) % W;
        const ry = Math.round(((snowHash(i * 5.7) * H) + t * 140) % H);
        ctx.fillStyle = 'rgba(130, 200, 255, 0.32)';
        ctx.fillRect(rx, ry, 1, 7);
      }
      r(ctx, 0, 102, 174, 22, '#2d4675');
      r(ctx, 0, 102, 174, 3, '#67b0e8');
      r(ctx, 0, 124, 164, 116, '#172540');
      vis.drawFrisk(ctx, 146, 86, 'right', 0);
      const ky = Math.round(86 + easeOutCubic(Math.min(1, p * 1.25)) * 42 + Math.sin(t * 18) * 1.5);
      vis.drawMonsterKid(ctx, 172, ky, t);
      drawEmoteBubble(ctx, 180, ky - 2, '!', p, t);
      break;
    }

    case 'kid_save': {
      ctx.fillStyle = `rgba(94, 230, 255, ${0.32 * (1 - p)})`;
      ctx.fillRect(0, 0, W, H);
      drawSoftGlow(ctx, 160, 112, 34 * (1 - p * 0.3), 'rgba(94, 230, 255, 0.45)');
      vis.drawMonsterKid(ctx, 152, Math.round(126 - easeOutCubic(p) * 28), t);
      drawEmoteBubble(ctx, 160, Math.round(120 - easeOutCubic(p) * 28), 'heart', p, t);
      break;
    }

    default:
      ctx.restore();
      return false;
  }

  ctx.restore();
  return true;
}

/**
 * Upgraded Toriel rescue entrance right after Flowey's tutorial battle:
 * blazing round fireball arc + ember trail -> Flowey jolts backward in shock ->
 * Toriel steps smoothly out of the right shadows with warm golden glow.
 */
export function drawTorielRescueScene(ctx: Ctx, progress: number, t: number): boolean {
  const vis = getVisuals();
  if (!vis) return false;
  const p = clamp01(progress);

  ctx.save();
  if (p > 0.48 && p < 0.66) {
    const f = 1 - (p - 0.48) / 0.18;
    ctx.fillStyle = `rgba(255, 200, 96, ${0.46 * f})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Roaring round fireball traveling from right to Flowey with ember trail
  if (p < 0.64) {
    const fbT = p / 0.64;
    const fx = Math.round(lerp(318, 128, easeOutCubic(fbT)));
    const fy = Math.round(92 + Math.sin(fbT * Math.PI) * -10);
    drawPixelFireball(ctx, fx, fy, 10);
    drawDustPuff(ctx, fx + 12, fy, (p * 3) % 1, 1, '#ffcf70');
  }

  // V7.1: SINGLE continuous Flowey instance across the entire [0, 1] rescue sequence!
  // Before impact: waits and recoils with shock as the fireball closes in (no gap, no duplicate).
  // After impact: jolts backward and tumbles left with panic dust.
  if (p <= 0.46) {
    const startled = p > 0.28;
    const shakeX = startled ? Math.round(Math.sin(t * 72) * 1.4) : 0;
    vis.drawFlowey(ctx, 138 + shakeX, 88, t * (startled ? 4 : 1.5), startled ? 'hesitant' : 'wicked');
    if (startled) {
      drawEmoteBubble(ctx, 146, 80, '!', p - 0.28, t);
    }
  } else {
    const flT = (p - 0.46) / 0.54;
    const flX = Math.round(138 - easeOutCubic(flT) * 145);
    const flHop = Math.round(computeHopOffset(Math.min(1, flT * 1.4), 12));
    drawDustPuff(ctx, flX + 10, 106, flT, 1, '#d8c9e0');
    vis.drawFlowey(ctx, flX, 88 + flHop, t * 6, 'hesitant');
  }

  // Toriel stepping smoothly into view from the right with warm lantern glow
  if (p > 0.34) {
    const torT = easeOutCubic(clamp01((p - 0.34) / 0.58));
    const torX = Math.round(lerp(316, 188, torT));
    drawSoftGlow(ctx, torX + 9, 98, 22, `rgba(255, 200, 110, ${0.28 * torT})`);
    vis.drawToriel(ctx, torX, 82, 'left', torT < 0.96 ? torT * 16 : 0, t);
    if (p > 0.8) {
      drawEmoteBubble(ctx, torX + 9, 78, 'heart', p - 0.8, t);
    }
  }

  ctx.restore();
  return true;
}

function getSleeveColor(sprite: string): string {
  switch (sprite) {
    case 'blue':
      return '#2a5ca8';
    case 'zack':
      return '#d9dde8';
    case 'toriel':
      return '#6d458a';
    case 'undyne':
      return '#3c4d70';
    case 'alphys':
      return '#eef2fa';
    case 'asgore':
      return '#7a3b7d';
    case 'mettaton':
      return '#ff55a3';
    case 'mylady':
      return '#a83c72';
    default:
      return '#2b589c';
  }
}

function getHandColor(sprite: string): string {
  switch (sprite) {
    case 'toriel':
    case 'asgore':
      return '#fff6ee';
    case 'undyne':
      return '#48b8d6';
    case 'alphys':
      return '#f2d95c';
    case 'kid':
      return '#f5d24e';
    case 'mettaton':
      return '#fce4ec';
    default:
      return '#f4d1b5';
  }
}

/**
 * Draws a crisp directional extended arm for pointing, reaching, or handshaking.
 */
function drawExtendedArm(
  ctx: Ctx,
  baseX: number,
  baseY: number,
  dir: Dir,
  length: number,
  sleeve: string,
  hand: string,
  shakeY = 0,
): void {
  const sy = Math.round(baseY + shakeY);
  const sx = Math.round(baseX);
  if (dir === 'right') {
    r(ctx, sx, sy - 1, length + 2, 4, '#110818');
    r(ctx, sx, sy, Math.max(1, length - 2), 2, sleeve);
    r(ctx, sx + Math.max(1, length - 2), sy, 3, 2, hand);
  } else if (dir === 'left') {
    r(ctx, sx - length - 2, sy - 1, length + 2, 4, '#110818');
    r(ctx, sx - length + 1, sy, Math.max(1, length - 2), 2, sleeve);
    r(ctx, sx - length - 1, sy, 3, 2, hand);
  } else if (dir === 'up') {
    r(ctx, sx - 1, sy - length - 2, 4, length + 2, '#110818');
    r(ctx, sx, sy - length + 1, 2, Math.max(1, length - 2), sleeve);
    r(ctx, sx, sy - length - 1, 2, 3, hand);
  } else {
    r(ctx, sx - 1, sy, 4, length + 2, '#110818');
    r(ctx, sx, sy, 2, Math.max(1, length - 2), sleeve);
    r(ctx, sx, sy + Math.max(1, length - 2), 2, 3, hand);
  }
}

/**
 * Draws an actual animated two-hand clasp directly on top of the overworld sprites
 * between an actor and the player (or another actor).
 */
function drawHandshakeClasp(
  ctx: Ctx,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  sleeveA: string,
  handA: string,
  t: number,
  progress: number,
): void {
  const reach = easeOutCubic(Math.min(1, progress * 3.2));
  const shakeY = progress > 0.16 && progress < 0.88 ? Math.round(Math.sin(t * 22) * 1.3) : 0;
  const dir: Dir = bx >= ax ? 'right' : 'left';
  const startX = dir === 'right' ? ax + 13 : ax + 5;
  const targetX = dir === 'right' ? bx + 5 : bx + 13;
  const midX = Math.round(lerp(startX, targetX, 0.5));
  const armLen = Math.max(4, Math.min(14, Math.round(Math.abs(midX - startX) * reach + 3)));

  drawExtendedArm(ctx, startX, ay + 12, dir, armLen, sleeveA, handA, shakeY);
  // Subtle clasp highlight sparkle at peak handshake
  if (reach > 0.8 && Math.sin(t * 16) > 0.25) {
    const cx = Math.round(lerp(startX, midX, reach));
    const cy = Math.round(ay + 12 + shakeY);
    r(ctx, cx - 1, cy - 3, 2, 1, '#5ee6ff');
    r(ctx, cx - 1, cy + 4, 2, 1, '#ffe44d');
    r(ctx, cx, cy, 2, 2, '#fffdf7');
  }
}

/**
 * V7.2: Per-character rig metrics calibrated directly to Turn 2 remastered
 * overworld sprite pixel heights relative to `drawY` (feet baseline at `drawY + 20`).
 */
export interface CharRigMetrics {
  /** Y offset from `drawY` to top of head / ears / horns / halo */
  topY: number;
  /** Y offset from `drawY` to mouth / lower face center */
  mouthY: number;
  /** Y offset from `drawY` to shoulder / arm attachment line */
  shoulderY: number;
  /** Half-width in px for clean side speaking ticks & sweat beads */
  halfW: number;
  /** Full visible height + margin for emerge/peek/sink clipping */
  clipH: number;
}

export const CHAR_RIG_METRICS: Readonly<Record<string, CharRigMetrics>> = {
  asgore: { topY: -15, mouthY: -4, shoulderY: 3, halfW: 13, clipH: 40 },
  toriel: { topY: -11, mouthY: -2, shoulderY: 5, halfW: 10, clipH: 35 },
  undyne: { topY: -9, mouthY: -1, shoulderY: 6, halfW: 10, clipH: 33 },
  mettaton: { topY: -9, mouthY: -2, shoulderY: 5, halfW: 9, clipH: 33 },
  zack: { topY: -7, mouthY: 1, shoulderY: 7, halfW: 10, clipH: 31 },
  gaster: { topY: -6, mouthY: 2, shoulderY: 8, halfW: 9, clipH: 31 },
  mylady: { topY: -6, mouthY: 2, shoulderY: 8, halfW: 9, clipH: 31 },
  muffet: { topY: -3, mouthY: 4, shoulderY: 9, halfW: 10, clipH: 27 },
  blue: { topY: -3, mouthY: 5, shoulderY: 10, halfW: 9, clipH: 27 },
  alphys: { topY: 1, mouthY: 7, shoulderY: 11, halfW: 9, clipH: 23 },
  napstablook: { topY: 2, mouthY: 8, shoulderY: 11, halfW: 8, clipH: 22 },
  frisk: { topY: 3, mouthY: 9, shoulderY: 11, halfW: 8, clipH: 21 },
  chara: { topY: 3, mouthY: 9, shoulderY: 11, halfW: 8, clipH: 21 },
  kid: { topY: 4, mouthY: 9, shoulderY: 11, halfW: 8, clipH: 20 },
  flowey: { topY: 5, mouthY: 10, shoulderY: 12, halfW: 8, clipH: 19 },
  black_cat: { topY: 6, mouthY: 11, shoulderY: 13, halfW: 8, clipH: 18 },
  froggit: { topY: 8, mouthY: 12, shoulderY: 14, halfW: 8, clipH: 16 },
  annoying_dog: { topY: 9, mouthY: 13, shoulderY: 15, halfW: 9, clipH: 16 },
};

const DEFAULT_RIG_METRICS: CharRigMetrics = {
  topY: 0,
  mouthY: 8,
  shoulderY: 11,
  halfW: 9,
  clipH: 28,
};

export function getCharRigMetrics(sprite?: string): CharRigMetrics {
  if (!sprite) return DEFAULT_RIG_METRICS;
  return CHAR_RIG_METRICS[sprite] ?? DEFAULT_RIG_METRICS;
}

/**
 * Draws protagonist (Frisk) real-time acting overlays directly on her overworld sprite
 * during directed cutscenes (extended handshake hand, reaching out to catch Monster Kid,
 * startled reaction emote) — ZERO duplicate Frisk!
 */
export function drawPlayerActionOverlay(
  ctx: Ctx,
  state: DirectorState,
  playerX: number,
  playerY: number,
  facing: Dir,
  t: number,
): void {
  const rx = Math.round(playerX);
  const ry = Math.round(playerY);
  const effFacing = state.playerFacingOverride ?? facing;

  if (state.playerPose === 'handshake') {
    const shakeY = Math.round(Math.sin(t * 22) * 1.3);
    const sx = effFacing === 'left' ? rx + 4 : rx + 12;
    drawExtendedArm(ctx, sx, ry + 11, effFacing, 8, '#3b5ec4', '#f5d4b6', shakeY);
  } else if (state.playerPose === 'reach') {
    const sx = effFacing === 'left' ? rx + 3 : rx + 13;
    drawExtendedArm(ctx, sx, ry + 10, effFacing, 10, '#3b5ec4', '#f5d4b6', Math.round(Math.sin(t * 10) * 0.8));
  } else if (state.playerPose === 'step_back') {
    drawDustPuff(ctx, rx + 8, ry + 17, (t * 2.5) % 1, effFacing === 'right' ? -1 : 1, '#e6edf7');
  }

  if (state.playerEmote && state.playerEmote.timer > 0) {
    drawEmoteBubble(ctx, rx + 8, ry - 2, state.playerEmote.kind, state.playerEmote.age, t);
  }
}

/**
 * Draws active non-blocking actors with full V6.2 real-time overworld acting:
 * snow footprints, spotlight beams, pillar peek clipping, soil emerge/sink masks,
 * speaking micro-bounce & talk cue, handshake clasp, point/reach arms, slip/hang
 * danger physics, ballistic jump trails, landing dust, wave hands & emote bubbles.
 */
export function drawActiveActors(ctx: Ctx, state: DirectorState, roomId: string, t: number): void {
  const vis = getVisuals();

  // Pass 1: Footprints on the real ground underneath characters
  for (const a of state.actors) {
    if (a.roomId !== roomId || a.trailFootprints.length === 0) continue;
    ctx.save();
    for (const fp of a.trailFootprints) {
      ctx.globalAlpha = clamp01(fp.alpha * 0.72);
      r(ctx, fp.x, fp.y, 4, 2, '#92acd1');
      r(ctx, fp.x + 1, fp.y, 2, 1, '#708db8');
    }
    ctx.restore();
  }

  // Pass 2: Actors sorted subtly by Y so overlapping cast members layer naturally.
  // V7.0.1: Enforce single visual draw per characterId unless `allowDuplicate` is set.
  const roomActors = state.actors
    .filter((a) => a.roomId === roomId && !a.done && a.renderState !== 'released')
    .sort((a, b) => a.y - b.y);
  const drawnCharIds = new Set<string>();
  for (const a of roomActors) {
    // V7.1: Never draw a Director actor while a live cinematic overlay owns that character
    if (isOverlayOwned(state, a.characterId || a.sprite, roomId)) continue;
    if (!a.allowDuplicate) {
      const charKey = a.characterId || a.sprite;
      if (drawnCharIds.has(charKey)) continue;
      drawnCharIds.add(charKey);
    }
    // Optional theatrical spotlight beam (Mettaton, Toriel rescue, dramatic entrances)
    if (a.spotlight && a.alpha > 0.1) {
      ctx.save();
      ctx.globalAlpha = clamp01(a.alpha) * 0.24;
      const gx = a.x + 9;
      ctx.fillStyle = a.sprite === 'toriel' ? '#ffd984' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(Math.round(gx - 6), 0);
      ctx.lineTo(Math.round(gx + 6), 0);
      ctx.lineTo(Math.round(gx + 22), Math.round(a.y + 24));
      ctx.lineTo(Math.round(gx - 22), Math.round(a.y + 24));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Soil mound hint when Flowey emerges or sinks underground
    if ((a.motion === 'sink' || a.motion === 'emerge') && a.clipRatio < 0.96) {
      r(ctx, a.x + 1, a.y + 18, 16, 4, '#3b2418');
      r(ctx, a.x + 3, a.y + 17, 12, 2, '#5e3c28');
    }

    // Dash dust puffs & Undyne hero jump streak
    if (a.motion === 'dash' && a.walkPhase > 0.1 && a.alpha > 0.2) {
      const dustDir = a.facing === 'left' ? 1 : -1;
      drawDustPuff(ctx, a.x + 9, a.y + 20, (a.dustTimer * 3.5) % 1, dustDir, '#e6edf7');
    }
    if (a.jumpTimer > 0 && a.alpha > 0.2) {
      const trailColor = a.sprite === 'undyne' ? '#5ee6ff' : '#fff5c8';
      ctx.save();
      ctx.globalAlpha = 0.45;
      r(ctx, a.x + 4 + (a.facing === 'left' ? 10 : -12), a.y + a.hopY + 10, 12, 3, trailColor);
      ctx.restore();
    }
    if (a.motion === 'land' && a.actionTimer > 0.04) {
      drawDustPuff(ctx, a.x + 9, a.y + 20, 1 - a.actionTimer / 0.3, 1, '#dcebf7');
      drawDustPuff(ctx, a.x + 9, a.y + 20, 1 - a.actionTimer / 0.3, -1, '#dcebf7');
    }

    // Bridge plank edge & slipping pebbles/splinters when Kid slips or hangs!
    if ((a.motion === 'slip' || a.motion === 'hang') && a.alpha > 0.2) {
      // Swaying pebbles dropping below Kid into the chasm
      for (let i = 0; i < 3; i++) {
        const py = Math.round(a.y + 16 + ((t * 48 + i * 19) % 36));
        r(ctx, a.x + 3 + i * 5, py, 2, 2, i === 0 ? '#73513a' : '#85a3bd');
      }
      if (a.motion === 'hang') {
        // Gripping hands holding the wet bridge plank ledge above!
        r(ctx, a.x + 3, a.y + 2, 3, 3, '#110818');
        r(ctx, a.x + 4, a.y + 2, 2, 2, getHandColor(a.sprite));
        r(ctx, a.x + 12, a.y + 2, 3, 3, '#110818');
        r(ctx, a.x + 12, a.y + 2, 2, 2, getHandColor(a.sprite));
      }
    }

    // V7.2: Per-character rig calibrated to Turn 2 remastered heights
    const rig = getCharRigMetrics(a.characterId || a.sprite);
    const isActivelySpeaking =
      a.speaking && state.dialogueTypingActive !== false && !a.fadingOut && !a.exiting;

    // Recoil / shake, speaking bounce, slip wobble & glitch jitter offsets
    const shakeX = a.shakeTimer > 0 ? Math.round(Math.sin(t * 78) * a.shakeAmp) : 0;
    const slipWobble = a.motion === 'slip' ? Math.round(Math.sin(t * 28) * 1.8) : 0;
    const hangSway = a.motion === 'hang' ? Math.round(Math.sin(t * 6.5) * 1.6) : 0;
    const glitchX = a.motion === 'glitch' ? (Math.sin(t * 42) > 0.72 ? (Math.sin(t * 113) > 0 ? 3 : -3) : 0) : 0;
    const paceX = a.motion === 'pace' && a.walkPhase === 0 ? Math.round(Math.sin(t * 5.2) * 1.5) : 0;
    const speakBob =
      isActivelySpeaking && a.walkPhase === 0 && a.hopTimer === 0 && a.jumpTimer === 0
        ? (Math.sin(a.speakPhase) > 0.45 ? -1 : 0)
        : 0;

    const drawX = a.x + shakeX + slipWobble + hangSway + glitchX + paceX;
    const drawY = a.y + a.hopY + speakBob;

    const drawChar = (c: Ctx, ox: number, oy: number) => {
      let drawn = false;
      if (vis) {
        drawn = vis.drawOverworldChar(c, a.sprite, ox + 9, oy + 20, a.facing, a.walkPhase, t);
      }
      if (!drawn) {
        drawFallbackChar(c, a.sprite, ox + 9, oy + 20, a.facing, a.walkPhase, t);
      }
    };

    ctx.save();
    if (a.clipRatio < 0.99) {
      const fullH = rig.clipH;
      const fullW = Math.max(24, rig.halfW * 2 + 6);
      if (a.motion === 'peek') {
        const cw = Math.round(fullW * a.clipRatio);
        ctx.beginPath();
        ctx.rect(Math.round(drawX + 9 - rig.halfW - 3), Math.round(drawY + rig.topY - 4), cw, fullH + 4);
        ctx.clip();
      } else {
        const ch = Math.round(fullH * a.clipRatio);
        ctx.beginPath();
        ctx.rect(Math.round(drawX + 9 - rig.halfW - 4), Math.round(drawY + 22 - ch), fullW + 8, ch);
        ctx.clip();
      }
    }
    const glitchAlpha = a.motion === 'glitch' ? a.alpha * (0.65 + 0.35 * Math.abs(Math.sin(t * 19))) : a.alpha;
    drawSpriteWithSilhouette(ctx, drawChar, drawX, drawY, a.silhouette, glitchAlpha);
    ctx.restore();

    // Subtle speaking mouth/talk indicator synced strictly to live typing cadence!
    // Pauses naturally during '...' silences and settles cleanly once the line finishes.
    if (isActivelySpeaking && a.alpha > 0.4 && a.silhouette < 0.5 && a.facing !== 'up') {
      const mouthOpen = Math.sin(a.speakPhase) > 0.15;
      if (mouthOpen) {
        const mx = a.facing === 'left' ? Math.round(drawX + 6) : a.facing === 'right' ? Math.round(drawX + 10) : Math.round(drawX + 8);
        const my = Math.round(drawY + rig.mouthY);
        r(ctx, mx, my, 2, 1, '#110818');
      }
      // Subtle floating double-tick speaking accent near side of head (cleared past taller/wider sprites)
      const tickX = a.facing === 'left' ? Math.round(drawX + 9 - rig.halfW - 3) : Math.round(drawX + 9 + rig.halfW + 1);
      if (Math.sin(a.speakPhase * 0.7) > 0) {
        r(ctx, tickX, Math.round(drawY + rig.mouthY - 4), 2, 1, '#fff7cf');
        r(ctx, tickX, Math.round(drawY + rig.mouthY - 1), 1, 1, '#fff7cf');
      }
    }

    // Physical handshake clasp overlay
    if (a.motion === 'handshake' && a.handshakeTimer > 0 && a.alpha > 0.25) {
      const p = 1 - a.handshakeTimer / Math.max(0.1, a.handshakeDuration);
      const other = a.handshakePartner && a.handshakePartner !== 'player'
        ? state.actors.find((o) => o.id === a.handshakePartner)
        : undefined;
      const targetX = other ? other.x : a.facing === 'left' ? drawX - 18 : drawX + 18;
      const targetY = other ? other.y : drawY;
      drawHandshakeClasp(ctx, drawX, drawY + (rig.shoulderY - 11), targetX, targetY, getSleeveColor(a.sprite), getHandColor(a.sprite), t, p);
    }

    // Extended pointing or reaching arm gesture anchored to character shoulder height
    if ((a.motion === 'point' || a.motion === 'reach') && a.alpha > 0.25) {
      const sx = a.facing === 'left' ? drawX + 4 : a.facing === 'right' ? drawX + 14 : drawX + 9;
      const sy = drawY + rig.shoulderY + (a.motion === 'point' ? -1 : 1);
      const len = a.motion === 'point' ? 8 : 10;
      const bob = Math.round(Math.sin(t * 11) * 0.8);
      drawExtendedArm(ctx, sx, sy, a.facing, len, getSleeveColor(a.sprite), getHandColor(a.sprite), bob);
    }

    // Raised waving hand micro-gesture anchored to character head/shoulder
    if (a.waveTimer > 0 && a.alpha > 0.25) {
      const wy = Math.round(drawY + rig.shoulderY - 3 + Math.sin(t * 16) * 1.5);
      const wx = a.facing === 'left' ? Math.round(drawX + 9 - rig.halfW - 1) : Math.round(drawX + 9 + rig.halfW - 1);
      r(ctx, wx - 1, wy - 1, 4, 4, '#110818');
      r(ctx, wx, wy, 2, 2, getHandColor(a.sprite));
    }

    // Nervous sweat bead during pacing or hanging (cleared beside head top)
    if ((a.motion === 'pace' || a.motion === 'hang') && !a.emote && a.alpha > 0.3) {
      const sd = Math.round((t * 5) % 4);
      r(ctx, Math.round(drawX + 9 + rig.halfW - 2), Math.round(drawY + rig.topY + 2 + sd), 2, 3, '#58c9ff');
    }

    // Emote bubble floats cleanly above top of head / ears / horns / halo!
    if (a.emote && a.emoteTimer > 0) {
      drawEmoteBubble(ctx, drawX + 9, drawY + rig.topY - 2, a.emote, a.emoteAge, t);
    }
  }

  for (const key of Object.keys(state.lastEmotes)) {
    const em = state.lastEmotes[key];
    drawEmoteBubble(ctx, em.x, em.y, em.kind, em.maxTimer - em.timer, t);
  }
}

/**
 * Returns true when an active (non-finished) directed cutscene actor in the same room
 * already represents the given static NPC object, OR when explicitly suppressed by the
 * active live scene, preventing duplicate character rendering underneath cutscenes.
 */
export function hasActiveActorForObject(
  state: DirectorState,
  obj: { id?: string; sprite: string },
  roomId?: string,
): boolean {
  if (obj.id && state.suppressNpcIds[obj.id]) return true;
  const charKey = NPC_SPRITE_TO_CHAR[obj.sprite];
  if (!charKey) return false;
  if (isOverlayOwned(state, charKey, roomId)) return true;
  for (const a of state.actors) {
    if (a.done || a.renderState === 'released') continue;
    if (roomId && a.roomId !== roomId) continue;
    if (a.characterId === charKey || a.sprite === charKey) return true;
  }
  return false;
}

/**
 * Renders talking humanoid NPCs so they naturally turn to look at Frisk when she
 * steps nearby, with subtle idle micro-breathing — zero changes to collision boxes,
 * object coordinates, or dialogue triggers. Also suppresses static duplicates while
 * a directed cutscene actor controls the same character in that room.
 */
export function drawObjectWithFacing(
  ctx: Ctx,
  state: DirectorState,
  obj: { id: string; x: number; y: number; w: number; h: number; sprite: string; solid?: boolean },
  playerX: number,
  playerY: number,
  t: number,
  roomId?: string,
): boolean {
  // V6.0/V6.2 Root-Cause Duplicate Fix: never draw a static NPC copy while a directed
  // cutscene actor for the exact same character (or suppressed ID) is active!
  if (hasActiveActorForObject(state, obj, roomId)) return true;

  const vis = getVisuals();
  if (!vis) return false;
  if (!ALL_LIVING_NPC_SPRITES.has(obj.sprite)) return false;

  const charKey = NPC_SPRITE_TO_CHAR[obj.sprite];
  if (!charKey) return false;

  const dist = Math.hypot(playerX - obj.x, playerY - obj.y);
  const current = state.npcFacing[obj.id] ?? 'down';
  if (dist <= 72) {
    state.npcFacing[obj.id] = computeFacingToward(obj.x, obj.y, playerX, playerY, current, 7);
  } else {
    state.npcFacing[obj.id] = 'down';
  }
  const facing = state.npcFacing[obj.id];
  // Gently breathe even when facing down near the player so living NPCs never feel frozen
  if (facing === 'down' && dist > 96) return false;

  const bob = Math.sin(t * 2.4 + obj.x * 0.13) > 0.62 ? -0.6 : 0;
  const drawn = vis.drawOverworldChar(
    ctx,
    charKey,
    obj.x + obj.w / 2,
    obj.y + obj.h + bob,
    facing,
    0,
    t,
  );
  if (!drawn) {
    drawFallbackChar(ctx, charKey, obj.x + obj.w / 2, obj.y + obj.h + bob, facing, 0, t);
    return true;
  }
  return drawn;
}

export function getActorDebugList(
  state: DirectorState,
): Pick<
  ActorState,
  'id' | 'characterId' | 'sprite' | 'ownership' | 'renderState' | 'x' | 'y' | 'facing' | 'roomId' | 'waypointIdx'
>[] {
  return state.actors.map((a) => ({
    id: a.id,
    characterId: a.characterId,
    sprite: a.sprite,
    ownership: a.ownership,
    renderState: a.renderState,
    x: Math.round(a.x),
    y: Math.round(a.y),
    facing: a.facing,
    roomId: a.roomId,
    waypointIdx: a.waypointIdx,
  }));
}
