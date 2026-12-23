/**
 * Shatteredtale V5.2 — Complete Neutral-Route Asgore Rounds Remake.
 *
 * Original multi-stage royal fire & trident choreography inspired by what makes
 * Undertale's Asgore unforgettable (alternating rhythm, cyan/orange trident sweeps,
 * sweeping hand-flames, spiral curtains, full-box spatial control, escalating pressure),
 * built with 100% original patterns & strict fairness for Shatteredtale.
 *
 * Applies EXCLUSIVELY to `asgore_boss` in Neutral routes (ALL Neutral variants:
 * 0-kill Neutral-Pacifist, partial-kill Neutral, aborted-Genocide Neutral).
 * Leaves Genocide, True Pacifist, and every other boss completely untouched!
 */

export interface BoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface AsgoreBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  accelX?: number;
  accelY?: number;
  gravity?: number;
  waveAmp?: number;
  waveFreq?: number;
  waveAxis?: 'x' | 'y';
  bounce?: boolean;
  delay?: number;
  radius: number;
  w?: number;
  h?: number;
  shape?: 'bone';
  rule?: 'blue' | 'orange';
  damage: number;
  kind: string;
  age: number;
  maxAge: number;
  color: string;
  asgoreFx?: 'trident_rail' | 'lancet' | 'royal_ember' | 'helix' | 'ring';
}

export interface AsgoreRoundContext {
  roundIdx: number;
  turnNumber: number;
  enemyHp: number;
  enemyMaxHp: number;
  asgoreTalkCount: number;
  box: BoxRect;
  soulX: number;
  soulY: number;
}

export interface AsgoreRoundOutput {
  id: string;
  title: string;
  flavor: string;
  phase: 1 | 2 | 3;
  duration: number;
  bullets: AsgoreBullet[];
  pose: 'calm' | 'fierce' | 'hesitant';
  phaseBanner?: string;
}

export const ASGORE_BOX: BoxRect = { x: 102, y: 104, w: 116, h: 84 };

export const ROUND_IDS = [
  'tridente_real',
  'chuva_cruzada',
  'helice_dourada',
  'pinca_de_chama',
  'cascata_ricochete',
  'coroa_fechada',
  'danca_do_tridente',
  'muralha_alternada',
  'eclipse_escarlate',
  'ultima_promessa',
] as const;

export type AsgoreRoundId = (typeof ROUND_IDS)[number];

/**
 * Determines Asgore's current dramatic phase (1..3) from BOTH HP ratio AND round progress.
 */
export function resolveAsgorePhase(enemyHp: number, enemyMaxHp: number, roundIdx: number): 1 | 2 | 3 {
  const ratio = enemyHp / Math.max(1, enemyMaxHp);
  if (ratio <= 0.35 || roundIdx >= 7) return 3;
  if (ratio <= 0.68 || roundIdx >= 3) return 2;
  return 1;
}

/**
 * Preserves Shatteredtale's canonical Talk / Butterscotch Pie ATK reduction (11 -> 8)
 * while adding a sharp +1 desperation pressure in Phase III (HP <= 35%).
 */
export function computeAsgoreDamage(asgoreTalkCount: number, phase: 1 | 2 | 3): number {
  const lowered = asgoreTalkCount >= 2;
  const base = lowered ? 8 : 11;
  return phase === 3 ? base + 1 : base;
}

/**
 * Picks the round ID strictly sequentially across rounds 0..9 (zero accidental repeats!),
 * then cycles through high-intensity Phase III showcase rounds with subtle offset.
 */
export function pickAsgoreRoundId(roundIdx: number): AsgoreRoundId {
  if (roundIdx < ROUND_IDS.length) {
    return ROUND_IDS[roundIdx];
  }
  const latePool: AsgoreRoundId[] = [
    'pinca_de_chama',
    'coroa_fechada',
    'danca_do_tridente',
    'muralha_alternada',
    'eclipse_escarlate',
    'ultima_promessa',
  ];
  return latePool[(roundIdx - ROUND_IDS.length) % latePool.length];
}

function makeTridentBar(
  box: BoxRect,
  fromRight: boolean,
  rule: 'blue' | 'orange',
  delay: number,
  speed: number,
  dmg: number,
  barWidth = 11,
): AsgoreBullet {
  const cy = box.y + box.h / 2;
  const startX = fromRight ? box.x + box.w + 18 : box.x - 18;
  return {
    x: startX,
    y: cy,
    vx: fromRight ? -speed : speed,
    vy: 0,
    delay,
    radius: barWidth / 2,
    w: barWidth,
    h: box.h - 4,
    shape: 'bone',
    rule,
    damage: dmg,
    kind: 'trident_sweep',
    age: 0,
    maxAge: delay + 2.8,
    color: rule === 'orange' ? '#ff9632' : '#38b6ff',
    asgoreFx: 'trident_rail',
  };
}

function makeFire(
  x: number,
  y: number,
  vx: number,
  vy: number,
  delay: number,
  dmg: number,
  opts: Partial<AsgoreBullet> = {},
): AsgoreBullet {
  return {
    x,
    y,
    vx,
    vy,
    delay,
    radius: opts.radius ?? 4.2,
    damage: dmg,
    kind: opts.kind ?? 'fire',
    age: 0,
    maxAge: opts.maxAge ?? delay + 3.6,
    color: opts.color ?? '#ffae42',
    waveAmp: opts.waveAmp,
    waveFreq: opts.waveFreq,
    waveAxis: opts.waveAxis,
    accelX: opts.accelX,
    accelY: opts.accelY,
    gravity: opts.gravity,
    bounce: opts.bounce,
    w: opts.w,
    h: opts.h,
    shape: opts.shape,
    rule: opts.rule,
    asgoreFx: opts.asgoreFx ?? 'royal_ember',
  };
}

/**
 * Generates one complete, varied, multi-stage Asgore dodge round.
 * Every round guarantees readable telegraphs and fair escape corridors!
 */
export function buildAsgoreNeutralRound(ctx: AsgoreRoundContext): AsgoreRoundOutput {
  const { roundIdx, enemyHp, enemyMaxHp, asgoreTalkCount, box } = ctx;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const phase = resolveAsgorePhase(enemyHp, enemyMaxHp, roundIdx);
  const dmg = computeAsgoreDamage(asgoreTalkCount, phase);
  const id = pickAsgoreRoundId(roundIdx);
  const speedScale = phase === 3 ? 1.12 : phase === 2 ? 1.05 : 1.0;
  const variantFlip = roundIdx % 2 === 1 ? -1 : 1;

  const bullets: AsgoreBullet[] = [];
  let title = '';
  let flavor = '';
  let duration = 4.6;
  let pose: 'calm' | 'fierce' | 'hesitant' = phase === 3 ? 'fierce' : 'calm';

  switch (id) {
    // 1. TRIDENTE REAL — 4 alternating cyan/orange vertical sweeps (never simultaneous!)
    case 'tridente_real': {
      title = 'TRIDENTE REAL';
      flavor = '* O tridente vermelho rasga o ar em rastros azuis e laranjas!';
      pose = 'fierce';
      duration = 4.7;
      const sequence: Array<{ fromRight: boolean; rule: 'blue' | 'orange'; delay: number }> = [
        { fromRight: true, rule: 'blue', delay: 0.42 },
        { fromRight: false, rule: 'orange', delay: 1.38 },
        { fromRight: true, rule: 'orange', delay: 2.32 },
        { fromRight: false, rule: 'blue', delay: 3.24 },
      ];
      for (const s of sequence) {
        bullets.push(makeTridentBar(box, s.fromRight, s.rule, s.delay, Math.round(92 * speedScale), dmg, 10));
      }
      break;
    }

    // 2. CHUVA CRUZADA — 3-wave shifting fire curtain + final side ember sweep
    case 'chuva_cruzada': {
      title = 'CHUVA CRUZADA';
      flavor = '* Chamas caem em cortinas enquanto brasas cruzam os flancos.';
      pose = 'hesitant';
      duration = 4.8;
      const gapCols = [1, 5, 1]; // left -> right -> left: forces genuine weaving across the box!
      for (let wave = 0; wave < 3; wave++) {
        const wDelay = 0.25 + wave * 1.12;
        const gap = gapCols[wave];
        for (let col = 0; col < 8; col++) {
          if (col === gap || col === gap + 1) continue; // generous 2-column corridor (~28px)
          const bx = box.x + 9 + col * 14;
          bullets.push(
            makeFire(bx, box.y - 8, 0, Math.round(70 * speedScale), wDelay + (col % 2) * 0.08, dmg, {
              radius: 4.1,
              color: wave % 2 === 0 ? '#ffb84d' : '#ff7b29',
              maxAge: wDelay + 2.4,
            }),
          );
        }
      }
      // Late side-sweep pressure at distinct heights
      const sideYs = [box.y + 30, box.y + 52];
      for (let i = 0; i < sideYs.length; i++) {
        const fromLeft = i % 2 === 0;
        bullets.push(
          makeFire(
            fromLeft ? box.x - 10 : box.x + box.w + 10,
            sideYs[i],
            fromLeft ? Math.round(82 * speedScale) : -Math.round(82 * speedScale),
            0,
            1.65 + i * 0.95,
            dmg,
            { radius: 4.5, color: '#ffe44d', asgoreFx: 'lancet', maxAge: 4.6 },
          ),
        );
      }
      break;
    }

    // 3. HÉLICE DOURADA — 4 graceful double-helix waves descending along both sides
    case 'helice_dourada': {
      title = 'DUPLA HÉLICE';
      flavor = '* As chamas dançam em espirais douradas ao redor do salão.';
      pose = 'calm';
      duration = 4.9;
      for (let w = 0; w < 4; w++) {
        const wDelay = 0.2 + w * 0.88;
        // Tighter left & right helix strands curve gracefully across the flanks
        bullets.push(
          makeFire(box.x + 34, box.y - 8, 0, Math.round(60 * speedScale), wDelay, dmg, {
            waveAmp: 24,
            waveFreq: 3.8,
            waveAxis: 'x',
            radius: 4.2,
            color: '#ffd25a',
            asgoreFx: 'helix',
            maxAge: wDelay + 2.6,
          }),
        );
        bullets.push(
          makeFire(box.x + box.w - 34, box.y - 8, 0, Math.round(60 * speedScale), wDelay + 0.14, dmg, {
            waveAmp: -24,
            waveFreq: 3.8,
            waveAxis: 'x',
            radius: 4.2,
            color: '#ff7b29',
            asgoreFx: 'helix',
            maxAge: wDelay + 2.6,
          }),
        );
        // Alternating center bead & angled spark — prevents AFK camping while staying crisp & fair!
        if (w % 2 === 0) {
          bullets.push(
            makeFire(cx, box.y - 10, 0, Math.round(62 * speedScale), wDelay + 0.34, dmg, {
              radius: 4.2,
              color: '#ff5252',
              asgoreFx: 'helix',
              maxAge: wDelay + 2.5,
            }),
          );
        } else {
          bullets.push(
            makeFire(cx, box.y - 10, variantFlip * 18 * (w === 1 ? 1 : -1), Math.round(54 * speedScale), wDelay + 0.34, dmg, {
              radius: 4.0,
              color: '#ff9632',
              asgoreFx: 'helix',
              maxAge: wDelay + 2.5,
            }),
          );
        }
      }
      break;
    }

    // 4. PINÇA DE CHAMA — Twin converging hand-flames + 1 orange trident dash finisher
    case 'pinca_de_chama': {
      title = 'MÃOS DE CHAMA';
      flavor = '* Asgore ergue ambas as mãos — o calor fecha pelos dois lados!';
      pose = 'fierce';
      duration = 4.9;
      // Two mirrored arcs converging softly while leaving top/bottom dodge lanes
      for (let i = 0; i < 4; i++) {
        const yPos = box.y + 16 + i * 18;
        const d = 0.28 + i * 0.26;
        const skipTop = i === 1;
        if (!skipTop) {
          bullets.push(
            makeFire(box.x - 10, yPos, Math.round(62 * speedScale), 0, d, dmg, {
              waveAmp: 12,
              waveFreq: 4.2,
              waveAxis: 'y',
              radius: 4.2,
              color: '#ff9632',
              maxAge: d + 2.5,
            }),
          );
        }
        const skipBot = i === 2;
        if (!skipBot) {
          bullets.push(
            makeFire(box.x + box.w + 10, yPos, -Math.round(62 * speedScale), 0, d + 0.45, dmg, {
              waveAmp: -12,
              waveFreq: 4.2,
              waveAxis: 'y',
              radius: 4.2,
              color: '#ffcb52',
              maxAge: d + 2.5,
            }),
          );
        }
      }
      // Second wave: centered descending spark fan + late orange trident dash
      for (let j = -1; j <= 1; j++) {
        bullets.push(
          makeFire(cx + j * 16, box.y - 10, j * 16, Math.round(56 * speedScale), 2.15, dmg, {
            radius: 4.0,
            color: '#ff5d38',
            maxAge: 4.5,
          }),
        );
      }
      bullets.push(makeTridentBar(box, variantFlip > 0, 'orange', 3.25, Math.round(102 * speedScale), dmg, 11));
      break;
    }

    // 5. CASCATA & RICOCHETE — Bouncing golden embers + staggered blue/orange horizontal bars
    case 'cascata_ricochete': {
      title = 'CINZAS VIVAS';
      flavor = '* Brasas ricocheteiam pelas paredes enquanto o tridente dita o ritmo.';
      pose = 'calm';
      duration = 4.9;
      for (let i = 0; i < 5; i++) {
        const xSpread = box.x + 18 + i * 20;
        const vx = (i % 2 === 0 ? 1 : -1) * (24 + (i % 3) * 10);
        bullets.push(
          makeFire(xSpread, box.y + box.h - 4, vx, -Math.round(78 * speedScale), 0.22 + i * 0.24, dmg, {
            gravity: 78,
            bounce: true,
            radius: 4.0,
            color: i % 2 === 0 ? '#ffe44d' : '#ff8c32',
            maxAge: 3.1 + i * 0.22,
          }),
        );
      }
      // Staggered horizontal blue/orange sweeping bar cleanly timed
      bullets.push({
        x: cx,
        y: box.y - 14,
        vx: 0,
        vy: Math.round(58 * speedScale),
        delay: 1.45,
        radius: 5,
        w: box.w - 14,
        h: 9,
        shape: 'bone',
        rule: 'blue',
        damage: dmg,
        kind: 'trident_sweep',
        age: 0,
        maxAge: 3.6,
        color: '#38b6ff',
        asgoreFx: 'trident_rail',
      });
      bullets.push({
        x: cx,
        y: box.y + box.h + 14,
        vx: 0,
        vy: -Math.round(64 * speedScale),
        delay: 2.95,
        radius: 5,
        w: box.w - 14,
        h: 9,
        shape: 'bone',
        rule: 'orange',
        damage: dmg,
        kind: 'trident_sweep',
        age: 0,
        maxAge: 4.7,
        color: '#ff9632',
        asgoreFx: 'trident_rail',
      });
      break;
    }

    // 6. COROA FECHADA — 3 rotating segmented fire rings with wide safe gates
    case 'coroa_fechada': {
      title = 'ANÉIS DA COROA';
      flavor = '* Anéis de fogo real convergem — encontre a brecha antes que feche!';
      pose = 'fierce';
      duration = 4.9;
      const ringGates = [0, 3, 6]; // Rotate opening cleanly around the clock
      for (let r = 0; r < 3; r++) {
        const d = 0.25 + r * 1.18;
        const gate = (ringGates[r] + (roundIdx % 8)) % 8;
        const gate2 = (gate + 1) % 8; // generous double-slot opening!
        for (let k = 0; k < 8; k++) {
          if (k === gate || k === gate2) continue;
          const ang = (k / 8) * Math.PI * 2 + r * 0.25;
          const sx = cx + Math.cos(ang) * 66;
          const sy = cy + Math.sin(ang) * 52;
          bullets.push(
            makeFire(sx, sy, -Math.cos(ang) * 44 * speedScale, -Math.sin(ang) * 36 * speedScale, d, dmg, {
              radius: 4.2,
              color: r === 1 ? '#ff5d38' : '#ffd25a',
              asgoreFx: 'ring',
              maxAge: d + 1.85,
            }),
          );
        }
      }
      break;
    }

    // 7. DANÇA DO TRIDENTE — 5-beat rhythmic trident choreography!
    case 'danca_do_tridente': {
      title = 'DANÇA DO TRIDENTE';
      flavor = '* Cinco cortes seguidos! Ouça o ritmo do rei!';
      pose = 'fierce';
      duration = 5.0;
      const beats: Array<{ fromRight: boolean; rule: 'blue' | 'orange'; delay: number }> = [
        { fromRight: true, rule: 'orange', delay: 0.34 },
        { fromRight: false, rule: 'blue', delay: 1.16 },
        { fromRight: true, rule: 'blue', delay: 1.98 },
        { fromRight: false, rule: 'orange', delay: 2.78 },
        { fromRight: true, rule: 'orange', delay: 3.55 },
      ];
      for (const b of beats) {
        bullets.push(makeTridentBar(box, b.fromRight, b.rule, b.delay, Math.round(104 * speedScale), dmg, 10));
      }
      break;
    }

    // 8. MURALHA ALTERNADA — Smooth winding S-curve fire corridor + 2 crisp blue pauses
    case 'muralha_alternada': {
      title = 'CORREDOR DE BRASAS';
      flavor = '* O corredor de chamas serpenteia pela caixa de batalha!';
      pose = 'fierce';
      duration = 5.0;
      const corridorXs = [28, 48, 72, 86, 62, 34]; // smooth S-curve within 116px box!
      for (let row = 0; row < corridorXs.length; row++) {
        const d = 0.24 + row * 0.54;
        const holeX = box.x + corridorXs[row];
        const halfGap = 20; // 40px wide fair corridor!
        for (let bx = box.x + 8; bx <= box.x + box.w - 8; bx += 14) {
          if (Math.abs(bx - holeX) < halfGap) continue;
          bullets.push(
            makeFire(bx, box.y - 8, 0, Math.round(74 * speedScale), d, dmg, {
              radius: 4.1,
              color: row % 2 === 0 ? '#ff9632' : '#ff5a36',
              maxAge: d + 1.9,
            }),
          );
        }
      }
      // Two crisp blue stillness warnings cleanly spaced
      bullets.push(makeTridentBar(box, false, 'blue', 1.45, Math.round(94 * speedScale), dmg, 9));
      bullets.push(makeTridentBar(box, true, 'blue', 3.45, Math.round(94 * speedScale), dmg, 9));
      break;
    }

    // 9. ECLIPSE ESCARLATE — Diagonal crimson lancets + spinning fire spiral + orange finisher
    case 'eclipse_escarlate': {
      title = 'ECLIPSE ESCARLATE';
      flavor = '* O salão arde em carmesim sob o poder absoluto da coroa!';
      pose = 'fierce';
      duration = 5.1;
      // Diagonal lancets slicing from upper corners (staggered so center stays readable)
      const lancets = [
        { x: box.x - 8, y: box.y + 8, vx: 78, vy: 56, d: 0.3 },
        { x: box.x + box.w + 8, y: box.y + 8, vx: -78, vy: 56, d: 0.72 },
        { x: box.x - 8, y: box.y + box.h - 8, vx: 78, vy: -52, d: 1.14 },
        { x: box.x + box.w + 8, y: box.y + box.h - 8, vx: -78, vy: -52, d: 1.56 },
      ];
      for (const l of lancets) {
        bullets.push(
          makeFire(l.x, l.y, l.vx * speedScale, l.vy * speedScale, l.d, dmg, {
            radius: 4.8,
            color: '#ff3858',
            kind: 'trident_sweep',
            asgoreFx: 'lancet',
            maxAge: l.d + 2.0,
          }),
        );
      }
      // Spiraling golden crown volley (10 fireballs with wide staggered openings)
      for (let i = 0; i < 8; i++) {
        if (i === 2 || i === 6) continue;
        const ang = (i / 8) * Math.PI * 2 + 0.4;
        const d = 1.95 + (i % 4) * 0.14;
        bullets.push(
          makeFire(
            cx + Math.cos(ang) * 64,
            cy + Math.sin(ang) * 48,
            -Math.cos(ang) * 46 * speedScale,
            -Math.sin(ang) * 38 * speedScale,
            d,
            dmg,
            { radius: 4.1, color: '#ffe44d', asgoreFx: 'helix', maxAge: d + 1.9 },
          ),
        );
      }
      bullets.push(makeTridentBar(box, true, 'orange', 3.45, Math.round(108 * speedScale), dmg, 11));
      break;
    }

    // 10. A ÚLTIMA PROMESSA — Climactic 4-wave royal showcase!
    case 'ultima_promessa': {
      title = 'A ÚLTIMA PROMESSA';
      flavor = '* Asgore concentra toda a força que lhe resta em um último juramento!';
      pose = 'fierce';
      duration = 5.4;
      // Wave A: Orange + Blue trident opening beat
      bullets.push(makeTridentBar(box, true, 'orange', 0.35, Math.round(98 * speedScale), dmg, 10));
      bullets.push(makeTridentBar(box, false, 'blue', 1.25, Math.round(96 * speedScale), dmg, 10));
      // Wave B: Twin descending helix waves framing center
      for (let w = 0; w < 2; w++) {
        const d = 1.85 + w * 0.62;
        bullets.push(
          makeFire(box.x + 26, box.y - 8, 0, Math.round(64 * speedScale), d, dmg, {
            waveAmp: 18,
            waveFreq: 4.2,
            waveAxis: 'x',
            radius: 4.1,
            color: '#ffd25a',
            asgoreFx: 'helix',
            maxAge: d + 2.2,
          }),
        );
        bullets.push(
          makeFire(box.x + box.w - 26, box.y - 8, 0, Math.round(64 * speedScale), d, dmg, {
            waveAmp: -18,
            waveFreq: 4.2,
            waveAxis: 'x',
            radius: 4.1,
            color: '#ff6f2c',
            asgoreFx: 'helix',
            maxAge: d + 2.2,
          }),
        );
      }
      // Wave C: Converging crown ring with clear wide southern exit
      for (let k = 0; k < 8; k++) {
        if (k === 2 || k === 3) continue; // wide lower exit
        const ang = (k / 8) * Math.PI * 2;
        bullets.push(
          makeFire(
            cx + Math.cos(ang) * 66,
            cy + Math.sin(ang) * 52,
            -Math.cos(ang) * 44 * speedScale,
            -Math.sin(ang) * 35 * speedScale,
            3.1,
            dmg,
            { radius: 4.2, color: '#ff4259', asgoreFx: 'ring', maxAge: 5.0 },
          ),
        );
      }
      // Wave D: Final golden ember flourish along both edges
      bullets.push(makeTridentBar(box, false, 'orange', 4.15, Math.round(110 * speedScale), dmg, 10));
      break;
    }
  }

  let phaseBanner: string | undefined;
  if (phase === 3 && enemyHp / Math.max(1, enemyMaxHp) <= 0.35 && roundIdx >= 3) {
    phaseBanner = 'FASE III — CHAMA FINAL';
  } else if (phase === 2 && roundIdx === 3) {
    phaseBanner = 'FASE II — JURAMENTO EM CHAMAS';
  }

  return {
    id,
    title,
    flavor,
    phase,
    duration,
    bullets,
    pose,
    phaseBanner,
  };
}
