/**
 * Self-contained state machine & physics engine for Shatteredtale's reimagined Omega Flowey battle.
 *
 * Strictly isolated to `enemyId === "omega_flowey_boss"`:
 * - Act I: 6 alternating Nightmare Bullet-Hell turns <-> 6 unique Human Soul minigames.
 * - Act II: All 6 souls shatter Flowey's DEF to 0 -> "FINALE" transformation.
 * - Act III: Fake Game Over / SAVE FILE 03 trap -> 6-Soul Rebellion -> Final Shattering Blow!
 */
import { explodeBomb, getAttackDuration, getAttackTitle, NIGHTMARE_ATTACK_ORDER, tickNightmareAttack } from './attacks';
import { getSoulDuration, tickSoulMinigame } from './soulMinigames';
import {
  HUMAN_SOULS,
  type OmegaFloweyState,
  type OmegaInputState,
  type OmegaSfxEvent,
  type OmegaTickResult,
  type SoulId,
} from './types';

const DEFAULT_ARENA = { x: 24, y: 92, w: 272, h: 112 };
const INTRO_DURATION_SEC = 2.4;
const FIRST_ATTACK_GRACE_SEC = 1.0;
const PHASE_ENTRY_GRACE_SEC = 0.55;

function isDamagePhase(phase: OmegaFloweyState['phase']): boolean {
  return phase === 'nightmare_dodge' || phase === 'soul_minigame' || phase === 'finale_dodge';
}

export function createOmegaFloweyState(): OmegaFloweyState {
  return {
    phase: 'intro',
    phaseTimer: INTRO_DURATION_SEC,
    totalTime: 0,
    turnCount: 0,

    hp: 6000,
    maxHp: 6000,
    def: 999,
    face: 'smug',
    hurtTimer: 0,
    shakeTimer: 0,
    shakeMag: 0,
    hitstopTimer: 0,
    flashAlpha: 0,
    flashColor: '#ff2a3c',
    jawOpen: 0.25,
    crtGlitch: 0.25,
    speechText: 'HAHAHA! SOBREVIVA SE PUDER!!',
    bannerText: 'ARQUIVO 02',
    flavorText: '* ...',

    menuIndex: 0,
    helpUnlocked: false,
    targetCursor: 0,
    targetDir: 1,
    lastDamage: 0,
    slashTimer: 0,
    slashCrit: false,

    arena: { ...DEFAULT_ARENA },
    soulX: 160,
    soulY: 148,
    soulVx: 0,
    soulVy: 0,
    soulGrounded: true,
    soulMovedThisTick: false,
    invulnTimer: 0,
    purpleLane: 1,
    shieldDir: 'up',
    shotCooldown: 0,
    yellowScore: 0,

    soulsFreed: [],
    activeSoul: null,
    soulIndex: 0,
    soulHpGained: 0,

    currentAttack: 'finger_guns',
    attackWaveTimer: 0.48,
    attackSubStep: 0,
    attackDuration: getAttackDuration('finger_guns'),
    saveSnapX: 160,
    saveSnapY: 148,
    saveSnapshotActive: false,
    saveRewindTriggered: false,
    saveBannerTimer: 0,

    fakeGameOverTriggered: false,
    finaleActive: false,
    finaleFightReady: false,
    rebellionBeams: 0,
    finalBlowReady: false,

    musicMode: 'none',
    nextBulletId: 1,
    bullets: [],
    popups: [],
    particles: [],

    liveButtons: [],
    buttonSpawnTimer: 1.5,
    continuousFightCooldown: 0,
    nextButtonId: 1,
    corruptedDeathTriggered: false,
  };
}

function addPopup(state: OmegaFloweyState, x: number, y: number, text: string, color: string): void {
  state.popups.push({ x, y, vy: -22, text, color, age: 0, maxAge: 0.9 });
}

function burstParticles(state: OmegaFloweyState, x: number, y: number, color: string, count = 8): void {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const spd = 25 + Math.random() * 65;
    state.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 2 + (i % 2),
      color,
      age: 0,
      maxAge: 0.45 + Math.random() * 0.25,
    });
  }
}

function startNightmareDodge(
  state: OmegaFloweyState,
  attackId = NIGHTMARE_ATTACK_ORDER[state.turnCount % NIGHTMARE_ATTACK_ORDER.length],
  isFreshTransition = false,
): void {
  const enteringFromNonCombat =
    state.phase !== 'nightmare_dodge' && state.phase !== 'finale_dodge';
  const isFirstAttack = state.turnCount === 0 && !state.finaleActive && enteringFromNonCombat;

  // V7.0.2: Clear stale bullets/buttons whenever entering combat from a non-combat phase
  // or transitioning into Finale, so zero residual hazards can cause phantom damage.
  if (
    enteringFromNonCombat ||
    isFreshTransition ||
    (state.finaleActive && state.currentAttack !== 'finale_barrage')
  ) {
    state.bullets = [];
    state.liveButtons = [];
    state.soulVx = 0;
    state.soulVy = 0;
    state.soulMovedThisTick = false;
    state.buttonSpawnTimer = state.finaleActive ? 0.6 : 1.5;
  }

  if (isFirstAttack) {
    state.soulX = state.arena.x + state.arena.w / 2;
    state.soulY = state.arena.y + state.arena.h / 2;
    state.invulnTimer = Math.max(state.invulnTimer, FIRST_ATTACK_GRACE_SEC);
  } else if (enteringFromNonCombat || isFreshTransition) {
    state.invulnTimer = Math.max(state.invulnTimer, PHASE_ENTRY_GRACE_SEC);
  }

  state.currentAttack = state.finaleActive ? 'finale_barrage' : attackId;
  state.attackDuration = getAttackDuration(state.currentAttack);
  state.phase = state.finaleActive ? 'finale_dodge' : 'nightmare_dodge';
  state.phaseTimer = state.attackDuration;
  state.attackWaveTimer = isFirstAttack ? 0.48 : enteringFromNonCombat ? 0.35 : 0.24;
  state.attackSubStep = 0;
  state.saveSnapshotActive = false;
  state.saveRewindTriggered = false;
  state.saveBannerTimer = 0;
  state.bannerText = getAttackTitle(state.currentAttack);
  state.face = state.finaleActive ? 'panic' : state.currentAttack === 'save_glitch_storm' ? 'save_mock' : 'angry';
  state.musicMode = state.finaleActive ? 'omega_finale' : 'omega_nightmare';
}

function startSoulSequence(state: OmegaFloweyState, sfx: OmegaSfxEvent[]): void {
  const nextSoul = HUMAN_SOULS[state.soulIndex];
  if (!nextSoul) {
    startFinaleTransition(state, sfx);
    return;
  }
  state.bullets = [];
  state.liveButtons = [];
  state.activeSoul = nextSoul.id;
  state.phase = 'soul_intro';
  state.phaseTimer = 1.65;
  state.bannerText = `ALMA ${nextSoul.label}`;
  state.face = 'glitch';
  state.crtGlitch = 0.65;
  state.musicMode = 'omega_soul_box';
  sfx.push('save_glitch');
}

function startFinaleTransition(state: OmegaFloweyState, sfx: OmegaSfxEvent[]): void {
  state.bullets = [];
  state.liveButtons = [];
  state.activeSoul = null;
  state.finaleActive = true;
  state.def = 0;
  state.phase = 'finale_transition';
  state.phaseTimer = 2.4;
  state.face = 'panic';
  state.speechText = 'O QUÊ?! AS ALMAS ESTÃO ME DESOBEDECENDO!!';
  state.bannerText = 'DEFESA: 0!!';
  state.flashColor = '#ffffff';
  state.flashAlpha = 0.75;
  state.shakeTimer = 0.6;
  state.shakeMag = 5;
  state.musicMode = 'omega_finale';
  sfx.push('soul_break');
}

function updatePlayerMovement(
  state: OmegaFloweyState,
  dt: number,
  input: OmegaInputState,
  sfx: OmegaSfxEvent[],
): void {
  const a = state.arena;
  const prevX = state.soulX;
  const prevY = state.soulY;

  if (state.phase === 'soul_minigame' && state.activeSoul === 'purple') {
    // Discrete 3-lane vertical snap
    if (input.upPressed && state.purpleLane > 0) {
      state.purpleLane--;
      sfx.push('menu_move');
    } else if (input.downPressed && state.purpleLane < 2) {
      state.purpleLane++;
      sfx.push('menu_move');
    }
    const lanes = [a.y + 24, a.y + 56, a.y + 88];
    state.soulY += (lanes[state.purpleLane] - state.soulY) * Math.min(1, dt * 18);
    state.soulX += input.axisX * 108 * dt;
  } else if (state.phase === 'soul_minigame' && state.activeSoul === 'blue') {
    // Gravity jump platformer!
    state.soulX += input.axisX * 112 * dt;
    if ((input.upPressed || input.confirmPressed) && state.soulGrounded) {
      state.soulVy = -215;
      state.soulGrounded = false;
      sfx.push('jump');
    }
    state.soulVy += 520 * dt;
    state.soulY += state.soulVy * dt;
    const floorY = a.y + a.h - 10;
    if (state.soulY >= floorY) {
      state.soulY = floorY;
      state.soulVy = 0;
      state.soulGrounded = true;
    }
  } else if (state.phase === 'soul_minigame' && state.activeSoul === 'green') {
    // Locked center soul; arrows turn frying-pan shield!
    state.soulX = a.x + a.w / 2;
    state.soulY = a.y + a.h / 2;
    if (input.upPressed || input.axisY < -0.4) state.shieldDir = 'up';
    else if (input.downPressed || input.axisY > 0.4) state.shieldDir = 'down';
    else if (input.leftPressed || input.axisX < -0.4) state.shieldDir = 'left';
    else if (input.rightPressed || input.axisX > 0.4) state.shieldDir = 'right';
  } else {
    // Full free-form 8-way bullet-hell movement (Cyan/Orange/Yellow/Nightmare/Finale)
    const speed = state.phase === 'soul_minigame' && state.activeSoul === 'yellow' ? 118 : 108;
    state.soulX += input.axisX * speed * dt;
    state.soulY += input.axisY * speed * dt;

    // Yellow Soul upward shooter!
    if (state.phase === 'soul_minigame' && state.activeSoul === 'yellow') {
      state.shotCooldown = Math.max(0, state.shotCooldown - dt);
      if ((input.confirmPressed || input.confirmHeld) && state.shotCooldown <= 0) {
        state.shotCooldown = 0.19;
        sfx.push('gun_shot');
        state.bullets.push({
          id: state.nextBulletId++,
          kind: 'player_shot',
          x: state.soulX,
          y: state.soulY - 8,
          vx: 0,
          vy: -215,
          w: 4,
          h: 10,
          r: 4,
          damage: 0,
          color: '#ffe44d',
          age: 0,
          maxAge: 1.5,
          delay: 0,
        });
      }
    }
  }

  state.soulX = Math.max(a.x + 8, Math.min(a.x + a.w - 8, state.soulX));
  state.soulY = Math.max(a.y + 8, Math.min(a.y + a.h - 8, state.soulY));
  state.soulMovedThisTick = Math.hypot(state.soulX - prevX, state.soulY - prevY) > 0.25;
}

function updateBulletsAndCollisions(
  state: OmegaFloweyState,
  dt: number,
  sfx: OmegaSfxEvent[],
): { hpDelta: number } {
  let hpDelta = 0;
  const a = state.arena;
  const newExplosions: typeof state.bullets = [];

  for (const b of state.bullets) {
    if (b.dead) continue;
    b.age += dt;
    if (b.age >= b.maxAge) {
      b.dead = true;
      continue;
    }

    // Rewind history for save_glitch_storm!
    if (b.kind === 'glitch_petal') {
      if (!b.reversing) {
        b.history?.push({ x: b.x, y: b.y });
        if (b.age >= b.delay) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }
      } else if (b.history && b.history.length > 0) {
        const pt = b.history.pop()!;
        b.x = pt.x;
        b.y = pt.y;
      } else {
        b.dead = true;
        continue;
      }
    } else if (b.age >= b.delay || b.kind === 'bomb') {
      if (b.ax) b.vx += b.ax * dt;
      if (b.ay) b.vy += b.ay * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }

    if (b.vAngle) b.angle = (b.angle ?? 0) + b.vAngle * dt;

    // Bouncing eyeballs stay inside arena
    if (b.bounce) {
      if (b.x < a.x + b.r && b.vx < 0) b.vx *= -1;
      if (b.x > a.x + a.w - b.r && b.vx > 0) b.vx *= -1;
      if (b.y < a.y + b.r && b.vy < 0) b.vy *= -1;
      if (b.y > a.y + a.h - b.r && b.vy > 0) b.vy *= -1;
    }

    // Petal bomb fuse countdown!
    if (b.kind === 'bomb' && !b.exploded && b.age >= (b.fuse ?? 1.0)) {
      newExplosions.push(b);
      continue;
    }

    // Player shots hitting shootable Yellow targets
    if (b.kind === 'player_shot') {
      for (const other of state.bullets) {
        if (other.dead || !other.shootable) continue;
        if (Math.hypot(b.x - other.x, b.y - other.y) <= b.r + other.r + 3) {
          b.dead = true;
          other.dead = true;
          state.yellowScore++;
          burstParticles(state, other.x, other.y, '#ffe44d', 6);
          addPopup(state, other.x, other.y - 6, '+1', '#ffe44d');
          sfx.push('shield_block');
          break;
        }
      }
      continue;
    }

    // Skip telegraph frames for lethal collisions
    if (b.age < b.delay) continue;

    // Hit detection against player soul
    const dx = Math.abs(state.soulX - b.x);
    const dy = Math.abs(state.soulY - b.y);
    const hit =
      b.kind === 'jaw_bar' || b.kind === 'cyan_knife' || b.kind === 'orange_wave' || b.kind === 'purple_word' || b.kind === 'blue_shoe'
        ? dx < b.w / 2 + 3 && dy < b.h / 2 + 3
        : Math.hypot(dx, dy) < b.r + 3.5;

    if (!hit) {
      // Green frying-pan shield intercepts approaching sparks!
      if (b.blockable && state.phase === 'soul_minigame' && state.activeSoul === 'green') {
        const dist = Math.hypot(dx, dy);
        if (dist <= 18 && b.dir === state.shieldDir) {
          b.dead = true;
          burstParticles(state, b.x, b.y, '#44e86a', 5);
          sfx.push('shield_block');
        }
      }
      continue;
    }

    // Healing orb contact
    if (b.heal && b.heal > 0) {
      hpDelta += b.heal;
      b.dead = true;
      state.soulHpGained += b.heal;
      addPopup(state, state.soulX, state.soulY - 10, `+${b.heal}`, '#44e86a');
      sfx.push('soul_heal');
      continue;
    }

    // Cyan / Orange special Undertale rules!
    if (b.rule === 'still' && !state.soulMovedThisTick) continue;
    if (b.rule === 'move' && state.soulMovedThisTick) continue;

    // Apply damage if not invulnerable
    if (state.invulnTimer <= 0 && b.damage > 0) {
      hpDelta -= b.damage;
      state.invulnTimer = 0.72;
      state.shakeTimer = 0.2;
      state.shakeMag = 3.5;
      state.flashColor = '#ff2a3c';
      state.flashAlpha = 0.28;
      if (b.kind !== 'jaw_bar' && b.kind !== 'orange_wave' && b.kind !== 'cyan_knife') {
        b.dead = true;
      }
      sfx.push('hit');
    }
  }

  for (const bomb of newExplosions) explodeBomb(state, bomb, sfx);
  state.bullets = state.bullets.filter((b) => !b.dead);
  return { hpDelta };
}

/** Main 60Hz tick for Omega Flowey. */
export function tickOmegaFlowey(
  state: OmegaFloweyState,
  rawDt: number,
  input: OmegaInputState,
): OmegaTickResult {
  const dt = Math.min(0.05, Math.max(0, rawDt));
  const sfx: OmegaSfxEvent[] = [];
  let hpDelta = 0;

  state.totalTime += dt;
  state.hurtTimer = Math.max(0, state.hurtTimer - dt);
  state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.6);
  state.crtGlitch = Math.max(0, state.crtGlitch - dt * 1.1);
  state.invulnTimer = Math.max(0, state.invulnTimer - dt);
  state.saveBannerTimer = Math.max(0, state.saveBannerTimer - dt);

  // Update floating popups & particles
  for (const p of state.popups) {
    p.age += dt;
    p.y += p.vy * dt;
  }
  state.popups = state.popups.filter((p) => p.age < p.maxAge);
  for (const pt of state.particles) {
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
  }
  state.particles = state.particles.filter((pt) => pt.age < pt.maxAge);

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return { hpDelta: 0, died: false, victory: false, musicMode: state.musicMode, sfx };
  }

  const phaseBeforeTick = state.phase;
  state.phaseTimer -= dt;

  switch (state.phase) {
    case 'intro': {
      // V7.0.2: Intro is strictly non-combat — zero offensive projectiles, zero damage.
      if (state.bullets.length > 0) state.bullets = [];
      if (state.liveButtons.length > 0) state.liveButtons = [];
      if (state.phaseTimer <= 1.35 && state.face !== 'laugh') {
        state.face = 'laugh';
        state.crtGlitch = 0.8;
        state.shakeTimer = 0.35;
        state.shakeMag = 3.0;
        state.flashColor = '#ff2a3c';
        state.flashAlpha = 0.45;
        sfx.push('laugh');
      }
      if (state.phaseTimer <= 0 || (input.confirmPressed && state.phaseTimer < 1.2)) {
        state.bullets = [];
        state.liveButtons = [];
        state.invulnTimer = 0;
        state.phase = 'menu';
        state.menuIndex = 0;
        state.helpUnlocked = false;
        state.face = 'smug';
        state.bannerText = 'TURNO 1';
        state.flavorText = '* OMEGA FLOWEY domina a tela! Lute ou peça ajuda para sobreviver!';
        state.musicMode = 'omega_nightmare';
      }
      break;
    }

    case 'menu': {
      // V7.0.2: Opening menu is strictly non-combat — player must choose before attacks begin.
      if (state.bullets.length > 0) state.bullets = [];
      if (state.liveButtons.length > 0) state.liveButtons = [];
      if (input.leftPressed || input.rightPressed || input.upPressed || input.downPressed) {
        state.menuIndex = state.menuIndex === 0 ? 1 : 0;
        sfx.push('menu_move');
      }
      if (input.confirmPressed) {
        sfx.push('confirm');
        if (state.menuIndex === 0) {
          state.phase = 'fight_timing';
          state.targetCursor = 0;
          state.targetDir = 1;
        } else {
          if (state.helpUnlocked && state.soulIndex < HUMAN_SOULS.length) {
            state.helpUnlocked = false;
            startSoulSequence(state, sfx);
          } else if (state.finaleActive) {
            // In Finale, praying heals the player!
            hpDelta += 14;
            addPopup(state, 160, 140, '+14 ALMAS!', '#44e86a');
            sfx.push('soul_heal');
            startNightmareDodge(state, 'finale_barrage', true);
          } else {
            state.flavorText = '* Você chamou por ajuda... mas precisa sobreviver ao turno antes!';
            sfx.push('laugh');
            startNightmareDodge(state, undefined, true);
          }
        }
      }
      break;
    }

    case 'final_blow_menu': {
      if (input.confirmPressed) {
        sfx.push('final_shatter');
        state.hp = 0;
        state.lastDamage = 999999;
        state.face = 'broken';
        state.phase = 'defeat_anim';
        state.phaseTimer = 2.4;
        state.speechText = '...NÃO... POR QUE... AS ALMAS...';
        state.flashColor = '#ffffff';
        state.flashAlpha = 0.9;
        state.shakeTimer = 0.85;
        state.shakeMag = 6;
        burstParticles(state, 160, 48, '#ffe44d', 20);
        burstParticles(state, 160, 48, '#ff2a3c', 16);
      }
      break;
    }

    case 'fight_timing': {
      state.targetCursor += state.targetDir * dt * 1.45;
      if (state.targetCursor >= 1) {
        state.targetCursor = 1;
        state.targetDir = -1;
      } else if (state.targetCursor <= 0) {
        state.targetCursor = 0;
        state.targetDir = 1;
      }
      if (input.confirmPressed) {
        const dist = Math.abs(state.targetCursor - 0.5);
        const crit = dist <= 0.08;
        const base = state.finaleActive ? 1150 : 95;
        const mult = Math.max(0.45, 1.35 - dist * 1.9);
        const dmg = Math.max(25, Math.round(base * mult));
        state.lastDamage = dmg;
        state.slashCrit = crit;
        state.slashTimer = 0.55;
        state.hp = Math.max(0, state.hp - dmg);
        state.hurtTimer = 0.45;
        state.hitstopTimer = crit ? 0.09 : 0.04;
        state.shakeTimer = 0.25;
        state.shakeMag = crit ? 5 : 3;
        state.face = 'hurt';
        state.phase = 'fight_anim';
        state.phaseTimer = 0.65;
        sfx.push('slash');
        burstParticles(state, 160, 48, crit ? '#ffe44d' : '#ff3355', 10);
      }
      break;
    }

    case 'fight_anim': {
      state.slashTimer = Math.max(0, state.slashTimer - dt);
      if (state.phaseTimer <= 0) {
        // Trigger Act III Fake Game Over when Flowey first reaches 0 HP!
        if (state.hp <= 0 && !state.fakeGameOverTriggered) {
          state.fakeGameOverTriggered = true;
          state.hp = 6000; // Fake SAVE reload restores him!
          state.phase = 'fake_gameover';
          state.phaseTimer = 2.6;
          state.face = 'save_mock';
          state.musicMode = 'none';
          sfx.push('fake_crash');
          return { hpDelta: 0, died: false, victory: false, musicMode: 'none', sfx };
        }
        // After attacking during Nightmare or Finale, launch dodge wave!
        startNightmareDodge(state, undefined, true);
        state.turnCount++;
      }
      break;
    }

    case 'nightmare_dodge':
    case 'finale_dodge': {
      updatePlayerMovement(state, dt, input, sfx);
      tickNightmareAttack(state, dt, sfx);
      const col = updateBulletsAndCollisions(state, dt, sfx);
      hpDelta += col.hpDelta;

      // Update live floating in-arena commands (NO traditional turn menus!)
      state.continuousFightCooldown = Math.max(0, state.continuousFightCooldown - dt);
      state.buttonSpawnTimer -= dt;
      if (state.buttonSpawnTimer <= 0 && state.liveButtons.length < (state.finaleActive ? 2 : 1)) {
        const a = state.arena;
        const spawnAct = !state.finaleActive && state.soulIndex < HUMAN_SOULS.length && (state.nextButtonId % 2 === 1 || state.turnCount >= 1);
        const kind: 'fight' | 'act' = spawnAct ? 'act' : 'fight';
        const w = kind === 'act' ? 54 : 50;
        const h = 16;
        const slot = state.nextButtonId % 4;
        const posX = slot === 0 ? a.x + 28 : slot === 1 ? a.x + a.w - 28 - w : slot === 2 ? a.x + 76 : a.x + a.w - 76 - w;
        const posY = slot % 2 === 0 ? a.y + a.h - 26 : a.y + 18;
        state.liveButtons.push({
          id: state.nextButtonId++,
          kind,
          label: kind === 'act' ? 'AGIR!' : 'LUTAR!',
          x: posX,
          y: posY,
          w,
          h,
          age: 0,
          maxAge: state.finaleActive ? 4.4 : 4.2,
          color: kind === 'act' ? '#44e86a' : '#ff962e',
          pulse: 0,
        });
        state.buttonSpawnTimer = state.finaleActive ? 1.35 : 2.3;
        sfx.push('menu_move');
      }

      // Tick floating buttons & check SOUL collision / Confirm press
      for (const btn of state.liveButtons) {
        btn.age += dt;
        btn.pulse += dt * 10;
        const inside =
          state.soulX >= btn.x - 4 &&
          state.soulX <= btn.x + btn.w + 4 &&
          state.soulY >= btn.y - 4 &&
          state.soulY <= btn.y + btn.h + 4;
        const trigger = inside || (input.confirmPressed && btn.age >= 0.2);
        if (!trigger) continue;

        btn.age = btn.maxAge;
        if (btn.kind === 'act' && state.soulIndex < HUMAN_SOULS.length) {
          state.liveButtons = [];
          sfx.push('confirm');
          startSoulSequence(state, sfx);
          return { hpDelta, died: false, victory: false, musicMode: state.musicMode, sfx };
        }
        // LUTAR hit executes immediately mid-chaos!
        if (state.continuousFightCooldown <= 0) {
          state.continuousFightCooldown = 0.35;
          const dmg = state.finaleActive ? 1250 : 120;
          state.lastDamage = dmg;
          state.hp = Math.max(0, state.hp - dmg);
          state.hurtTimer = 0.4;
          state.slashTimer = 0.45;
          state.slashCrit = state.finaleActive;
          state.shakeTimer = 0.22;
          state.shakeMag = state.finaleActive ? 5 : 3;
          state.face = 'hurt';
          addPopup(state, 160, 46, `-${dmg}`, state.finaleActive ? '#ffe44d' : '#ff5566');
          burstParticles(state, 160, 48, state.finaleActive ? '#ffe44d' : '#ff3355', 10);
          sfx.push('slash');
          if (state.hp <= 0 && !state.fakeGameOverTriggered) {
            state.fakeGameOverTriggered = true;
            state.liveButtons = [];
            state.bullets = [];
            state.hp = 6000;
            state.phase = 'fake_gameover';
            state.phaseTimer = 2.6;
            state.face = 'save_mock';
            state.musicMode = 'none';
            sfx.push('fake_crash');
            return { hpDelta: 0, died: false, victory: false, musicMode: 'none', sfx };
          }
        }
        break;
      }
      state.liveButtons = state.liveButtons.filter((b) => b.age < b.maxAge);

      // Seamless continuous attack chaining (NO return to turn menu!)
      if (state.phaseTimer <= 0) {
        state.turnCount++;
        if (state.finaleActive) {
          startNightmareDodge(state, 'finale_barrage');
        } else {
          startNightmareDodge(state);
        }
      }
      break;
    }

    case 'soul_intro': {
      if (state.phaseTimer <= 0) {
        state.phase = 'soul_minigame';
        state.phaseTimer = getSoulDuration();
        state.attackWaveTimer = 0.25;
        state.attackSubStep = 0;
        state.soulHpGained = 0;
        state.yellowScore = 0;
        state.purpleLane = 1;
        state.soulX = state.arena.x + state.arena.w / 2;
        state.soulY =
          state.activeSoul === 'blue' ? state.arena.y + state.arena.h - 10 : state.arena.y + state.arena.h / 2;
        state.soulVx = 0;
        state.soulVy = 0;
        state.soulGrounded = true;
      }
      break;
    }

    case 'soul_minigame': {
      const soul = state.activeSoul ?? 'cyan';
      updatePlayerMovement(state, dt, input, sfx);
      tickSoulMinigame(state, soul, dt, sfx);
      const col = updateBulletsAndCollisions(state, dt, sfx);
      hpDelta += col.hpDelta;

      if (state.phaseTimer <= 0) {
        // Soul breaks free and damages Omega Flowey massively!
        state.bullets = [];
        if (!state.soulsFreed.includes(soul)) {
          state.soulsFreed.push(soul);
          state.soulIndex = state.soulsFreed.length;
        }
        const breakDmg = 450;
        state.hp = Math.max(1200, state.hp - breakDmg);
        state.def = Math.max(0, 999 - state.soulsFreed.length * 165);
        hpDelta += 14;
        state.hurtTimer = 0.65;
        state.shakeTimer = 0.4;
        state.shakeMag = 4.5;
        state.flashColor = HUMAN_SOULS.find((s) => s.id === soul)?.color ?? '#ffffff';
        state.flashAlpha = 0.5;
        state.face = 'panic';
        state.phase = 'soul_break';
        state.phaseTimer = 1.9;
        const soulDef = HUMAN_SOULS.find((s) => s.id === soul)!;
        state.speechText = `ALMA ${soulDef.label} LIBERTADA! (-${breakDmg} HP, +14 HP)`;
        sfx.push('soul_break');
        addPopup(state, 160, 40, `-${breakDmg}`, soulDef.color);
        burstParticles(state, 160, 48, soulDef.color, 14);
      }
      break;
    }

    case 'soul_break': {
      if (state.phaseTimer <= 0 || (input.confirmPressed && state.phaseTimer < 1.3)) {
        if (state.soulsFreed.length >= HUMAN_SOULS.length) {
          startFinaleTransition(state, sfx);
        } else {
          state.activeSoul = null;
          state.face = 'angry';
          state.musicMode = 'omega_nightmare';
          state.turnCount++;
          startNightmareDodge(state);
        }
      }
      break;
    }

    case 'finale_transition': {
      if (state.phaseTimer <= 0) {
        hpDelta += Math.max(0, input.maxHp - input.hp);
        state.liveButtons = [];
        state.buttonSpawnTimer = 0.6;
        startNightmareDodge(state, 'finale_barrage');
      }
      break;
    }

    case 'fake_gameover': {
      if (state.phaseTimer <= 0 || (input.confirmPressed && state.phaseTimer < 1.4)) {
        state.phase = 'soul_rebellion';
        state.phaseTimer = 2.4;
        state.rebellionBeams = 0;
        state.face = 'souls_rebel';
        state.speechText = 'ARQUIVO 03 — RECUSADO PELAS SEIS ALMAS!!';
        state.flashColor = '#ffffff';
        state.flashAlpha = 0.7;
        state.shakeTimer = 0.65;
        state.shakeMag = 5.5;
        state.musicMode = 'omega_finale';
        sfx.push('soul_break');
      }
      break;
    }

    case 'soul_rebellion': {
      state.rebellionBeams = Math.min(1, 1 - Math.max(0, state.phaseTimer) / 2.4);
      if (state.phaseTimer <= 0) {
        state.hp = 1;
        state.def = 0;
        state.face = 'broken';
        state.finalBlowReady = true;
        state.phase = 'final_blow_menu';
        state.bannerText = 'GOLPE FINAL';
        state.flavorText = '* Flowey perdeu o controle do arquivo. Dê o golpe final.';
      }
      break;
    }

    case 'defeat_anim': {
      if (state.phaseTimer <= 0) {
        state.phase = 'victory';
        return { hpDelta: 0, died: false, victory: true, musicMode: 'none', sfx };
      }
      break;
    }

    case 'victory': {
      return { hpDelta: 0, died: false, victory: true, musicMode: 'none', sfx };
    }
  }

  // V7.0.2: Non-damage phases can never inflict negative hpDelta or kill the player.
  if (!isDamagePhase(phaseBeforeTick) && hpDelta < 0) {
    hpDelta = 0;
  }

  // Clamp & sanitize HP so invalid initial HP (<= 0 or NaN) or phase transitions
  // can never trigger a phantom death without real damage taken in a combat phase.
  const safeMaxHp = Number.isFinite(input.maxHp) && input.maxHp > 0 ? input.maxHp : 40;
  const safeHp = Number.isFinite(input.hp) ? Math.max(0, Math.min(safeMaxHp, input.hp)) : safeMaxHp;
  const nextHp = Math.min(safeMaxHp, safeHp + hpDelta);
  const canDie = isDamagePhase(phaseBeforeTick) && isDamagePhase(state.phase) && hpDelta < 0;
  const died = canDie && nextHp <= 0;

  return {
    hpDelta,
    died,
    victory: false,
    musicMode: state.musicMode,
    sfx,
  };
}
