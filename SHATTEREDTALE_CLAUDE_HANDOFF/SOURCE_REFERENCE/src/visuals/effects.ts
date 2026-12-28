/**
 * Crisp VFX, soul heart, interact badge, slash arc, damage numbers, and sunset sky
 * renderers for Shatteredtale V4.2.
 */
import { OUTLINE } from './palette';
import {
  Ctx,
  drawHeartPx,
  drawSparkle,
  linePx,
  outlineRect,
  rect,
  softHalo,
  textOutlined,
} from './pixel';

function hexToHaloRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(255, 45, 70, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return `rgba(255, 45, 70, ${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Iconic crisp pixel SOUL heart (`he`) with mode-matched subtle inner shine & glow */
export function drawSoul(
  ctx: Ctx,
  cx: number,
  cy: number,
  color = '#ff2233',
): void {
  softHalo(ctx, cx, cy, 9, hexToHaloRgba(color, 0.28));
  drawHeartPx(ctx, cx, cy, color, '#14060c', 1);
}

/** Crisp bouncing `[Z]` interact badge (`np`) */
export function drawInteractPrompt(
  ctx: Ctx,
  x: number,
  y: number,
  t: number,
): void {
  const bob = Math.round(Math.sin(t * 6) * 1.4);
  const rx = Math.round(x - 6);
  const ry = Math.round(y - 14 + bob);
  outlineRect(ctx, rx, ry, 12, 10, '#140a1f', '#ffe44d');
  rect(ctx, rx + 1, ry + 1, 10, 1, 'rgba(255, 228, 77, 0.35)');
  textOutlined(ctx, 'Z', rx + 6, ry + 5.5, '#ffe44d', '#09040e', 'bold 7px "Silkscreen", monospace');
}

/** Dynamic crescent Undertale-style slash arc + spark burst + outlined damage pop (`x4`) */
export function drawSlashEffect(
  ctx: Ctx,
  cx: number,
  cy: number,
  timer: number,
  damage: number,
  missLabel: boolean | string = false,
): void {
  const p = Math.max(0, Math.min(1, 1 - timer / 0.45));
  const x0 = cx - 22;
  const y0 = cy - 24;
  const x1 = x0 + 44 * Math.min(1, p * 1.65);
  const y1 = y0 + 48 * Math.min(1, p * 1.65);

  if (p > 0.02 && p < 0.78) {
    const fade = 1 - Math.max(0, (p - 0.35) / 0.43);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade));
    // Outer hot crimson glow ribbon + white razor core
    linePx(ctx, x0, y0, x1, y1, '#ff1f40', 6);
    linePx(ctx, x0, y0, x1, y1, '#ff7d6b', 4);
    linePx(ctx, x0, y0, x1, y1, '#ffffff', 2);
    if (p > 0.16 && p < 0.65) {
      drawSparkle(ctx, (x0 + x1) / 2, (y0 + y1) / 2, '#fff5b0', 2);
      // Small diagonal slash sparks bursting off midpoint
      const mx = (x0 + x1) / 2;
      const my = (y0 + y1) / 2;
      const dist = (p - 0.16) * 46;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.4;
        rect(
          ctx,
          Math.round(mx + Math.cos(ang) * dist),
          Math.round(my + Math.sin(ang) * dist),
          2,
          2,
          i % 2 === 0 ? '#ffe44d' : '#ffffff',
        );
      }
    }
    ctx.restore();
  }

  const popY = cy - 16 - Math.round(Math.sin(Math.min(1, p * 1.45) * Math.PI) * 16);
  const isMiss = Boolean(missLabel) || damage <= 0;
  if (isMiss) {
    const text = typeof missLabel === 'string' && missLabel.length > 0 ? missLabel : 'ERROU';
    textOutlined(ctx, text, cx, popY, '#e2e6f0', OUTLINE.battle, 'bold 11px "Silkscreen", monospace');
  } else {
    textOutlined(
      ctx,
      String(damage),
      cx,
      popY,
      '#ff384c',
      OUTLINE.battle,
      'bold 14px "Silkscreen", monospace',
    );
  }
}

/** Atmospheric Surface sunset gradient sky with layered mountain silhouette (`qd`) */
export function drawSunsetSky(
  ctx: Ctx,
  w: number,
  h: number,
  sunX: number,
  sunY: number,
  sunR: number,
  t: number,
  showMountains = true,
): void {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.78);
  g.addColorStop(0, '#24103a');
  g.addColorStop(0.24, '#632059');
  g.addColorStop(0.52, '#b5454f');
  g.addColorStop(0.78, '#eb8d44');
  g.addColorStop(1, '#ffd975');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle stars high in the twilight band
  for (let i = 0; i < 14; i++) {
    const sx = (i * 47 + 19) % w;
    const sy = (i * 19 + 5) % Math.max(20, Math.round(h * 0.34));
    const tw = Math.sin(t * 2 + i * 1.3) > 0.2 ? 0.8 : 0.35;
    ctx.fillStyle = `rgba(255, 245, 210, ${tw})`;
    ctx.fillRect(sx, sy, 1, 1);
  }

  // Radiant sun disc & concentric halo
  softHalo(ctx, sunX, sunY, sunR * 2.8, 'rgba(255, 215, 110, 0.38)', 'rgba(0,0,0,0)');
  ctx.fillStyle = '#fff5bd';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  if (showMountains) {
    // Distant cool violet ridge
    ctx.fillStyle = '#472047';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.64);
    ctx.lineTo(w * 0.22, h * 0.44);
    ctx.lineTo(w * 0.45, h * 0.6);
    ctx.lineTo(w * 0.72, h * 0.41);
    ctx.lineTo(w, h * 0.58);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }
}
