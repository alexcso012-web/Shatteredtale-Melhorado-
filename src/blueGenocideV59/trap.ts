import type { BlueTrapBlade, BlueTrapState, BlueTrapStepEvents } from './types';

const LOCK_DURATION = 0.65;
const BLADES_DURATION = 1.95;
const MAX_TRAP_DURATION = 4.2;

/**
 * Creates the real, inescapable false-mercy trap attack against the player's SOUL.
 * Blue locks the battle box into a tight cyan-rimmed bone cage, summons 8 glowing
 * magic blades around the heart, and crushes inward until HP reaches 0.
 */
export function createBlueTrapState(
  currentBox = { x: 102, y: 104, w: 116, h: 84 },
): BlueTrapState {
  const soulX = 160;
  const soulY = 146;
  const bladeCount = 8;
  const blades: BlueTrapBlade[] = [];
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2 - Math.PI / 2;
    blades.push({
      angle,
      dist: 48,
      startDist: 48,
      length: 14,
      hitFlash: 0,
      fired: false,
    });
  }
  return {
    active: true,
    phase: 'lock',
    elapsed: 0,
    boxX: currentBox.x,
    boxY: currentBox.y,
    boxW: currentBox.w,
    boxH: currentBox.h,
    targetBoxW: 72,
    targetBoxH: 64,
    soulX,
    soulY,
    blades,
    walls: [
      { side: 'top', progress: 0 },
      { side: 'bottom', progress: 0 },
      { side: 'left', progress: 0 },
      { side: 'right', progress: 0 },
    ],
    damageTickAccum: 0,
    damageTicksDone: 0,
    hitFlashTimer: 0,
    shakeIntensity: 0,
    ringAlpha: 0,
    sfxFlags: {
      lockSlam: false,
      bladeSummon: false,
      crushStart: false,
    },
  };
}

/**
 * Pure deterministic simulation step for the False Mercy trap.
 * Returns real damage to apply to player HP until HP hits 0 (`lethal: true`).
 */
export function stepBlueTrapState(
  trap: BlueTrapState,
  rawDt: number,
  currentHp: number,
  maxHp: number,
): BlueTrapStepEvents {
  const ev: BlueTrapStepEvents = {
    damage: 0,
    playSlam: false,
    playSummon: false,
    playHurt: false,
    lethal: false,
  };
  if (!trap.active) return ev;

  const dt = Math.min(0.05, Math.max(0, rawDt));
  trap.elapsed += dt;
  const e = trap.elapsed;

  // Smoothly slam battle box walls tightly around the trapped soul
  const lerp = Math.min(1, dt * 10);
  trap.boxW += (trap.targetBoxW - trap.boxW) * lerp;
  trap.boxH += (trap.targetBoxH - trap.boxH) * lerp;
  trap.boxX = Math.round(160 - trap.boxW / 2);
  trap.boxY = Math.round(146 - trap.boxH / 2);

  if (trap.hitFlashTimer > 0) trap.hitFlashTimer = Math.max(0, trap.hitFlashTimer - dt);
  if (trap.shakeIntensity > 0) trap.shakeIntensity = Math.max(0, trap.shakeIntensity - dt * 14);

  if (e < LOCK_DURATION) {
    trap.phase = 'lock';
    const p = Math.min(1, e / LOCK_DURATION);
    trap.ringAlpha = p * 0.9;
    for (const w of trap.walls) w.progress = Math.min(1, p * 1.35);
    if (!trap.sfxFlags.lockSlam) {
      trap.sfxFlags.lockSlam = true;
      trap.shakeIntensity = 4.5;
      ev.playSlam = true;
    }
  } else if (e < BLADES_DURATION) {
    trap.phase = 'blades';
    const local = (e - LOCK_DURATION) / (BLADES_DURATION - LOCK_DURATION);
    trap.ringAlpha = 0.75 + Math.sin(e * 18) * 0.2;
    for (const w of trap.walls) w.progress = 1;
    if (!trap.sfxFlags.bladeSummon) {
      trap.sfxFlags.bladeSummon = true;
      trap.shakeIntensity = 3.0;
      ev.playSummon = true;
    }
    // Slowly tighten & spin blades with ominous telegraph lines pointing at soul
    for (let i = 0; i < trap.blades.length; i++) {
      const b = trap.blades[i];
      b.angle += dt * (0.95 + local * 0.8);
      b.dist = b.startDist - local * 10;
    }
  } else {
    trap.phase = 'crush';
    for (const w of trap.walls) w.progress = 1;
    trap.ringAlpha = 0.95;
    if (!trap.sfxFlags.crushStart) {
      trap.sfxFlags.crushStart = true;
      trap.shakeIntensity = 5.5;
      ev.playSlam = true;
    }

    // Converge blades rapidly inward onto the SOUL
    const crushT = Math.min(1, (e - BLADES_DURATION) / 1.15);
    for (let i = 0; i < trap.blades.length; i++) {
      const b = trap.blades[i];
      b.angle += dt * 1.8;
      b.dist = Math.max(4, 38 * (1 - crushT * 0.92));
      if (crushT > 0.35 && !b.fired) {
        b.fired = true;
        b.hitFlash = 0.2;
      }
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
    }

    // Deal real escalating HP damage ticks until player dies
    const safeMax = Math.max(20, maxHp);
    const tickDmg = Math.max(10, Math.ceil(safeMax / 7));
    trap.damageTickAccum += dt;
    while (trap.damageTickAccum >= 0.16 && currentHp - ev.damage > 0) {
      trap.damageTickAccum -= 0.16;
      trap.damageTicksDone += 1;
      const chunk = trap.damageTicksDone >= 8 ? currentHp - ev.damage : tickDmg;
      ev.damage += Math.min(currentHp - ev.damage, chunk);
      trap.hitFlashTimer = 0.12;
      trap.shakeIntensity = 5.0;
      ev.playHurt = true;
    }

    // Safety guarantee: never allow trap to softlock past MAX_TRAP_DURATION
    if (e >= MAX_TRAP_DURATION && currentHp - ev.damage > 0) {
      ev.damage = currentHp;
      ev.playHurt = true;
    }
  }

  if (currentHp - ev.damage <= 0) {
    trap.phase = 'done';
    trap.active = false;
    ev.lethal = true;
  }
  return ev;
}

/**
 * Draws the clamped cyan-rimmed bone cage, pulsing magic ring, telegraph beams,
 * and converging magic blades on the 320×240 pixel canvas.
 */
export function drawBlueTrapOverlay(
  ctx: CanvasRenderingContext2D,
  trap: BlueTrapState,
  totalTime: number,
): void {
  const bx = Math.round(trap.boxX);
  const by = Math.round(trap.boxY);
  const bw = Math.round(trap.boxW);
  const bh = Math.round(trap.boxH);

  ctx.save();

  // Micro-shake on slam/impacts
  if (trap.shakeIntensity > 0.2) {
    const sx = Math.round((Math.random() - 0.5) * trap.shakeIntensity);
    const sy = Math.round((Math.random() - 0.5) * trap.shakeIntensity);
    ctx.translate(sx, sy);
  }

  // Darken area around the trap box slightly to heighten claustrophobia
  ctx.fillStyle = 'rgba(2, 6, 16, 0.55)';
  ctx.fillRect(0, 96, 320, 102);

  // Tight battle box with blazing cyan trap border
  ctx.fillStyle = trap.hitFlashTimer > 0 ? '#180c18' : '#04060c';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = trap.phase === 'crush' ? '#ff3a58' : '#38e8ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  // Inner bone-bar walls clamping all 4 sides
  ctx.fillStyle = '#e8f4ff';
  for (const w of trap.walls) {
    if (w.progress <= 0) continue;
    const p = w.progress;
    if (w.side === 'top') {
      const count = 7;
      for (let i = 0; i < count; i++) {
        const x = bx + 6 + i * ((bw - 12) / (count - 1));
        const len = Math.round((6 + (i % 2) * 3) * p);
        ctx.fillRect(Math.round(x - 1), by + 1, 3, len);
      }
    } else if (w.side === 'bottom') {
      const count = 7;
      for (let i = 0; i < count; i++) {
        const x = bx + 6 + i * ((bw - 12) / (count - 1));
        const len = Math.round((6 + (i % 2) * 3) * p);
        ctx.fillRect(Math.round(x - 1), by + bh - 1 - len, 3, len);
      }
    } else if (w.side === 'left') {
      const count = 6;
      for (let i = 0; i < count; i++) {
        const y = by + 6 + i * ((bh - 12) / (count - 1));
        const len = Math.round((6 + (i % 2) * 3) * p);
        ctx.fillRect(bx + 1, Math.round(y - 1), len, 3);
      }
    } else {
      const count = 6;
      for (let i = 0; i < count; i++) {
        const y = by + 6 + i * ((bh - 12) / (count - 1));
        const len = Math.round((6 + (i % 2) * 3) * p);
        ctx.fillRect(bx + bw - 1 - len, Math.round(y - 1), len, 3);
      }
    }
  }

  // Pulsing magic binding circle around the trapped SOUL
  if (trap.ringAlpha > 0) {
    ctx.strokeStyle =
      trap.phase === 'crush'
        ? `rgba(255, 68, 96, ${trap.ringAlpha.toFixed(2)})`
        : `rgba(72, 232, 255, ${trap.ringAlpha.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(trap.soulX, trap.soulY, 22 + Math.sin(totalTime * 16) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Magic blades telegraphing and converging straight into the heart
  if (trap.phase === 'blades' || trap.phase === 'crush') {
    for (const b of trap.blades) {
      const tipX = trap.soulX + Math.cos(b.angle) * b.dist;
      const tipY = trap.soulY + Math.sin(b.angle) * b.dist;
      const tailX = trap.soulX + Math.cos(b.angle) * (b.dist + b.length);
      const tailY = trap.soulY + Math.sin(b.angle) * (b.dist + b.length);

      // Telegraph line pointing directly inward
      if (trap.phase === 'blades') {
        ctx.strokeStyle = 'rgba(255, 64, 96, 0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(trap.soulX, trap.soulY);
        ctx.stroke();
      }

      // Blade shaft
      ctx.strokeStyle = b.hitFlash > 0 ? '#ffffff' : trap.phase === 'crush' ? '#70f6ff' : '#38c8ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Glowing white inner edge
      ctx.strokeStyle = '#e8fcff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // Guard crossbar near hilt
      const perp = b.angle + Math.PI / 2;
      const hiltX = trap.soulX + Math.cos(b.angle) * (b.dist + b.length - 3);
      const hiltY = trap.soulY + Math.sin(b.angle) * (b.dist + b.length - 3);
      ctx.strokeStyle = '#c8e8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hiltX + Math.cos(perp) * 4, hiltY + Math.sin(perp) * 4);
      ctx.lineTo(hiltX - Math.cos(perp) * 4, hiltY - Math.sin(perp) * 4);
      ctx.stroke();
    }
  }

  // Trapped red SOUL heart pulsing at exact center
  const sx = trap.soulX;
  const sy = trap.soulY;
  const pulse = trap.hitFlashTimer > 0 ? '#ffffff' : '#ff2233';
  ctx.fillStyle = pulse;
  ctx.fillRect(sx - 3, sy - 2, 2, 2);
  ctx.fillRect(sx + 1, sy - 2, 2, 2);
  ctx.fillRect(sx - 4, sy - 1, 8, 2);
  ctx.fillRect(sx - 3, sy + 1, 6, 1);
  ctx.fillRect(sx - 2, sy + 2, 4, 1);
  ctx.fillRect(sx - 1, sy + 3, 2, 1);

  // Brief white impact flash during crush hits
  if (trap.hitFlashTimer > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(trap.hitFlashTimer * 2.2).toFixed(2)})`;
    ctx.fillRect(bx, by, bw, bh);
  }

  ctx.restore();
}
