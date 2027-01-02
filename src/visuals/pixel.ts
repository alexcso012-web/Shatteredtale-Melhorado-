/**
 * Crisp integer-snapped Canvas 2D pixel-art primitives for Shatteredtale V4.2.
 * Eliminates the generic plastic-bevel fillRect artifact from the original `i()` helper
 * and provides proper Undertale-inspired pixel-art drawing utilities.
 */

export type Ctx = CanvasRenderingContext2D;
export type PaletteMap = Readonly<Record<string, string>>;

/** Round coordinate to integer pixel grid */
export function snap(v: number): number {
  return Math.round(v);
}

/** Draw a single crisp pixel or rectangle with NO fake bevel */
export function rect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Draw a single 1x1 (or scale x scale) pixel */
export function px(
  ctx: Ctx,
  x: number,
  y: number,
  color: string,
  s = 1,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), s, s);
}

/** Draw an intentional framed/outlined rectangle (dark outline around interior fill) */
export function outlineRect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#12091c',
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (rw <= 0 || rh <= 0) return;
  ctx.fillStyle = outline;
  ctx.fillRect(rx, ry, rw, rh);
  if (rw > 2 && rh > 2) {
    ctx.fillStyle = fill;
    ctx.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
  }
}

/** Draw a crisp hollow pixel border */
export function strokeRectPx(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  thickness = 1,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  const t = Math.max(1, Math.round(thickness));
  ctx.fillStyle = color;
  ctx.fillRect(rx, ry, rw, t);
  ctx.fillRect(rx, ry + rh - t, rw, t);
  ctx.fillRect(rx, ry, t, rh);
  ctx.fillRect(rx + rw - t, ry, t, rh);
}

/** Draw a rectangle with a crisp top highlight & bottom shade (strictly opt-in for masonry/furniture) */
export function bevelRect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  top?: string,
  bottom?: string,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  ctx.fillStyle = base;
  ctx.fillRect(rx, ry, rw, rh);
  if (top && rh >= 2) {
    ctx.fillStyle = top;
    ctx.fillRect(rx, ry, rw, 1);
  }
  if (bottom && rh >= 2) {
    ctx.fillStyle = bottom;
    ctx.fillRect(rx, ry + rh - 1, rw, 1);
  }
}

/** Checkerboard 50% dither fill for textured shadow transitions */
export function ditherRect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  density: 1 | 2 = 1,
  phase = 0,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  ctx.fillStyle = color;
  for (let py = 0; py < rh; py++) {
    for (let px_ = 0; px_ < rw; px_++) {
      if (density === 1) {
        if (((px_ + py + phase) & 1) === 0) ctx.fillRect(rx + px_, ry + py, 1, 1);
      } else {
        if ((px_ + phase) % 2 === 0 && (py + phase) % 2 === 0) {
          ctx.fillRect(rx + px_, ry + py, 1, 1);
        }
      }
    }
  }
}

/** Bresenham crisp pixel line */
export function linePx(
  ctx: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  thickness = 1,
): void {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  ctx.fillStyle = color;
  const t = Math.max(1, Math.round(thickness));
  while (true) {
    ctx.fillRect(ix0, iy0, t, t);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

/** Crisp pixel-snapped filled ellipse */
export function ellipsePx(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const irx = Math.max(0.5, rx);
  const iry = Math.max(0.5, ry);
  ctx.fillStyle = color;
  const xStart = Math.floor(-irx);
  const xEnd = Math.ceil(irx);
  const yStart = Math.floor(-iry);
  const yEnd = Math.ceil(iry);
  for (let dy = yStart; dy <= yEnd; dy++) {
    for (let dx = xStart; dx <= xEnd; dx++) {
      const nx = dx / irx;
      const ny = dy / iry;
      if (nx * nx + ny * ny <= 1.0) {
        ctx.fillRect(icx + dx, icy + dy, 1, 1);
      }
    }
  }
}

/** Draw an outlined ellipse (silhouette + interior) */
export function outlinedEllipse(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  outline = '#12091c',
): void {
  ellipsePx(ctx, cx, cy, rx + 1, ry + 1, outline);
  ellipsePx(ctx, cx, cy, rx, ry, fill);
}

/** Draw a smooth native ellipse with optional alpha */
export function softEllipse(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  rot = 0,
): void {
  ctx.fillStyle = color;
  if (typeof ctx.ellipse === 'function') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.scale(1, ry / Math.max(0.001, rx));
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.1, rx), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Ground contact shadow */
export function shadow(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry = 2.5,
  alpha = 0.34,
): void {
  softEllipse(ctx, Math.round(cx), Math.round(cy), rx, ry, `rgba(9, 4, 16, ${alpha})`);
}

/** Draw a crisp radial halo without blurring sprite pixels */
export function softHalo(
  ctx: Ctx,
  cx: number,
  cy: number,
  radius: number,
  innerColor: string,
  outerColor = 'rgba(0,0,0,0)',
): void {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw an asymmetric pixel sprite grid with optional 1px auto-outline */
export function drawGrid(
  ctx: Ctx,
  rows: readonly string[],
  palette: PaletteMap,
  x: number,
  y: number,
  scale = 1,
  outlineColor?: string,
  flipX = false,
): void {
  const h = rows.length;
  if (h === 0) return;
  const w = rows[0].length;
  const ox = Math.round(x);
  const oy = Math.round(y);
  const s = Math.max(1, Math.round(scale));

  const getCh = (col: number, row: number): string => {
    if (row < 0 || row >= h || col < 0 || col >= w) return '.';
    const srcCol = flipX ? w - 1 - col : col;
    return rows[row][srcCol] ?? '.';
  };

  const isSolid = (col: number, row: number): boolean => {
    const ch = getCh(col, row);
    return ch !== '.' && ch !== ' ' && Boolean(palette[ch]);
  };

  if (outlineColor) {
    ctx.fillStyle = outlineColor;
    for (let r = -1; r <= h; r++) {
      for (let c = -1; c <= w; c++) {
        if (isSolid(c, r)) continue;
        if (
          isSolid(c - 1, r) ||
          isSolid(c + 1, r) ||
          isSolid(c, r - 1) ||
          isSolid(c, r + 1)
        ) {
          ctx.fillRect(ox + c * s, oy + r * s, s, s);
        }
      }
    }
  }

  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const ch = getCh(c, r);
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + c * s, oy + r * s, s, s);
    }
  }
}

/** Draw a mirrored half-row sprite grid cleanly (useful when symmetry is intentional) */
export function mirrorRows(halfRows: readonly string[]): string[] {
  return halfRows.map((row) => row + [...row].reverse().join(''));
}

/** Parse a compact hex string to RGB */
export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/** Shift a hex color brighter (+amt) or darker (-amt), optionally hue-tinting slightly for Undertale-style ramps */
export function shiftHex(hex: string, amount: number, coolShadow = true): string {
  const [r, g, b] = hexToRgb(hex);
  const nr = Math.max(
    0,
    Math.min(255, Math.round(r + amount + (coolShadow && amount < 0 ? amount * 0.1 : 0))),
  );
  const ng = Math.max(0, Math.min(255, Math.round(g + amount * 0.96)));
  const nb = Math.max(
    0,
    Math.min(255, Math.round(b + amount + (coolShadow && amount < 0 ? -amount * 0.14 : 0))),
  );
  return (
    '#' +
    nr.toString(16).padStart(2, '0') +
    ng.toString(16).padStart(2, '0') +
    nb.toString(16).padStart(2, '0')
  );
}

/** Build a 3-tone ramp [dark, mid, light] from a base hex */
export function makeRamp(base: string, step = 28): readonly [string, string, string] {
  return [shiftHex(base, -step, true), base, shiftHex(base, step, false)];
}

/** Pure deterministic hash in [0, 1) for stable tile cracks, tufts, pebbles, bricks */
export function tileHash(tx: number, ty: number, seed = 0): number {
  let n = (tx * 374761393 + ty * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}

/** Validate a sprite grid for uniform width and valid palette keys (used by unit tests) */
export function validateSpriteGrid(
  rows: readonly string[],
  palette: PaletteMap,
): { ok: boolean; width: number; height: number; errors: string[] } {
  const errors: string[] = [];
  if (rows.length === 0) {
    return { ok: false, width: 0, height: 0, errors: ['empty grid'] };
  }
  const width = rows[0].length;
  if (width === 0) {
    return { ok: false, width: 0, height: rows.length, errors: ['zero-width row'] };
  }
  let filled = 0;
  for (let r = 0; r < rows.length; r++) {
    if (rows[r].length !== width) {
      errors.push(`row ${r} width ${rows[r].length} !== ${width}`);
    }
    for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch === '.' || ch === ' ') continue;
      if (!palette[ch]) {
        errors.push(`row ${r} col ${c} unknown key "${ch}"`);
      } else {
        filled++;
      }
    }
  }
  if (filled === 0) {
    errors.push('grid contains no solid pixels');
  }
  return { ok: errors.length === 0, width, height: rows.length, errors };
}

/** Draw a crisp tiny pixel heart */
export function drawHeartPx(
  ctx: Ctx,
  cx: number,
  cy: number,
  color: string,
  outline = '#180710',
  scale = 1,
): void {
  const shape = [
    '.XX.XX.',
    'XXhXXXX',
    'XXXXXXX',
    'XXXXXXX',
    '.XXXXX.',
    '..XXX..',
    '...X...',
  ];
  const pal: PaletteMap = {
    X: color,
    h: shiftHex(color, 72, false),
  };
  drawGrid(ctx, shape, pal, cx - Math.round((7 * scale) / 2), cy - Math.round((7 * scale) / 2), scale, outline);
}

/** Draw a pixel sparkle/diamond cross */
export function drawSparkle(
  ctx: Ctx,
  cx: number,
  cy: number,
  color: string,
  size = 2,
): void {
  const rx = Math.round(cx);
  const ry = Math.round(cy);
  ctx.fillStyle = color;
  ctx.fillRect(rx, ry, 1, 1);
  if (size >= 1) {
    ctx.fillRect(rx - 1, ry, 1, 1);
    ctx.fillRect(rx + 1, ry, 1, 1);
    ctx.fillRect(rx, ry - 1, 1, 1);
    ctx.fillRect(rx, ry + 1, 1, 1);
  }
  if (size >= 2) {
    ctx.fillRect(rx - 2, ry, 1, 1);
    ctx.fillRect(rx + 2, ry, 1, 1);
    ctx.fillRect(rx, ry - 2, 1, 1);
    ctx.fillRect(rx, ry + 2, 1, 1);
  }
}

/** Draw crisp pixel-outlined text (great for damage numbers, badges, popups) */
export function textOutlined(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  fill: string,
  outline = '#0b0612',
  font = 'bold 10px "Silkscreen", monospace',
  align: CanvasTextAlign = 'center',
): void {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.fillStyle = outline;
  ctx.fillText(text, rx - 1, ry);
  ctx.fillText(text, rx + 1, ry);
  ctx.fillText(text, rx, ry - 1);
  ctx.fillText(text, rx, ry + 1);
  ctx.fillText(text, rx + 1, ry + 1);
  ctx.fillStyle = fill;
  ctx.fillText(text, rx, ry);
  ctx.restore();
}

/**
 * Compact pixel-grid sprite buffer with automatic 4-neighbor composite outlining
 * and horizontal span-merged fillRect blitting.
 * Works cleanly on both real CanvasRenderingContext2D and lightweight Node mock contexts.
 */
export class PixelBuf {
  readonly w: number;
  readonly h: number;
  private readonly data: Array<string | null>;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Array(w * h).fill(null);
  }

  set(x: number, y: number, color: string): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.data[iy * this.w + ix] = color;
  }

  get(x: number, y: number): string | null {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return null;
    return this.data[iy * this.w + ix];
  }

  rect(x: number, y: number, w: number, h: number, color: string): void {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = x0 + Math.round(w);
    const y1 = y0 + Math.round(h);
    for (let py = y0; py < y1; py++) {
      if (py < 0 || py >= this.h) continue;
      for (let px_ = x0; px_ < x1; px_++) {
        if (px_ < 0 || px_ >= this.w) continue;
        this.data[py * this.w + px_] = color;
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: string): void {
    const icx = Math.round(cx);
    const icy = Math.round(cy);
    const irx = Math.max(0.5, rx);
    const iry = Math.max(0.5, ry);
    const xs = Math.floor(-irx);
    const xe = Math.ceil(irx);
    const ys = Math.floor(-iry);
    const ye = Math.ceil(iry);
    for (let dy = ys; dy <= ye; dy++) {
      const py = icy + dy;
      if (py < 0 || py >= this.h) continue;
      for (let dx = xs; dx <= xe; dx++) {
        const px_ = icx + dx;
        if (px_ < 0 || px_ >= this.w) continue;
        const nx = dx / irx;
        const ny = dy / iry;
        if (nx * nx + ny * ny <= 1.0) {
          this.data[py * this.w + px_] = color;
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string, thick = 1): void {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    const t = Math.max(1, Math.round(thick));
    while (true) {
      if (t === 1) this.set(ix0, iy0, color);
      else this.rect(ix0, iy0, t, t, color);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  poly(pts: ReadonlyArray<readonly [number, number]>, color: string): void {
    if (pts.length < 3) return;
    let minY = this.h;
    let maxY = 0;
    for (const [, py] of pts) {
      const ry = Math.round(py);
      if (ry < minY) minY = ry;
      if (ry > maxY) maxY = ry;
    }
    minY = Math.max(0, minY);
    maxY = Math.min(this.h - 1, maxY);
    for (let y = minY; y <= maxY; y++) {
      const sy = y + 0.5;
      const xs: number[] = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x1 = pts[i][0];
        const y1 = pts[i][1];
        const x2 = pts[j][0];
        const y2 = pts[j][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(x1 + ((sy - y1) * (x2 - x1)) / (y2 - y1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const start = Math.max(0, Math.round(xs[k]));
        const end = Math.min(this.w - 1, Math.round(xs[k + 1]));
        for (let x = start; x <= end; x++) {
          this.data[y * this.w + x] = color;
        }
      }
    }
  }

  grid(rows: readonly string[], palette: PaletteMap, ox = 0, oy = 0, flipX = false): void {
    const h = rows.length;
    if (h === 0) return;
    const w = rows[0].length;
    for (let r = 0; r < h; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = flipX ? row[w - 1 - c] : row[c];
        const col = palette[ch];
        if (col) this.set(ox + c, oy + r, col);
      }
    }
  }

  /** Apply a clean 1px composite 4-neighbor outline around all filled pixels */
  outline(color: string, includeCorners = false): void {
    const toMark: number[] = [];
    const w = this.w;
    const h = this.h;
    const d = this.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (d[idx] !== null) continue;
        const n =
          (x > 0 && d[idx - 1] !== null) ||
          (x + 1 < w && d[idx + 1] !== null) ||
          (y > 0 && d[idx - w] !== null) ||
          (y + 1 < h && d[idx + w] !== null);
        const diag =
          includeCorners &&
          ((x > 0 && y > 0 && d[idx - w - 1] !== null) ||
            (x + 1 < w && y > 0 && d[idx - w + 1] !== null) ||
            (x > 0 && y + 1 < h && d[idx + w - 1] !== null) ||
            (x + 1 < w && y + 1 < h && d[idx + w + 1] !== null));
        if (n || diag) toMark.push(idx);
      }
    }
    for (const idx of toMark) d[idx] = color;
  }

  /** Emit span-merged crisp pixel rectangles directly to ctx */
  blit(ctx: Ctx, x: number, y: number, scale = 1, flipX = false): void {
    const ox = Math.round(x);
    const oy = Math.round(y);
    const s = Math.max(1, Math.round(scale));
    const w = this.w;
    const h = this.h;
    const d = this.data;
    for (let py = 0; py < h; py++) {
      let c = 0;
      while (c < w) {
        const srcC = flipX ? w - 1 - c : c;
        const col = d[py * w + srcC];
        if (!col) {
          c++;
          continue;
        }
        let span = 1;
        while (c + span < w) {
          const nextSrc = flipX ? w - 1 - (c + span) : c + span;
          if (d[py * w + nextSrc] !== col) break;
          span++;
        }
        ctx.fillStyle = col;
        ctx.fillRect(ox + c * s, oy + py * s, span * s, s);
        c += span;
      }
    }
  }
}
