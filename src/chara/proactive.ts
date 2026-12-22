/**
 * Restrained proactive initiative system for Chara.
 * Inspired by Undertale Red & Yellow: Chara occasionally speaks up on entry to iconic rooms,
 * after standing idle too long, or in heavy moments using silent cues — NEVER spamming and
 * NEVER interrupting battles, cutscenes, active dialogues, chases, or menus.
 */
import type { CharaContext, CharaLineSpec, CharaProactiveResult } from './types';
import { moodToDefaultFx, moodToPortrait } from './expressions';

const ROOM_ENTRY_TRIGGERS: Record<string, CharaLineSpec> = {
  ruins_crack_chamber: {
    id: 'pro_crack_chamber',
    lines: [
      { t: '* Espera. Sente esse silêncio? Essa sala não devia existir.', m: 'surprised' },
    ],
  },
  toriel_home_kitchen: {
    id: 'pro_toriel_kitchen',
    routes: ['pacifist', 'neutral'],
    lines: [
      { t: '* ...Senti esse cheiro antes mesmo da porta abrir.', m: 'soft' },
    ],
  },
  snowdin_brothers_house: {
    id: 'pro_brothers_house',
    routes: ['pacifist', 'neutral'],
    lines: [
      { t: '* Tá bom, admito. Esse lugar tem personalidade demais.', m: 'amused' },
    ],
  },
  waterfall_secret_chamber: {
    id: 'pro_wf_secret',
    lines: [
      { t: '* Claro que tinha uma sala atrás da cachoeira. Você sempre acha essas coisas.', m: 'smug' },
    ],
  },
  waterfall_temmie_village: {
    id: 'pro_temmie',
    routes: ['pacifist', 'neutral'],
    lines: [
      { t: '* ...Não diz nada. Só observa e tenta não rir.', m: 'tired' },
    ],
  },
  true_lab_entry: {
    id: 'pro_truelab',
    lines: [
      { t: '* Fica perto. Esse elevador desceu fundo demais.', m: 'cold' },
    ],
  },
  new_home_basement_coffins: {
    id: 'pro_coffins',
    lines: [
      { t: '* ...', m: 'silent' },
    ],
  },
  gaster_limbo: {
    id: 'pro_limbo',
    lines: [
      { t: '* Ok. Agora você realmente quebrou alguma coisa.', m: 'glitch', gl: true },
    ],
  },
  surface_overlook: {
    id: 'pro_surface',
    routes: ['pacifist'],
    lines: [
      { t: '* ...O céu tá mais bonito do que eu lembrava.', m: 'soft' },
    ],
  },
};

const SILENT_CUE_ROOMS = new Set([
  'new_home_garden_memory',
  'new_home_basement_coffins',
  'judgement_hall',
  'waterfall_quiet_bridge',
  'barrier_room',
  'ruins_overlook',
]);

const CHASE_OR_LOCKED_ROOMS = new Set([
  'waterfall_chase_crystals',
  'waterfall_chase_platforms',
  'waterfall_chase_bridge',
  'waterfall_chase_ravine',
]);

const IDLE_LINES: CharaLineSpec[] = [
  { id: 'idle_1', lines: [{ t: '* ...Tá admirando os pixels ou travou de verdade?', m: 'tired' }] },
  { id: 'idle_2', lines: [{ t: '* Se estiver pensando na vida, avisa. Eu vou fazer café imaginário.', m: 'amused' }] },
  { id: 'idle_3', lines: [{ t: '* Tempo suficiente pra eu contar todos os tijolos dessa parede. 47. De nada.', m: 'smug' }] },
  { id: 'idle_4', lines: [{ t: '* Não sei se é silêncio filosófico ou você esqueceu o jogo aberto.', m: 'annoyed' }] },
  { id: 'idle_5', lines: [{ t: '* ...Tudo bem parar um pouco. Nem eu gosto de correr o tempo todo.', m: 'soft' }] },
];

const IDLE_GENO_LINES: CharaLineSpec[] = [
  { id: 'idle_g1', lines: [{ t: '* Esperando alguém aparecer? Já não tem muita gente aqui.', m: 'cold' }] },
  { id: 'idle_g2', lines: [{ t: '* Parar agora não desfaz nada.', m: 'cold' }] },
];

/**
 * Returns true if proactive commentary is safe and non-intrusive.
 * Strictly guards against battles, cutscenes, active dialogue, chases, omega_hijack, and menus.
 */
export function isSafeForProactiveChara(ctx: CharaContext): boolean {
  if (ctx.mode && ctx.mode !== 'overworld') return false;
  if (CHASE_OR_LOCKED_ROOMS.has(ctx.roomId)) return false;
  return true;
}

export function buildProactiveResult(
  trigger: CharaProactiveResult['trigger'],
  spec: CharaLineSpec,
  silentOnly = false,
): CharaProactiveResult {
  const lines = spec.lines.map((l) => ({
    text: l.t,
    speaker: l.sp || 'Chara',
    portrait: moodToPortrait(l.m),
    voice: l.sp === 'Narrador' ? ('narrator' as const) : ('chara' as const),
    glitch: !!l.gl,
    fx: l.fx || moodToDefaultFx(l.m),
  }));
  const fx = lines[lines.length - 1]?.fx || 'fade';
  return { trigger, id: spec.id, lines, fx, silentOnly };
}

export function pickRoomEntryProactive(
  ctx: CharaContext,
  alreadySeenIds: Set<string>,
  currentRunSeenRooms: Set<string>,
): CharaProactiveResult | null {
  if (!isSafeForProactiveChara(ctx)) return null;
  if (currentRunSeenRooms.has(ctx.roomId)) return null;

  // Heavy emotional rooms may trigger a subtle silent expression bubble instead of forcing dialogue
  if (SILENT_CUE_ROOMS.has(ctx.roomId) && !alreadySeenIds.has(`silent_${ctx.roomId}`)) {
    if (ctx.roomId === 'new_home_basement_coffins') {
      return buildProactiveResult('silent_cue', ROOM_ENTRY_TRIGGERS.new_home_basement_coffins, true);
    }
    return {
      trigger: 'silent_cue',
      id: `silent_${ctx.roomId}`,
      lines: [{ text: '* ...', speaker: 'Chara', portrait: 'chara_silent', voice: 'chara', fx: 'silent_dot' }],
      fx: 'silent_dot',
      silentOnly: true,
    };
  }

  const spec = ROOM_ENTRY_TRIGGERS[ctx.roomId];
  if (!spec || alreadySeenIds.has(spec.id)) return null;
  if (spec.routes && !spec.routes.includes(ctx.route)) return null;
  return buildProactiveResult('room_entry', spec, false);
}

export function pickIdleProactive(
  ctx: CharaContext,
  alreadySeenIds: Set<string>,
): CharaProactiveResult | null {
  if (!isSafeForProactiveChara(ctx)) return null;
  const pool = ctx.route === 'genocide' ? IDLE_GENO_LINES : IDLE_LINES;
  const fresh = pool.find((l) => !alreadySeenIds.has(l.id));
  if (!fresh) return null;
  return buildProactiveResult('idle', fresh, false);
}

export function pickPostEventProactive(
  ctx: CharaContext,
  reactedIds: Set<string>,
): CharaProactiveResult | null {
  if (!isSafeForProactiveChara(ctx)) return null;
  const f = ctx.flags;

  const checks: Array<{ key: string; cond: boolean; spec: CharaLineSpec }> = [
    {
      key: 'evt_toriel_done',
      cond: Boolean(f.torielDefeated || f.torielSpared || (f.torielOutcome && f.torielOutcome !== 'none')),
      spec: {
        id: 'evt_toriel_done',
        lines: [
          f.torielOutcome === 'killed' || ctx.route === 'genocide'
            ? { t: '* ...Você não hesitou nem no último golpe.', m: 'cold' }
            : { t: '* Ela te deixou ir porque te ama. Tenta não desperdiçar isso lá fora.', m: 'soft' },
        ],
      },
    },
    {
      key: 'evt_zack_done',
      cond: Boolean(f.zackBossDone && f.zackOutcome && f.zackOutcome !== 'none'),
      spec: {
        id: 'evt_zack_done',
        lines: [
          f.zackOutcome === 'killed'
            ? { t: '* Ele achou que você ainda podia mudar. Que pena.', m: 'cold' }
            : { t: '* Sobrevivemos à fúria do macarrão e do cachecol vermelho. Dia produtivo.', m: 'amused' },
        ],
      },
    },
    {
      key: 'evt_undyne_done',
      cond: Boolean(f.undyneBossDone && f.undyneOutcome && f.undyneOutcome !== 'none'),
      spec: {
        id: 'evt_undyne_done',
        lines: [
          f.undyneOutcome === 'killed'
            ? { t: '* ...Aquela determinação dela não era brincadeira.', m: 'surprised' }
            : { t: '* Só a gente pra sair vivo de uma perseguição daquela mulher e ainda virar amigo.', m: 'smug' },
        ],
      },
    },
    {
      key: 'evt_mettaton_done',
      cond: Boolean(f.mettatonBossDone && f.mettatonOutcome && f.mettatonOutcome !== 'none'),
      spec: {
        id: 'evt_mettaton_done',
        lines: [
          f.mettatonOutcome === 'killed'
            ? { t: '* As câmeras desligaram. Finalmente um pouco de silêncio.', m: 'cold' }
            : { t: '* Audiência recorde, drama máximo, e a gente nem recebeu cachê.', m: 'annoyed' },
        ],
      },
    },
  ];

  for (const c of checks) {
    if (c.cond && !reactedIds.has(c.key)) {
      return buildProactiveResult('event_aftermath', c.spec, false);
    }
  }
  return null;
}
