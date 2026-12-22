/**
 * Pure, deterministic choreography & character movement math for Shatteredtale V4.2.
 * Zero DOM/Canvas imports so every sequence and safety bound can be unit-tested
 * with `node:test`.
 */
import type {
  ActorState,
  Bounds,
  BridgeBrothersSample,
  Dir,
  DirectorState,
  EmoteKind,
  SilhouetteSample,
  Waypoint,
} from './types';

export const SURPRISE_DURATIONS: Readonly<Record<string, number>> = {
  blue: 2.35,
  brothers_bridge: 1.9,
  undyne: 1.5,
  toriel_interrupt: 1.45,
  asgore_mercy: 1.35,
  barrier_shatter: 1.5,
  kitchen_burst: 1.15,
  kid_fall: 1.45,
  kid_save: 1.2,
};

export function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutQuad(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export function computeHopOffset(t: number, height = 8): number {
  const c = clamp01(t);
  const v = -Math.sin(c * Math.PI) * height;
  return Object.is(v, -0) ? 0 : v;
}

/**
 * Determines which cardinal direction actor A should face to look at B,
 * with a small deadzone to prevent jitter when nearly aligned.
 */
export function computeFacingToward(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  currentFacing: Dir,
  deadzone = 6,
): Dir {
  const dx = bx - ax;
  const dy = by - ay;
  if (Math.hypot(dx, dy) < deadzone) return currentFacing;
  if (Math.abs(dx) > Math.abs(dy) + 2) {
    return dx < 0 ? 'left' : 'right';
  }
  if (Math.abs(dy) > Math.abs(dx) + 2) {
    return dy < 0 ? 'up' : 'down';
  }
  return currentFacing;
}

/**
 * Advances an actor linearly toward `(targetX, targetY)`, syncing `facing` and
 * `walkPhase` strictly to actual distance moved, and clamping to `bounds`.
 */
export function stepActorToward(
  actor: Pick<ActorState, 'x' | 'y' | 'facing' | 'walkPhase'>,
  targetX: number,
  targetY: number,
  speed: number,
  dt: number,
  bounds?: Bounds,
): { arrived: boolean; moved: number } {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const dx = targetX - actor.x;
  const dy = targetY - actor.y;
  const dist = Math.hypot(dx, dy);
  const maxStep = Math.max(0, speed) * safeDt;

  if (dist <= 0.75 || dist <= maxStep) {
    const nx = bounds ? Math.max(bounds.minX, Math.min(bounds.maxX, targetX)) : targetX;
    const ny = bounds ? Math.max(bounds.minY, Math.min(bounds.maxY, targetY)) : targetY;
    const moved = Math.hypot(nx - actor.x, ny - actor.y);
    actor.x = nx;
    actor.y = ny;
    if (moved > 0.1) {
      actor.walkPhase += moved * 0.25;
      actor.facing = computeFacingToward(0, 0, dx, dy, actor.facing, 0.2);
    }
    return { arrived: true, moved };
  }

  const ratio = maxStep / dist;
  let nx = actor.x + dx * ratio;
  let ny = actor.y + dy * ratio;
  if (bounds) {
    nx = Math.max(bounds.minX, Math.min(bounds.maxX, nx));
    ny = Math.max(bounds.minY, Math.min(bounds.maxY, ny));
  }
  const moved = Math.hypot(nx - actor.x, ny - actor.y);
  actor.x = nx;
  actor.y = ny;
  actor.walkPhase += moved * 0.25;
  actor.facing = computeFacingToward(0, 0, dx, dy, actor.facing, 0.2);
  return { arrived: false, moved };
}

/**
 * Choreography curve for Blue Natsuki's first appearance in Snowdin Forest:
 * calm wolf-eared silhouette emerging from snowy shadow -> glowing cyan eye glint ->
 * brief stillness -> smooth color reveal -> relaxed greeting nod/wave -> settled idle.
 */
export function computeBlueEntrance(progress: number): SilhouetteSample {
  const p = clamp01(progress);
  const walkAmount = easeOutCubic(clamp01(p / 0.56));

  let silhouette = 1;
  if (p >= 0.48 && p < 0.74) {
    silhouette = 1 - easeInOutQuad((p - 0.48) / 0.26);
  } else if (p >= 0.74) {
    silhouette = 0;
  }

  // Cyan eye shines vividly during silhouette approach & softly settles after reveal
  let eyeGlow = 0;
  if (p >= 0.16 && p < 0.62) {
    eyeGlow = Math.sin(((p - 0.16) / 0.46) * Math.PI);
  } else if (p >= 0.62 && p < 0.78) {
    eyeGlow = 0.25 * (1 - (p - 0.62) / 0.16);
  }

  const greetAmount =
    p < 0.72 ? 0 : p < 0.9 ? easeOutCubic((p - 0.72) / 0.18) : 1 - clamp01((p - 0.9) / 0.1) * 0.25;

  let stage: SilhouetteSample['stage'];
  if (p < 0.16) stage = 'emerge';
  else if (p < 0.48) stage = 'approach';
  else if (p < 0.58) stage = 'pause';
  else if (p < 0.74) stage = 'reveal';
  else if (p < 0.9) stage = 'greet';
  else stage = 'settle';

  return { silhouette, eyeGlow, walkAmount, greetAmount, stage };
}

/**
 * Choreography curve for Blue & Zack meeting Frisk on Snowdin's wooden bridge:
 * Blue saunters calmly from the left while Zack bursts in energetically from the right,
 * skidding into a salute hop with a `!` pop and dust puffs.
 */
export function computeBridgeBrothers(progress: number): BridgeBrothersSample {
  const p = clamp01(progress);
  const blueT = easeOutCubic(clamp01(p / 0.72));
  const zackT = easeOutCubic(clamp01(Math.max(0, p - 0.08) / 0.5));

  const blueX = Math.round(lerp(22, 110, blueT));
  const zackX = Math.round(lerp(296, 198, zackT));
  const blueWalk = p < 0.72 ? blueT * 18 : 0;
  const zackWalk = p > 0.08 && p < 0.58 ? zackT * 24 : 0;

  let zackHopY = 0;
  if (p >= 0.58 && p <= 0.76) {
    zackHopY = computeHopOffset((p - 0.58) / 0.18, 9);
  }

  return {
    blueX,
    blueWalk,
    blueFacing: 'right',
    zackX,
    zackWalk,
    zackHopY,
    zackFacing: 'left',
    alertVisible: p >= 0.56,
    dustActive: p >= 0.12 && p <= 0.56,
    stage: p < 0.56 ? 'enter' : p < 0.8 ? 'salute' : 'hold',
  };
}

export function createDirectorState(): DirectorState {
  return {
    actors: [],
    lastEmotes: {},
    npcFacing: {},
    ambientClock: 0,
  };
}

export function spawnActor(
  state: DirectorState,
  opts: {
    id: string;
    sprite: ActorState['sprite'];
    roomId: string;
    x: number;
    y: number;
    facing: Dir;
    waypoints: Waypoint[];
    maxAge?: number;
    initialEmote?: EmoteKind;
  },
): ActorState {
  // Replace any prior actor with the same id so repeated events never stack
  state.actors = state.actors.filter((a) => a.id !== opts.id);
  const actor: ActorState = {
    id: opts.id,
    sprite: opts.sprite,
    roomId: opts.roomId,
    x: opts.x,
    y: opts.y,
    facing: opts.facing,
    walkPhase: 0,
    alpha: 1,
    silhouette: 0,
    hopY: 0,
    waypoints: opts.waypoints,
    waypointIdx: 0,
    pauseTimer: 0,
    emote: opts.initialEmote ?? null,
    emoteTimer: opts.initialEmote ? 0.9 : 0,
    age: 0,
    maxAge: opts.maxAge ?? 5.5,
    done: false,
  };
  state.actors.push(actor);
  return actor;
}

/**
 * Spawns Toriel's natural farewell walk to the Ruins basement doorway instead of
 * vanishing instantaneously when `toriel_leave_to_basement` runs.
 */
export function startTorielBasementExit(
  state: DirectorState,
  roomId: string,
  startX = 92,
  startY = 64,
): ActorState {
  return spawnActor(state, {
    id: 'toriel_basement_exit',
    sprite: 'toriel',
    roomId,
    x: startX,
    y: startY,
    facing: 'right',
    maxAge: 6.0,
    waypoints: [
      { x: 164, y: 66, speed: 46, pause: 0.55, face: 'down', emote: '...', emoteDuration: 0.65 },
      { x: 168, y: 40, speed: 34, pause: 0.12, face: 'up' },
    ],
  });
}

export function triggerEmote(
  state: DirectorState,
  id: string,
  kind: EmoteKind,
  x: number,
  y: number,
  duration = 0.85,
): void {
  state.lastEmotes[id] = {
    kind,
    x,
    y,
    timer: duration,
    maxTimer: duration,
  };
}

/**
 * Advances all active non-blocking actors & transient emotes.
 * Includes a strict `maxAge` safety timeout so no actor can ever linger or soft-lock.
 */
export function updateDirector(
  state: DirectorState,
  dt: number,
  bounds: Bounds = { minX: 8, minY: 8, maxX: 600, maxY: 440 },
): void {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  state.ambientClock += safeDt;

  for (const key of Object.keys(state.lastEmotes)) {
    const em = state.lastEmotes[key];
    em.timer = Math.max(0, em.timer - safeDt);
    if (em.timer <= 0) {
      delete state.lastEmotes[key];
    }
  }

  for (const actor of state.actors) {
    actor.age += safeDt;
    if (actor.emoteTimer > 0) {
      actor.emoteTimer = Math.max(0, actor.emoteTimer - safeDt);
      if (actor.emoteTimer === 0) actor.emote = null;
    }

    if (actor.age >= actor.maxAge) {
      actor.done = true;
      continue;
    }

    if (actor.pauseTimer > 0) {
      actor.pauseTimer = Math.max(0, actor.pauseTimer - safeDt);
      actor.walkPhase = 0;
      continue;
    }

    const wp = actor.waypoints[actor.waypointIdx];
    if (!wp) {
      actor.alpha = Math.max(0, actor.alpha - safeDt * 2.8);
      if (actor.alpha <= 0.02) actor.done = true;
      continue;
    }

    const { arrived } = stepActorToward(actor, wp.x, wp.y, wp.speed ?? 48, safeDt, bounds);
    if (arrived) {
      actor.walkPhase = 0;
      if (wp.face) actor.facing = wp.face;
      if (wp.emote) {
        actor.emote = wp.emote;
        actor.emoteTimer = wp.emoteDuration ?? 0.65;
      }
      actor.pauseTimer = wp.pause ?? 0;
      actor.waypointIdx += 1;
      // On the final waypoint, fade smoothly out as the character crosses a doorway/shadow
      if (actor.waypointIdx >= actor.waypoints.length && actor.pauseTimer <= 0) {
        actor.alpha = Math.max(0, actor.alpha - safeDt * 2.8);
      }
    }
  }

  state.actors = state.actors.filter((a) => !a.done);
}
