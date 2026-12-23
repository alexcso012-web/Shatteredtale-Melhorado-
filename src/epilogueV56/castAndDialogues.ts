/**
 * Shatteredtale V5.6 — Complete Real Cast Registry & Post-Asriel Dialogues.
 *
 * Extracted directly from V5.5's real enemy database (`br`), speaker list,
 * V5.3/V5.4 events, and secret encounters — ZERO invented characters, ZERO duplicates,
 * and strict Shatteredtale canon preservation:
 *   - Undyne likes Blue Natsuki romantically (NEVER Alphys!)
 *   - Blue speaks in lowercase dry humor
 *   - Zack Natsuki energetic, proud big-bro vibe
 *   - Dev credits included explicitly: Sr.Kaito, Javis, Gemini
 */

import type { EpilogueCastEntry, EpilogueLine, FlagsMap } from './types';

export const DEV_CREDITS = ['Sr.Kaito', 'Javis', 'Gemini'] as const;

export const SHATTEREDTALE_FULL_CAST: EpilogueCastEntry[] = [
  // Protagonistas & Principais
  { id: 'frisk', name: 'Frisk', category: 'protagonista', region: 'New Home' },
  { id: 'toriel', name: 'Toriel', category: 'chefe', region: 'Ruínas' },
  { id: 'asgore', name: 'Asgore', category: 'chefe', region: 'New Home' },
  { id: 'blue', name: 'Blue Natsuki', category: 'chefe', region: 'Snowdin' },
  { id: 'zack', name: 'Zack Natsuki', category: 'chefe', region: 'Snowdin' },
  { id: 'undyne', name: 'Undyne', category: 'chefe', region: 'Waterfall' },
  { id: 'alphys', name: 'Alphys', category: 'protagonista', region: 'Hotland' },
  { id: 'asriel', name: 'Asriel Dreemurr', category: 'chefe', region: 'Ruínas' },
  { id: 'flowey', name: 'Flowey', category: 'chefe', region: 'Ruínas' },
  { id: 'mettaton', name: 'Mettaton EX', category: 'chefe', region: 'Hotland' },
  { id: 'muffet', name: 'Muffet', category: 'chefe', region: 'Hotland' },
  { id: 'chara', name: 'Chara', category: 'secreto', region: 'New Home' },

  // Ruínas (inimigos & NPCs)
  { id: 'dummy', name: 'Boneco', category: 'inimigo', region: 'Ruínas' },
  { id: 'froggit', name: 'Froggit', category: 'inimigo', region: 'Ruínas' },
  { id: 'whimsun', name: 'Whimsun', category: 'inimigo', region: 'Ruínas' },
  { id: 'moldsmal', name: 'Moldsmal', category: 'inimigo', region: 'Ruínas' },
  { id: 'loox', name: 'Loox', category: 'inimigo', region: 'Ruínas' },
  { id: 'vegetoid', name: 'Vegetoid', category: 'inimigo', region: 'Ruínas' },
  { id: 'napstablook', name: 'Napstablook', category: 'inimigo', region: 'Ruínas' },

  // Snowdin (inimigos & NPCs)
  { id: 'snowdrake', name: 'Snowdrake', category: 'inimigo', region: 'Snowdin' },
  { id: 'icecap', name: 'Ice Cap', category: 'inimigo', region: 'Snowdin' },
  { id: 'chilldrake', name: 'Chilldrake', category: 'inimigo', region: 'Snowdin' },
  { id: 'doggo', name: 'Doggo', category: 'inimigo', region: 'Snowdin' },
  { id: 'dogamy_dogaressa', name: 'Dogamy & Dogaressa', category: 'inimigo', region: 'Snowdin' },
  { id: 'lesser_dog', name: 'Lesser Dog', category: 'inimigo', region: 'Snowdin' },
  { id: 'greater_dog', name: 'Greater Dog', category: 'inimigo', region: 'Snowdin' },
  { id: 'grillby', name: 'Grillby', category: 'npc', region: 'Snowdin' },
  { id: 'estalajadeira', name: 'Estalajadeira', category: 'npc', region: 'Snowdin' },
  { id: 'vendedora_snowdin', name: 'Vendedora de Snowdin', category: 'npc', region: 'Snowdin' },
  { id: 'coelha_moradora', name: 'Coelha Moradora', category: 'npc', region: 'Snowdin' },
  { id: 'urso_snowdin', name: 'Urso de Snowdin', category: 'npc', region: 'Snowdin' },
  { id: 'boneco_neve', name: 'Boneco de Neve', category: 'npc', region: 'Snowdin' },
  { id: 'cliente_grillby', name: 'Cliente do Grillby', category: 'npc', region: 'Snowdin' },
  { id: 'familia_canina', name: 'Família Canina', category: 'npc', region: 'Snowdin' },
  { id: 'nice_cream_guy', name: 'Nice Cream Guy', category: 'npc', region: 'Snowdin' },
  { id: 'morador_snowdin', name: 'Morador de Snowdin', category: 'npc', region: 'Snowdin' },
  { id: 'pequeno_cao_branco', name: 'Pequeno Cão Branco', category: 'npc', region: 'Snowdin' },
  { id: 'sofia', name: 'Sofia (Fotógrafa)', category: 'npc', region: 'Snowdin' },
  { id: 'rafael', name: 'Rafael (Guia)', category: 'npc', region: 'Snowdin' },
  { id: 'clara', name: 'Clara (Caminhante)', category: 'npc', region: 'Snowdin' },
  { id: 'helena', name: 'Helena (Visitante)', category: 'npc', region: 'Snowdin' },
  { id: 'leo', name: 'Léo (Criança)', category: 'npc', region: 'Snowdin' },
  { id: 'mateus', name: 'Mateus (Morador)', category: 'npc', region: 'Snowdin' },

  // Waterfall (inimigos & NPCs)
  { id: 'aaron', name: 'Aaron', category: 'inimigo', region: 'Waterfall' },
  { id: 'woshua', name: 'Woshua', category: 'inimigo', region: 'Waterfall' },
  { id: 'moldbygg', name: 'Moldbygg', category: 'inimigo', region: 'Waterfall' },
  { id: 'shyren', name: 'Shyren', category: 'inimigo', region: 'Waterfall' },
  { id: 'mad_dummy', name: 'Boneco Furioso', category: 'inimigo', region: 'Waterfall' },
  { id: 'monster_kid', name: 'Monster Kid', category: 'npc', region: 'Waterfall' },
  { id: 'gerson', name: 'Gerson', category: 'npc', region: 'Waterfall' },
  { id: 'onionsan', name: 'Onionsan', category: 'npc', region: 'Waterfall' },
  { id: 'river_person', name: 'Barqueiro (River Person)', category: 'npc', region: 'Waterfall' },
  { id: 'clam_girl', name: 'Clam Girl', category: 'secreto', region: 'Waterfall' },
  { id: 'pescador', name: 'Pescador', category: 'npc', region: 'Waterfall' },
  { id: 'flor_ecoante', name: 'Flor Ecoante', category: 'npc', region: 'Waterfall' },
  { id: 'morador_waterfall', name: 'Morador de Waterfall', category: 'npc', region: 'Waterfall' },
  { id: 'temmie', name: 'Temmie', category: 'npc', region: 'Waterfall' },
  { id: 'temmie_artista', name: 'Temmie Artista', category: 'npc', region: 'Waterfall' },
  { id: 'temmie_chef', name: 'Temmie Chef', category: 'npc', region: 'Waterfall' },
  { id: 'temmie_rival', name: 'Temmie Rival', category: 'npc', region: 'Waterfall' },
  { id: 'temmie_sonolenta', name: 'Temmie Sonolenta', category: 'npc', region: 'Waterfall' },

  // Hotland (inimigos & NPCs)
  { id: 'vulkin', name: 'Vulkin', category: 'inimigo', region: 'Hotland' },
  { id: 'tsunderplane', name: 'Tsunderplane', category: 'inimigo', region: 'Hotland' },
  { id: 'pyrope', name: 'Pyrope', category: 'inimigo', region: 'Hotland' },
  { id: 'royal_guards', name: 'RG 01 & RG 02', category: 'inimigo', region: 'Hotland' },
  { id: 'fuku_fire', name: 'Fuku Fire', category: 'npc', region: 'Hotland' },
  { id: 'heats_flamesman', name: 'Heats Flamesman', category: 'npc', region: 'Hotland' },
  { id: 'burgerpants', name: 'Burgerpants', category: 'npc', region: 'Hotland' },
  { id: 'bratty', name: 'Bratty', category: 'npc', region: 'Hotland' },
  { id: 'catty', name: 'Catty', category: 'npc', region: 'Hotland' },
  { id: 'hospede_resort', name: 'Hóspede do Resort', category: 'npc', region: 'Hotland' },
  { id: 'vendedor_hotland', name: 'Vendedor de Hotland', category: 'npc', region: 'Hotland' },

  // CORE & New Home
  { id: 'final_froggit', name: 'Final Froggit', category: 'inimigo', region: 'CORE' },
  { id: 'knight_knight', name: 'Knight Knight', category: 'inimigo', region: 'CORE' },
  { id: 'madjick', name: 'Madjick', category: 'inimigo', region: 'CORE' },
  { id: 'arquivista', name: 'Arquivista', category: 'npc', region: 'CORE' },
  { id: 'contadora', name: 'Contadora de Histórias', category: 'npc', region: 'New Home' },
  { id: 'morador_newhome', name: 'Morador de New Home', category: 'npc', region: 'New Home' },
  { id: 'morador_antigo', name: 'Morador Antigo', category: 'npc', region: 'New Home' },
  { id: 'morador_feliz', name: 'Morador Feliz', category: 'npc', region: 'New Home' },
  { id: 'luma', name: 'Luma', category: 'npc', region: 'New Home' },
  { id: 'mina', name: 'Mina', category: 'npc', region: 'New Home' },

  // Verdadeiro Laboratório & Segredos
  { id: 'endogeny', name: 'Endogeny', category: 'inimigo', region: 'Verdadeiro Lab' },
  { id: 'amalgamado', name: 'Amalgamado', category: 'npc', region: 'Verdadeiro Lab' },
  { id: 'mylady', name: 'My Lady', category: 'secreto', region: 'Snowdin' },
  { id: 'black_cat', name: 'A Gata Preta do Criador', category: 'secreto', region: 'Snowdin' },
  { id: 'gaster', name: 'W.D. Gaster', category: 'secreto', region: 'Bastidores' },
  { id: 'criador', name: 'Criador', category: 'secreto', region: 'Bastidores' },

  // Créditos de Desenvolvimento (coexistem com TODO o elenco!)
  { id: 'dev_kaito', name: 'Sr.Kaito', category: 'dev', region: 'Bastidores' },
  { id: 'dev_javis', name: 'Javis', category: 'dev', region: 'Bastidores' },
  { id: 'dev_gemini', name: 'Gemini', category: 'dev', region: 'Bastidores' },
];

export const NPC_POSTGAME_DIALOGUES: Record<string, (flags: FlagsMap) => EpilogueLine[]> = {
  // === ASRIEL NO CANTEIRO DE FLORES DAS RUÍNAS ===
  epv56_asriel_ruins: (flags) => {
    const comforted = Boolean(flags.asrielComforted);
    const already = Boolean(flags.epv56_asrielRuinsDone);
    if (already) {
      return [
        { speaker: 'Asriel', portrait: 'asriel_warm', voice: 'asriel', text: 'Oi de novo, Frisk... eu ainda tô cuidando dessas flores antes de voltar a não sentir mais nada.' },
        { speaker: 'Asriel', portrait: 'asriel_warm', voice: 'asriel', text: 'Vai lá fora viver com os outros. Você merece ver o sol nascer de verdade.' },
      ];
    }
    return [
      { text: '* No ponto exato onde sua queda começou, uma silhueta pequena se ajoelha perto das flores douradas.', voice: 'narrator' },
      { speaker: 'Asriel', portrait: 'asriel_sad', voice: 'asriel', text: '...oi, Frisk. Eu sabia que você acabaria voltando até aqui.' },
      { speaker: 'Asriel', portrait: 'asriel_warm', voice: 'asriel', text: comforted
        ? 'Aquele abraço... ainda tá quentinho aqui dentro. Obrigado por não desistir de mim.'
        : 'Mesmo mantendo distância lá na Barreira... eu senti que você me perdoou. Isso já basta.' },
      { speaker: 'Asriel', portrait: 'asriel_sad', voice: 'asriel', text: 'Alguém precisa cuidar dessas flores. E... acho que é o lugar certo pra me despedir antes de virar Flowey de novo.' },
      { speaker: 'Asriel', portrait: 'asriel_warm', voice: 'asriel', text: 'Diz pros meus pais... que eu fiquei feliz em saber que eles têm você agora.' },
      { speaker: 'Asriel', portrait: 'asriel_warm', voice: 'asriel', text: 'Ah! E não deixa a mamãe e o papai brigarem por causa de torta e chá na superfície, viu?' },
      { speaker: 'Asriel', portrait: 'asriel_sad', voice: 'asriel', text: 'Quando eu perder esses sentimentos outra vez... por favor, não se preocupe comigo. Só viva feliz lá em cima, Frisk.', onCompleteAction: 'epv56_mark_asriel_ruins' },
    ];
  },

  // === PRINCIPAIS (Pós-Final ricos e coerentes com Shatteredtale) ===
  toriel: (flags) => [
    { speaker: 'Toriel', portrait: 'toriel_warm', voice: 'toriel', text: flags.blueTorielMet
      ? 'Ah, minha criança! Blue até me prometeu não fazer piada de torta na superfície... duvido que cumpra!'
      : 'Ah, minha criança! Que alívio ver você andando livremente sob um céu que logo será nosso.' },
    { speaker: 'Toriel', portrait: 'toriel_warm', voice: 'toriel', text: 'Quando quiser partir para o pôr do sol, basta subir pela Barreira. Eu preparo uma torta nova pra viagem!' },
  ],
  asgore: () => [
    { speaker: 'Asgore', portrait: 'asgore_warm', voice: 'asgore', text: 'Howdy, jovem amigo... pela primeira vez em décadas, meu coração está leve de verdade.' },
    { speaker: 'Asgore', portrait: 'asgore_warm', voice: 'asgore', text: 'Na superfície, quero abrir um jardim para humanos e monstros tomarem chá dourado juntos.' },
  ],
  blue: (flags) => [
    { speaker: 'Blue', portrait: 'blue_happy', voice: 'blue', text: flags.blueUndyneDateDone
      ? '...ei, pirralha. a capitã tá empacotando halteres pro sol. acho que vou ter que ajudar. ou só assistir com café.'
      : '...ei. valeu por segurar a barra até o fim. o subsolo ficou bem mais quieto... no bom sentido.' },
    { speaker: 'Blue', portrait: 'blue_smirk', voice: 'blue', text: 'aproveita pra falar com todo mundo antes de subir. depois a gente vira lenda na superfície.' },
  ],
  zack: () => [
    { speaker: 'Zack', portrait: 'zack_happy', voice: 'zack', text: 'FRISK! EU JÁ DECIDI: na superfície, vou dirigir um carro vermelho e cozinhar macarrão pra cidade INTEIRA!' },
    { speaker: 'Zack', portrait: 'zack_happy', voice: 'zack', text: 'E o Blue prometeu não dormir na inauguração... beleza, ele prometeu "tentar".' },
  ],
  undyne: (flags) => [
    { speaker: 'Undyne', portrait: 'undyne_happy', voice: 'undyne', text: flags.blueUndyneDateDone
      ? 'NGAAAHH! Eu vou desafiar o oceano pro braço de ferro! ...e o blue disse que leva toalha. Ele fica mó fofo fingindo que não liga!'
      : 'NGAAAHH! A superfície que se prepare! Vou virar professora de educação física e esmagar recordes mundiais!' },
    { speaker: 'Undyne', portrait: 'undyne_happy', voice: 'undyne', text: 'Se alguém mexer com você lá em cima, me liga. Eu chego quebrando o asfalto!' },
  ],
  alphys: () => [
    { speaker: 'Alphys', portrait: 'alphys_happy', voice: 'alphys', text: 'S-sabe... eu ainda tenho medo de falar com humanos novos, m-mas depois do Laboratório Verdadeiro...' },
    { speaker: 'Alphys', portrait: 'alphys_happy', voice: 'alphys', text: 'Você me ensinou que esconder a verdade dói muito mais. Obrigada por acreditar em mim, Frisk!' },
  ],

  // === MONSTROS DE BATALHA POUPADOS (Recompensas reais de exploração!) ===
  froggit: () => [{ speaker: 'Froggit', voice: 'npc', text: '* "Ribbit! Eu nem sabia o que era um sol, mas parece quente como o chá da senhora Toriel!"' }],
  whimsun: () => [{ speaker: 'Whimsun', voice: 'npc', text: '* "Sniff... de felicidade! Vou voar em círculos debaixo de nuvens de verdade!"' }],
  moldsmal: () => [{ speaker: 'Moldsmal', voice: 'npc', text: '* Blurb, blurb. (Parece sonhar com uma praia cheia de areia macia.)' }],
  loox: () => [{ speaker: 'Loox', voice: 'npc', text: '* "Ei, olha só pra mim agora! Na superfície ninguém vai mexer com meu olho... espero."' }],
  vegetoid: () => [{ speaker: 'Vegetoid', voice: 'npc', text: '* "Coma seus vegetais! Lembrei que lá em cima existem hortas gigantes sob a luz do sol!"' }],
  napstablook: () => [{ speaker: 'Napstablook', voice: 'napstablook', text: '* "ah... desculpa... eu tava fazendo uma playlist chamada \'vento de verdade\'. quer ouvir depois?"' }],
  dummy: () => [{ speaker: 'Boneco', voice: 'npc', text: '* O Boneco balança levemente com a brisa que vem das Ruínas. Parece estranhamente em paz.' }],

  snowdrake: () => [{ speaker: 'Snowdrake', voice: 'npc', text: '* "Piada livre! O que o sol disse pro gelo? Nada — ele só deixou a gente sair de férias!"' }],
  icecap: () => [{ speaker: 'Ice Cap', voice: 'npc', text: '* "Uau, que céu enorme... espero que não estrague meu chapéu de gelo!"' }],
  chilldrake: () => [{ speaker: 'Chilldrake', voice: 'npc', text: '* "Até que esse negócio de liberdade não é tão brega assim. Não conta pro Snowy."' }],
  doggo: () => [{ speaker: 'Doggo', voice: 'npc', text: '* "O-O SOL TÁ SE MOVENDO?! Espera... nuvens também se movem?! AHH!"' }],
  dogamy_dogaressa: () => [{ speaker: 'Dogamy & Dogaressa', voice: 'npc', text: '* "Vamos cheirar todas as flores da superfície juntos! Melhor passeio do século!"' }],
  lesser_dog: () => [{ speaker: 'Lesser Dog', voice: 'npc', text: '* O pescoço dele estica um pouquinho na direção do teto aberto, tentando espiar o céu.' }],
  greater_dog: () => [{ speaker: 'Greater Dog', voice: 'npc', text: '* Greater Dog rola feliz na neve, sonhando em correr por campos verdes sem fim.' }],

  aaron: () => [{ speaker: 'Aaron', voice: 'npc', text: '* "FLEX! Vou dar aula de natação na praia inteira! ;) "' }],
  woshua: () => [{ speaker: 'Woshua', voice: 'npc', text: '* "Chuva natural... água caindo do céu! Limpeza gratuita!!"' }],
  moldbygg: () => [{ speaker: 'Moldbygg', voice: 'npc', text: '* Ele balança devagar com um sorrisinho gelatinoso, ansioso por ondas de verdade.' }],
  shyren: () => [{ speaker: 'Shyren', voice: 'npc', text: '* Shyren cantarola uma melodia cristalina... e desta vez não tem medo de ninguém ouvir.' }],
  mad_dummy: () => [{ speaker: 'Boneco Furioso', voice: 'npc', text: '* "HMPF! Finalmente posso gritar pro mundo inteiro! Obrigado... quer dizer, SAIA!"' }],

  vulkin: () => [{ speaker: 'Vulkin', voice: 'npc', text: '* "Vulkin vai abraçar pessoas lá fora! Sem queimar muito! Prometo!"' }],
  tsunderplane: () => [{ speaker: 'Tsunderplane', voice: 'npc', text: '* "N-não é como se eu quisesse voar num céu de verdade com você, b-boba!"' }],
  pyrope: () => [{ speaker: 'Pyrope', voice: 'npc', text: '* "Aquece! Aquece! O sol parece um Pyrope gigante e super legal!"' }],
  royal_guards: () => [{ speaker: 'RG 01 & RG 02', voice: 'npc', text: '* RG 01 e RG 02 riem juntos planejando abrir uma barraca de sorvete em dupla na praia!' }],
  muffet: () => [{ speaker: 'Muffet', voice: 'npc', text: '* "Ahuhuhu! Já reservei um ponto ótimo pra minha confeitaria na superfície — com desconto de 0%!"' }],
  mettaton: () => [{ speaker: 'Mettaton', voice: 'mettaton', text: '* "DARLING! Os palcos humanos não têm ideia do brilho que está prestes a chegar!"' }],

  final_froggit: () => [{ speaker: 'Final Froggit', voice: 'npc', text: '* "Você provou que compaixão é mais forte que qualquer código. Nos vemos na luz."' }],
  knight_knight: () => [{ speaker: 'Knight Knight', voice: 'npc', text: '* "Boa noite... ou bom dia. As estrelas lá de fora não são apenas pedras brilhantes."' }],
  madjick: () => [{ speaker: 'Madjick', voice: 'npc', text: '* "A verdadeira magia hoje foi abrir a porta sem derramar uma gota de violência."' }],
  endogeny: () => [{ speaker: 'Endogeny', voice: 'npc', text: '* Endogeny abana a cauda feliz enquanto famílias de Snowdin correm pra reencontrá-lo!' }],

  // === NPCs & SECRETOS ===
  monster_kid: () => [{ speaker: 'Monster Kid', voice: 'npc', text: '* "CARA!! A Undyne me deu um abraço e disse que a gente vai ver o mar! EU TROPECEI TRÊS VEZES DE FELICIDADE!"' }],
  grillby: () => [{ speaker: 'Grillby', voice: 'npc', text: '* "... ... ..." (Grillby limpa um copo reluzente e deixa uma faixa escrita: "Inauguração na Superfície — em breve.")' }],
  gerson: () => [{ speaker: 'Gerson', voice: 'npc', text: '* "Wa ha ha! Eu vivi pra ver o fim desse muro. Agora deixa um velho comprar um boné de sol."' }],
  onionsan: () => [{ speaker: 'Onionsan', voice: 'npc', text: '* "Y\'hear?! O OCEANO é gigante mesmo! A gente vai montar nossa banda debaixo das ondas!!"' }],
  river_person: () => [{ speaker: 'Barqueiro', voice: 'npc', text: '* "Tra la la... o rio corre para o mar aberto agora. Boa viagem, pequena alma."' }],
  clam_girl: () => [{ speaker: 'Clam Girl', voice: 'npc', text: '* "Você encontrou tudo o que importava nesta linha do tempo. Isso é raro."' }],
  temmie: () => [{ speaker: 'Temmie', voice: 'npc', text: '* "hOI!! temMIE vai pra... FACULDADE DA SUPERFÍCIE!! muito orgulho!!"' }],
  burgerpants: () => [{ speaker: 'Burgerpants', voice: 'npc', text: '* "Finalmente vou poder pedir demissão... sob um céu azul de verdade! ...se bem que preciso pagar o ônibus."' }],
  bratty: () => [{ speaker: 'Bratty', voice: 'npc', text: '* "TIPO, estamos LIVRES! Já vou abrir um brechó gigante na esquina do sol!"' }],
  catty: () => [{ speaker: 'Catty', voice: 'npc', text: '* "Sim!! E vamos convidar a cidade toda pra uma festa na praia!"' }],
  mylady: () => [{ speaker: 'My Lady', voice: 'toriel', text: '* "Cada luz aqui é um presente, pequeno viajante. Cuide bem desse mundo novo."' }],
  black_cat: () => [{ speaker: 'Gata Preta', voice: 'npc', text: '* "Miau. Até nos créditos eu vou dar um jeito de aparecer e roubar o palco."' }],

  // === 5 EVENTOS OPCIONAIS PÓS-LIBERTAÇÃO ===
  epv56_ev_snowdin_picnic: (flags) => [
    { speaker: 'Zack', portrait: 'zack_happy', voice: 'zack', text: 'ATENÇÃO! Estou levando 14 panelas de espaguete pra viagem!' },
    { speaker: 'Blue', portrait: 'blue_smirk', voice: 'blue', text: 'zack, a gente vai só ali na superfície, não colonizar marte.' },
    { speaker: 'Undyne', portrait: 'undyne_happy', voice: 'undyne', text: flags.blueUndyneDateDone
      ? 'E EU vou levar minhas lanças! Vai que aparece um urso marinho! ...blue, para de sorrir desse jeito!!'
      : 'E EU vou levar minhas lanças! Piquenique radical é assim mesmo!' },
    { speaker: 'Blue', portrait: 'blue_happy', voice: 'blue', text: 'relaxa, capitã. eu levo os sanduíches... e o protetor solar.' },
  ],
  epv56_ev_waterfall_concert: () => [
    { text: '* As flores ecoantes vibram no ritmo de um piano suave junto à cachoeira.', voice: 'narrator' },
    { speaker: 'Shyren', voice: 'npc', text: '* Shyren canta o primeiro verso sob aplausos tímidos de Napstablook e Monster Kid!' },
    { speaker: 'Napstablook', voice: 'napstablook', text: '* "a gente vai chamar o show de... \'ensaio pro sol\'. espero que não atrapalhe..."' },
    { speaker: 'Monster Kid', voice: 'npc', text: '* "EU SOU O FÃ NÚMERO UM!!"' },
  ],
  epv56_ev_hotland_lab_goodbye: () => [
    { speaker: 'Alphys', portrait: 'alphys_happy', voice: 'alphys', text: 'Olha... deixei um aviso no elevador do Laboratório Verdadeiro: "Nunca mais esconder nada."' },
    { speaker: 'Alphys', portrait: 'alphys_happy', voice: 'alphys', text: 'Vamos levar todas as minhas anotações, minhas revistas e... muita coragem pro mundo lá fora!' },
  ],
  epv56_ev_core_toast: () => [
    { speaker: 'Mettaton', portrait: 'mettaton_happy', voice: 'mettaton', text: '* "Um brinde luminoso ao velho CORE! Ele iluminou nossos sonhos até o amanhecer!"' },
    { speaker: 'RG 01 & RG 02', voice: 'npc', text: '* Os guardas brindam com refrigerante brilhante e acenam em direção ao norte.' },
  ],
};

/** Build a clean deduplicated list of ALL real character names for credits & dodge hell. */
export function getCreditsNameList(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of SHATTEREDTALE_FULL_CAST) {
    if (!seen.has(c.name)) {
      seen.add(c.name);
      out.push(c.name);
    }
  }
  return out;
}

/** Retrieve post-game dialogue for any NPC/monster ID or optional event. */
export function getPostGameDialogue(
  eventOrId: string,
  flags: FlagsMap,
): EpilogueLine[] | null {
  const clean = eventOrId.replace(/^talk_/, '').replace(/^inspect_/, '');
  const direct = NPC_POSTGAME_DIALOGUES[eventOrId] || NPC_POSTGAME_DIALOGUES[clean];
  if (direct) return direct(flags);

  // Prefix matching for existing room NPCs like talk_snowdin_bear, talk_waterfall_gerson, etc.
  for (const key of Object.keys(NPC_POSTGAME_DIALOGUES)) {
    if (clean.includes(key) && key.length >= 4) {
      return NPC_POSTGAME_DIALOGUES[key](flags);
    }
  }
  return null;
}

/** Validate continuity invariants used by automated tests. */
export function hasUndyneAlphysRomanceInEpilogue(): boolean {
  for (const fn of Object.values(NPC_POSTGAME_DIALOGUES)) {
    const lines = fn({ blueUndyneDateDone: true, asrielComforted: true, blueTorielMet: true });
    for (const l of lines) {
      const sp = (l.speaker || '').toLowerCase();
      if ((sp.includes('undyne') && /alphys.{0,24}(amo|cora|fof|paix|beij|encontr)/i.test(l.text)) ||
          (sp.includes('alphys') && /undyne.{0,24}(amo|cora|fof|paix|beij|encontr)/i.test(l.text))) {
        return true;
      }
    }
  }
  return false;
}
