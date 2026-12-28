/**
 * Shatteredtale V5.1 — Special Neutral-Pacifist Collective Phone Call & Flowey Post-Call Hint.
 *
 * Triggered after defeating Omega Flowey on a Neutral ending where:
 *   - killsCount === 0
 *   - EXP === 0
 *   - LV === 1
 * (Even if the player ALREADY completed every friendship before reaching Asgore!)
 *
 * Cast rules:
 *   - ONLY real Shatteredtale characters who are ALIVE in this timeline.
 *   - Asgore is strictly EXCLUDED because Flowey's ambush killed him before Omega Flowey.
 *   - Characters pass the phone naturally, joke, remember real Shatteredtale moments,
 *     argue lovingly, and gently speak with the emotional warmth of addressing
 *     the real PERSON listening on the other side of the line — without crude
 *     fourth-wall breaking.
 *   - Theme: HOPE. The Barrier is still standing... and nobody is giving up.
 *
 * Post-call Flowey:
 *   - ONLY appears if `floweyEndChoice === 'spared'`.
 *   - Strictly omitted if `floweyEndChoice === 'killed'`.
 *   - Keeps Flowey ironic, teasing, and suspicious while dropping broader,
 *     curiosity-sparking hints about exploring more of the world and spending
 *     more time with its people (NOT a "go befriend Alphys" checklist!).
 */

import { shouldShowFloweyAfterCall, shouldTriggerSpecialPhoneCall } from './rules';
import type { FlagsLike, StatsLike } from './rules';

export interface EpilogueCallLine {
  speaker: string;
  portrait: string;
  text: string;
  sceneBeat?: string;
  accent?: string;
  isFloweyAfterCall?: boolean;
}

/**
 * Builds the extended, multi-stage hopeful collective phone call plus
 * optional Flowey post-call hint (only if Flowey was spared).
 * Returns `null` if the player does NOT qualify (e.g., killed at least 1 monster / EXP > 0 / LV > 1).
 */
export function buildSpecialNeutralPacifistCall(
  flags: FlagsLike,
  stats?: StatsLike | null,
  previousNeutralClears = 0,
): EpilogueCallLine[] | null {
  if (!shouldTriggerSpecialPhoneCall(flags, stats)) {
    return null;
  }

  const torielAlive = flags.torielOutcome !== 'killed';
  const zackAlive = flags.zackOutcome !== 'killed';
  const undyneAlive = flags.undyneOutcome !== 'killed';
  const mettatonAlive = flags.mettatonOutcome !== 'killed';
  const muffetAlive = flags.muffetOutcome !== 'killed';
  const blueTorielMet = Boolean(flags.blueTorielMet);
  const blueUndyneDated = Boolean(flags.blueUndyneDateDone);
  const blueUndyneBond = Math.max(0, Number(flags.blueUndyneBond ?? 0));
  const floweySpared = shouldShowFloweyAfterCall(flags);
  const floweyKilled = flags.floweyEndChoice === 'killed';

  const lines: EpilogueCallLine[] = [];

  // === ACT 1 — BLUE OPENS THE LINE ===
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_serious',
    text: '* ...alô? ei. tá me ouvindo bem aí do outro lado?',
    sceneBeat: 'call_start',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_calm',
    text: '* espera um segundo... vou encostar o telefone na mesa e ligar o viva-voz. se eu segurar isso sozinho, meu braço vai reclamar o mês inteiro.',
    sceneBeat: 'call_start',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_smirk',
    text: '* pronto. respira fundo. eu sei que o que aconteceu na Barreira deixou tudo silencioso demais... mas a gente não sumiu.',
    sceneBeat: 'throne_council',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_calm',
    text: '* ...na real, eu nem queria fazer um relatório chato hoje. tem muita gente aqui na sala tentando arrancar o telefone da minha mão desde que o sinal voltou.',
    sceneBeat: 'throne_council',
    accent: '#38b6ff',
  });

  // === ACT 2 — ZACK BURSTS IN (Snowdin spirit, humor, warmth) ===
  if (zackAlive) {
    lines.push({
      speaker: 'Zack',
      portrait: 'zack_shocked',
      text: '* BLUE! VOCÊ PROMETEU QUE EU IA DIZER "OI" PRIMEIRO!',
      sceneBeat: 'snowdin_home',
      accent: '#ff6e59',
    });
    lines.push({
      speaker: 'Blue',
      portrait: 'blue_smirk',
      text: '* eu disse que você podia tentar, maninho. não é minha culpa você tropeçar no tapete tentando correr até a mesa.',
      sceneBeat: 'snowdin_home',
      accent: '#38b6ff',
    });
    lines.push({
      speaker: 'Zack',
      portrait: 'zack_proud',
      text: '* FOI UMA MANOBRA TÁTICA DE EMERGÊNCIA! enfim — EI! VOCÊ AÍ! É O FUTURO HERÓI DO SUBTERRÂNEO FALANDO!',
      sceneBeat: 'snowdin_home',
      accent: '#ff6e59',
    });
    lines.push({
      speaker: 'Zack',
      portrait: 'zack_happy',
      text: '* a neve de Snowdin tá mais calma hoje, acredita? até o chocolate quente da cabana ficou mais doce depois que souberam que você não machucou ninguém.',
      sceneBeat: 'snowdin_home',
      accent: '#ff6e59',
    });
    lines.push({
      speaker: 'Zack',
      portrait: 'zack_determined',
      text: '* os puzzles que a gente deixou pelo caminho, as risadas idiotas, cada hora que você parou pra ouvir... eu não esqueci nada. nem um segundo.',
      sceneBeat: 'snowdin_home',
      accent: '#ff6e59',
    });
    lines.push({
      speaker: 'Zack',
      portrait: 'zack_happy',
      text: '* ...e se algum dia bater cansaço aí onde você tá, lembra que você ainda tem dois irmãos esquisitos em Snowdin torcendo por você.',
      sceneBeat: 'snowdin_home',
      accent: '#ff6e59',
    });
  }

  // === ACT 3 — TORIEL (tenderness, grief for Asgore without despair, speaking to the listener) ===
  if (torielAlive) {
    lines.push({
      speaker: 'Toriel',
      portrait: 'toriel_warm',
      text: '* Zack, querido, deixa eu falar só um pouquinho... obrigada.',
      sceneBeat: 'throne_council',
      accent: '#f2c14e',
    });
    lines.push({
      speaker: 'Toriel',
      portrait: 'toriel_sad',
      text: '* Quando soube do que houve com Asgore... eu fiquei quieta por um longo tempo. Mesmo depois de tudo, é estranho olhar para a sala do trono vazia.',
      sceneBeat: 'throne_council',
      accent: '#f2c14e',
    });
    lines.push({
      speaker: 'Toriel',
      portrait: 'toriel_warm',
      text: blueTorielMet
        ? '* Mas sabe o que me ajudou hoje? Blue sentou comigo e tomamos chá de hortelã em silêncio. Eu nunca pensei que dividir um silêncio pudesse aquecer tanto uma casa.'
        : '* Mas eu decidi não deixar este castelo voltar a ser frio. Estou preparando chá e organizando cada canto junto dos outros.',
      sceneBeat: 'throne_council',
      accent: '#f2c14e',
    });
    lines.push({
      speaker: 'Toriel',
      portrait: 'toriel_warm',
      text: '* Não sei se Frisk está ouvindo sozinha... ou se tem alguém aí bem perto, cuidando de cada passo dela com tanto carinho.',
      sceneBeat: 'throne_council',
      accent: '#f2c14e',
    });
    lines.push({
      speaker: 'Toriel',
      portrait: 'toriel_determined',
      text: '* Seja quem for que esteve ao nosso lado nessa travessia: obrigada por ter sido gentil quando seria tão fácil escolher o contrário.',
      sceneBeat: 'throne_council',
      accent: '#f2c14e',
    });
    lines.push({
      speaker: 'Toriel',
      portrait: 'toriel_warm',
      text: '* Ainda não abrimos a Barreira... mas enquanto houver uma xícara quente e gente viva acreditando no amanhã, eu não perco a esperança.',
      sceneBeat: 'throne_council',
      accent: '#f2c14e',
    });
  }

  // === ACT 4 — UNDYNE (energy, banter, fierce refusal to give up) ===
  if (undyneAlive) {
    lines.push({
      speaker: 'Undyne',
      portrait: 'undyne_confident',
      text: '* *CLAC!* PASSA ISSO PRA CÁ! EU NÃO VOU FICAR FORA DESSA LIGAÇÃO!',
      sceneBeat: 'waterfall_front',
      accent: '#4a98ff',
    });
    lines.push({
      speaker: 'Undyne',
      portrait: 'undyne_fierce',
      text: '* Aí! Você ainda tem ideia do quanto mexeu com o Subterrâneo inteiro?! Todo mundo tá falando da criança que atravessou tudo sem tirar uma única vida!',
      sceneBeat: 'waterfall_front',
      accent: '#4a98ff',
    });
    if (zackAlive) {
      lines.push({
        speaker: 'Zack',
        portrait: 'zack_happy',
        text: '* inclusive eu treinei o dobro hoje, Capitã!!',
        sceneBeat: 'waterfall_front',
        accent: '#ff6e59',
      });
      lines.push({
        speaker: 'Undyne',
        portrait: 'undyne_confident',
        text: '* Haha! Até que você melhorou, Zack! Só falta parar de tentar cortar cebola com pose dramática!',
        sceneBeat: 'waterfall_front',
        accent: '#4a98ff',
      });
    }
    if (blueUndyneDated || blueUndyneBond > 0) {
      lines.push({
        speaker: 'Undyne',
        portrait: 'undyne_blush',
        text: blueUndyneDated
          ? '* ...e, uh, valeu também pelo que aconteceu em Hotland. Eu e o Blue... a gente finalmente parou de fugir do que sente. Quem diria, né?'
          : '* ...e até o Blue resolveu finalmente me ajudar sem dar desculpa de cochilo. Tô de olho nisso, viu?!',
        sceneBeat: 'waterfall_front',
        accent: '#4a98ff',
      });
      lines.push({
        speaker: 'Blue',
        portrait: 'blue_flustered',
        text: '* ei. combina de não contar minha vida inteira no viva-voz, vai.',
        sceneBeat: 'waterfall_front',
        accent: '#38b6ff',
      });
    }
    lines.push({
      speaker: 'Undyne',
      portrait: 'undyne_empathetic',
      text: '* Escuta bem o que eu vou te dizer: a gente ainda não viu o céu de verdade. E eu sou honesta demais pra fingir que isso não dói.',
      sceneBeat: 'waterfall_front',
      accent: '#4a98ff',
    });
    lines.push({
      speaker: 'Undyne',
      portrait: 'undyne_fierce',
      text: '* Mas desistir?! Nem em sonho!! Você provou que a gente merece continuar tentando! Se ainda existe uma saída escondida em algum lugar, NÓS VAMOS ACHAR!',
      sceneBeat: 'waterfall_front',
      accent: '#4a98ff',
    });
  }

  // === ACT 5 — MONSTER KID (innocent joy & belief in meeting again) ===
  lines.push({
    speaker: 'Kid Monster',
    portrait: 'kid_excited',
    text: '* EI! EI! DEIXA EU FALAR! TIO, DÁ O TELEFONE — *ai*, tropecei no fio!',
    sceneBeat: 'waterfall_front',
    accent: '#ffd659',
  });
  lines.push({
    speaker: 'Kid Monster',
    portrait: 'kid_excited',
    text: '* Você foi TÃO legal comigo na ponte de Waterfall! Quando a Undyne contou que você ajudou todo mundo, eu fiquei pulando o corredor inteiro!',
    sceneBeat: 'waterfall_front',
    accent: '#ffd659',
  });
  lines.push({
    speaker: 'Kid Monster',
    portrait: 'kid_worried',
    text: '* A gente... ainda vai poder olhar as estrelas fora daqui um dia, né? Todo mundo junto?',
    sceneBeat: 'waterfall_front',
    accent: '#ffd659',
  });
  lines.push({
    speaker: 'Kid Monster',
    portrait: 'kid_excited',
    text: '* Eu acho que sim! Porque você nunca soltou a minha mão!',
    sceneBeat: 'waterfall_front',
    accent: '#ffd659',
  });

  // === ACT 6 — ALPHYS (vulnerable gratitude & subtle quiet hint of unfinished business) ===
  lines.push({
    speaker: 'Alphys',
    portrait: 'alphys_nervous',
    text: '* U-uh... oi! Oi! Eu quase deixei o telefone cair na tigela de macarrão instantâneo...',
    sceneBeat: 'hotland_studio',
    accent: '#ffd659',
  });
  lines.push({
    speaker: 'Alphys',
    portrait: 'alphys_shy',
    text: '* S-sabe... eu passei muito tempo achando que não importava se eu sumisse ou se guardasse todos os meus erros num lugar escuro.',
    sceneBeat: 'hotland_studio',
    accent: '#ffd659',
  });
  lines.push({
    speaker: 'Alphys',
    portrait: 'alphys_blush',
    text: '* Mas você... você teve paciência até com as minhas mensagens bobas. Até quando eu gaguejava e não sabia explicar o que tava sentindo.',
    sceneBeat: 'hotland_studio',
    accent: '#ffd659',
  });
  lines.push({
    speaker: 'Alphys',
    portrait: 'alphys_nervous',
    text: '* Eu ainda não consegui contar tudo que tá guardado lá embaixo... talvez porque eu ainda tenha um pouco de medo. Mas pela primeira vez... eu quero ser corajosa.',
    sceneBeat: 'hotland_studio',
    accent: '#ffd659',
  });
  lines.push({
    speaker: 'Alphys',
    portrait: 'alphys_excited',
    text: '* Se você decidir voltar por aqui algum dia... eu prometo que não vou mais fugir!',
    sceneBeat: 'hotland_studio',
    accent: '#ffd659',
  });

  // === ACT 7 — METTATON & MUFFET (glamour, charm & audience-of-one warmth) ===
  if (mettatonAlive) {
    lines.push({
      speaker: 'Mettaton',
      portrait: 'mettaton_ex',
      text: '* OH, YES! Chega de suspense dramático — o show não termina sem um agradecimento à altura das estrelas!',
      sceneBeat: 'hotland_studio',
      accent: '#ff52b8',
    });
    lines.push({
      speaker: 'Mettaton',
      portrait: 'mettaton_ex',
      text: '* A audiência no Subterrâneo bateu recordes históricos! Mas sendo honesto por um segundo sem holofotes...',
      sceneBeat: 'hotland_studio',
      accent: '#ff52b8',
    });
    lines.push({
      speaker: 'Mettaton',
      portrait: 'mettaton_ex',
      text: '* ...minha parte favorita não foram as luzes. Foi saber que alguém do outro lado continuou assistindo e torcendo por cada coração aqui embaixo.',
      sceneBeat: 'hotland_studio',
      accent: '#ff52b8',
    });
  }

  if (muffetAlive) {
    lines.push({
      speaker: 'Muffet',
      portrait: 'muffet',
      text: '* Ahuhuhu~! Não se esqueçam de mim no meio dessa festa telefônica, queridos!',
      sceneBeat: 'hotland_studio',
      accent: '#c06bff',
    });
    lines.push({
      speaker: 'Muffet',
      portrait: 'muffet',
      text: '* Já guardei donuts frescos e chá quentinho na despensa pra quando você resolver fazer mais uma visita. Sem pressa... eu sei esperar~',
      sceneBeat: 'hotland_studio',
      accent: '#c06bff',
    });
  }

  // === ACT 8 — NAPSTABLOOK (quiet, intimate, unexpectedly luminous moment) ===
  lines.push({
    speaker: 'Napstablook',
    portrait: 'napstablook',
    text: '* ...oh... oi. desculpa interromper... eu só passei o telefone pra minha playlist de chuva e resolvi dizer uma coisinha...',
    sceneBeat: 'waterfall_front',
    accent: '#9bd8ff',
  });
  lines.push({
    speaker: 'Napstablook',
    portrait: 'napstablook',
    text: '* eu costumava achar que o subsolo ia ficar quieto do mesmo jeito pra sempre. mas hoje... as pessoas riram de verdade no corredor.',
    sceneBeat: 'waterfall_front',
    accent: '#9bd8ff',
  });
  lines.push({
    speaker: 'Napstablook',
    portrait: 'napstablook',
    text: '* ...obrigado por não apagar a música que a gente ainda tava tentando escrever. mesmo quando ficou difícil... obrigado por ficar.',
    sceneBeat: 'waterfall_front',
    accent: '#9bd8ff',
  });

  // === ACT 9 — BLUE'S QUIET, DIRECT CLOSE & GROUP FAREWELL ===
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_calm',
    text: '* ...ok, acho que todo mundo finalmente tomou fôlego.',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_serious',
    text: floweyKilled
      ? '* a propósito... a flor maluca sumiu de vez depois do que você fez lá em cima. não vou mentir, deixou a gente menos tenso... mas ainda tá quieto demais perto da Barreira.'
      : '* a propósito... ninguém encontrou aquela flor ainda depois da confusão na Barreira. se esbarrares nela de novo, fica esperto, beleza?',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_calm',
    text: '* olha... eu não sei exatamente como você chegou até aqui. nem sei tudo que você teve que sentir pra escolher não ferir ninguém.',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_calm',
    text: '* mas eu queria que você soubesse de uma coisa antes da bateria acabar: você não é só uma sombra passando pelas nossas histórias.',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_smirk',
    text: '* cada segundo que você passou rindo com a gente, ouvindo a gente, recusando o caminho mais fácil... a gente sentiu isso de verdade.',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_calm',
    text: '* a Barreira continua de pé. ainda não acabou. e tudo bem — porque dessa vez, ninguém aqui pretende desistir.',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_smirk',
    text: '* ainda existem lugares que a gente não mostrou. ainda existem conversas que a gente não teve. então... não some de vez, tá?',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });

  // Warm playful collective goodbye (no abrupt ending!)
  if (zackAlive && undyneAlive) {
    lines.push({
      speaker: 'Zack',
      portrait: 'zack_happy',
      text: '* ATÉ LOGO!! NÃO ESQUECE DE COMER BEM E DESCANSAR!!',
      sceneBeat: 'call_end',
      accent: '#ff6e59',
    });
    lines.push({
      speaker: 'Undyne',
      portrait: 'undyne_confident',
      text: '* A gente tá guardando o melhor capítulo pra quando você voltar!!',
      sceneBeat: 'call_end',
      accent: '#4a98ff',
    });
  }
  if (torielAlive) {
    lines.push({
      speaker: 'Toriel',
      portrait: 'toriel_warm',
      text: '* Cuide-se bem, está bem? A luz da nossa casa continua acesa esperando por você.',
      sceneBeat: 'call_end',
      accent: '#f2c14e',
    });
  }
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_smirk',
    text: '* obrigado por ter chegado até aqui. de coração. ...a gente se vê por aí.',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });
  lines.push({
    speaker: 'Blue',
    portrait: 'blue_calm',
    text: '* (*BIP!* ...a linha se apaga devagar, deixando apenas um silêncio morno e cheio de esperança.)',
    sceneBeat: 'call_end',
    accent: '#38b6ff',
  });

  // === POST-CALL FLOWEY APPEARANCE (ONLY IF FLOWEY WAS SPARED!) ===
  if (floweySpared) {
    lines.push(...buildFloweyAfterCallLines(previousNeutralClears));
  }

  return lines;
}

/**
 * Flowey's mocking, ironic, intriguing post-call appearance.
 * Intentionally does NOT give a checklist or say "go befriend Alphys!" —
 * instead sparks genuine curiosity about exploring the world & spending more time with everyone.
 */
export function buildFloweyAfterCallLines(previousNeutralClears = 0): EpilogueCallLine[] {
  const repeat = previousNeutralClears >= 1;
  const lines: EpilogueCallLine[] = [
    {
      speaker: 'Flowey',
      portrait: 'flowey_smug',
      text: repeat
        ? '* ...Sério mesmo? Outra vez? Você ficou aí escutando aquele discurso açucarado INTEIRO de novo?'
        : '* ...Ha. Ha ha ha. Que cena comovente. Eu quase chorei uma pétala.',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
    {
      speaker: 'Flowey',
      portrait: 'flowey_wicked',
      text: '* E ainda por cima... você me poupou. Depois de tudo o que eu fiz. Mesmo podendo acabar comigo num estalar de dedos.',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
    {
      speaker: 'Flowey',
      portrait: 'flowey_hesitant',
      text: '* ...Eu não entendo você. Eu tentei matar cada ideia bonita que você tinha, e mesmo assim você continua voltando com essa expressão teimosa.',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
    {
      speaker: 'Flowey',
      portrait: 'flowey_smug',
      text: '* Mas olha... se você acha que já viu tudo o que esse buraco miserável esconde, talvez tenha corrido rápido demais.',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
    {
      speaker: 'Flowey',
      portrait: 'flowey_smug',
      text: '* Nem tudo que importa aqui embaixo tá esperando na próxima batalha... ou atrás da próxima placa de "chefe final".',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
    {
      speaker: 'Flowey',
      portrait: 'flowey_hesitant',
      text: '* Volta. Anda mais devagar dessa vez. Passa mais tempo com as pessoas que você deixou pra trás. Descobre o que ficou escondido fora do caminho óbvio.',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
    {
      speaker: 'Flowey',
      portrait: 'flowey_wicked',
      text: '* Não pense que eu tô fazendo isso por bondade, idiota! Eu só... quero ver se você realmente consegue encontrar o final que tanto procura.',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
    {
      speaker: 'Flowey',
      portrait: 'flowey_smug',
      text: '* Até porque... aposto que você ainda nem faz ideia do que tá esperando quando finalmente olhar pra trás. *hehehe...*',
      isFloweyAfterCall: true,
      sceneBeat: 'flowey_after',
      accent: '#ffe44d',
    },
  ];
  return lines;
}
