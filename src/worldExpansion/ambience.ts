/**
 * Live ambient room animations for all 7 new Shatteredtale expansion rooms
 * PLUS the upgraded animated Monster Kid Bridge Fall & Rescue cinematic
 * (`waterfall_quiet_bridge`, purely visual overworld direction — zero battle changes).
 */

export interface KidBridgeAnimState {
  active: boolean;
  phase: 'slip' | 'hanging' | 'save_pull' | 'undyne_lunge' | 'done';
  timer: number;
}

export function createKidBridgeAnimState(): KidBridgeAnimState {
  return { active: false, phase: 'done', timer: 0 };
}

export function startKidBridgePhase(
  state: KidBridgeAnimState,
  phase: KidBridgeAnimState['phase'],
): void {
  state.active = phase !== 'done';
  state.phase = phase;
  state.timer = 0;
}

export function tickKidBridgeAnim(state: KidBridgeAnimState, dt: number): void {
  if (!state.active) return;
  state.timer += dt;
  if (state.phase === 'slip' && state.timer >= 1.1) {
    state.phase = 'hanging';
    state.timer = 0;
  } else if ((state.phase === 'save_pull' || state.phase === 'undyne_lunge') && state.timer >= 1.55) {
    state.active = false;
    state.phase = 'done';
    state.timer = 0;
  }
}

/**
 * Renders the expressive animated Monster Kid bridge-fall & rescue sequence overlay
 * directly inside the 320x240 pixel canvas during `waterfall_quiet_bridge`.
 */
export function renderKidBridgeAnim(
  ctx: CanvasRenderingContext2D,
  state: KidBridgeAnimState,
  totalTime: number,
  isGenocide: boolean,
): void {
  if (!state.active || isGenocide) return;
  ctx.save();

  // Subtle dramatic vignette focused on the bridge edge
  const v = ctx.createRadialGradient(204, 118, 22, 160, 120, 185);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4, 10, 22, 0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 320, 240);

  if (state.phase === 'slip') {
    const p = Math.min(1, state.timer / 1.1);
    const sx = Math.round(168 + p * 44);
    const sy = Math.round(108 + Math.sin(p * Math.PI * 3) * -4 + p * 12);
    // Sliding dust puffs
    ctx.fillStyle = 'rgba(220, 238, 255, 0.72)';
    for (let i = 0; i < 4; i++) {
      const dx = sx - 10 - i * 6 - Math.round(p * 8);
      const dy = 118 + Math.round(Math.sin(totalTime * 16 + i) * 2);
      ctx.fillRect(dx, dy, 4 - (i % 2), 3);
    }
    // Exclamation mark burst above Monster Kid
    ctx.fillStyle = '#ffe44d';
    ctx.fillRect(sx + 6, sy - 14, 3, 7);
    ctx.fillRect(sx + 6, sy - 5, 3, 2);
    // Tumbling tiny wooden splinters
    ctx.fillStyle = '#73513a';
    for (let i = 0; i < 3; i++) {
      const spY = Math.round(126 + p * 48 + i * 9);
      ctx.fillRect(sx + 10 + i * 5, spY, 3, 2);
    }
  } else if (state.phase === 'hanging') {
    const sway = Math.round(Math.sin(totalTime * 7.5) * 2);
    const hx = 212 + sway;
    const hy = 132;
    // Sweating nervousness drops
    ctx.fillStyle = '#8fe8ff';
    ctx.fillRect(hx - 4, hy - 4 + Math.round((totalTime * 14) % 8), 2, 3);
    ctx.fillRect(hx + 16, hy - 6 + Math.round((totalTime * 12) % 8), 2, 3);
    // Dramatic distant Undyne silhouette glow in mist behind the bridge
    const pulse = 0.25 + Math.sin(totalTime * 4) * 0.1;
    ctx.fillStyle = `rgba(92, 212, 255, ${pulse})`;
    ctx.fillRect(88, 62, 16, 26);
    ctx.fillStyle = `rgba(255, 70, 92, ${pulse * 0.9})`;
    ctx.fillRect(92, 60, 8, 5);
    // Falling pebbles from bridge ledge
    ctx.fillStyle = '#6c8aa3';
    for (let i = 0; i < 4; i++) {
      const py = 128 + Math.round(((totalTime * 52 + i * 24) % 72));
      ctx.fillRect(202 + i * 6, py, 2, 2);
    }
  } else if (state.phase === 'save_pull') {
    const p = Math.min(1, state.timer / 1.55);
    // Warm golden relief sparkles ascending over the bridge
    ctx.fillStyle = `rgba(255, 232, 118, ${Math.max(0, 1 - p * 0.85)})`;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + totalTime * 2;
      const sx = Math.round(202 + Math.cos(ang) * (10 + p * 18));
      const sy = Math.round(108 - p * 22 + Math.sin(ang) * 8);
      ctx.fillRect(sx, sy, 2, 2);
      ctx.fillRect(sx - 1, sy, 4, 1);
    }
  } else if (state.phase === 'undyne_lunge') {
    const p = Math.min(1, state.timer / 1.55);
    // Fierce electric-blue dash streak crossing the bridge!
    const lx = Math.round(80 + Math.min(1, p * 2.1) * 142);
    ctx.fillStyle = `rgba(74, 210, 255, ${Math.max(0, 0.85 - p * 0.7)})`;
    ctx.fillRect(Math.max(80, lx - 56), 104, 56, 4);
    ctx.fillRect(Math.max(80, lx - 38), 110, 38, 2);
    ctx.fillStyle = '#ffe866';
    ctx.fillRect(lx, 102, 5, 8);
  }

  ctx.restore();
}

/**
 * Renders live, region-authentic ambient lighting and motion inside the 7 new rooms
 * (called after world tiles & sprites, keeping character visibility crisp).
 */
export function renderNewRoomAmbience(
  ctx: CanvasRenderingContext2D,
  roomId: string,
  camX: number,
  camY: number,
  totalTime: number,
  isGenocide: boolean,
): void {
  ctx.save();

  switch (roomId) {
    case 'ruins_bell_tower': {
      // Swaying golden dust shafts from upper stained windows
      const alpha = isGenocide ? 0.04 : 0.1;
      ctx.fillStyle = `rgba(255, 224, 152, ${alpha})`;
      for (let i = 0; i < 2; i++) {
        const bx = Math.round(92 + i * 140 - camX);
        ctx.beginPath();
        ctx.moveTo(bx, -camY);
        ctx.lineTo(bx + 36, -camY);
        ctx.lineTo(bx + 68, 220 - camY);
        ctx.lineTo(bx + 12, 220 - camY);
        ctx.closePath();
        ctx.fill();
      }
      // Subtle oscillating ring aura around the central bronze bell
      const pulse = 0.12 + Math.sin(totalTime * 2.6) * 0.08;
      ctx.strokeStyle = `rgba(255, 216, 112, ${isGenocide ? pulse * 0.3 : pulse})`;
      ctx.lineWidth = 1;
      const cx = Math.round(176 - camX);
      const cy = Math.round(114 - camY);
      ctx.strokeRect(cx - 16, cy - 16, 32, 32);
      // Floating warm dust motes
      ctx.fillStyle = isGenocide ? 'rgba(200,190,210,0.3)' : 'rgba(255,232,168,0.55)';
      for (let i = 0; i < 8; i++) {
        const mx = Math.round(((i * 47 + Math.sin(totalTime * 0.7 + i) * 14) % 320));
        const my = Math.round(((i * 31 - totalTime * 8) % 210 + 210) % 210);
        ctx.fillRect(mx, my, 2, 2);
      }
      break;
    }

    case 'toriel_home_sunroom': {
      // Warm amber sunlight beam across tea table
      if (!isGenocide) {
        ctx.fillStyle = 'rgba(255, 218, 138, 0.11)';
        const tx = Math.round(140 - camX);
        ctx.beginPath();
        ctx.moveTo(tx, 16 - camY);
        ctx.lineTo(tx + 56, 16 - camY);
        ctx.lineTo(tx + 82, 164 - camY);
        ctx.lineTo(tx - 16, 164 - camY);
        ctx.closePath();
        ctx.fill();
      }
      // Rising delicate tea steam curls above teapot table
      ctx.fillStyle = 'rgba(255, 248, 232, 0.42)';
      for (let i = 0; i < 4; i++) {
        const progress = (totalTime * 0.6 + i * 0.25) % 1;
        const sx = Math.round(172 + Math.sin(progress * Math.PI * 2 + i) * 3 - camX);
        const sy = Math.round(82 - progress * 22 - camY);
        ctx.globalAlpha = (1 - progress) * 0.5;
        ctx.fillRect(sx, sy, 2, 3);
      }
      break;
    }

    case 'snowdin_hot_cocoa_hut': {
      // Warm crackling hearth glow around stove
      const flicker = 0.14 + Math.sin(totalTime * 11) * 0.04;
      const gx = Math.round(65 - camX);
      const gy = Math.round(38 - camY);
      const grad = ctx.createRadialGradient(gx, gy, 6, gx, gy, 64);
      grad.addColorStop(0, `rgba(255, 168, 72, ${flicker})`);
      grad.addColorStop(1, 'rgba(255, 110, 40, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(gx - 64, gy - 64, 128, 128);
      // Curling cocoa steam above the brothers' table
      if (!isGenocide) {
        ctx.fillStyle = 'rgba(255, 244, 224, 0.48)';
        for (let i = 0; i < 3; i++) {
          const p = (totalTime * 0.55 + i * 0.33) % 1;
          ctx.globalAlpha = (1 - p) * 0.55;
          ctx.fillRect(Math.round(112 + Math.sin(p * 6 + i) * 2 - camX), Math.round(108 - p * 18 - camY), 2, 2);
        }
      }
      break;
    }

    case 'waterfall_lantern_cove': {
      // Shimmering underground lake ripples
      ctx.fillStyle = isGenocide ? 'rgba(90,115,150,0.2)' : 'rgba(104, 218, 255, 0.24)';
      for (let i = 0; i < 10; i++) {
        const rx = Math.round(((i * 39 + totalTime * (i % 2 === 0 ? 6 : -5)) % 360 + 360) % 360 - camX + 24);
        const ry = Math.round(42 + (i % 5) * 32 - camY);
        ctx.fillRect(rx, ry, 8 + (i % 3) * 4, 1);
      }
      // 4 bobbing glowing blue paper lanterns over water!
      const lanterns: Array<[number, number]> = [
        [72, 66],
        [312, 64],
        [82, 168],
        [318, 168],
      ];
      for (let i = 0; i < lanterns.length; i++) {
        const lx = Math.round(lanterns[i][0] - camX);
        const ly = Math.round(lanterns[i][1] + Math.sin(totalTime * 2.1 + i * 1.6) * 3 - camY);
        const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
        glow.addColorStop(0, isGenocide ? 'rgba(90, 110, 160, 0.22)' : 'rgba(96, 218, 255, 0.34)');
        glow.addColorStop(1, 'rgba(30, 80, 160, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(lx - 26, ly - 26, 52, 52);
        ctx.fillStyle = isGenocide ? '#5b718f' : '#9eeeff';
        ctx.fillRect(lx - 3, ly - 4, 6, 7);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lx - 1, ly - 2, 2, 3);
      }
      break;
    }

    case 'hotland_observation_deck': {
      // Rising pulsing magma glow along the northern observation glass
      const mPulse = 0.22 + Math.sin(totalTime * 3.1) * 0.06;
      const mg = ctx.createLinearGradient(0, 32 - camY, 0, 118 - camY);
      mg.addColorStop(0, `rgba(255, 98, 24, ${mPulse})`);
      mg.addColorStop(1, 'rgba(255, 64, 0, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 32 - camY, 320, 86);
      // Blinking telemetry LEDs on side consoles
      const ledOn = Math.floor(totalTime * 3) % 2 === 0;
      ctx.fillStyle = ledOn ? '#3affb8' : '#ff5566';
      ctx.fillRect(Math.round(92 - camX), Math.round(92 - camY), 2, 2);
      ctx.fillStyle = !ledOn ? '#ffe44d' : '#38b6ff';
      ctx.fillRect(Math.round(264 - camX), Math.round(92 - camY), 2, 2);
      // Rising ember sparks
      ctx.fillStyle = 'rgba(255, 198, 92, 0.65)';
      for (let i = 0; i < 6; i++) {
        const ex = Math.round(((i * 58 + 20) % 320));
        const ey = Math.round(84 - ((totalTime * 24 + i * 19) % 64) - camY);
        ctx.fillRect(ex, ey, 2, 2);
      }
      break;
    }

    case 'core_turbine_catwalk': {
      // Giant spinning cyan energy turbines in BOTH reactor chasms flanking the catwalk!
      const centers: Array<[number, number]> = [
        [76, 128],
        [332, 128],
      ];
      for (let c = 0; c < centers.length; c++) {
        const cx = Math.round(centers[c][0] - camX);
        const cy = Math.round(centers[c][1] - camY);
        const dir = c === 0 ? 1 : -1;
        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48);
        glow.addColorStop(0, isGenocide ? 'rgba(255,60,96,0.28)' : 'rgba(62,226,255,0.34)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(cx - 48, cy - 48, 96, 96);
        // Rotating rotor blades
        ctx.strokeStyle = isGenocide ? '#ff4d6d' : '#58e8ff';
        ctx.lineWidth = 3;
        for (let b = 0; b < 4; b++) {
          const ang = totalTime * 2.2 * dir + (b * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(Math.round(cx + Math.cos(ang) * 30), Math.round(cy + Math.sin(ang) * 30));
          ctx.stroke();
        }
        ctx.fillStyle = '#0c1626';
        ctx.fillRect(cx - 6, cy - 6, 12, 12);
        ctx.fillStyle = isGenocide ? '#ff99aa' : '#c8f8ff';
        ctx.fillRect(cx - 3, cy - 3, 6, 6);
      }
      // Subtle electric spark ticks along catwalk edge
      if (Math.sin(totalTime * 19) > 0.65) {
        ctx.fillStyle = '#e0ffff';
        ctx.fillRect(Math.round(162 - camX), Math.round(((totalTime * 90) % 160) + 40 - camY), 3, 2);
      }
      break;
    }

    case 'new_home_royal_balcony': {
      // Soft twilight amber streetlamp halos over silent grey New Home
      const lamps: Array<[number, number]> = [
        [72, 114],
        [300, 114],
      ];
      for (const [lx0, ly0] of lamps) {
        const lx = Math.round(lx0 - camX);
        const ly = Math.round(ly0 - camY);
        const halo = ctx.createRadialGradient(lx, ly, 3, lx, ly, 44);
        halo.addColorStop(0, isGenocide ? 'rgba(180,170,190,0.16)' : 'rgba(255, 208, 120, 0.28)');
        halo.addColorStop(1, 'rgba(255, 180, 90, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(lx - 44, ly - 44, 88, 88);
      }
      // Floating golden memory dust motes drifting across the balcony
      ctx.fillStyle = isGenocide ? 'rgba(200,200,210,0.28)' : 'rgba(255, 232, 148, 0.62)';
      for (let i = 0; i < 12; i++) {
        const mx = Math.round(((i * 33 + totalTime * 5 + Math.sin(totalTime + i) * 8) % 320));
        const my = Math.round(((i * 23 - totalTime * 6) % 200 + 200) % 200);
        ctx.fillRect(mx, my, 2, 2);
      }
      break;
    }
  }

  ctx.restore();
}
