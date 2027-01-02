/**
 * Pure, deterministic choreography & character movement math for Shatteredtale V6.2.
 * Zero DOM/Canvas imports so every sequence, motion curve, dialogue cue, handshake,
 * ballistic jump, real-time departure, room handoff, and safety bound can be unit-tested
 * with `node:test`.
 */
import { DIRECTED_SCENES } from './scenes';
import type {
  ActorMotionStyle,
  ActorOwnership,
  ActorRenderState,
  ActorSprite,
  ActorState,
  Bounds,
  BridgeBrothersSample,
  CharacterInstanceRecord,
  Dir,
  DirectorState,
  EmoteKind,
  ParsedActionCue,
  PlayerPose,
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
 * V7.2: Undertale-inspired per-character locomotion personality profile.
 * Subtle multipliers preserve authored timings while giving each cast member distinct weight.
 */
export interface ActorWalkStyle {
  speedScale: number;
  walkPhaseScale: number;
  arrivalEaseDist: number;
  speakRate: number;
  turnPause: number;
}

export const ACTOR_WALK_STYLE: Readonly<Record<string, ActorWalkStyle>> = {
  asgore: { speedScale: 0.86, walkPhaseScale: 0.82, arrivalEaseDist: 14, speakRate: 9.5, turnPause: 0.14 },
  toriel: { speedScale: 0.94, walkPhaseScale: 0.9, arrivalEaseDist: 12, speakRate: 11, turnPause: 0.1 },
  blue: { speedScale: 0.95, walkPhaseScale: 0.88, arrivalEaseDist: 10, speakRate: 10.5, turnPause: 0.08 },
  zack: { speedScale: 1.14, walkPhaseScale: 1.16, arrivalEaseDist: 8, speakRate: 15, turnPause: 0.05 },
  undyne: { speedScale: 1.12, walkPhaseScale: 1.12, arrivalEaseDist: 9, speakRate: 13.5, turnPause: 0.06 },
  kid: { speedScale: 1.12, walkPhaseScale: 1.18, arrivalEaseDist: 7, speakRate: 15.5, turnPause: 0.05 },
  alphys: { speedScale: 0.9, walkPhaseScale: 1.08, arrivalEaseDist: 10, speakRate: 12.5, turnPause: 0.11 },
  mettaton: { speedScale: 1.06, walkPhaseScale: 1.04, arrivalEaseDist: 12, speakRate: 13, turnPause: 0.08 },
  flowey: { speedScale: 1.02, walkPhaseScale: 1.0, arrivalEaseDist: 8, speakRate: 14, turnPause: 0.05 },
  napstablook: { speedScale: 0.8, walkPhaseScale: 0.72, arrivalEaseDist: 14, speakRate: 8.5, turnPause: 0.12 },
  gaster: { speedScale: 0.8, walkPhaseScale: 0.75, arrivalEaseDist: 14, speakRate: 7.5, turnPause: 0.14 },
  muffet: { speedScale: 0.96, walkPhaseScale: 0.95, arrivalEaseDist: 11, speakRate: 12, turnPause: 0.09 },
  mylady: { speedScale: 0.92, walkPhaseScale: 0.88, arrivalEaseDist: 12, speakRate: 10.5, turnPause: 0.1 },
  chara: { speedScale: 0.9, walkPhaseScale: 0.85, arrivalEaseDist: 10, speakRate: 9, turnPause: 0.1 },
};

const DEFAULT_WALK_STYLE: ActorWalkStyle = {
  speedScale: 1.0,
  walkPhaseScale: 1.0,
  arrivalEaseDist: 10,
  speakRate: 12,
  turnPause: 0.07,
};

export function getActorWalkStyle(sprite?: string): ActorWalkStyle {
  if (!sprite) return DEFAULT_WALK_STYLE;
  return ACTOR_WALK_STYLE[sprite] ?? DEFAULT_WALK_STYLE;
}

/**
 * Advances an actor toward `(targetX, targetY)` with optional soft arrival deceleration,
 * syncing `facing` and `walkPhase` strictly to actual distance moved, and clamping to `bounds`.
 */
export function stepActorToward(
  actor: Pick<ActorState, 'x' | 'y' | 'facing' | 'walkPhase'>,
  targetX: number,
  targetY: number,
  speed: number,
  dt: number,
  bounds?: Bounds,
  arrivalEaseDist = 0,
  walkPhaseScale = 1,
): { arrived: boolean; moved: number } {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const dx = targetX - actor.x;
  const dy = targetY - actor.y;
  const dist = Math.hypot(dx, dy);

  // V7.2: Subtle ease-out deceleration inside the final `arrivalEaseDist` pixels
  // (never drops below 32% of base speed so arrival is always crisp and deterministic).
  let effectiveSpeed = Math.max(0, speed);
  if (arrivalEaseDist > 0 && dist < arrivalEaseDist) {
    const t = clamp01(dist / arrivalEaseDist);
    effectiveSpeed *= 0.34 + 0.66 * (1 - (1 - t) * (1 - t));
  }
  const maxStep = effectiveSpeed * safeDt;

  if (dist <= 0.75 || dist <= maxStep) {
    const nx = bounds ? Math.max(bounds.minX, Math.min(bounds.maxX, targetX)) : targetX;
    const ny = bounds ? Math.max(bounds.minY, Math.min(bounds.maxY, targetY)) : targetY;
    const moved = Math.hypot(nx - actor.x, ny - actor.y);
    actor.x = nx;
    actor.y = ny;
    if (moved > 0.1) {
      actor.walkPhase += moved * 0.25 * walkPhaseScale;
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
  actor.walkPhase += moved * 0.25 * walkPhaseScale;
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
    activeRoomId: '',
    activeSpeaker: '',
    activeLineIdx: -1,
    ambientClock: 0,
    playerFacingOverride: null,
    playerPose: 'idle',
    playerPoseTimer: 0,
    playerEmote: null,
    suppressNpcIds: {},
    actionLockTimer: 0,
    pendingWorldCues: [],
    characterOwners: {},
    overlayOwnedChars: {},
    dialogueTypingActive: true,
    lastActiveSpeakerId: '',
    stats: {
      scenesTriggered: 0,
      lineCuesTriggered: 0,
      actionFallbackCues: 0,
      roomTransfersCompleted: 0,
      handshakesPerformed: 0,
      departuresCompleted: 0,
      jumpsPerformed: 0,
    },
    roomNpcAnchors: {},
  };
}

export function clearDirectorState(state: DirectorState): void {
  for (const a of state.actors) {
    a.renderState = 'released';
    a.done = true;
  }
  state.actors = [];
  state.characterOwners = {};
  state.overlayOwnedChars = {};
  state.lastEmotes = {};
  state.npcFacing = {};
  state.roomNpcAnchors = {};
  state.pendingTransfers = [];
  state.triggeredLineKeys = {};
  state.activeEventId = '';
  state.activeRoomId = '';
  state.activeSpeaker = '';
  state.activeLineIdx = -1;
  state.playerFacingOverride = null;
  state.playerPose = 'idle';
  state.playerPoseTimer = 0;
  state.playerEmote = null;
  state.suppressNpcIds = {};
  state.actionLockTimer = 0;
  state.pendingWorldCues = [];
  state.dialogueTypingActive = true;
  state.lastActiveSpeakerId = '';
}

/**
 * V7.2: Syncs live typewriter speech activity (from `evolutionV70.stepDialogue`) so
 * actors pause speaking ticks/bobbing during `...` silences and right after a line finishes.
 */
export function setDialogueTypingState(state: DirectorState, active: boolean): void {
  state.dialogueTypingActive = Boolean(active);
}

/**
 * V7.0.1: Resolves canonical character identity from actor options or NPC sprite alias.
 */
export function resolveCharacterId(opts: {
  sprite: string;
  characterId?: string;
}): string {
  if (opts.characterId && opts.characterId.trim().length > 0) {
    return opts.characterId.trim();
  }
  const alias = STATIC_NPC_TO_CHAR[opts.sprite];
  if (alias) return alias;
  if (opts.sprite === 'monster_kid') return 'kid';
  return opts.sprite;
}

function ownerKey(roomId: string, characterId: string): string {
  return `${roomId}::${characterId}`;
}

function computeRenderState(actor: ActorState): ActorRenderState {
  if (actor.done || actor.renderState === 'released') return 'released';
  if (actor.exiting) return 'exiting';
  if (actor.fadingOut) return 'fading';
  return 'active';
}

/**
 * V7.0.1: Rebuilds the single-source-of-truth `characterOwners` map from live actors.
 */
export function syncCharacterOwners(state: DirectorState): void {
  const next: Record<string, CharacterInstanceRecord> = {};
  for (const a of state.actors) {
    a.renderState = computeRenderState(a);
    if (a.done || a.renderState === 'released') continue;
    if (a.allowDuplicate) continue;
    const key = ownerKey(a.roomId, a.characterId);
    next[key] = {
      characterId: a.characterId,
      actorId: a.id,
      sourceEventId: a.sourceEventId ?? '',
      roomId: a.roomId,
      ownership: a.ownership,
      renderState: a.renderState,
    };
  }
  state.characterOwners = next;
}

export function getCharacterOwner(
  state: DirectorState,
  characterId: string,
  roomId?: string,
): CharacterInstanceRecord | null {
  const canon = resolveCharacterId({ sprite: characterId });
  if (roomId) {
    return state.characterOwners[ownerKey(roomId, canon)] ?? null;
  }
  for (const rec of Object.values(state.characterOwners)) {
    if (rec.characterId === canon) return rec;
  }
  return null;
}

/**
 * V7.0.1: Audits director state for duplicate character instances or stale ownership entries.
 */
export function auditDirectorIntegrity(state: DirectorState): {
  ok: boolean;
  duplicateCharacters: string[];
  orphanedOwners: string[];
  activeCount: number;
} {
  const seen = new Set<string>();
  const dups: string[] = [];
  const activeActorIds = new Set<string>();
  let activeCount = 0;
  for (const a of state.actors) {
    if (a.done || a.renderState === 'released') continue;
    activeCount += 1;
    activeActorIds.add(a.id);
    if (a.allowDuplicate) continue;
    const key = ownerKey(a.roomId, a.characterId);
    if (seen.has(key)) dups.push(key);
    else seen.add(key);
  }
  const orphanedOwners: string[] = [];
  for (const [key, rec] of Object.entries(state.characterOwners)) {
    if (!activeActorIds.has(rec.actorId)) orphanedOwners.push(key);
  }
  return {
    ok: dups.length === 0 && orphanedOwners.length === 0,
    duplicateCharacters: dups,
    orphanedOwners,
    activeCount,
  };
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
  const map: Record<string, { x: number; y: number }> = state.roomNpcAnchors[roomId] ?? {};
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
 * V7.1: Returns true when a live cinematic overlay (such as Toriel's rescue fireball)
 * currently owns exclusive rendering rights for `sprite` inside `roomId`.
 */
export function isOverlayOwned(
  state: DirectorState,
  sprite: string,
  roomId?: string,
): boolean {
  if (!sprite || !state.overlayOwnedChars) return false;
  const charKey = resolveCharacterId({ sprite });
  if (roomId) {
    const list = state.overlayOwnedChars[roomId];
    return Array.isArray(list) && (list.includes(charKey) || list.includes(sprite));
  }
  for (const list of Object.values(state.overlayOwnedChars)) {
    if (Array.isArray(list) && (list.includes(charKey) || list.includes(sprite))) return true;
  }
  return false;
}

/**
 * V7.1: Claims or releases exclusive cinematic-overlay ownership for a list of characters
 * in a room. When cleared (`chars.length === 0`), ownership returns cleanly to the overworld.
 */
export function setOverlayOwnedChars(
  state: DirectorState,
  roomId: string,
  chars: ReadonlyArray<string>,
): void {
  if (!roomId) return;
  if (!state.overlayOwnedChars) state.overlayOwnedChars = {};
  if (chars.length === 0) {
    delete state.overlayOwnedChars[roomId];
    return;
  }
  const canon = Array.from(new Set(chars.map((c) => resolveCharacterId({ sprite: c }))));
  state.overlayOwnedChars[roomId] = canon;
}

/**
 * V7.1: Immediately releases any active, fading, or exiting directed actor matching
 * `sprite` (canonical identity) in `roomId`, optionally suppressing its static NPC ID
 * so a cinematic overlay can take over with strictly ONE visual instance.
 */
export function releaseCharacter(
  state: DirectorState,
  sprite: string,
  roomId?: string,
  suppressNpcId?: string,
): number {
  const charKey = resolveCharacterId({ sprite });
  let removed = 0;
  const kept: ActorState[] = [];
  for (const a of state.actors) {
    const sameRoom = !roomId || a.roomId === roomId;
    const sameChar = a.characterId === charKey || a.sprite === sprite || a.sprite === charKey;
    if (sameRoom && sameChar) {
      a.renderState = 'released';
      a.done = true;
      removed += 1;
      continue;
    }
    kept.push(a);
  }
  state.actors = kept;
  if (suppressNpcId) {
    state.suppressNpcIds[suppressNpcId] = true;
  }
  syncCharacterOwners(state);
  return removed;
}

/**
 * V6.1/V6.2/V7.1: Returns true when an active (non-finished) directed actor OR a live
 * cinematic overlay currently owns `sprite` in `roomId`, suppressing duplicate draws.
 */
export function hasActiveActor(
  state: DirectorState,
  sprite: string,
  roomId?: string,
): boolean {
  if (!sprite) return false;
  if (isOverlayOwned(state, sprite, roomId)) return true;
  const charKey = resolveCharacterId({ sprite });
  for (const a of state.actors) {
    if (a.done || a.renderState === 'released') continue;
    if (roomId && a.roomId !== roomId) continue;
    if (a.characterId === charKey || a.sprite === sprite || a.sprite === charKey) return true;
  }
  return false;
}

/**
 * V6.2: Returns true when an event is staged directly inside the real overworld
 * (so the base game should suppress disconnected full-screen surprise overlays).
 */
export function usesLiveOverworld(eventId: string): boolean {
  const def = DIRECTED_SCENES[eventId];
  return Boolean(def?.liveOverworld);
}

/**
 * V6.2: Returns true while a directed scene has an explicit NPC ID suppressed.
 */
export function isNpcSuppressed(state: DirectorState, npcId: string): boolean {
  return Boolean(state.suppressNpcIds[npcId]);
}

/**
 * V6.2: Consumes pending one-shot world cues (e.g. 'kid_slip', 'kid_save', 'kid_undyne_lunge').
 */
export function drainWorldCues(state: DirectorState): string[] {
  if (state.pendingWorldCues.length === 0) return [];
  const copy = state.pendingWorldCues.slice();
  state.pendingWorldCues = [];
  return copy;
}

export function isDialogueLocked(state: DirectorState): boolean {
  return state.actionLockTimer > 0.01;
}

export function spawnActor(state: DirectorState, opts: SpawnActorOpts): ActorState {
  const characterId = resolveCharacterId(opts);
  const ownership: ActorOwnership = opts.ownership ?? (opts.sourceEventId ? 'cutscene' : 'director');
  const allowDuplicate = Boolean(opts.allowDuplicate);

  // V7.0.1: Enforce single active instance per (roomId, characterId) AND per actorId,
  // releasing any prior active/exiting/fading instance even if spawned by a different event.
  const kept: ActorState[] = [];
  for (const existing of state.actors) {
    const sameId = existing.id === opts.id;
    const sameCharInRoom =
      !allowDuplicate &&
      !existing.allowDuplicate &&
      existing.roomId === opts.roomId &&
      existing.characterId === characterId;
    if (sameId || sameCharInRoom) {
      existing.renderState = 'released';
      existing.done = true;
      continue;
    }
    kept.push(existing);
  }
  state.actors = kept;

  const motion: ActorMotionStyle = opts.motion ?? 'walk';
  const sil = opts.silhouette ?? 0;
  const alpha = opts.alpha ?? 1;
  const actor: ActorState = {
    id: opts.id,
    sprite: opts.sprite,
    characterId,
    ownership,
    renderState: 'active',
    allowDuplicate,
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
    exitWaypoints: opts.exitWaypoints ?? [],
    exiting: false,
    waypointIdx: 0,
    pauseTimer: 0,
    emote: opts.initialEmote ?? null,
    emoteTimer: opts.initialEmote ? (opts.initialEmoteDuration ?? 0.9) : 0,
    emoteAge: 0,
    age: 0,
    maxAge: opts.maxAge ?? 12,
    done: false,
    fadingOut: false,
    speaking: false,
    speakPhase: 0,
    actionTimer: 0,
    handshakePartner: null,
    handshakeTimer: 0,
    handshakeDuration: 0,
    jumpStartX: opts.x,
    jumpStartY: opts.y,
    jumpTargetX: opts.x,
    jumpTargetY: opts.y,
    jumpHeight: 0,
    jumpTimer: 0,
    jumpDuration: 0,
    leaveFootprints: !!opts.leaveFootprints,
    footprintAccum: 0,
    trailFootprints: [],
    sourceEventId: opts.sourceEventId,
    transferToRoom: opts.transferToRoom,
    transferX: opts.transferX,
    transferY: opts.transferY,
  };
  state.actors.push(actor);
  syncCharacterOwners(state);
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
 * so descriptive lines visibly animate characters instead of leaving sprites frozen.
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

function isGenocideFlags(flags?: Record<string, unknown>): boolean {
  if (!flags) return false;
  return Boolean(flags.genocideActive || flags.route === 'genocide');
}

/**
 * Triggers a declarative choreographed scene matching `eventId` (if registered).
 * Always non-blocking, safe against repeated calls, reuses standing NPC anchors,
 * suppresses duplicate static NPCs, and cleans up prior actors for the same event.
 */
export function triggerDirectedScene(
  state: DirectorState,
  eventId: string,
  roomId: string,
  playerX: number,
  playerY: number,
  flags?: Record<string, unknown>,
): boolean {
  // V7.0.1: Validate ALL preconditions strictly BEFORE mutating any director state.
  // Rejected calls must leave activeEventId, activeRoomId, activeLineIdx, actors,
  // and suppressNpcIds completely untouched.
  if (!eventId || !roomId) return false;

  const def = DIRECTED_SCENES[eventId];
  if (!def) return false;

  // V6.1: Enforce room allowlist so scenes never trigger in unrelated rooms
  if (def.rooms && def.rooms.length > 0 && !def.rooms.includes(roomId)) {
    return false;
  }

  // V6.2: Skip launching first-time cutscene choreography on repeat talks
  if (flags && def.skipIfFlag) {
    for (const f of def.skipIfFlag) {
      if (Number(flags[f] ?? 0) > 0 || flags[f] === true) return false;
    }
  }

  // Guard against spawning killed characters in post-kill routes if flags explicitly record it
  if (flags && def.requireAlive) {
    for (const req of def.requireAlive) {
      if (flags[req] === false) return false;
    }
  }

  const genocide = isGenocideFlags(flags);
  const specsToSpawn = def.actors.filter((spec) => {
    // V6.2: On genocide bridge in Waterfall, Undyne is NOT standing on the bridge below
    if (eventId === 'kid_cliff_event' && genocide && spec.sprite === 'undyne') {
      return false;
    }
    return true;
  });

  // Commit state ONLY after all validation passes
  state.activeEventId = eventId;
  state.activeRoomId = roomId;
  state.activeLineIdx = -1;

  // Release any prior actors spawned by the same eventId OR occupying any incoming
  // character identity in this room (prevents exiting/fading actors from overlapping!)
  const incomingCharIds = new Set(specsToSpawn.map((s) => resolveCharacterId({ sprite: s.sprite })));
  const keptActors: ActorState[] = [];
  for (const a of state.actors) {
    const sameEvent = a.sourceEventId === eventId;
    const sameIncomingChar =
      a.roomId === roomId && !a.allowDuplicate && incomingCharIds.has(a.characterId);
    if (sameEvent || sameIncomingChar) {
      a.renderState = 'released';
      a.done = true;
      continue;
    }
    keptActors.push(a);
  }
  state.actors = keptActors;

  // Reset NPC suppressions cleanly for the newly activated scene
  state.suppressNpcIds = {};
  if (def.suppressNpcIds) {
    for (const id of def.suppressNpcIds) {
      state.suppressNpcIds[id] = true;
    }
  }

  const roomAnchors = state.roomNpcAnchors[roomId];

  for (const spec of specsToSpawn) {
    const anchor = roomAnchors ? roomAnchors[spec.sprite] : undefined;
    const usedAnchor = Boolean(anchor && spec.absX === undefined && spec.absY === undefined);
    const startX =
      spec.absX !== undefined
        ? spec.absX
        : anchor
          ? anchor.x
          : playerX + (spec.offsetX ?? 0);
    const startY =
      spec.absY !== undefined
        ? spec.absY
        : anchor
          ? anchor.y
          : playerY + (spec.offsetY ?? 0);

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

    const exitWaypoints = (spec.exitWaypoints ?? []).map((wp) => ({
      ...wp,
      x: wp.relToPlayer ? playerX + wp.x : wp.x,
      y: wp.relToPlayer ? playerY + wp.y : wp.y,
    }));

    spawnActor(state, {
      id: spec.id,
      sprite: spec.sprite,
      characterId: resolveCharacterId({ sprite: spec.sprite }),
      ownership: 'cutscene',
      roomId,
      x: startX,
      y: startY,
      facing: spec.facing,
      waypoints,
      exitWaypoints,
      maxAge: spec.maxAge ?? 20,
      initialEmote: spec.initialEmote,
      initialEmoteDuration: spec.initialEmoteDuration,
      motion: effectiveMotion,
      silhouette: usedAnchor ? 0 : spec.silhouette,
      alpha: spec.alpha,
      spotlight: spec.spotlight,
      holdOnEnd: spec.holdOnEnd,
      leaveFootprints: spec.leaveFootprints,
      sourceEventId: eventId,
      transferToRoom: spec.transferToRoom,
      transferX: spec.transferX,
      transferY: spec.transferY,
    });
  }

  syncCharacterOwners(state);
  state.stats.scenesTriggered += 1;
  return true;
}

function setPlayerPose(
  state: DirectorState,
  pose: PlayerPose,
  duration = 1.0,
  facing?: Dir,
  emote?: EmoteKind,
): void {
  state.playerPose = pose;
  state.playerPoseTimer = duration;
  if (facing) state.playerFacingOverride = facing;
  if (emote) state.playerEmote = { kind: emote, timer: Math.max(0.75, duration), age: 0 };
}

function applySceneBeat(
  state: DirectorState,
  beat: SceneBeat,
  roomId: string,
  playerX: number,
  playerY: number,
): void {
  if (beat.playerFacing) state.playerFacingOverride = beat.playerFacing;
  if (beat.playerPose) setPlayerPose(state, beat.playerPose, beat.duration ?? 1.05, beat.playerFacing, beat.playerEmote);
  else if (beat.playerEmote) state.playerEmote = { kind: beat.playerEmote, timer: beat.duration ?? 0.9, age: 0 };
  if (beat.lockDialogue && beat.lockDialogue > 0) {
    state.actionLockTimer = Math.max(state.actionLockTimer, Math.min(1.4, beat.lockDialogue));
  }
  if (beat.worldCue) {
    state.pendingWorldCues.push(beat.worldCue);
  }

  const actor = beat.actorId
    ? state.actors.find((a) => a.id === beat.actorId)
    : state.actors.find((a) => a.roomId === roomId);

  if (beat.action === 'spawn' && beat.sprite) {
    const sx = beat.relToPlayer ? playerX + (beat.x ?? 28) : (beat.x ?? playerX + 28);
    const sy = beat.relToPlayer ? playerY + (beat.y ?? -8) : (beat.y ?? playerY - 8);
    spawnActor(state, {
      id: beat.actorId ?? `beat_${beat.lineIdx}_${beat.sprite}`,
      sprite: beat.sprite,
      roomId,
      x: sx,
      y: sy,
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
    actor.emoteTimer = beat.duration ?? 0.9;
    actor.emoteAge = 0;
  }

  const tx = beat.x !== undefined ? (beat.relToPlayer ? playerX + beat.x : beat.x) : undefined;
  const ty = beat.y !== undefined ? (beat.relToPlayer ? playerY + beat.y : beat.y) : undefined;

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
    case 'handshake': {
      const partner = beat.targetActorId ?? 'player';
      const dur = beat.duration ?? 1.45;
      actor.motion = 'handshake';
      actor.handshakePartner = partner;
      actor.handshakeTimer = dur;
      actor.handshakeDuration = dur;
      actor.actionTimer = dur;
      if (partner === 'player') {
        actor.facing = computeFacingToward(actor.x, actor.y, playerX, playerY, actor.facing, 2);
        const pFace = computeFacingToward(playerX, playerY, actor.x, actor.y, actor.facing === 'left' ? 'right' : 'left', 2);
        setPlayerPose(state, 'handshake', dur, pFace);
      } else {
        const other = state.actors.find((o) => o.id === partner);
        if (other) {
          actor.facing = computeFacingToward(actor.x, actor.y, other.x, other.y, actor.facing, 2);
          other.facing = computeFacingToward(other.x, other.y, actor.x, actor.y, other.facing, 2);
          other.motion = 'handshake';
          other.handshakePartner = actor.id;
          other.handshakeTimer = dur;
          other.handshakeDuration = dur;
          other.actionTimer = dur;
        }
      }
      state.stats.handshakesPerformed += 1;
      break;
    }
    case 'point':
      actor.motion = 'point';
      actor.actionTimer = beat.duration ?? 1.1;
      if (beat.face) actor.facing = beat.face;
      break;
    case 'reach':
      actor.motion = 'reach';
      actor.actionTimer = beat.duration ?? 1.2;
      if (beat.face) actor.facing = beat.face;
      break;
    case 'slip':
      actor.motion = 'slip';
      actor.actionTimer = beat.duration ?? 0.85;
      actor.shakeAmp = 2.8;
      actor.shakeTimer = beat.duration ?? 0.75;
      if (tx !== undefined && ty !== undefined) {
        actor.waypoints = [{ x: tx, y: ty, speed: beat.speed ?? 62, face: beat.face ?? actor.facing, motion: 'hang' }];
        actor.waypointIdx = 0;
        actor.pauseTimer = 0;
      }
      break;
    case 'hang':
      actor.motion = 'hang';
      actor.shakeAmp = 1.2;
      actor.shakeTimer = 0.25;
      if (tx !== undefined && ty !== undefined) {
        actor.x = tx;
        actor.y = ty;
      }
      break;
    case 'jump': {
      const dur = beat.duration ?? 0.56;
      actor.motion = 'jump';
      actor.jumpStartX = actor.x;
      actor.jumpStartY = actor.y;
      actor.jumpTargetX = tx ?? actor.x;
      actor.jumpTargetY = ty ?? actor.y;
      actor.jumpHeight = beat.hopHeight ?? 20;
      actor.jumpTimer = dur;
      actor.jumpDuration = dur;
      actor.waypoints = [];
      actor.waypointIdx = 0;
      actor.pauseTimer = 0;
      if (beat.face) actor.facing = beat.face;
      else actor.facing = computeFacingToward(actor.x, actor.y, actor.jumpTargetX, actor.jumpTargetY, actor.facing, 2);
      state.stats.jumpsPerformed += 1;
      break;
    }
    case 'land':
      actor.motion = 'land';
      actor.actionTimer = beat.duration ?? 0.3;
      actor.shakeAmp = 1.8;
      actor.shakeTimer = 0.2;
      break;
    case 'speak':
      actor.speaking = true;
      actor.motion = 'speak';
      break;
    case 'idle':
      actor.speaking = false;
      actor.motion = 'listen';
      actor.handshakeTimer = 0;
      actor.handshakePartner = null;
      actor.actionTimer = 0;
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
      if (tx !== undefined && ty !== undefined) {
        actor.waypoints = [
          { x: tx, y: ty, speed: beat.speed ?? 44, face: beat.face, motion: beat.motion ?? 'walk' },
        ];
        actor.waypointIdx = 0;
        actor.pauseTimer = 0;
      }
      break;
    case 'exit':
      actor.fadingOut = true;
      actor.holdOnEnd = false;
      actor.exiting = true;
      if (tx !== undefined && ty !== undefined) {
        actor.waypoints = [
          { x: tx, y: ty, speed: beat.speed ?? 52, face: beat.face, targetAlpha: 0 },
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
 * Synchronizes speaking vs. listening state across the cast, turns actors toward
 * the active speaker, fires declarative `SceneBeat`s, and derives gentle fallback cues.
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
  // V7.0.1: Do not inherit a stale activeEventId during unrelated dialogues with empty eventId.
  const hasLiveActiveScene =
    Boolean(state.activeEventId) &&
    state.actors.some(
      (a) =>
        a.roomId === roomId &&
        !a.done &&
        a.renderState !== 'released' &&
        a.sourceEventId === state.activeEventId,
    );
  const effectiveEventId = eventId ? eventId : hasLiveActiveScene ? state.activeEventId : '';
  if (eventId) {
    state.activeEventId = eventId;
  } else if (!hasLiveActiveScene) {
    state.activeEventId = '';
  }
  state.activeRoomId = roomId;
  state.activeLineIdx = lineIdx;
  state.activeSpeaker = speaker ?? '';

  // 1. Update speaking vs. listening state EVERY line (even repeated lineIdx checks)
  const spSprite = speakerToSprite(speaker);
  const speakerActor = spSprite
    ? state.actors.find(
        (a) =>
          a.roomId === roomId &&
          !a.done &&
          a.renderState !== 'released' &&
          (a.characterId === spSprite || a.sprite === spSprite),
      )
    : undefined;

  for (const a of state.actors) {
    if (a.roomId !== roomId || a.done || a.renderState === 'released') continue;
    a.speaking = Boolean(speakerActor && a.id === speakerActor.id);
    if (!a.speaking) a.speakPhase = 0;
  }

  // V7.0.1: Avoid collapsing unrelated empty-eventId dialogues onto ":lineIdx:roomId"
  if (effectiveEventId) {
    const lineKey = `${effectiveEventId}:${lineIdx}:${roomId}`;
    if (state.triggeredLineKeys[lineKey]) return;
    state.triggeredLineKeys[lineKey] = true;
  }

  // 2. Turn active scene actors to face whoever is speaking (or Frisk)
  const speakerChanged = Boolean(speakerActor && speakerActor.id !== state.lastActiveSpeakerId);
  if (speakerActor) state.lastActiveSpeakerId = speakerActor.id;
  for (const a of state.actors) {
    if (a.roomId !== roomId || a.done || a.renderState === 'released' || a.fadingOut || a.exiting) continue;
    const prevFacing = a.facing;
    if (speakerActor && a.id !== speakerActor.id) {
      a.facing = computeFacingToward(a.x, a.y, speakerActor.x, speakerActor.y, a.facing, 6);
    } else if (speakerActor && a.id === speakerActor.id) {
      a.facing = computeFacingToward(a.x, a.y, playerX, playerY, a.facing, 6);
    }
    // Subtle Undertale-style pause beat when a listener turns head toward a new speaker
    if (speakerChanged && a.facing !== prevFacing && a.pauseTimer <= 0 && a.waypoints.length === 0) {
      a.pauseTimer = getActorWalkStyle(a.sprite).turnPause;
    }
  }
  if (
    effectiveEventId &&
    speakerActor &&
    !speakerActor.fadingOut &&
    state.actors.some((a) => a.roomId === roomId && !a.done && a.sourceEventId === effectiveEventId)
  ) {
    state.playerFacingOverride = computeFacingToward(
      playerX,
      playerY,
      speakerActor.x,
      speakerActor.y,
      state.playerFacingOverride ?? 'right',
      6,
    );
  }

  // 3. Declarative beats for this scene & lineIdx
  const def = effectiveEventId ? DIRECTED_SCENES[effectiveEventId] : undefined;
  let beatHandled = false;
  if (def && def.beats) {
    for (const beat of def.beats) {
      if (beat.lineIdx === lineIdx) {
        applySceneBeat(state, beat, roomId, playerX, playerY);
        state.stats.lineCuesTriggered += 1;
        beatHandled = true;
      }
    }
  }

  // 4. Smart fallback cue for action-describing dialogue lines when no declarative beat fired
  if (!beatHandled && text && (speakerActor || (spSprite && state.actors.some((a) => a.roomId === roomId)))) {
    const cue = parseActionCueFromText(text);
    if (cue) {
      const target = speakerActor ?? state.actors.find((a) => a.roomId === roomId && a.sprite === spSprite);
      if (target && target.motion !== 'hang' && target.motion !== 'slip' && target.motion !== 'jump' && target.motion !== 'handshake') {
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
 * Called when dialogue ends.
 * V6.2: If an actor defines `exitWaypoints`, it performs its visible real-time
 * departure walk instead of vanishing instantaneously! Otherwise it fades cleanly.
 */
export function endDirectedScene(state: DirectorState, eventId?: string): void {
  const targetEvent = eventId || state.activeEventId;
  for (const actor of state.actors) {
    if (!targetEvent || actor.sourceEventId === targetEvent) {
      actor.speaking = false;
      actor.speakPhase = 0;
      actor.holdOnEnd = false;
      actor.handshakeTimer = 0;
      actor.handshakePartner = null;

      if (!actor.exiting && actor.exitWaypoints.length > 0 && actor.motion !== 'sink') {
        actor.exiting = true;
        actor.renderState = 'exiting';
        actor.waypoints = actor.exitWaypoints.map((wp) => ({ ...wp }));
        actor.waypointIdx = 0;
        actor.pauseTimer = 0;
        actor.fadingOut = false;
        actor.alpha = Math.max(actor.alpha, 0.95);
        actor.maxAge = Math.max(actor.maxAge, actor.age + 6.5);
        state.stats.departuresCompleted += 1;
        continue;
      }

      if (actor.waypointIdx >= actor.waypoints.length) {
        actor.fadingOut = true;
        actor.renderState = 'fading';
      }
    }
  }
  state.playerFacingOverride = null;
  state.playerPose = 'idle';
  state.playerPoseTimer = 0;
  state.playerEmote = null;
  state.actionLockTimer = 0;
  // V7.0.1: Keep suppressed NPC IDs while ANY actor is still exiting OR fading out
  // so static NPCs never reappear underneath a fading cutscene actor!
  if (!state.actors.some((a) => !a.done && a.renderState !== 'released' && (a.exiting || a.fadingOut))) {
    state.suppressNpcIds = {};
  }
  state.activeEventId = '';
  state.activeSpeaker = '';
  state.activeLineIdx = -1;
  state.dialogueTypingActive = false;
  state.lastActiveSpeakerId = '';
  syncCharacterOwners(state);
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
  for (const a of state.actors) {
    if (a.roomId !== toRoom) {
      a.renderState = 'released';
      a.done = true;
    }
  }
  state.actors = state.actors.filter((a) => a.roomId === toRoom && !a.done);
  state.lastEmotes = {};
  state.npcFacing = {};
  delete state.roomNpcAnchors[fromRoom];
  state.triggeredLineKeys = {};
  state.activeEventId = '';
  state.activeRoomId = toRoom;
  state.activeSpeaker = '';
  state.activeLineIdx = -1;
  state.playerFacingOverride = null;
  state.playerPose = 'idle';
  state.playerPoseTimer = 0;
  state.playerEmote = null;
  state.suppressNpcIds = {};
  if (state.overlayOwnedChars) delete state.overlayOwnedChars[fromRoom];
  state.actionLockTimer = 0;
  state.pendingWorldCues = [];
  state.dialogueTypingActive = false;
  state.lastActiveSpeakerId = '';

  // Drop expired transfers and spawn arrivals destined for `toRoom`
  const remaining: RoomTransitionPlan[] = [];
  for (const plan of state.pendingTransfers) {
    if (plan.expiresAt < state.ambientClock) continue;
    if (plan.targetRoom === toRoom) {
      spawnActor(state, {
        id: `${plan.actorId}_arrived`,
        sprite: plan.sprite,
        characterId: resolveCharacterId({ sprite: plan.sprite }),
        ownership: 'director',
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
  syncCharacterOwners(state);
}

/**
 * Updates motion personality curves (`hop`, `wave`, `recoil`, `sink`, `emerge`,
 * `peek`, `pace`, `float`, `handshake`, `point`, `reach`, `slip`, `hang`, `jump`, `land`).
 */
export function stepMotionStyle(
  actor: ActorState,
  safeDt: number,
  ambientClock: number,
  dialogueTypingActive = true,
): void {
  const style = getActorWalkStyle(actor.sprite);
  // Speaking cadence strictly synced to live typewriter speech activity!
  // During `...` pauses or after the sentence finishes revealing, mouth/bob settles calmly.
  if (actor.speaking && dialogueTypingActive && !actor.fadingOut && !actor.exiting) {
    actor.speakPhase += safeDt * style.speakRate;
  } else {
    actor.speakPhase = 0;
  }

  // Smooth silhouette interpolation
  if (Math.abs(actor.silhouette - actor.targetSilhouette) > 0.01) {
    const dir = actor.targetSilhouette > actor.silhouette ? 1 : -1;
    actor.silhouette = clamp01(actor.silhouette + dir * safeDt * 2.2);
  }

  // Fade footprints smoothly
  if (actor.trailFootprints.length > 0) {
    for (const fp of actor.trailFootprints) {
      fp.alpha = Math.max(0, fp.alpha - safeDt * 0.22);
    }
    actor.trailFootprints = actor.trailFootprints.filter((fp) => fp.alpha > 0.04);
  }

  // Ballistic Jump Arc (takes priority over hop/float)
  if (actor.jumpTimer > 0) {
    actor.jumpTimer = Math.max(0, actor.jumpTimer - safeDt);
    const p = 1 - actor.jumpTimer / Math.max(0.05, actor.jumpDuration);
    const ep = easeInOutQuad(p);
    actor.x = lerp(actor.jumpStartX, actor.jumpTargetX, ep);
    actor.y = lerp(actor.jumpStartY, actor.jumpTargetY, ep);
    actor.hopY = computeHopOffset(p, actor.jumpHeight || 18);
    if (actor.jumpTimer === 0) {
      actor.hopY = 0;
      actor.motion = 'land';
      actor.actionTimer = 0.28;
      actor.shakeAmp = 1.6;
      actor.shakeTimer = 0.16;
    }
    return;
  }

  // Hop arc
  if (actor.hopTimer > 0) {
    actor.hopTimer = Math.max(0, actor.hopTimer - safeDt);
    const p = 1 - actor.hopTimer / Math.max(0.05, actor.hopDuration);
    actor.hopY = computeHopOffset(p, actor.hopHeight || 8);
    if (actor.hopTimer === 0 && actor.motion === 'hop') {
      actor.motion = 'walk';
    }
  } else if (actor.motion === 'float') {
    actor.hopY = Math.sin(ambientClock * 2.6 + actor.age * 1.4) * 3.5;
  } else if (actor.motion === 'hang') {
    actor.hopY = Math.sin(ambientClock * 6.5) * 1.2;
  } else if (actor.motion === 'slip') {
    actor.hopY = Math.sin(ambientClock * 18) * 1.5;
  } else {
    actor.hopY = 0;
    if (actor.motion === 'hop') actor.motion = 'walk';
  }

  // Handshake timer
  if (actor.handshakeTimer > 0) {
    actor.handshakeTimer = Math.max(0, actor.handshakeTimer - safeDt);
    if (actor.handshakeTimer === 0) {
      actor.handshakePartner = null;
      if (actor.motion === 'handshake') actor.motion = 'walk';
    }
  } else if (actor.motion === 'handshake') {
    actor.handshakePartner = null;
    actor.motion = 'walk';
  }

  // Timed physical action gestures (`point`, `reach`, `land`, `slip`)
  if (actor.actionTimer > 0) {
    actor.actionTimer = Math.max(0, actor.actionTimer - safeDt);
    if (actor.actionTimer === 0 && (actor.motion === 'point' || actor.motion === 'reach' || actor.motion === 'land')) {
      actor.motion = 'walk';
    }
    if (actor.actionTimer === 0 && actor.motion === 'slip') {
      actor.motion = 'hang';
    }
  } else if (actor.motion === 'land') {
    actor.motion = 'walk';
  }

  // Shake / recoil
  if (actor.shakeTimer > 0) {
    actor.shakeTimer = Math.max(0, actor.shakeTimer - safeDt);
    if (actor.shakeTimer === 0) {
      actor.shakeAmp = 0;
      if (actor.motion === 'recoil') actor.motion = 'walk';
    }
  } else if (actor.motion === 'recoil') {
    actor.motion = 'walk';
  }

  // Wave hand timer
  if (actor.waveTimer > 0) {
    actor.waveTimer = Math.max(0, actor.waveTimer - safeDt);
    if (actor.waveTimer === 0 && actor.motion === 'wave') {
      actor.motion = 'walk';
    }
  } else if (actor.motion === 'wave') {
    actor.motion = 'walk';
  }

  // Emerge / peek reveal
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
 * Advances all active non-blocking actors, protagonist acting poses, beat lock timer,
 * and transient emotes. Includes a strict `maxAge` safety timeout so no actor can linger.
 */
export function updateDirector(
  state: DirectorState,
  dt: number,
  bounds: Bounds = { minX: -28, minY: 8, maxX: 720, maxY: 440 },
): void {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  state.ambientClock += safeDt;

  if (state.actionLockTimer > 0) {
    state.actionLockTimer = Math.max(0, state.actionLockTimer - safeDt);
  }

  if (state.playerPoseTimer > 0) {
    state.playerPoseTimer = Math.max(0, state.playerPoseTimer - safeDt);
    if (state.playerPoseTimer === 0) state.playerPose = 'idle';
  }

  if (state.playerEmote) {
    state.playerEmote.age += safeDt;
    state.playerEmote.timer = Math.max(0, state.playerEmote.timer - safeDt);
    if (state.playerEmote.timer <= 0) state.playerEmote = null;
  }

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

    stepMotionStyle(actor, safeDt, state.ambientClock, state.dialogueTypingActive !== false);

    // Ballistic jump owns position until landed
    if (actor.jumpTimer > 0) {
      continue;
    }

    if (actor.age >= actor.maxAge) {
      actor.done = true;
      actor.renderState = 'released';
      continue;
    }

    if (actor.fadingOut && actor.waypointIdx >= actor.waypoints.length) {
      actor.renderState = 'fading';
      actor.alpha = Math.max(0, actor.alpha - safeDt * 2.4);
      if (actor.alpha <= 0.02) {
        actor.done = true;
        actor.renderState = 'released';
      }
      continue;
    }

    if (actor.pauseTimer > 0) {
      actor.pauseTimer = Math.max(0, actor.pauseTimer - safeDt);
      actor.walkPhase = 0;
      continue;
    }

    const wp = actor.waypoints[actor.waypointIdx];
    if (!wp) {
      if (actor.holdOnEnd && !actor.fadingOut && !actor.exiting) {
        actor.walkPhase = 0;
        continue;
      }
      actor.renderState = actor.exiting ? 'exiting' : 'fading';
      actor.alpha = Math.max(0, actor.alpha - safeDt * 2.8);
      if (actor.alpha <= 0.02) {
        actor.done = true;
        actor.renderState = 'released';
      }
      continue;
    }

    if (wp.motion) {
      actor.motion = wp.motion;
      if (wp.motion === 'wave' && actor.waveTimer <= 0) actor.waveTimer = 0.9;
    }
    if (wp.leaveFootprints) actor.leaveFootprints = true;

    let tx = wp.x;
    let ty = wp.y;
    if (wp.followActorId) {
      const lead = state.actors.find((o) => o.id === wp.followActorId && !o.done && o.renderState !== 'released');
      if (lead) {
        tx = lead.x + (wp.followOffsetX ?? 0);
        ty = lead.y + (wp.followOffsetY ?? 0);
      }
    }
    const style = getActorWalkStyle(actor.sprite);
    const wpSpeed = wp.speed ?? 48;
    const isLastWp = actor.waypointIdx >= actor.waypoints.length - 1;
    const easeDist = isLastWp && !actor.exiting ? style.arrivalEaseDist : 0;
    const { arrived, moved } = stepActorToward(
      actor,
      tx,
      ty,
      wpSpeed * style.speedScale,
      safeDt,
      bounds,
      easeDist,
      style.walkPhaseScale,
    );
    if (actor.leaveFootprints && moved > 0.1) {
      actor.footprintAccum += moved;
      if (actor.footprintAccum >= 11) {
        actor.footprintAccum = 0;
        const sideOffset = actor.trailFootprints.length % 2 === 0 ? 0 : 3;
        actor.trailFootprints.push({ x: actor.x + 6, y: actor.y + 16 + sideOffset, alpha: 0.72 });
        if (actor.trailFootprints.length > 10) actor.trailFootprints.shift();
      }
    }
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
        if (wp.targetAlpha <= 0.05) {
          actor.fadingOut = true;
          actor.renderState = 'fading';
        }
      }
      if (wp.wave) {
        actor.waveTimer = 0.9;
        actor.motion = 'wave';
      }
      if (wp.handshakePartner) {
        actor.motion = 'handshake';
        actor.handshakePartner = wp.handshakePartner;
        actor.handshakeTimer = 1.2;
        actor.handshakeDuration = 1.2;
      }
      actor.pauseTimer = wp.pause ?? 0;
      actor.waypointIdx += 1;
      if (actor.waypointIdx >= actor.waypoints.length && actor.pauseTimer <= 0 && !actor.holdOnEnd) {
        actor.renderState = actor.exiting ? 'exiting' : 'fading';
        actor.alpha = Math.max(0, actor.alpha - safeDt * 2.8);
      }
    }
  }

  state.actors = state.actors.filter((a) => !a.done && a.renderState !== 'released');
  syncCharacterOwners(state);

  // Release suppressed static NPC IDs once no actors OR overlays remain for the room
  const hasAnyOverlay = Boolean(state.overlayOwnedChars && Object.keys(state.overlayOwnedChars).length > 0);
  if (state.actors.length === 0 && !hasAnyOverlay && Object.keys(state.suppressNpcIds).length > 0 && !state.activeEventId) {
    state.suppressNpcIds = {};
  }
}
