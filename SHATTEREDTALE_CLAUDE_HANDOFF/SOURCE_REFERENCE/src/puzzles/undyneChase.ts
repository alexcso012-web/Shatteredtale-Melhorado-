/**
 * Mandatory, real-gameplay Undyne Chase Engine for Waterfall (segments 2/5 to 5/5).
 * Features:
 * - Physical Undyne pursuit trailing & closing in on Frisk across the room.
 * - Distinct escalating stage mechanics:
 *   2/5 Crystals: Aimed horizontal/vertical spears + echo-reed breather cover.
 *   3/5 Platforms: Shaking crumbling planks (0.60s warn -> 1.85s gap) + flank spears.
 *   4/5 Bridge: High-tempo spear bridge barrages with fair readable safe gaps.
 *   5/5 Ravine: Intense double-cross spears + falling crystal shards with ground targets.
 * - Clear 0.48-0.62s telegraphs, fair hitboxes, 0.78s hit invulnerability.
 * - Failing (reaching 0 HP) triggers the REAL death & SOUL-shattering Game Over!
 */

export type ChaseRoomId =
  | 'waterfall_chase_crystals'
  | 'waterfall_chase_platforms'
  | 'waterfall_chase_bridge'
  | 'waterfall_chase_ravine';

export interface ChaseSpear {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  warnTimer: number;
  warnMax: number;
  active: boolean;
  life: number;
  maxLife: number;
  kind: 'spear' | 'shard';
  color: string;
}

export interface CrumblePlank {
  x: number;
  y: number;
  w: number;
  h: number;
  state: 'solid' | 'shake' | 'gone';
  timer: number;
}

export interface UndyneChaseState {
  active: boolean;
  roomId: ChaseRoomId | '';
  elapsed: number;
  undyneX: number;
  undyneY: number;
  undyneFacing: 'right' | 'left' | 'down' | 'up';
  undynePhase: number;
  spawnCooldown: number;
  shardCooldown: number;
  invulnTimer: number;
  hurtFlash: number;
  nextSpearId: number;
  spears: ChaseSpear[];
  planks: CrumblePlank[];
  inSafeReed: boolean;
  shoutsTimer: number;
  currentShout: string;
  isGenocide: boolean;
}

export interface ChaseTickOutcome {
  damage: number;
  fellInPit: boolean;
  died: boolean;
  playSpearSfx: boolean;
  playHurtSfx: boolean;
  pushX: number;
  pushY: number;
}

export function isChaseRoomId(id: string): id is ChaseRoomId {
  return (
    id === 'waterfall_chase_crystals' ||
    id === 'waterfall_chase_platforms' ||
    id === 'waterfall_chase_bridge' ||
    id === 'waterfall_chase_ravine'
  );
}

export function createIdleChaseState(): UndyneChaseState {
  return {
    active: false,
    roomId: '',
    elapsed: 0,
    undyneX: -32,
    undyneY: 112,
    undyneFacing: 'right',
    undynePhase: 0,
    spawnCooldown: 0.9,
    shardCooldown: 1.5,
    invulnTimer: 0,
    hurtFlash: 0,
    nextSpearId: 1,
    spears: [],
    planks: [],
    inSafeReed: false,
    shoutsTimer: 0,
    currentShout: '',
    isGenocide: false,
  };
}

export function startChaseForRoom(
  roomId: ChaseRoomId,
  playerX: number,
  playerY: number,
  isGenocide: boolean,
): UndyneChaseState {
  const planks: CrumblePlank[] =
    roomId === 'waterfall_chase_platforms'
      ? [
          { x: 116, y: 102, w: 36, h: 48, state: 'solid', timer: 0 },
          { x: 184, y: 102, w: 36, h: 48, state: 'solid', timer: 0 },
          { x: 252, y: 102, w: 36, h: 48, state: 'solid', timer: 0 },
          { x: 320, y: 102, w: 36, h: 48, state: 'solid', timer: 0 },
        ]
      : [];

  const shout =
    roomId === 'waterfall_chase_crystals'
      ? isGenocide
        ? 'VOCÊ NÃO VAI FUGIR!'
        : 'PARE AÍ, HUMANA!!'
      : roomId === 'waterfall_chase_platforms'
        ? 'CUIDADO ONDE PISA!'
        : roomId === 'waterfall_chase_bridge'
          ? 'NGAHHH! AGORA!!'
          : 'FIM DA LINHA!!';

  return {
    active: true,
    roomId,
    elapsed: 0,
    undyneX: Math.max(-18, playerX - 96),
    undyneY: Math.max(58, Math.min(182, playerY)),
    undyneFacing: 'right',
    undynePhase: 0,
    spawnCooldown: roomId === 'waterfall_chase_bridge' ? 0.65 : 0.85,
    shardCooldown: 1.15,
    invulnTimer: 0.45, // brief fair grace moment on room entry
    hurtFlash: 0,
    nextSpearId: 1,
    spears: [],
    planks,
    inSafeReed: false,
    shoutsTimer: 2.1,
    currentShout: shout,
    isGenocide,
  };
}

/** Deterministic pseudo-random helper so test ticks remain reproducible */
function pseudo(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Pure simulation tick for Undyne's mandatory chase sequence.
 * Clamps dt <= 0.05s for collision fairness and avoids tunneling.
 */
export function stepUndyneChase(
  state: UndyneChaseState,
  playerX: number,
  playerY: number,
  playerHp: number,
  rawDt: number,
): ChaseTickOutcome {
  const out: ChaseTickOutcome = {
    damage: 0,
    fellInPit: false,
    died: false,
    playSpearSfx: false,
    playHurtSfx: false,
    pushX: 0,
    pushY: 0,
  };
  if (!state.active || !state.roomId) return out;

  const dt = Math.min(0.05, Math.max(0, rawDt));
  state.elapsed += dt;
  state.undynePhase += dt * (state.isGenocide ? 12.5 : 10.5);
  if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
  if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt);
  if (state.shoutsTimer > 0) state.shoutsTimer = Math.max(0, state.shoutsTimer - dt);

  const px = playerX + 8;
  const py = playerY + 10;

  // Echo reed breather spots in Crystals & Bridge slow spear lock slightly
  const reedSpots =
    state.roomId === 'waterfall_chase_crystals'
      ? [
          { x: 95, y: 74 },
          { x: 207, y: 174 },
        ]
      : state.roomId === 'waterfall_chase_bridge'
        ? [
            { x: 137, y: 81 },
            { x: 253, y: 177 },
          ]
        : [];
  state.inSafeReed = reedSpots.some((rd) => Math.hypot(px - rd.x, py - rd.y) < 19);

  // 1. Physical Undyne pursuit AI (fair trailing cap with steady pressure!)
  const dx = px - (state.undyneX + 8);
  const dy = py - (state.undyneY + 10);
  const dist = Math.hypot(dx, dy) || 1;
  const baseSpeed =
    state.roomId === 'waterfall_chase_ravine'
      ? state.isGenocide
        ? 68
        : 60
      : state.roomId === 'waterfall_chase_bridge'
        ? state.isGenocide
          ? 64
          : 56
        : state.isGenocide
          ? 58
          : 49;

  // Slight elastic ramp so she keeps tension high without impossible warp-tackling
  const pursueSpeed = state.inSafeReed ? baseSpeed * 0.45 : baseSpeed + (dist > 140 ? 20 : 0);
  state.undyneX += (dx / dist) * pursueSpeed * dt;
  state.undyneY += (dy / dist) * pursueSpeed * 0.85 * dt;
  state.undyneFacing = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';

  // Physical tackle hit if Undyne catches Frisk!
  if (dist < 16 && state.invulnTimer <= 0) {
    const tackleDmg = state.isGenocide ? 8 : 6;
    out.damage += tackleDmg;
    out.playHurtSfx = true;
    out.pushX = (dx / dist) * 20;
    out.pushY = (dy / dist) * 14;
    state.invulnTimer = 0.85;
    state.hurtFlash = 0.24;
  }

  // 2. Stage-specific spear barrage spawning
  state.spawnCooldown -= dt;
  if (state.spawnCooldown <= 0 && !state.inSafeReed) {
    const speedMult = state.isGenocide ? 1.18 : 1.0;
    const col = state.isGenocide ? '#ff3b5c' : '#5cf2ff';
    const warnTime = state.isGenocide ? 0.46 : 0.56;
    const id = state.nextSpearId++;

    if (state.roomId === 'waterfall_chase_crystals') {
      const ang = Math.atan2(dy, dx);
      state.spears.push({
        id,
        x: state.undyneX + 10,
        y: state.undyneY + 10,
        vx: Math.cos(ang) * 138 * speedMult,
        vy: Math.sin(ang) * 138 * speedMult,
        warnTimer: warnTime,
        warnMax: warnTime,
        active: false,
        life: 0,
        maxLife: 3.1,
        kind: 'spear',
        color: col,
      });
      state.spawnCooldown = state.isGenocide ? 0.92 : 1.18;
    } else if (state.roomId === 'waterfall_chase_platforms') {
      // Diagonal flanking spear from above or below
      const topSide = id % 2 === 0;
      const sx = Math.min(410, px + 88 + (pseudo(id) - 0.5) * 40);
      const sy = topSide ? 32 : 216;
      const ang = Math.atan2(py - sy, px - sx);
      state.spears.push({
        id,
        x: sx,
        y: sy,
        vx: Math.cos(ang) * 132 * speedMult,
        vy: Math.sin(ang) * 132 * speedMult,
        warnTimer: warnTime + 0.04,
        warnMax: warnTime + 0.04,
        active: false,
        life: 0,
        maxLife: 2.9,
        kind: 'spear',
        color: col,
      });
      state.spawnCooldown = state.isGenocide ? 0.86 : 1.08;
    } else if (state.roomId === 'waterfall_chase_bridge') {
      // Iconic spear bridge volley: sweeping vertical lance + aimed horizontal chase spear
      const isVertical = id % 2 === 0;
      if (isVertical) {
        const sx = Math.max(40, Math.min(436, px + (pseudo(id + 3) - 0.35) * 90));
        state.spears.push({
          id,
          x: sx,
          y: 26,
          vx: 0,
          vy: 158 * speedMult,
          warnTimer: warnTime,
          warnMax: warnTime,
          active: false,
          life: 0,
          maxLife: 2.2,
          kind: 'spear',
          color: col,
        });
      } else {
        const ang = Math.atan2(dy, dx);
        state.spears.push({
          id,
          x: state.undyneX + 10,
          y: state.undyneY + 10,
          vx: Math.cos(ang) * 155 * speedMult,
          vy: Math.sin(ang) * 155 * speedMult,
          warnTimer: warnTime - 0.04,
          warnMax: warnTime - 0.04,
          active: false,
          life: 0,
          maxLife: 2.6,
          kind: 'spear',
          color: col,
        });
      }
      state.spawnCooldown = state.isGenocide ? 0.68 : 0.86;
    } else {
      // Ravine climax: fierce cross-fire from Undyne + ahead flank
      const ang = Math.atan2(dy, dx);
      state.spears.push({
        id,
        x: state.undyneX + 10,
        y: state.undyneY + 10,
        vx: Math.cos(ang) * 162 * speedMult,
        vy: Math.sin(ang) * 162 * speedMult,
        warnTimer: warnTime - 0.05,
        warnMax: warnTime - 0.05,
        active: false,
        life: 0,
        maxLife: 2.8,
        kind: 'spear',
        color: col,
      });
      state.spawnCooldown = state.isGenocide ? 0.72 : 0.92;
    }
    out.playSpearSfx = true;
  }

  // Falling crystal shards in Ravine (5/5)
  if (state.roomId === 'waterfall_chase_ravine') {
    state.shardCooldown -= dt;
    if (state.shardCooldown <= 0) {
      const id = state.nextSpearId++;
      const tx = Math.max(48, Math.min(410, px + 36 + (pseudo(id * 7) - 0.5) * 90));
      const ty = Math.max(66, Math.min(182, py + (pseudo(id * 11) - 0.5) * 64));
      state.spears.push({
        id,
        x: tx,
        y: ty,
        vx: 0,
        vy: 0,
        warnTimer: 0.62,
        warnMax: 0.62,
        active: false,
        life: 0,
        maxLife: 0.95,
        kind: 'shard',
        color: '#b8e8ff',
      });
      state.shardCooldown = state.isGenocide ? 1.05 : 1.38;
    }
  }

  // 3. Crumbling planks in Platforms (3/5)
  for (const plank of state.planks) {
    const inside = px >= plank.x && px <= plank.x + plank.w && py >= plank.y && py <= plank.y + plank.h;
    if (plank.state === 'solid' && inside) {
      plank.state = 'shake';
      plank.timer = 0.6;
    } else if (plank.state === 'shake') {
      plank.timer -= dt;
      if (plank.timer <= 0) {
        plank.state = 'gone';
        plank.timer = 1.85;
      }
    } else if (plank.state === 'gone') {
      plank.timer -= dt;
      if (inside && state.invulnTimer <= 0) {
        out.damage += state.isGenocide ? 7 : 5;
        out.fellInPit = true;
        out.playHurtSfx = true;
        out.pushX = -22;
        state.invulnTimer = 0.85;
        state.hurtFlash = 0.28;
      }
      if (plank.timer <= 0) {
        plank.state = 'solid';
      }
    }
  }

  // 4. Advance & collide active spears / crystal shards
  const kept: ChaseSpear[] = [];
  for (const sp of state.spears) {
    if (!sp.active) {
      sp.warnTimer -= dt;
      if (sp.warnTimer <= 0) sp.active = true;
      kept.push(sp);
      continue;
    }

    sp.life += dt;
    if (sp.life >= sp.maxLife) continue;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;

    if (sp.kind === 'spear') {
      const hitDist = Math.hypot(px - sp.x, py - sp.y);
      if (hitDist < 9 && state.invulnTimer <= 0) {
        out.damage += state.isGenocide ? 7 : 5;
        out.playHurtSfx = true;
        state.invulnTimer = 0.78;
        state.hurtFlash = 0.22;
        continue;
      }
    } else {
      // Crystal shard strikes during first 0.24s after warn finishes
      if (sp.life < 0.24 && Math.hypot(px - sp.x, py - sp.y) < 13 && state.invulnTimer <= 0) {
        out.damage += state.isGenocide ? 7 : 5;
        out.playHurtSfx = true;
        state.invulnTimer = 0.8;
        state.hurtFlash = 0.24;
      }
    }
    kept.push(sp);
  }
  state.spears = kept;

  if (out.damage > 0 && playerHp - out.damage <= 0) {
    out.died = true;
  }
  return out;
}

/** Crisp in-world renderer for Undyne's pursuit, telegraphs, spears, planks & compact chase HP strip */
export function drawUndyneChaseOverlay(
  ctx: CanvasRenderingContext2D,
  state: UndyneChaseState,
  camX: number,
  camY: number,
  playerHp: number,
  playerMaxHp: number,
  t: number,
): void {
  if (!state.active) return;
  const vis = (window as unknown as {
    __ST_VISUALS__?: {
      drawOverworldChar?: (
        c: CanvasRenderingContext2D,
        id: string,
        x: number,
        y: number,
        dir: string,
        phase: number,
        time: number,
      ) => boolean;
    };
  }).__ST_VISUALS__;

  ctx.save();

  // 1. Crumbling wooden planks
  for (const plank of state.planks) {
    const px = Math.round(plank.x - camX);
    const py = Math.round(plank.y - camY);
    if (plank.state === 'gone') {
      ctx.fillStyle = 'rgba(8, 12, 24, 0.86)';
      ctx.fillRect(px, py, plank.w, plank.h);
      ctx.strokeStyle = 'rgba(92, 242, 255, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 1, py + 1, plank.w - 2, plank.h - 2);
    } else if (plank.state === 'shake') {
      const shx = Math.round(Math.sin(t * 48) * 2);
      ctx.fillStyle = '#9a5a2c';
      ctx.fillRect(px + shx, py, plank.w, plank.h);
      ctx.fillStyle = 'rgba(255, 228, 77, 0.35)';
      ctx.fillRect(px + shx, py, plank.w, plank.h);
      ctx.strokeStyle = '#ff6b4a';
      ctx.strokeRect(px + shx, py, plank.w, plank.h);
    } else {
      ctx.fillStyle = '#6f4024';
      ctx.fillRect(px, py, plank.w, plank.h);
      ctx.fillStyle = '#8b532f';
      for (let ly = py + 4; ly < py + plank.h; ly += 8) {
        ctx.fillRect(px + 2, ly, plank.w - 4, 4);
      }
    }
  }

  // 2. Telegraphs & flying spears / falling crystal shards
  for (const sp of state.spears) {
    const sx = Math.round(sp.x - camX);
    const sy = Math.round(sp.y - camY);
    if (sp.kind === 'spear') {
      const ang = Math.atan2(sp.vy, sp.vx);
      if (!sp.active) {
        const frac = 1 - Math.max(0, sp.warnTimer / sp.warnMax);
        ctx.save();
        ctx.globalAlpha = 0.35 + frac * 0.55;
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = frac > 0.72 ? 2 : 1;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang) * 180, sy + Math.sin(ang) * 180);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang);
        // Outer glow
        ctx.fillStyle = `${sp.color}55`;
        ctx.fillRect(-10, -4, 22, 8);
        // Shaft & razor spearhead
        ctx.fillStyle = sp.color;
        ctx.fillRect(-9, -1.5, 16, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, -3, 5, 6);
        ctx.fillRect(9, -1, 4, 2);
        ctx.restore();
      }
    } else {
      // Crystal shard ground telegraph -> sharp smash burst
      if (!sp.active) {
        const frac = 1 - Math.max(0, sp.warnTimer / sp.warnMax);
        const rad = Math.round(14 - frac * 5);
        ctx.strokeStyle = frac > 0.7 ? '#ff4d6d' : '#b8e8ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const fade = Math.max(0, 1 - sp.life / 0.35);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#eef8ff';
        ctx.fillRect(sx - 5, sy - 10, 10, 14);
        ctx.fillStyle = '#5cf2ff';
        ctx.fillRect(sx - 9, sy - 2, 18, 4);
        ctx.restore();
      }
    }
  }

  // 3. Undyne physically chasing with menacing spear trail!
  const ux = Math.round(state.undyneX - camX);
  const uy = Math.round(state.undyneY - camY);
  const eyeCol = state.isGenocide ? '#ff2a4d' : '#ffe44d';
  const aura = ctx.createRadialGradient(ux + 8, uy + 10, 2, ux + 8, uy + 10, 18);
  aura.addColorStop(0, state.isGenocide ? 'rgba(255,42,77,0.42)' : 'rgba(92,242,255,0.34)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(ux - 12, uy - 10, 40, 40);

  if (vis?.drawOverworldChar) {
    vis.drawOverworldChar(ctx, 'undyne', ux + 8, uy + 18, state.undyneFacing, state.undynePhase, t);
  } else {
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(ux + 2, uy + 2, 12, 18);
  }
  // Fierce glowing chase eye flare aligned to Undyne's visor/eye
  ctx.fillStyle = eyeCol;
  ctx.fillRect(ux + 10, uy + 3, 2, 2);

  // Brief shout bubble positioned clearly ABOVE Undyne so it never covers Frisk
  if (state.shoutsTimer > 0 && state.currentShout) {
    const bx = Math.max(4, Math.min(216, ux - 40));
    const by = Math.max(34, uy - 24);
    ctx.fillStyle = 'rgba(12, 6, 20, 0.92)';
    ctx.fillRect(bx, by, 96, 13);
    ctx.strokeStyle = eyeCol;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, 96, 13);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.currentShout, bx + 48, by + 9);
  }

  // 4. Hit flash screen vignette
  if (state.hurtFlash > 0) {
    ctx.fillStyle = `rgba(255, 34, 51, ${state.hurtFlash * 1.3})`;
    ctx.fillRect(0, 0, 320, 240);
  }

  // 5. Compact diegetic Chase HP strip (top-left) so player feels real stakes!
  const safeMax = Math.max(1, playerMaxHp);
  const ratio = Math.max(0, Math.min(1, playerHp / safeMax));
  ctx.fillStyle = 'rgba(12, 6, 20, 0.88)';
  ctx.fillRect(8, 8, 126, 22);
  ctx.strokeStyle = state.isGenocide ? '#ff3b5c' : '#5cf2ff';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(8, 8, 126, 22);
  ctx.fillStyle = state.inSafeReed ? '#4ade80' : '#ff5566';
  ctx.font = 'bold 6px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.inSafeReed ? 'COBERTURA' : 'PERSEGUIÇÃO', 14, 16);
  ctx.fillStyle = '#781d26';
  ctx.fillRect(14, 19, 68, 6);
  ctx.fillStyle = ratio > 0.35 ? '#ffe44d' : '#ff384c';
  ctx.fillRect(14, 19, Math.round(68 * ratio), 6);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 7px monospace';
  ctx.fillText(`${Math.max(0, playerHp)}/${playerMaxHp}`, 88, 25);

  ctx.restore();
}
