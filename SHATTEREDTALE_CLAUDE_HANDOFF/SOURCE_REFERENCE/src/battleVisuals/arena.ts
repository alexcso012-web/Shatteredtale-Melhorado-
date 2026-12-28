/**
 * Refined Battle Arena UI renderer:
 * - Biome/boss-specific atmospheric backdrop behind every enemy
 * - Crisp double-framed Battle Box with Soul-mode rim glow & corner brackets
 * - Precision targeting reticle (`fight_target`) with glowing sweet-spot
 * - Polished segmented HP/KR bar
 * - Beveled LUTAR / AGIR / SALVAR / ITENS / POUPAR command plates with pixel icons
 */
import type { STVisualsAPI } from '../visuals';
import { getBattleTheme } from './themes';

type Ctx = CanvasRenderingContext2D;

const W = 320;
const H = 240;

function getVisuals(): STVisualsAPI | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { __ST_VISUALS__?: STVisualsAPI }).__ST_VISUALS__;
}

function pxHash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function glow(ctx: Ctx, cx: number, cy: number, radius: number, color: string): void {
  const g = ctx.createRadialGradient(Math.round(cx), Math.round(cy), 0, Math.round(cx), Math.round(cy), radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(Math.round(cx), Math.round(cy), radius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws the subtle, high-contrast themed backdrop for each enemy & route.
 * Keeps center arena dark and clean so enemies and projectiles always pop.
 */
export function drawBattleBackdrop(
  ctx: Ctx,
  enemyId: string,
  isGenocide: boolean,
  t: number,
): void {
  const th = getBattleTheme(enemyId, isGenocide);

  // Subtle vertical atmospheric gradient
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, th.bgTop);
  grad.addColorStop(0.54, '#0c0814');
  grad.addColorStop(1, th.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Clean Undertale-inspired angled perspective grid behind upper monster area
  ctx.save();
  ctx.strokeStyle = th.gridColor;
  ctx.lineWidth = 1;
  for (let x = -24; x <= W + 24; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(160 + (x - 160) * 0.78, 108);
    ctx.stroke();
  }
  for (let y = 18; y <= 104; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // Gentle soft spotlight halo behind the enemy sprite
  glow(ctx, 160, 52, 76, th.accentSoft);

  // Theme-specific subtle ambient details (never distracting or overlapping UI!)
  ctx.save();
  switch (th.motif) {
    case 'snowdin': {
      for (let i = 0; i < 16; i++) {
        const fx = (pxHash(i * 1.9) * W + t * (8 + i % 4)) % W;
        const fy = (pxHash(i * 3.1) * 102 + t * (12 + i % 5)) % 104;
        ctx.fillStyle = 'rgba(218, 236, 255, 0.35)';
        ctx.fillRect(Math.round(fx), Math.round(fy), i % 4 === 0 ? 2 : 1, 1);
      }
      break;
    }
    case 'waterfall': {
      // Shimmering echo-flower motes rising gently
      for (let i = 0; i < 12; i++) {
        const fx = 16 + pxHash(i * 2.3) * 288;
        const fy = 104 - ((pxHash(i * 4.1) * 100 + t * 14) % 100);
        const pulse = 0.2 + 0.25 * Math.sin(t * 3 + i);
        ctx.fillStyle = `rgba(94, 230, 255, ${pulse})`;
        ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      }
      break;
    }
    case 'hotland':
    case 'throne': {
      // Warm rising embers framing left & right edges
      for (let i = 0; i < 14; i++) {
        const side = i % 2 === 0 ? 12 + pxHash(i) * 58 : 250 + pxHash(i) * 58;
        const fy = 108 - ((pxHash(i * 5.2) * 100 + t * (16 + i % 5)) % 104);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 110, 0.4)' : 'rgba(255, 116, 48, 0.34)';
        ctx.fillRect(Math.round(side + Math.sin(t * 2 + i) * 3), Math.round(fy), 2, 2);
      }
      break;
    }
    case 'muffet': {
      // Delicate corner spider webs
      ctx.strokeStyle = 'rgba(240, 148, 234, 0.24)';
      ctx.lineWidth = 1;
      for (let r = 14; r <= 42; r += 14) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(W, 0, r, Math.PI * 0.5, Math.PI);
        ctx.stroke();
      }
      break;
    }
    case 'mettaton': {
      // Sweeping studio stage spotlights
      for (const sx of [60, 260]) {
        const sway = Math.sin(t * 1.4 + sx) * 28;
        const sg = ctx.createLinearGradient(sx, 0, 160 + sway, 108);
        sg.addColorStop(0, 'rgba(255, 102, 178, 0.18)');
        sg.addColorStop(1, 'rgba(255, 102, 178, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sx - 12, 0);
        ctx.lineTo(sx + 12, 0);
        ctx.lineTo(160 + sway + 34, 108);
        ctx.lineTo(160 + sway - 34, 108);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'judgement': {
      // Tall judgement hall golden/cyan light columns
      const colColor = isGenocide ? 'rgba(92, 242, 255, 0.08)' : 'rgba(255, 226, 128, 0.09)';
      for (let cx = 24; cx < W; cx += 64) {
        rect(ctx, cx, 0, 22, 108, colColor);
      }
      break;
    }
    case 'core': {
      // Crisp floating geometric energy ticks
      for (let i = 0; i < 8; i++) {
        const cx = 28 + i * 38;
        const cy = 22 + Math.sin(t * 2 + i * 0.9) * 6 + (i % 2) * 34;
        ctx.strokeStyle = 'rgba(99, 191, 255, 0.25)';
        ctx.strokeRect(Math.round(cx), Math.round(cy), 6, 6);
      }
      break;
    }
    case 'true_lab': {
      // Subtle glitch scanline flicker
      const sy = Math.round((t * 48) % 108);
      rect(ctx, 0, sy, W, 2, 'rgba(203, 220, 240, 0.1)');
      break;
    }
    case 'omega': {
      // Chaotic dark green vine pulse & faint static bars
      const sy = Math.round((t * 72) % 108);
      rect(ctx, 0, sy, W, 3, 'rgba(122, 255, 92, 0.1)');
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/**
 * Sleek double-bordered Battle Box with corner brackets and Soul-mode rim glow.
 * Preserves exact `(x, y, w, h)` geometry so internal collisions stay 100% identical!
 */
export function drawBattleBox(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  enemyId: string,
  isGenocide: boolean,
  isDodge: boolean,
  t: number,
): void {
  const th = getBattleTheme(enemyId, isGenocide);
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);

  ctx.save();
  // Soft outer aura tint keyed to active Soul border color during dodge phase
  if (isDodge) {
    ctx.strokeStyle = borderColor === '#ffffff' ? th.accentSoft : `${borderColor}44`;
    ctx.lineWidth = 4;
    ctx.strokeRect(rx - 2, ry - 2, rw + 4, rh + 4);
  }

  // Deep obsidian interior
  rect(ctx, rx, ry, rw, rh, th.boxFill);
  // Subtle inner vignette rim so bullets pop effortlessly
  rect(ctx, rx + 1, ry + 1, rw - 2, 1, 'rgba(255, 255, 255, 0.08)');
  rect(ctx, rx + 1, ry + rh - 2, rw - 2, 1, 'rgba(0, 0, 0, 0.45)');

  // Outer crisp frame (exact collision perimeter!)
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(rx, ry, rw, rh);

  // Small crisp pixel corner brackets for distinct Shatteredtale craft
  const c = isDodge && borderColor !== '#ffffff' ? borderColor : th.accent;
  const pulse = 0.72 + 0.28 * Math.sin(t * 4);
  ctx.globalAlpha = pulse;
  // Top-left
  rect(ctx, rx - 2, ry - 2, 5, 2, c);
  rect(ctx, rx - 2, ry - 2, 2, 5, c);
  // Top-right
  rect(ctx, rx + rw - 3, ry - 2, 5, 2, c);
  rect(ctx, rx + rw, ry - 2, 2, 5, c);
  // Bottom-left
  rect(ctx, rx - 2, ry + rh, 5, 2, c);
  rect(ctx, rx - 2, ry + rh - 3, 2, 5, c);
  // Bottom-right
  rect(ctx, rx + rw - 3, ry + rh, 5, 2, c);
  rect(ctx, rx + rw, ry + rh - 3, 2, 5, c);

  ctx.restore();
}

/**
 * Refined Undertale-inspired precision attack reticle (`fight_target`).
 */
export function drawFightTarget(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  cursor: number,
  t: number,
): void {
  const gx = Math.round(x + 16);
  const gy = Math.round(y + 12);
  const gw = Math.round(w - 32);
  const gh = Math.round(h - 24);
  const cx = Math.round(gx + gw / 2);

  ctx.save();
  // Dark gauge bed
  rect(ctx, gx, gy, gw, gh, '#120d1a');
  ctx.strokeStyle = '#6c5a85';
  ctx.lineWidth = 1;
  ctx.strokeRect(gx, gy, gw, gh);

  // Outer curved precision bands (red -> amber -> golden sweet-spot center!)
  const bands = [
    { hw: Math.round(gw * 0.44), col: 'rgba(180, 56, 72, 0.25)' },
    { hw: Math.round(gw * 0.24), col: 'rgba(255, 168, 64, 0.28)' },
    { hw: 14, col: 'rgba(116, 255, 152, 0.34)' },
    { hw: 4, col: 'rgba(255, 240, 128, 0.55)' },
  ];
  for (const b of bands) {
    rect(ctx, cx - b.hw, gy + 2, b.hw * 2, gh - 4, b.col);
  }
  // Center precision tick line
  rect(ctx, cx, gy + 1, 1, gh - 2, 'rgba(255, 255, 255, 0.55)');

  // Subtle decorative horizontal reticle lines
  rect(ctx, gx + 4, gy + Math.floor(gh / 2), gw - 8, 1, 'rgba(255, 255, 255, 0.16)');

  // Glowing moving strike cursor with crisp edge blink
  const curX = Math.round(x + 18 + cursor * (w - 36));
  const flash = Math.sin(t * 28) > 0;
  glow(ctx, curX, gy + gh / 2, 12, flash ? 'rgba(255,255,255,0.45)' : 'rgba(255,228,77,0.35)');
  rect(ctx, curX - 3, y + 9, 6, h - 18, '#110818');
  rect(ctx, curX - 2, y + 10, 4, h - 20, flash ? '#ffffff' : '#ffe44d');
  ctx.restore();
}

/**
 * Crisp segmented HP / KR bar matching Undertale + Shatteredtale Blue boss styling.
 */
export function drawHpBar(
  ctx: Ctx,
  hp: number,
  maxHp: number,
  blueKarma: number,
  isBlue: boolean,
  t: number,
): void {
  const bx = 150;
  const by = 192;
  const bw = 48;
  const bh = 9;

  ctx.save();
  // Dark border frame
  rect(ctx, bx - 1, by - 1, bw + 2, bh + 2, '#140a1d');
  // Deep red missing-HP backing
  rect(ctx, bx, by, bw, bh, '#781d26');

  const kr = isBlue ? Math.min(blueKarma, Math.max(0, hp - 1)) : 0;
  const safeMax = Math.max(1, maxHp);
  const wSafe = Math.round((Math.max(0, hp - kr) / safeMax) * bw);
  const wFull = Math.round((Math.max(0, hp) / safeMax) * bw);

  // Golden active HP bar with crisp top shine
  if (wSafe > 0) {
    rect(ctx, bx, by, wSafe, bh, '#ffe44d');
    rect(ctx, bx, by, wSafe, 2, '#fff7a8');
    rect(ctx, bx, by + bh - 2, wSafe, 2, '#e6b81e');
  }

  // Animated magenta KR karma poison segment
  if (kr > 0 && wFull > wSafe) {
    const pulse = 0.8 + 0.2 * Math.sin(t * 10);
    ctx.globalAlpha = pulse;
    rect(ctx, bx + wSafe, by, wFull - wSafe, bh, '#d946ef');
    rect(ctx, bx + wSafe, by, wFull - wSafe, 2, '#f5a6ff');
    ctx.globalAlpha = 1;
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (isBlue) {
    ctx.fillStyle = kr > 0 ? '#f0abfc' : '#c8bdd9';
    ctx.font = 'bold 7px monospace';
    ctx.fillText('KR', 202, 199);
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = kr > 0 ? '#f5b8ff' : '#ffffff';
    ctx.fillText(`${hp} / ${maxHp}`, 216, 200);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`${hp} / ${maxHp}`, 206, 200);
  }
  ctx.restore();
}

function drawButtonIcon(ctx: Ctx, kind: 'fight' | 'act' | 'save' | 'item' | 'mercy', x: number, y: number, color: string): void {
  if (kind === 'fight') {
    // Tiny crisp sword blade
    rect(ctx, x + 2, y + 6, 3, 2, color);
    rect(ctx, x + 4, y + 4, 3, 2, color);
    rect(ctx, x + 6, y + 2, 2, 3, color);
    rect(ctx, x + 1, y + 5, 2, 1, color);
  } else if (kind === 'act') {
    // Crisp speech bubble / spark
    rect(ctx, x + 1, y + 2, 7, 5, color);
    rect(ctx, x + 2, y + 3, 5, 3, '#0b0612');
    rect(ctx, x + 2, y + 7, 2, 2, color);
  } else if (kind === 'save') {
    // Glowing golden heart icon for SALVAR
    rect(ctx, x + 1, y + 2, 2, 2, color);
    rect(ctx, x + 5, y + 2, 2, 2, color);
    rect(ctx, x + 1, y + 3, 6, 2, color);
    rect(ctx, x + 2, y + 5, 4, 2, color);
    rect(ctx, x + 3, y + 7, 2, 1, color);
  } else if (kind === 'item') {
    // Small satchel bag
    rect(ctx, x + 3, y + 1, 3, 2, color);
    rect(ctx, x + 1, y + 3, 7, 5, color);
    rect(ctx, x + 4, y + 4, 1, 2, '#0b0612');
  } else {
    // Mercy 4-point star
    rect(ctx, x + 4, y + 1, 1, 7, color);
    rect(ctx, x + 1, y + 4, 7, 1, color);
    rect(ctx, x + 3, y + 3, 3, 3, color);
  }
}

/**
 * Refined beveled command buttons (`LUTAR`, `AGIR`/`SALVAR`, `ITENS`, `POUPAR`)
 * preserving exact click/focus positions and highlighting from V4.2.
 */
export function drawCommandButtons(
  ctx: Ctx,
  activeIdx: number,
  subPhase: string,
  enemyId: string,
  asrielPhase: number,
  mercyDestroyed: boolean,
  t: number,
  mercyMode?: 'locked' | 'highlight',
): void {
  const vis = getVisuals();
  const isSave = enemyId === 'asriel_boss' && asrielPhase >= 3;
  const labels = ['LUTAR', isSave ? 'SALVAR' : 'AGIR', 'ITENS', 'POUPAR'];
  const icons: Array<'fight' | 'act' | 'save' | 'item' | 'mercy'> = [
    'fight',
    isSave ? 'save' : 'act',
    'item',
    'mercy',
  ];

  labels.forEach((label, g) => {
    const bx = 20 + g * 72;
    const by = 210;
    const bw = 64;
    const bh = 22;
    const broken = g === 3 && mercyDestroyed;
    const locked = g === 3 && !broken && mercyMode === 'locked';
    const highlight = g === 3 && !broken && mercyMode === 'highlight';
    const selected =
      (subPhase === 'menu' && activeIdx === g) ||
      (g === 0 && subPhase === 'fight_target') ||
      (g === 1 && subPhase === 'act_list') ||
      (g === 2 && subPhase === 'item_list') ||
      (g === 3 && subPhase === 'mercy_list');

    const pulse = highlight ? 0.55 + Math.sin(t * 6.5) * 0.35 : 0;
    const fg = broken
      ? '#662832'
      : locked
        ? '#454a5c'
        : highlight
          ? '#ffe44d'
          : selected
            ? '#ffe44d'
            : '#ff9632';
    const bg = broken
      ? '#170a0e'
      : locked
        ? '#0a0a10'
        : highlight
          ? '#241b08'
          : selected
            ? '#1d1208'
            : '#0b0710';

    ctx.save();
    // Subtle outer glow on active command button or newly unlocked golden POUPAR
    if (highlight) {
      ctx.strokeStyle = `rgba(255, 228, 77, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
    } else if (selected && !broken && !locked) {
      ctx.strokeStyle = 'rgba(255, 228, 77, 0.32)';
      ctx.lineWidth = 4;
      ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
    }

    rect(ctx, bx, by, bw, bh, bg);
    // Crisp top bevel accent
    rect(
      ctx,
      bx + 2,
      by + 2,
      bw - 4,
      1,
      broken
        ? 'rgba(255,40,60,0.16)'
        : locked
          ? 'rgba(110,118,140,0.14)'
          : selected || highlight
            ? 'rgba(255,232,120,0.38)'
            : 'rgba(255,150,50,0.2)',
    );

    ctx.strokeStyle = fg;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);

    // Soul cursor or compact crisp pixel icon
    if (selected && !locked && vis) {
      const bob = Math.round(Math.sin(t * 7) * 0.6);
      vis.drawSoul(ctx, bx + 10, by + 11 + bob, isSave && g === 1 ? '#ffe44d' : '#ff2233');
    } else {
      drawButtonIcon(ctx, icons[g], bx + 5, by + 7, fg);
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = fg;
    ctx.font = 'bold 8px monospace';
    ctx.fillText(label, bx + 18, by + 14);

    if (broken) {
      ctx.strokeStyle = '#ff2233';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx + 4, by + 4);
      ctx.lineTo(bx + bw - 4, by + bh - 4);
      ctx.moveTo(bx + bw - 4, by + 4);
      ctx.lineTo(bx + 4, by + bh - 4);
      ctx.stroke();
    } else if (locked) {
      // Subtle lock cross-line so player knows POUPAR is unavailable before Turn 16
      ctx.strokeStyle = 'rgba(120, 128, 152, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx + 18, by + 11);
      ctx.lineTo(bx + bw - 6, by + 11);
      ctx.stroke();
    }
    ctx.restore();
  });
}
