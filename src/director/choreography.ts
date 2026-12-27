/**
 * Pure, deterministic choreography & character movement math for Shatteredtale V5.7.
 * Zero DOM/Canvas imports so every sequence, motion curve, dialogue cue, room handoff,
 * and safety bound can be unit-tested with `node:test`.
 */
import { DIRECTED_SCENES } from './scenes';
import type {
  ActorMotionStyle,
  ActorSprite,
  ActorState,
  Bounds,
  BridgeBrothersSample,
  Dir,
  DirectorState,
  EmoteKind,
  ParsedActionCue,
  RoomTransitionPlan,
  SceneBeat,
  SilhouetteSample,
  SpawnActorOpts,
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

const SPEAKER_TO_SPRITE: Readonly<Record<string, ActorSprite>> = {
  blue: 'blue',
  'blue natsuki': 'blue',
  zack: 'zack',
  toriel: 'toriel',
  undyne: 'undyne',
  alphys: 'alphys',
  asgore: 'asgore',
  flowey: 'flowey',
  'monster kid': 'kid',
  'kid monster': 'kid',
  mettaton: 'mettaton',
  muffet: 'muffet',
  napstablook: 'napstablook',
  chara: 'chara',
  gaster: 'gaster',
  'w.d. gaster': 'gaster',
  'my lady': 'mylady',
  'gata preta': 'black_cat',
  froggit: 'froggit',
  frisk: 'frisk',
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

export function speakerToSprite(speaker?: string): ActorSprite | null {
  if (!speaker) return null;
  const key = speaker.trim().toLowerCase();
  return SPEAKER_TO_SPRITE[key] ?? null;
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
 * Choreography curve for Blue Natsuki's first appearance in Snowdin Forest.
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
 * Choreography curve for Blue & Zack meeting Frisk on Snowdin's wooden bridge.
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
    npcMicroPhase: {},
    pendingTransfers: [],
    triggeredLineKeys: {},
    activeEventId: '',
    activeSpeaker: '',
    activeLineIdx: -1,
    ambientClock: 0,
    stats: {
      scenesTriggered: 0,
      lineCuesTriggered: 0,
      actionFallbackCues: 0,
      roomTransfersCompleted: 0,
    },
    roomNpcAnchors: {},
  };
}

export function clearDirectorState(state: DirectorState): void {
  state.actors = [];
  state.lastEmotes = {};
  state.npcFacing = {};
  state.roomNpcAnchors = {};
  state.pendingTransfers = [];
  state.triggeredLineKeys = {};
  state.activeEventId = '';
  state.activeSpeaker = '';
  state.activeLineIdx = -1;
}

const STATIC_NPC_TO_CHAR: Readonly<Record<string, ActorSprite>> = {
  blue_npc: 'blue',
  zack_npc: 'zack',
  toriel: 'toriel',
  undyne_npc: 'undyne',
  alphys_npc: 'alphys',
  asgore_npc: 'asgore',
  mettaton_npc: 'mettaton',
  mettaton_ex_npc: 'mettaton',
  muffet_npc: 'muffet',
  napstablook: 'napstablook',
  mylady_npc: 'mylady',
  tpv53_mylady_npc: 'mylady',
  tpv53_black_cat_npc: 'black_cat',
  kid_monster_npc: 'kid',
  tpv53_kid_npc: 'kid',
  froggit_npc: 'froggit',
  gaster_npc: 'gaster',
  flowey: 'flowey',
};

/**
 * Records standing positions of visible static NPCs in a room so any directed scene
 * involving the same character smoothly hands off from their existing spot.
 */
export function registerRoomNpcAnchors(
  state: DirectorState,
  roomId: string,
  objects: ReadonlyArray<{ x: number; y: number; w: number; h: number; sprite: string }>,
): void {
  if (!roomId) return;
  const map: Record<string, { x: number; y: number }> = {};
  for (const obj of objects) {
    const charKey = STATIC_NPC_TO_CHAR[obj.sprite];
    if (!charKey) continue;
    map[charKey] = {
      x: obj.x + obj.w / 2 - 9,
      y: obj.y + obj.h - 20,
    };
  }
  state.roomNpcAnchors[roomId] = map;
}

/**
 * V6.1: Registers a live non-`t.objects` NPC position (e.g. Toriel/Kid follower,
 * Flowey tutorial/epilogue, Blue Hotland walk) so directed scenes hand off smoothly.
 */
export function registerLiveAnchor(
  state: DirectorState,
  roomId: string,
  sprite: ActorSprite,
  x: number,
  y: number,
): void {
  if (!roomId || !sprite) return;
  if (!state.roomNpcAnchors[roomId]) {
    state.roomNpcAnchors[roomId] = {};
  }
  state.roomNpcAnchors[roomId][sprite] = { x, y };
}

/**
 * V6.1: Returns true when an active (non-finished) directed actor for `sprite` is
 * currently running in `roomId`, allowing static & hardcoded draws to suppress duplicates.
 */
export function hasActiveActor(
  state: DirectorState,
  sprite: string,
  roomId?: string,
): boolean {
  if (!sprite) return false;
  for (const a of state.actors) {
    if (a.done) continue;
    if (roomId && a.roomId !== roomId) continue;
    if (a.sprite === sprite) return true;
  }
  return false;
}

export function spawnActor(state: DirectorState, opts: SpawnActorOpts): ActorState {
  // Replace any prior actor with the same id so repeated events never stack
  state.actors = state.actors.filter((a) => a.id !== opts.id);
  const motion: ActorMotionStyle = opts.motion ?? 'walk';
  const sil = opts.silhouette ?? 0;
  const alpha = opts.alpha ?? 1;
  const actor: ActorState = {
    id: opts.id,
    sprite: opts.sprite,
    roomId: opts.roomId,
    x: opts.x,
    y: opts.y,
    originX: opts.x,
    originY: opts.y,
    facing: opts.facing,
    walkPhase: 0,
    alpha,
    targetAlpha: alpha,
    silhouette: sil,
    targetSilhouette: sil,
    hopY: 0,
    hopTimer: motion === 'hop' ? 0.36 : 0,
    hopDuration: 0.36,
    hopHeight: motion === 'hop' ? 8 : 0,
    motion,
    waveTimer: motion === 'wave' ? 1.1 : 0,
    shakeAmp: motion === 'recoil' ? 2.5 : 0,
    shakeTimer: motion === 'recoil' ? 0.35 : 0,
    sinkProgress: motion === 'emerge' ? 1 : 0,
    emergeProgress: motion === 'emerge' ? 0 : 1,
    dustTimer: 0,
    spotlight: !!opts.spotlight,
    holdOnEnd: !!opts.holdOnEnd,
    clipRatio: opts.clipRatio ?? (motion === 'peek' ? 0.45 : 1),
    scale: opts.scale ?? 1,
    waypoints: opts.waypoints,
    waypointIdx: 0,
    pauseTimer: 0,
    emote: opts.initialEmote ?? null,
    emoteTimer: opts.initialEmote ? (opts.initialEmoteDuration ?? 0.9) : 0,
    emoteAge: 0,
    age: 0,
    maxAge: opts.maxAge ?? 5.5,
    done: false,
    fadingOut: false,
    sourceEventId: opts.sourceEventId,
    transferToRoom: opts.transferToRoom,
    transferX: opts.transferX,
    transferY: opts.transferY,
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

export function scheduleRoomTransfer(state: DirectorState, plan: RoomTransitionPlan): void {
  state.pendingTransfers = state.pendingTransfers.filter((p) => p.actorId !== plan.actorId);
  state.pendingTransfers.push(plan);
}

/**
 * Extracts a safe, expressive visual cue from Portuguese action-describing dialogue lines
 * so the 323+ descriptive lines in Shatteredtale visibly animate characters instead of
 * leaving sprites frozen.
 */
export function parseActionCueFromText(text: string): ParsedActionCue | null {
  if (!text) return null;
  const low = text.toLowerCase();

  if (/(salta|pula|pulinho|arranca .* abismo)/.test(low)) {
    return { motion: 'hop', hopHeight: 9, emote: '!', label: 'hop' };
  }
  if (/(acena|cumprimenta|sorri|sorrindo)/.test(low)) {
    return { motion: 'wave', wave: true, emote: 'heart', label: 'wave' };
  }
  if (/(sai de trás|espiando|revela|emerge|brota)/.test(low)) {
    return { motion: 'emerge', emerge: true, emote: 'spark', label: 'emerge' };
  }
  if (/(afunda|mergulha|desaparece|some )/.test(low)) {
    return { motion: 'sink', sink: true, emote: '...', label: 'sink' };
  }
  if (/(recua|escorrega|treme|gagueja|nervos|suor)/.test(low)) {
    return { motion: 'recoil', recoil: true, shakeAmp: 2.2, emote: 'sweat', label: 'recoil' };
  }
  if (/(corre|dispara|avança|corre até|atropela)/.test(low)) {
    return { motion: 'dash', emote: '!', label: 'dash' };
  }
  if (/(flutua|paira)/.test(low)) {
    return { motion: 'float', emote: 'note', label: 'float' };
  }
  if (/(abraça|aconchega|carinho|chama acolhedora)/.test(low)) {
    return { emote: 'heart', label: 'heart' };
  }
  if (/(canta|musica|eco suave|melodia|nota)/.test(low)) {
    return { emote: 'note', label: 'note' };
  }
  if (/(chora|suspira|silêncio|hesita|baixa o olhar)/.test(low)) {
    return { emote: '...', label: 'sigh' };
  }
  if (/(grita|fúria|raiva|tridente|lança|brilha|faísca)/.test(low)) {
    return { emote: 'angry', shakeAmp: 2, label: 'fierce' };
  }
  if (/(choque|espanto|piscar de olhos|de repente|surpres)/.test(low)) {
    return { emote: 'shock', shakeAmp: 2.4, label: 'shock' };
  }
  if (/(reflexo|glitch|anomalia|atraso|estranho)/.test(low)) {
    return { motion: 'glitch', emote: '?', label: 'glitch' };
  }
  return null;
}

/**
 * Triggers a declarative choreographed scene matching `eventId` (if registered).
 * Always non-blocking, safe against repeated calls, and cleans up prior actors for the same event.
 */
export function triggerDirectedScene(
  state: DirectorState,
  eventId: string,
  roomId: string,
  playerX: number,
  playerY: number,
  flags?: Record<string, unknown>,
): boolean {
  if (!eventId) return false;
  state.activeEventId = eventId;
  state.activeLineIdx = -1;

  const def = DIRECTED_SCENES[eventId];
  if (!def) return false;

  // V6.1: Enforce room allowlist so scenes never trigger in unrelated rooms
  if (def.rooms && def.rooms.length > 0 && !def.rooms.includes(roomId)) {
    return false;
  }

  // Guard against spawning killed characters in post-kill routes if flags explicitly record it
  if (flags && def.requireAlive) {
    for (const req of def.requireAlive) {
      if (flags[req] === false) return false;
    }
  }

  // Clear any prior actors spawned by the same eventId
  state.actors = state.actors.filter((a) => a.sourceEventId !== eventId);

  const roomAnchors = state.roomNpcAnchors[roomId];
  for (const spec of def.actors) {
    const anchor = roomAnchors ? roomAnchors[spec.sprite] : undefined;
    const usedAnchor = Boolean(anchor && spec.absX === undefined && spec.absY === undefined);
    const startX =
      spec.absX !== undefined
        ? spec.absX
        : anchor
          ? anchor.x
          : playerX + spec.offsetX;
    const startY =
      spec.absY !== undefined
        ? spec.absY
        : anchor
          ? anchor.y
          : playerY + spec.offsetY;
    // V6.1: If the NPC is already standing visibly in the room, do not replay
    // emerge/peek clipping from below/behind — smoothly continue from their real spot!
    const effectiveMotion: ActorMotionStyle | undefined =
      usedAnchor && (spec.motion === 'emerge' || spec.motion === 'peek') ? 'walk' : spec.motion;
    const waypoints = spec.waypoints.map((wp) => ({
      ...wp,
      motion:
        usedAnchor && (wp.motion === 'emerge' || wp.motion === 'peek') ? 'walk' : wp.motion,
      x: wp.relToPlayer ? playerX + wp.x : wp.x,
      y: wp.relToPlayer ? playerY + wp.y : wp.y,
    }));
    spawnActor(state, {
      id: spec.id,
      sprite: spec.sprite,
      roomId,
      x: startX,
      y: startY,
      facing: spec.facing,
      waypoints,
      maxAge: spec.maxAge ?? 12,
      initialEmote: spec.initialEmote,
      initialEmoteDuration: spec.initialEmoteDuration,
      motion: effectiveMotion,
      silhouette: usedAnchor ? 0 : spec.silhouette,
      alpha: spec.alpha,
      spotlight: spec.spotlight,
      holdOnEnd: spec.holdOnEnd,
      sourceEventId: eventId,
      transferToRoom: spec.transferToRoom,
      transferX: spec.transferX,
      transferY: spec.transferY,
    });
  }

  state.stats.scenesTriggered += 1;
  return true;
}

function applySceneBeat(
  state: DirectorState,
  beat: SceneBeat,
  roomId: string,
  playerX: number,
  playerY: number,
): void {
  const actor = beat.actorId
    ? state.actors.find((a) => a.id === beat.actorId)
    : state.actors.find((a) => a.roomId === roomId);

  if (beat.action === 'spawn' && beat.sprite) {
    spawnActor(state, {
      id: beat.actorId ?? `beat_${beat.lineIdx}_${beat.sprite}`,
      sprite: beat.sprite,
      roomId,
      x: beat.x ?? playerX + 28,
      y: beat.y ?? playerY - 8,
      facing: beat.face ?? 'left',
      motion: beat.motion ?? 'walk',
      initialEmote: beat.emote,
      waypoints: beat.waypoints ?? [],
      sourceEventId: state.activeEventId || undefined,
    });
    return;
  }

  if (!actor) return;

  if (beat.emote) {
    actor.emote = beat.emote;
    actor.emoteTimer = beat.duration ?? 0.85;
    actor.emoteAge = 0;
  }

  switch (beat.action) {
    case 'hop':
      actor.hopTimer = beat.duration ?? 0.38;
      actor.hopDuration = beat.duration ?? 0.38;
      actor.hopHeight = beat.hopHeight ?? 8;
      actor.motion = 'hop';
      break;
    case 'recoil':
      actor.shakeAmp = 2.5;
      actor.shakeTimer = beat.duration ?? 0.36;
      actor.motion = 'recoil';
      break;
    case 'shake':
      actor.shakeAmp = 2.2;
      actor.shakeTimer = beat.duration ?? 0.45;
      break;
    case 'wave':
      actor.waveTimer = beat.duration ?? 0.95;
      actor.motion = 'wave';
      break;
    case 'sink':
      actor.motion = 'sink';
      actor.targetAlpha = 0;
      actor.fadingOut = true;
      break;
    case 'emerge':
      actor.motion = 'emerge';
      actor.emergeProgress = 0;
      actor.clipRatio = 1;
      actor.targetSilhouette = 0;
      break;
    case 'silhouette':
      actor.targetSilhouette = beat.silhouette ?? 0;
      break;
    case 'face_player':
      actor.facing = computeFacingToward(actor.x, actor.y, playerX, playerY, actor.facing, 4);
      break;
    case 'face_actor': {
      const other = beat.targetActorId ? state.actors.find((a) => a.id === beat.targetActorId) : undefined;
      if (other) {
        actor.facing = computeFacingToward(actor.x, actor.y, other.x, other.y, actor.facing, 4);
      }
      break;
    }
    case 'walk_to':
      if (beat.x !== undefined && beat.y !== undefined) {
        actor.waypoints = [
          { x: beat.x, y: beat.y, speed: beat.speed ?? 42, face: beat.face, motion: beat.motion },
        ];
        actor.waypointIdx = 0;
        actor.pauseTimer = 0;
      }
      break;
    case 'exit':
      actor.fadingOut = true;
      actor.holdOnEnd = false;
      if (beat.x !== undefined && beat.y !== undefined) {
        actor.waypoints = [
          { x: beat.x, y: beat.y, speed: beat.speed ?? 48, face: beat.face, targetAlpha: 0 },
        ];
        actor.waypointIdx = 0;
        actor.pauseTimer = 0;
      }
      break;
    case 'emote':
      break;
  }
}

/**
 * Called whenever dialogue starts or advances to a new line.
 * Fires declarative `SceneBeat`s, turns active actors toward whoever speaks,
 * and derives gentle visual cues from Portuguese action-describing lines.
 */
export function onDialogueLineAdvance(
  state: DirectorState,
  eventId: string,
  lineIdx: number,
  speaker: string | undefined,
  text: string | undefined,
  roomId: string,
  playerX: number,
  playerY: number,
): void {
  state.activeEventId = eventId || state.activeEventId;
  state.activeLineIdx = lineIdx;
  state.activeSpeaker = speaker ?? '';

  const lineKey = `${eventId}:${lineIdx}:${roomId}`;
  if (state.triggeredLineKeys[lineKey]) return;
  state.triggeredLineKeys[lineKey] = true;

  // 1. Declarative beats for this scene & lineIdx
  const def = DIRECTED_SCENES[state.activeEventId];
  if (def && def.beats) {
    for (const beat of def.beats) {
      if (beat.lineIdx === lineIdx) {
        applySceneBeat(state, beat, roomId, playerX, playerY);
        state.stats.lineCuesTriggered += 1;
      }
    }
  }

  // 2. Turn active scene actors to face whoever is speaking (or Frisk)
  const spSprite = speakerToSprite(speaker);
  const speakerActor = spSprite
    ? state.actors.find((a) => a.roomId === roomId && a.sprite === spSprite)
    : undefined;
  for (const a of state.actors) {
    if (a.roomId !== roomId || a.fadingOut) continue;
    if (speakerActor && a.id !== speakerActor.id) {
      a.facing = computeFacingToward(a.x, a.y, speakerActor.x, speakerActor.y, a.facing, 6);
    } else if (speakerActor && a.id === speakerActor.id) {
      a.facing = computeFacingToward(a.x, a.y, playerX, playerY, a.facing, 6);
    }
  }

  // 3. Smart fallback cue for action-describing dialogue lines!
  //    V6.1: Only trigger when a matching actor or explicit character speaker is active
  //    so generic narrator lines never pop stray emotes above Frisk at the wrong moment.
  if (text && (speakerActor || (spSprite && state.actors.some((a) => a.roomId === roomId)))) {
    const cue = parseActionCueFromText(text);
    if (cue) {
      const target = speakerActor ?? state.actors.find((a) => a.roomId === roomId && a.sprite === spSprite);
      if (target) {
        if (cue.emote) {
          target.emote = cue.emote;
          target.emoteTimer = 0.85;
          target.emoteAge = 0;
        }
        if (cue.hopHeight) {
          target.hopTimer = 0.34;
          target.hopDuration = 0.34;
          target.hopHeight = cue.hopHeight;
        }
        if (cue.wave) target.waveTimer = 0.9;
        if (cue.shakeAmp) {
          target.shakeAmp = cue.shakeAmp;
          target.shakeTimer = 0.32;
        }
        if (cue.sink) {
          target.motion = 'sink';
          target.targetAlpha = 0;
          target.fadingOut = true;
        } else if (cue.emerge) {
          target.emergeProgress = 0;
          target.clipRatio = 1;
          target.targetSilhouette = 0;
        }
        state.stats.actionFallbackCues += 1;
      }
    }
  }
}

/**
 * Called when dialogue ends so transient scene actors either perform their exit fade
 * or smoothly clear without ever hanging on screen.
 */
export function endDirectedScene(state: DirectorState, eventId?: string): void {
  const targetEvent = eventId || state.activeEventId;
  for (const actor of state.actors) {
    if (!targetEvent || actor.sourceEventId === targetEvent) {
      actor.holdOnEnd = false;
      if (actor.waypointIdx >= actor.waypoints.length) {
        actor.fadingOut = true;
      }
    }
  }
  state.activeEventId = '';
  state.activeSpeaker = '';
  state.activeLineIdx = -1;
}

/**
 * Handles room transitions cleanly: removes stale actors from `fromRoom` so nothing
 * freezes mid-walk, preserves continuity for actors with `transferToRoom`, and spawns
 * any pending arrivals waiting in `toRoom`.
 */
export function handleRoomTransition(
  state: DirectorState,
  fromRoom: string,
  toRoom: string,
  playerX: number,
  playerY: number,
): void {
  if (fromRoom === toRoom) return;

  // Preserve explicitly scheduled cross-room continuity transfers
  for (const actor of state.actors) {
    if (actor.roomId === fromRoom && actor.transferToRoom === toRoom) {
      scheduleRoomTransfer(state, {
        actorId: actor.id,
        sprite: actor.sprite,
        targetRoom: toRoom,
        x: actor.transferX ?? playerX + 26,
        y: actor.transferY ?? playerY - 4,
        facing: actor.facing,
        waypoints: [
          { x: (actor.transferX ?? playerX + 26) - 10, y: actor.transferY ?? playerY - 4, speed: 34, pause: 0.4 },
        ],
        expiresAt: state.ambientClock + 10,
      });
    }
  }

  // Drop old room actors & transient emotes cleanly
  state.actors = state.actors.filter((a) => a.roomId === toRoom);
  state.lastEmotes = {};
  state.npcFacing = {};
  delete state.roomNpcAnchors[fromRoom];
  state.triggeredLineKeys = {};
  state.activeEventId = '';
  state.activeSpeaker = '';
  state.activeLineIdx = -1;

  // Drop expired transfers and spawn arrivals destined for `toRoom`
  const remaining: RoomTransitionPlan[] = [];
  for (const plan of state.pendingTransfers) {
    if (plan.expiresAt < state.ambientClock) continue;
    if (plan.targetRoom === toRoom) {
      spawnActor(state, {
        id: `${plan.actorId}_arrived`,
        sprite: plan.sprite,
        roomId: toRoom,
        x: plan.x,
        y: plan.y,
        facing: plan.facing,
        waypoints: plan.waypoints,
        maxAge: 6,
      });
      state.stats.roomTransfersCompleted += 1;
    } else {
      remaining.push(plan);
    }
  }
  state.pendingTransfers = remaining;
}

/**
 * Updates motion personality curves (`hop`, `wave`, `recoil`, `sink`, `emerge`,
 * `peek`, `pace`, `float`, `dash` dust timer, `silhouette` lerp).
 */
export function stepMotionStyle(actor: ActorState, safeDt: number, ambientClock: number): void {
  // Smooth silhouette interpolation
  if (Math.abs(actor.silhouette - actor.targetSilhouette) > 0.01) {
    const dir = actor.targetSilhouette > actor.silhouette ? 1 : -1;
    actor.silhouette = clamp01(actor.silhouette + dir * safeDt * 2.2);
  }

  // Hop arc (V6.1: return timed 'hop' motion back to 'walk' when finished)
  if (actor.hopTimer > 0) {
    actor.hopTimer = Math.max(0, actor.hopTimer - safeDt);
    const p = 1 - actor.hopTimer / Math.max(0.05, actor.hopDuration);
    actor.hopY = computeHopOffset(p, actor.hopHeight || 8);
    if (actor.hopTimer === 0 && actor.motion === 'hop') {
      actor.motion = 'walk';
    }
  } else if (actor.motion === 'float') {
    actor.hopY = Math.sin(ambientClock * 2.6 + actor.age * 1.4) * 3.5;
  } else {
    actor.hopY = 0;
    if (actor.motion === 'hop') actor.motion = 'walk';
  }

  // Shake / recoil (V6.1: reset 'recoil' back to 'walk' when finished)
  if (actor.shakeTimer > 0) {
    actor.shakeTimer = Math.max(0, actor.shakeTimer - safeDt);
    if (actor.shakeTimer === 0) {
      actor.shakeAmp = 0;
      if (actor.motion === 'recoil') actor.motion = 'walk';
    }
  } else if (actor.motion === 'recoil') {
    actor.motion = 'walk';
  }

  // Wave hand timer (V6.1: never leave 'wave' stuck on after waveTimer expires)
  if (actor.waveTimer > 0) {
    actor.waveTimer = Math.max(0, actor.waveTimer - safeDt);
    if (actor.waveTimer === 0 && actor.motion === 'wave') {
      actor.motion = 'walk';
    }
  } else if (actor.motion === 'wave') {
    actor.motion = 'walk';
  }

  // Emerge / peek reveal (V6.1: clear back to 'walk' once fully revealed)
  if (actor.motion === 'emerge' || actor.motion === 'peek') {
    actor.emergeProgress = clamp01(actor.emergeProgress + safeDt * 1.8);
    actor.clipRatio = lerp(actor.motion === 'peek' ? 0.52 : 0.25, 1, easeOutCubic(actor.emergeProgress));
    actor.sinkProgress = 1 - actor.emergeProgress;
    if (actor.emergeProgress >= 1) {
      actor.clipRatio = 1;
      actor.motion = 'walk';
    }
  } else if (actor.motion === 'sink') {
    actor.sinkProgress = clamp01(actor.sinkProgress + safeDt * 1.7);
    actor.clipRatio = Math.max(0.08, 1 - actor.sinkProgress);
  } else {
    actor.clipRatio = 1;
  }

  // Dash dust cadence
  if (actor.motion === 'dash' && actor.walkPhase > 0) {
    actor.dustTimer += safeDt;
  }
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
      actor.emoteAge += safeDt;
      actor.emoteTimer = Math.max(0, actor.emoteTimer - safeDt);
      if (actor.emoteTimer === 0) {
        actor.emote = null;
        actor.emoteAge = 0;
      }
    }

    stepMotionStyle(actor, safeDt, state.ambientClock);

    if (actor.age >= actor.maxAge) {
      actor.done = true;
      continue;
    }

    if (actor.fadingOut && actor.waypointIdx >= actor.waypoints.length) {
      actor.alpha = Math.max(0, actor.alpha - safeDt * 2.4);
      if (actor.alpha <= 0.02) actor.done = true;
      continue;
    }

    if (actor.pauseTimer > 0) {
      actor.pauseTimer = Math.max(0, actor.pauseTimer - safeDt);
      actor.walkPhase = 0;
      continue;
    }

    const wp = actor.waypoints[actor.waypointIdx];
    if (!wp) {
      if (actor.holdOnEnd && !actor.fadingOut) {
        actor.walkPhase = 0;
        continue;
      }
      actor.alpha = Math.max(0, actor.alpha - safeDt * 2.8);
      if (actor.alpha <= 0.02) actor.done = true;
      continue;
    }

    if (wp.motion) {
      actor.motion = wp.motion;
      if (wp.motion === 'wave' && actor.waveTimer <= 0) actor.waveTimer = 0.9;
    }
    let tx = wp.x;
    let ty = wp.y;
    if (wp.followActorId) {
      const lead = state.actors.find((o) => o.id === wp.followActorId && !o.done);
      if (lead) {
        tx = lead.x + (wp.followOffsetX ?? 0);
        ty = lead.y + (wp.followOffsetY ?? 0);
      }
    }
    const { arrived } = stepActorToward(actor, tx, ty, wp.speed ?? 48, safeDt, bounds);
    if (arrived) {
      actor.walkPhase = 0;
      if (wp.face) actor.facing = wp.face;
      if (wp.emote) {
        actor.emote = wp.emote;
        actor.emoteTimer = wp.emoteDuration ?? 0.65;
        actor.emoteAge = 0;
      }
      if (wp.hopHeight) {
        actor.hopTimer = 0.34;
        actor.hopDuration = 0.34;
        actor.hopHeight = wp.hopHeight;
      }
      if (wp.silhouette !== undefined) {
        actor.targetSilhouette = wp.silhouette;
      }
      if (wp.targetAlpha !== undefined) {
        actor.targetAlpha = wp.targetAlpha;
        if (wp.targetAlpha <= 0.05) actor.fadingOut = true;
      }
      if (wp.wave) {
        actor.waveTimer = 0.9;
        actor.motion = 'wave';
      }
      actor.pauseTimer = wp.pause ?? 0;
      actor.waypointIdx += 1;
      if (actor.waypointIdx >= actor.waypoints.length && actor.pauseTimer <= 0 && !actor.holdOnEnd) {
        actor.alpha = Math.max(0, actor.alpha - safeDt * 2.8);
      }
    }
  }

  state.actors = state.actors.filter((a) => !a.done);
}
