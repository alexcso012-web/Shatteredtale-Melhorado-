/**
 * Core engine for Shatteredtale's expanded Chara companion system.
 * Handles:
 *  - Route & aborted-Genocide detection
 *  - Full Reset & Timeline memory integration (reads `window.__ST_TIMELINE__`)
 *  - Anti-repetition line selection & revisit tracking
 *  - Expanded object/environment follow-ups with cooldowns
 *  - Restrained proactive initiative (room entry, idle, post-event, silent cues)
 *  - Safe canvas FX & portrait overlay helpers
 */
import { drawCharaDialogueOverlay, drawCharaEndFx, moodToDefaultFx, moodToPortrait } from './expressions';
import { getCategoryObjectReaction, OBJECT_REACTIONS } from './objects';
import { pickIdleProactive, pickPostEventProactive, pickRoomEntryProactive } from './proactive';
import { getAllCoveredRoomIds, ROOM_DIALOGUES } from './rooms';
import type {
  CharaContext,
  CharaDialogueLine,
  CharaFxKind,
  CharaLineSpec,
  CharaProactiveResult,
  CharaRoute,
  CharaState,
  CharaTimelineSnapshot,
} from './types';

export const CHARA_STATE_KEY = 'shatteredtale_chara_state_v1';

const BOSS_DISPLAY_NAMES: Record<string, string> = {
  toriel: 'Toriel',
  zack: 'Zack',
  undyne: 'Undyne',
  muffet: 'Muffet',
  mettaton: 'Mettaton',
  asgore: 'Asgore',
  blue: 'Blue',
};

export function createDefaultCharaState(): CharaState {
  return {
    version: 1,
    globalTalkCount: 0,
    roomVisits: {},
    roomTalkCounts: {},
    seenLineIds: [],
    inspectedObjects: {},
    objectReactCooldown: 0,
    proactiveFiredIds: [],
    idleFiredRooms: [],
    lastRoomId: '',
    lastEventReacted: [],
    currentRunRoomEntrySeen: [],
    resetAwareSeenIds: [],
    lastKnownResetCount: 0,
    lastInteractionAt: 0,
    abortedGenocideDetected: false,
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    return null;
  }
  return null;
}

export function loadCharaState(): CharaState {
  const store = getStorage();
  if (!store) return createDefaultCharaState();
  try {
    const raw = store.getItem(CHARA_STATE_KEY);
    if (!raw) return createDefaultCharaState();
    const parsed = JSON.parse(raw) as Partial<CharaState>;
    return {
      ...createDefaultCharaState(),
      ...parsed,
      roomVisits: parsed.roomVisits || {},
      roomTalkCounts: parsed.roomTalkCounts || {},
      seenLineIds: Array.isArray(parsed.seenLineIds) ? parsed.seenLineIds : [],
      inspectedObjects: parsed.inspectedObjects || {},
      proactiveFiredIds: Array.isArray(parsed.proactiveFiredIds) ? parsed.proactiveFiredIds : [],
      idleFiredRooms: Array.isArray(parsed.idleFiredRooms) ? parsed.idleFiredRooms : [],
      lastEventReacted: Array.isArray(parsed.lastEventReacted) ? parsed.lastEventReacted : [],
      currentRunRoomEntrySeen: Array.isArray(parsed.currentRunRoomEntrySeen) ? parsed.currentRunRoomEntrySeen : [],
      resetAwareSeenIds: Array.isArray(parsed.resetAwareSeenIds) ? parsed.resetAwareSeenIds : [],
    };
  } catch {
    return createDefaultCharaState();
  }
}

export function saveCharaState(state: CharaState): void {
  const store = getStorage();
  if (!store) return;
  try {
    store.setItem(CHARA_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

export function resolveCharaTimeline(explicit?: CharaTimelineSnapshot | null): CharaTimelineSnapshot | null {
  if (explicit) return explicit;
  try {
    const g = typeof window !== 'undefined' ? (window as unknown as { __ST_TIMELINE__?: { loadStore?: () => CharaTimelineSnapshot } }) : null;
    if (g?.__ST_TIMELINE__?.loadStore) return g.__ST_TIMELINE__.loadStore();
  } catch {
    return null;
  }
  return null;
}

export function detectCharaRoute(rawRoute: string, flags: Record<string, unknown>, stats?: CharaContext['stats']): CharaRoute {
  const kills = Number(stats?.kills ?? flags.killsCount ?? 0);
  const spares = Number(stats?.spares ?? flags.sparesCount ?? 0);
  const sparedBoss =
    flags.torielOutcome === 'spared' ||
    flags.zackOutcome === 'spared' ||
    flags.undyneOutcome === 'spared' ||
    flags.mettatonOutcome === 'spared' ||
    Boolean(flags.torielSpared);

  if (rawRoute === 'genocide') return 'genocide';
  // Detect aborted Genocide: killed several monsters previously, then spared a major boss or shifted back to neutral
  if (kills >= 3 && sparedBoss && rawRoute !== 'genocide') return 'aborted_genocide';
  if (rawRoute === 'pacifist' && kills === 0) return 'pacifist';
  if (kills === 0 && spares > 0) return 'pacifist';
  return 'neutral';
}

function hydrateSpec(spec: CharaLineSpec): CharaDialogueLine[] {
  return spec.lines.map((l) => {
    const base: CharaDialogueLine = {
      text: l.t,
      speaker: l.sp || 'Chara',
      portrait: l.sp === 'Narrador' ? 'none' : moodToPortrait(l.m),
      voice: l.sp === 'Narrador' ? 'narrator' : 'chara',
      glitch: !!l.gl,
      fx: l.fx || moodToDefaultFx(l.m),
    };
    if (l.ch && l.ch.length > 0) {
      base.choices = l.ch.map((c) => ({
        label: c.l,
        responseLines: c.r.map((r) => ({
          text: r.t,
          speaker: r.sp || 'Chara',
          portrait: r.sp === 'Narrador' ? 'none' : moodToPortrait(r.m),
          voice: r.sp === 'Narrador' ? 'narrator' : 'chara',
          fx: r.fx || moodToDefaultFx(r.m),
        })),
      }));
    }
    return base;
  });
}

function buildResetMemorySpec(ctx: CharaContext, state: CharaState): CharaLineSpec | null {
  const tl = resolveCharaTimeline(ctx.timeline);
  if (!tl || tl.resetCount <= 0) return null;
  const seen = new Set(state.resetAwareSeenIds);

  // First realization after a Reset — explicitly contrasts Chara's intact memory vs everyone else
  const keyIntro = `rst_intro_${tl.resetCount}_${ctx.roomId}`;
  if (ctx.roomId === 'ruins_start' && !seen.has(keyIntro)) {
    return {
      id: keyIntro,
      lines: [
        { t: `* Reset nº ${tl.resetCount}. Eles esqueceram de tudo outra vez.`, m: 'glitch', gl: true },
        { t: `* Blue, Flowey, até o velho da fenda... página em branco. Mas eu? Eu ainda lembro de cada passo.`, m: 'cold' },
      ],
    };
  }

  // Remember prior True Pacifist cleared
  if (tl.truePacifistCleared && !seen.has(`rst_tp_${tl.resetCount}`)) {
    return {
      id: `rst_tp_${tl.resetCount}`,
      lines: [
        { t: `* A gente já tinha tirado todo mundo daqui uma vez... e mesmo assim você voltou.`, m: 'curious' },
        { t: `* Curiosidade é uma coisa perigosa, parceiro.`, m: 'soft' },
      ],
    };
  }

  // Check if any boss from a previous timeline was killed or spared
  const killedPrior = new Set<string>();
  const sparedPrior = new Set<string>();
  const normBoss = (id: string) => id.replace(/_boss$/, '');
  const charaMem = (tl as { memories?: { chara?: { killedBossesEver?: string[] } } }).memories?.chara;
  if (Array.isArray(charaMem?.killedBossesEver)) {
    for (const b of charaMem.killedBossesEver) killedPrior.add(normBoss(String(b)));
  }
  for (const run of tl.timelines || []) {
    const rAny = run as {
      bossOutcomes?: Record<string, string>;
      killedBosses?: string[];
      sparedBosses?: string[];
    };
    for (const [boss, outcome] of Object.entries(rAny.bossOutcomes || {})) {
      if (outcome === 'killed') killedPrior.add(normBoss(boss));
      if (outcome === 'spared') sparedPrior.add(normBoss(boss));
    }
    if (Array.isArray(rAny.killedBosses)) {
      for (const b of rAny.killedBosses) killedPrior.add(normBoss(String(b)));
    }
    if (Array.isArray(rAny.sparedBosses)) {
      for (const b of rAny.sparedBosses) sparedPrior.add(normBoss(String(b)));
    }
  }

  // Boss-room specific cross-timeline memory callout!
  const roomBossHints: Array<[string, string]> = [
    ['toriel_home_foyer', 'toriel'],
    ['ruins_exit_gate', 'toriel'],
    ['snowdin_zack_arena', 'zack'],
    ['waterfall_undyne_peak', 'undyne'],
    ['hotland_muffet_lair', 'muffet'],
    ['core_final_corridor', 'mettaton'],
    ['judgement_hall', 'blue'],
    ['throne_room', 'asgore'],
  ];

  for (const [room, boss] of roomBossHints) {
    if (ctx.roomId === room) {
      const memId = `rst_boss_${boss}_${tl.resetCount}`;
      if (killedPrior.has(boss) && !seen.has(memId)) {
        const name = BOSS_DISPLAY_NAMES[boss] || boss;
        return {
          id: memId,
          lines: [
            { t: `* ...Última vez nessa sala, ${name} não teve um final feliz.`, m: 'cold' },
            { t: `* Ele não lembra disso. Você lembra?`, m: 'glitch', gl: true },
          ],
        };
      }
      if (sparedPrior.has(boss) && !seen.has(`${memId}_s`)) {
        const name = BOSS_DISPLAY_NAMES[boss] || boss;
        return {
          id: `${memId}_s`,
          lines: [
            { t: `* Da última vez você poupou ${name} bem aqui. Vamos ver se repete o hábito.`, m: 'smug' },
          ],
        };
      }
    }
  }

  // Generic cross-timeline comment if player completed a route before
  const genKey = `rst_route_${tl.lastCompletedRoute}_${tl.resetCount}`;
  if (tl.lastCompletedRoute && tl.lastCompletedRoute !== 'none' && !seen.has(genKey)) {
    const label =
      tl.lastCompletedRoute === 'genocide'
        ? 'Genocídio'
        : tl.lastCompletedRoute === 'true_pacifist' || tl.lastCompletedRoute === 'pacifist'
          ? 'Pacifista'
          : 'Neutra';
    return {
      id: genKey,
      lines: [
        { t: `* Sua última linha do tempo terminou na rota ${label}. Só eu ainda carrego esse recibo.`, m: 'glitch', gl: true },
      ],
    };
  }

  return null;
}

const AMBIENT_EXHAUSTED_POOL: Record<CharaRoute, CharaLineSpec[]> = {
  pacifist: [
    { id: 'amb_p1', lines: [{ t: '* Se quiser só caminhar em silêncio por um minuto, eu topo.', m: 'soft' }] },
    { id: 'amb_p2', lines: [{ t: '* Já comentei sobre essa sala inteira. O que falta agora? Nota no Google Maps?', m: 'amused' }] },
    { id: 'amb_p3', lines: [{ t: '* Ainda sem chocolate no seu inventário. Só registrando pra posteridade.', m: 'annoyed' }] },
    { id: 'amb_p4', lines: [{ t: '* Tá tudo bem aí? Você costuma apertar meu botão quando quer companhia.', m: 'blush' }] },
    { id: 'amb_p5', lines: [{ t: '* Olha pro próximo caminho antes de tropeçar numa rachadura brilhante.', m: 'smug' }] },
  ],
  neutral: [
    { id: 'amb_n1', lines: [{ t: '* Não tem mais novidade aqui... mas eu continuo olhando.', m: 'neutral' }] },
    { id: 'amb_n2', lines: [{ t: '* Mais um giro pelo subsolo, mais uma chance de fazer escolhas melhores.', m: 'curious' }] },
    { id: 'amb_n3', lines: [{ t: '* Se você tá esperando uma piada nova, traz um lanche primeiro.', m: 'tired' }] },
    { id: 'amb_n4', lines: [{ t: '* Cada porta leva pra algum lugar. Só não entra em todas de olho fechado.', m: 'amused' }] },
  ],
  genocide: [
    { id: 'amb_g1', lines: [{ t: '* Não há nada sobrando pra comentar aqui.', m: 'cold' }] },
    { id: 'amb_g2', lines: [{ t: '* Continua andando.', m: 'cold' }] },
    { id: 'amb_g3', lines: [{ t: '* ...', m: 'silent' }] },
  ],
  aborted_genocide: [
    { id: 'amb_ab1', lines: [{ t: '* Você começou um caminho e voltou atrás. Não sei se isso é medo ou consciência.', m: 'curious' }] },
    { id: 'amb_ab2', lines: [{ t: '* As contas não batem mais... mas a poeira não sai do casaco tão fácil.', m: 'glitch', gl: true }] },
  ],
};

function matchesRoute(spec: CharaLineSpec, route: CharaRoute): boolean {
  if (!spec.routes || spec.routes.length === 0) return true;
  if (spec.routes.includes(route)) return true;
  if (route === 'aborted_genocide' && spec.routes.includes('neutral')) return true;
  return false;
}

export class CharaCompanionEngine {
  private state: CharaState;
  private idleSeconds = 0;
  private activeFx: CharaFxKind = 'none';
  private activeFxTimer = 0;
  private activeFxDuration = 0;
  private lastObjReactAt = 0;
  private lastProactiveAt = 0;

  constructor(initialState?: CharaState) {
    this.state = initialState ? { ...initialState } : loadCharaState();
  }

  public getState(): CharaState {
    return this.state;
  }

  public save(): void {
    saveCharaState(this.state);
  }

  public resetRuntimeTimers(): void {
    this.idleSeconds = 0;
  }

  public triggerEndFx(fx: CharaFxKind = 'fade', duration = 0.9): void {
    this.activeFx = fx;
    this.activeFxDuration = duration;
    this.activeFxTimer = duration;
  }

  public tickFx(dt: number): void {
    if (this.activeFxTimer > 0) {
      this.activeFxTimer = Math.max(0, this.activeFxTimer - dt);
      if (this.activeFxTimer === 0) this.activeFx = 'none';
    }
  }

  public drawEndFx(ctx: CanvasRenderingContext2D, playerX: number, playerY: number): void {
    drawCharaEndFx(ctx, playerX, playerY, this.activeFx, this.activeFxTimer, this.activeFxDuration);
  }

  public drawDialogueOverlay(
    ctx: CanvasRenderingContext2D,
    line: CharaDialogueLine | null | undefined,
    boxX: number,
    boxY: number,
    boxW: number,
    boxH: number,
    totalTime: number,
    speaking: boolean,
  ): void {
    drawCharaDialogueOverlay(ctx, line, boxX, boxY, boxW, boxH, totalTime, speaking);
  }

  public onRoomEnter(ctx: CharaContext): CharaProactiveResult | null {
    const route = detectCharaRoute(ctx.route, ctx.flags, ctx.stats);
    const enrichedCtx: CharaContext = { ...ctx, route };
    if (route === 'aborted_genocide') this.state.abortedGenocideDetected = true;

    // Detect Reset count change — reset only per-run flags, NEVER Chara's memories!
    const tl = resolveCharaTimeline(ctx.timeline);
    if (tl && tl.resetCount !== this.state.lastKnownResetCount) {
      this.state.lastKnownResetCount = tl.resetCount;
      this.state.currentRunRoomEntrySeen = [];
      this.state.lastEventReacted = [];
    }

    this.state.lastRoomId = ctx.roomId;
    this.state.roomVisits[ctx.roomId] = (this.state.roomVisits[ctx.roomId] || 0) + 1;
    this.idleSeconds = 0;

    // Check post-event reaction first
    const evt = pickPostEventProactive(enrichedCtx, new Set(this.state.lastEventReacted));
    if (evt) {
      this.state.lastEventReacted.push(evt.id);
      this.state.currentRunRoomEntrySeen.push(ctx.roomId);
      this.save();
      return evt;
    }

    // Check room-entry proactive observation (restrained — only iconic/weird/silent rooms)
    const entry = pickRoomEntryProactive(
      enrichedCtx,
      new Set(this.state.proactiveFiredIds),
      new Set(this.state.currentRunRoomEntrySeen),
    );
    if (entry) {
      this.state.proactiveFiredIds.push(entry.id);
      this.state.currentRunRoomEntrySeen.push(ctx.roomId);
      this.save();
      return entry;
    }

    this.state.currentRunRoomEntrySeen.push(ctx.roomId);
    this.save();
    return null;
  }

  /**
   * Main handler for the existing `CHARA` talk button (`triggerCharaComment()`).
   * Always returns 1 or more dialogue lines with expressive portraits & optional choices.
   */
  public getTalkDialogue(
    ctx: CharaContext,
    legacyFallback?: { text: string; portrait?: string } | null,
  ): CharaDialogueLine[] {
    const route = detectCharaRoute(ctx.route, ctx.flags, ctx.stats);
    const enrichedCtx: CharaContext = { ...ctx, route };
    if (route === 'aborted_genocide') this.state.abortedGenocideDetected = true;

    const roomTalks = (this.state.roomTalkCounts[ctx.roomId] || 0) + 1;
    this.state.roomTalkCounts[ctx.roomId] = roomTalks;
    this.state.globalTalkCount += 1;
    this.idleSeconds = 0;
    this.state.lastInteractionAt = Date.now();

    const visitCount = this.state.roomVisits[ctx.roomId] || 1;
    const seen = new Set(this.state.seenLineIds);

    // 1. Cross-timeline / Reset memory callout (Chara remembers when nobody else does!)
    const resetSpec = buildResetMemorySpec(enrichedCtx, this.state);
    if (resetSpec) {
      this.state.resetAwareSeenIds.push(resetSpec.id);
      this.state.seenLineIds.push(resetSpec.id);
      this.save();
      return hydrateSpec(resetSpec);
    }

    // 2. Stubbornness milestones (R&Y-inspired escalation when player keeps tapping TALK)
    if (roomTalks === 6) {
      this.save();
      return [
        {
          text: '* Seis vezes na mesma sala. Já pode me pagar salário de guia turístico.',
          speaker: 'Chara',
          portrait: 'chara_smug',
          voice: 'chara',
          fx: 'sparkle',
        },
      ];
    }
    if (roomTalks === 12) {
      this.save();
      return [
        {
          text: '* Doze. Você gosta mesmo de ouvir minha voz ou tá esperando um segredo mágico?',
          speaker: 'Chara',
          portrait: 'chara_blush',
          voice: 'chara',
          fx: 'heart_tiny',
        },
      ];
    }
    if (roomTalks === 20) {
      this.save();
      return [
        {
          text: '* Vinte vezes. Oficialmente perdi a disputa de quem é mais teimoso.',
          speaker: 'Chara',
          portrait: 'chara_tired',
          voice: 'chara',
          fx: 'fade',
        },
      ];
    }

    // 3. Aborted Genocide special line (once per room when applicable)
    if (route === 'aborted_genocide') {
      const abId = `aborted_${ctx.roomId}`;
      if (!seen.has(abId)) {
        this.state.seenLineIds.push(abId);
        this.save();
        return [
          {
            text: '* Você parou depois de começar. Curioso... agora não sei se te elogio ou se desconfio.',
            speaker: 'Chara',
            portrait: 'chara_glitch',
            voice: 'chara',
            glitch: true,
            fx: 'glitch',
          },
        ];
      }
    }

    // 4. Dedicated room-specific unseen line matching current route & revisit count
    const roomSpecs = ROOM_DIALOGUES[ctx.roomId] || [];
    const matching = roomSpecs.filter((s) => {
      if (seen.has(s.id)) return false;
      if (!matchesRoute(s, route)) return false;
      if (s.minVisitCount && visitCount < s.minVisitCount) return false;
      if (s.minTalkCount && this.state.globalTalkCount < s.minTalkCount) return false;
      if (s.requiresFlag && !ctx.flags[s.requiresFlag]) return false;
      if (s.forbidsFlag && ctx.flags[s.forbidsFlag]) return false;
      return true;
    });

    if (matching.length > 0) {
      const picked = matching[0];
      this.state.seenLineIds.push(picked.id);
      this.save();
      return hydrateSpec(picked);
    }

    // 5. Preserve original Shatteredtale legacy `Sb(...)` comment if unseen for this room
    if (legacyFallback?.text) {
      const legId = `legacy_${ctx.roomId}_${legacyFallback.text.slice(0, 18)}`;
      if (!seen.has(legId)) {
        this.state.seenLineIds.push(legId);
        this.save();
        return [
          {
            text: legacyFallback.text,
            speaker: 'Chara',
            portrait: (legacyFallback.portrait as CharaDialogueLine['portrait']) || 'chara_neutral',
            voice: 'chara',
            fx: 'fade',
          },
        ];
      }
    }

    // 6. Graceful ambient exhaustion fallback (cycles cleanly across multiple lines — never stuck in a 2-line loop)
    const pool = AMBIENT_EXHAUSTED_POOL[route] || AMBIENT_EXHAUSTED_POOL.neutral;
    const pick = pool[(this.state.globalTalkCount + roomTalks) % pool.length];
    this.save();
    return hydrateSpec(pick);
  }

  /**
   * Optional opinionated Chara follow-up right after the player inspects an object/sign/prop.
   * Returns null when Chara chooses to stay quiet (avoiding spam).
   */
  public getObjectReaction(
    ctx: CharaContext,
    onInteractId: string,
    nowMs = Date.now(),
  ): CharaDialogueLine[] | null {
    if (!onInteractId) return null;
    if (ctx.mode && ctx.mode !== 'overworld' && ctx.mode !== 'dialogue') return null;

    const route = detectCharaRoute(ctx.route, ctx.flags, ctx.stats);
    const seen = new Set(this.state.seenLineIds);
    const count = (this.state.inspectedObjects[onInteractId] || 0) + 1;
    this.state.inspectedObjects[onInteractId] = count;

    // Repeated object inspection joke!
    if (count === 3 && !seen.has(`obj_repeat3_${onInteractId}`)) {
      this.state.seenLineIds.push(`obj_repeat3_${onInteractId}`);
      this.save();
      return [
        {
          text: '* Três vezes olhando a mesma coisa. Quer que eu tire uma foto pra você levar?',
          speaker: 'Chara',
          portrait: 'chara_annoyed',
          voice: 'chara',
          fx: 'irritated',
        },
      ];
    }

    // Custom curated reaction
    const customList = OBJECT_REACTIONS[onInteractId];
    if (customList) {
      const match = customList.find((s) => !seen.has(s.id) && matchesRoute(s, route));
      if (match) {
        this.state.seenLineIds.push(match.id);
        this.lastObjReactAt = nowMs;
        this.save();
        return hydrateSpec(match);
      }
    }

    // Cooldown for generic category reactions (avoid spamming on mundane props)
    if (nowMs - this.lastObjReactAt < 14000) {
      this.save();
      return null;
    }

    const cat = getCategoryObjectReaction(onInteractId, route);
    if (cat && !seen.has(cat.id)) {
      this.state.seenLineIds.push(cat.id);
      this.lastObjReactAt = nowMs;
      this.save();
      return hydrateSpec(cat);
    }

    this.save();
    return null;
  }

  /**
   * Called gently from overworld `update(dt)` when player is stationary.
   * Fires at most once per room after ~28 seconds of standing completely still,
   * with a global cooldown so Chara never nags the player.
   */
  public tickIdle(
    dt: number,
    isMoving: boolean,
    ctx: CharaContext,
    nowMs = Date.now(),
  ): CharaProactiveResult | null {
    this.tickFx(dt);
    if (isMoving || (ctx.mode && ctx.mode !== 'overworld')) {
      this.idleSeconds = 0;
      return null;
    }
    this.idleSeconds += dt;
    if (this.idleSeconds < 28) return null;
    if (this.state.idleFiredRooms.includes(ctx.roomId)) return null;
    if (nowMs - this.lastProactiveAt < 45000) return null;

    const route = detectCharaRoute(ctx.route, ctx.flags, ctx.stats);
    const result = pickIdleProactive({ ...ctx, route }, new Set(this.state.proactiveFiredIds));
    if (!result) return null;

    this.idleSeconds = 0;
    this.lastProactiveAt = nowMs;
    this.state.idleFiredRooms.push(ctx.roomId);
    this.state.proactiveFiredIds.push(result.id);
    this.save();
    return result;
  }

  public getCoverageSummary(): { roomCount: number; objectCount: number; roomIds: string[] } {
    const roomIds = getAllCoveredRoomIds();
    return {
      roomCount: roomIds.length,
      objectCount: Object.keys(OBJECT_REACTIONS).length,
      roomIds,
    };
  }
}
