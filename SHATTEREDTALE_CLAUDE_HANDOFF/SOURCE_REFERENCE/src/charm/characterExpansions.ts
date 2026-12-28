/**
 * Additive personality-faithful character expansions for Shatteredtale's established cast.
 *
 * IMPORTANT:
 * - First interaction (visit 1) ALWAYS plays the original V4.2 dialogue untouched.
 * - These entries appear ONLY on repeat optional inspections (visit 2, 3, 4+)
 *   so zero story beats, puzzles, or menus are ever altered or interrupted.
 * - Every voice strictly respects how each character is already written in Shatteredtale:
 *   • Blue Natsuki: calm, tired, thoughtful, dry understatement, protective of Zack & Undyne.
 *   • Zack: earnest, theatrical rookie guard of "duas semanas", military pride, soft heart.
 *   • Toriel: warm, anxious-protective, sweet humor about pies & signal, quiet grief.
 *   • Undyne: fiery, passionate, dramatic about cooking & training, soft spot for effort.
 *   • Alphys: stammering perfectionist, nervously helpful over the phone, geeky charm.
 *   • Flowey: cynical, sharp sarcasm, observant.
 *   • Mettaton: theatrical TV star, ratings & spotlight obsessed.
 *   • Napstablook: quiet lowercase, apologetic, loves basslines & calm solitude.
 *   • Monster Kid: wide-eyed hyper-enthusiastic fan.
 *   • Asgore: gentle, heavy-hearted king.
 *   • Muffet: deadpan literal pricing.
 */
import type { CharmEntry } from './types';

export const CHARACTER_EXPANSIONS: Readonly<Record<string, readonly CharmEntry[]>> = {
  // === BLUE NATSUKI & ZACK (Snowdin House / Brothers' dynamic) ===
  inspect_blue_bed: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você espia um dos cadernos abertos na mesa do Blue.', voice: 'narrator' },
        { text: '* Está cheio de rascunhos de piadas ruins... e uma lista minúscula escrita bem no canto: "1. Ver se o Zack comeu direito. 2. Fingir que estou dormindo."', voice: 'narrator' },
        { text: '* Ele tenta parecer indiferente, mas cuida de tudo em silêncio.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Embaixo do travesseiro há três pacotes de salgadinho "de emergência" e um fone consertado com fita azul.', voice: 'narrator' },
        { text: '* Há um bilhete preso na fita, na letra do Zack: "EU CONSERTARIA MELHOR MAS VOCÊ DISSE PRA NÃO MEXER".', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 2,
      routes: ['genocide'],
      lines: [
        { text: '* Os cadernos continuam abertos na mesma página.', voice: 'narrator' },
        { text: '* Parece que alguém saiu rápido demais para guardar as coisas.', voice: 'narrator' },
      ],
    },
  ],

  inspect_zack_bed: [
    {
      minVisit: 2,
      lines: [
        { text: '* A cama está tão esticada que uma moeda quicaria nela e voltaria com um pedido de desculpas.', voice: 'narrator' },
        { text: '* Na cabeceira, você encontra um papel dobrado: "MANUAL OFICIAL DA GUARDA REAL (escrito por Zack, 2 semanas de experiência)".', voice: 'narrator' },
        { text: '* O Capítulo 1 inteiro é só: "POSTURA! (e lembrar o Blue de não ficar acordado até tarde)".', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Uma pequena etiqueta bordada no cachecol reserva diz: "Se ficar frio demais, empresta pro irmão teimoso."', voice: 'narrator' },
        { text: '* Zack nunca admitiria em voz alta, mas treina todo dia também porque quer ser alguém em quem Blue possa se apoiar.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 2,
      routes: ['genocide'],
      lines: [
        { text: '* A cama continua perfeitamente dobrada.', voice: 'narrator' },
        { text: '* A estrela de papel na cabeceira ainda brilha, fora de lugar no silêncio.', voice: 'narrator' },
      ],
    },
  ],

  inspect_house_couch: [
    {
      minVisit: 2,
      lines: [
        { text: '* Entre as almofadas você acha uma meia azul, uma receita de cookie amassada e um papel escrito: "Postura de cochilo tático".', voice: 'narrator' },
        { text: '* Só de olhar para o lado esquerdo do sofá dá um sono inexplicável.', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Há uma pequena marca de giz quase apagada no braço do sofá: "Limite do território do Blue (Zack não pisar com bota de neve)."', voice: 'narrator' },
        { text: '* Há três marcas de bota exatamente em cima da linha.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
  ],

  // === TORIEL (Ruins Home — warmth, humor & quiet care) ===
  inspect_stove: [
    {
      minVisit: 2,
      lines: [
        { text: '* Na lateral do fogão há um caderninho cheio de anotações cuidadosas: "Receita da Torta — testar versão menos crocante para visitas nervosas".', voice: 'narrator' },
        { text: '* Uma linha bem pequena no rodapé diz: "...e lembrar de carregar o celular antes que o sinal suma."', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Você conta quatro cronômetros de cozinha diferentes alinhados perfeitamente. Um deles está marcando 00:00 há meses.', voice: 'narrator' },
        { text: '* Toriel realmente leva torta a sério.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 2,
      routes: ['genocide'],
      lines: [
        { text: '* O fogão está completamente frio.', voice: 'narrator' },
        { text: '* O cheiro de doce já quase sumiu do ar.', voice: 'narrator' },
      ],
    },
  ],

  inspect_fridge: [
    {
      minVisit: 2,
      lines: [
        { text: '* Preso na porta da geladeira há um imã em formato de flor dourada segurando um bilhete: "Comer devagar. Não correr nos corredores. Não adotar cada sapo."', voice: 'narrator' },
        { text: '* Alguém desenhou uma pequena carinha triste ao lado do último item.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* No fundo há um pote com uma etiqueta muito formal: "EXPERIÊNCIA: Geleia de Caracol? (NÃO SERVIR PARA CRIANÇAS)".', voice: 'narrator' },
      ],
      sting: 'mystery',
    },
  ],

  inspect_home_mirror: [
    {
      minVisit: 2,
      routes: ['pacifist'],
      lines: [
        { text: '* Você faz uma pose heróica no espelho.', voice: 'narrator' },
        { text: '* Seu reflexo pisca com a confiança de alguém que provavelmente ainda vai tropeçar no próximo tapete.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 2,
      routes: ['neutral'],
      lines: [
        { text: '* Você olha com calma para o espelho.', voice: 'narrator' },
        { text: '* Entre o que você evitou e o que enfrentou, ainda dá para reconhecer quem começou essa caminhada.', voice: 'narrator' },
      ],
    },
    {
      minVisit: 2,
      routes: ['genocide'],
      lines: [
        { text: '* O vidro parece mais escuro do que deveria.', voice: 'narrator' },
        { text: '* Você não perde tempo fazendo poses.', voice: 'narrator' },
      ],
    },
  ],

  // === UNDYNE & BLUE (Waterfall — Undyne's house!) ===
  wf_undyne_house_couch: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você aperta o assento do sofá. Ele não afunda nem um milímetro.', voice: 'narrator' },
        { text: '* Um bilhetinho escondido na costura diz em letra apressada: "Blue, para de reclamar, sofá mole destrói a coluna de um guerreiro!! — Undyne"', voice: 'narrator' },
        { text: '* Logo abaixo, em letra minúscula: "eu trouxe uma almofada mesmo assim. — B."', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Você repara em um par de marcas no chão indicando que Undyne provavelmente arrasta esse sofá para "aquecer o braço" antes do almoço.', voice: 'narrator' },
      ],
    },
  ],

  wf_undyne_house_bed: [
    {
      minVisit: 2,
      lines: [
        { text: '* Entre os travesseiros tem um pôster enrolado e um desenho feito à mão pelo Monster Kid com cinco pontos de exclamação em cada lado.', voice: 'narrator' },
        { text: '* Ela guardou o desenho com muito cuidado.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  // === NAPSTABLOOK (Quiet musical charm!) ===
  inspect_ghost_mailbox: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você espreita o verso do bilhete: "p.s.: se tiver carta de cobrança ou fã de baixo elétrico, pode deixar no tapete... oh... desculpa dar trabalho..."', voice: 'narrator' },
        { text: '* Parece que ele realmente se preocupou em pedir desculpa até pro carteiro.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Um envelope fino escapa meio centímetro da fresta: "Demo #4 — baixo triste para ouvir olhando para o teto".', voice: 'narrator' },
        { text: '* Você sente respeito imediato pela curadoria.', voice: 'narrator' },
      ],
    },
  ],

  // === OVERLOOK / QUIET EMOTIONAL CONTRAST ===
  inspect_overlook_bench: [
    {
      minVisit: 2,
      routes: ['pacifist'],
      lines: [
        { text: '* Você se senta por alguns segundos. O vento lá embaixo faz um som suave, quase como uma música antiga.', voice: 'narrator' },
        { text: '* Dá para entender por que tanta gente vinha aqui só para respirar um pouco.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 2,
      routes: ['neutral'],
      lines: [
        { text: '* O banco está silencioso.', voice: 'narrator' },
        { text: '* Olhando para as luzes distantes, cada escolha pequena até aqui parece um pouco mais pesada.', voice: 'narrator' },
      ],
    },
    {
      minVisit: 2,
      routes: ['genocide'],
      lines: [
        { text: '* Ninguém vem mais olhar as luzes.', voice: 'narrator' },
      ],
    },
  ],

  // === SNOWDIN / GRILLBY'S (Blue & Zack bonds in town) ===
  inspect_grillbys_ketchup: [
    {
      minVisit: 2,
      lines: [
        { text: '* Uma das garrafas está levemente torta. Você percebe um post-it colado atrás: "Se o Zack perguntar, isso é molho de tomate estratégico — B."', voice: 'narrator' },
        { text: '* Grillby parece não julgar ninguém. Principalmente a conta aberta do Blue.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Você conta onze garrafas cheias e uma perfeitamente vazia com um canudinho azul dentro.', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
    {
      minVisit: 2,
      routes: ['genocide'],
      lines: [
        { text: '* As garrafas continuam alinhadas na prateleira.', voice: 'narrator' },
        { text: '* O balcão do lado esquerdo está vazio.', voice: 'narrator' },
      ],
    },
  ],

  inspect_town_mitten_box: [
    {
      minVisit: 2,
      lines: [
        { text: '* Lá no fundo da caixa tem uma luva tricotada com carinho demais e uma etiqueta: "Se achar meu irmão cochilando na neve, devolve junto — Zack."', voice: 'narrator' },
        { text: '* A receita de sopa continua com a mesma mancha suspeita de ketchup.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  inspect_zack_manual: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você folheia até o meio. Entre notas sobre "como apontar a lança dramaticamente", há um post-it na letra do Blue:', voice: 'narrator' },
        { text: '* "se ficar nervoso respira fundo. vc já manda muito bem. — b."', voice: 'narrator' },
        { text: '* Zack sublinhou esse post-it três vezes com caneta azul brilhante.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Na última página existe uma lista de metas: "1. Virar capitão! 2. Aprender a fazer macarrão sem incendiar o fogão! 3. Fazer o Blue rir de verdade pelo menos uma vez por dia."', voice: 'narrator' },
        { text: '* O item 3 está marcado com três estrelas douradas.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  // === WATERFALL (Undyne, Blue & Zack Trio) ===
  inspect_undyne_cooking_pot: [
    {
      minVisit: 2,
      lines: [
        { text: '* Presa na tampa há uma plaquinha de alerta escrita pela própria Undyne: "INGREDIENTE SECRETO = DETERMINAÇÃO (e talvez páprica demais)."', voice: 'narrator' },
        { text: '* O cabo da colher de pau está misteriosamente partido ao meio.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* No fundo do armário vizinho há uma latinha de macarrão instantâneo escondida, com um bilhete do Blue: "plano B caso a panela vença a luta".', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
  ],

  inspect_undyne_brothers_photo: [
    {
      minVisit: 2,
      lines: [
        { text: '* Olhando no verso da moldura, tem a data e uma anotação da Undyne: "DIA EM QUE ESSES DOIS VIRARAM MINHA EQUIPE FAVORITA!"', voice: 'narrator' },
        { text: '* Mais abaixo, em tinta quase apagada: "ninguém conta pro zack que eu chorei na volta — u."', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  // === HOTLAND / ALPHYS'S LAB ===
  inspect_lab_manga: [
    {
      minVisit: 2,
      lines: [
        { text: '* O volume 2 de "Mew Mew Kissy Cutie" continua rigidamente virado para a parede.', voice: 'narrator' },
        { text: '* Um post-it tremido na lombada avisa: "P-por favor não pergunte a minha opinião sobre a sequência. A gente fica aqui até amanhã."', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
  ],

  inspect_lab_ramen: [
    {
      minVisit: 2,
      lines: [
        { text: '* Na base da torre há um pote com uma etiqueta: "Jantar científico — sabor: prazo de entrega vencendo às 3 da manhã".', voice: 'narrator' },
        { text: '* Estranhamente, cheira a queijo quente.', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
  ],

  inspect_alphys_note: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você vira o bilhete amarelo. Atrás tem um pequeno rabisco de três amigos — uma lança, um laço e um copo de chá — desenhado com cuidado.', voice: 'narrator' },
        { text: '* Alphys se preocupa demais, mas ela nunca esquece de quem gosta.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  inspect_lab_tea_mug: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você nota que há uma resposta minúscula dobrada embaixo da caneca, na letra da Alphys:', voice: 'narrator' },
        { text: '* "O-obrigada, Blue!! Mas você também devia dormir antes das quatro da manhã!!"', voice: 'narrator' },
        { text: '* Parece uma guerra silenciosa de gentileza entre os dois.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  // === NEW HOME (Quiet emotional echo of Toriel & Asgore) ===
  inspect_asgore_fireplace: [
    {
      minVisit: 2,
      routes: ['pacifist', 'neutral'],
      lines: [
        { text: '* Você repara nas duas marcas diferentes nas pedras do chão — o mesmo tamanho, o mesmo calor que um dia existiu em dois lares separados.', voice: 'narrator' },
        { text: '* Até o silêncio aqui parece lembrar de uma xícara de chá quente.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
    {
      minVisit: 2,
      routes: ['genocide'],
      lines: [
        { text: '* Cinzas frias. Nem o eco do passado responde.', voice: 'narrator' },
      ],
    },
  ],
};
