/**
 * Object & environment reactions for Shatteredtale's expanded Chara system.
 * Grounded in real `onInteractId` values from the base game — Chara offers opinions,
 * dry humor, sarcasm, curiosity, or sudden vulnerability instead of flat descriptions.
 */
import type { CharaLineSpec, CharaRoute } from './types';

export const OBJECT_REACTIONS: Record<string, CharaLineSpec[]> = {
  // === ESPELHOS (Clássico R&Y / reflexão emocional) ===
  inspect_home_mirror: [
    { id: 'obj_hm_p', routes: ['pacifist', 'neutral'], lines: [{ t: '* Apesar de tudo... ainda somos nós.', m: 'soft' }, { t: '* ...Não fica me encarando pelo vidro, é esquisito.', m: 'blush' }] },
    { id: 'obj_hm_g', routes: ['genocide'], lines: [{ t: '* Sou eu, Chara.', m: 'cold' }, { t: '* Satisfeito com o reflexo?', m: 'cold' }] },
    { id: 'obj_hm_ab', routes: ['aborted_genocide'], lines: [{ t: '* Você olha pro espelho e ainda tenta descobrir qual versão de nós tá ganhando.', m: 'glitch', gl: true }] },
  ],
  inspect_mylady_hall_mirror: [
    { id: 'obj_mm_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Que espelho limpo. Dá até pra ver minha falta de sono espiritual.', m: 'amused' }] },
    { id: 'obj_mm_g', routes: ['genocide'], lines: [{ t: '* Nem na casa dela o reflexo muda.', m: 'cold' }] },
  ],

  // === COMIDA, COZINHA & CHOCOLATE ===
  inspect_stove: [
    { id: 'obj_stove_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Fogão limpo demais. Ou Toriel é impecável ou ela usa magia pra lavar louça.', m: 'curious' }, { t: '* Se for magia, me ensina.', m: 'amused' }] },
  ],
  inspect_fridge: [
    { id: 'obj_fridge_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Abriu a geladeira sem motivo pela terceira vez. Clássico comportamento humano.', m: 'tired' }, { t: '* Ainda não tem barra de chocolate lá dentro.', m: 'annoyed' }] },
  ],
  inspect_kitchen_pantry: [
    { id: 'obj_pantry_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Caramelo, canela, farinha... nada de cacau. Um crime silencioso.', m: 'annoyed' }] },
  ],
  inspect_pie_table: [
    { id: 'obj_pie_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Cheiro de torta recém-assada. Mesmo sem estômago, isso dói um pouco.', m: 'soft' }] },
  ],
  inspect_grillbys_ketchup: [
    { id: 'obj_ketchup_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Não. NÃO. Se você beber ketchup puro, eu vou morar na cabeça do Froggit.', m: 'annoyed' }] },
  ],
  inspect_grillbys_menu: [
    { id: 'obj_gmenu_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Hambúrguer, batata frita, e zero sobremesa decente. O verdadeiro chefe final.', m: 'smug' }] },
  ],
  inspect_lab_ramen: [
    { id: 'obj_ramen_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Miojo vencido do lado de equipamento quântico. Ciência de ponta.', m: 'amused' }] },
  ],
  inspect_lab_tea_mug: [
    { id: 'obj_ltea_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma caneca fria que alguém jurou "já volto pra terminar" há duas horas.', m: 'tired' }] },
  ],
  inspect_lab_fridge: [
    { id: 'obj_lfridge_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Ou tem refrigerante ou tem um experimento que morde. Boa sorte.', m: 'smug' }] },
  ],
  inspect_house_fridge: [
    { id: 'obj_hfridge_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Potes de macarrão etiquetados com letra gigante pelo Zack e zero verduras.', m: 'amused' }] },
  ],
  inspect_napsta_fridge: [
    { id: 'obj_nfridge_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Sanduíche fantasma. Técnico demais pra mim — você atravessa a mordida?', m: 'curious' }] },
  ],
  wf_undyne_house_fridge: [
    { id: 'obj_ufridge_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Ela provavelmente abre essa geladeira dando um chute giratório.', m: 'amused' }] },
  ],
  inspect_vegetoid_soup: [
    { id: 'obj_vsoup_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Sopa de vegetais feita por um vegetal. Não vou perguntar sobre a árvore genealógica.', m: 'surprised' }] },
  ],
  hl_art_snack: [
    { id: 'obj_artsnack_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Lanche no clube de arte. Finalmente alguém que entende processo criativo.', m: 'soft' }] },
  ],
  hl_blue_cookie_stand: [
    { id: 'obj_bcookie_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Biscoitos do Blue. Aposto que metade do lucro vai pra pagar a conta do Grillby\'s.', m: 'smug' }] },
  ],

  // === PROPS ENGRAÇADOS, ESQUISITOS & COLECIONÁVEIS ===
  inspect_house_pet_rock: [
    { id: 'obj_rock_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Essa pedra recebe mais carinho que 90% dos humanos. Ela tem o meu respeito.', m: 'smug' }] },
  ],
  inspect_toriel_cactus: [
    { id: 'obj_cactus_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O cacto tsundere das Ruínas. Claramente o parente mais próximo da minha personalidade.', m: 'amused' }] },
  ],
  inspect_snowdin_twig: [
    { id: 'obj_twig_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um galho grosso demais pra quebrar... e que mesmo assim some quando você pisca.', m: 'curious' }] },
  ],
  inspect_town_mitten_box: [
    { id: 'obj_mitten_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma caixa de luvas perdidas. Ninguém nunca acha o par certo, né?', m: 'soft' }] },
  ],
  inspect_holiday_tree: [
    { id: 'obj_tree_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Eles comemoram feriados mesmo sem ver sol nem neve de verdade. Acho fofo. Não espalha.', m: 'blush' }] },
  ],
  inspect_greater_polish: [
    { id: 'obj_polish_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Brilho de armadura premium. Prioridades de cachorro da Guarda Real.', m: 'amused' }] },
  ],
  grillbys_jukebox: [
    { id: 'obj_juke_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Coloca uma música calma aí... se tocar pop agudo, eu tampo seus ouvidos.', m: 'annoyed' }] },
  ],
  inspect_lab_manga: [
    { id: 'obj_manga_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* A ciência inteira do subsolo parada no capítulo 14 porque "preciso reler esse arco".', m: 'amused' }] },
  ],
  inspect_spider_jar: [
    { id: 'obj_spider_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um pote de doação que olha de volta com cinco olhos. Nem pisca.', m: 'surprised' }] },
  ],
  inspect_napsta_space_poster: [
    { id: 'obj_space_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Estrelas desenhadas em papel barato. Às vezes basta isso pra aguentar o escuro.', m: 'soft' }] },
  ],
  inspect_temmie_museum: [
    { id: 'obj_temmus_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* "Obra de arte". Meu lado crítico tá chorando; meu lado humorístico tá aplaudindo.', m: 'amused' }] },
  ],
  inspect_moldsmal_vinyl: [
    { id: 'obj_vinyl_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Disco de vinil de uma gelatina. Eu já não questiono mais nada neste subsolo.', m: 'tired' }] },
  ],
  inspect_wf_piano_statue: [
    { id: 'obj_piano_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um guarda-chuva resolve tanta coisa simples... pena que humanos sempre complicam.', m: 'soft' }] },
  ],
  inspect_mtt_fountain: [
    { id: 'obj_mttf_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma fonte dourada com o rosto dele. Sutilidade claramente nunca foi instalada no firmware.', m: 'smug' }] },
  ],
  inspect_toy_chest: [
    { id: 'obj_toy_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Cheio de brinquedos antigos. ...Não vou mexer. Alguns dias é melhor deixar quieto.', m: 'silent' }] },
  ],

  // === OBJETOS DE HISTÓRIA, LORE & EMOÇÃO ===
  inspect_toriel_diary: [
    { id: 'obj_tdiary_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Tanta piada ruim de caracol... e ela ri de todas sozinha.', m: 'soft' }, { t: '* ...Você é uma boa companhia pra ela.', m: 'blush' }] },
  ],
  inspect_toriel_family_frame: [
    { id: 'obj_tframe_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* ...Vamos passar pro próximo objeto. Por favor.', m: 'silent' }] },
    { id: 'obj_tframe_g', routes: ['genocide'], lines: [{ t: '* Não importa o que havia nessa foto. Não mais.', m: 'cold' }] },
  ],
  inspect_undyne_brothers_photo: [
    { id: 'obj_ubp_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Blue, Zack e Undyne numa foto toda torta. Aposto que o Zack deu três gritos de pose antes do flash.', m: 'soft' }] },
  ],
  inspect_king_throne: [
    { id: 'obj_throne_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um trono grande coberto por um pano pesado. Parece menos confortável do que todo mundo imagina.', m: 'neutral' }] },
  ],
  inspect_the_barrier: [
    { id: 'obj_barrier_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Brilho branco que parece não acabar. Tão perto da superfície... e tão longe.', m: 'silent' }] },
  ],
  inspect_soul_capsules: [
    { id: 'obj_capsules_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Seis recipientes cheios de silêncio. Não faz piada aqui.', m: 'cold' }] },
  ],
  inspect_true_lab_dt_logs: [
    { id: 'obj_dtlog_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* "Determinação". Uma palavra bonita pra descrever um acidente que ninguém teve coragem de parar.', m: 'cold' }] },
  ],
  inspect_true_lab_tapes: [
    { id: 'obj_tapes_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Fitas de vídeo velhas... a voz no áudio não é algo que eu precisava ouvir de novo.', m: 'silent' }] },
  ],
  inspect_true_lab_flowey_log: [
    { id: 'obj_flog_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* "A flor sumiu." ...Ah, Asriel. Olha no que você se meteu.', m: 'glitch', gl: true }] },
  ],
  inspect_true_lab_final_log: [
    { id: 'obj_finlog_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Pelo menos ela parou de esconder. Mentira bonita continua apodrecendo por dentro.', m: 'neutral' }] },
  ],
  inspect_tl_secret_console: [
    { id: 'obj_tlcon_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um console que ninguém devia ligar sem ler o manual. Então claro que você vai apertar.', m: 'smug' }] },
  ],
  inspect_limbo_chess: [
    { id: 'obj_lchess_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um jogo onde as peças lembram das partidas anteriores... meio familiar, não acha?', m: 'glitch', gl: true }] },
  ],
  inspect_limbo_exit_door: [
    { id: 'obj_ldoor_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Essa porta não leva pra onde você imagina. Mas você nunca me escuta mesmo.', m: 'annoyed' }] },
  ],
  inspect_nh_lib_war: [
    { id: 'obj_nhwar_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Guerra antiga. Os humanos escreveram metade; o medo escreveu o resto.', m: 'cold' }] },
  ],
  inspect_nh_lib_letters: [
    { id: 'obj_nhlet_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Cartas nunca enviadas. O tipo mais pesado de papel que existe.', m: 'soft' }] },
  ],
  inspect_zack_manual: [
    { id: 'obj_zman_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* "Passo 1: Tenha pose épica. Passo 2: Grite o nome do ataque." Literalmente o Zack em forma de livro.', m: 'amused' }] },
  ],
  inspect_house_couch: [
    { id: 'obj_hcouch_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um sofá que já viu mais sonecas do Blue do que histórias do subsolo inteiro.', m: 'amused' }] },
  ],
  inspect_wf_crystal: [
    { id: 'obj_wfcrys_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Pedra brilhando no escuro. A versão subterrânea de uma lâmpada noturna.', m: 'soft' }] },
  ],
};

/**
 * Category-aware fallback reactions when an interacted object doesn't have a custom entry.
 * Returns null frequently on mundane objects so Chara doesn't spam after every click.
 */
export function getCategoryObjectReaction(
  onInteractId: string,
  route: CharaRoute,
): CharaLineSpec | null {
  if (!onInteractId) return null;

  if (onInteractId.includes('crack')) {
    return {
      id: `cat_crack_${onInteractId}`,
      lines: [
        route === 'genocide'
          ? { t: '* Mais uma fenda. O mundo mal aguenta ficar inteiro perto de você.', m: 'glitch', gl: true }
          : { t: '* Outra rachadura fora do lugar... não gosto de como esse brilho parece piscar de volta.', m: 'glitch', gl: true },
      ],
    };
  }
  if (onInteractId.startsWith('echo_')) {
    return {
      id: `cat_echo_${onInteractId}`,
      lines: [
        { t: '* Uma flor que guarda vozes antigas. Meio bonito, meio triste.', m: 'soft' },
      ],
    };
  }
  if (onInteractId.startsWith('sign_') || onInteractId.endsWith('_sign')) {
    return {
      id: `cat_sign_${onInteractId}`,
      lines: [
        { t: '* Ler placas? Que milagre! Normalmente você só aperta botão e corre.', m: 'smug' },
      ],
    };
  }
  if (onInteractId.startsWith('lib_book_') || onInteractId.includes('books')) {
    return {
      id: `cat_book_${onInteractId}`,
      lines: [
        { t: '* Conhecimento grátis. Aproveita — é a única coisa que ninguém cobra ouro aqui embaixo.', m: 'amused' },
      ],
    };
  }
  if (onInteractId.includes('bed')) {
    return {
      id: `cat_bed_${onInteractId}`,
      lines: [
        { t: '* Você realmente avalia todas as camas do subsolo como se fosse crítico de hotel.', m: 'tired' },
      ],
    };
  }
  if (onInteractId.includes('sink') || onInteractId.includes('tub')) {
    return {
      id: `cat_water_${onInteractId}`,
      lines: [
        { t: '* Uma pia. Fascinante. Próxima parada: inspecionar o rodapé.', m: 'annoyed' },
      ],
    };
  }
  if (onInteractId.includes('switch') || onInteractId.includes('lever') || onInteractId.includes('valve') || onInteractId.includes('console')) {
    return {
      id: `cat_mech_${onInteractId}`,
      lines: [
        { t: '* Apertou sem ler o aviso de novo, né? Admiro a coragem.', m: 'smug' },
      ],
    };
  }
  if (onInteractId.includes('painting') || onInteractId.includes('photo') || onInteractId.includes('frame') || onInteractId.includes('sculpture')) {
    return {
      id: `cat_art_${onInteractId}`,
      lines: [
        { t: '* Nota artística: melhor que a minha letra, pior que um tablet de chocolate.', m: 'amused' },
      ],
    };
  }
  if (onInteractId.includes('window')) {
    return {
      id: `cat_win_${onInteractId}`,
      lines: [
        { t: '* Uma vista excelente de pedra iluminada. Maravilhoso.', m: 'tired' },
      ],
    };
  }
  return null;
}
