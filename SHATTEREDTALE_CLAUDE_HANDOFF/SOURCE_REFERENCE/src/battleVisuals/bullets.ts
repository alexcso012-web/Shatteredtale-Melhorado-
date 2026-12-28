/**
 * Handcrafted crisp pixel-art attack & projectile renderer for ALL 54 bullet kinds
 * + `bone` shape in Shatteredtale V4.2.
 *
 * STRICT VISUAL-ONLY CONTRACT:
 * Every sprite anchors strictly on `(b.x, b.y)` and respects `b.radius`, `b.w`, `b.h`,
 * `b.vx`, `b.vy`, and semantic color coding (`white` / `blue` / `orange` / `heal`).
 * Zero mutation of projectile physics, speed, duration, hitboxes, or damage.
 */

type Ctx = CanvasRenderingContext2D;

export interface BattleBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  w?: number;
  h?: number;
  age: number;
  maxAge: number;
  delay?: number;
  color?: string;
  kind?: string;
  shape?: string;
  rule?: string;
}

export interface BattleBoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function r(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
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

function resolveColor(b: BattleBullet): string {
  if (b.color) return b.color;
  if (b.rule === 'blue' || b.kind === 'blue') return '#38b6ff';
  if (b.rule === 'orange' || b.kind === 'orange') return '#ff9632';
  return '#ffffff';
}

/** Crisp spawn/despawn shock-ring burst */
export function drawBulletRingVfx(ctx: Ctx, b: BattleBullet): void {
  const since = b.age - (b.delay ?? 0);
  const left = b.maxAge - b.age;
  const rad = since >= 0 && since < 0.18 ? 3 + since * 34 : left > 0 && left < 0.14 ? left * 34 : 0;
  if (rad <= 0) return;

  const col = resolveColor(b);
  const alpha = since >= 0 && since < 0.18 ? 1 - since / 0.18 : left / 0.14;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(0.85, alpha * 0.75));
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(Math.round(b.x), Math.round(b.y), rad, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Clear Undertale-inspired pre-attack telegraph before delayed bullets activate */
export function drawBulletTelegraph(
  ctx: Ctx,
  b: BattleBullet,
  box: BattleBoxRect,
  t: number,
): void {
  const col = resolveColor(b);
  const delay = b.delay ?? 0;
  const frac = delay > 0 ? Math.max(0, Math.min(1, b.age / delay)) : 1;
  const pulse = 0.35 + 0.55 * Math.abs(Math.sin(t * 16));
  const tx = Math.max(box.x + 4, Math.min(box.x + box.w - 4, b.x));
  const ty = Math.max(box.y + 4, Math.min(box.y + box.h - 4, b.y));

  ctx.save();
  if (b.kind === 'gaster_blaster' || b.kind === 'lightning') {
    const horiz = Math.abs(b.vx) >= Math.abs(b.vy);
    const beamCol = b.kind === 'lightning' ? '#ffe44d' : col === '#ffffff' ? '#5cf2ff' : col;
    ctx.globalAlpha = 0.25 + frac * 0.5;
    // Soft warning lane wash
    if (horiz) {
      r(ctx, box.x, ty - 4, box.w, 8, `${beamCol}26`);
    } else {
      r(ctx, tx - 4, box.y, 8, box.h, `${beamCol}26`);
    }
    // Crisp dashed laser line
    ctx.strokeStyle = beamCol;
    ctx.lineWidth = frac > 0.72 ? 2 : 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    if (horiz) {
      ctx.moveTo(box.x, ty);
      ctx.lineTo(box.x + box.w, ty);
    } else {
      ctx.moveTo(tx, box.y);
      ctx.lineTo(tx, box.y + box.h);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Small glowing warning reticle at origin edge
    glow(ctx, Math.round(tx), Math.round(ty), 8, `${beamCol}88`);
    r(ctx, tx - 2, ty - 2, 4, 4, '#ffffff');
  } else {
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    const rad = Math.max(3, Math.round(7 - frac * 3));
    ctx.beginPath();
    ctx.arc(Math.round(tx), Math.round(ty), rad, 0, Math.PI * 2);
    ctx.stroke();
    const len = Math.hypot(b.vx, b.vy);
    if (len > 0) {
      const ux = b.vx / len;
      const uy = b.vy / len;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + ux * 11, ty + uy * 11);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Renders ANY active bullet in Shatteredtale V4.2 with bespoke crisp pixel art
 * tailored to its `kind` / `shape` and character identity.
 */
export function drawBullet(ctx: Ctx, b: BattleBullet, t: number): boolean {
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const col = resolveColor(b);
  const rad = Math.max(2, b.radius || 4);
  const ang = Math.atan2(b.vy, b.vx);

  ctx.save();

  // 1. Sculpted Undertale-style bones (Blue / Zack / Papyrus-inspired)
  if ((b.shape === 'bone' || b.kind === 'bone') && b.w && b.h) {
    const bw = Math.max(3, Math.round(b.w));
    const bh = Math.max(3, Math.round(b.h));
    const bx = Math.round(b.x - bw / 2);
    const by = Math.round(b.y - bh / 2);
    const isColored = col !== '#ffffff';
    const shade = isColored ? '#162c4a' : '#cfd5e6';
    const hi = '#ffffff';

    if (isColored) {
      ctx.strokeStyle = `${col}55`;
      ctx.lineWidth = 3;
      ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
    }

    r(ctx, bx - 1, by - 1, bw + 2, bh + 2, '#0c0814');
    r(ctx, bx, by, bw, bh, col);
    if (bh >= bw) {
      // Vertical bone shaft highlight + twin flared rounded joints
      r(ctx, bx + Math.max(0, bw - 2), by, 1, bh, shade);
      r(ctx, bx, by, 1, bh, hi);
      // Top & bottom epiphyses
      r(ctx, bx - 2, by - 1, bw + 4, 3, '#0c0814');
      r(ctx, bx - 1, by, bw + 2, 2, col);
      r(ctx, bx - 1, by - 1, 2, 2, col);
      r(ctx, bx + bw - 1, by - 1, 2, 2, col);

      r(ctx, bx - 2, by + bh - 2, bw + 4, 3, '#0c0814');
      r(ctx, bx - 1, by + bh - 2, bw + 2, 2, col);
      r(ctx, bx - 1, by + bh - 1, 2, 2, col);
      r(ctx, bx + bw - 1, by + bh - 1, 2, 2, col);
    } else {
      // Horizontal bone shaft highlight + flared joints
      r(ctx, bx, by, bw, 1, hi);
      r(ctx, bx, by + Math.max(0, bh - 1), bw, 1, shade);
      r(ctx, bx - 1, by - 2, 3, bh + 4, '#0c0814');
      r(ctx, bx, by - 1, 2, bh + 2, col);
      r(ctx, bx + bw - 2, by - 2, 3, bh + 4, '#0c0814');
      r(ctx, bx + bw - 2, by - 1, 2, bh + 2, col);
    }
    ctx.restore();
    return true;
  }

  switch (b.kind) {
    case 'shield_wall': {
      const bw = Math.round(b.w ?? 8);
      const bh = Math.round(b.h ?? 24);
      const bx = Math.round(b.x - bw / 2);
      const by = Math.round(b.y - bh / 2);
      glow(ctx, x, y, Math.max(bw, bh) * 0.75, `${col}44`);
      r(ctx, bx, by, bw, bh, 'rgba(56, 182, 255, 0.34)');
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, bw, bh);
      // Inner pulsing energy chevron lines
      const p = 0.5 + 0.5 * Math.sin(t * 14);
      ctx.globalAlpha = 0.65 + p * 0.35;
      r(ctx, x - 1, by + 2, 2, bh - 4, '#ffffff');
      break;
    }

    case 'gaster_blaster': {
      const bw = Math.round(b.w ?? 12);
      const bh = Math.round(b.h ?? 12);
      const horiz = Math.abs(bw - bh) > 2 ? bw > bh : Math.abs(b.vx || 0) >= Math.abs(b.vy || 0);
      const beamCol = col === '#ffffff' ? '#5cf2ff' : col;
      glow(ctx, x, y, Math.max(bw, bh) * 0.85, `${beamCol}77`);
      // Blazing beam ribbon + crisp white core + edge crackle ticks
      if (horiz) {
        r(ctx, x - bw / 2, y - bh / 2, bw, bh, beamCol);
        r(ctx, x - bw / 2, y - Math.max(1, bh * 0.28), bw, Math.max(2, bh * 0.56), '#ffffff');
        const dir = b.vx >= 0 ? -1 : 1;
        const hx = dir < 0 ? x - bw / 2 - 6 : x + bw / 2 - 2;
        // Sculpted wolf-dragon blaster skull
        r(ctx, hx - 1, y - 7, 10, 14, '#0b0612');
        r(ctx, hx, y - 6, 8, 12, '#eef5ff');
        r(ctx, hx + (dir < 0 ? 1 : 4), y - 7, 3, 2, '#eef5ff'); // ear/horn ridge
        r(ctx, hx + (dir < 0 ? 1 : 4), y + 5, 3, 2, '#eef5ff'); // lower jaw fang
        r(ctx, hx + 2, y - 4, 4, 3, '#10081c'); // hollow eye socket
        r(ctx, hx + 3, y - 3, 2, 2, beamCol); // glowing core eye
        r(ctx, hx + 2, y + 1, 4, 3, '#10081c'); // jaw hollow
        r(ctx, hx + (dir < 0 ? 6 : 1), y - 1, 2, 2, '#ffffff');
      } else {
        r(ctx, x - bw / 2, y - bh / 2, bw, bh, beamCol);
        r(ctx, x - Math.max(1, bw * 0.28), y - bh / 2, Math.max(2, bw * 0.56), bh, '#ffffff');
        const dir = b.vy >= 0 ? -1 : 1;
        const hy = dir < 0 ? y - bh / 2 - 6 : y + bh / 2 - 2;
        r(ctx, x - 7, hy - 1, 14, 10, '#0b0612');
        r(ctx, x - 6, hy, 12, 8, '#eef5ff');
        r(ctx, x - 4, hy + 2, 3, 4, '#10081c');
        r(ctx, x + 1, hy + 2, 3, 4, '#10081c');
        r(ctx, x - 3, hy + 3, 2, 2, beamCol);
        r(ctx, x + 2, hy + 3, 2, 2, beamCol);
      }
      break;
    }

    case 'lightning': {
      const bw = Math.round(b.w ?? 10);
      const bh = Math.round(b.h ?? 18);
      glow(ctx, x, y, Math.max(bw, bh) * 0.9, 'rgba(255, 232, 84, 0.72)');
      ctx.strokeStyle = '#ffe44d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (bh >= bw) {
        const j = Math.round(Math.sin(t * 48 + y) * 3);
        ctx.moveTo(x - 1, y - bh / 2);
        ctx.lineTo(x + 3 + j * 0.5, y - bh / 6);
        ctx.lineTo(x - 3 - j * 0.5, y + bh / 6);
        ctx.lineTo(x + 1, y + bh / 2);
      } else {
        const j = Math.round(Math.sin(t * 48 + x) * 3);
        ctx.moveTo(x - bw / 2, y - 1);
        ctx.lineTo(x - bw / 6, y + 3 + j * 0.5);
        ctx.lineTo(x + bw / 6, y - 3 - j * 0.5);
        ctx.lineTo(x + bw / 2, y + 1);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      break;
    }

    case 'spear': {
      // Aerodynamic glowing cyan/colored spear with feathered trail
      ctx.translate(x, y);
      ctx.rotate(ang);
      glow(ctx, 2, 0, 9, `${col}55`);
      r(ctx, -11, -1, 14, 2, '#091424');
      r(ctx, -10, -1, 13, 2, col);
      // White shaft shine
      r(ctx, -8, -1, 9, 1, '#ffffff');
      // Sharp diamond spearhead
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(1, -4);
      ctx.lineTo(3, 0);
      ctx.lineTo(1, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(2, -1.5);
      ctx.lineTo(2, 1.5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'trident_sweep': {
      // Royal crimson-gold trident blade wave
      ctx.translate(x, y);
      ctx.rotate(ang);
      glow(ctx, 1, 0, 10, `${col}66`);
      r(ctx, -9, -1, 13, 2, '#16080c');
      r(ctx, -8, -1, 12, 2, col);
      // 3 sharp trident prongs
      r(ctx, 2, -4, 5, 2, col);
      r(ctx, 4, -1, 6, 2, col);
      r(ctx, 2, 2, 5, 2, col);
      r(ctx, 5, -1, 4, 1, '#fff2b8');
      break;
    }

    case 'knife':
    case 'blade': {
      ctx.translate(x, y);
      ctx.rotate(ang);
      glow(ctx, 2, 0, 7, `${col}44`);
      // Guard & hilt
      r(ctx, -6, -1, 4, 2, '#1c1224');
      r(ctx, -2, -3, 2, 6, '#e8e8f5');
      // Gleaming blade wedge
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-1, -3);
      ctx.lineTo(-1, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(0, -1.2);
      ctx.lineTo(0, 0.5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'sword_slash': {
      // Sweeping violet/white crescent wave
      ctx.translate(x, y);
      ctx.rotate(ang);
      glow(ctx, 0, 0, 9, `${col}55`);
      ctx.strokeStyle = b.color ?? '#d89bff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-3, 0, 6, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      break;
    }

    case 'fire':
    case 'fire_spiral':
    case 'lava': {
      // Layered organic flame glob with bright cream core & dancing tongue
      const flick = Math.sin(t * 22 + x * 0.3 + y * 0.2);
      const baseCol = b.kind === 'lava' ? '#ff5722' : col === '#ffffff' ? '#ff8e24' : col;
      glow(ctx, x, y, rad + 6, `${baseCol}66`);
      ctx.fillStyle = '#a82214';
      ctx.beginPath();
      ctx.arc(x, y, rad + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = baseCol;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      // Dancing top flame tip
      r(ctx, x - 2, y - rad - (flick > 0 ? 3 : 2), 4, 3, baseCol);
      ctx.fillStyle = '#fff5bd';
      ctx.beginPath();
      ctx.arc(x, y + 0.5, Math.max(1.5, rad * 0.48), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sun_orb': {
      // Radiant solar sphere with rotating corona spikes
      glow(ctx, x, y, rad + 9, 'rgba(255, 224, 96, 0.72)');
      ctx.translate(x, y);
      ctx.rotate(t * 4);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        r(ctx, -1, -rad - 3, 2, 3, '#ffaa2b');
      }
      ctx.fillStyle = '#ff981a';
      ctx.beginPath();
      ctx.arc(0, 0, rad + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, rad * 0.55), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'star_blazing': {
      // Rotating 4-point prismatic blazing star
      glow(ctx, x, y, rad + 7, `${col}66`);
      ctx.translate(x, y);
      ctx.rotate(t * 8 + x * 0.1);
      r(ctx, -rad - 2, -1, rad * 2 + 4, 2, col);
      r(ctx, -1, -rad - 2, 2, rad * 2 + 4, col);
      r(ctx, -rad + 1, -rad + 1, rad * 2 - 2, rad * 2 - 2, col);
      r(ctx, -2, -2, 4, 4, '#ffffff');
      break;
    }

    case 'disco_bomb': {
      // Glittering Mettaton disco ball bomb with sparkling fuse
      glow(ctx, x, y, rad + 7, `${col}55`);
      r(ctx, x - 5, y - 5, 10, 10, '#140b1d');
      r(ctx, x - 4, y - 4, 8, 8, col);
      const p = Math.floor(t * 10) % 2;
      r(ctx, x - 3, y - 3, 3, 3, p === 0 ? '#ffffff' : '#ffe44d');
      r(ctx, x + 1, y - 3, 2, 2, p === 1 ? '#5ee6ff' : '#ff66b2');
      r(ctx, x - 3, y + 1, 2, 2, p === 1 ? '#ffe44d' : '#ff66b2');
      r(ctx, x + 1, y + 1, 3, 3, '#ffffff');
      r(ctx, x - 1, y - 7, 2, 2, '#ffe44d');
      break;
    }

    case 'bomb': {
      // Classic round iron bomb with fizzing fuse spark
      r(ctx, x - rad - 1, y - rad - 1, rad * 2 + 2, rad * 2 + 2, '#0c0814');
      ctx.fillStyle = col === '#ffffff' ? '#2c3042' : col;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      r(ctx, x - 2, y - 2, 2, 2, 'rgba(255,255,255,0.65)');
      // Wick + spark
      r(ctx, x, y - rad - 2, 2, 2, '#8b6d52');
      r(ctx, x + 1, y - rad - 3, 2, 2, Math.sin(t * 32) > 0 ? '#ffe44d' : '#ff6a22');
      break;
    }

    case 'heal_pellet': {
      // Friendly glowing emerald healing cross orb
      glow(ctx, x, y, rad + 6, 'rgba(68, 224, 100, 0.55)');
      ctx.fillStyle = '#185c28';
      ctx.beginPath();
      ctx.arc(x, y, rad + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#44e064';
      ctx.beginPath();
      ctx.arc(x, y, rad + 0.5, 0, Math.PI * 2);
      ctx.fill();
      r(ctx, x - 1, y - 3, 2, 6, '#ffffff');
      r(ctx, x - 3, y - 1, 6, 2, '#ffffff');
      break;
    }

    case 'heart_wave': {
      // Glowing magenta heart bullet (Mettaton EX / Romance)
      const hcol = col === '#ffffff' ? '#ff66b2' : col;
      glow(ctx, x, y, rad + 5, `${hcol}55`);
      r(ctx, x - 3, y - 2, 2, 2, hcol);
      r(ctx, x + 1, y - 2, 2, 2, hcol);
      r(ctx, x - 3, y - 1, 6, 2, hcol);
      r(ctx, x - 2, y + 1, 4, 2, hcol);
      r(ctx, x - 1, y + 3, 2, 1, hcol);
      r(ctx, x - 2, y - 1, 1, 1, '#ffffff');
      break;
    }

    case 'note': {
      // Crisp floating musical note (Shyren / Napstablook / Mettaton)
      const ncol = col === '#ffffff' ? '#78f5ff' : col;
      glow(ctx, x, y, rad + 5, `${ncol}44`);
      r(ctx, x - 2, y + 1, 4, 3, ncol);
      r(ctx, x + 1, y - 4, 2, 6, ncol);
      r(ctx, x + 2, y - 4, 3, 2, ncol);
      r(ctx, x - 1, y + 1, 1, 1, '#ffffff');
      break;
    }

    case 'spider': {
      // Tiny animated scuttling Muffet spider!
      const scol = col === '#ffffff' ? '#d96bff' : col;
      const leg = Math.sin(t * 24 + x) > 0 ? 1 : 0;
      r(ctx, x - 3, y - 2, 6, 5, '#12081c');
      r(ctx, x - 2, y - 1, 4, 3, scol);
      // 4 animated side legs
      r(ctx, x - 5, y - 2 + leg, 2, 1, scol);
      r(ctx, x - 5, y + 1 - leg, 2, 1, scol);
      r(ctx, x + 3, y - 2 - leg, 2, 1, scol);
      r(ctx, x + 3, y + 1 + leg, 2, 1, scol);
      r(ctx, x - 1, y, 1, 1, '#ffffff');
      r(ctx, x + 1, y, 1, 1, '#ffffff');
      break;
    }

    case 'crystal':
    case 'ice': {
      // Faceted crystalline frost shard
      const ccol = col === '#ffffff' ? '#8ae6ff' : col;
      glow(ctx, x, y, rad + 5, `${ccol}55`);
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = ccol;
      ctx.beginPath();
      ctx.moveTo(rad + 2, 0);
      ctx.lineTo(0, -rad + 1);
      ctx.lineTo(-rad - 1, 0);
      ctx.lineTo(0, rad - 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1, -1, 3, 2);
      break;
    }

    case 'paw': {
      // Blue Natsuki / Dog wolf paw print energy stamp
      glow(ctx, x, y, rad + 5, `${col}44`);
      r(ctx, x - 3, y, 6, 4, col);
      r(ctx, x - 4, y - 3, 2, 2, col);
      r(ctx, x - 1, y - 4, 2, 2, col);
      r(ctx, x + 2, y - 3, 2, 2, col);
      r(ctx, x - 1, y + 1, 2, 1, '#ffffff');
      break;
    }

    case 'fly':
    case 'moth': {
      // Fluttering translucent-winged pixel insect (Whimsun / Froggit)
      const flap = Math.sin(t * 36 + y) > 0 ? -1 : 1;
      r(ctx, x - 5, y - 2 + flap, 4, 3, 'rgba(235, 245, 255, 0.72)');
      r(ctx, x + 1, y - 2 - flap, 4, 3, 'rgba(235, 245, 255, 0.72)');
      r(ctx, x - 2, y - 2, 4, 4, '#110818');
      r(ctx, x - 1, y - 1, 2, 2, col);
      break;
    }

    case 'frog': {
      // Cute tiny hopping mini-Froggit silhouette
      r(ctx, x - 4, y - 2, 8, 5, '#110818');
      r(ctx, x - 3, y - 1, 6, 3, col);
      r(ctx, x - 2, y - 3, 2, 2, col);
      r(ctx, x + 1, y - 3, 2, 2, col);
      r(ctx, x - 1, y - 2, 1, 1, '#110818');
      r(ctx, x + 1, y - 2, 1, 1, '#110818');
      break;
    }

    case 'carrot': {
      // Crisp pixel carrot with leafy tuft (Vegetoid)
      r(ctx, x - 1, y - 5, 3, 3, '#44e064');
      r(ctx, x - 3, y - 2, 6, 4, '#ff9024');
      r(ctx, x - 2, y + 2, 4, 3, '#ff9024');
      r(ctx, x - 1, y + 5, 2, 2, '#d96b14');
      r(ctx, x - 1, y - 1, 2, 2, '#ffd480');
      break;
    }

    case 'tear': {
      // Glistening teardrop (Napstablook)
      glow(ctx, x, y, rad + 3, 'rgba(180, 224, 255, 0.35)');
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y + 1, rad - 0.5, 0, Math.PI * 2);
      ctx.fill();
      r(ctx, x - 1, y - rad, 2, 3, col);
      r(ctx, x - 1, y, 1, 2, '#ffffff');
      break;
    }

    case 'bubble': {
      // Iridescent floating soap bubble (Woshua)
      ctx.strokeStyle = col === '#ffffff' ? '#a6f2ff' : col;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(x, y, rad + 1, 0, Math.PI * 2);
      ctx.stroke();
      r(ctx, x - 2, y - 2, 2, 2, '#ffffff');
      break;
    }

    case 'dumbbell': {
      // Metallic weight bar with twin iron plates (Aaron)
      r(ctx, x - 5, y - 1, 10, 2, '#c8d2e0');
      r(ctx, x - 6, y - 4, 3, 8, '#140c1e');
      r(ctx, x - 5, y - 3, 2, 6, col);
      r(ctx, x + 3, y - 4, 3, 8, '#140c1e');
      r(ctx, x + 4, y - 3, 2, 6, col);
      break;
    }

    case 'rock': {
      // Faceted stone boulder
      r(ctx, x - rad, y - rad, rad * 2, rad * 2, '#14101a');
      r(ctx, x - rad + 1, y - rad + 1, rad * 2 - 2, rad * 2 - 2, col === '#ffffff' ? '#9fa6b8' : col);
      r(ctx, x - rad + 1, y - rad + 1, rad, 2, 'rgba(255,255,255,0.45)');
      break;
    }

    case 'log': {
      // Bark-textured Snowdin log
      const lw = Math.round(b.w ?? 12);
      const lh = Math.round(b.h ?? 6);
      r(ctx, x - lw / 2 - 1, y - lh / 2 - 1, lw + 2, lh + 2, '#1a0f0a');
      r(ctx, x - lw / 2, y - lh / 2, lw, lh, '#7d4f32');
      r(ctx, x - lw / 2, y - lh / 2, lw, 2, '#a36b46');
      break;
    }

    case 'plane': {
      // Sleek Tsunderplane paper-jet dart
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-5, -4);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-5, 4);
      ctx.closePath();
      ctx.fill();
      r(ctx, -1, -1, 5, 1, '#5ee6ff');
      break;
    }

    case 'ring': {
      // Hollow pulsing energy ring
      glow(ctx, x, y, rad + 5, `${col}44`);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, rad + 1, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'blob': {
      // Wobbling jelly glob (Moldsmal / Moldbygg)
      const wobble = Math.sin(t * 14 + x) * 0.8;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, rad + 1 + wobble * 0.5, rad - wobble * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      r(ctx, x - 2, y - 2, 2, 2, '#ffffff');
      break;
    }

    case 'vine_lash': {
      // Barbed Omega Flowey emerald vine segment
      ctx.translate(x, y);
      ctx.rotate(ang);
      const vcol = col === '#ffffff' ? '#48d65f' : col;
      r(ctx, -8, -2, 16, 4, '#0c1f0e');
      r(ctx, -7, -1, 14, 2, vcol);
      r(ctx, -3, -4, 2, 2, '#d8ff7a');
      r(ctx, 2, 2, 2, 2, '#d8ff7a');
      break;
    }

    case 'amalgamate_wave': {
      // Ghostly glitching monochrome drip wave
      const j = Math.round(Math.sin(t * 32 + y) * 2);
      r(ctx, x - rad + j, y - rad, rad * 2, rad * 2, 'rgba(220,232,248,0.45)');
      r(ctx, x - rad + 1, y - rad + 1, rad * 2 - 2, rad * 2 - 2, '#ffffff');
      r(ctx, x - 1, y, 2, 3, '#1a2230');
      break;
    }

    case 'magic_orb':
    case 'orb': {
      // Swirling arcane orb with bright core & orbiting spark
      glow(ctx, x, y, rad + 6, `${col}66`);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.5, rad * 0.45), 0, Math.PI * 2);
      ctx.fill();
      const ox = Math.round(Math.cos(t * 10 + x) * (rad + 2));
      const oy = Math.round(Math.sin(t * 10 + x) * (rad + 2));
      r(ctx, x + ox, y + oy, 2, 2, '#ffffff');
      break;
    }

    case 'pellet': {
      // Classic friendliness pellet with crisp rim & menacing dot
      glow(ctx, x, y, rad + 4, `${col}44`);
      r(ctx, x - 3, y - 3, 6, 6, '#120810');
      r(ctx, x - 2, y - 2, 4, 4, col);
      r(ctx, x - 1, y - 3, 2, 6, col);
      r(ctx, x - 3, y - 1, 6, 2, col);
      r(ctx, x, y, 1, 1, '#fff8c8');
      break;
    }

    default: {
      // High-contrast crisp energy bullet for semantic tags:
      // white, blue, orange, normal, common, rare, bonus, good, urgent, curious, funny, decoy, pair, hazard
      const isSpecial =
        b.kind === 'rare' ||
        b.kind === 'bonus' ||
        b.kind === 'good' ||
        b.kind === 'urgent' ||
        b.kind === 'hazard';
      glow(ctx, x, y, rad + (isSpecial ? 6 : 3), `${col}${isSpecial ? '66' : '38'}`);
      ctx.fillStyle = '#0c0814';
      ctx.beginPath();
      ctx.arc(x, y, rad + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      // Crisp specular pip for unmistakable readability on dark arenas
      r(ctx, x - Math.max(1, Math.floor(rad * 0.4)), y - Math.max(1, Math.floor(rad * 0.4)), 2, 2, '#ffffff');
      break;
    }
  }

  ctx.restore();
  return true;
}
