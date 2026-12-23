/**
 * Shatteredtale V5.3 — Mandatory Pre-True-Lab Character Events & Organic Mini-Hint System.
 *
 * Covers ALL 8 requested characters with rich, interactive, emotional, animated scenes
 * strictly honoring Shatteredtale's established personalities & lore:
 *   1. Blue & Zack (Snowdin — Casa dos Irmãos)
 *   2. My Lady & A Gata Preta (Snowdin — Clareira Oculta, preserving halo & backstage-cat identity!)
 *   3. Undyne (Waterfall — Casa de Undyne)
 *   4. Monster Kid (Waterfall — Ponte Silenciosa)
 *   5. Mettaton (Hotland — MTT Resort Lobby)
 *   6. Alphys — Preparação (Hotland — Anexo DT do Laboratório)
 *   7. Alphys — Confissão & Passagem Secreta (Hotland — Laboratório Normal)
 *
 * All 7 milestones are strictly mandatory before the secret passage to the True Lab opens!
 */

import type { DialogueLine, FlagsRecord, HintInfo, MandatoryTpFlag, StatsRecord } from './types';
import { MANDATORY_TP_FLAGS } from './types';

export function hasZeroKillsAndExpV53(flags: FlagsRecord, stats?: StatsRecord | null): boolean {
  if (!flags) return false;
  if (Number(flags.killsCount ?? 0) !== 0) return false;
  if (Number(flags.killsRuins ?? 0) !== 0) return false;
  if (Number(flags.killsSnowdin ?? 0) !== 0) return false;
  if (Number(flags.killsWaterfall ?? 0) !== 0) return false;
  if (Number(flags.killsHotland ?? 0) !== 0) return false;

  for (const key of [
    'torielOutcome',
    'zackOutcome',
    'undyneOutcome',
    'rgOutcome',
    'muffetOutcome',
    'mettatonOutcome',
  ]) {
    if (flags[key] === 'killed') return false;
  }

  if (stats) {
    if (Number(stats.xp ?? stats.exp ?? 0) !== 0) return false;
    if (Number(stats.lv ?? 1) !== 1) return false;
  }
  if (flags.statsExp !== undefined && Number(flags.statsExp) !== 0) return false;
  if (flags.statsLv !== undefined && Number(flags.statsLv) !== 1) return false;

  return true;
}

/**
 * True once the player is in the post-Omega-Flowey True Pacifist expansion window:
 * Omega Flowey defeated, zero kills/EXP/LV1, and base friendships/Mettaton cleared.
 */
export function isExpansionActive(flags: FlagsRecord, stats?: StatsRecord | null): boolean {
  if (!flags) return false;
  if (!flags.omegaFloweyDefeated || !flags.asgoreDefeated) return false;
  if (!hasZeroKillsAndExpV53(flags, stats)) return false;
  return (
    flags.torielOutcome === 'spared' &&
    flags.zackOutcome === 'spared' &&
    flags.undyneOutcome === 'spared' &&
    flags.rgOutcome !== 'killed' &&
    flags.muffetOutcome !== 'killed' &&
    Boolean(flags.blueUndyneDateDone) &&
    Boolean(flags.alphysLabVisited) &&
    Boolean(flags.mettatonBossDone) &&
    flags.mettatonOutcome === 'spared'
  );
}

/**
 * Returns true iff ALL 5 outer-region events (excluding the 2 Alphys steps) are completed.
 */
export function hasAllOuterBondEvents(flags: FlagsRecord): boolean {
  return Boolean(
    flags.tpV53_blueZackDone &&
      flags.tpV53_myLadyCatDone &&
      flags.tpV53_undyneDone &&
      flags.tpV53_monsterKidDone &&
      flags.tpV53_mettatonDone,
  );
}

export function countCompletedMandatoryEvents(flags: FlagsRecord): number {
  let n = 0;
  for (const k of MANDATORY_TP_FLAGS) {
    if (flags[k]) n += 1;
  }
  return n;
}

export function areAllMandatoryEventsDone(flags: FlagsRecord): boolean {
  return MANDATORY_TP_FLAGS.every((k) => Boolean(flags[k]));
}

/**
 * Strict V5.3 True Lab unlock guard — requires Omega Flowey + 0 kills/EXP + base friendships
 * + ALL 7 mandatory V5.3 character events completed!
 */
export function canOpenTrueLabV53(flags: FlagsRecord, stats?: StatsRecord | null): boolean {
  if (!isExpansionActive(flags, stats)) return false;
  return areAllMandatoryEventsDone(flags) && Boolean(flags.tpV53_secretPassageOpen);
}

/**
 * Strict V5.3 True Lab completion guard — requires all 4 colored keys + ALL labyrinth puzzles!
 */
export function canCompleteTrueLabV53(flags: FlagsRecord, stats?: StatsRecord | null): boolean {
  if (!canOpenTrueLabV53(flags, stats)) return false;
  return Boolean(
    flags.trueLabEntered &&
      flags.trueLabRedKey &&
      flags.trueLabYellowKey &&
      flags.trueLabGreenKey &&
      flags.trueLabBlueKey &&
      flags.trueLabDtStabilized &&
      flags.trueLabCircuitSolved &&
      flags.trueLabBatteryFound,
  );
}

/**
 * Organic character-voiced hints (never a blunt checklist box!) so the player always knows
 * where to go next across Snowdin, Waterfall, Hotland, and Alphys's Lab.
 */
export function getNextOrganicHint(flags: FlagsRecord, stats?: StatsRecord | null): HintInfo | null {
  if (!isExpansionActive(flags, stats)) return null;

  if (!flags.tpV53_blueZackDone) {
    return {
      flag: 'tpV53_blueZackDone',
      roomId: 'snowdin_brothers_house',
      regionLabel: 'Snowdin — Casa dos Irmãos',
      speaker: 'Zack',
      portrait: 'zack_happy',
      text: '* Ei, humano! O Blue e eu estamos fazendo uma pausa na Casa dos Irmãos em Snowdin. A cozinha tá quase sobrevivendo... passa lá!',
      shortWhisper: 'Um vento frio traz o cheiro de espaguete da Casa dos Irmãos em Snowdin...',
    };
  }
  if (!flags.tpV53_myLadyCatDone) {
    return {
      flag: 'tpV53_myLadyCatDone',
      roomId: 'snowdin_secret_glade',
      regionLabel: 'Snowdin — Clareira Oculta',
      speaker: 'Gata Preta',
      portrait: 'chara_amused',
      text: '* Miau... só deixando um recado rápido: a My Lady resolveu tomar um ar na Clareira Oculta ao norte da entrada da floresta de Snowdin. Eu tô vigiando o cachecol dela!',
      shortWhisper: 'Patinhas douradas brilham rumo à Clareira Oculta em Snowdin...',
    };
  }
  if (!flags.tpV53_undyneDone) {
    return {
      flag: 'tpV53_undyneDone',
      roomId: 'waterfall_undyne_house',
      regionLabel: 'Waterfall — Casa de Undyne',
      speaker: 'Undyne',
      portrait: 'undyne_fierce',
      text: '* EI! Preciso de reforço imediato na minha casa em Waterfall! É uma operação ultra-secreta envolvendo o Blue e... NÃO PERGUNTA!',
      shortWhisper: 'O som de uma chaleira e de lanças batendo ecoa da Casa de Undyne em Waterfall...',
    };
  }
  if (!flags.tpV53_monsterKidDone) {
    return {
      flag: 'tpV53_monsterKidDone',
      roomId: 'waterfall_quiet_bridge',
      regionLabel: 'Waterfall — Ponte Silenciosa',
      speaker: 'Monster Kid',
      portrait: 'kid_excited',
      text: '* Cara!! Eu tô esperando você na Ponte Silenciosa em Waterfall! Quero fazer uma parada épica antes que todo mundo vá embora!',
      shortWhisper: 'Flores Ecoantes repetem uma risada animada na Ponte Silenciosa...',
    };
  }
  if (!flags.tpV53_mettatonDone) {
    return {
      flag: 'tpV53_mettatonDone',
      roomId: 'mtt_resort_lobby',
      regionLabel: 'Hotland — MTT Resort',
      speaker: 'Mettaton',
      portrait: 'mettaton_ex',
      text: '* Querido, as luzes do saguão do MTT Resort ainda não se apagaram! Tenho uma última transmissão — sem câmeras, só coração. Venha!',
      shortWhisper: 'Uma melodia suave chama você de volta ao saguão do MTT Resort...',
    };
  }
  if (!flags.tpV53_alphysPrepDone) {
    return {
      flag: 'tpV53_alphysPrepDone',
      roomId: 'hotland_lab_annex',
      regionLabel: 'Hotland — Anexo DT do Laboratório',
      speaker: 'Alphys',
      portrait: 'alphys_nervous',
      text: '* O-oi... eu desci pro Anexo de Análise DT no sul do meu laboratório. Preciso olhar umas anotações antigas com alguém em quem eu confie...',
      shortWhisper: 'O monitor do Anexo DT no sul do Laboratório da Alphys pisca devagar...',
    };
  }
  if (!flags.tpV53_alphysSecretDone) {
    return {
      flag: 'tpV53_alphysSecretDone',
      roomId: 'hotland_lab',
      regionLabel: 'Hotland — Laboratório da Alphys',
      speaker: 'Alphys',
      portrait: 'alphys_shy',
      text: '* E-está na hora... volta pro andar principal do Laboratório. Não posso mais fingir que aquela porta é só um banheiro.',
      shortWhisper: 'Alphys espera por você no andar principal do Laboratório...',
    };
  }
  return null;
}

/**
 * Generates contextual room-entry whisper text (fades out after ~4s; subtle, non-intrusive).
 */
export function getRoomWhisper(roomId: string, flags: FlagsRecord, stats?: StatsRecord | null): string | null {
  const hint = getNextOrganicHint(flags, stats);
  if (!hint) return null;
  if (roomId === hint.roomId) return null; // Already here!
  if (roomId === 'snowdin_town' && (hint.flag === 'tpV53_blueZackDone' || hint.flag === 'tpV53_myLadyCatDone')) {
    return hint.shortWhisper;
  }
  if (roomId === 'snowdin_forest_entry' && hint.flag === 'tpV53_myLadyCatDone') {
    return 'Um rastro leve de patinhas leva para a Clareira Oculta logo ao norte...';
  }
  if (roomId === 'waterfall_hub_crossroads' && (hint.flag === 'tpV53_undyneDone' || hint.flag === 'tpV53_monsterKidDone')) {
    return hint.shortWhisper;
  }
  if (roomId === 'hotland_entry' && (hint.flag === 'tpV53_mettatonDone' || hint.flag === 'tpV53_alphysPrepDone' || hint.flag === 'tpV53_alphysSecretDone')) {
    return hint.shortWhisper;
  }
  if (roomId === 'hotland_lab' && hint.flag === 'tpV53_alphysPrepDone') {
    return hint.shortWhisper;
  }
  return null;
}

/**
 * Returns a natural hint dialogue when player talks to Chara or inspects a phone/signpost
 * while V5.3 events are still pending.
 */
export function getHintDialogueLines(flags: FlagsRecord, stats?: StatsRecord | null): DialogueLine[] {
  const hint = getNextOrganicHint(flags, stats);
  if (!hint) {
    if (canOpenTrueLabV53(flags, stats) && !flags.trueLabCompleted) {
      return [
        {
          text: '* O painel secreto atrás da parede do Laboratório da Alphys está aberto. Um ar gelado sobe de lá...',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    }
    return [];
  }
  const done = countCompletedMandatoryEvents(flags);
  return [
    {
      text: hint.text,
      speaker: hint.speaker,
      portrait: hint.portrait,
      voice: hint.speaker === 'Gata Preta' ? 'chara' : hint.speaker.toLowerCase().replace(' ', '_'),
    },
    {
      text: `* (${hint.regionLabel} — ainda parece haver memórias para viver antes de abrir o que Alphys escondeu. ${done}/${MANDATORY_TP_FLAGS.length})`,
      speaker: 'Chara',
      portrait: 'chara_neutral',
      voice: 'chara',
    },
  ];
}

/**
 * Returns dialogue lines for all 7 mandatory V5.3 events (triggered by interacting
 * with the event NPCs placed in each region while `isExpansionActive`).
 */
export function getMandatoryEventDialogue(
  eventId: string,
  flags: FlagsRecord,
  stats?: StatsRecord | null,
): DialogueLine[] | null {
  switch (eventId) {
    // ------------------------------------------------------------------
    // 1. BLUE & ZACK — Snowdin (Casa dos Irmãos)
    // ------------------------------------------------------------------
    case 'tpv53_event_blue_zack': {
      if (flags.tpV53_blueZackDone) {
        return [
          {
            text: '* Zack e Blue estão rindo baixinho perto do fogão. O cheiro de canela e molho de tomate ainda aquece a casa inteira.',
            voice: 'narrator',
          },
          {
            text: '* Quando tudo isso acabar, promete que vai aparecer pro jantar de verdade, tá?',
            speaker: 'Blue',
            portrait: 'blue_calm',
            voice: 'blue',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      return [
        {
          text: '* Antes mesmo de você bater, uma pequena explosão de vapor âmbar escapa pela fresta da cozinha dos irmãos!',
          voice: 'narrator',
        },
        {
          text: '* ZACK, EU DISSE UMA PITADA DE PÁPRICA, NÃO A PÁPRICA DA PROVÍNCIA INTEIRA!!',
          speaker: 'Blue',
          portrait: 'blue_flustered',
          voice: 'blue',
        },
        {
          text: '* HAH! É tempero de capitão, irmãozinho! Confia no processo — opa, humano! Bem na hora do teste oficial!',
          speaker: 'Zack',
          portrait: 'zack_proud',
          voice: 'zack',
        },
        {
          text: '* (...Ele passou a manhã inteira tentando acertar o sabor que você e a Toriel gostariam. E olha, quase conseguiu não queimar a panela.)',
          speaker: 'Blue',
          portrait: 'blue_smirk',
          voice: 'blue',
          choices: [
            {
              label: 'Ajudar a salvar o molho!',
              reply: [
                {
                  text: '* Você abaixa o fogo, mexe com calma e acrescenta uma pitada de açúcar. O aroma muda na hora!',
                  voice: 'narrator',
                },
                {
                  text: '* ...Espera. Ficou... comestível? NÃO, FICOU INCRÍVEL! Você acabou de se tornar subchefe da guarda!',
                  speaker: 'Zack',
                  portrait: 'zack_happy',
                  voice: 'zack',
                },
                {
                  text: '* ...Valeu, humano. É bom ver ele sorrindo sem ter que fingir força.',
                  speaker: 'Blue',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
                {
                  text: '* EI! EU OUVI ISSO! ...Mas é verdade. Se a gente for ver o sol algum dia, eu quero que você esteja na mesa.',
                  speaker: 'Zack',
                  portrait: 'zack_determined',
                  voice: 'zack',
                  onCompleteAction: 'tpv53_complete_blue_zack_cook',
                },
              ],
            },
            {
              label: 'Perguntar sobre o vínculo deles',
              reply: [
                {
                  text: '* Zack abaixa a colher de pau e coça a nuca, meio sem jeito pela primeira vez.',
                  voice: 'narrator',
                },
                {
                  text: '* Todo mundo acha que eu sou só o barulho da casa. Mas... eu morro de medo do Blue ficar carregando o peso de todo mundo sozinho.',
                  speaker: 'Zack',
                  portrait: 'zack_shocked',
                  voice: 'zack',
                },
                {
                  text: '* Ei. Idiota. Você sempre aparece na hora certa. Eu não ia saber fingir coragem sem você tropeçando na porta.',
                  speaker: 'Blue',
                  portrait: 'blue_anxious',
                  voice: 'blue',
                },
                {
                  text: '* Os dois trocam um toque silencioso de punho. Nenhuma piada é necessária dessa vez.',
                  voice: 'narrator',
                },
                {
                  text: '* Aliás... ouvi um miado bem suspeito perto da Clareira Oculta de Snowdin. Parece que uma certa dama de auréola tá por lá.',
                  speaker: 'Blue',
                  portrait: 'blue_smirk',
                  voice: 'blue',
                  onCompleteAction: 'tpv53_complete_blue_zack_talk',
                },
              ],
            },
          ],
        },
      ];
    }

    // ------------------------------------------------------------------
    // 2. MY LADY & A GATA PRETA — Snowdin (Clareira Oculta)
    // ------------------------------------------------------------------
    case 'tpv53_event_mylady_cat': {
      if (flags.tpV53_myLadyCatDone) {
        return [
          {
            text: '* My Lady acena sorrindo sob a neve suave, com a auréola dourada aquecendo o ar em volta. A Gata Preta ronrona satisfeita em seu colo.',
            voice: 'narrator',
          },
          {
            text: '* Miau! Vai lá cuidar do resto do pessoal. O cachecol tá devolvido... por enquanto.',
            speaker: 'Gata Preta',
            portrait: 'chara_amused',
            voice: 'chara',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      return [
        {
          text: '* Sob os pinheiros silenciosos da Clareira Oculta de Snowdin, uma luz dourada aquece o ar frio — é a auréola de My Lady!',
          voice: 'narrator',
        },
        {
          text: '* E enrolada num cachecol vermelho bem no colo dela está... uma gata preta muito confortável demais para fingir que não sabe o que está acontecendo.',
          voice: 'narrator',
        },
        {
          text: '* Olha só quem apareceu! Eu disse que essa clareira tinha um cheiro bom de neve tranquila... só não contava que a senhorita aqui ia sequestrar meu cachecol!',
          speaker: 'My Lady',
          portrait: 'mylady_happy',
          voice: 'mylady',
        },
        {
          text: '* Miau. "Sequestro" é uma palavra muito forte. Eu só estou testando a temperatura do cachecol pra esposa do criador não pegar friagem.',
          speaker: 'Gata Preta',
          portrait: 'chara_amused',
          voice: 'chara',
        },
        {
          text: '* Haha! Ela sempre tem uma desculpa boa! Minha esposa ri tanto quando vê as duas implicando assim... parece até que ela conhece cada pedacinho deste lugar.',
          speaker: 'My Lady',
          portrait: 'mylady_warm',
          voice: 'mylady',
        },
        {
          text: '* A Gata Preta pisca devagar para você, deslizando uma patinha sobre um bilhete dobrado na neve.',
          voice: 'narrator',
          choices: [
            {
              label: 'Fazer carinho na Gata Preta',
              reply: [
                {
                  text: '* Você coça devagar atrás da orelha dela. Um ronronar baixinho reverbera entre os pinheiros nevados.',
                  voice: 'narrator',
                },
                {
                  text: '* Brr... opa, desliguei o filtro de mistério de novo. Tá bom, você ganhou pontos comigo.',
                  speaker: 'Gata Preta',
                  portrait: 'chara_amused',
                  voice: 'chara',
                },
                {
                  text: '* Oh, que coisa fofa! Viu só? Às vezes a gente corre tanto pra salvar o mundo que esquece de descansar cinco minutinhos com quem ama.',
                  speaker: 'My Lady',
                  portrait: 'mylady_warm',
                  voice: 'mylady',
                  onCompleteAction: 'tpv53_complete_mylady_cat_pet',
                },
              ],
            },
            {
              label: 'Dividir um chocolate quente',
              reply: [
                {
                  text: '* Você entrega duas canecas mornas. My Lady ri baixinho enquanto a Gata Preta cheira desconfiada o marshmallow.',
                  voice: 'narrator',
                },
                {
                  text: '* Obrigada de coração! E... ei, não deixa o medo te travar no que vier depois. Até nos lugares mais escuros, sempre fica um pouquinho de luz pra quem se importa.',
                  speaker: 'My Lady',
                  portrait: 'mylady_happy',
                  voice: 'mylady',
                },
                {
                  text: '* Concordo. E falando em lugares onde a gente se importa... a Undyne tá fazendo um estardalhaço gigante na casa dela em Waterfall. Vai lá antes que ela derrube a parede!',
                  speaker: 'Gata Preta',
                  portrait: 'chara_neutral',
                  voice: 'chara',
                  onCompleteAction: 'tpv53_complete_mylady_cat_cocoa',
                },
              ],
            },
            {
              label: 'Elogiar a dupla (My Lady!)',
              reply: [
                {
                  text: '* Um brilho suave e quentinho envolve a auréola de My Lady e a cauda da Gata Preta forma um coração discreto no ar.',
                  voice: 'narrator',
                },
                {
                  text: '* Ó, esse carinho aqui continua sendo reservado só pra My Lady, esposa do criador! Mas confesso que a companhia de vocês ficou até agradável hoje.',
                  speaker: 'Gata Preta',
                  portrait: 'chara_amused',
                  voice: 'chara',
                },
                {
                  text: '* Aww, para com isso que eu vou ficar vermelha! Muito obrigada, viu? Cuida bem dos seus amigos... a Undyne parece estar te esperando em Waterfall!',
                  speaker: 'My Lady',
                  portrait: 'mylady_smug',
                  voice: 'mylady',
                  onCompleteAction: 'tpv53_complete_mylady_cat_tribute',
                },
              ],
            },
          ],
        },
      ];
    }

    // ------------------------------------------------------------------
    // 3. UNDYNE & BLUE — Waterfall (Casa de Undyne)
    // ------------------------------------------------------------------
    case 'tpv53_event_undyne': {
      if (flags.tpV53_undyneDone) {
        return [
          {
            text: '* Sobre a mesa há duas xícaras mornas e um prato de biscoitos meio tortos com uma fita azul amarrada de qualquer jeito.',
            voice: 'narrator',
          },
          {
            text: '* ...não conta pro zack que eu comi dois. o terceiro ainda tá suspeito.',
            speaker: 'Blue Natsuki',
            portrait: 'blue_smirk',
            voice: 'blue',
          },
          {
            text: '* EI! ISSO FOI UM ELOGIO E EU VOU PRINTAR NA MINHA MEMÓRIA! ...Agora vai lá ver o resto do pessoal, punk!',
            speaker: 'Undyne',
            portrait: 'undyne_blush',
            voice: 'undyne',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      return [
        {
          text: '* Assim que você pisa na sala, Undyne bate uma lança de madeira no chão — mas há farinha no avental dela, duas xícaras prontas e uma fita azul toda enrolada na mesa!',
          voice: 'narrator',
        },
        {
          text: '* NGAHHH!! VOCÊ NÃO VIU NADA! ISTO É... TREINAMENTO TÁTICO DE HOSPEDAGEM!',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
        },
        {
          text: '* (...Ela está tentando preparar um lanche decente para o Blue há duas horas. E já quebrou três fitas azuis tentando dar um nó.)',
          speaker: 'Chara',
          portrait: 'chara_amused',
          voice: 'chara',
        },
        {
          text: '* Tá legal, confesso! Eu só queria fazer uma coisa legal pro Blue sem parecer boba! O cara finge que nunca precisa descansar, mas eu reparo quando ele tá exausto...',
          speaker: 'Undyne',
          portrait: 'undyne_empathetic',
          voice: 'undyne',
        },
        {
          text: '* (...Na porta da cozinha, Blue surge devagar com as mãos nos bolsos, levantando uma sobrancelha.)',
          voice: 'narrator',
        },
        {
          text: '* capitã... você declarou guerra contra a chaleira de novo, ou isso aí é um presente pra mim?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_smirk',
          voice: 'blue',
        },
        {
          text: '* E-EU— NÃO TIRA CONCLUSÃO PRECIPITADA!! Foi... foi só porque sobrou chá! Humanos não entendem nada disso, né?!',
          speaker: 'Undyne',
          portrait: 'undyne_blush',
          voice: 'undyne',
          choices: [
            {
              label: '"Ela preparou tudo isso pra você, Blue!"',
              reply: [
                {
                  text: '* Undyne tampa o rosto por meio segundo, completamente vermelha — depois abaixa a guarda e solta um suspiro sincero.',
                  voice: 'narrator',
                },
                {
                  text: '* ...Olha aqui, idiota: você já segurou a barra por mim e pelo Zack mil vezes. Eu só queria que alguém cuidasse de você de verdade pelo menos uma tarde.',
                  speaker: 'Undyne',
                  portrait: 'undyne_empathetic',
                  voice: 'undyne',
                },
                {
                  text: '* (...Blue pisca, genuinamente pego de surpresa. O sorrisinho cínico suaviza até virar algo bem raro.)',
                  voice: 'narrator',
                },
                {
                  text: '* ...ok. confesso que eu não tava esperando por isso, capitã. ...valeu. mesmo.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_flustered',
                  voice: 'blue',
                },
                {
                  text: '* (Da janela, Zack espia em silêncio e faz um joinha exagerado antes de fingir que estava vendo um caracol.)',
                  voice: 'narrator',
                },
                {
                  text: '* EI! TIRA ESSA CARA DE BOBO, PUNK! E ó: o Monster Kid tava morrendo de vontade de te ver lá na Ponte Silenciosa. Vai lá!',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                  onCompleteAction: 'tpv53_complete_undyne_heart',
                },
              ],
            },
            {
              label: '"É um desafio oficial de resistência ao chá!"',
              reply: [
                {
                  text: '* Você segura o riso e declara solenemente o Primeiro Teste de Resistência de Biscoitos de Waterfall.',
                  voice: 'narrator',
                },
                {
                  text: '* ah, é um teste? então eu não posso recuar... *nhac* ...hm. tá melhor que o espaguete da semana passada. ponto pra você, capitã.',
                  speaker: 'Blue Natsuki',
                  portrait: 'blue_calm',
                  voice: 'blue',
                },
                {
                  text: '* HAHAHA! OUVIU ISSO?! NINGUÉM RESISTE À MINHA CULINÁRIA!',
                  speaker: 'Undyne',
                  portrait: 'undyne_fierce',
                  voice: 'undyne',
                },
                {
                  text: '* (...Enquanto Blue se senta com a xícara morna e um sorriso discreto, Undyne abaixa o tom só para você ouvir.)',
                  voice: 'narrator',
                },
                {
                  text: '* ...Obrigada por quebrar o gelo, punk. Sério... ele nunca sorri desse jeito quando acha que tá todo mundo olhando. Dá um oi pro Monster Kid lá na Ponte Silenciosa por mim!',
                  speaker: 'Undyne',
                  portrait: 'undyne_blush',
                  voice: 'undyne',
                  onCompleteAction: 'tpv53_complete_undyne_brave',
                },
              ],
            },
          ],
        },
      ];
    }

    // ------------------------------------------------------------------
    // 4. MONSTER KID — Waterfall (Ponte Silenciosa)
    // ------------------------------------------------------------------
    case 'tpv53_event_monster_kid': {
      if (flags.tpV53_monsterKidDone) {
        return [
          {
            text: '* Uma Flor Ecoante próxima sussurra sem parar a mensagem que você e Monster Kid gravaram juntos para a superfície.',
            voice: 'narrator',
          },
          {
            text: '* Cara, eu vou mostrar isso pra minha avó assim que o céu aparecer de verdade!',
            speaker: 'Monster Kid',
            portrait: 'kid_excited',
            voice: 'kid',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      return [
        {
          text: '* Monster Kid dá um pulo gigantesco quando te vê — e imediatamente tropeça no próprio cachecol, mas se levanta rindo!',
          voice: 'narrator',
        },
        {
          text: '* CARA!! Você voltou mesmo!! Eu achei que ia ficar aqui só falando com a cachoeira igual bobo!',
          speaker: 'Monster Kid',
          portrait: 'kid_excited',
          voice: 'kid',
        },
        {
          text: '* Eu queria gravar uma coisa numa Flor Ecoante bem aqui onde você me ajudou. Tipo... pra ninguém esquecer que a gente chegou aqui junto, saca?',
          speaker: 'Monster Kid',
          portrait: 'kid_worried',
          voice: 'kid',
          choices: [
            {
              label: '"Ninguém vai ficar para trás!"',
              reply: [
                {
                  text: '* Vocês sussurram a promessa para a Flor Ecoante. As pétalas brilham num azul clarinho que se reflete na água.',
                  voice: 'narrator',
                },
                {
                  text: '* UAU... isso ficou MUITO épico! Até a Undyne ia chorar de orgulho (mas não diz pra ela que eu falei isso!!).',
                  speaker: 'Monster Kid',
                  portrait: 'kid_excited',
                  voice: 'kid',
                },
                {
                  text: '* Ei... eu ouvi o Mettaton anunciando um "último ensaio secreto" lá no saguão do MTT Resort! Corre lá ver!',
                  speaker: 'Monster Kid',
                  portrait: 'kid_excited',
                  voice: 'kid',
                  onCompleteAction: 'tpv53_complete_mk_promise',
                },
              ],
            },
            {
              label: '"Obrigado por acreditar na gente"',
              reply: [
                {
                  text: '* Os olhos de Monster Kid brilham um pouquinho mais forte sob o reflexo das cachoeiras.',
                  voice: 'narrator',
                },
                {
                  text: '* Ei... você que acreditou primeiro, né? Eu não vou ter mais medo de olhar pra cima quando a gente sair daqui.',
                  speaker: 'Monster Kid',
                  portrait: 'kid_worried',
                  voice: 'kid',
                },
                {
                  text: '* Oh! Quase esqueci: o Mettaton tá chamando todo mundo pro saguão do MTT Resort agora mesmo. Vai lá dar um show!',
                  speaker: 'Monster Kid',
                  portrait: 'kid_excited',
                  voice: 'kid',
                  onCompleteAction: 'tpv53_complete_mk_thanks',
                },
              ],
            },
          ],
        },
      ];
    }

    // ------------------------------------------------------------------
    // 5. METTATON — Hotland (MTT Resort Lobby)
    // ------------------------------------------------------------------
    case 'tpv53_event_mettaton': {
      if (flags.tpV53_mettatonDone) {
        return [
          {
            text: '* As luzes do saguão brilham suavemente ao redor da fonte. Mettaton acena em silêncio com uma elegância rara, sem nenhuma câmera ligada.',
            voice: 'narrator',
          },
          {
            text: '* Cuide bem da nossa querida doutora, querido. Ela precisa de um amigo de verdade lá embaixo.',
            speaker: 'Mettaton',
            portrait: 'mettaton_ex',
            voice: 'mettaton',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      return [
        {
          text: '* Os holofotes do MTT Resort se acendem de repente — mas desta vez não há nenhuma câmera gravando ao redor da fonte.',
          voice: 'narrator',
        },
        {
          text: '* Oh, que ótimo que veio, querido! Bem-vindo ao meu único episódio *inteiramente* fora do ar: "Corações Sem Roteiro"!',
          speaker: 'Mettaton',
          portrait: 'mettaton_ex',
          voice: 'mettaton',
        },
        {
          text: '* Depois que a Barreira tremeu, todos estão olhando para o céu. Mas eu conheço uma pessoa que mal consegue olhar no espelho do próprio laboratório.',
          speaker: 'Mettaton',
          portrait: 'mettaton_ex',
          voice: 'mettaton',
        },
        {
          text: '* Antes de você descer lá... me diga, estrela: qual mensagem merece fechar essa cortina?',
          speaker: 'Mettaton',
          portrait: 'mettaton_ex',
          voice: 'mettaton',
          choices: [
            {
              label: '"Todo mundo merece uma segunda chance"',
              reply: [
                {
                  text: '* Mettaton baixa lentamente o microfone e encosta a mão no peito metálico.',
                  voice: 'narrator',
                },
                {
                  text: '* ...Impecável. Uma fala digna de aplausos de pé. E vou confessar uma coisa fora do roteiro: eu também tive medo de nunca ser o suficiente para quem me criou.',
                  speaker: 'Mettaton',
                  portrait: 'mettaton_ex',
                  voice: 'mettaton',
                },
                {
                  text: '* Vá até o Anexo DT no sul do laboratório da Alphys. Mostre a ela que nenhuma verdade é tão assustadora quanto enfrentá-la sozinha.',
                  speaker: 'Mettaton',
                  portrait: 'mettaton_ex',
                  voice: 'mettaton',
                  onCompleteAction: 'tpv53_complete_mettaton_chance',
                },
              ],
            },
            {
              label: '"Dedicado a quem esteve nos bastidores"',
              reply: [
                {
                  text: '* Um brilho rosado percorre o saguão inteiro. Até os hóspedes aplaudem em silêncio ao redor da fonte.',
                  voice: 'narrator',
                },
                {
                  text: '* Oh, querido... cuidado que até um robô chique se emociona com uma dessas! Isso com certeza faria a Alphys chorar embaixo da mesa.',
                  speaker: 'Mettaton',
                  portrait: 'mettaton_ex',
                  voice: 'mettaton',
                },
                {
                  text: '* Ela me mandou mensagem dizendo que está no Anexo DT, ao sul do laboratório. Hora de encerrar esse suspense!',
                  speaker: 'Mettaton',
                  portrait: 'mettaton_ex',
                  voice: 'mettaton',
                  onCompleteAction: 'tpv53_complete_mettaton_backstage',
                },
              ],
            },
          ],
        },
      ];
    }

    // ------------------------------------------------------------------
    // 6. ALPHYS — PREPARAÇÃO — Hotland (Anexo DT do Laboratório)
    // ------------------------------------------------------------------
    case 'tpv53_event_alphys_prep': {
      if (flags.tpV53_alphysPrepDone) {
        return [
          {
            text: '* Os monitores do Anexo zumbem em baixa frequência. Alphys já subiu para o andar principal do Laboratório — você sente que ela finalmente vai contar tudo.',
            voice: 'narrator',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      if (!hasAllOuterBondEvents(flags)) {
        return [
          {
            text: '* Alphys fecha rapidamente três abas cheias de gráficos quando percebe sua presença.',
            voice: 'narrator',
          },
          {
            text: '* E-espera! Ainda não... eu ainda preciso tomar coragem. Vai conversar um pouquinho com o resto do pessoal antes, tá?',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      return [
        {
          text: '* No silêncio úmido do Anexo DT, Alphys segura um cartão-chave gasto com as duas mãos trêmulas.',
          voice: 'narrator',
        },
        {
          text: '* V-você veio... e eu sei que você passou o dia inteiro com todo mundo. Blue, Zack, Undyne, Monster Kid, Mettaton... até a My Lady e aquela gata preta misteriosa.',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
        },
        {
          text: '* Todo mundo tá acreditando em mim. E é isso que dói mais... porque eu escondi uma coisa horrível de todas as pessoas que eu amo.',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
        {
          text: '* Os arquivos aqui embaixo estão todos conectados ao andar de cima. Sobe comigo pro laboratório principal... eu não consigo mais mentir.',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
          onCompleteAction: 'tpv53_complete_alphys_prep',
        },
      ];
    }

    // ------------------------------------------------------------------
    // 7. ALPHYS — CONFISSÃO & PASSAGEM SECRETA — Hotland (Laboratório Normal)
    // ------------------------------------------------------------------
    case 'tpv53_event_alphys_secret': {
      if (flags.tpV53_alphysSecretDone && flags.tpV53_secretPassageOpen) {
        return [
          {
            text: '* A parede atrás dos monitores permanece recolhida, revelando o corredor escuro do elevador de serviço. Um vento metálico frio sopra lá de dentro.',
            voice: 'narrator',
          },
          {
            text: '* (...Se você entrar aí, não vai dar mais pra fingir que é um dia comum em Hotland. Respira fundo.)',
            speaker: 'Chara',
            portrait: 'chara_neutral',
            voice: 'chara',
          },
        ];
      }
      if (!flags.tpV53_alphysPrepDone) {
        return [
          {
            text: '* Alphys parece tensa, olhando de soslaio para a parede metálica com a placa "Banheiro".',
            voice: 'narrator',
          },
          {
            text: '* ...A-ainda não tá na hora. Por favor, fala com o pessoal antes... eu não quero encarar o que tá lá embaixo ainda.',
            speaker: 'Alphys',
            portrait: 'alphys_nervous',
            voice: 'alphys',
          },
          ...getHintDialogueLines(flags, stats),
        ];
      }
      return [
        {
          text: '* As luzes do Laboratório piscam uma vez quando Alphys apoia a palma da mão sobre a junção escondida entre a placa "Banheiro" e os monitores principais.',
          voice: 'narrator',
        },
        {
          text: '* Essa porta nunca foi um banheiro, Frisk. É um elevador de contenção... pros experimentos de Determinação que eu nunca tive coragem de contar pra ninguém.',
          speaker: 'Alphys',
          portrait: 'alphys_shy',
          voice: 'alphys',
        },
        {
          text: '* ...Se eu não voltar a tempo, por favor: entra lá embaixo, encontra as chaves, reativa a energia... e não julga quem você vir lá dentro como monstros.',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
        {
          text: '* Um som grave de travas hidráulicas ecoa pela sala! A parede de aço desliza para o lado, revelando a escuridão gelada do **Laboratório Verdadeiro**.',
          voice: 'narrator',
          onCompleteAction: 'tpv53_open_secret_passage',
        },
      ];
    }

    default:
      return null;
  }
}

/**
 * Handles custom V5.3 actions fired from dialogue choices/onCompleteAction.
 * Returns `{ handled, message?, playSfx?, save?, rebuildRooms? }`.
 */
export interface ActionOutcome {
  handled: boolean;
  playSfx?: 'save' | 'spare' | 'confirm' | 'hurt' | 'door';
  save?: boolean;
  rebuildRooms?: boolean;
  followupDialogue?: DialogueLine[];
}

export function executeEventAction(
  action: string,
  flags: FlagsRecord,
): ActionOutcome {
  switch (action) {
    case 'tpv53_complete_blue_zack_cook':
      flags.tpV53_blueZackDone = true;
      flags.tpV53_blueZackChoice = 'cook';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_blue_zack_talk':
      flags.tpV53_blueZackDone = true;
      flags.tpV53_blueZackChoice = 'talk';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_mylady_cat_pet':
      flags.tpV53_myLadyCatDone = true;
      flags.tpV53_myLadyCatChoice = 'pet';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_mylady_cat_cocoa':
      flags.tpV53_myLadyCatDone = true;
      flags.tpV53_myLadyCatChoice = 'cocoa';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_mylady_cat_tribute':
      flags.tpV53_myLadyCatDone = true;
      flags.tpV53_myLadyCatChoice = 'my_lady';
      return { handled: true, playSfx: 'save', save: true, rebuildRooms: true };
    case 'tpv53_complete_undyne_heart':
      flags.tpV53_undyneDone = true;
      flags.tpV53_undyneChoice = 'heart';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_undyne_brave':
      flags.tpV53_undyneDone = true;
      flags.tpV53_undyneChoice = 'brave';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_mk_promise':
      flags.tpV53_monsterKidDone = true;
      flags.tpV53_mkChoice = 'promise';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_mk_thanks':
      flags.tpV53_monsterKidDone = true;
      flags.tpV53_mkChoice = 'thanks';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_mettaton_chance':
      flags.tpV53_mettatonDone = true;
      flags.tpV53_mettatonChoice = 'chance';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_mettaton_backstage':
      flags.tpV53_mettatonDone = true;
      flags.tpV53_mettatonChoice = 'backstage';
      return { handled: true, playSfx: 'spare', save: true, rebuildRooms: true };
    case 'tpv53_complete_alphys_prep':
      if (!hasAllOuterBondEvents(flags)) return { handled: true };
      flags.tpV53_alphysPrepDone = true;
      return { handled: true, playSfx: 'save', save: true, rebuildRooms: true };
    case 'tpv53_open_secret_passage':
      if (!hasAllOuterBondEvents(flags) || !flags.tpV53_alphysPrepDone) return { handled: true };
      flags.tpV53_alphysSecretDone = true;
      flags.tpV53_secretPassageOpen = true;
      flags.trueLabUnlocked = true;
      return {
        handled: true,
        playSfx: 'door',
        save: true,
        rebuildRooms: true,
        followupDialogue: [
          {
            text: '* A passagem secreta atrás dos monitores está aberta. Uma escada estreita mergulha na escuridão fria...',
            voice: 'narrator',
          },
          {
            text: '* (...Você ainda pode voltar a qualquer momento antes de descer. Mas acho que nós já estamos prontos.)',
            speaker: 'Chara',
            portrait: 'chara_neutral',
            voice: 'chara',
          },
        ],
      };
    default:
      return { handled: false };
  }
}
