/**
 * Biomechanical CRT-horror & Finale visual renderer for Omega Flowey (320x240 canvas).
 *
 * Visual language inspired by Undertale's Photoshop Flowey contrast:
 * - Nightmare Act: industrial olive/crimson organic pipes, curved CRT television head,
 *   articulated jaw mandibles, scanlines, static tears, 6 pulsing soul nodes on vines.
 * - Soul Interludes: full arena tint & custom props (notebook lines, frying-pan shield,
 *   ballet floor, yellow barrel reticle).
 * - Fake Game Over: tearing VHS black void with SAVE FILE 03 mockery.
 * - Finale Act: radiant sunrise stained-glass sky, orbiting freed souls, rainbow petals!
 */
import { HUMAN_SOULS, type OmegaBullet, type OmegaFloweyState, type SoulDef } from './types';

const W = 320;
const H = 240;

function getSoulDef(id: string | null): SoulDef {
  return HUMAN_SOULS.find((s) => s.id === id) ?? HUMAN_SOULS[0];
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, size = 1, flip = false): void {
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.save();
  ctx.translate(px, py);
  if (flip) ctx.scale(1, -1);
  ctx.scale(size, size);
  ctx.fillStyle = color;
  ctx.fillRect(-3, -3, 2, 2);
  ctx.fillRect(1, -3, 2, 2);
  ctx.fillRect(-4, -2, 8, 2);
  ctx.fillRect(-3, 0, 6, 2);
  ctx.fillRect(-2, 2, 4, 1);
  ctx.fillRect(-1, 3, 2, 1);
  ctx.restore();
}

function drawBackdrop(ctx: CanvasRenderingContext2D, s: OmegaFloweyState, t: number): void {
  if (s.finaleActive || s.phase === 'finale_transition' || s.phase === 'soul_rebellion' || s.phase === 'final_blow_menu') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#1e0b3a');
    grad.addColorStop(0.45, '#461a5c');
    grad.addColorStop(0.82, '#210e2d');
    grad.addColorStop(1, '#09040e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Radiant sunrise rays radiating from center behind Flowey
    ctx.save();
    ctx.translate(W / 2, 48);
    const rayCount = 12;
    for (let i = 0; i < rayCount; i++) {
      const a0 = (i / rayCount) * Math.PI * 2 + t * 0.45;
      const hue = (t * 75 + i * 30) % 360;
      ctx.fillStyle = `hsla(${hue}, 95%, 68%, 0.14)`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a0 - 0.12) * 260, Math.sin(a0 - 0.12) * 260);
      ctx.lineTo(Math.cos(a0 + 0.12) * 260, Math.sin(a0 + 0.12) * 260);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Drifting rainbow petals
    for (let i = 0; i < 22; i++) {
      const px = (i * 53 + t * (16 + (i % 4) * 7)) % W;
      const py = (i * 31 + Math.sin(t * 2 + i) * 6 + t * 18) % H;
      ctx.fillStyle = `hsla(${(t * 90 + i * 24) % 360}, 90%, 72%, 0.55)`;
      ctx.fillRect(Math.round(px), Math.round(py), i % 3 === 0 ? 3 : 2, 2);
    }
    return;
  }

  // Nightmare / Soul minigame industrial horror backdrop
  const soulTint = s.activeSoul && (s.phase === 'soul_minigame' || s.phase === 'soul_intro' || s.phase === 'soul_break');
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  if (soulTint) {
    const sd = getSoulDef(s.activeSoul);
    bgGrad.addColorStop(0, '#07060d');
    bgGrad.addColorStop(0.5, sd.color + '26');
    bgGrad.addColorStop(1, '#040308');
  } else {
    const pulse = 0.08 + 0.05 * Math.sin(t * 5.2);
    bgGrad.addColorStop(0, '#090b08');
    bgGrad.addColorStop(0.55, `rgba(92, 16, 28, ${pulse + 0.22})`);
    bgGrad.addColorStop(1, '#040305');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle horizontal VHS scanline strips & static flicker
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < H; y += 4) {
    ctx.fillRect(0, y, W, 1);
  }
  const noiseBars = s.crtGlitch > 0.2 ? 12 : 2;
  for (let i = 0; i < noiseBars; i++) {
    const ny = Math.floor(Math.abs(Math.sin(t * 23 + i * 7.3)) * H);
    const nh = s.crtGlitch > 0.2 ? 2 + (i % 4) : 1;
    ctx.fillStyle = s.crtGlitch > 0.2 && i % 2 === 0 ? 'rgba(255,42,60,0.22)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, ny, W, nh);
  }
}

function drawOmegaScreenFace(ctx: CanvasRenderingContext2D, sx: number, sy: number, sw: number, sh: number, s: OmegaFloweyState, t: number): void {
  // Inner dark CRT glass
  ctx.fillStyle = s.face === 'panic' || s.face === 'broken' ? '#160508' : s.face === 'save_mock' ? '#240008' : '#080b0a';
  ctx.fillRect(sx, sy, sw, sh);

  // Screen tint pulse
  const cx = sx + sw / 2;
  const cy = sy + sh / 2;

  if (s.face === 'glitch' || s.crtGlitch > 0.45) {
    // Glitch bars + flashing inverted eyes
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,42,60,0.6)' : 'rgba(77,232,255,0.45)';
      ctx.fillRect(sx + Math.round(Math.sin(t * 80 + i) * 6), sy + i * 5, sw, 3);
    }
  }

  if (s.face === 'broken' || s.phase === 'defeat_anim') {
    // Cracked CRT screen with dim flickering X-eyes
    ctx.strokeStyle = '#ff6a7a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 6);
    ctx.lineTo(cx - 4, cy + 2);
    ctx.moveTo(cx - 4, cy - 6);
    ctx.lineTo(cx - 12, cy + 2);
    ctx.moveTo(cx + 4, cy - 6);
    ctx.lineTo(cx + 12, cy + 2);
    ctx.moveTo(cx + 12, cy - 6);
    ctx.lineTo(cx + 4, cy + 2);
    ctx.stroke();
    // Cracks radiating across glass
    ctx.strokeStyle = '#e0e8ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx + 6, sy + 2);
    ctx.lineTo(cx, cy);
    ctx.lineTo(sx + sw - 5, sy + sh - 4);
    ctx.moveTo(cx, cy);
    ctx.lineTo(sx + 10, sy + sh - 2);
    ctx.moveTo(cx, cy);
    ctx.lineTo(sx + sw - 8, sy + 5);
    ctx.stroke();
    return;
  }

  // Expressive eyes
  const eyeY = sy + 9;
  const flicker = Math.sin(t * 28) > 0;
  if (s.face === 'hurt' || s.hurtTimer > 0.08) {
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(cx - 15, eyeY - 1, 9, 3);
    ctx.fillRect(cx + 6, eyeY - 1, 9, 3);
    ctx.fillRect(cx - 12, eyeY + 5, 24, 4);
  } else if (s.face === 'panic' || s.face === 'souls_rebel') {
    // Wide horrified eyes + trembling pupils
    const jx = Math.round(Math.sin(t * 55) * 1.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 16, eyeY - 3, 10, 10);
    ctx.fillRect(cx + 6, eyeY - 3, 10, 10);
    ctx.fillStyle = '#080408';
    ctx.fillRect(cx - 12 + jx, eyeY + 1, 3, 3);
    ctx.fillRect(cx + 10 - jx, eyeY + 1, 3, 3);
    // Open screaming mouth
    ctx.fillStyle = '#ff2a3c';
    ctx.fillRect(cx - 10, sy + 18, 20, 7);
    ctx.fillStyle = '#080408';
    ctx.fillRect(cx - 8, sy + 19, 16, 5);
  } else if (s.face === 'laugh' || s.face === 'save_mock') {
    // Maniacal glowing red eyes + wide toothy grin
    ctx.fillStyle = flicker ? '#ff2a3c' : '#ffe44d';
    ctx.fillRect(cx - 15, eyeY - 2, 9, 7);
    ctx.fillRect(cx + 6, eyeY - 2, 9, 7);
    ctx.fillStyle = '#080408';
    ctx.fillRect(cx - 11, eyeY + 1, 3, 3);
    ctx.fillRect(cx + 9, eyeY + 1, 3, 3);
    const grinH = 7 + (flicker ? 2 : 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 18, sy + 16, 36, grinH);
    ctx.fillStyle = '#b51428';
    for (let x = cx - 16; x < cx + 16; x += 6) {
      ctx.fillRect(x, sy + 16, 2, grinH);
    }
  } else if (s.face === 'angry') {
    ctx.fillStyle = '#ff2a3c';
    ctx.fillRect(cx - 16, eyeY - 1, 10, 6);
    ctx.fillRect(cx + 6, eyeY - 1, 10, 6);
    ctx.fillStyle = '#080408';
    ctx.fillRect(cx - 16, eyeY - 2, 6, 3);
    ctx.fillRect(cx + 10, eyeY - 2, 6, 3);
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(cx - 14, sy + 18, 28, 4);
  } else {
    // Smug default Omega Flowey grin
    ctx.fillStyle = '#ff2a3c';
    ctx.fillRect(cx - 15, eyeY - 2, 8, 8);
    ctx.fillRect(cx + 7, eyeY - 2, 8, 8);
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(cx - 12, eyeY + 1, 3, 3);
    ctx.fillRect(cx + 10, eyeY + 1, 3, 3);
    ctx.fillStyle = '#d9e5dc';
    ctx.fillRect(cx - 15, sy + 17, 30, 5);
    ctx.fillStyle = '#141914';
    ctx.fillRect(cx - 11, sy + 17, 2, 5);
    ctx.fillRect(cx - 4, sy + 17, 2, 5);
    ctx.fillRect(cx + 3, sy + 17, 2, 5);
    ctx.fillRect(cx + 10, sy + 17, 2, 5);
  }

  // CRT glass diagonal sheen
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(sx + 2, sy + 2, sw - 4, 2);
}

function drawOmegaFloweyBody(ctx: CanvasRenderingContext2D, s: OmegaFloweyState, t: number): void {
  const shakeX = s.hurtTimer > 0 ? Math.round(Math.sin(t * 75) * 4) : 0;
  const cx = W / 2 + shakeX;
  const topY = 38 + Math.round(Math.sin(t * 3.1) * 2);
  const jawShift = Math.round(s.jawOpen * 7);

  // 6 organic biomech vine pipes behind shoulders carrying the 6 Human Soul nodes
  HUMAN_SOULS.forEach((soul, idx) => {
    const freed = s.soulsFreed.includes(soul.id);
    const side = idx < 3 ? -1 : 1;
    const slot = idx % 3;
    const wave = Math.sin(t * (freed ? 1.5 : 4.2) + idx * 1.1) * (freed ? 2 : 5);
    const bx = cx + side * (48 + slot * 22);
    const by = topY - 12 + slot * 16 + wave;

    // Vine tube connecting torso to node
    ctx.strokeStyle = freed ? '#2b2a33' : '#2a4d24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + side * 26, topY + 8);
    ctx.quadraticCurveTo(cx + side * 44, topY - 10 + slot * 12, bx, by);
    ctx.stroke();

    ctx.strokeStyle = freed ? '#1a1920' : '#4a853c';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Node socket (dark cracked when freed; pulsing colored heart when trapped!)
    ctx.fillStyle = '#141318';
    ctx.fillRect(Math.round(bx - 7), Math.round(by - 7), 14, 14);
    ctx.strokeStyle = freed ? '#4a4756' : soul.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(bx - 7), Math.round(by - 7), 14, 14);
    if (!freed) {
      drawHeart(ctx, bx, by, soul.color, 0.9 + 0.1 * Math.sin(t * 8 + idx));
    } else {
      // Cracked empty socket
      ctx.fillStyle = '#332f40';
      ctx.fillRect(Math.round(bx - 2), Math.round(by - 2), 4, 4);
    }
  });

  // Heavy industrial armored petals / shoulder blades
  ctx.fillStyle = s.hurtTimer > 0 ? '#5c262e' : '#263322';
  ctx.fillRect(cx - 46, topY - 22, 92, 46);
  ctx.fillStyle = '#3e5437';
  ctx.fillRect(cx - 42, topY - 19, 84, 5);
  ctx.strokeStyle = '#11160f';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 46, topY - 22, 92, 46);

  // Articulated jaw mandibles on left and right
  const clawOff = jawShift;
  // Left claw
  ctx.fillStyle = '#471a26';
  ctx.fillRect(cx - 60 - clawOff, topY - 6, 16, 36);
  ctx.fillStyle = '#a82b44';
  ctx.fillRect(cx - 56 - clawOff, topY - 2, 8, 28);
  // Right claw
  ctx.fillStyle = '#471a26';
  ctx.fillRect(cx + 44 + clawOff, topY - 6, 16, 36);
  ctx.fillStyle = '#a82b44';
  ctx.fillRect(cx + 48 + clawOff, topY - 2, 8, 28);
  // Lower serrated jaw opening
  ctx.fillStyle = '#5c1424';
  ctx.fillRect(cx - 28, topY + 20 + Math.round(jawShift * 0.6), 56, 14);
  ctx.fillStyle = '#ffffff';
  for (let tx = cx - 24; tx <= cx + 20; tx += 9) {
    ctx.fillRect(tx, topY + 20 + Math.round(jawShift * 0.6), 5, 5);
    ctx.fillRect(tx + 2, topY + 29 + Math.round(jawShift * 0.6), 4, 5);
  }

  // Central heavy CRT Television head bezel
  ctx.fillStyle = '#2d3138';
  ctx.fillRect(cx - 32, topY - 20, 64, 36);
  ctx.fillStyle = '#49505c';
  ctx.fillRect(cx - 30, topY - 18, 60, 3);
  ctx.strokeStyle = '#0e1014';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 32, topY - 20, 64, 36);
  // Twin CRT rabbit-ear antennas
  ctx.strokeStyle = '#737d8c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 8, topY - 20);
  ctx.lineTo(cx - 22, topY - 34);
  ctx.moveTo(cx + 8, topY - 20);
  ctx.lineTo(cx + 22, topY - 34);
  ctx.stroke();

  // Live reactive TV screen face
  drawOmegaScreenFace(ctx, cx - 26, topY - 15, 52, 27, s, t);

  // Orbiting FREED human souls floating triumphantly around Flowey!
  s.soulsFreed.forEach((id, i) => {
    const def = getSoulDef(id);
    const total = Math.max(1, s.soulsFreed.length);
    const ang = t * (s.finaleActive ? 3.2 : 1.7) + (i / total) * Math.PI * 2;
    const rx = s.phase === 'soul_rebellion' ? (1 - s.rebellionBeams) * 90 + 26 : 82;
    const ry = s.phase === 'soul_rebellion' ? (1 - s.rebellionBeams) * 34 + 10 : 22;
    const ox = cx + Math.cos(ang) * rx;
    const oy = topY + 2 + Math.sin(ang) * ry;

    if (s.phase === 'soul_rebellion' || s.finaleActive) {
      // Radiant beam striking Omega Flowey's CRT screen during Rebellion!
      if (s.phase === 'soul_rebellion') {
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(cx, topY - 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = def.color + '44';
    ctx.beginPath();
    ctx.arc(ox, oy, 7, 0, Math.PI * 2);
    ctx.fill();
    drawHeart(ctx, ox, oy, def.color, 1.0);
  });
}

function drawBullet(ctx: CanvasRenderingContext2D, b: OmegaBullet, t: number): void {
  const isTelegraph = b.age < b.delay;
  ctx.save();
  ctx.translate(Math.round(b.x), Math.round(b.y));
  if (b.angle) ctx.rotate(b.angle);

  if (b.kind === 'jaw_bar') {
    if (isTelegraph) {
      // Full-lane red warning bar with exclamation mark!
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = Math.sin(t * 36) > 0 ? 'rgba(255,42,60,0.28)' : 'rgba(255,228,77,0.2)';
      ctx.fillRect(24, Math.round(b.y - b.h / 2), 272, b.h);
      ctx.strokeStyle = '#ff2a3c';
      ctx.lineWidth = 1;
      ctx.strokeRect(24, Math.round(b.y - b.h / 2), 272, b.h);
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('!', 158, Math.round(b.y + 3));
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#2c7829';
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = '#52d64d';
    ctx.fillRect(-b.w / 2 + 2, -b.h / 2 + 2, b.w - 4, b.h - 4);
    ctx.fillStyle = '#ffffff';
    for (let tx = -b.w / 2 + 4; tx < b.w / 2 - 4; tx += 10) {
      ctx.fillRect(tx, -b.h / 2, 5, 4);
      ctx.fillRect(tx + 2, b.h / 2 - 4, 5, 4);
    }
  } else if (b.kind === 'bomb') {
    const fuseFrac = Math.max(0, 1 - b.age / (b.fuse ?? 1));
    ctx.fillStyle = b.age % 0.16 < 0.08 ? '#ff2a3c' : '#252530';
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe44d';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Shrinking fuse ring showing exact detonation moment
    ctx.strokeStyle = '#ff335588';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, b.r + fuseFrac * 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(-1, -b.r - 4, 3, 4);
  } else if (b.kind === 'eyeball') {
    ctx.fillStyle = isTelegraph ? 'rgba(255,255,255,0.45)' : '#fff4f4';
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff2244';
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#080408';
    ctx.fillRect(-1, -1, 2, 2);
  } else if (b.kind === 'purple_word') {
    ctx.fillStyle = '#240b38';
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.strokeStyle = '#c85aff';
    ctx.lineWidth = 1;
    ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = '#f4d8ff';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b.text ?? 'NÃO', 0, 2.5);
    ctx.textAlign = 'left';
  } else if (b.kind === 'cyan_knife') {
    ctx.globalAlpha = isTelegraph ? 0.45 : 1;
    ctx.fillStyle = b.color;
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-b.w / 2 + 1, -b.h / 2 + 1, Math.max(2, b.w - 2), 2);
  } else if (b.kind === 'orange_wave') {
    ctx.globalAlpha = isTelegraph ? 0.4 : 0.9;
    ctx.fillStyle = '#ff962e';
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(-2, -b.h / 2 + 2, 4, b.h - 4);
  } else if (b.kind === 'blue_shoe') {
    ctx.fillStyle = '#3c78ff';
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-b.w / 2 + 2, -b.h / 2 + 2, b.w - 4, 4);
  } else if (b.kind === 'yellow_target') {
    ctx.fillStyle = '#ff3355';
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe44d';
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1.5, -1.5, 3, 3);
  } else if (b.kind === 'player_shot') {
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(-2, -5, 4, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -4, 2, 6);
  } else if (b.kind === 'heal_orb') {
    const pulse = 1 + 0.15 * Math.sin(t * 14);
    ctx.fillStyle = 'rgba(68, 232, 106, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 1.45 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#44e86a';
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -3, 2, 6);
    ctx.fillRect(-3, -1, 6, 2);
  } else if (b.kind === 'thorn') {
    ctx.globalAlpha = isTelegraph ? 0.5 : 1;
    ctx.fillStyle = b.color;
    ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    ctx.fillStyle = b.accent ?? '#ff2a3c';
    ctx.fillRect(b.w / 2 - 3, -2, 3, 4);
  } else if (b.kind === 'flame') {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(0, 0, b.r + Math.sin(t * 30 + b.id) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe44d';
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (b.kind === 'green_spark') {
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(-4, -4, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -2, 4, 4);
  } else {
    ctx.globalAlpha = isTelegraph ? 0.42 : 1;
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fill();
    if (b.accent) {
      ctx.fillStyle = b.accent;
      ctx.fillRect(-1.5, -1.5, 3, 3);
    }
  }
  ctx.restore();
}

function drawArenaAndEntities(ctx: CanvasRenderingContext2D, s: OmegaFloweyState, t: number): void {
  const a = s.arena;
  const soulActive = s.phase === 'soul_minigame' && s.activeSoul;
  const soulDef = getSoulDef(s.activeSoul);

  // Arena fill & color-coded border
  ctx.fillStyle = soulActive ? 'rgba(6, 4, 14, 0.88)' : s.finaleActive ? 'rgba(18, 8, 36, 0.82)' : 'rgba(5, 4, 8, 0.88)';
  ctx.fillRect(a.x, a.y, a.w, a.h);
  ctx.strokeStyle = soulActive ? soulDef.color : s.finaleActive ? `hsl(${(t * 140) % 360}, 95%, 70%)` : '#e8e8f2';
  ctx.lineWidth = 2;
  ctx.strokeRect(a.x, a.y, a.w, a.h);

  // Special minigame background guides
  if (soulActive && s.activeSoul === 'purple') {
    ctx.strokeStyle = '#c85aff88';
    ctx.lineWidth = 1.5;
    for (const ly of [a.y + 24, a.y + 56, a.y + 88]) {
      ctx.beginPath();
      ctx.moveTo(a.x + 8, ly);
      ctx.lineTo(a.x + a.w - 8, ly);
      ctx.stroke();
    }
  } else if (soulActive && s.activeSoul === 'blue') {
    ctx.fillStyle = '#3c78ff44';
    ctx.fillRect(a.x + 2, a.y + a.h - 4, a.w - 4, 3);
  }

  // SAVE FILE 2 ghost marker during save_glitch_storm!
  if (s.currentAttack === 'save_glitch_storm' && s.saveSnapshotActive && s.phase === 'nightmare_dodge') {
    ctx.strokeStyle = s.saveRewindTriggered ? '#ff2a3c' : '#ffe44d';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(s.saveSnapX - 6), Math.round(s.saveSnapY - 6), 12, 12);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 6px monospace';
    ctx.fillText('FILE2', Math.round(s.saveSnapX - 10), Math.round(s.saveSnapY - 8));
  }

  // Bullets clipped cleanly to arena
  ctx.save();
  ctx.beginPath();
  ctx.rect(a.x - 12, a.y - 12, a.w + 24, a.h + 24);
  ctx.clip();
  for (const b of s.bullets) {
    if (!b.dead) drawBullet(ctx, b, t);
  }
  ctx.restore();

  // Player SOUL inside arena
  const blinkSkip = s.invulnTimer > 0 && Math.floor(s.invulnTimer * 24) % 2 === 0;
  if (!blinkSkip) {
    const soulCol = soulActive ? soulDef.color : '#ff2233';
    drawHeart(ctx, s.soulX, s.soulY, soulCol, 1.0, Boolean(soulActive && s.activeSoul === 'yellow'));
  }

  // Green directional frying-pan shield arc!
  if (soulActive && s.activeSoul === 'green') {
    const ang =
      s.shieldDir === 'right' ? 0 : s.shieldDir === 'down' ? Math.PI / 2 : s.shieldDir === 'left' ? Math.PI : -Math.PI / 2;
    ctx.strokeStyle = '#44e86a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(s.soulX, s.soulY, 13, ang - 0.78, ang + 0.78);
    ctx.stroke();
    ctx.strokeStyle = '#e8fff0';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Live floating LUTAR / AGIR buttons appearing mid-attack (continuous Undertale style!)
  if ((s.phase === 'nightmare_dodge' || s.phase === 'finale_dodge') && s.liveButtons.length > 0) {
    for (const btn of s.liveButtons) {
      const pop = Math.min(1, btn.age / 0.14);
      const lifeLeft = Math.max(0, 1 - btn.age / btn.maxAge);
      const bw = Math.round(btn.w * pop);
      const bh = Math.round(btn.h * pop);
      const bx = Math.round(btn.x + (btn.w - bw) / 2);
      const by = Math.round(btn.y + (btn.h - bh) / 2);
      const flash = Math.sin(btn.pulse) > 0;
      ctx.fillStyle = flash ? btn.color + '44' : 'rgba(8, 5, 14, 0.92)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = flash ? '#ffe44d' : btn.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, bw, bh);
      // Shrinking timer strip underneath
      ctx.fillStyle = btn.color;
      ctx.fillRect(bx, by + bh - 2, Math.round(bw * lifeLeft), 2);
      if (pop > 0.65) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + 11);
        ctx.textAlign = 'left';
      }
    }
  }

  // Mid-chaos diagonal slash visual whenever player lands a continuous LUTAR hit!
  if (s.slashTimer > 0 && (s.phase === 'nightmare_dodge' || s.phase === 'finale_dodge')) {
    const p = Math.min(1, 1 - s.slashTimer / 0.45);
    ctx.strokeStyle = s.slashCrit ? '#ffe44d' : '#ff3355';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(128, 20);
    ctx.lineTo(128 + p * 64, 20 + p * 50);
    ctx.stroke();
  }

  // SAVE / LOAD rewind banner across screen
  if (s.saveBannerTimer > 0 && s.phase === 'nightmare_dodge') {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(68, 132, 184, 20);
    ctx.strokeStyle = '#ffe44d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(68, 132, 184, 20);
    ctx.fillStyle = s.saveRewindTriggered ? '#ff3355' : '#ffe44d';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.saveRewindTriggered ? '<< ARQUIVO 02: REWIND! >>' : '★ ARQUIVO 02 SALVO ★', 160, 145);
    ctx.textAlign = 'left';
  }
}

function drawHudAndMenu(ctx: CanvasRenderingContext2D, s: OmegaFloweyState, hp: number, maxHp: number, t: number): void {
  // Top boss bar: Omega Flowey name, HP bar, DEF badge & 6 souls icons
  ctx.fillStyle = '#07040a';
  ctx.fillRect(0, 0, W, 18);
  ctx.fillStyle = s.finaleActive ? '#ffe44d' : '#ff5566';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('OMEGA FLOWEY', 8, 11);

  // Boss HP bar
  const bx = 80;
  const bw = 136;
  const hpRatio = Math.max(0, Math.min(1, s.hp / Math.max(1, s.maxHp)));
  ctx.fillStyle = '#29121a';
  ctx.fillRect(bx, 5, bw, 7);
  ctx.fillStyle = s.finaleActive ? '#ffe44d' : '#ff2a3c';
  ctx.fillRect(bx, 5, Math.round(bw * hpRatio), 7);
  ctx.strokeStyle = '#ffffff88';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx, 5, bw, 7);

  // DEF readout (DRAMATIC: drops from 999 -> 0 during Finale!)
  ctx.fillStyle = s.def === 0 ? '#44e86a' : '#ffaa38';
  ctx.font = 'bold 7px monospace';
  ctx.fillText(`DEF:${s.def}`, 222, 11);

  // 6 mini soul dots top-right
  HUMAN_SOULS.forEach((soul, i) => {
    const freed = s.soulsFreed.includes(soul.id);
    const sx = 264 + i * 9;
    ctx.fillStyle = freed ? soul.color : '#2b2833';
    ctx.fillRect(sx, 5, 6, 6);
    ctx.strokeStyle = soul.color;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(sx, 5, 6, 6);
  });

  // Bottom player HP bar
  ctx.fillStyle = '#07040a';
  ctx.fillRect(0, 212, W, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('HP', 12, 229);
  const pRatio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.fillStyle = '#33111c';
  ctx.fillRect(30, 221, 90, 10);
  ctx.fillStyle = s.finaleActive ? '#44e86a' : '#ffe44d';
  ctx.fillRect(30, 221, Math.round(90 * pRatio), 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${hp}/${maxHp}`, 126, 229);

  // Phase / Action hint right side
  ctx.fillStyle = '#d4d4ee';
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(s.bannerText, 308, 229);
  ctx.textAlign = 'left';

  // Interactive Menu Buttons (inside arena for dramatic Undertale simplicity)
  if (s.phase === 'menu' || s.phase === 'final_blow_menu') {
    const boxY = 104;
    ctx.fillStyle = 'rgba(6, 4, 12, 0.92)';
    ctx.fillRect(28, boxY, 264, 92);
    ctx.strokeStyle = s.finaleActive ? '#ffe44d' : '#ff3355';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, boxY, 264, 92);

    ctx.fillStyle = '#f8f8ff';
    ctx.font = 'bold 8px monospace';
    ctx.fillText(s.flavorText.slice(0, 44), 38, boxY + 20);
    if (s.flavorText.length > 44) {
      ctx.fillText(s.flavorText.slice(44, 88), 38, boxY + 32);
    }

    if (s.phase === 'final_blow_menu') {
      // Single giant golden LUTAR button!
      const pulse = Math.sin(t * 14) > 0;
      ctx.fillStyle = pulse ? '#ffe44d' : '#ff962e';
      ctx.fillRect(88, boxY + 46, 144, 30);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(88, boxY + 46, 144, 30);
      ctx.fillStyle = '#140812';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('★ LUTAR! ★', 160, boxY + 65);
      ctx.textAlign = 'left';
    } else {
      const buttons = [
        { label: 'LUTAR', sub: s.def === 0 ? 'DEF 0!' : 'ATAQUE', x: 46, color: '#ff962e' },
        {
          label: s.helpUnlocked ? 'PEDIR AJUDA!' : 'ALMAS',
          sub: s.helpUnlocked ? 'ALMA PRONTA' : `${s.soulsFreed.length}/6 LIVRES`,
          x: 168,
          color: s.helpUnlocked ? '#44e86a' : '#787890',
        },
      ];
      buttons.forEach((btn, idx) => {
        const sel = s.menuIndex === idx;
        ctx.fillStyle = sel ? btn.color + '33' : '#120b1c';
        ctx.fillRect(btn.x, boxY + 44, 106, 32);
        ctx.strokeStyle = sel ? '#ffe44d' : btn.color;
        ctx.lineWidth = sel ? 2 : 1.2;
        ctx.strokeRect(btn.x, boxY + 44, 106, 32);
        if (sel) drawHeart(ctx, btn.x + 12, boxY + 60, '#ff2233', 0.85);
        ctx.fillStyle = sel ? '#ffffff' : btn.color;
        ctx.font = 'bold 9px monospace';
        ctx.fillText(btn.label, btn.x + 22, boxY + 58);
        ctx.font = 'bold 6px monospace';
        ctx.fillStyle = '#dcdcf0';
        ctx.fillText(btn.sub, btn.x + 22, boxY + 69);
      });
    }
  } else if (s.phase === 'fight_timing') {
    ctx.fillStyle = 'rgba(6, 4, 12, 0.94)';
    ctx.fillRect(36, 114, 248, 72);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 114, 248, 72);
    // Target ellipse bars
    const barX = 48;
    const barW = 224;
    ctx.fillStyle = '#1d1428';
    ctx.fillRect(barX, 134, barW, 28);
    ctx.fillStyle = '#44e86a55';
    ctx.fillRect(barX + barW * 0.34, 134, barW * 0.32, 28);
    ctx.fillStyle = '#ffe44d99';
    ctx.fillRect(barX + barW * 0.45, 134, barW * 0.1, 28);
    // Moving cursor
    const cx = barX + s.targetCursor * barW;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(cx - 2), 129, 4, 38);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('APERTE [Z / ENTER / ESPAÇO] NO CENTRO!', 160, 178);
    ctx.textAlign = 'left';
  }
}

export function renderOmegaFlowey(
  ctx: CanvasRenderingContext2D,
  s: OmegaFloweyState,
  hp: number,
  maxHp: number,
  t: number,
): void {
  ctx.save();

  // Global screen shake
  if (s.shakeTimer > 0) {
    const m = s.shakeMag;
    ctx.translate(Math.round((Math.random() - 0.5) * m * 2), Math.round((Math.random() - 0.5) * m * 2));
  }

  // SPECIAL FULL-SCREEN OVERLAY: Pre-battle fake SAVE FILE hijack intro!
  if (s.phase === 'intro') {
    ctx.fillStyle = '#050208';
    ctx.fillRect(0, 0, W, H);
    if (s.phaseTimer > 1.35) {
      // Fake hijacked continue screen
      ctx.strokeStyle = '#ff2a3c';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 52, 264, 128);
      ctx.fillStyle = '#ff2a3c';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ARQUIVO 02 — MEU MUNDO', 160, 88);
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('LV 9999     9999:99', 160, 114);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('CARREGADO SEM PERMISSÃO.', 160, 146);
      ctx.textAlign = 'left';
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = 'rgba(255,42,60,0.22)';
        ctx.fillRect(0, Math.round(Math.random() * H), W, 2);
      }
    } else {
      // Omega Flowey smashes in!
      drawBackdrop(ctx, s, t);
      drawOmegaFloweyBody(ctx, s, t);
      ctx.fillStyle = '#ffe44d';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(s.speechText || 'HAHAHAHAHA!!', 160, 168);
      ctx.textAlign = 'left';
    }
    ctx.restore();
    return;
  }

  // SPECIAL FULL-SCREEN OVERLAY: Fake Game Over / SAVE FILE 03 Trap!
  if (s.phase === 'fake_gameover') {
    ctx.fillStyle = '#060004';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff2a3c';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FIM DE JOGO', 160, 60);
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = '#ffaa38';
    ctx.fillText('ARQUIVO 03 CARREGADO.', 160, 84);
    ctx.fillStyle = '#ff2a3c';
    for (let y = 104; y < 176; y += 14) {
      const off = Math.round(Math.sin(t * 20 + y) * 10);
      ctx.fillText('HAHAHA HAHAHA HAHAHA HAHAHA', 160 + off, y);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('Você achou mesmo que acabou?', 160, 200);
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }

  // Standard live battle scene
  drawBackdrop(ctx, s, t);
  drawOmegaFloweyBody(ctx, s, t);

  // Speech bubble during intro/soul_break/rebellion/finale_transition
  if (
    s.phase === 'soul_intro' ||
    s.phase === 'soul_break' ||
    s.phase === 'finale_transition' ||
    s.phase === 'soul_rebellion' ||
    s.phase === 'defeat_anim' ||
    s.phase === 'fight_anim'
  ) {
    const def = getSoulDef(s.activeSoul);
    ctx.fillStyle = 'rgba(6, 4, 12, 0.9)';
    ctx.fillRect(24, 108, 272, 74);
    ctx.strokeStyle =
      s.phase === 'soul_intro' || s.phase === 'soul_break'
        ? def.color
        : s.phase === 'soul_rebellion' || s.phase === 'finale_transition'
          ? '#ffe44d'
          : '#ff2a3c';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 108, 272, 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    if (s.phase === 'soul_intro') {
      ctx.fillStyle = def.color;
      ctx.fillText(`ALMA ${def.label} — ${def.trait}`, 160, 134);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(def.hint, 160, 158);
    } else if (s.phase === 'fight_anim') {
      // Animated diagonal slash across Flowey!
      ctx.textAlign = 'left';
      const p = Math.min(1, 1 - s.slashTimer / 0.55);
      ctx.strokeStyle = s.slashCrit ? '#ffe44d' : '#ff3355';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(126, 22);
      ctx.lineTo(126 + p * 68, 22 + p * 54);
      ctx.stroke();
      ctx.fillStyle = s.slashCrit ? '#ffe44d' : '#ffffff';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(s.lastDamage > 0 ? `-${s.lastDamage}` : '0', 160, 146);
    } else {
      ctx.fillText(s.speechText.slice(0, 38), 160, 142);
      if (s.speechText.length > 38) {
        ctx.fillText(s.speechText.slice(38, 76), 160, 156);
      }
    }
    ctx.textAlign = 'left';
  } else if (s.phase === 'nightmare_dodge' || s.phase === 'soul_minigame' || s.phase === 'finale_dodge') {
    drawArenaAndEntities(ctx, s, t);
  }

  // Particles & floating damage/heal popups
  for (const p of s.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.maxAge);
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const pop of s.popups) {
    ctx.fillStyle = pop.color;
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    ctx.textAlign = 'left';
  }

  // HUD & Menu overlay
  drawHudAndMenu(ctx, s, hp, maxHp, t);

  // Impact flash
  if (s.flashAlpha > 0.01) {
    ctx.fillStyle = s.flashColor;
    ctx.globalAlpha = Math.min(0.85, s.flashAlpha);
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
