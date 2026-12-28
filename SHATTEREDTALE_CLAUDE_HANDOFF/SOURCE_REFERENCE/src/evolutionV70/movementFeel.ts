/**
 * V7.0 Overworld Movement Feel — Undertale/Zelda-style Corner Sliding & Optional Sprint.
 * Never lets the player clip into solid tiles; only nudges around doorway/table edges
 * within +/-5px when the desired axis is blocked and a nearby perpendicular lane is open.
 */
import type { CornerSlideResult } from './types';

export type CollisionCheckFn = (x: number, y: number) => boolean;

/**
 * Given current `(x, y)` and intended displacement `(stepX, stepY)` along a single
 * cardinal axis, computes a gentle perpendicular corner-slide nudge if blocked.
 *
 * Returns `{ dx, dy, slid, axis }`. Never moves into a colliding coordinate.
 */
export function computeCornerSlide(
  x: number,
  y: number,
  stepX: number,
  stepY: number,
  isBlocked: CollisionCheckFn,
  maxNudgePx = 5,
  nudgeStep = 1.15,
): CornerSlideResult {
  const zero: CornerSlideResult = { dx: 0, dy: 0, slid: false, axis: 'none' };
  const movingX = Math.abs(stepX) > 0.001 && Math.abs(stepY) <= 0.001;
  const movingY = Math.abs(stepY) > 0.001 && Math.abs(stepX) <= 0.001;
  if (!movingX && !movingY) return zero;

  const cap = Math.max(1, Math.min(7, maxNudgePx));
  const targetX = x + stepX;
  const targetY = y + stepY;
  // Already open — no slide needed
  if (!isBlocked(targetX, targetY)) return zero;

  // Test symmetric offsets 1..cap to find the closest open doorway lane
  for (let offset = 1; offset <= cap; offset += 1) {
    if (movingX) {
      const canUp = !isBlocked(targetX, y - offset) && !isBlocked(x, y - Math.min(offset, 1));
      const canDown = !isBlocked(targetX, y + offset) && !isBlocked(x, y + Math.min(offset, 1));
      if (canUp && !canDown) {
        const dy = -Math.min(nudgeStep, offset);
        if (!isBlocked(x, y + dy)) return { dx: 0, dy, slid: true, axis: 'y' };
      } else if (canDown && !canUp) {
        const dy = Math.min(nudgeStep, offset);
        if (!isBlocked(x, y + dy)) return { dx: 0, dy, slid: true, axis: 'y' };
      }
    } else if (movingY) {
      const canLeft = !isBlocked(x - offset, targetY) && !isBlocked(x - Math.min(offset, 1), y);
      const canRight = !isBlocked(x + offset, targetY) && !isBlocked(x + Math.min(offset, 1), y);
      if (canLeft && !canRight) {
        const dx = -Math.min(nudgeStep, offset);
        if (!isBlocked(x + dx, y)) return { dx, dy: 0, slid: true, axis: 'x' };
      } else if (canRight && !canLeft) {
        const dx = Math.min(nudgeStep, offset);
        if (!isBlocked(x + dx, y)) return { dx, dy: 0, slid: true, axis: 'x' };
      }
    }
  }

  return zero;
}

/**
 * Subtle idle breathing vertical offset (in pixels, sub-pixel rounded for crispness)
 * when the player stands still. Always 0 while walking.
 */
export function computeIdleBreathY(totalTime: number, isMoving: boolean): number {
  if (isMoving) return 0;
  return Math.sin(totalTime * 2.55) > 0.52 ? -0.6 : 0;
}

/**
 * Soft elliptical ground contact shadow directly beneath the protagonist sprite.
 */
export function drawPlayerContactShadow(
  ctx: CanvasRenderingContext2D,
  playerX: number,
  playerY: number,
  alpha = 0.28,
): void {
  ctx.save();
  ctx.globalAlpha = Math.max(0.05, Math.min(0.45, alpha));
  ctx.fillStyle = '#07040e';
  ctx.beginPath();
  ctx.ellipse(Math.round(playerX + 8), Math.round(playerY + 15), 5.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
