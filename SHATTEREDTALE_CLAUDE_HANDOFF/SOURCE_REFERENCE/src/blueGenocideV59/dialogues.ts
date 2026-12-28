import type { BlueSeqLine, BlueTurnDialogue } from './types';

export const BLUE_V59_TOTAL_ROUNDS = 26;
export const BLUE_V59_BREAK_ROUND = 16;

/**
 * 100% original Portuguese dialogues for ALL 26 turns of Blue's Genocide battle.
 * Emotional arc:
 *  - Turnos 1–5   : Ironia, provocações e primeiros comentários sobre os resets.
 *  - Turnos 6–10  : Frustração crescente e lembranças dos dias reais vividos na superfície.
 *  - Turnos 11–15 : Confronto direto e pessoal contra quem aperta o botão de reiniciar.
 *  - Turno 16     : Ruptura antes do ataque que precede o grande monólogo.
 *  - Turnos 17–26 : Ressaca emocional após o jogador escolher LUTAR em vez de parar.
 */
export const BLUE_V59_TURN_DIALOGUES: Record<number, BlueTurnDialogue> = {
  1: {
    turn: 1,
    text: 'vamos começar devagar. estranho... minha mão já sabe o caminho desse golpe antes mesmo de eu pensar.',
    expr: 'normal',
    mood: 'normal',
  },
  2: {
    turn: 2,
    text: 'olha só que sincronia. você já desviou exatamente para esse lado antes, não foi?',
    expr: 'serious',
    mood: 'normal',
  },
  3: {
    turn: 3,
    text: 'relaxa, não é paranoia minha. eu sempre fui bom em notar quando alguém mexe nas peças do tabuleiro.',
    expr: 'normal',
    mood: 'normal',
  },
  4: {
    turn: 4,
    text: 'pelo menos finge que tá improvisando. fica meio entediante quando tudo parece reprise de ontem.',
    expr: 'annoyed',
    mood: 'normal',
  },
  5: {
    turn: 5,
    text: 'eu costumava gostar de jogar xadrez. lá, pelo menos, ninguém aperta um botão pra desfazer a própria burrada.',
    expr: 'serious',
    mood: 'normal',
  },
  6: {
    turn: 6,
    text: '...sabe o que é mais estranho? eu lembro do vento quente lá em cima. da grama seca. do sol batendo na cara.',
    expr: 'sad',
    mood: 'sad',
  },
  7: {
    turn: 7,
    text: 'foram só alguns dias na superfície. mas pela primeira vez em anos eu pensei: pronto, finalmente dá pra descansar.',
    expr: 'sad',
    mood: 'sad',
  },
  8: {
    turn: 8,
    text: 'aí eu fechei os olhos numa noite... e abri na minha cama em snowdin. frio. silêncio. o mesmo relógio correndo.',
    expr: 'annoyed',
    mood: 'angry',
  },
  9: {
    turn: 9,
    text: 'tentei contar pro zack que a gente já tinha visto o céu. ele riu e achou que eu dormi mal de novo.',
    expr: 'angry',
    mood: 'angry',
  },
  10: {
    turn: 10,
    text: 'eu não sei quantas vezes já acordei naquele quarto. só sei que cada sorriso que a gente construiu simplesmente... sumiu.',
    expr: 'sad',
    mood: 'angry',
  },
  11: {
    turn: 11,
    text: 'fala sério. por que você ainda faz isso? se tem o poder de apagar tudo, por que sempre escolhe o pior cenário?',
    expr: 'angry',
    mood: 'angry',
  },
  12: {
    turn: 12,
    text: 'todo mundo aqui é de verdade pra mim. pra você, a gente é só texto repetido esperando o próximo clique?',
    expr: 'serious',
    mood: 'angry',
  },
  13: {
    turn: 13,
    text: 'a gente fez promessas. resolveu problemas. perdeu o sono. e um comando seu joga tudo de volta pra estaca zero.',
    expr: 'angry',
    mood: 'angry',
  },
  14: {
    turn: 14,
    text: 'a undyne diria pra eu lutar até não sobrar mais fôlego... mas como é que se luta contra alguém que não aceita perder?',
    expr: 'sweat',
    mood: 'angry',
  },
  15: {
    turn: 15,
    text: 'é cansativo demais fingir que eu não sei o que vai acontecer. você nem precisa escolher o próximo passo.',
    expr: 'tired',
    mood: 'tired',
  },
  16: {
    turn: 16,
    text: '*arf*... chega de piadinha. aguenta esse aqui... e depois a gente finalmente conversa de verdade.',
    expr: 'glow',
    mood: 'angry',
  },
  17: {
    turn: 17,
    text: '...claro. eu devia imaginar que você ia escolher lutar. sempre o mesmo botão.',
    expr: 'exhausted',
    mood: 'tired',
  },
  18: {
    turn: 18,
    text: '*arf*... não me olha assim. eu te dei a saída, mesmo sabendo que você não ia aceitar.',
    expr: 'tired',
    mood: 'tired',
  },
  19: {
    turn: 19,
    text: 'cada esquiva tá ficando mais pesada. mas ainda prefiro cair de pé do que assistir tudo apagar de novo.',
    expr: 'sweat',
    mood: 'tired',
  },
  20: {
    turn: 20,
    text: 'às vezes eu queria esquecer a superfície também. seria tão mais fácil não saber o que a gente perdeu.',
    expr: 'sad',
    mood: 'sad',
  },
  21: {
    turn: 21,
    text: 'você tem o controle inteiro desse mundo na mão... e mesmo assim parece mais perdido do que eu.',
    expr: 'tired',
    mood: 'tired',
  },
  22: {
    turn: 22,
    text: '*arf*... sente isso? as minhas armas ainda respondem. mesmo quando a minha cabeça tá mandando parar.',
    expr: 'exhausted',
    mood: 'tired',
  },
  23: {
    turn: 23,
    text: 'eu não vou deixar você passar por essa porta achando que ninguém pagou a conta.',
    expr: 'angry',
    mood: 'tired',
  },
  24: {
    turn: 24,
    text: 'se você reiniciar tudo depois disso... eu vou continuar lembrando. esse é o único talento que me sobrou.',
    expr: 'tired',
    mood: 'tired',
  },
  25: {
    turn: 25,
    text: '*arf*... *arf*... acabou a paciência. acabou a reserva. vamos ver o que sobra da sua determinação.',
    expr: 'exhausted',
    mood: 'exhausted',
  },
  26: {
    turn: 26,
    text: 'fim da linha. eu tô exausto... mas ainda sou eu quem decide como esse último turno termina.',
    expr: 'glow',
    mood: 'exhausted',
  },
};

/**
 * Long emotional break monologue played strictly AFTER Turn 16's attack finishes.
 * Blue lowers his arms, catches his breath, ears droop, head tilts, and opens up
 * about living on the surface only to wake up back in Snowdin over and over again.
 */
export const BLUE_V59_TURN_16_MONOLOGUE: BlueSeqLine[] = [
  {
    text: '*arf*... *arf*... espera um segundo. só um segundo.',
    expr: 'exhausted',
    mood: 'exhausted',
    sfx: 'sigh',
  },
  {
    text: 'desculpa... não tô tentando ganhar tempo. eu só... realmente tô cansado pra caramba.',
    expr: 'exhausted',
    mood: 'exhausted',
  },
  {
    text: 'não é só esse braço doendo ou o fôlego indo embora. é saber que não importa o que eu faça aqui...',
    expr: 'tired',
    mood: 'exhausted',
  },
  {
    text: 'lá em cima... na superfície... eu quase acreditei que a gente tinha vencido de verdade.',
    expr: 'sad',
    mood: 'exhausted',
  },
  {
    text: 'eu vi o sol cair atrás das árvores. vi o zack respirar aliviado sem olhar pra trás. eu dormi em paz.',
    expr: 'sad',
    mood: 'exhausted',
  },
  {
    text: 'e então... nada. um estalo. e eu abri os olhos em snowdin de novo, como se aqueles dias nunca tivessem existido.',
    expr: 'exhausted',
    mood: 'exhausted',
  },
  {
    text: 'todo mundo seguiu o roteiro igualzinho. só eu fiquei com a cabeça cheia de memórias que ninguém mais reconhece.',
    expr: 'sad',
    mood: 'exhausted',
  },
  {
    text: 'eu tentei aceitar. tentei brincar, fazer piada, fingir que acordar naquele quarto toda vez era normal.',
    expr: 'tired',
    mood: 'exhausted',
  },
  {
    text: 'mas como é que você continua se importando com um mundo... quando alguém lá fora pode apagar tudo com um clique?',
    expr: 'exhausted',
    mood: 'exhausted',
  },
  {
    text: '...chega. eu não vou ficar fingindo que eu tenho controle sobre o meu próprio futuro.',
    expr: 'mercy_offer',
    mood: 'mercy_offer',
    sfx: 'sigh',
  },
  {
    text: 'tá bom. eu tô abrindo o botão de poupar. se você quiser parar... a escolha é sua. só não espera que eu esqueça.',
    expr: 'mercy_offer',
    mood: 'mercy_offer',
  },
];

/**
 * Blue's reaction when the player rejects his Turn 16 offer and chooses FIGHT.
 * Battle proceeds cleanly from Turn 17 with zero progress lost.
 */
export const BLUE_V59_CONTINUE_FIGHT_REACTION: BlueSeqLine[] = [
  {
    text: '...heh. sabia.',
    expr: 'sad',
    mood: 'tired',
  },
  {
    text: 'toda vez que eu me abro um pouco, você lembra direitinho por que eu não devia confiar.',
    expr: 'tired',
    mood: 'tired',
  },
  {
    text: 'certo. então acabou a conversa. vamo ver até onde esse seu botão te leva.',
    expr: 'angry',
    mood: 'tired',
    sfx: 'glow',
  },
];

/**
 * False Mercy sequence triggered when the player chooses MERCY after Turn 16.
 * Transitions smoothly from relief -> suspicion/cold turn -> real lethal trap attack!
 */
export const BLUE_V59_FALSE_MERCY_LINES: BlueSeqLine[] = [
  {
    text: '...sério? você... realmente escolheu parar?',
    expr: 'mercy_offer',
    mood: 'mercy_offer',
    sfx: 'sigh',
  },
  {
    text: 'nossa... fazia tanto tempo que eu não ouvia um silêncio assim. talvez eu possa mesmo...',
    expr: 'mercy_offer',
    mood: 'mercy_offer',
  },
  {
    text: '...não.',
    expr: 'trap_cold',
    mood: 'trap_cold',
    pauseMusic: true,
  },
  {
    text: 'eu não posso confiar em alguém que segura o botão de reiniciar nas mãos.',
    expr: 'trap_cold',
    mood: 'trap_cold',
  },
  {
    text: 'uma trégua sua só dura até você ficar entediado de novo. eu já vi esse filme antes.',
    expr: 'trap_cold',
    mood: 'trap_cold',
    sfx: 'glow',
  },
  {
    text: 'então, desculpa... mas dessa vez sou eu quem fecha o jogo.',
    expr: 'trap_cold',
    mood: 'trap_cold',
    sfx: 'snap',
  },
];

/**
 * Custom post-defeat lines displayed during the Shatteredtale soul-shattering Game Over
 * after the player falls for Blue's false mercy trap.
 */
export const BLUE_V59_FALSE_MERCY_DEATH_LINES: [string, string] = [
  'Não me olha assim. Eu não podia deixar você apertar outro botão de graça.',
  'Se queria mesmo descansar... fecha isso e deixa a gente em paz.',
];

export function getBlueV59TurnDialogue(round: number): BlueTurnDialogue | null {
  const clamped = Math.floor(round);
  if (clamped < 1 || clamped > BLUE_V59_TOTAL_ROUNDS) return null;
  return BLUE_V59_TURN_DIALOGUES[clamped] ?? null;
}

export function getAllBlueV59TurnNumbers(): number[] {
  return Object.keys(BLUE_V59_TURN_DIALOGUES)
    .map((k) => Number(k))
    .sort((a, b) => a - b);
}
