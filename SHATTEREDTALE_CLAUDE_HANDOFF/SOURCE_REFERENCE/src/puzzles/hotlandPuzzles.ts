/**
 * Hotland creative environmental puzzles & live animated hazards.
 * Adds tactile, memorable mechanics (steam jets, sweeping security lasers,
 * directional conveyor push drift, live boiler pressure dial, electric circuit
 * topology arcs, and Mettaton live spotlight ratings) WITHOUT softlocks.
 */

export interface HotlandTickResult {
  pushX: number;
  pushY: number;
  warningFlash: boolean;
  sfx: 'none' | 'steam' | 'zap' | 'beep';
  statusBanner?: string;
}

export interface SteamJet {
  x: number;
  y: number;
  w: number;
  h: number;
  period: number;
  phase: number;
  warnDuration: number;
  activeDuration: number;
}

export const VENT_CORRIDOR_JETS: SteamJet[] = [
  { x: 146, y: 66, w: 24, h: 112, period: 3.1, phase: 0.0, warnDuration: 0.65, activeDuration: 0.85 },
  { x: 256, y: 66, w: 24, h: 112, period: 3.1, phase: 1.55, warnDuration: 0.65, activeDuration: 0.85 },
  { x: 336, y: 66, w: 24, h: 112, period: 2.7, phase: 0.8, warnDuration: 0.6, activeDuration: 0.75 },
];

export function getSteamJetState(jet: SteamJet, t: number): 'idle' | 'warn' | 'active' {
  const local = ((t + jet.phase) % jet.period + jet.period) % jet.period;
  if (local < jet.warnDuration) return 'warn';
  if (local < jet.warnDuration + jet.activeDuration) return 'active';
  return 'idle';
}

export function getSecurityScannerX(t: number): number {
  // Sweeps smoothly between x = 132 and x = 258
  return 195 + Math.sin(t * 1.65) * 63;
}

/**
 * Steps live environmental puzzle mechanics for the active Hotland room.
 * Pure, deterministic, clamps dt <= 0.05s, never causes softlocks or instant deaths.
 */
export function stepHotlandPuzzle(
  roomId: string,
  playerX: number,
  playerY: number,
  flags: Record<string, unknown>,
  t: number,
  rawDt: number,
): HotlandTickResult {
  const dt = Math.min(0.05, Math.max(0, rawDt));
  const px = playerX + 8;
  const py = playerY + 10;

  if (roomId === 'hotland_vent_corridor' && !flags.ventPuzzleSolved) {
    for (const jet of VENT_CORRIDOR_JETS) {
      if (getSteamJetState(jet, t) === 'active') {
        if (px >= jet.x && px <= jet.x + jet.w && py >= jet.y && py <= jet.y + jet.h) {
          return {
            pushX: -28,
            pushY: 0,
            warningFlash: true,
            sfx: 'steam',
            statusBanner: 'ALPHYS: "C-cuidado com o vapor!"',
          };
        }
      }
    }
  }

  if (roomId === 'hotland_conveyor_puzzle' && !flags.hotlandConveyorSolved) {
    // Upper belt (y: 48..80) carries right -> gently pushes toward relay 1/3
    if (px >= 64 && px <= 304 && py >= 48 && py <= 82) {
      return { pushX: 38 * dt, pushY: 0, warningFlash: false, sfx: 'none' };
    }
    // Lower belt (y: 176..210) carries left -> rhythmic pushback loop!
    if (px >= 64 && px <= 304 && py >= 176 && py <= 212) {
      return { pushX: -38 * dt, pushY: 0, warningFlash: false, sfx: 'none' };
    }
  }

  if (roomId === 'hotland_security_gauntlet' && !flags.hlSecuritySolved && !flags.hlSecuritySensorOff) {
    const lx = getSecurityScannerX(t);
    if (Math.abs(px - lx) < 7 && py >= 66 && py <= 186) {
      return {
        pushX: -34,
        pushY: 0,
        warningFlash: true,
        sfx: 'zap',
        statusBanner: 'SENSOR ATIVO! Passe fora do feixe!',
      };
    }
  }

  return { pushX: 0, pushY: 0, warningFlash: false, sfx: 'none' };
}

/** Crisp in-world environmental visual layer for Hotland puzzles */
export function drawHotlandPuzzleOverlay(
  ctx: CanvasRenderingContext2D,
  roomId: string,
  flags: Record<string, unknown>,
  camX: number,
  camY: number,
  t: number,
): void {
  ctx.save();

  if (roomId === 'hotland_vent_corridor') {
    const solved = Boolean(flags.ventPuzzleSolved);
    for (const jet of VENT_CORRIDOR_JETS) {
      const sx = Math.round(jet.x - camX);
      const sy = Math.round(jet.y - camY);
      // Floor grate nozzles
      ctx.fillStyle = '#2d2438';
      ctx.fillRect(sx, sy - 4, jet.w, 6);
      ctx.fillRect(sx, sy + jet.h - 2, jet.w, 6);
      ctx.fillStyle = solved ? '#4ade80' : '#ff5566';
      ctx.fillRect(sx + jet.w / 2 - 2, sy - 2, 4, 2);

      // Subtle floor guide showing the steam shaft path
      ctx.fillStyle = solved ? 'rgba(74, 222, 128, 0.06)' : 'rgba(255, 110, 82, 0.08)';
      ctx.fillRect(sx + 2, sy, jet.w - 4, jet.h);
      ctx.strokeStyle = solved ? 'rgba(74, 222, 128, 0.2)' : 'rgba(255, 160, 110, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 2, sy, jet.w - 4, jet.h);

      if (solved) continue;
      const st = getSteamJetState(jet, t);
      if (st === 'warn') {
        const pulse = 0.25 + 0.45 * Math.abs(Math.sin(t * 22));
        ctx.fillStyle = `rgba(255, 196, 80, ${pulse})`;
        ctx.fillRect(sx + 2, sy, jet.w - 4, jet.h);
        ctx.strokeStyle = 'rgba(255, 228, 77, 0.85)';
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(sx + 2, sy, jet.w - 4, jet.h);
        ctx.setLineDash([]);
      } else if (st === 'active') {
        ctx.fillStyle = 'rgba(255, 244, 232, 0.65)';
        ctx.fillRect(sx, sy, jet.w, jet.h);
        ctx.fillStyle = 'rgba(255, 110, 82, 0.42)';
        ctx.fillRect(sx + 3, sy, jet.w - 6, jet.h);
        // Animated upward steam chevrons
        ctx.fillStyle = '#ffffff';
        const offset = Math.round((t * 140) % 16);
        for (let py = sy + offset; py < sy + jet.h; py += 16) {
          ctx.fillRect(sx + 4, py, jet.w - 8, 2);
        }
      }
    }
    ctx.restore();
    return;
  }

  if (roomId === 'hotland_box_puzzle') {
    const solved = Boolean(flags.hotlandBoxSolved);
    const step = Number(flags.hotlandBoxStep ?? 0);
    // Live dramatic pink/gold Mettaton stage spotlight sweep!
    const spotX = Math.round(160 + Math.sin(t * 1.4) * 58 - camX);
    const grad = ctx.createRadialGradient(spotX, 110 - camY, 4, spotX, 110 - camY, 56);
    grad.addColorStop(0, solved ? 'rgba(116, 255, 152, 0.24)' : 'rgba(255, 92, 200, 0.26)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(spotX - 60, 0, 120, 240);

    // Clear order beacon arrows above terminals (Esq -> Dir -> Cen)
    const nodes = [
      { idx: 0, x: 127, y: 84, done: solved || step >= 1, label: '1' },
      { idx: 2, x: 193, y: 120, done: solved || step >= 3, label: '3' },
      { idx: 1, x: 257, y: 84, done: solved || step >= 2, label: '2' },
    ];
    for (const n of nodes) {
      const nx = Math.round(n.x - camX);
      const ny = Math.round(n.y - camY - (n.done ? 0 : Math.abs(Math.sin(t * 5 + n.idx)) * 3));
      ctx.fillStyle = n.done ? '#4ade80' : '#ff66cc';
      ctx.fillRect(nx - 6, ny - 6, 12, 10);
      ctx.fillStyle = '#0b0612';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.done ? '✓' : n.label, nx, ny + 2);
    }

    // Mini diegetic TV Ratings gauge at top right
    const rating = solved ? 12400 : 8200 + step * 1150 + Math.round(Math.sin(t * 3) * 180);
    ctx.fillStyle = 'rgba(16, 8, 28, 0.85)';
    ctx.fillRect(222, 10, 88, 16);
    ctx.strokeStyle = '#ff66cc';
    ctx.lineWidth = 1;
    ctx.strokeRect(222, 10, 88, 16);
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`IBOPE: ${rating}`, 266, 21);
    ctx.restore();
    return;
  }

  if (roomId === 'hotland_conveyor_puzzle') {
    const solved = Boolean(flags.hotlandConveyorSolved);
    const mask = Number(flags.hotlandConveyorMask ?? 0);
    // Animated chevrons along upper (right) and lower (left) conveyor belts
    const drawBelt = (y: number, dir: 1 | -1) => {
      const by = Math.round(y - camY);
      const step = Math.round((t * 36) % 24) * dir;
      ctx.strokeStyle = solved ? 'rgba(74, 222, 128, 0.7)' : 'rgba(255, 196, 80, 0.8)';
      ctx.lineWidth = 2;
      for (let bx = 64; bx <= 304; bx += 24) {
        const ax = Math.round(((bx + step - 64 + 240) % 240) + 64 - camX);
        ctx.beginPath();
        ctx.moveTo(ax - 4 * dir, by - 4);
        ctx.lineTo(ax + 2 * dir, by);
        ctx.lineTo(ax - 4 * dir, by + 4);
        ctx.stroke();
      }
    };
    drawBelt(64, 1);
    drawBelt(192, -1);

    // Live glowing energy conduit pulses from the 3 relays to the gate
    const gateX = 328 - camX;
    const gateY = 128 - camY;
    const relays = [
      { x: 120 - camX, y: 60 - camY, on: solved || Boolean(mask & 1) },
      { x: 196 - camX, y: 120 - camY, on: solved || Boolean(mask & 2) },
      { x: 264 - camX, y: 184 - camY, on: solved || Boolean(mask & 4) },
    ];
    for (const rel of relays) {
      ctx.strokeStyle = rel.on ? 'rgba(92, 242, 255, 0.85)' : 'rgba(120, 90, 140, 0.35)';
      ctx.lineWidth = rel.on ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(rel.x, rel.y);
      ctx.lineTo(gateX, gateY);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (roomId === 'hotland_foundry_valves') {
    const solved = Boolean(flags.hlFoundryValvesSolved);
    const step = solved ? 4 : Number(flags.hlFoundryValveStep ?? 0);
    // Crisp live pressure dial mounted near top wall
    const cx = Math.round(160 - camX);
    const cy = Math.round(46 - camY);
    ctx.fillStyle = '#1b1126';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = solved ? '#4ade80' : '#ff9632';
    ctx.lineWidth = 2;
    ctx.stroke();
    const ang = -Math.PI * 0.85 + (step / 4) * Math.PI * 1.7 + Math.sin(t * 7) * (solved ? 0.02 : 0.08);
    ctx.strokeStyle = '#ff3b4d';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 10, cy + Math.sin(ang) * 10);
    ctx.stroke();
    ctx.fillStyle = '#ffe44d';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${step}/4`, cx, cy + 9);
    ctx.restore();
    return;
  }

  if (roomId === 'hotland_energy_grid') {
    const solved = Boolean(flags.hlEnergyGridSolved);
    const mask = Number(flags.hlEnergyNodesMask ?? 0);
    const pts = [
      { x: 119 - camX, y: 89 - camY, on: solved || Boolean(mask & 1) },
      { x: 207 - camX, y: 89 - camY, on: solved || Boolean(mask & 2) },
      { x: 119 - camX, y: 169 - camY, on: solved || Boolean(mask & 4) },
      { x: 207 - camX, y: 169 - camY, on: solved || Boolean(mask & 8) },
    ];
    const edges = [
      [0, 1],
      [1, 3],
      [0, 2],
      [2, 3],
    ];
    for (const [a, b] of edges) {
      const both = pts[a].on && pts[b].on;
      ctx.strokeStyle = both
        ? '#5cf2ff'
        : pts[a].on || pts[b].on
          ? 'rgba(255, 228, 77, 0.55)'
          : 'rgba(110, 82, 130, 0.45)';
      ctx.lineWidth = both ? 2.5 : 1.25;
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (roomId === 'hotland_security_gauntlet' && !flags.hlSecuritySolved && !flags.hlSecuritySensorOff) {
    const lx = Math.round(getSecurityScannerX(t) - camX);
    const topY = Math.round(64 - camY);
    const botY = Math.round(188 - camY);
    ctx.fillStyle = 'rgba(255, 42, 72, 0.25)';
    ctx.fillRect(lx - 6, topY, 12, botY - topY);
    ctx.fillStyle = '#ff384c';
    ctx.fillRect(lx - 1, topY, 2, botY - topY);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx - 3, topY - 4, 6, 4);
  }

  ctx.restore();
}
