/**
 * Purely VISUAL battle presentation polish for Shatteredtale V6.0.
 * Adds floating pixel damage/heal/miss numbers, slash spark bursts,
 * subtle heavy-hit micro-shake, and mood-themed ambient arena particles.
 * ZERO modifications to damage, HP, hitboxes, timings, difficulty, rounds,
 * or Blue's Genocide battle (difficulty, 26 rounds, V5.9 dialogue variation untouched!).
 */
import type { ArenaMoodParticle, BattleFloatText, EvoV60State, SlashSpark } from './types';

function pickArenaPalette(enemyId: string, isGenocide: boolean): { color: string; alt: string; vy: number } {
  if (enemyId === 'blue_boss') {
    return isGenocide
      ? { color: '#58b8ff', alt: '#ffe480', vy: -12 }
      : { color: '#78d4ff', alt: '#ffffff', vy: -8 };
  }
  if (enemyId === 'zack_boss') return { color: '#ff5252', alt: '#ffe078', vy: -14 };
  if (enemyId === 'undyne_boss') return { color: '#42e8ff', alt: '#b0ffff', vy: -11 };
  if (enemyId === 'toriel_boss') return { color: '#ffaa55', alt: '#ffe899', vy: -10 };
  if (enemyId === 'asgore_boss') return { color: '#ff7033', alt: '#ffd266', vy: -13 };
  if (enemyId === 'mettaton_boss' || enemyId === 'mettaton_neo') return { color: '#ff66cc', alt: '#78f5ff', vy: -9 };
  if (enemyId === 'muffet_boss') return { color: '#d078ff', alt: '#ffd8ff', vy: -7 };
  if (enemyId === 'flowey_tutorial' || enemyId === 'omega_flowey_boss') return { color: '#ffe455', alt: '#ff6688', vy: -12 };
  if (enemyId === 'asriel_boss') return { color: '#fff2ff', alt: '#80f5ff', vy: -15 };
  return { color: isGenocide ? '#ff6678' : '#b898e8', alt: '#ffffff', vy: -7 };
}

export function createArenaParticles(count = 14): ArenaMoodParticle[] {
  const out: ArenaMoodParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    out.push({
      x: (i * 29 + 14) % 320,
      y: (i * 19 + 8) % 130,
      vx: Math.sin(i * 1.3) * 6,
      vy: -6 - (i % 4) * 3,
      size: i % 4 === 0 ? 2 : 1,
      phase: i * 0.7,
      alpha: 0.22 + (i % 3) * 0.08,
    });
  }
  return out;
}

export function spawnBattleFloat(
  state: EvoV60State,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
): void {
  const item: BattleFloatText = {
    text,
    x,
    y,
    vx: (Math.random() - 0.5) * 10,
    vy: -38,
    color,
    age: 0,
    maxAge: 0.85,
    scale,
  };
  state.battleFloats.push(item);
  if (state.battleFloats.length > 16) {
    state.battleFloats.splice(0, state.battleFloats.length - 16);
  }
}

export function spawnSlashSparks(
  state: EvoV60State,
  x: number,
  y: number,
  color = '#ffe878',
  count = 10,
): void {
  const cap = Math.max(0, Math.min(20, count));
  for (let i = 0; i < cap; i += 1) {
    const ang = (Math.PI * 2 * i) / cap + (Math.random() - 0.5) * 0.35;
    const spd = 28 + Math.random() * 44;
    const sp: SlashSpark = {
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      color: i % 3 === 0 ? '#ffffff' : color,
      age: 0,
      maxAge: 0.28 + Math.random() * 0.14,
      size: i % 4 === 0 ? 2 : 1.5,
    };
    state.slashSparks.push(sp);
  }
  if (state.slashSparks.length > 48) {
    state.slashSparks.splice(0, state.slashSparks.length - 48);
  }
}

export function observeBattleSnapshot(
  state: EvoV60State,
  enemyId: string,
  playerHp: number,
  enemyHp: number,
  soulX: number,
  soulY: number,
): { playerTookHit: boolean; playerHealed: boolean; heavyHit: boolean; deltaPlayer: number; deltaEnemy: number } {
  let playerTookHit = false;
  let playerHealed = false;
  let heavyHit = false;
  let deltaPlayer = 0;
  let deltaEnemy = 0;

  if (state.lastEnemyId !== enemyId) {
    state.lastEnemyId = enemyId;
    state.lastPlayerHp = playerHp;
    state.lastEnemyHp = enemyHp;
    state.battleFloats = [];
    state.slashSparks = [];
    return { playerTookHit, playerHealed, heavyHit, deltaPlayer, deltaEnemy };
  }

  if (state.lastPlayerHp !== null && playerHp !== state.lastPlayerHp) {
    deltaPlayer = playerHp - state.lastPlayerHp;
    if (deltaPlayer < 0) {
      playerTookHit = true;
      const dmg = Math.abs(deltaPlayer);
      heavyHit = dmg >= 15;
      spawnBattleFloat(state, `-${dmg}`, soulX, soulY - 12, '#ff5266', heavyHit ? 1.15 : 1);
      spawnSlashSparks(state, soulX, soulY, '#ff4455', heavyHit ? 10 : 6);
      state.hitShakeTimer = heavyHit ? 0.18 : 0.1;
      state.hitShakeAmp = heavyHit ? 2.5 : 1.4;
    } else if (deltaPlayer > 0) {
      playerHealed = true;
      spawnBattleFloat(state, `+${deltaPlayer}`, soulX, soulY - 14, '#7dff9a', 1);
    }
  }

  if (state.lastEnemyHp !== null && enemyHp < state.lastEnemyHp) {
    deltaEnemy = state.lastEnemyHp - enemyHp;
    // Blue Genocide dodges attacks cleanly; only spawn impact burst when actual HP changed
    if (deltaEnemy > 0) {
      spawnSlashSparks(state, 160, 56, '#ffe878', 12);
      state.hitShakeTimer = 0.14;
      state.hitShakeAmp = deltaEnemy >= 60 ? 2.4 : 1.2;
    }
  }

  state.lastPlayerHp = playerHp;
  state.lastEnemyHp = enemyHp;
  return { playerTookHit, playerHealed, heavyHit, deltaPlayer, deltaEnemy };
}

export function tickBattleJuice(state: EvoV60State, dt: number, enemyId: string, isGenocide: boolean): void {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const seedKey = `${enemyId}:${isGenocide ? 'g' : 'p'}`;
  if (state.arenaSeedKey !== seedKey) {
    state.arenaParticles = createArenaParticles(14);
    state.arenaSeedKey = seedKey;
  }

  const pal = pickArenaPalette(enemyId, isGenocide);
  for (const p of state.arenaParticles) {
    p.x += p.vx * safeDt;
    p.y += pal.vy * safeDt;
    p.phase += safeDt * 2.8;
    if (p.y < -4) {
      p.y = 132;
      p.x = (p.x + 73) % 320;
    }
    if (p.x < -4) p.x += 328;
    if (p.x > 324) p.x -= 328;
  }

  for (let i = state.battleFloats.length - 1; i >= 0; i -= 1) {
    const f = state.battleFloats[i];
    f.age += safeDt;
    f.x += f.vx * safeDt;
    f.y += f.vy * safeDt;
    f.vy *= 0.91;
    if (f.age >= f.maxAge) state.battleFloats.splice(i, 1);
  }

  for (let i = state.slashSparks.length - 1; i >= 0; i -= 1) {
    const s = state.slashSparks[i];
    s.age += safeDt;
    s.x += s.vx * safeDt;
    s.y += s.vy * safeDt;
    s.vx *= 0.92;
    s.vy *= 0.92;
    if (s.age >= s.maxAge) state.slashSparks.splice(i, 1);
  }

  if (state.hitShakeTimer > 0) {
    state.hitShakeTimer = Math.max(0, state.hitShakeTimer - safeDt);
  }
}

export function drawArenaMoodParticles(
  ctx: CanvasRenderingContext2D,
  state: EvoV60State,
  enemyId: string,
  isGenocide: boolean,
): void {
  if (state.arenaParticles.length === 0) return;
  const pal = pickArenaPalette(enemyId, isGenocide);
  ctx.save();
  for (let i = 0; i < state.arenaParticles.length; i += 1) {
    const p = state.arenaParticles[i];
    const pulse = 0.55 + 0.45 * Math.sin(p.phase);
    ctx.globalAlpha = Math.max(0.06, Math.min(0.42, p.alpha * pulse));
    ctx.fillStyle = i % 3 === 0 ? pal.alt : pal.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.restore();
}

export function drawBattleJuiceOverlay(ctx: CanvasRenderingContext2D, state: EvoV60State): void {
  if (state.slashSparks.length === 0 && state.battleFloats.length === 0) return;
  ctx.save();
  for (const s of state.slashSparks) {
    const k = Math.max(0, 1 - s.age / s.maxAge);
    ctx.globalAlpha = k;
    ctx.fillStyle = s.color;
    const sz = Math.max(1, Math.round(s.size * (0.4 + 0.6 * k)));
    ctx.fillRect(Math.round(s.x), Math.round(s.y), sz, sz);
  }
  ctx.textAlign = 'center';
  for (const f of state.battleFloats) {
    const k = Math.max(0, 1 - f.age / f.maxAge);
    ctx.globalAlpha = Math.min(1, k * 1.4);
    const size = Math.round(9 * f.scale);
    ctx.font = `bold ${size}px monospace`;
    const fx = Math.round(f.x);
    const fy = Math.round(f.y);
    ctx.fillStyle = '#08050d';
    ctx.fillText(f.text, fx - 1, fy);
    ctx.fillText(f.text, fx + 1, fy);
    ctx.fillText(f.text, fx, fy - 1);
    ctx.fillText(f.text, fx, fy + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, fx, fy);
  }
  ctx.restore();
}

export function clearBattleJuice(state: EvoV60State): void {
  state.battleFloats = [];
  state.slashSparks = [];
  state.hitShakeTimer = 0;
  state.lastEnemyId = '';
  state.lastPlayerHp = null;
  state.lastEnemyHp = null;
}
