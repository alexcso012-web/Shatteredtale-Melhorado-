/**
 * Shatteredtale — Living Dynamic Main Menu Scene Renderer (320x240 pixel canvas).
 *
 * Reuses Shatteredtale's existing refined overworld sprites via `window.__ST_VISUALS__`
 * when available, complemented with crisp pixel-art sprites for characters not in
 * `overworldSprites` (Napstablook, Muffet, Mettaton EX, Asriel, W.D. Gaster).
 *
 * Composition grows organically with genuine player progression (spares & friendships):
 * - Empty sanctuary archway initially (floating dust + sunbeam + cracked emblem).
 * - Flowey pops up in the sunlit flower patch after meeting him.
 * - Toriel takes her armchair reading (gently dozing once Zack & Blue arrive!).
 * - Napstablook floats near the left arch wearing glowing headphones.
 * - Zack & Blue hang out together on the right side.
 * - Undyne guards the right pillar with her shimmering blue spear.
 * - Muffet sips tea on a web-draped perch; Alphys checks her glowing tablet nearby.
 * - Mettaton EX shines beneath a soft magenta spotlight.
 * - Asgore & Asriel anchor the radiant golden True Pacifist finale archway.
 * - W.D. Gaster peeks silently from a subtle monochrome crack if his chess match was seen.
 */
import type { MenuViewState } from './types';

interface VisualsBridge {
  drawToriel?: (ctx: CanvasRenderingContext2D, x: number, y: number, dir?: string, walk?: number) => void;
  drawBlue?: (ctx: CanvasRenderingContext2D, x: number, y: number, dir?: string, walk?: number, t?: number) => void;
  drawZack?: (ctx: CanvasRenderingContext2D, x: number, y: number, dir?: string, walk?: number, t?: number) => void;
  drawUndyne?: (ctx: CanvasRenderingContext2D, x: number, y: number, dir?: string, walk?: number, t?: number) => void;
  drawAlphys?: (ctx: CanvasRenderingContext2D, x: number, y: number, dir?: string, walk?: number, t?: number) => void;
  drawAsgore?: (ctx: CanvasRenderingContext2D, x: number, y: number, dir?: string, walk?: number, t?: number) => void;
  drawFlowey?: (ctx: CanvasRenderingContext2D, x: number, y: number, t?: number) => void;
}

function getVisuals(): VisualsBridge | null {
  try {
    if (typeof window !== 'undefined') {
      const w = window as unknown as { __ST_VISUALS__?: VisualsBridge };
      return w.__ST_VISUALS__ ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawNapstablook(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const by = y + Math.round(Math.sin(t * 2.2) * 3);
  ctx.save();
  ctx.globalAlpha = 0.88;
  px(ctx, x - 6, by - 12, 12, 14, '#e6ebff');
  px(ctx, x - 5, by - 14, 10, 4, '#f5f7ff');
  // Wavy bottom tail
  px(ctx, x - 6, by + 2, 4, 2, '#d2dbff');
  px(ctx, x - 1, by + 1, 3, 3, '#d2dbff');
  px(ctx, x + 3, by + 2, 3, 2, '#d2dbff');
  // Shy eyes & headphones
  px(ctx, x - 3, by - 9, 2, 3, '#222638');
  px(ctx, x + 2, by - 9, 2, 3, '#222638');
  px(ctx, x - 7, by - 11, 2, 5, '#46d8ff');
  px(ctx, x + 5, by - 11, 2, 5, '#46d8ff');
  px(ctx, x - 5, by - 15, 10, 1, '#46d8ff');
  ctx.restore();
}

function drawMuffet(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  // Subtle web strand holding perch
  px(ctx, x, 24, 1, y - 34, 'rgba(220,190,255,0.32)');
  const bob = Math.round(Math.sin(t * 2.6) * 0.8);
  px(ctx, x - 6, y - 12 + bob, 12, 9, '#b88aff');
  px(ctx, x - 5, y - 14 + bob, 10, 3, '#d9bdff');
  // Five tiny spider eyes
  px(ctx, x - 3, y - 9 + bob, 1, 1, '#1b0d24');
  px(ctx, x + 2, y - 9 + bob, 1, 1, '#1b0d24');
  px(ctx, x - 1, y - 10 + bob, 1, 1, '#1b0d24');
  px(ctx, x + 1, y - 10 + bob, 1, 1, '#1b0d24');
  // Ribbon & dress
  px(ctx, x - 4, y - 15 + bob, 3, 2, '#ff4578');
  px(ctx, x + 1, y - 15 + bob, 3, 2, '#ff4578');
  px(ctx, x - 5, y - 3 + bob, 10, 8, '#6f1d45');
  px(ctx, x - 4, y - 1 + bob, 8, 2, '#ff77a8');
  // Teacup with tiny steam
  px(ctx, x - 9, y - 2 + bob, 4, 3, '#f7f2ff');
  if (Math.sin(t * 5) > 0) px(ctx, x - 8, y - 5 + bob, 1, 2, 'rgba(255,255,255,0.55)');
}

function drawMettaton(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  // Soft stage spotlight beam
  ctx.save();
  ctx.fillStyle = 'rgba(255,102,178,0.08)';
  ctx.beginPath();
  ctx.moveTo(x - 16, 0);
  ctx.lineTo(x + 16, 0);
  ctx.lineTo(x + 26, y + 12);
  ctx.lineTo(x - 26, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const sway = Math.round(Math.sin(t * 3.8) * 1.2);
  px(ctx, x - 5 + sway, y - 20, 10, 8, '#282436');
  px(ctx, x - 3 + sway, y - 17, 6, 4, '#ffd9ec');
  px(ctx, x - 6 + sway, y - 12, 12, 10, '#ff4da6');
  px(ctx, x - 3 + sway, y - 9, 6, 4, '#241528');
  px(ctx, x - 4, y - 2, 3, 12, '#1e1b29');
  px(ctx, x + 1, y - 2, 3, 12, '#1e1b29');
  // Sparkle
  if (Math.sin(t * 7 + 1) > 0.25) {
    px(ctx, x + 8, y - 18, 3, 1, '#ffe44d');
    px(ctx, x + 9, y - 19, 1, 3, '#ffe44d');
  }
}

function drawAsriel(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const glow = 0.22 + 0.08 * Math.sin(t * 2.5);
  ctx.save();
  ctx.fillStyle = `rgba(255,228,110,${glow})`;
  ctx.beginPath();
  ctx.arc(x, y - 6, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const bob = Math.round(Math.sin(t * 2.1) * 1);
  // Ears & head
  px(ctx, x - 7, y - 15 + bob, 3, 7, '#f2ede4');
  px(ctx, x + 4, y - 15 + bob, 3, 7, '#f2ede4');
  px(ctx, x - 5, y - 15 + bob, 10, 9, '#fffaf0');
  px(ctx, x - 3, y - 11 + bob, 2, 2, '#281d18');
  px(ctx, x + 1, y - 11 + bob, 2, 2, '#281d18');
  // Striped sweater
  px(ctx, x - 5, y - 6 + bob, 10, 9, '#3ab057');
  px(ctx, x - 5, y - 2 + bob, 10, 2, '#ffe44d');
  px(ctx, x - 4, y + 3 + bob, 3, 4, '#242029');
  px(ctx, x + 1, y + 3 + bob, 3, 4, '#242029');
}

function drawGasterPeek(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  // Subtle shadowy crack behind the right arch
  const flicker = 0.42 + 0.14 * Math.sin(t * 1.9);
  ctx.save();
  ctx.globalAlpha = flicker;
  px(ctx, x - 7, y - 22, 14, 28, '#0b0b0f');
  px(ctx, x - 7, y - 22, 14, 1, '#6f6f85');
  px(ctx, x - 5, y - 16, 10, 12, '#e6e6f0');
  px(ctx, x - 3, y - 13, 2, 3, '#050508');
  px(ctx, x + 1, y - 13, 2, 3, '#050508');
  px(ctx, x - 2, y - 10, 1, 4, '#050508');
  px(ctx, x + 2, y - 17, 1, 4, '#050508');
  px(ctx, x - 6, y - 4, 12, 10, '#181822');
  ctx.restore();
}

function drawFallbackChar(ctx: CanvasRenderingContext2D, x: number, y: number, body: string, head: string, t: number, seed = 0): void {
  const bob = Math.round(Math.sin(t * 2.5 + seed) * 0.8);
  px(ctx, x - 5, y - 14 + bob, 10, 8, head);
  px(ctx, x - 5, y - 6 + bob, 10, 10, body);
  px(ctx, x - 4, y + 4, 3, 4, '#1b1624');
  px(ctx, x + 1, y + 4, 3, 4, '#1b1624');
}

function drawTorielChair(ctx: CanvasRenderingContext2D, x: number, y: number, asleep: boolean, t: number): void {
  // Cozy armchair
  px(ctx, x - 11, y - 6, 22, 16, '#5c2c4f');
  px(ctx, x - 9, y - 10, 18, 8, '#733863');
  px(ctx, x - 13, y, 4, 10, '#441e3a');
  px(ctx, x + 9, y, 4, 10, '#441e3a');
  const v = getVisuals();
  if (v?.drawToriel) {
    v.drawToriel(ctx, x, y - 4, 'down', 0);
  } else {
    drawFallbackChar(ctx, x, y - 4, '#4d3a78', '#f5f2f7', t, 0.5);
  }
  // Open book or gentle Zzz when Zack & Blue arrive!
  if (!asleep) {
    px(ctx, x - 5, y + 1, 10, 5, '#e8d8b5');
    px(ctx, x, y + 1, 1, 5, '#7a5934');
  } else if (Math.sin(t * 2.2) > -0.1) {
    ctx.fillStyle = '#ffe9ff';
    ctx.font = 'bold 6px monospace';
    ctx.fillText('z', x + 9, y - 14 - Math.round((t * 6) % 6));
  }
}

export function renderDynamicMenuScene(
  ctx: CanvasRenderingContext2D,
  state: MenuViewState,
  t: number,
): void {
  const W = 320;
  const H = 240;
  const u = state.unlocks;
  const genocideGlow = state.lastCompletedRoute === 'genocide' && state.unlockCount <= 1;
  const warmDawn = state.truePacifistCleared || state.unlockCount >= 8;
  const v = getVisuals();

  // 1. Sky / deep sanctuary backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (genocideGlow) {
    sky.addColorStop(0, '#14040a');
    sky.addColorStop(0.55, '#220912');
    sky.addColorStop(1, '#090306');
  } else if (warmDawn) {
    sky.addColorStop(0, '#1e1038');
    sky.addColorStop(0.45, '#3b1e58');
    sky.addColorStop(0.76, '#5c3154');
    sky.addColorStop(1, '#120b1a');
  } else {
    sky.addColorStop(0, '#0a0714');
    sky.addColorStop(0.55, '#19102b');
    sky.addColorStop(1, '#08060d');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // 2. Soft diagonal sunbeam shaft through the Ruins arch (grows warmer with cast)
  ctx.save();
  ctx.fillStyle = genocideGlow
    ? 'rgba(255,48,72,0.06)'
    : warmDawn
      ? 'rgba(255,222,120,0.12)'
      : state.unlockCount >= 1
        ? 'rgba(255,232,140,0.08)'
        : 'rgba(180,150,255,0.04)';
  ctx.beginPath();
  ctx.moveTo(118, 0);
  ctx.lineTo(202, 0);
  ctx.lineTo(240, 212);
  ctx.lineTo(80, 212);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Stone Delta-Rune style archway silhouette framing the living scene
  ctx.strokeStyle = genocideGlow ? '#591623' : '#3a2252';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 16, 276, 198);
  // Left & right carved pillars
  px(ctx, 20, 14, 24, 202, '#1d122c');
  px(ctx, 276, 14, 24, 202, '#1d122c');
  px(ctx, 42, 16, 2, 200, genocideGlow ? '#6e2031' : '#533075');
  px(ctx, 276, 16, 2, 200, genocideGlow ? '#6e2031' : '#533075');

  // Subtle floor ground terrace where the cast gathers
  px(ctx, 0, 186, W, 54, genocideGlow ? '#16070c' : '#1b1126');
  px(ctx, 0, 184, W, 3, genocideGlow ? '#5d1926' : warmDawn ? '#d8a6ff' : '#4a2b69');
  // Sunlit flower patch in the center (Shatteredtale Ruins motif)
  px(ctx, 114, 189, 92, 20, genocideGlow ? '#2b1218' : '#263820');
  for (let i = 0; i < (state.unlockCount >= 1 ? 10 : 4); i++) {
    const fx = 122 + i * 8 + ((i % 2) * 2);
    const fy = 192 + (i % 3) * 4;
    px(ctx, fx, fy, 4, 3, genocideGlow ? '#6e2230' : '#ffe44d');
    px(ctx, fx + 1, fy + 1, 2, 1, genocideGlow ? '#2b0910' : '#ff9a22');
  }

  // Optional W.D. Gaster shadowy doorway crack peeking at far right edge
  if (u.gaster) {
    drawGasterPeek(ctx, 288, 174, t);
  }

  // 4. Cast composition — evolves naturally as characters are spared / befriended!
  // Center-back anchor: Asgore & Asriel (True Pacifist finale!)
  if (u.asgore) {
    if (v?.drawAsgore) v.drawAsgore(ctx, 184, 164, 'down', 0, t);
    else drawFallbackChar(ctx, 184, 164, '#6e249c', '#fff6dc', t, 1.1);
  }
  if (u.asriel) {
    drawAsriel(ctx, 160, 152, t);
  }

  // Flowey sits right in the sunlit patch initially, then peeks playfully near the flower bed!
  if (u.flowey) {
    const fx = u.toriel ? 124 : 160;
    const fy = u.toriel ? 193 : 185;
    if (v?.drawFlowey) v.drawFlowey(ctx, fx, fy, t);
    else {
      px(ctx, fx - 1, fy - 4, 2, 8, '#3bb848');
      px(ctx, fx - 5, fy - 11, 10, 8, '#ffe44d');
      px(ctx, fx - 3, fy - 9, 6, 4, '#fff8ea');
    }
  }

  // Left cozy side: Toriel in her armchair + Napstablook floating near left arch
  if (u.toriel) {
    drawTorielChair(ctx, 76, 176, u.zack && u.blue, t);
  }
  if (u.napstablook) {
    drawNapstablook(ctx, 52, 128, t);
  }

  // Right lively corner: Zack & Blue hanging out together!
  if (u.zack) {
    if (v?.drawZack) v.drawZack(ctx, 214, 175, 'down', 0, t);
    else drawFallbackChar(ctx, 214, 175, '#d63e4a', '#e8e8f2', t, 2.0);
  }
  if (u.blue) {
    if (v?.drawBlue) v.drawBlue(ctx, 236, 176, 'down', 0, t);
    else drawFallbackChar(ctx, 236, 176, '#38b6ff', '#e8e8f2', t, 2.6);
  }

  // Upper-right & mid-right friends: Undyne, Alphys, Muffet, Mettaton EX
  if (u.undyne) {
    if (v?.drawUndyne) v.drawUndyne(ctx, 258, 170, 'down', 0, t);
    else drawFallbackChar(ctx, 258, 170, '#2a5bd7', '#35d1e8', t, 3.1);
  }
  if (u.alphys) {
    if (v?.drawAlphys) v.drawAlphys(ctx, 198, 181, 'down', 0, t);
    else drawFallbackChar(ctx, 198, 181, '#f5f2f7', '#ffe04d', t, 3.7);
  }
  if (u.muffet) {
    drawMuffet(ctx, 266, 98, t);
  }
  if (u.mettaton) {
    drawMettaton(ctx, 108, 166, t);
  }

  // 5. Drifting golden petals / dust motes for living depth
  const moteCount = warmDawn ? 22 : genocideGlow ? 16 : 12;
  for (let i = 0; i < moteCount; i++) {
    const mx = ((i * 53 + t * (warmDawn ? 12 : 6)) % W + W) % W;
    const my = ((i * 31 + Math.sin(t * 1.4 + i) * 14 + t * (genocideGlow ? -6 : 8)) % (H - 36) + (H - 36)) % (H - 36);
    const color = genocideGlow
      ? i % 2 === 0
        ? 'rgba(255,60,80,0.38)'
        : 'rgba(200,200,210,0.22)'
      : warmDawn
        ? i % 2 === 0
          ? 'rgba(255,228,110,0.52)'
          : 'rgba(224,180,255,0.42)'
        : 'rgba(255,255,255,0.22)';
    px(ctx, mx, my, warmDawn && i % 3 === 0 ? 3 : 2, 2, color);
  }

  // Subtle vignette along top & bottom edges for crisp title text readability
  const vigTop = ctx.createLinearGradient(0, 0, 0, 62);
  vigTop.addColorStop(0, 'rgba(6,4,10,0.72)');
  vigTop.addColorStop(1, 'rgba(6,4,10,0)');
  ctx.fillStyle = vigTop;
  ctx.fillRect(0, 0, W, 62);

  const vigBot = ctx.createLinearGradient(0, 198, 0, H);
  vigBot.addColorStop(0, 'rgba(6,4,10,0)');
  vigBot.addColorStop(1, 'rgba(6,4,10,0.68)');
  ctx.fillStyle = vigBot;
  ctx.fillRect(0, 198, W, H - 198);
}
