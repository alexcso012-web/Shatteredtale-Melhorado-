/**
 * Shatteredtale — Timeline-Aware Dialogue System for Blue, Flowey, Chara & W.D. Gaster.
 *
 * Strict Memory Rules:
 * - Blue Natsuki, Flowey & W.D. Gaster: conscious memories ALWAYS reset to baseline on
 *   route-completion Reset (`memory.aware === false`). They react ONLY through subtle
 *   déjà vu, expression reading, odd instincts, or residual code anomalies — NEVER
 *   reciting exact events as if they consciously remembered the prior run.
 * - Chara: THE EXCEPTION. Chara retains FULL explicit memories across all timelines,
 *   recognizing exact reset counts, routes completed, spared-all runs, common kills,
 *   specific main bosses killed, aborted Genocide attempts, and multi-timeline shifts!
 */
import { loadTimelineStore } from './store';
import type { TimelineDialogueLine, TimelineSnapshot, TimelineStoreData } from './types';

const BOSS_LABELS: Record<string, string> = {
  toriel_boss: 'Toriel',
  zack_boss: 'Zack',
  undyne_boss: 'Undyne',
  royal_guards: 'os Guardas Reais',
  muffet_boss: 'Muffet',
  mettaton_boss: 'Mettaton',
  asgore_boss: 'Asgore',
};

function lastTimeline(store: TimelineStoreData): TimelineSnapshot | null {
  return store.timelines.length > 0 ? store.timelines[store.timelines.length - 1] : null;
}

function summarizeBossNames(ids: string[]): string {
  const names = ids.map((id) => BOSS_LABELS[id] ?? id).filter(Boolean);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

function hasMultipleDifferentRoutes(timelines: TimelineSnapshot[]): boolean {
  const routes = new Set(timelines.map((t) => t.routeOutcome).filter((r) => r !== 'incomplete'));
  return routes.size >= 2;
}

function totalBossDeaths(timelines: TimelineSnapshot[], bossId: string): number {
  return timelines.reduce((acc, t) => acc + (t.bossDeaths[bossId] ?? 0), 0);
}

/**
 * Generates contextual subtle déjà vu lines for FLOWEY (conscious memory = WIPED!).
 * Never states exact historical facts explicitly — reacts through eerie instinct & confusion.
 */
export function getFloweyLines(eventId: string, store = loadTimelineStore()): TimelineDialogueLine[] {
  const prev = lastTimeline(store);
  if (!prev) return [];
  // Respect memory reset rule: Flowey does NOT consciously recall the last timeline
  const aware = store.memories.flowey.aware;
  if (aware) return [];

  if (eventId === 'flowey_first_encounter') {
    if (prev.genocideCompleted) {
      return [
        {
          text: '* ...Espera. Por que minhas pétalas estão gelando só de olhar pra você?',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
        },
        {
          text: '* Que estranho... tenho a sensação absurda de que eu já te conhecia. Esquece, idiota!',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
      ];
    }
    if (prev.genocideAborted) {
      return [
        {
          text: '* ...Huh. Você tem cara de quem começou uma coisa feia e fugiu no meio.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
        {
          text: '* Não faço ideia de por que pensei isso. Talvez o vento das Ruínas esteja estranho.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
        },
      ];
    }
    if (prev.killedBosses.length > 0 || prev.commonKills > 0) {
      return [
        {
          text: '* Ei... você não parece assustada como os outros humanos.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
        },
        {
          text: '* Parece até que já sabe todas as minhas falas. ...Bizarro.',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
      ];
    }
    if (prev.sparedAll || prev.pacifistCompleted) {
      return [
        {
          text: '* ...Espera. Você acabou de sorrir antes mesmo de eu terminar a frase?',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
        },
        {
          text: '* Que piada é essa? Não importa. Segue as regras do meu jogo!',
          speaker: 'Flowey',
          portrait: 'flowey_smug',
          voice: 'flowey',
        },
      ];
    }
    if (store.resetCount >= 2) {
      return [
        {
          text: '* ...Já estivemos aqui antes? Não, claro que não. Eu lembraria.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
        },
      ];
    }
  }

  if (eventId === 'flowey_waterfall_shore' || eventId === 'flowey_hotland_cameo') {
    if (prev.floweyEndChoice === 'killed') {
      return [
        {
          text: '* ...Para de olhar assim. Por que eu sinto que preciso manter distância de você?',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
        },
      ];
    }
    if (prev.floweyEndChoice === 'spared') {
      return [
        {
          text: '* ...Que irritante. Parece que eu já esperei você fazer uma escolha parecida antes.',
          speaker: 'Flowey',
          portrait: 'flowey_hesitant',
          voice: 'flowey',
        },
      ];
    }
  }

  return [];
}

/**
 * Generates subtle déjà vu & expression-reading lines for BLUE NATSUKI
 * (conscious memory = WIPED on route-completion Reset!).
 */
export function getBlueLines(eventId: string, store = loadTimelineStore()): TimelineDialogueLine[] {
  const prev = lastTimeline(store);
  if (!prev) return [];
  if (store.memories.blue.aware) return [];

  if (eventId === 'blue_first_encounter') {
    if (prev.genocideCompleted) {
      return [
        {
          text: '* ...ei. desculpa perguntar do nada, mas a gente já se cruzou antes?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
        {
          text: '* é que... o jeito que você segurou o olhar não parece de alguém que acabou de cair.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];
    }
    if (prev.genocideAborted) {
      return [
        {
          text: '* hm. você parece alguém que parou um segundo antes de fazer uma besteira grande.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
        {
          text: '* não sei por que falei isso. deve ser falta de sono.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
      ];
    }
    if (prev.killedBosses.includes('zack_boss')) {
      return [
        {
          text: '* ...esquisito. deu um aperto no peito aqui quando você perguntou do zack.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_sad',
          voice: 'blue',
        },
        {
          text: '* esquece. só... cuida bem dele quando ele vier com os enigmas, tá?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];
    }
    if (prev.sparedAll || prev.pacifistCompleted) {
      return [
        {
          text: '* ...engraçado. você anda por essa neve como se já soubesse onde ficam os atalhos.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* sensação boa de déjà vu, sei lá. não deixa o zack ouvir que eu tô ficando místico.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];
    }
    if (prev.commonKills > 0) {
      return [
        {
          text: '* ...curioso. você tem uma poeira imaginária nos ombros, sabia?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];
    }
  }

  if (eventId === 'talk_blue_grillbys') {
    const deathsToBlue = totalBossDeaths(store.timelines, 'blue_boss');
    if (deathsToBlue >= 2) {
      return [
        {
          text: '* ...já teve aquela sensação bizarra de que a gente já discutiu em algum corredor branco?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
        {
          text: '* esquece. provavelmente só exagerei no ketchup hoje.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
      ];
    }
    if (hasMultipleDifferentRoutes(store.timelines)) {
      return [
        {
          text: '* ei... às vezes você olha pros lados como se estivesse comparando versões dessa sala.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
        },
      ];
    }
  }

  if (eventId === 'judgement_hall_confrontation') {
    if (prev.killedBosses.length > 0 && !prev.genocideCompleted) {
      return [
        {
          text: '* ...eu não lembro de nada concreto. mas os números nesse corredor não fecham hoje.',
          speaker: 'Blue Natsuki',
          portrait: 'blue_serious',
          voice: 'blue',
        },
      ];
    }
  }

  return [];
}

/**
 * Generates analytical void-anomaly lines for W.D. GASTER
 * (conscious memory = WIPED on route-completion Reset!).
 */
export function getGasterLines(eventId: string, store = loadTimelineStore()): TimelineDialogueLine[] {
  const prev = lastTimeline(store);
  if (!prev) return [];
  if (store.memories.gaster.aware) return [];

  if (eventId === 'gaster_chess_scene' || eventId === 'talk_gaster_limbo') {
    if (prev.genocideCompleted) {
      return [
        {
          text: '* ...Curioso. Meus registros estão completamente zerados, mas há um silêncio corrosivo nas margens desta sala.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
        {
          text: '* Como se uma partida inteira tivesse terminado em xeque-mate... e alguém limpasse o tabuleiro.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
      ];
    }
    if (prev.genocideAborted) {
      return [
        {
          text: '* Interessante. Noto um desvio incompleto nas variáveis do limbo — como uma equação interrompida na metade.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
      ];
    }
    if (store.timelines.length >= 2 && hasMultipleDifferentRoutes(store.timelines)) {
      return [
        {
          text: '* Eu não possuo lembranças diretas de iterações anteriores... contudo, as sombras das peças parecem gastas.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
      ];
    }
    if (prev.sparedAll || prev.pacifistCompleted) {
      return [
        {
          text: '* Hm. Meu limbo raramente vibra com tanta estabilidade harmônica. Algo... gentil... passou por estas constantes.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
      ];
    }
    if (prev.killedBosses.length > 0 || prev.commonKills > 0) {
      return [
        {
          text: '* Há ruído residual entre as linhas de código. Não sei quem faltou antes... apenas noto que faltou.',
          speaker: 'W.D. Gaster',
          portrait: 'gaster_calm',
          voice: 'gaster',
        },
      ];
    }
  }

  return [];
}

/**
 * Generates FULL-MEMORY dialogues for CHARA — the ONLY character who retains
 * explicit recollections of every past timeline across Resets!
 */
export function getCharaLines(eventId: string, store = loadTimelineStore()): TimelineDialogueLine[] {
  const prev = lastTimeline(store);
  if (!prev) return [];
  const chara = store.memories.chara;
  const multi = store.timelines.length >= 2;
  const diffRoutes = hasMultipleDifferentRoutes(store.timelines);

  // Trigger tastefully only at key reflective moments (never spamming every room)
  if (eventId === 'start_room_intro' || eventId === 'ruins_start_echo') {
    if (multi && diffRoutes) {
      return [
        {
          text: `* Reset número ${store.resetCount}. Primeiro você testa um lado do espelho... depois vira o outro.`,
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
        {
          text: `* Relaxa. Blue, Flowey e até o homem do limbo perderam a conta. Eu não.`,
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    }
    if (prev.genocideCompleted) {
      return [
        {
          text: `* ...Você realmente voltou aqui depois de apagar tudo?`,
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
        {
          text: `* ${chara.genocidesCompleted === 1 ? 'Uma vez' : `${chara.genocidesCompleted} vezes`} o mundo virou pó nas suas mãos. Eles esqueceram... mas eu ainda ouço o eco.`,
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];
    }
    if (prev.genocideAborted) {
      return [
        {
          text: `* Ah. Você voltou para o início.`,
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
        {
          text: `* Na última linha do tempo, você matou ${prev.totalKills} monstros e parou no meio do caminho. Arrependimento... ou curiosidade?`,
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];
    }
    if (prev.killedBosses.length > 0) {
      const names = summarizeBossNames(prev.killedBosses);
      return [
        {
          text: `* Engraçado ver todo mundo andando em paz de novo.`,
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
        {
          text: `* Eu lembro muito bem que ${names} não teve tanta sorte na sua última passagem.`,
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];
    }
    if (prev.commonKills > 0) {
      return [
        {
          text: `* ${prev.commonKills} monstros comuns na linha do tempo passada. Nem chegou a ser uma guerra — só um hábito estranho.`,
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    }
    if (prev.sparedAll || prev.pacifistCompleted) {
      return [
        {
          text: `* Você já tinha poupado todo mundo... ${prev.pacifistCompleted ? 'alcançou até o final verdadeiro.' : 'manteve as mãos limpas.'}`,
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
        {
          text: `* E mesmo assim apertou Reset. Fico curiosa pra ver se vai repetir a bondade ou mudar o roteiro.`,
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];
    }
  }

  if (eventId === 'talk_blue_grillbys' || eventId === 'judgement_hall_confrontation') {
    if (prev.killedBosses.includes('zack_boss') || prev.killedBosses.includes('undyne_boss')) {
      const names = summarizeBossNames(
        prev.killedBosses.filter((b) => b === 'zack_boss' || b === 'undyne_boss'),
      );
      return [
        {
          text: `* (Sussurro) Olha como o Blue sorri tranquilo agora... ele nem lembra o que aconteceu com ${names}. Só eu.`,
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];
    }
  }

  if (eventId === 'flowey_first_encounter' && store.resetCount >= 1) {
    if (prev.floweyEndChoice === 'killed') {
      return [
        {
          text: `* (Sussurro) Ele tá tentando dar lição de moral de novo. Nem faz ideia de que você o destruiu na última vez.`,
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
      ];
    }
    if (prev.genocideCompleted) {
      return [
        {
          text: `* (Sussurro) A flor esqueceu. Que doce inocência emprestada.`,
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];
    }
  }

  if (eventId === 'inspect_coffin_chara' || eventId === 'gaster_chess_scene') {
    const deathsOmega = totalBossDeaths(store.timelines, 'omega_flowey_boss');
    if (deathsOmega >= 2) {
      return [
        {
          text: `* Eu contei ${deathsOmega} vezes em que aquela flor riu em cima da sua alma. Espero que dessa vez dure menos.`,
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    }
  }

  return [];
}

/**
 * Unified overlay resolver called by the game when entering a key dialogue event.
 * Returns extra contextual lines (prepended before the base event dialogue) while
 * leaving unrelated events 100% untouched.
 */
export function getTimelineDialogueOverlay(
  eventId: string,
  store = loadTimelineStore(),
): TimelineDialogueLine[] {
  if (store.timelines.length === 0) return [];
  const out: TimelineDialogueLine[] = [];

  if (eventId === 'flowey_first_encounter') {
    out.push(...getFloweyLines(eventId, store));
    out.push(...getCharaLines(eventId, store));
  } else if (eventId === 'flowey_waterfall_shore' || eventId === 'flowey_hotland_cameo') {
    out.push(...getFloweyLines(eventId, store));
  } else if (eventId === 'blue_first_encounter') {
    out.push(...getBlueLines(eventId, store));
  } else if (eventId === 'talk_blue_grillbys' || eventId === 'judgement_hall_confrontation') {
    out.push(...getBlueLines(eventId, store));
    out.push(...getCharaLines(eventId, store));
  } else if (eventId === 'gaster_chess_scene' || eventId === 'talk_gaster_limbo') {
    out.push(...getGasterLines(eventId, store));
    out.push(...getCharaLines(eventId, store));
  } else if (eventId === 'start_room_intro' || eventId === 'inspect_coffin_chara') {
    out.push(...getCharaLines(eventId, store));
  }

  return out;
}
