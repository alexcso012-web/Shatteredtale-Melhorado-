/**
 * Room-by-room Chara dialogue banks — Part 2 (Waterfall, Hotland, CORE, True Lab, New Home, Endings, Gaster Limbo).
 * Original Shatteredtale writing covering EVERY remaining overworld room so all 146/146 rooms have tailored commentary.
 */
import type { CharaLineSpec } from './types';

export const ROOM_DIALOGUES_PART2: Record<string, CharaLineSpec[]> = {
  // === WATERFALL ===
  waterfall_entry: [
    { id: 'wfe_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Água escorrendo por todo lado e flores que repetem o que ouvem.', m: 'curious' }, { t: '* Não conta segredo perto delas. Elas são fofoqueiras por natureza.', m: 'amused' }] },
    { id: 'wfe_geno', routes: ['genocide'], lines: [{ t: '* As flores do eco só repetem silêncio agora.', m: 'cold' }] },
  ],
  waterfall_caverns: [
    { id: 'wfc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Pedras brilhando no teto como se o subsolo estivesse fingindo ter estrelas.', m: 'soft' }, { t: '* Quase funciona.', m: 'silent' }] },
  ],
  waterfall_gerson_shop: [
    { id: 'wfgs_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma tartaruga que sobreviveu a uma guerra inteira e agora vende quinquilharias no escuro.', m: 'curious' }, { t: '* Honestamente, esse cara sabe das coisas. Vale a pena ouvir.', m: 'soft' }] },
  ],
  waterfall_temmie_village: [
    { id: 'wftv_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Meu cérebro acabou de perder dez pontos de gramática só de entrar aqui.', m: 'tired' }, { t: '* ...Mas admite, o museu é hilário.', m: 'amused' }] },
    { id: 'wftv_2', routes: ['pacifist', 'neutral'], lines: [{ t: '* Se você pagar a faculdade da Temmie antes de me pagar um chocolate, a gente vai conversar sério.', m: 'annoyed' }] },
  ],
  waterfall_bridge_seeds: [
    { id: 'wfbs_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Alinhar sementes flutuantes num rio escuro. O nível de paciência que isso exige não tá no meu contrato.', m: 'annoyed' }] },
  ],
  waterfall_tall_grass: [
    { id: 'wftg_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Juncal alto demais. Se a Undyne aparecer aqui em cima, respira baixo.', m: 'curious' }, { t: '* (Não que a armadura dela faça barulho de aço ou nada assim.)', m: 'smug' }] },
  ],
  waterfall_hub_crossroads: [
    { id: 'wfhc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Encruzilhada das águas. Quatro caminhos, uma placa e nenhuma seta que diga "aqui tem chocolate".', m: 'tired' }] },
  ],
  waterfall_wish_cavern: [
    { id: 'wfwc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um teto inteiro cheio de cristais que os monstros chamam de estrelas.', m: 'soft' }, { t: '* ...Às vezes eu fico sem graça do quanto eles tentam não perder a esperança.', m: 'silent' }] },
    {
      id: 'wfwc_choice',
      routes: ['pacifist', 'neutral'],
      lines: [{
        t: '* Vai pedir um desejo também?',
        m: 'curious',
        ch: [
          { l: 'Que todo mundo fique bem', r: [{ t: '* ...Bobo. Mas não é o pior desejo que eu já ouvi.', m: 'blush' }] },
          { l: 'Chocolate infinito', r: [{ t: '* Agora sim estamos usando magia do jeito certo.', m: 'smug' }] },
        ],
      }],
    },
  ],
  waterfall_piano_hall: [
    { id: 'wfph_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma estátua tomando chuva há anos, esperando alguém notar.', m: 'soft' }, { t: '* Se tocar a melodia certa, até a pedra agradece.', m: 'neutral' }] },
  ],
  waterfall_mystery_corridor: [
    { id: 'wfmc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O ar mudou. Tá cinza demais, quieto demais.', m: 'curious' }, { t: '* Não sei por quê, mas esse corredor me dá uma sensação... familiar.', m: 'glitch', gl: true }] },
  ],
  waterfall_garbage_shore: [
    { id: 'wfgs2_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Tudo o que a superfície joga fora acaba aqui embaixo.', m: 'neutral' }, { t: '* Meio deprimente pensar que um monte de tesouro aqui é só lixo esquecido lá em cima.', m: 'silent' }] },
  ],
  waterfall_crystal_puzzle: [
    { id: 'wfcp_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Cristais que ressoam com música. Bonito... só não erra a ordem ou vou rir do eco.', m: 'smug' }] },
  ],
  waterfall_quiet_bridge: [
    { id: 'wfqb_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Ponte do silêncio. Faz jus ao nome.', m: 'silent' }, { t: '* Se o Kid cair, você não vai ficar só olhando, vai?', m: 'neutral' }] },
  ],
  waterfall_undyne_peak: [
    { id: 'wfup_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Olha ela lá no topo. Postura dramática, lança brilhando, vento batendo sem motivo lógico.', m: 'amused' }, { t: '* Respeito o comprometimento com a entrada triunfal.', m: 'smug' }] },
    { id: 'wfup_geno', routes: ['genocide'], lines: [{ t: '* Ela não vai sair daqui viva se você continuar... e ela sabe disso.', m: 'cold' }, { t: '* Mas olha o olhar dela. Ela não tá nem um pouco com medo.', m: 'surprised' }] },
  ],
  waterfall_hotland_gate: [
    { id: 'wfhg_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um passo: caverna fria. Próximo passo: forno vulcânico.', m: 'annoyed' }, { t: '* Excelente planejamento urbano.', m: 'tired' }] },
  ],
  waterfall_echo_grotto: [
    { id: 'wfeg_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Gruta do Eco. O som volta tão limpo que dá até pra ouvir pensamentos antigos.', m: 'curious' }] },
  ],
  waterfall_shyren_stage: [
    { id: 'wfss_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma peixinha tímida fazendo show pra um público invisível.', m: 'soft' }, { t: '* Canta junto com ela. Não vou zombar. Hoje não.', m: 'amused' }] },
  ],
  waterfall_river_crossing: [
    { id: 'wfrc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Travessia do rio. Pelo menos aqui tem placa, banco e alguém que não cobra pedágio em almas.', m: 'neutral' }] },
  ],
  waterfall_mushroom_maze: [
    { id: 'wfmm_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Labirinto de cogumelos brilhantes. Se você pisar no mesmo apagado duas vezes, eu começo a cobrar consultoria.', m: 'amused' }] },
  ],
  waterfall_secret_chamber: [
    { id: 'wfsc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Atrás da cachoeira. Clássico de todo RPG — e você nem pensou duas vezes antes de checar.', m: 'smug' }] },
  ],
  waterfall_chase_crystals: [
    { id: 'wfcc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* CORRE! Eu comento sobre os cristais bonitos depois!', m: 'surprised' }] },
  ],
  waterfall_chase_platforms: [
    { id: 'wfcp2_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Essas tábuas aguentam menos que a sua paciência. Não para!', m: 'annoyed' }] },
  ],
  waterfall_chase_bridge: [
    { id: 'wfcb_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Lanças caindo do teto. Que recepção calorosa!', m: 'surprised' }] },
  ],
  waterfall_chase_ravine: [
    { id: 'wfcr_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Quase fora! Dá pra ver o calor de Hotland daqui — nunca pensei que ia torcer por um vulcão.', m: 'amused' }] },
  ],
  waterfall_blook_acres: [
    { id: 'wfba_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Blook Acres. Três placas, uma fazenda de caracóis e a casa mais melancólica do subsolo.', m: 'neutral' }] },
  ],
  waterfall_snail_farm: [
    { id: 'wfsf_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Corrida de caracóis. Torce pro mais lento — aposto que é o mais esperto.', m: 'amused' }] },
  ],
  waterfall_napsta_house: [
    { id: 'wfnh_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Pôster espacial, geladeira quase vazia e uma cama no chão.', m: 'soft' }, { t: '* Deitar no chão e fingir que é o universo inteiro? Honestamente, entendo.', m: 'blush' }] },
  ],
  waterfall_undyne_house: [
    { id: 'wfuh_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* A casa da Undyne parece um encontro entre um arsenal e um filme de ação.', m: 'amused' }] },
  ],
  waterfall_undyne_kitchen: [
    { id: 'wfuk_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Cozinhar macarrão usando uma lança mágica... é por isso que não temos seguro residencial aqui.', m: 'annoyed' }, { t: '* Se essa casa pegar fogo, eu vou dizer que avisei.', m: 'smug' }] },
  ],
  waterfall_undyne_dining: [
    { id: 'wfud_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma mesa de jantar que provavelmente já quebrou duas vezes por semana.', m: 'amused' }] },
  ],
  waterfall_undyne_bedroom: [
    { id: 'wfub_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Anotações pessoais, pôsteres e zero sutileza. A Undyne é a pessoa mais honesta do subsolo.', m: 'soft' }] },
  ],
  waterfall_undyne_training: [
    { id: 'wfut_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um boneco de treino com marcas de lança. Acho que ele não pediu revanche.', m: 'amused' }] },
  ],

  // === HOTLAND ===
  hotland_entry: [
    { id: 'hle_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Magma abaixo, metal acima, suor instantâneo. Meu lugar favorito no inferno.', m: 'tired' }] },
  ],
  hotland_lab: [
    { id: 'hll_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Monitores, miojo, mangá e zero organização. Alphys é praticamente uma universidade inteira em pânico.', m: 'amused' }, { t: '* Só... não abre o elevador dos fundos antes da hora.', m: 'neutral' }] },
  ],
  hotland_lab_annex: [
    { id: 'hlla_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Esse anexo tem cheiro de coisa que nunca devia ter sido medida.', m: 'curious' }, { t: '* "Determinação" escrita em frasco de vidro... dá até arrepio.', m: 'glitch', gl: true }] },
  ],
  hotland_vent_corridor: [
    { id: 'hlvc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Jatos de vapor e lasers. Quem projetou Hotland realmente odiava carteiro.', m: 'annoyed' }] },
  ],
  hotland_box_puzzle: [
    { id: 'hlbp_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um show de TV disfarçado de puzzle de caixas. Aquele robô adora câmera demais.', m: 'smug' }] },
  ],
  hotland_cooking_studio: [
    { id: 'hlcs_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Se Mettaton mandar você escalar uma torre pra pegar ingrediente, eu vou virar comentarista esportivo.', m: 'amused' }] },
  ],
  hotland_guards_bridge: [
    { id: 'hlgb_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Dois guardas em armadura pesada num vulcão, claramente tendo um momento romântico reprimido.', m: 'smug' }, { t: '* Dá uma forcinha pro clima, vai.', m: 'amused' }] },
  ],
  hotland_news_studio: [
    { id: 'hlns_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Estúdio de notícias com uma bomba em cada objeto. Jornalismo de alto impacto.', m: 'tired' }] },
  ],
  hotland_conveyor_puzzle: [
    { id: 'hlcp_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Esteiras rápidas. Se você cair na lava por preguiça de ler a seta, eu vou anotar no currículo.', m: 'smug' }] },
  ],
  hotland_muffet_lair: [
    { id: 'hlml_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Teias de aranha e preços absurdos de padaria. Capitalismo puro.', m: 'annoyed' }, { t: '* Mas olha, os doces têm aparência suspeitamente boa.', m: 'curious' }] },
  ],
  hotland_foundry_valves: [
    { id: 'hlfv_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Válvulas de pressão estalando. Tudo aqui parece a dois segundos de virar sauna mortal.', m: 'tired' }] },
  ],
  hotland_foundry_platforms: [
    { id: 'hlfp_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Plataformas suspensas sobre magma. Meu coração fantasma agradece.', m: 'neutral' }] },
  ],
  hotland_foundry_machines: [
    { id: 'hlfm_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Barulho industrial sem fim. Pelo menos ninguém me escuta reclamar.', m: 'amused' }] },
  ],
  hotland_transport_hub: [
    { id: 'hlth_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Central de transporte. Metade das rotas tá atrasada e a outra metade nem existe.', m: 'tired' }] },
  ],
  hotland_art_club: [
    { id: 'hlac_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um clube de arte no meio de um vulcão. Mina, Teo e Luma claramente têm mais foco que eu.', m: 'curious' }, { t: '* Quadros bonitos até. Quase dá vontade de desenhar um chocolate.', m: 'blush' }] },
  ],
  hotland_transport_crates: [
    { id: 'hltc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Caixas e placas. Dá vontade de perguntar se tem alguma coisa dentro além de burocracia.', m: 'annoyed' }] },
  ],
  hotland_transport_elevators: [
    { id: 'hlte_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Elevadores que economizam horas de caminhada. Melhor invenção de Hotland inteira.', m: 'amused' }] },
  ],
  hotland_market_district: [
    { id: 'hlmd_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Barraquinhas, chá e gente vendendo coisa superfaturada. Me sinto em casa.', m: 'smug' }] },
  ],
  hotland_research_wing: [
    { id: 'hlrw_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Setor de pesquisa abandonado. Os lugares abandonados sempre guardam as notas mais honestas.', m: 'curious' }] },
  ],
  hotland_blue_walk: [
    { id: 'hlbw_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O mirante vulcânico. Blue tá surpreendentemente quieto aqui...', m: 'curious' }, { t: '* Acho que até ele cansa de fazer piada de vez em quando.', m: 'soft' }] },
  ],
  hotland_energy_grid: [
    { id: 'hleg_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Fios, bobinas e luz neon. Se encostar onde não deve, seu cabelo fica igual ao do Zack.', m: 'amused' }] },
  ],
  hotland_musical_stage: [
    { id: 'hlms_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Holofotes e música dramática. Mettaton realmente não sabe o que é "discreto".', m: 'amused' }] },
  ],
  hotland_security_gauntlet: [
    { id: 'hlsg_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Segurança combinada. Todo mundo ama um corredor cheio de laser quando a gente só queria almoçar.', m: 'tired' }] },
  ],
  mtt_resort_lobby: [
    { id: 'mrl_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma fonte com a estátua de um robô no meio de um hotel de luxo. Sutil.', m: 'amused' }] },
  ],
  mtt_resort_alley: [
    { id: 'mra_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Bratty e Catty no beco, vendendo "tesouros" achados no lixo com sorriso comercial.', m: 'smug' }, { t: '* Empreendedorismo puro.', m: 'amused' }] },
  ],
  hotland_date_terrace: [
    { id: 'hldt_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Terraço estrelado em cima de lava. Romance e risco térmico na mesma vista.', m: 'amused' }] },
  ],

  // === CORE ===
  core_entrance: [
    { id: 'ce_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O átrio do CORE. Metal frio, luz neon e a sensação de que o final tá perto.', m: 'neutral' }] },
  ],
  core_branch_west: [
    { id: 'cbw_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Ala Oeste. Energia correndo pelas paredes como veias azuis.', m: 'curious' }] },
  ],
  core_branch_east: [
    { id: 'cbe_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Ala Leste. Espelhos metálicos demais — só não faz careta pra eles.', m: 'amused' }] },
  ],
  core_crossroads: [
    { id: 'ccr_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Caminho do Sábio de um lado, do Guerreiro do outro. Por que nunca tem o Caminho do Lanche?', m: 'tired' }] },
  ],
  core_sage_chamber: [
    { id: 'csc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um puzzle que testa cabeça. Eu até ia ajudar, mas é mais engraçado ver você pensar.', m: 'smug' }] },
  ],
  core_warrior_arena: [
    { id: 'cwa_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Passarela do Guerreiro. O nome já entrega que ninguém aqui veio bater papo.', m: 'neutral' }] },
  ],
  core_laser_bridge: [
    { id: 'clb_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Laranja mexe, azul para. Regra simples... que metade da humanidade erra no desespero.', m: 'smug' }] },
  ],
  core_puzzle_nexus: [
    { id: 'cpn_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Núcleo de Controle. Tudo aqui zune com energia velha e ideias ruins.', m: 'curious' }] },
  ],
  core_observatory: [
    { id: 'co_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Olha o tamanho desse lugar lá embaixo. E pensar que a gente só queria dar um passo depois do outro.', m: 'soft' }] },
  ],
  core_secret_vault: [
    { id: 'csv_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Cofre Científico Secreto. Claro que você destrancou. Nunca perde um prêmio escondido.', m: 'surprised' }] },
  ],
  core_cooling_duct: [
    { id: 'ccd_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Duto de resfriamento. Finalmente um canto onde eu não sinto minha alma derreter.', m: 'amused' }] },
  ],
  core_archive_room: [
    { id: 'car_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Arquivo científico. Registros demais... e alguns nomes apagados com força demais.', m: 'glitch', gl: true }] },
  ],
  core_final_corridor: [
    { id: 'cfc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O palco final do show. Cortinas vermelhas, audiência elétrica e drama máximo.', m: 'amused' }] },
    { id: 'cfc_geno', routes: ['genocide'], lines: [{ t: '* Ele não vai fugir. Quer uma última cena antes do corte.', m: 'cold' }] },
  ],
  hotland_end_threshold: [
    { id: 'het_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O elevador pra Capital. Tudo fica mais quieto daqui pra frente.', m: 'silent' }] },
  ],

  // === TRUE LAB ===
  true_lab_entry: [
    { id: 'tle_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O elevador desceu demais. Essa luz piscando não é um bom sinal.', m: 'curious' }, { t: '* ...Fica atento. Não gosto do cheiro desse lugar.', m: 'cold' }] },
  ],
  true_lab_sinks: [
    { id: 'tls_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Pias enferrujadas num corredor escuro. Dá pra sentir a culpa em cada registro.', m: 'silent' }] },
  ],
  true_lab_bedroom: [
    { id: 'tlb_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Camas demais. Nem todas parecem vazias.', m: 'cold' }, { t: '* Se quiser sair, eu não vou julgar. Mas acho que você não vai.', m: 'soft' }] },
  ],
  true_lab_corridor: [
    { id: 'tlc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Fitas antigas... registros de Determinação... a flor dourada que sumiu.', m: 'silent' }, { t: '* ...Algumas coisas que eu vivi também estão escritas nessas paredes.', m: 'soft' }] },
  ],
  true_lab_bath: [
    { id: 'tlba_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma banheira atrás da névoa. Nem me pergunta por que tem um diário aqui dentro.', m: 'annoyed' }] },
  ],
  true_lab_power: [
    { id: 'tlp_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O gerador. Quando a luz voltar, tudo o que estava escondido aqui vai aparecer junto.', m: 'curious' }, { t: '* ...Mesmo assim, tá na hora de encarar a verdade.', m: 'soft' }] },
  ],

  // === NEW HOME & FINAIS ===
  new_home_entry: [
    { id: 'nhe_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* A Capital. Cinzenta, enorme e silenciosa como uma lembrança que não envelhece.', m: 'silent' }] },
  ],
  new_home_garden_memory: [
    { id: 'nhgm_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* ...Eu lembro desse jardim. Cada flor. Cada tarde.', m: 'soft' }, { t: '* Não precisa dizer nada. Só caminha devagar.', m: 'silent' }] },
  ],
  new_home_house: [
    { id: 'nhh_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* É... praticamente igual à casa das Ruínas. Só que sem o cheiro de torta nova.', m: 'soft' }, { t: '* Estranho voltar aqui sabendo como a história termina.', m: 'silent' }] },
    { id: 'nhh_geno', routes: ['genocide'], lines: [{ t: '* O quarto. A cozinha. O mesmo silêncio.', m: 'cold' }, { t: '* ...Eu já disse tudo que precisava nesse lugar.', m: 'silent' }] },
  ],
  new_home_library: [
    { id: 'nhl_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Arquivo Real. Cartas, ciência, guerra e almas. Toda a dor do reino guardada em ordem alfabética.', m: 'neutral' }] },
  ],
  new_home_basement_coffins: [
    { id: 'nhbc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* ...O meu é o primeiro com o nome gravado.', m: 'silent' }, { t: '* Não, não é confortável ver. Vamos logo.', m: 'cold' }] },
    { id: 'nhbc_revisit', minVisitCount: 2, routes: ['pacifist', 'neutral'], lines: [{ t: '* Mesmo vazio, ainda pesa.', m: 'silent' }] },
  ],
  judgement_hall: [
    { id: 'jh_1', routes: ['pacifist'], lines: [{ t: '* Luz dourada nas janelas. É estranho passar por aqui sem sentir culpa.', m: 'soft' }, { t: '* ...Obrigado por ter feito diferente.', m: 'blush' }] },
    { id: 'jh_n', routes: ['neutral'], lines: [{ t: '* O Último Corredor. Blue sabe exatamente cada número que você carrega.', m: 'neutral' }, { t: '* Respira fundo antes de falar com ele.', m: 'curious' }] },
    { id: 'jh_geno', routes: ['genocide'], lines: [{ t: '* ...', m: 'silent' }, { t: '* Ele vai sorrir. Não cai nisso.', m: 'cold' }] },
  ],
  new_home_the_end: [
    { id: 'nhte_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O fim do corredor. Tudo que veio antes desemboca aqui.', m: 'silent' }] },
  ],
  throne_room: [
    { id: 'tr_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Flores douradas sob o trono. Um rei que nunca quis ser vilão.', m: 'soft' }, { t: '* Ainda assim, decisões têm peso. Faz a sua.', m: 'neutral' }] },
    { id: 'tr_geno', routes: ['genocide'], lines: [{ t: '* Ele ainda pergunta se queremos chá.', m: 'cold' }] },
  ],
  barrier_room: [
    { id: 'br_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* A Barreira. Sete almas entre o escuro e o céu.', m: 'silent' }, { t: '* Chega perto... dá pra quase ouvir o vento lá fora.', m: 'soft' }] },
  ],
  surface_overlook: [
    { id: 'so_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* O pôr do sol. Fazia tanto tempo que eu esqueci como o céu é laranja de verdade.', m: 'soft' }, { t: '* ...Aproveita. Você conquistou cada segundo disso.', m: 'blush' }] },
  ],

  // === LIMBO DO CÓDIGO ===
  gaster_limbo: [
    { id: 'gl_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Não devíamos estar aqui. As letras nesse lugar nem pertencem à nossa fonte.', m: 'glitch', gl: true }, { t: '* Ele observa... mas não deixa ele falar por nós.', m: 'cold' }] },
    { id: 'gl_2', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um tabuleiro de xadrez no meio do nada. Só falta o dono aparecer com uma piada cósmica.', m: 'annoyed' }] },
    { id: 'gl_geno', routes: ['genocide'], lines: [{ t: '* Até quem vive fora do código tá curioso pra ver até onde você vai.', m: 'glitch', gl: true }] },
  ],

  // === EXPANSÃO DE MUNDO (7 NOVAS SALAS) ===
  ruins_bell_tower: [
    { id: 'rbt_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um campanário escondido debaixo da Praça das Folhas. Só falta o sino saber afinar.', m: 'amused' }, { t: '* Bate nele só pra eu ver se os Froggits reclamam.', m: 'smug' }] },
    { id: 'rbt_g', routes: ['genocide'], lines: [{ t: '* O sino rachado combina com o silêncio daqui.', m: 'cold' }] },
  ],
  toriel_home_sunroom: [
    { id: 'ths_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Uma estufa de chá escondida atrás do jardim. Toriel realmente construiu paz dentro da pedra.', m: 'soft' }, { t: '* Cheira a hortelã, papel antigo e zero pressa.', m: 'blush' }] },
    { id: 'ths_g', routes: ['genocide'], lines: [{ t: '* Chá frio. Lugar vazio.', m: 'cold' }] },
  ],
  snowdin_hot_cocoa_hut: [
    { id: 'shch_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* FINALMENTE! Uma cabana inteira dedicada a chocolate quente!', m: 'surprised' }, { t: '* Esquece o resto da aventura. A gente mora aqui agora.', m: 'smug' }] },
    { id: 'shch_g', routes: ['genocide'], lines: [{ t: '* Nem o cheiro de chocolate ficou aqui.', m: 'cold' }] },
  ],
  waterfall_lantern_cove: [
    { id: 'wflc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Lanternas azuis flutuando num lago escondido... ok, dessa vez até eu fiquei sem piada.', m: 'soft' }, { t: '* Só aproveita um segundo.', m: 'silent' }] },
    { id: 'wflc_g', routes: ['genocide'], lines: [{ t: '* As lanternas parecem pequenas demais pra esse escuro.', m: 'cold' }] },
  ],
  hotland_observation_deck: [
    { id: 'hlod_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Um deck panorâmico sobre um rio de lava. Engenharia questionável, vista nota dez.', m: 'amused' }] },
    { id: 'hlod_g', routes: ['genocide'], lines: [{ t: '* Só o brilho da lava olhando de volta.', m: 'cold' }] },
  ],
  core_turbine_catwalk: [
    { id: 'ctc_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* Duas turbinas gigantes girando em cima de um abismo azul. Tenta não olhar pra baixo — ou não pular.', m: 'curious' }] },
    { id: 'ctc_g', routes: ['genocide'], lines: [{ t: '* As máquinas ainda trabalham mesmo sem ninguém pra cuidar delas.', m: 'glitch', gl: true }] },
  ],
  new_home_royal_balcony: [
    { id: 'nhrb_1', routes: ['pacifist', 'neutral'], lines: [{ t: '* ...A capital inteira vista daqui de cima. Dá pra quase lembrar de como era ouvir risadas nesse corredor.', m: 'soft' }, { t: '* Obrigado por parar aqui um pouco.', m: 'blush' }] },
    { id: 'nhrb_g', routes: ['genocide'], lines: [{ t: '* ...Vamos voltar pro corredor.', m: 'silent' }] },
  ],
};
