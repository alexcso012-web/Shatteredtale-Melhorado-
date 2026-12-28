/**
 * Omega Flowey's 6 signature Nightmare bullet-hell attacks + Finale triumphant barrage.
 *
 * Designed specifically for the wide full-screen arena (24, 92, 272, 112),
 * breaking standard Undertale RPG box boundaries with readable telegraphs,
 * explosive silhouettes, and fair evasion windows.
 */
import type { NightmareAttackId, OmegaBullet, OmegaFloweyState, OmegaSfxEvent } from './types';

function addBullet(
  state: OmegaFloweyState,
  b: Omit<OmegaBullet, 'id' | 'age'>,
): OmegaBullet {
  const full: OmegaBullet = { ...b, id: state.nextBulletId++, age: 0 };
  state.bullets.push(full);
  return full;
}

export const NIGHTMARE_ATTACK_ORDER: readonly NightmareAttackId[] = [
  'finger_guns',
  'vine_jaws',
  'petal_bombs',
  'flamethrower',
  'flytrap_eyes',
  'save_glitch_storm',
];

export function getAttackTitle(id: NightmareAttackId): string {
  switch (id) {
    case 'finger_guns':
      return 'CANHÕES DE ESPINHOS';
    case 'vine_jaws':
      return 'MANDÍBULAS DO JARDIM';
    case 'petal_bombs':
      return 'BOMBAS DE PÉTALAS';
    case 'flamethrower':
      return 'SOPRO DE CINZAS';
    case 'flytrap_eyes':
      return 'OLHOS-ARMADILHA';
    case 'save_glitch_storm':
      return 'ARQUIVO 02 — CORROMPIDO';
    case 'finale_barrage':
      return 'AMANHECER DAS SEIS ALMAS';
  }
}

export function getAttackDuration(id: NightmareAttackId): number {
  switch (id) {
    case 'finger_guns':
      return 5.4;
    case 'vine_jaws':
      return 5.2;
    case 'petal_bombs':
      return 5.8;
    case 'flamethrower':
      return 5.2;
    case 'flytrap_eyes':
      return 5.4;
    case 'save_glitch_storm':
      return 6.0;
    case 'finale_barrage':
      return 5.2;
  }
}

/** Step active Nightmare / Finale wave spawner. */
export function tickNightmareAttack(
  state: OmegaFloweyState,
  dt: number,
  sfx: OmegaSfxEvent[],
): void {
  // V7.0.2: Hard guard — never spawn offensive projectiles outside active dodge phases.
  if (state.phase !== 'nightmare_dodge' && state.phase !== 'finale_dodge') return;
  const a = state.arena;
  state.attackWaveTimer -= dt;
  const cx = a.x + a.w / 2;

  switch (state.currentAttack) {
    case 'finger_guns': {
      state.jawOpen = 0.25 + 0.2 * Math.sin(state.totalTime * 10);
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.72;
        const leftSide = state.attackSubStep % 2 === 0;
        const gunX = leftSide ? a.x - 2 : a.x + a.w + 2;
        const gunY = a.y + 18 + (state.attackSubStep % 4) * 24;
        const angBase = Math.atan2(state.soulY - gunY, state.soulX - gunX);
        sfx.push('gun_shot');
        for (let k = -1; k <= 1; k++) {
          const ang = angBase + k * 0.24;
          const spd = 112 + (k === 0 ? 18 : 0);
          addBullet(state, {
            kind: 'thorn',
            x: gunX,
            y: gunY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            w: 10,
            h: 5,
            r: 4,
            damage: 9,
            color: '#ffe44d',
            accent: '#ff3355',
            maxAge: 3.4,
            delay: 0.22,
            angle: ang,
          });
        }
        // Decorative spinning casing arc
        addBullet(state, {
          kind: 'casing',
          x: gunX,
          y: gunY - 4,
          vx: leftSide ? 28 : -28,
          vy: -55,
          ay: 145,
          w: 4,
          h: 3,
          r: 2.5,
          damage: 6,
          color: '#ffaa38',
          maxAge: 2.2,
          delay: 0.15,
          angle: 0,
          vAngle: 12,
        });
        state.attackSubStep++;
      }
      break;
    }

    case 'vine_jaws': {
      state.jawOpen = 0.55 + 0.35 * Math.abs(Math.sin(state.totalTime * 5.2));
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 1.05;
        const lane = state.attackSubStep % 3;
        const yPos = a.y + 20 + lane * 36;
        const fromLeft = state.attackSubStep % 2 === 0;
        sfx.push('laugh');
        // Sweeping horizontal vine-jaw bar with clear telegraph delay!
        addBullet(state, {
          kind: 'jaw_bar',
          x: fromLeft ? a.x - 10 : a.x + a.w + 10,
          y: yPos,
          vx: fromLeft ? 168 : -168,
          vy: 0,
          w: 62,
          h: 16,
          r: 8,
          damage: 11,
          color: '#52d64d',
          accent: '#ff2a3c',
          maxAge: 3.2,
          delay: 0.62,
          dir: fromLeft ? 'right' : 'left',
        });
        // Vertical snapping pellet pairs in alternating gaps
        for (let i = 0; i < 3; i++) {
          const px = a.x + 42 + i * 90 + (state.attackSubStep % 2) * 24;
          addBullet(state, {
            kind: 'pellet',
            x: px,
            y: a.y - 8,
            vx: 0,
            vy: 66,
            w: 8,
            h: 8,
            r: 4,
            damage: 8,
            color: '#fff2cc',
            accent: '#ff3355',
            maxAge: 3.0,
            delay: 0.15,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'petal_bombs': {
      state.jawOpen = 0.7;
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 1.15;
        sfx.push('bomb_tick');
        const count = 2 + (state.attackSubStep % 2);
        for (let i = 0; i < count; i++) {
          const tx = a.x + 36 + ((state.attackSubStep * 71 + i * 97) % (a.w - 72));
          const ty = a.y + 24 + ((state.attackSubStep * 43 + i * 37) % (a.h - 46));
          addBullet(state, {
            kind: 'bomb',
            x: tx,
            y: a.y - 6,
            vx: 0,
            vy: (ty - (a.y - 6)) / 0.75,
            w: 14,
            h: 14,
            r: 7,
            damage: 11,
            color: '#252530',
            accent: '#ff3355',
            maxAge: 3.0,
            delay: 0.05,
            fuse: 1.05,
            exploded: false,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'flamethrower': {
      state.jawOpen = 0.88;
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.19;
        const sweep = Math.sin(state.totalTime * 2.15);
        // Twin furnace jets sweeping from top-left and top-right corners
        const leftAng = 0.55 + sweep * 0.42;
        const rightAng = Math.PI - (0.55 - sweep * 0.42);
        const speed = 104;
        addBullet(state, {
          kind: 'flame',
          x: a.x + 14,
          y: a.y + 4,
          vx: Math.cos(leftAng) * speed,
          vy: Math.sin(leftAng) * speed,
          w: 10,
          h: 10,
          r: 4.5,
          damage: 8,
          color: '#ff962e',
          accent: '#ffe44d',
          maxAge: 2.8,
          delay: 0.06,
        });
        addBullet(state, {
          kind: 'flame',
          x: a.x + a.w - 14,
          y: a.y + 4,
          vx: Math.cos(rightAng) * speed,
          vy: Math.sin(rightAng) * speed,
          w: 10,
          h: 10,
          r: 4.5,
          damage: 8,
          color: '#ff5233',
          accent: '#ffe44d',
          maxAge: 2.8,
          delay: 0.06,
        });
        if (state.attackSubStep % 8 === 0) {
          addBullet(state, {
            kind: 'heal_orb',
            x: cx + Math.sin(state.attackSubStep) * 60,
            y: a.y + 4,
            vx: 0,
            vy: 42,
            w: 8,
            h: 8,
            r: 5,
            damage: 0,
            heal: 4,
            color: '#44e86a',
            accent: '#d4ffe0',
            maxAge: 3.4,
            delay: 0,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'flytrap_eyes': {
      state.jawOpen = 0.45 + 0.25 * Math.sin(state.totalTime * 6);
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.85;
        const side = state.attackSubStep % 4;
        const ex = side === 0 ? a.x + 12 : side === 1 ? a.x + a.w - 12 : a.x + 56 + (state.attackSubStep % 3) * 78;
        const ey = side <= 1 ? a.y + 28 + (state.attackSubStep % 3) * 26 : a.y + 10;
        const ang = Math.atan2(state.soulY - ey, state.soulX - ex);
        addBullet(state, {
          kind: 'eyeball',
          x: ex,
          y: ey,
          vx: Math.cos(ang) * 76,
          vy: Math.sin(ang) * 76,
          w: 12,
          h: 12,
          r: 5.5,
          damage: 9,
          color: '#fff4f4',
          accent: '#ff2244',
          maxAge: 3.6,
          delay: 0.35,
          bounce: true,
        });
        // Flanking petal fans
        for (let m = -1; m <= 1; m += 2) {
          addBullet(state, {
            kind: 'pellet',
            x: cx + m * 76,
            y: a.y + a.h - 4,
            vx: -m * 28,
            vy: -78,
            w: 7,
            h: 7,
            r: 3.5,
            damage: 7,
            color: '#e5e5ff',
            accent: '#c85aff',
            maxAge: 2.6,
            delay: 0.25,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'save_glitch_storm': {
      // Signature Shatteredtale twist: SAVE FILE 2 -> launch glitch petals -> REWIND!
      const elapsed = state.attackDuration - state.phaseTimer;
      if (elapsed < 0.15 && !state.saveSnapshotActive) {
        state.saveSnapshotActive = true;
        state.saveSnapX = state.soulX;
        state.saveSnapY = state.soulY;
        state.saveBannerTimer = 1.1;
        state.crtGlitch = 0.85;
        sfx.push('save_glitch');
      }

      // Trigger full field REWIND at midpoint!
      if (elapsed >= 2.9 && !state.saveRewindTriggered) {
        state.saveRewindTriggered = true;
        state.saveBannerTimer = 1.1;
        state.crtGlitch = 1.0;
        state.face = 'glitch';
        sfx.push('save_glitch');
        for (const b of state.bullets) {
          if (b.kind === 'glitch_petal' && b.history && b.history.length > 0) {
            b.reversing = true;
          }
        }
      }

      if (!state.saveRewindTriggered && state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.34;
        const count = 4;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + state.attackSubStep * 0.48;
          const sx = cx + Math.cos(ang) * 116;
          const sy = a.y + a.h / 2 + Math.sin(ang) * 52;
          const spd = 88;
          addBullet(state, {
            kind: 'glitch_petal',
            x: sx,
            y: sy,
            vx: -Math.cos(ang) * spd,
            vy: -Math.sin(ang) * spd,
            w: 8,
            h: 8,
            r: 4,
            damage: 9,
            color: i % 2 === 0 ? '#ff2a3c' : '#ffe44d',
            accent: '#ffffff',
            maxAge: 6.2,
            delay: 0.25,
            history: [],
            reversing: false,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'finale_barrage': {
      // Euphoric triumphant barrage with generous rainbow heals from the 6 freed souls!
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.56;
        const colors = ['#4de8ff', '#ff962e', '#3c78ff', '#c85aff', '#44e86a', '#ffe44d'];
        const ringCount = 8;
        const base = state.attackSubStep * 0.4;
        for (let i = 0; i < ringCount; i++) {
          const ang = base + (i / ringCount) * Math.PI * 2;
          const isHeal = i === 0 && state.attackSubStep % 2 === 0;
          addBullet(state, {
            kind: isHeal ? 'heal_orb' : 'pellet',
            x: cx + Math.cos(ang) * 108,
            y: a.y + a.h / 2 + Math.sin(ang) * 50,
            vx: -Math.cos(ang) * (isHeal ? 52 : 76),
            vy: -Math.sin(ang) * (isHeal ? 44 : 66),
            w: isHeal ? 10 : 8,
            h: isHeal ? 10 : 8,
            r: isHeal ? 5.5 : 3.8,
            damage: isHeal ? 0 : 7,
            heal: isHeal ? 6 : 0,
            color: isHeal ? '#44e86a' : colors[i % colors.length],
            accent: '#ffffff',
            maxAge: 3.4,
            delay: 0.18,
          });
        }
        state.attackSubStep++;
      }
      break;
    }
  }
}

/** Handle petal bomb detonation into cross + diagonal shrapnel. */
export function explodeBomb(state: OmegaFloweyState, bomb: OmegaBullet, sfx: OmegaSfxEvent[]): void {
  bomb.exploded = true;
  bomb.dead = true;
  sfx.push('bomb_boom');
  state.shakeTimer = Math.max(state.shakeTimer, 0.24);
  state.shakeMag = Math.max(state.shakeMag, 4.5);
  state.flashColor = '#ffaa38';
  state.flashAlpha = Math.max(state.flashAlpha, 0.35);

  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    addBullet(state, {
      kind: 'shrapnel',
      x: bomb.x,
      y: bomb.y,
      vx: Math.cos(ang) * 98,
      vy: Math.sin(ang) * 98,
      w: 8,
      h: 8,
      r: 4,
      damage: 9,
      color: i % 2 === 0 ? '#ff5233' : '#ffe44d',
      accent: '#ffffff',
      maxAge: 2.0,
      delay: 0,
    });
  }
  for (let i = 0; i < 10; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 25 + Math.random() * 65;
    state.particles.push({
      x: bomb.x,
      y: bomb.y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 2 + Math.floor(Math.random() * 3),
      color: i % 2 === 0 ? '#ffe44d' : '#ff3355',
      age: 0,
      maxAge: 0.45 + Math.random() * 0.25,
    });
  }
}
