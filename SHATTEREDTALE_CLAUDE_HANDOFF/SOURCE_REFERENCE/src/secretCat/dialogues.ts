/**
 * Dialogues, personality, ACT responses, and My Lady special tributes
 * for Shatteredtale's secret Black Cat ("Gata Preta").
 */
import type { CatActDef, CatActResult, CatRoute } from './types';

export const GENOCIDE_EXACT_LINE = 'Mano, boa sorte aí.';
export const TOTAL_PACIFIST_ROUNDS = 12;

export const BLACK_CAT_CHECK_TEXT =
  '* GATA PRETA — ATK ? / DEF ?. Parece só uma gata preta comum... mas está confortável demais aqui dentro.';

export const BLACK_CAT_ACTS: readonly CatActDef[] = [
  { id: 'check', name: 'Checar' },
  { id: 'pet', name: 'Fazer carinho' },
  { id: 'food', name: 'Oferecer comida' },
  { id: 'my_lady', name: 'My Lady' },
  { id: 'play', name: 'Brincar' },
  { id: 'ask_creator', name: 'Perguntar' },
];

export function getIntroLines(route: CatRoute): string[] {
  if (route === 'genocide') {
    return [
      'Miau. Mais de mil G, essa poeira toda... Você não tem mais nada para fazer, não?',
      'Tudo bem. Tenta dar um golpe aí. Quero ver o que acontece.',
    ];
  }
  if (route === 'neutral') {
    return [
      'Miau... opa. Mais de mil G no bolso? Você não tem mais nada para fazer, não?',
      'Eu só estava tirando um cochilo atrás do cenário e o seu dinheiro fez um barulhão aqui.',
      'Relaxa, sou só uma gata preta comum. Alguém importante deixou a porta dos bastidores encostada pra mim.',
      'Já que você não seguiu tudo certinho nem tudo errado... topa 12 rounds de bagunça?',
    ];
  }
  return [
    'Miau... opa. Espera aí. Mais de mil G na mochila? Você não tem mais nada para fazer, não?',
    'Eu estava cochilando nos bastidores e o seu saldo acendeu uma luz vermelha inteira!',
    'Calma, sou só uma gata preta comum. Não é nenhum chefe secreto dramático nem nada.',
    '...Quer dizer, o cara que montou esse mundo meio que me deixa andar por onde quiser. Agora aguenta 12 rounds!',
  ];
}

export const PET_REACTIONS: readonly CatActResult[] = [
  {
    messageText: '* Você estende a mão devagar e faz carinho atrás da orelha da gata.',
    speech: 'Ei, quem te deu permissão...? Hm. Tá, só mais um segundo.',
    mood: 'smug',
    flavorText: '* A gata finge que não gostou, mas a cauda discorda.',
  },
  {
    messageText: '* Você coça embaixo do queixo da Gata Preta. Ela fecha os olhos por um instante.',
    speech: 'Brr... opa, desliguei o filtro. Isso aí é golpe baixo!',
    mood: 'purr',
    flavorText: '* Um ronronar baixinho vibra no ar da batalha.',
    triggerPurr: true,
  },
  {
    messageText: '* Você faz carinho com todo cuidado. A gata encosta a testa na sua mão.',
    speech: 'Tá, vou admitir: você tem jeito. Não conta pro criador que eu me rendi fácil assim.',
    mood: 'happy',
    flavorText: '* Ela está ronronando quase alto o suficiente para atrapalhar o som.',
    triggerPurr: true,
  },
  {
    messageText: '* Você repete o carinho. A gata se estica toda e quase derruba a própria caixa de texto.',
    speech: 'Miau... cuidado, se eu dormir agora vou perder a conta dos rounds!',
    mood: 'purr',
    flavorText: '* A Gata Preta parece muito relaxada — mas ainda pronta pra brincar.',
    triggerPurr: true,
  },
];

export const FOOD_REACTIONS: readonly CatActResult[] = [
  {
    messageText: '* Você oferece um petisco rápido improvisado. A gata cheira com desconfiança.',
    speech: 'Hm... não tem veneno nem bug, né? *nhac* ...Ok, aceitável.',
    mood: 'happy',
    flavorText: '* A gata mastiga com uma elegância completamente exagerada.',
  },
  {
    messageText: '* Você divide um pouco do seu lanche com a Gata Preta.',
    speech: 'Ah, você sabe subornar uma criatura que tem acesso aos bastidores.',
    mood: 'smug',
    flavorText: '* Ela lambe as patinhas, satisfeita demais consigo mesma.',
  },
  {
    messageText: '* Você balança o saquinho imaginário de ração. As orelhas dela giram na hora.',
    speech: 'EI! Não brinca com barulho de pacote se não tiver sachê de verdade!',
    mood: 'playful',
    flavorText: '* As pupilas dela dobraram de tamanho em meio segundo.',
  },
  {
    messageText: '* Você deixa um pedacinho bem arrumado perto dela. Ela ronrona antes de comer.',
    speech: 'Miau... nada mal! Mesmo assim, o contrato diz 12 rounds. Sem desconto.',
    mood: 'purr',
    flavorText: '* Pelo visto a gata aceitou o lanche como taxa de visita.',
    triggerPurr: true,
  },
];

export const PLAY_REACTIONS: readonly CatActResult[] = [
  {
    messageText: '* Você balança uma pontinha de fio na frente da gata.',
    speech: 'Isso aí é ridículo... espera, não para não!',
    mood: 'playful',
    flavorText: '* Ela ficou em posição de caça imediatamente.',
  },
  {
    messageText: '* Você joga uma tampinha invisível pelo chão da arena.',
    speech: 'Ei! Ela deslizou pra fora da tela! Devolve!',
    mood: 'playful',
    flavorText: '* A Gata Preta olha para a borda do canvas com puro foco.',
  },
  {
    messageText: '* Você chama baixinho: "psspsspss". A gata tenta fingir indiferença.',
    speech: 'Não me chama de "psspsspss"... eu tenho nome artístico. Só não lembro agora.',
    mood: 'smug',
    flavorText: '* As duas orelhas apontam direto para você.',
  },
];

export const ASK_CREATOR_REACTIONS: readonly CatActResult[] = [
  {
    messageText: '* Você pergunta quem é ela e como conhece esse lugar.',
    speech: 'Alguém tem que vigiar enquanto o criador fica até tarde mexendo em sprite e botão.',
    mood: 'smug',
    flavorText: '* Você sente que ela acabou de quebrar a quarta parede sem nem piscar.',
  },
  {
    messageText: '* Você pergunta sobre o criador de Shatteredtale.',
    speech: 'Digamos que eu vi esse mundo quando metade das paredes ainda era quadrado branco.',
    mood: 'normal',
    flavorText: '* Ela boceja como se lembrasse de versões antigas que ninguém mais viu.',
  },
  {
    messageText: '* Você pergunta por que ela se importa com seus 1000G.',
    speech: 'É que o dono desse lugar acha engraçado esconder surpresas pra quem anda demais com o bolso cheio.',
    mood: 'smug',
    flavorText: '* Um brilho curioso passa pelos olhos dourados da gata.',
  },
  {
    messageText: '* Você pergunta se ela tem mais algum segredo.',
    speech: 'Se eu contar tudo, ele vai me tirar da cena. Mas... experimenta o botão "My Lady" qualquer hora.',
    mood: 'happy',
    flavorText: '* A cauda dela desenha uma interrogação perfeita no ar.',
  },
];

/**
 * Repeatable special dedication ONLY for the creator's wife ("My Lady").
 * Every variation explicitly makes clear who the message is meant for —
 * never turning it into a generic romance for any random player.
 */
export const MY_LADY_REACTIONS: readonly CatActResult[] = [
  {
    messageText: '* Você seleciona "My Lady". Um brilho suave e quentinho envolve a Gata Preta.',
    speech: 'Ah... esse recado é só pra My Lady! Ela é absurdamente fofa, sabia? (Se não for você jogando, entrega o controle pra ela!)',
    mood: 'my_lady',
    flavorText: '* Pequenos corações dourados flutuam em homenagem à esposa do criador.',
    triggerHearts: true,
    triggerPurr: true,
  },
  {
    messageText: '* Você chama por "My Lady" de novo. A gata sorri de olhos fechados.',
    speech: 'Ei, My Lady: o criador me pediu pra lembrar que gosta MUITO de você. E eu também, tá?',
    mood: 'my_lady',
    flavorText: '* Essa mensagem é dedicada exclusivamente à My Lady.',
    triggerHearts: true,
    triggerPurr: true,
  },
  {
    messageText: '* Mais uma vez: "My Lady". A gata ajeita as patinhas com todo carinho.',
    speech: 'Pra você, My Lady — não pro resto do pessoal lendo isso aí! Você é muito especial e merece todo carinho do mundo.',
    mood: 'my_lady',
    flavorText: '* A gata deixa bem claro que não está elogiando qualquer jogador aleatório.',
    triggerHearts: true,
  },
  {
    messageText: '* Você toca em "My Lady". A cauda da gata forma um pequeno coração.',
    speech: 'Miau! Se a My Lady estiver aí na tela agora: ele te ama demais! (E se for outra pessoa, finge que não espiou.)',
    mood: 'my_lady',
    flavorText: '* O ronronar dela fica ainda mais doce por causa da homenagem.',
    triggerHearts: true,
    triggerPurr: true,
  },
  {
    messageText: '* "My Lady" de novo! A gata parece não se cansar desse botão.',
    speech: 'Coisa boa? Carinho? Abraço apertado? A My Lady merece tudo isso em dobro — é regra oficial daqui.',
    mood: 'my_lady',
    flavorText: '* A homenagem especial continua brilhando suavemente na arena.',
    triggerHearts: true,
  },
  {
    messageText: '* Você ativa "My Lady". Uma chuva discreta de brilhos rosados aparece.',
    speech: 'Aposto que nem o criador cansa de repetir isso pra esposa dele: My Lady, você é fofa demais!',
    mood: 'my_lady',
    flavorText: '* A Gata Preta olha para além da tela, diretamente para a pessoa especial.',
    triggerHearts: true,
    triggerPurr: true,
  },
  {
    messageText: '* Você escolhe "My Lady" outra vez. A gata inclina a cabecinha toda feliz.',
    speech: 'Atenção, visitante aleatório: esse botão não é pra você! É um abraço escondido aqui no jogo só pra My Lady.',
    mood: 'my_lady',
    flavorText: '* Nunca é demais deixar claro para quem esse carinho pertence.',
    triggerHearts: true,
  },
  {
    messageText: '* Mais um "My Lady"! A Gata Preta ronrona bem baixinho.',
    speech: 'Ei, My Lady, espero que seu dia esteja bem leve e quentinho. O dono desse mundo gosta tanto de você que escondeu até eu aqui!',
    mood: 'my_lady',
    flavorText: '* Um segredinho feito com carinho só para a esposa do criador.',
    triggerHearts: true,
    triggerPurr: true,
  },
  {
    messageText: '* Você repete "My Lady". A gata bate a patinha no peito toda orgulhosa.',
    speech: 'Eu sou uma gata muito bem informada, tá? E nos bastidores tá escrito gigante: "EU TE AMO, MY LADY".',
    mood: 'my_lady',
    flavorText: '* Parece que essa linha nunca vai sumir do roteiro.',
    triggerHearts: true,
  },
  {
    messageText: '* Você seleciona "My Lady". A gata faz um piscar lento de confiança felina.',
    speech: 'Piscadinha lenta reservada só pra My Lady! Obrigada por deixar o criador feliz — continua sendo essa pessoa incrível.',
    mood: 'my_lady',
    flavorText: '* Entre gatos, piscar devagar significa puro carinho.',
    triggerHearts: true,
    triggerPurr: true,
  },
];

export function getOutroLines(route: CatRoute): string[] {
  if (route === 'neutral') {
    return [
      'Ufa! Doze rounds completos! Até que você se saiu bem.',
      'Mas ó: cuida bem das escolhas aí fora, viu? Agora vou voltar pro meu cochilo.',
      'E relaxa, não vou mais te atormentar nessa rota. Pode me poupar!',
    ];
  }
  return [
    'Ufa... doze rounds! Que canseira boa.',
    'Sério, você aguentou a bagunça toda direitinho. Vou até contar pro criador que você passou no teste.',
    'Se a My Lady estiver por perto, manda um oi dela pra mim! Pode me poupar, já deu a minha hora de dormir.',
  ];
}

export const GENOCIDE_ACT_RESPONSES: Record<string, CatActResult> = {
  check: {
    messageText: '* GATA PRETA — ATK ? / DEF ?. Ela não demonstra nem um pingo de medo.',
    speech: 'Olhando meus atributos? Não vai ajudar muito.',
    mood: 'unimpressed',
    flavorText: '* Ela parece apenas esperando você apertar LUTAR.',
  },
  pet: {
    messageText: '* Você tenta fazer carinho, mas a gata desvia a cabeça com calma.',
    speech: 'Nessa rota? Sem chance. Bate logo se você quer ver o que acontece.',
    mood: 'unimpressed',
    flavorText: '* A gata não parece nem um pouco distraída.',
  },
  food: {
    messageText: '* Você oferece comida. Ela cheira o ar e empurra a tigela imaginária pro lado.',
    speech: 'Com essa poeira toda na sua mão? Passo.',
    mood: 'unimpressed',
    flavorText: '* Ela apenas te observa, entediada.',
  },
  my_lady: {
    messageText: '* Mesmo nessa rota, o botão "My Lady" faz a gata suavizar o olhar por um instante.',
    speech: 'Ó, vou quebrar o clima só um segundinho: esse carinho é exclusivo pra My Lady, esposa do criador — ela é muito fofa e especial, diferente dessa sua run aí!',
    mood: 'my_lady',
    flavorText: '* A mensagem dedicada à My Lady permanece intacta em qualquer rota.',
    triggerHearts: true,
  },
  play: {
    messageText: '* Você tenta acenar um fio. A gata nem pisca.',
    speech: 'Não tô no clima pra brincar agora, chefe. Vai logo.',
    mood: 'unimpressed',
    flavorText: '* Silêncio absoluto. Ela só está te esperando atacar.',
  },
  ask_creator: {
    messageText: '* Você pergunta quem é ela.',
    speech: 'Alguém que não tem a menor obrigação de virar estatística no seu contador.',
    mood: 'unimpressed',
    flavorText: '* A gata parece tranquila demais para o que você já fez.',
  },
};
