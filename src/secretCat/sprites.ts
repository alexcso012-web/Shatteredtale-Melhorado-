/**
 * Crisp integer-snapped pixel-art renderer for the Black Cat ("Gata Preta"),
 * its cozy secret studio backdrop, animated entrance/flee/hearts/purr VFX,
 * and all 13 custom cat-themed projectiles.
 */
import type { CatBullet, CatMood } from './types';

type Ctx = CanvasRenderingContext2D;

function r(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawHeart(ctx: Ctx, x: number, y: number, color: string, scale = 1): void {
  const s = Math.max(1, Math.round(scale));
  const rx = Math.round(x);
  const ry = Math.round(y);
  r(ctx, rx - 2 * s, ry - 2 * s, 2 * s, 2 * s, color);
  r(ctx, rx + 1 * s, ry - 2 * s, 2 * s, 2 * s, color);
  r(ctx, rx - 3 * s, ry - 1 * s, 7 * s, 2 * s, color);
  r(ctx, rx - 2 * s, ry + 1 * s, 5 * s, 1 * s, color);
  r(ctx, rx - 1 * s, ry + 2 * s, 3 * s, 1 * s, color);
  r(ctx, rx, ry + 3 * s, 1 * s, 1 * s, color);
}

/** Cozy midnight-purple secret backstage backdrop */
export function drawCatBackdrop(ctx: Ctx, t: number, isGenocide: boolean, myLadyGlow: boolean): void {
  const grad = ctx.createLinearGradient(0, 0, 0, 120);
  if (isGenocide) {
    grad.addColorStop(0, '#0a070c');
    grad.addColorStop(1, '#1a1019');
  } else if (myLadyGlow) {
    grad.addColorStop(0, '#1e1028');
    grad.addColorStop(1, '#2b1631');
  } else {
    grad.addColorStop(0, '#0d0916');
    grad.addColorStop(1, '#1e1530');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 120);

  // Subtle floor horizon & studio rug silhouette
  r(ctx, 0, 94, 320, 26, isGenocide ? '#0b080e' : '#120d1f');
  r(ctx, 0, 94, 320, 1, myLadyGlow ? '#f4a4c455' : '#4d3a7055');

  // Soft lamp pool directly behind the cat
  const pool = ctx.createRadialGradient(160, 52, 6, 160, 52, 74);
  if (myLadyGlow) {
    pool.addColorStop(0, 'rgba(255, 175, 208, 0.28)');
    pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else if (isGenocide) {
    pool.addColorStop(0, 'rgba(180, 150, 205, 0.14)');
    pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    pool.addColorStop(0, 'rgba(255, 224, 120, 0.14)');
    pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  ctx.fillStyle = pool;
  ctx.fillRect(80, 0, 160, 120);

  // Gentle floating dust motes / warm stars
  for (let i = 0; i < 12; i++) {
    const px = ((i * 37 + t * (6 + (i % 3) * 3)) % 316) + 2;
    const py = 14 + ((i * 19 + Math.sin(t * 1.1 + i) * 6) % 76);
    const alpha = 0.2 + 0.28 * Math.abs(Math.sin(t * 1.7 + i));
    ctx.fillStyle = myLadyGlow
      ? `rgba(255, 192, 220, ${alpha.toFixed(2)})`
      : `rgba(232, 220, 255, ${alpha.toFixed(2)})`;
    ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
  }
}

/**
 * Draw the ordinary, adorable Black Cat battle sprite centered at `(cx, cy)`.
 * Features animated breathing, swaying tail, ear twitch, blink, whiskers,
 * and expressive moods for every interaction.
 */
export function drawBlackCatSprite(
  ctx: Ctx,
  cx: number,
  cy: number,
  t: number,
  mood: CatMood,
  facing: 1 | -1 = 1,
  heartBurst = 0,
  purrWave = 0,
  dustPuffs: ReadonlyArray<{ x: number; y: number; age: number; maxAge: number }> = [],
): void {
  // Draw dust puffs behind the cat (used during entrance/flee)
  for (const p of dustPuffs) {
    const frac = 1 - p.age / p.maxAge;
    if (frac <= 0) continue;
    const size = Math.max(2, Math.round(5 * frac));
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, frac);
    r(ctx, p.x - size / 2, p.y - size / 2, size, size, '#dfd6ec');
    ctx.restore();
  }

  const isRunning = mood === 'fleeing';
  const isPouncing = mood === 'attacking' || mood === 'playful';
  const isPurring = mood === 'purr' || mood === 'my_lady';
  const breathe = isRunning ? Math.abs(Math.sin(t * 22)) * -4 : Math.round(Math.sin(t * (isPouncing ? 8 : 3.2)) * 1);
  const purrJitter = isPurring ? Math.round(Math.sin(t * 42) * 0.6) : 0;

  // Ground shadow
  const shadowW = isRunning ? 34 : 38;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(Math.round(cx - shadowW / 2), Math.round(cy + 31), shadowW, 5);

  // Soft warm aura when My Lady is selected
  if (mood === 'my_lady' || heartBurst > 0) {
    const g = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, 44);
    g.addColorStop(0, 'rgba(255, 166, 204, 0.34)');
    g.addColorStop(1, 'rgba(255, 166, 204, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 48, cy - 44, 96, 92);
  }

  ctx.save();
  ctx.translate(Math.round(cx + purrJitter), Math.round(cy + breathe));
  if (facing === -1) ctx.scale(-1, 1);

  const fur = '#131018';
  const furDark = '#08060b';
  const rim = '#463b5a';
  const rimSoft = '#2b2438';
  const earPink = '#e58ca8';
  const pawWhite = '#ece6f5';
  const eyeGold = mood === 'my_lady' ? '#ff9cc4' : mood === 'playful' ? '#9aff78' : '#ffe066';

  // --- Animated tail ---
  const tailSway = Math.round(Math.sin(t * (isRunning ? 18 : isPouncing ? 9 : 3.6)) * (mood === 'my_lady' ? 2 : 5));
  const tailBaseX = 14;
  if (isRunning) {
    // Tail straight up & trailing in cartoon alarm/dash
    r(ctx, 13, 2, 16, 4, rim);
    r(ctx, 14, 3, 14, 3, fur);
    r(ctx, 26, -4, 5, 8, rim);
    r(ctx, 27, -3, 3, 6, fur);
  } else if (mood === 'my_lady') {
    // Tail curled gently upward
    r(ctx, tailBaseX, 18, 12, 4, rim);
    r(ctx, tailBaseX + 1, 19, 10, 3, fur);
    r(ctx, tailBaseX + 10, 8, 5, 12, rim);
    r(ctx, tailBaseX + 11, 9, 3, 10, fur);
    r(ctx, tailBaseX + 6, 4, 8, 5, rim);
    r(ctx, tailBaseX + 7, 5, 6, 3, fur);
    r(ctx, tailBaseX + 4, 7, 4, 4, earPink);
  } else {
    r(ctx, tailBaseX, 18, 10, 4, rim);
    r(ctx, tailBaseX + 1, 19, 8, 3, fur);
    r(ctx, tailBaseX + 7 + Math.round(tailSway * 0.4), 10, 5, 10, rim);
    r(ctx, tailBaseX + 8 + Math.round(tailSway * 0.4), 11, 3, 8, fur);
    r(ctx, tailBaseX + 9 + tailSway, 1, 5, 11, rim);
    r(ctx, tailBaseX + 10 + tailSway, 2, 3, 9, fur);
    r(ctx, tailBaseX + 10 + tailSway, 1, 3, 2, pawWhite);
  }

  // --- Body (sleek sitting cat silhouette with soft top rim so black fur reads crisply) ---
  if (isRunning) {
    // Stretched leaping body
    r(ctx, -18, 4, 34, 15, rim);
    r(ctx, -17, 5, 32, 13, fur);
    r(ctx, -14, 15, 26, 3, furDark);
    // Outstretched front & back paws
    const stride = Math.round(Math.sin(t * 26) * 5);
    r(ctx, -20 + stride, 16, 8, 6, rim);
    r(ctx, -19 + stride, 17, 6, 4, fur);
    r(ctx, -21 + stride, 19, 4, 3, pawWhite);
    r(ctx, 10 - stride, 16, 9, 6, rim);
    r(ctx, 11 - stride, 17, 7, 4, fur);
    r(ctx, 15 - stride, 19, 4, 3, pawWhite);
  } else {
    // Cute seated torso
    r(ctx, -14, 3, 28, 25, rim);
    r(ctx, -13, 4, 26, 23, fur);
    r(ctx, -11, 6, 22, 6, rimSoft);
    // Soft chest fluff patch
    r(ctx, -5, 5, 10, 7, '#221c2e');
    r(ctx, -3, 6, 6, 4, '#322942');
    // Hind haunch curve
    r(ctx, -16, 12, 32, 15, rim);
    r(ctx, -15, 13, 30, 13, fur);
    r(ctx, -13, 23, 26, 3, furDark);
    // Front legs & dainty white paw tips
    r(ctx, -9, 17, 6, 12, fur);
    r(ctx, 3, 17, 6, 12, fur);
    r(ctx, -10, 26, 7, 4, pawWhite);
    r(ctx, 3, 26, 7, 4, pawWhite);
    // Tiny paw toe lines
    r(ctx, -8, 28, 1, 2, '#9e92b5');
    r(ctx, -5, 28, 1, 2, '#9e92b5');
    r(ctx, 5, 28, 1, 2, '#9e92b5');
    r(ctx, 8, 28, 1, 2, '#9e92b5');
    if (isPouncing) {
      // Slightly raised playful front paw
      r(ctx, -15, 13, 7, 6, rim);
      r(ctx, -14, 14, 5, 4, pawWhite);
    }
  }

  // --- Head ---
  const headX = isRunning ? -14 : 0;
  const headY = isRunning ? -4 : -8;
  const earTwitch = Math.sin(t * 2.1) > 0.96 ? 1 : 0;

  // Ears
  r(ctx, headX - 13, headY - 14 + earTwitch, 8, 10, rim);
  r(ctx, headX - 12, headY - 12 + earTwitch, 6, 8, fur);
  r(ctx, headX - 11, headY - 10 + earTwitch, 4, 5, earPink);

  r(ctx, headX + 5, headY - 14, 8, 10, rim);
  r(ctx, headX + 6, headY - 12, 6, 8, fur);
  r(ctx, headX + 7, headY - 10, 4, 5, earPink);

  // Rounded head silhouette
  r(ctx, headX - 14, headY - 7, 28, 18, rim);
  r(ctx, headX - 13, headY - 6, 26, 16, fur);
  r(ctx, headX - 10, headY - 5, 20, 3, rimSoft);

  // Tiny subtle golden collar tag (subtle nod to being the creator's pet!)
  if (!isRunning) {
    r(ctx, headX - 7, headY + 11, 14, 2, '#a33252');
    r(ctx, headX - 2, headY + 12, 4, 3, '#ffe066');
    r(ctx, headX - 1, headY + 13, 2, 1, '#fff8c4');
  }

  // --- Eyes & Expressions ---
  const blink = !isRunning && !isPouncing && Math.sin(t * 1.45) > 0.975;
  if (mood === 'happy' || mood === 'purr' || mood === 'my_lady' || mood === 'blush' || blink) {
    // Happy curved closed eyes (^ ^)
    r(ctx, headX - 9, headY, 5, 2, eyeGold);
    r(ctx, headX - 8, headY - 1, 3, 1, eyeGold);
    r(ctx, headX + 4, headY, 5, 2, eyeGold);
    r(ctx, headX + 5, headY - 1, 3, 1, eyeGold);
    if (mood === 'my_lady' || mood === 'blush') {
      r(ctx, headX - 11, headY + 4, 4, 2, '#ff8eb5');
      r(ctx, headX + 7, headY + 4, 4, 2, '#ff8eb5');
    }
  } else if (mood === 'unimpressed') {
    // Half-lidded deadpan cat stare
    r(ctx, headX - 9, headY, 5, 4, eyeGold);
    r(ctx, headX + 4, headY, 5, 4, eyeGold);
    r(ctx, headX - 9, headY - 1, 5, 2, fur);
    r(ctx, headX + 4, headY - 1, 5, 2, fur);
    r(ctx, headX - 7, headY + 1, 2, 3, '#0a080d');
    r(ctx, headX + 6, headY + 1, 2, 3, '#0a080d');
  } else if (mood === 'playful' || mood === 'attacking') {
    // Giant dilated "zoomies / hunt" pupils!
    r(ctx, headX - 10, headY - 2, 6, 6, eyeGold);
    r(ctx, headX + 4, headY - 2, 6, 6, eyeGold);
    r(ctx, headX - 9, headY - 1, 4, 4, '#08060b');
    r(ctx, headX + 5, headY - 1, 4, 4, '#08060b');
    r(ctx, headX - 9, headY - 1, 2, 2, '#ffffff');
    r(ctx, headX + 5, headY - 1, 2, 2, '#ffffff');
  } else {
    // Expressive bright cat eyes with vertical slit pupils
    r(ctx, headX - 9, headY - 2, 5, 6, eyeGold);
    r(ctx, headX + 4, headY - 2, 5, 6, eyeGold);
    r(ctx, headX - 7, headY - 1, 2, 4, '#08060b');
    r(ctx, headX + 6, headY - 1, 2, 4, '#08060b');
    r(ctx, headX - 8, headY - 1, 1, 1, '#fffde6');
    r(ctx, headX + 5, headY - 1, 1, 1, '#fffde6');
    if (mood === 'smug') {
      r(ctx, headX - 9, headY - 2, 5, 1, fur);
      r(ctx, headX + 4, headY - 2, 5, 1, fur);
    }
  }

  // Cute pink nose & :3 mouth
  r(ctx, headX - 1, headY + 4, 2, 2, earPink);
  if (mood === 'unimpressed') {
    r(ctx, headX - 3, headY + 7, 6, 1, '#8a7ea0');
  } else {
    r(ctx, headX - 3, headY + 6, 2, 1, '#cfc4e0');
    r(ctx, headX - 1, headY + 7, 2, 1, '#cfc4e0');
    r(ctx, headX + 1, headY + 6, 2, 1, '#cfc4e0');
  }

  // Crisp whiskers
  r(ctx, headX - 20, headY + 3, 6, 1, '#9f94b4');
  r(ctx, headX - 19, headY + 6, 5, 1, '#9f94b4');
  r(ctx, headX + 14, headY + 3, 6, 1, '#9f94b4');
  r(ctx, headX + 14, headY + 6, 5, 1, '#9f94b4');

  ctx.restore();

  // Floating hearts when My Lady is triggered
  if (mood === 'my_lady' || heartBurst > 0) {
    const count = heartBurst > 0 ? 5 : 2;
    for (let i = 0; i < count; i++) {
      const phase = (t * 1.4 + i * 0.42) % 1;
      const hx = cx + Math.sin(t * 2.4 + i * 1.9) * (18 + i * 5);
      const hy = cy - 10 - phase * 28;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - phase);
      drawHeart(ctx, hx, hy, i % 2 === 0 ? '#ff7eb6' : '#ffe066', 1);
      ctx.restore();
    }
  }

  // Soft purr wave arcs
  if (purrWave > 0 || mood === 'purr') {
    ctx.save();
    ctx.strokeStyle = '#ffd6e9';
    ctx.lineWidth = 1;
    const pulse = (t * 3) % 1;
    ctx.globalAlpha = (1 - pulse) * 0.55;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 24 + pulse * 14, -Math.PI * 0.3, Math.PI * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 24 + pulse * 14, Math.PI * 0.7, Math.PI * 1.3);
    ctx.stroke();
    ctx.restore();
  }
}

/** Crisp pixel-art renderer for all 13 Black Cat bullet kinds */
export function drawCatBullet(ctx: Ctx, b: CatBullet, t: number): void {
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  ctx.save();
  switch (b.kind) {
    case 'yarn': {
      const rad = Math.round(b.radius);
      r(ctx, x - rad, y - rad, rad * 2, rad * 2, b.color);
      r(ctx, x - rad + 1, y - rad + 1, rad * 2 - 2, rad * 2 - 2, b.color);
      // Crossed yarn texture threads
      r(ctx, x - rad + 1, y - 1, rad * 2 - 2, 1, '#fff3fb');
      r(ctx, x - 1, y - rad + 1, 1, rad * 2 - 2, '#401a38');
      r(ctx, x + rad - 1, y + 1, 4, 1, b.color);
      break;
    }
    case 'paw': {
      const w = b.w ?? 18;
      const h = b.h ?? 10;
      r(ctx, x - w / 2, y - h / 2, w, h, '#2d233a');
      r(ctx, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, b.color);
      // Pink cat toe beans!
      r(ctx, x - 5, y - 2, 3, 4, '#ff8eb5');
      r(ctx, x + 2, y - 3, 2, 2, '#ff8eb5');
      r(ctx, x + 5, y - 1, 2, 2, '#ff8eb5');
      r(ctx, x + 2, y + 2, 2, 2, '#ff8eb5');
      break;
    }
    case 'mug': {
      r(ctx, x - 4, y - 5, 8, 9, '#ffffff');
      r(ctx, x - 3, y - 4, 6, 3, '#6b3e26'); // Coffee inside!
      r(ctx, x + 4, y - 3, 2, 5, '#cfd8ec'); // Handle
      r(ctx, x - 3, y + 3, 6, 1, '#b8c4de');
      break;
    }
    case 'shard': {
      r(ctx, x - 2, y - 2, 4, 4, b.color);
      r(ctx, x - 1, y - 3, 2, 6, '#ffffff');
      break;
    }
    case 'laser': {
      const pulse = 1 + Math.abs(Math.sin(t * 24)) * 2;
      ctx.globalAlpha = 0.35;
      r(ctx, x - pulse - 2, y - pulse - 2, (pulse + 2) * 2, (pulse + 2) * 2, b.color);
      ctx.globalAlpha = 1;
      r(ctx, x - 2, y - 2, 4, 4, b.color);
      r(ctx, x - 1, y - 1, 2, 2, '#ffffff');
      break;
    }
    case 'pounce': {
      const w = b.w ?? 22;
      const h = b.h ?? 14;
      r(ctx, x - w / 2, y - h / 2, w, h, '#241b2f');
      r(ctx, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, '#131018');
      // Glowing pounce eyes + claw tips
      r(ctx, x - 6, y - 3, 4, 4, b.color);
      r(ctx, x + 2, y - 3, 4, 4, b.color);
      r(ctx, x - 8, y + h / 2 - 2, 3, 3, '#ffffff');
      r(ctx, x + 5, y + h / 2 - 2, 3, 3, '#ffffff');
      break;
    }
    case 'zoomie': {
      const w = b.w ?? 16;
      const h = b.h ?? 8;
      // Speed trail behind zoomie silhouette
      const dir = b.vx >= 0 ? -1 : 1;
      ctx.globalAlpha = 0.4;
      r(ctx, x + dir * 10 - 3, y - 2, 6, 4, b.color);
      ctx.globalAlpha = 1;
      r(ctx, x - w / 2, y - h / 2, w, h, b.color);
      r(ctx, x - 2, y - 2, 4, 2, '#131018');
      break;
    }
    case 'box': {
      const w = b.w ?? 24;
      const h = b.h ?? 12;
      r(ctx, x - w / 2, y - h / 2, w, h, '#7d542b');
      r(ctx, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, b.color);
      r(ctx, x - w / 2 + 1, y - h / 2 + 1, w - 2, 2, '#e3b884');
      r(ctx, x - 2, y - h / 2 + 2, 4, h - 4, '#9c6e3b');
      break;
    }
    case 'moth': {
      const flap = Math.sin(t * 28 + x) > 0 ? 5 : 2;
      r(ctx, x - flap - 1, y - 3, flap, 5, b.color);
      r(ctx, x + 1, y - 3, flap, 5, b.color);
      r(ctx, x - 1, y - 3, 2, 6, '#3a2d4a');
      break;
    }
    case 'claw': {
      // Three sleek diagonal claw streaks
      r(ctx, x - 5, y - 4, 3, 8, b.color);
      r(ctx, x - 1, y - 5, 3, 10, b.color);
      r(ctx, x + 3, y - 4, 3, 8, b.color);
      break;
    }
    case 'fish': {
      // Cute pixel fish treat
      r(ctx, x - 5, y - 3, 8, 6, b.color);
      r(ctx, x + 3, y - 4, 3, 8, b.color);
      r(ctx, x - 3, y - 1, 2, 2, '#131018');
      break;
    }
    case 'bell': {
      const w = b.w ?? 12;
      const h = b.h ?? 60;
      r(ctx, x - w / 2, y - h / 2, w, h, b.color);
      r(ctx, x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, '#ffd38a');
      r(ctx, x - 3, y - 3, 6, 6, '#ff7700');
      r(ctx, x - 1, y - 1, 2, 2, '#fff8c4');
      break;
    }
    case 'keycap': {
      const w = b.w ?? 16;
      const h = b.h ?? 12;
      r(ctx, x - w / 2, y - h / 2, w, h, '#4f4660');
      r(ctx, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 3, b.color);
      if (b.label) {
        ctx.fillStyle = '#181124';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, x, y + 2);
        ctx.textAlign = 'left';
      }
      break;
    }
  }
  ctx.restore();
}
