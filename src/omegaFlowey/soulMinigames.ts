/**
 * The 6 distinct Human Soul intervention minigames for Omega Flowey.
 *
 * Each soul flips the gameplay rules completely (inspired by Undertale's 6 soul segments)
 * while remaining crisp, fair, and readable at 320x240:
 * - Cyan (Patience): Falling cyan knives — stay completely still on cyan aura blades.
 * - Orange (Bravery): Sweeping orange shock-waves — keep moving to phase through.
 * - Blue (Integrity): Gravity jumping platformer over sliding ballet shoes.
 * - Purple (Perseverance): 3 notebook lines dodging incoming doubt-words ("NÃO", "FIM", "MEDO").
 * - Green (Kindness): Directional frying-pan shield blocking incoming golden sparks.
 * - Yellow (Justice): Upward soul-shooter breaking spinning justice targets.
 *
 * Every segment drops generous green healing orbs (+5..+6 HP each) and concludes
 * by breaking that soul FREE from Omega Flowey's body!
 */
import type { OmegaBullet, OmegaFloweyState, OmegaSfxEvent, SoulId } from './types';

function addBullet(
  state: OmegaFloweyState,
  b: Omit<OmegaBullet, 'id' | 'age'>,
): OmegaBullet {
  const full: OmegaBullet = { ...b, id: state.nextBulletId++, age: 0 };
  state.bullets.push(full);
  return full;
}

export function getSoulDuration(): number {
  return 5.4;
}

const PURPLE_WORDS = ['NÃO', 'FIM', 'MEDO', 'SOZINHO', 'ERRO'];

export function tickSoulMinigame(
  state: OmegaFloweyState,
  soul: SoulId,
  dt: number,
  sfx: OmegaSfxEvent[],
): void {
  const a = state.arena;
  state.attackWaveTimer -= dt;
  const cx = a.x + a.w / 2;

  switch (soul) {
    case 'cyan': {
      // Alternating cyan (stay still) and regular light knives dropping from above
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.72;
        const isCyanWave = state.attackSubStep % 2 === 1;
        if (isCyanWave) {
          // Wide cyan light curtain across the box — stand still to pass safely!
          addBullet(state, {
            kind: 'cyan_knife',
            x: cx,
            y: a.y - 8,
            vx: 0,
            vy: 86,
            w: a.w - 12,
            h: 10,
            r: 5,
            damage: 8,
            color: '#4de8ff',
            accent: '#d8fbff',
            rule: 'still',
            maxAge: 2.8,
            delay: 0.25,
          });
        } else {
          // Regular gaps with a green heal orb in the safe slot
          const gapIdx = state.attackSubStep % 4;
          for (let i = 0; i < 4; i++) {
            const x = a.x + 34 + i * 68;
            if (i === gapIdx) {
              addBullet(state, {
                kind: 'heal_orb',
                x,
                y: a.y - 8,
                vx: 0,
                vy: 52,
                w: 9,
                h: 9,
                r: 5.5,
                damage: 0,
                heal: 5,
                color: '#44e86a',
                accent: '#e2ffe9',
                maxAge: 3.4,
                delay: 0,
              });
            } else {
              addBullet(state, {
                kind: 'cyan_knife',
                x,
                y: a.y - 10,
                vx: 0,
                vy: 96,
                w: 14,
                h: 22,
                r: 6,
                damage: 8,
                color: '#e8fbff',
                accent: '#4de8ff',
                maxAge: 2.6,
                delay: 0.22,
              });
            }
          }
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'orange': {
      // Sweeping orange energy waves — KEEP MOVING to avoid damage!
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.78;
        const fromLeft = state.attackSubStep % 2 === 0;
        addBullet(state, {
          kind: 'orange_wave',
          x: fromLeft ? a.x - 10 : a.x + a.w + 10,
          y: a.y + a.h / 2,
          vx: fromLeft ? 132 : -132,
          vy: 0,
          w: 14,
          h: a.h - 14,
          r: 7,
          damage: 8,
          color: '#ff962e',
          accent: '#ffe44d',
          rule: 'move',
          maxAge: 3.2,
          delay: 0.22,
        });
        // Bonus green heal floating near center
        if (state.attackSubStep % 2 === 1) {
          addBullet(state, {
            kind: 'heal_orb',
            x: a.x + 56 + ((state.attackSubStep * 53) % (a.w - 112)),
            y: a.y + 18 + ((state.attackSubStep * 29) % (a.h - 36)),
            vx: 0,
            vy: 0,
            w: 10,
            h: 10,
            r: 6,
            damage: 0,
            heal: 5,
            color: '#44e86a',
            accent: '#e2ffe9',
            maxAge: 2.8,
            delay: 0,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'blue': {
      // Gravity jumping platformer — ballet shoes slide across the floor!
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.92;
        const fromLeft = state.attackSubStep % 2 === 0;
        const tall = state.attackSubStep % 3 === 2;
        const h = tall ? 26 : 16;
        addBullet(state, {
          kind: 'blue_shoe',
          x: fromLeft ? a.x - 10 : a.x + a.w + 10,
          y: a.y + a.h - h / 2 - 4,
          vx: fromLeft ? 104 : -104,
          vy: 0,
          w: 18,
          h,
          r: 7,
          damage: 8,
          color: '#6ca0ff',
          accent: '#ffffff',
          maxAge: 3.6,
          delay: 0.14,
        });
        // High healing note you jump to grab!
        if (state.attackSubStep % 2 === 0) {
          addBullet(state, {
            kind: 'heal_orb',
            x: fromLeft ? a.x + a.w + 6 : a.x - 6,
            y: a.y + a.h - 46,
            vx: fromLeft ? -72 : 72,
            vy: 0,
            w: 9,
            h: 9,
            r: 6,
            damage: 0,
            heal: 5,
            color: '#44e86a',
            accent: '#e2ffe9',
            maxAge: 4.0,
            delay: 0,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'purple': {
      // 3 notebook lines — switch smoothly between lane 0, 1, 2
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.62;
        const lanes = [a.y + 24, a.y + 56, a.y + 88];
        const safeLane = state.attackSubStep % 3;
        const fromLeft = state.attackSubStep % 2 === 0;
        for (let l = 0; l < 3; l++) {
          if (l === safeLane) {
            if (state.attackSubStep % 2 === 1) {
              addBullet(state, {
                kind: 'heal_orb',
                x: fromLeft ? a.x - 8 : a.x + a.w + 8,
                y: lanes[l],
                vx: fromLeft ? 88 : -88,
                vy: 0,
                w: 9,
                h: 9,
                r: 6,
                damage: 0,
                heal: 5,
                color: '#44e86a',
                accent: '#e2ffe9',
                maxAge: 3.6,
                delay: 0,
              });
            }
            continue;
          }
          if ((l + state.attackSubStep) % 3 === 1) continue;
          const word = PURPLE_WORDS[(state.attackSubStep + l) % PURPLE_WORDS.length];
          addBullet(state, {
            kind: 'purple_word',
            x: fromLeft ? a.x - 16 : a.x + a.w + 16,
            y: lanes[l],
            vx: fromLeft ? 104 : -104,
            vy: 0,
            w: 28,
            h: 12,
            r: 6,
            damage: 8,
            color: '#c85aff',
            accent: '#ffffff',
            text: word,
            lane: l,
            maxAge: 3.6,
            delay: 0.14,
          });
        }
        state.attackSubStep++;
      }
      break;
    }

    case 'green': {
      // Directional frying-pan shield around center soul!
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.64;
        const dirs: Array<'up' | 'down' | 'left' | 'right'> = ['up', 'left', 'right', 'down'];
        const dir = dirs[(state.attackSubStep * 3 + Math.floor(state.totalTime)) % dirs.length];
        const isHeal = state.attackSubStep % 3 === 2;
        const speed = isHeal ? 62 : 94;
        let sx = cx;
        let sy = a.y + a.h / 2;
        let vx = 0;
        let vy = 0;
        if (dir === 'up') {
          sy = a.y - 4;
          vy = speed;
        } else if (dir === 'down') {
          sy = a.y + a.h + 4;
          vy = -speed;
        } else if (dir === 'left') {
          sx = a.x + 28;
          vx = speed;
        } else {
          sx = a.x + a.w - 28;
          vx = -speed;
        }
        addBullet(state, {
          kind: isHeal ? 'heal_orb' : 'green_spark',
          x: sx,
          y: sy,
          vx,
          vy,
          w: isHeal ? 10 : 12,
          h: isHeal ? 10 : 12,
          r: isHeal ? 6 : 6,
          damage: isHeal ? 0 : 8,
          heal: isHeal ? 5 : 0,
          color: isHeal ? '#44e86a' : '#ffe44d',
          accent: isHeal ? '#e2ffe9' : '#ff962e',
          dir,
          blockable: !isHeal,
          maxAge: 3.4,
          delay: 0.08,
        });
        state.attackSubStep++;
      }
      break;
    }

    case 'yellow': {
      // Justice shooter! Targets descend from above — blast them with [Z/Enter/Space]!
      if (state.attackWaveTimer <= 0) {
        state.attackWaveTimer = 0.68;
        const tx = a.x + 42 + ((state.attackSubStep * 67) % (a.w - 84));
        const isHeal = state.attackSubStep % 3 === 2;
        addBullet(state, {
          kind: isHeal ? 'heal_orb' : 'yellow_target',
          x: tx,
          y: a.y - 6,
          vx: Math.sin(state.attackSubStep * 1.3) * 26,
          vy: isHeal ? 48 : 54,
          w: 14,
          h: 14,
          r: 7,
          damage: isHeal ? 0 : 8,
          heal: isHeal ? 5 : 0,
          color: isHeal ? '#44e86a' : '#ffe44d',
          accent: '#ff3355',
          hp: 1,
          shootable: !isHeal,
          maxAge: 4.0,
          delay: 0,
          angle: 0,
          vAngle: 4,
        });
        state.attackSubStep++;
      }
      void sfx;
      break;
    }
  }
}
