/**
 * Shatteredtale V5.2 — Bespoke Visual Atmosphere, Telegraphs & Transitions
 * rendered exclusively during Neutral-route `asgore_boss` dodge rounds.
 */

import type { AsgoreBullet, BoxRect } from './patterns';

/**
 * Renders the royal throne-room ember glow, drifting golden petals, and phase aura
 * behind/around the battle arena during Neutral `asgore_boss`.
 */
export function renderAsgoreBackdropFx(
  ctx: CanvasRenderingContext2D,
  phase: 1 | 2 | 3,
  totalTime: number,
  dodgeActive: boolean,
): void {
  ctx.save();

  // Warm amber/crimson side heat glow scaling dramatically across Phases I -> III
  const intensity = phase === 3 ? 0.24 : phase === 2 ? 0.16 : 0.09;
  const pulse = dodgeActive ? Math.sin(totalTime * (phase === 3 ? 6 : 3.2)) * 0.04 : 0;
  const color = phase === 3 ? '255, 58, 42' : phase === 2 ? '255, 118, 36' : '255, 178, 72';

  const leftGrad = ctx.createLinearGradient(0, 0, 96, 0);
  leftGrad.addColorStop(0, `rgba(${color}, ${intensity + pulse})`);
  leftGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, 96, 240);

  const rightGrad = ctx.createLinearGradient(320, 0, 224, 0);
  rightGrad.addColorStop(0, `rgba(${color}, ${intensity + pulse})`);
  rightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(224, 0, 96, 240);

  // Drifting golden petals & rising ember sparks outside the battle box
  const count = phase === 3 ? 16 : 10;
  for (let i = 0; i < count; i++) {
    const px = Math.round(((i * 29 + Math.sin(totalTime * 1.1 + i) * 14) % 320 + 320) % 320);
    const speed = 14 + (i % 4) * 6 + (phase === 3 ? 10 : 0);
    const py = Math.round(((240 - ((totalTime * speed + i * 31) % 240)) + 240) % 240);
    // Keep the inner battle box clean so projectiles remain razor-readable!
    if (px > 96 && px < 224 && py > 98 && py < 194) continue;
    ctx.fillStyle = i % 3 === 0 ? '#ffe47a' : phase === 3 ? '#ff6448' : '#ffa43b';
    ctx.fillRect(px, py, 2, i % 2 === 0 ? 2 : 1);
  }

  ctx.restore();
}

/**
 * Renders crisp pixel-accurate telegraph rails inside the battle box BEFORE delayed
 * Asgore trident sweeps or crimson lancets enter, so every attack is 100% readable!
 */
export function renderAsgoreTelegraphs(
  ctx: CanvasRenderingContext2D,
  bullets: AsgoreBullet[],
  box: BoxRect,
  totalTime: number,
  roundTitle?: string,
  phase?: 1 | 2 | 3,
): void {
  ctx.save();

  // Subtle top-center round banner during active dodge
  if (roundTitle) {
    const labelColor = phase === 3 ? '#ff6a6a' : phase === 2 ? '#ffb84d' : '#ffe47a';
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    const w = Math.min(180, roundTitle.length * 5.2 + 12);
    const bx = Math.round(160 - w / 2);
    ctx.fillRect(bx, box.y - 14, Math.round(w), 10);
    ctx.strokeStyle = labelColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, box.y - 14, Math.round(w), 10);
    ctx.fillStyle = labelColor;
    ctx.fillText(roundTitle, bx + 6, box.y - 7);
  }

  const flash = Math.floor(totalTime * 16) % 2 === 0;
  for (const b of bullets) {
    const delay = b.delay ?? 0;
    if (delay <= 0 || b.age >= delay) continue;
    const rem = delay - b.age;
    if (rem > 0.62) continue; // only telegraph shortly before strike!

    const alpha = Math.max(0.18, Math.min(0.85, (0.62 - rem) / 0.62));

    if (b.shape === 'bone' && b.asgoreFx === 'trident_rail') {
      const isHorizSweep = Math.abs(b.vx) >= Math.abs(b.vy);
      ctx.strokeStyle =
        b.rule === 'orange'
          ? `rgba(255, 150, 50, ${flash ? alpha : alpha * 0.45})`
          : `rgba(56, 182, 255, ${flash ? alpha : alpha * 0.45})`;
      ctx.lineWidth = 1;
      if (isHorizSweep) {
        const edgeX = b.vx < 0 ? box.x + box.w - 3 : box.x + 1;
        ctx.fillStyle =
          b.rule === 'orange'
            ? `rgba(255, 150, 50, ${alpha * 0.25})`
            : `rgba(56, 182, 255, ${alpha * 0.25})`;
        ctx.fillRect(edgeX, box.y + 2, 3, box.h - 4);
        // Subtle dashed crossing line showing the incoming slash track
        ctx.beginPath();
        ctx.moveTo(box.x + 2, box.y + box.h / 2);
        ctx.lineTo(box.x + box.w - 2, box.y + box.h / 2);
        ctx.stroke();
      } else {
        const edgeY = b.vy < 0 ? box.y + box.h - 3 : box.y + 1;
        ctx.fillStyle =
          b.rule === 'orange'
            ? `rgba(255, 150, 50, ${alpha * 0.25})`
            : `rgba(56, 182, 255, ${alpha * 0.25})`;
        ctx.fillRect(box.x + 2, edgeY, box.w - 4, 3);
      }
    } else if (b.asgoreFx === 'lancet') {
      // Crimson diagonal warning ray along lancet vector
      const mag = Math.hypot(b.vx, b.vy) || 1;
      const nx = b.vx / mag;
      const ny = b.vy / mag;
      ctx.strokeStyle = `rgba(255, 56, 88, ${flash ? alpha : alpha * 0.35})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + nx * 130, b.y + ny * 130);
      ctx.stroke();
    } else if (b.asgoreFx === 'ring') {
      // Tiny glowing warning dot where ring fireball materializes
      ctx.fillStyle = `rgba(255, 224, 110, ${alpha})`;
      ctx.fillRect(Math.round(b.x - 1), Math.round(b.y - 1), 2, 2);
    }
  }

  ctx.restore();
}
