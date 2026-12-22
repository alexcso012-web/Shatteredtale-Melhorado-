/**
 * Undertale-inspired comedic timing, escalating prop inspections, and running gags
 * tailored specifically to Shatteredtale's world and cast.
 *
 * SAFETY CONTRACT:
 * - Strictly additive on repeat visits (`visitCount >= 2`).
 * - Never touches puzzles, shops, cookies, bosses, My Lady house, or secret cat.
 */
import type { CharmEntry } from './types';

export const HUMOR_EVENTS: Readonly<Record<string, readonly CharmEntry[]>> = {
  // === RUINS ===
  sign_ruins_entrance: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você lê as letras miúdas no rodapé da placa.', voice: 'narrator' },
        { text: '* "...Mas se caminhar sozinho, pelo menos use um agasalho e não toque nos botões suspeitos."', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Há ainda mais letras miúdas atrás da placa.', voice: 'narrator' },
        { text: '* "Parabéns por checar uma placa três vezes. Isso oficialmente não desbloqueia nenhum tesouro."', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
  ],

  inspect_bookshelf: [
    {
      minVisit: 2,
      lines: [
        { text: '* Entre os livros sérios você encontra um folheto fininho: "Guia de 7 Passos para Convencer um Sapo a Usar Gravata".', voice: 'narrator' },
        { text: '* O Passo 1 diz apenas: "Peça com educação." Os outros seis passos estão rasgados.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Você puxa outro volume aleatório. É um tratado inteiro sobre "Por que Pisar em Folhas Secas é um Fenômeno Terapêutico".', voice: 'narrator' },
        { text: '* Há 412 páginas. Todas apenas dizem "crec".', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
  ],

  inspect_froggit_notes: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você nota um item #4 rabiscado bem lá embaixo no quadro do Froggit:', voice: 'narrator' },
        { text: '* "4. Parar de elogiar a postura de pedras. Elas nunca retribuem."', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Alguém colou um post-it minúsculo respondendo ao item #4: "(...desculpa, eu só sou quieta — pedra)".', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  inspect_loox_books: [
    {
      minVisit: 2,
      lines: [
        { text: '* Na estante de etiqueta há uma continuação recém-lançada:', voice: 'narrator' },
        { text: '* "Como Olhar Para o Nada com Sofisticação Quando Você Esqueceu Por Que Entrou na Sala".', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Dentro do livro há um marcador de página de ouro falso escrito: "Você está lendo bem. Parabéns."', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  inspect_vila_bench: [
    {
      minVisit: 2,
      lines: [
        { text: '* Alguém gravou um recado muito educado no canto do banco: "Assento reservado para quem parou só para ouvir a música."', voice: 'narrator' },
        { text: '* Você aprecia a consideração.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  inspect_crack_echo_note: [
    {
      minVisit: 2,
      lines: [
        { text: '* Olhando de pertinho, o bilhete tem uma nota extra bem torta no verso:', voice: 'narrator' },
        { text: '* "Aviso técnico: não confunda eco misterioso com alguém resmungando na cozinha."', voice: 'narrator' },
      ],
      sting: 'mystery',
    },
  ],

  inspect_whimsun_books: [
    {
      minVisit: 2,
      lines: [
        { text: '* Um título minúsculo no topo da pilha diz: "Manual de Desculpas Preventivas — Edição de Bolso (3 Volumes)".', voice: 'narrator' },
        { text: '* O Prefácio começa pedindo desculpa por ter um prefácio.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
  ],

  inspect_vegetoid_planter: [
    {
      minVisit: 2,
      lines: [
        { text: '* Uma plaquinha fincada na terra anuncia: "Horta Livre de Sarcasmo (exceto às terças)."', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
  ],

  inspect_bedroom_crayons: [
    {
      minVisit: 2,
      lines: [
        { text: '* Quase todos os giz de cera estão novinhos, menos o amarelo — usado até virar um coto minúsculo.', voice: 'narrator' },
        { text: '* Você suspeita fortemente de desenhos de flores e tortas.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  inspect_home_lamp: [
    {
      minVisit: 2,
      lines: [
        { text: '* A lâmpada tem um brilho acolhedor e perfeitamente conveniente.', voice: 'narrator' },
        { text: '* Não, ela não é uma lâmpada convenientemente formatada. Só é muito bem construída.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
  ],

  inspect_sink: [
    {
      minVisit: 2,
      lines: [
        { text: '* Você abre a torneira só um tiquinho. Sai água limpa e um respingo direto na manga.', voice: 'narrator' },
        { text: '* Vitória moral da pia.', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
  ],

  inspect_pie_table: [
    {
      minVisit: 2,
      routes: ['pacifist'],
      lines: [
        { text: '* As migalhas sobre a mesa parecem formar um pequeno rosto satisfeito.', voice: 'narrator' },
        { text: '* Provavelmente é só fome sua.', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
  ],

  inspect_start_flowers: [
    {
      minVisit: 2,
      routes: ['pacifist'],
      lines: [
        { text: '* As pétalas douradas continuam macias o bastante para amortecer uma queda épica — ou uma soneca muito irresponsável.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],

  inspect_grillbys_menu: [
    {
      minVisit: 2,
      lines: [
        { text: '* No verso do cardápio há uma linha bem apagada: "Fiado do Blue: se você conseguir ler este número, favor chamar um matemático."', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* Alguém adicionou à mão com caneta azul: "Relaxa, eu pago com piadas. Câmbio 100% justo."', voice: 'narrator' },
      ],
      sting: 'trombone',
    },
  ],

  inspect_undyne_training_dummy: [
    {
      minVisit: 2,
      lines: [
        { text: '* Atrás do bilhete "NÃO BATA FRACO!" existe uma segunda folha: "E SE ERRAR, GRITE MAIS ALTO QUE NINGUÉM PERCEBE!!"', voice: 'narrator' },
      ],
      sting: 'ba_dum',
    },
    {
      minVisit: 3,
      lines: [
        { text: '* O boneco de treino está levemente torto, mas mantém uma postura heroica impressionante. Zack ficaria orgulhoso.', voice: 'narrator' },
      ],
      sting: 'sparkle',
    },
  ],
};

/**
 * Safety blacklist: these event IDs handle puzzles, shops, cookies, My Lady house,
 * route gates, bosses, or the secret Black Cat — we NEVER override or delay them.
 */
export const BLOCKED_CHARM_PREFIXES: readonly string[] = [
  'hl_blue_cookie',
  'hl_cookie_',
  'hl_foundry_',
  'hl_research_',
  'hl_date_',
  'zp_',
  'wf_uh_start_',
  'wf_chase_',
  'ferry_',
  'nh_story_',
  'talk_mylady',
  'inspect_mylady_',
  'black_cat',
  'shop_',
  'save_',
];

export function isCharmSafeEventId(eventId: string): boolean {
  if (!eventId) return false;
  return !BLOCKED_CHARM_PREFIXES.some((prefix) => eventId.startsWith(prefix));
}
