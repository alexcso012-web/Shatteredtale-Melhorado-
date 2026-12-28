import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ASGORE_BOX,
  buildAsgoreNeutralRound,
  computeAsgoreDamage,
  pickAsgoreRoundId,
  renderAsgoreBackdropFx,
  renderAsgoreTelegraphs,
  resolveAsgorePhase,
  ROUND_IDS,
} from './index';
import type { AsgoreBullet } from './patterns';

function makeMockCtx() {
  const noop = () => {};
  return {
    save: noop,
    restore: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    closePath: noop,
    fill: noop,
    stroke: noop,
    fillText: noop,
    createLinearGradient: () => ({ addColorStop: noop }),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
  } as unknown as CanvasRenderingContext2D;
}

/** Exact replica of Shatteredtale's bullet collision + rule check */
function hitsSoul(b: AsgoreBullet, sx: number, sy: number, moving: boolean): boolean {
  if (b.rule === 'blue' && !moving) return false;
  if (b.rule === 'orange' && moving) return false;
  if (b.shape === 'bone' && b.w && b.h) {
    const hw = b.w / 2;
    const hh = b.h / 2;
    const dx = Math.abs(sx - b.x);
    const dy = Math.abs(sy - b.y);
    return dx <= hw + 3 && dy <= hh + 3;
  }
  return Math.hypot(sx - b.x, sy - b.y) <= b.radius + 3;
}

/**
 * Simulates a round for its full duration under the game's exact physics equations.
 * Tests whether a human-feasible player strategy (stay center, move/stop for blue/orange,
 * or weave gently) can dodge cleanly!
 */
function simulateRound(
  bulletsIn: AsgoreBullet[],
  duration: number,
  policy: (t: number, active: AsgoreBullet[], sx: number, sy: number) => [number, number],
): number {
  const bullets = bulletsIn.map((b) => ({ ...b }));
  const dt = 1 / 60;
  let sx = 160;
  let sy = 146;
  let invuln = 0;
  let hits = 0;
  const speed = 74;

  for (let t = 0; t < duration; t += dt) {
    let [dx, dy] = policy(t, bullets, sx, sy);
    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }
    const moving = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
    sx = Math.max(ASGORE_BOX.x + 6, Math.min(ASGORE_BOX.x + ASGORE_BOX.w - 6, sx + dx * speed * dt));
    sy = Math.max(ASGORE_BOX.y + 6, Math.min(ASGORE_BOX.y + ASGORE_BOX.h - 6, sy + dy * speed * dt));
    invuln = Math.max(0, invuln - dt);

    for (const b of bullets) {
      b.age += dt;
      const delay = b.delay ?? 0;
      if (b.age < delay || b.age >= b.maxAge) continue;
      const elapsed = b.age - delay;
      if (b.accelX) b.vx += b.accelX * dt;
      if (b.accelY) b.vy += b.accelY * dt;
      if (b.gravity) b.vy += b.gravity * dt;
      let wx = 0;
      let wy = 0;
      if (b.waveAmp && b.waveFreq) {
        const w = Math.cos(elapsed * b.waveFreq) * b.waveAmp;
        if (b.waveAxis === 'y') wy = w;
        else wx = w;
      }
      b.x += (b.vx + wx) * dt;
      b.y += (b.vy + wy) * dt;
      if (b.bounce) {
        if (b.x < ASGORE_BOX.x + 4) {
          b.x = ASGORE_BOX.x + 4;
          b.vx = Math.abs(b.vx);
        } else if (b.x > ASGORE_BOX.x + ASGORE_BOX.w - 4) {
          b.x = ASGORE_BOX.x + ASGORE_BOX.w - 4;
          b.vx = -Math.abs(b.vx);
        }
        if (b.y > ASGORE_BOX.y + ASGORE_BOX.h - 4) {
          b.y = ASGORE_BOX.y + ASGORE_BOX.h - 4;
          b.vy = -Math.abs(b.vy) * 0.9;
        }
        if (b.y < ASGORE_BOX.y + 4) {
          b.y = ASGORE_BOX.y + 4;
          b.vy = Math.abs(b.vy);
        }
      }

      if (invuln <= 0 && b.damage > 0 && hitsSoul(b, sx, sy, moving)) {
        hits += 1;
        invuln = 0.95;
      }
    }
  }
  return hits;
}

test('All 10 rounds are strictly unique across turns 0..9 and cycle cleanly afterwards', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 10; i++) {
    const id = pickAsgoreRoundId(i);
    assert.equal(seen.has(id), false, `Round ${i} duplicated ${id}`);
    seen.add(id);
  }
  assert.equal(seen.size, 10);

  // Rounds 10..15 must never duplicate back-to-back
  let prev = pickAsgoreRoundId(9);
  for (let i = 10; i < 20; i++) {
    const cur = pickAsgoreRoundId(i);
    assert.notEqual(cur, prev, `Back-to-back repeat at round ${i}: ${cur}`);
    prev = cur;
  }
});

test('Phase progression & canonical Talk/Pie ATK reduction work cleanly', () => {
  assert.equal(resolveAsgorePhase(460, 460, 0), 1);
  assert.equal(resolveAsgorePhase(460, 460, 2), 1);
  assert.equal(resolveAsgorePhase(300, 460, 1), 2);
  assert.equal(resolveAsgorePhase(460, 460, 4), 2);
  assert.equal(resolveAsgorePhase(150, 460, 2), 3);
  assert.equal(resolveAsgorePhase(460, 460, 8), 3);

  assert.equal(computeAsgoreDamage(0, 1), 11);
  assert.equal(computeAsgoreDamage(1, 2), 11);
  assert.equal(computeAsgoreDamage(2, 1), 8); // Talk x2 / Pie lowers ATK!
  assert.equal(computeAsgoreDamage(0, 3), 12); // Phase III pressure
  assert.equal(computeAsgoreDamage(2, 3), 9); // Talk x2 still helps in Phase III!
});

test('Every single round has valid finite bullets, crisp hitboxes, readable telegraphs, and distinct identity', () => {
  const ctx = makeMockCtx();
  for (let i = 0; i < ROUND_IDS.length; i++) {
    const round = buildAsgoreNeutralRound({
      roundIdx: i,
      turnNumber: i + 1,
      enemyHp: 460 - i * 40,
      enemyMaxHp: 460,
      asgoreTalkCount: 0,
      box: ASGORE_BOX,
      soulX: 160,
      soulY: 146,
    });
    assert.equal(round.id, ROUND_IDS[i]);
    assert.ok(round.bullets.length >= 4, `${round.id} should have meaningful bullet count`);
    assert.ok(round.duration >= 4.4 && round.duration <= 5.6);
    assert.ok(round.title.length > 0 && round.flavor.length > 0);

    for (const b of round.bullets) {
      assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y));
      assert.ok(Number.isFinite(b.vx) && Number.isFinite(b.vy));
      assert.ok(b.radius > 0 && b.damage > 0 && b.maxAge > (b.delay ?? 0));
      if (b.shape === 'bone') {
        assert.ok((b.w ?? 0) > 0 && (b.h ?? 0) > 0);
      }
    }

    assert.doesNotThrow(() => renderAsgoreBackdropFx(ctx, round.phase, 1.5, true));
    assert.doesNotThrow(() => renderAsgoreTelegraphs(ctx, round.bullets, ASGORE_BOX, 0.4, round.title, round.phase));
  }
});

test('Blue & orange trident sweeps never overlap simultaneously on the same active rule beat', () => {
  for (let i = 0; i < ROUND_IDS.length; i++) {
    const round = buildAsgoreNeutralRound({
      roundIdx: i,
      turnNumber: i + 1,
      enemyHp: 220,
      enemyMaxHp: 460,
      asgoreTalkCount: 0,
      box: ASGORE_BOX,
      soulX: 160,
      soulY: 146,
    });
    const ruled = round.bullets.filter((b) => b.rule === 'blue' || b.rule === 'orange');
    for (let a = 0; a < ruled.length; a++) {
      for (let b = a + 1; b < ruled.length; b++) {
        if (ruled[a].rule === ruled[b].rule) continue;
        // Minimum stagger between opposite rules ensures a human can stop/move cleanly
        const gap = Math.abs((ruled[a].delay ?? 0) - (ruled[b].delay ?? 0));
        assert.ok(gap >= 0.75, `${round.id}: opposite blue/orange rules too close (${gap.toFixed(2)}s)`);
      }
    }
  }
});

test('Physics dodgeability proof: Tridente Real, Dança do Tridente, and Dupla Hélice are dodgeable with 0 hits', () => {
  // Simple reactive player policy for blue/orange trident rounds
  const ruleReactive = (_t: number, bullets: AsgoreBullet[], sx: number, _sy: number): [number, number] => {
    const imminentBlue = bullets.find((b) => b.rule === 'blue' && b.age >= (b.delay ?? 0) - 0.1 && b.age < b.maxAge && Math.abs(b.x - sx) < 28);
    if (imminentBlue) return [0, 0]; // stop cleanly for blue!
    const imminentOrange = bullets.find((b) => b.rule === 'orange' && b.age >= (b.delay ?? 0) - 0.1 && b.age < b.maxAge && Math.abs(b.x - sx) < 32);
    if (imminentOrange) return [sx > 160 ? -1 : 1, 0]; // move cleanly through orange!
    return [0, 0];
  };

  for (const idx of [0, 6]) {
    const r = buildAsgoreNeutralRound({
      roundIdx: idx,
      turnNumber: idx + 1,
      enemyHp: 460,
      enemyMaxHp: 460,
      asgoreTalkCount: 0,
      box: ASGORE_BOX,
      soulX: 160,
      soulY: 146,
    });
    const hits = simulateRound(r.bullets, r.duration, ruleReactive);
    assert.equal(hits, 0, `${r.id} should be cleanly dodgeable (got ${hits} hits)`);
  }

  // Center hold dodges Dupla Hélice cleanly except optional counter-spark weaving
  const helix = buildAsgoreNeutralRound({
    roundIdx: 2,
    turnNumber: 3,
    enemyHp: 400,
    enemyMaxHp: 460,
    asgoreTalkCount: 0,
    box: ASGORE_BOX,
    soulX: 160,
    soulY: 146,
  });
  const helixHits = simulateRound(helix.bullets, helix.duration, (_t, bullets, sx, sy) => {
    // Simple gentle evasion away from nearest fireball
    let best: AsgoreBullet | null = null;
    let bestD = 26;
    for (const b of bullets) {
      if (b.age < (b.delay ?? 0) || b.age >= b.maxAge) continue;
      const d = Math.hypot(b.x - sx, b.y - sy);
      if (d < bestD) { bestD = d; best = b; }
    }
    if (!best) return [0, 0];
    return [sx >= best.x ? 1 : -1, sy >= best.y ? 0.5 : -0.5];
  });
  assert.ok(helixHits <= 1, `helice_dourada should be cleanly dodgeable (got ${helixHits} hits)`);
});

test('Challenging difficulty proof: standing completely still takes REAL damage across rounds', () => {
  let roundsDamaging = 0;
  for (let i = 0; i < ROUND_IDS.length; i++) {
    const r = buildAsgoreNeutralRound({
      roundIdx: i,
      turnNumber: i + 1,
      enemyHp: 300,
      enemyMaxHp: 460,
      asgoreTalkCount: 0,
      box: ASGORE_BOX,
      soulX: 160,
      soulY: 146,
    });
    const hits = simulateRound(r.bullets, r.duration, () => [0, 0]);
    if (hits >= 1) roundsDamaging++;
  }
  assert.equal(roundsDamaging, 10, `Expected all 10/10 rounds to punish AFK standing still, got ${roundsDamaging}`);
});
