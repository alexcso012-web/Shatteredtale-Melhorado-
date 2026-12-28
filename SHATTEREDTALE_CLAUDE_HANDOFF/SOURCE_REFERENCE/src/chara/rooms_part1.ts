/**
 * Room-by-room Chara dialogue banks — Part 1 (Ruins, Toriel's Home, Vila FDS, My Lady's House, Snowdin).
 * Original Shatteredtale writing inspired by Undertale Red & Yellow's TALK-companion rhythm.
 * Zero references to non-existent objects or characters; every ID matches the real game map.
 */
import type { CharaLineSpec } from './types';

export const ROOM_DIALOGUES_PART1: Record<string, CharaLineSpec[]> = {
  // === AS RUÍNAS ===
  ruins_start: [
    {
      id: 'rs_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Flores douradas. Clássico.', m: 'neutral' },
        { t: '* Elas seguram quedas de metros de altura... mas não impedem ninguém de ficar parado olhando pro teto.', m: 'amused' },
      ],
    },
    {
      id: 'rs_choice',
      routes: ['pacifist', 'neutral'],
      lines: [
        {
          t: '* E aí, "parceiro". Já decidiu se vai agir com bom senso desta vez?',
          m: 'curious',
          ch: [
            { l: 'Sim, prometo', r: [{ t: '* Promessa anotada. Vou fingir que acredito até a primeira rachadura brilhante.', m: 'smug' }] },
            { l: 'Sem garantias', r: [{ t: '* Pelo menos é honesto. Gosto disso.', m: 'amused' }] },
          ],
        },
      ],
    },
    {
      id: 'rs_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Voltou até o começo? As flores continuam iguais.', m: 'cold' },
        { t: '* Diferente do resto das Ruínas.', m: 'silent' },
      ],
    },
    {
      id: 'rs_revisit',
      minVisitCount: 2,
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Aquele vinco no chão ainda tem o formato da sua queda.', m: 'smug' },
        { t: '* Quase dá vontade de assinar.', m: 'amused' },
      ],
    },
  ],
  ruins_flowey: [
    {
      id: 'rf_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Uma flor falante com cara de quem decorou a própria apresentação no espelho.', m: 'annoyed' },
        { t: '* Não aceita "pétalas da amizade" de estranhos. Sério. Eu ia rir, mas dói.', m: 'tired' },
      ],
    },
    {
      id: 'rf_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Engraçado como ele some assim que a Toriel aparece. Medo de bronca é universal.', m: 'smug' },
      ],
    },
    {
      id: 'rf_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Ele chamou de "ideia certa".', m: 'cold' },
        { t: '* Que ironia você estar levando isso ao pé da letra.', m: 'cold' },
      ],
    },
  ],
  ruins_entrance: [
    {
      id: 're_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Arquitetura antiga, musgo bem cuidado e uma placa que ninguém lê direito.', m: 'neutral' },
        { t: '* Dica grátis: se um botão tiver formato de problema, aperta só depois de olhar o chão.', m: 'smug' },
      ],
    },
    {
      id: 're_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Toriel caminha por aqui há tanto tempo que aposto que sabe cada tijolo pelo nome.', m: 'soft' },
        { t: '* ...Não conta pra ninguém que eu notei isso.', m: 'blush' },
      ],
    },
    {
      id: 're_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Os portões ficaram mais silenciosos.', m: 'cold' },
        { t: '* Continua andando.', m: 'cold' },
      ],
    },
  ],
  ruins_switches: [
    {
      id: 'rsw_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Ela marcou os interruptores com giz e mesmo assim torceu pra gente não tropeçar.', m: 'amused' },
        { t: '* Às vezes eu admiro a paciência dessa mulher.', m: 'soft' },
      ],
    },
    {
      id: 'rsw_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Se você apertar o interruptor errado de propósito só pra ver o que acontece... eu vou julgar em silêncio.', m: 'tired' },
        { t: '* Mentira. Em voz alta mesmo.', m: 'smug' },
      ],
    },
    {
      id: 'rsw_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Nenhum puzzle aqui vai parar você.', m: 'cold' },
      ],
    },
  ],
  ruins_dummy: [
    {
      id: 'rd_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um boneco de algodão costurado à mão. Toriel realmente quer que você converse com ele.', m: 'curious' },
        { t: '* E o pior: você provavelmente vai ter a melhor conversa do dia aqui.', m: 'amused' },
      ],
    },
    {
      id: 'rd_choice',
      routes: ['pacifist', 'neutral'],
      lines: [
        {
          t: '* Nota de 0 a 10 para as suas habilidades de conversa com mobília?',
          m: 'smug',
          ch: [
            { l: '10/10, carisma puro', r: [{ t: '* O boneco piscou? Não. Eu? Quase.', m: 'tired' }] },
            { l: 'Prefiro o silêncio', r: [{ t: '* Ótimo gosto. Eu também.', m: 'soft' }] },
          ],
        },
      ],
    },
    {
      id: 'rd_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Nem o boneco escapou do seu mau humor.', m: 'cold' },
      ],
    },
  ],
  ruins_froggit_hall: [
    {
      id: 'rfh_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Aquele corredor onde os Froggits dão dicas de interface como se fosse filosofia antiga.', m: 'amused' },
        { t: '* "Pressione Z para existir." Profundo.', m: 'smug' },
      ],
    },
    {
      id: 'rfh_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* As pedras daqui têm o dobro da minha idade e metade da minha paciência.', m: 'neutral' },
      ],
    },
    {
      id: 'rfh_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Ninguém sobrou pra explicar como sobreviver.', m: 'cold' },
      ],
    },
  ],
  ruins_plaza: [
    {
      id: 'rpl_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Folhas secas, vento frio e uma rachadura no canto que não combina com nada.', m: 'curious' },
        { t: '* Adoro quando um lugar calmo tenta fingir que não está quebrando por dentro.', m: 'neutral' },
      ],
    },
    {
      id: 'rpl_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* As folhas fazem "crec". Se tivesse um chocolate junto, era praticamente férias.', m: 'amused' },
      ],
    },
    {
      id: 'rpl_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Só folhas e poeira agora. Até a rachadura parece olhar de volta.', m: 'glitch', gl: true },
      ],
    },
  ],
  ruins_side_alcove: [
    {
      id: 'rsa_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um beco escondido fora do caminho principal. Claro que você entrou.', m: 'smug' },
        { t: '* Curiosos ou gananciosos? Eu voto nos dois.', m: 'amused' },
      ],
    },
    {
      id: 'rsa_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* É quieto demais aqui. Quase dá pra esquecer o barulho do resto do subsolo.', m: 'soft' },
      ],
    },
  ],
  ruins_napstablook: [
    {
      id: 'rnb_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Napstablook é o único fantasma que pede desculpa por atrapalhar enquanto você literalmente tropeça nele.', m: 'amused' },
        { t: '* Honestamente? Respeito. Melhor do que tentar vender seguro.', m: 'neutral' },
      ],
    },
    {
      id: 'rnb_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Cartola feita de lágrimas. Se isso não for estilo alternativo, eu desisto de entender monstros.', m: 'smug' },
      ],
    },
    {
      id: 'rnb_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Nem um fantasma consegue ficar no caminho quando você resolveu avançar assim.', m: 'cold' },
        { t: '* Ele só desapareceu antes da parte ruim.', m: 'silent' },
      ],
    },
  ],
  ruins_leaf_fall: [
    {
      id: 'rlf_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* O chão inteiro coberto de folhas vermelhas. Bonito... até você pisar no buraco errado.', m: 'amused' },
      ],
    },
    {
      id: 'rlf_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* O outono aqui nunca acaba. Acho que até o subsolo gosta de um pouco de drama estético.', m: 'neutral' },
      ],
    },
  ],
  ruins_perspective: [
    {
      id: 'rpv_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Alavancas nas sombras. Quem projetou isso claramente queria dificultar a vida de quem tem pressa.', m: 'annoyed' },
        { t: '* ...Ou seja, nossa vida.', m: 'tired' },
      ],
    },
    {
      id: 'rpv_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Dá uma olhada na placa se você quiser fingir que tem um plano.', m: 'smug' },
      ],
    },
  ],
  ruins_pillars: [
    {
      id: 'rpil_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Três pilares enormes e um eco absurdo. Se você gritar "chocolate", volta "não tem".', m: 'amused' },
      ],
    },
    {
      id: 'rpil_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Aquele pilar escondido lá no canto é onde Toriel costumava se esconder.', m: 'soft' },
        { t: '* Engraçado como a gente lembra das coisas bobas.', m: 'neutral' },
      ],
    },
  ],
  ruins_mosaic_hall: [
    {
      id: 'rmh_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um mosaico antigo contando o que o subsolo gosta de lembrar... e deixando de fora o que dói.', m: 'neutral' },
        { t: '* Todo reino tem uma parede assim.', m: 'silent' },
      ],
    },
    {
      id: 'rmh_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* As cores ainda brilham mesmo depois de tanto tempo sem sol.', m: 'curious' },
      ],
    },
  ],
  ruins_tree_courtyard: [
    {
      id: 'rtc_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* A árvore seca no pátio. Nunca cai a última folha.', m: 'soft' },
        { t: '* Teimosa igual a certas pessoas que eu acompanho.', m: 'amused' },
      ],
    },
    {
      id: 'rtc_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Cheiro de lar. É estranho admitir isso depois de tanto tempo.', m: 'soft' },
      ],
    },
    {
      id: 'rtc_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Ela continua aqui dentro. Esperando uma criança que não voltou.', m: 'cold' },
        { t: '* ...Vamos logo.', m: 'silent' },
      ],
    },
  ],
  ruins_overlook: [
    {
      id: 'rov_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Olha lá embaixo. A antiga capital inteira adormecida.', m: 'silent' },
        { t: '* Dá uma sensação esquisita... como ver uma foto de um lugar onde você quase foi feliz.', m: 'soft' },
      ],
    },
    {
      id: 'rov_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Se quiser ficar mais um minuto aqui olhando, eu não vou reclamar.', m: 'neutral' },
      ],
    },
  ],
  ruins_crack_chamber: [
    {
      id: 'rcc_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Essa câmara não estava aqui. Eu teria lembrado.', m: 'surprised' },
        { t: '* O código desse mundo está vazando pelas bordas... não mexe sem pensar duas vezes.', m: 'glitch', gl: true },
      ],
    },
    {
      id: 'rcc_2',
      routes: ['genocide'],
      lines: [
        { t: '* Até as paredes estão abrindo espaço pra o que você está fazendo.', m: 'glitch', gl: true },
      ],
    },
  ],

  // === CASA DE TORIEL ===
  toriel_home_foyer: [
    {
      id: 'thf_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Lareira acesa, poltrona de leitura e escadas pro porão lá no canto.', m: 'neutral' },
        { t: '* É tão quente aqui que dá quase vontade de parar de fazer piada. Quase.', m: 'soft' },
      ],
    },
    {
      id: 'thf_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Não tropeça no tapete. Ele é praticamente um patrimônio histórico das Ruínas.', m: 'amused' },
      ],
    },
    {
      id: 'thf_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Ela não tá na poltrona.', m: 'cold' },
        { t: '* O porão é logo ali.', m: 'cold' },
      ],
    },
  ],
  toriel_home_kitchen: [
    {
      id: 'thk_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Canela, caramelo, manteiga... e ZERO chocolate na despensa.', m: 'annoyed' },
        { t: '* Claramente uma falha de segurança doméstica.', m: 'smug' },
      ],
    },
    {
      id: 'thk_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* O fogão ainda está morno. Ela cozinha como se o mundo inteiro pudesse se consertar com uma torta.', m: 'soft' },
        { t: '* Às vezes eu invejo quem acredita nisso.', m: 'silent' },
      ],
    },
    {
      id: 'thk_choice',
      routes: ['pacifist', 'neutral'],
      lines: [
        {
          t: '* Canela ou caramelo? Escolhe sabiamente. Estou julgando.',
          m: 'curious',
          ch: [
            { l: 'Canela', r: [{ t: '* Aceitável. Ainda prefiro chocolate amargo.', m: 'neutral' }] },
            { l: 'Caramelo', r: [{ t: '* Doce demais... mas admito que tem seu charme.', m: 'blush' }] },
            { l: 'Chocolate!', r: [{ t: '* Finalmente alguém lúcido nesta casa.', m: 'smug' }] },
          ],
        },
      ],
    },
  ],
  toriel_home_hallway: [
    {
      id: 'thh_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um corredor grande demais pra uma casa só.', m: 'neutral' },
        { t: '* Dá uma olhada no espelho no fim, se quiser checar se ainda somos os mesmos.', m: 'soft' },
      ],
    },
    {
      id: 'thh_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Vai lá no espelho. Vai.', m: 'cold' },
        { t: '* Quero ver o que aparece agora.', m: 'cold' },
      ],
    },
  ],
  toriel_home_bedroom: [
    {
      id: 'thb_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Uma cama feita no tamanho exato de uma criança. E um baú cheio de brinquedos velhos.', m: 'soft' },
        { t: '* Sapatos novos, sapatos gastos... alguém nunca desistiu de arrumar este quarto.', m: 'silent' },
      ],
    },
    {
      id: 'thb_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Se você dormir agora, promete que não vai roncar dentro da minha cabeça?', m: 'amused' },
      ],
    },
  ],
  toriel_home_toriel_room: [
    {
      id: 'tht_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Diário de piadas de caracóis, um cacto teimoso e um retrato que ela ainda não jogou fora.', m: 'neutral' },
        { t: '* Não ri do cacto. Ele é o único hóspede que não reclama.', m: 'amused' },
      ],
    },
    {
      id: 'tht_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* ...Não mexe demais nas coisas pessoais dela. Já basta a gente invadir o quarto.', m: 'soft' },
      ],
    },
  ],
  toriel_home_garden: [
    {
      id: 'thg_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um jardim secreto dentro de uma casa subterrânea. Tão Toriel.', m: 'soft' },
        { t: '* Ela cuida de cada flor como se estivesse pedindo desculpa pro passado.', m: 'silent' },
      ],
    },
    {
      id: 'thg_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Aposto que o regador pesa mais que você.', m: 'amused' },
      ],
    },
  ],
  ruins_basement: [
    {
      id: 'rb_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* O ar esfria assim que a gente desce. Esse corredor é sempre mais longo do que parece.', m: 'neutral' },
        { t: '* ...Pensa bem antes de dizer o que vai dizer lá na frente.', m: 'soft' },
      ],
    },
    {
      id: 'rb_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Passos firmes até o fim. Que surpresa.', m: 'cold' },
      ],
    },
  ],
  ruins_exit_gate: [
    {
      id: 'reg_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Aquele portão roxo gigante. Um lado é colo de mãe; o outro é o resto do subsolo.', m: 'neutral' },
        { t: '* Escolha difícil, eu admito.', m: 'silent' },
      ],
    },
    {
      id: 'reg_geno',
      routes: ['genocide'],
      lines: [
        { t: '* O portão está aberto agora. Não olha pra trás.', m: 'cold' },
      ],
    },
  ],
  ruins_end_flowey: [
    {
      id: 'ref_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Ele sempre aparece no portão pra dar o veredito dramático dele.', m: 'annoyed' },
        { t: '* Como se a opinião de um vaso de jardim fosse nota oficial.', m: 'smug' },
      ],
    },
    {
      id: 'ref_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Gostei da cara dele quando percebeu que você não ia parar.', m: 'cold' },
        { t: '* ...Mentira. Deu um frio na espinha até em mim.', m: 'silent' },
      ],
    },
  ],

  // === VILA FDS ===
  vila_fds: [
    {
      id: 'vf_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Uma vila escondida com canal, fonte e vizinhos que se conhecem pelo nome.', m: 'curious' },
        { t: '* Finalmente um pedaço das Ruínas que não cheira só a poeira velha.', m: 'amused' },
      ],
    },
    {
      id: 'vf_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Cinco casinhas, cinco jeitos esquisitos de viver no subsolo. Eu quase respeito.', m: 'neutral' },
      ],
    },
    {
      id: 'vf_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Todo mundo trancou a porta. Espertos... mas tarde demais.', m: 'cold' },
      ],
    },
  ],
  vila_house_froggit: [
    {
      id: 'vhf_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um Froggit com agenda, chá quente e vida mais organizada que a nossa.', m: 'amused' },
        { t: '* Não sei se bato palma ou me sinto ofendido.', m: 'tired' },
      ],
    },
  ],
  vila_house_whimsun: [
    {
      id: 'vhw_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Luz baixa, chá calmo e livros macios. Fala baixo senão a casa inteira pede desculpa.', m: 'soft' },
      ],
    },
  ],
  vila_house_moldsmal: [
    {
      id: 'vhm_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Bolhas, pedrinhas e disco de vinil. A Moldsmal tem mais personalidade aqui do que em qualquer batalha.', m: 'surprised' },
        { t: '* Eu nunca achei que ia elogiar o bom gosto musical de uma gelatina.', m: 'blush' },
      ],
    },
  ],
  vila_house_vegetoid: [
    {
      id: 'vhv_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Uma estufa inteira dedicada a vegetais. Se aparecer brócolis no meu caminho, eu assumo o volante.', m: 'annoyed' },
      ],
    },
  ],
  vila_house_loox: [
    {
      id: 'vhl_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Tabuleiro de xadrez, lentes limpas e estante cheia. Loox é basicamente o professor aposentado da vila.', m: 'curious' },
        { t: '* Não provoca ele sobre o olho. Ele já sofreu bastante com piada ruim.', m: 'amused' },
      ],
    },
  ],

  // === CASA DE MY LADY ===
  mylady_living: [
    {
      id: 'mll_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Sofá confortável, TV e aquela sensação bizarra de estar visitando uma amiga que sabe demais.', m: 'curious' },
        { t: '* My Lady tem um jeito calmo que me deixa... desconfiado. Mas não de um jeito ruim.', m: 'blush' },
      ],
    },
  ],
  mylady_kitchen: [
    {
      id: 'mlk_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Cozinha impecável, flores na mesa e cheiro de café. Essa mulher realmente não perde a compostura.', m: 'amused' },
      ],
    },
  ],
  mylady_hallway: [
    {
      id: 'mlh_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Espelho, vaso, quadro. Tudo no lugar certo. Estranhamente... pacífico.', m: 'soft' },
      ],
    },
  ],
  mylady_bedroom: [
    {
      id: 'mlb_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Você realmente entra no quarto de todo mundo sem bater, né?', m: 'tired' },
        { t: '* Pelo menos não abre o guarda-roupa como se fosse um baú de RPG.', m: 'annoyed' },
      ],
    },
  ],
  mylady_bathroom: [
    {
      id: 'mlba_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um banheiro. Sério que você me chamou aqui dentro pra comentar sobre uma banheira?', m: 'annoyed' },
        { t: '* Tudo bem. Nota 8 pela toalha dobrada.', m: 'smug' },
      ],
    },
  ],
  mylady_office: [
    {
      id: 'mlo_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Quadro branco, livros empilhados e café frio. Esse escritório tem energia de "trabalho de madrugada".', m: 'amused' },
        { t: '* ...Aposto que aqui alguém entende o que tá acontecendo com essas rachaduras.', m: 'curious' },
      ],
    },
  ],

  // === SNOWDIN ===
  snowdin_forest_entry: [
    {
      id: 'sfe_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Brrr. Pinheiros, neve e zero casaco no inventário.', m: 'tired' },
        { t: '* Pelo menos o galho no chão é mais resistente que o seu bom senso.', m: 'amused' },
      ],
    },
    {
      id: 'sfe_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Tem alguém seguindo a gente entre as árvores. Finge que não notou — deixa ele achar que é discreto.', m: 'smug' },
      ],
    },
    {
      id: 'sfe_geno',
      routes: ['genocide'],
      lines: [
        { t: '* A neve fica ainda mais branca quando ninguém sai de casa.', m: 'cold' },
      ],
    },
  ],
  snowdin_bridge_path: [
    {
      id: 'sbp_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Barras largas demais pra prender um hamster, quanto mais um humano.', m: 'amused' },
        { t: '* Mas olha, Zack parece ter colocado o coração inteiro nesse design duvidoso.', m: 'smug' },
      ],
    },
    {
      id: 'sbp_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* A dinâmica desses dois irmãos: um constrói armadilhas dramáticas, o outro observa com cara de quem já viu mil linhas do tempo.', m: 'curious' },
      ],
    },
  ],
  snowdin_doggo_post: [
    {
      id: 'sdp_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um cachorro guarda que só enxerga o que se mexe. Meu conselho? Pisca devagar.', m: 'amused' },
      ],
    },
    {
      id: 'sdp_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* "Alguma coisa se mexeu!" — Literalmente o vento, amigo.', m: 'tired' },
      ],
    },
  ],
  snowdin_ice_puzzle: [
    {
      id: 'sip_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Gelo liso. Porque andar em linha reta nunca é suficiente pra um membro da Guarda Real.', m: 'annoyed' },
        { t: '* Se você escorregar três vezes seguidas, eu vou começar a narrar como esporte olímpico.', m: 'smug' },
      ],
    },
  ],
  snowdin_zack_gauntlet: [
    {
      id: 'szg_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um circuito inteiro feito na neve. Cachecol vermelho voando, orgulho lá em cima.', m: 'amused' },
        { t: '* Zack pode ser dramático, mas pelo menos nunca é entediante.', m: 'soft' },
      ],
    },
  ],
  snowdin_dogs_trail: [
    {
      id: 'sdt_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* A trilha da Guarda Real. Ou seja: 40% disciplina, 60% cachorros se distraindo com petiscos.', m: 'amused' },
      ],
    },
  ],
  snowdin_greater_bridge: [
    {
      id: 'sgb_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Aquele cachorro dentro da armadura pesa uma tonelada... e derrete por um simples carinho.', m: 'soft' },
        { t: '* Não me olha assim. Eu gosto de cachorros normais. Só... não fala pra ele.', m: 'blush' },
      ],
    },
  ],
  snowdin_town: [
    {
      id: 'st_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Cidade de Snowdin. Luzes quentes, neve macia e todo mundo sorrindo sem saber o quanto o subsolo é pequeno.', m: 'neutral' },
        { t: '* Quase dá vontade de comprar uma caneca de chocolate quente no Grillby\'s.', m: 'soft' },
      ],
    },
    {
      id: 'st_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Repara na árvore no meio da praça. Eles realmente decoram qualquer coisa que não se mexa.', m: 'amused' },
      ],
    },
    {
      id: 'st_geno',
      routes: ['genocide'],
      lines: [
        { t: '* As luzes ainda estão acesas... pra ninguém.', m: 'cold' },
        { t: '* Estranho como uma cidade vazia parece bem mais fria.', m: 'silent' },
      ],
    },
  ],
  snowdin_shop: [
    {
      id: 'ssh_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um coelho comerciante vendendo cachecóis e história local. Pede desconto só pra eu ver a cara dela.', m: 'smug' },
      ],
    },
  ],
  snowdin_inn: [
    {
      id: 'sin_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* A pousada onde todo mundo ronca mais alto que o gerador do CORE.', m: 'amused' },
        { t: '* Mesmo assim, dormir aqui restaura até a dignidade.', m: 'neutral' },
      ],
    },
  ],
  snowdin_grillbys: [
    {
      id: 'sgr_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Cheiro de fritura, jukebox velha e um balcão onde o Blue some por "5 minutos" há três horas.', m: 'amused' },
        { t: '* Se ele oferecer ketchup, recusa. Só confia em mim.', m: 'annoyed' },
      ],
    },
    {
      id: 'sgr_2',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Grillby não fala uma palavra e ainda assim é o cara mais confiável da cidade.', m: 'soft' },
      ],
    },
  ],
  snowdin_brothers_house: [
    {
      id: 'sbh_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* A casa do Blue e do Zack. Uma pedra de estimação, um sofá duvidoso e energia caótica de irmãos.', m: 'amused' },
        { t: '* ...É meio reconfortante ver dois irmãos que ainda brigam por coisas bobas.', m: 'soft' },
      ],
    },
    {
      id: 'sbh_choice',
      routes: ['pacifist', 'neutral'],
      lines: [
        {
          t: '* E o prêmio de melhor arrumação da casa vai pra...',
          m: 'smug',
          ch: [
            { l: 'A pedra de estimação', r: [{ t: '* Única resposta correta. Ela nunca deixou meia no chão.', m: 'amused' }] },
            { l: 'Zack!', r: [{ t: '* Pela boa vontade, vá lá. A intenção conta.', m: 'neutral' }] },
            { l: 'Blue?', r: [{ t: '* Haha. Boa piada.', m: 'tired' }] },
          ],
        },
      ],
    },
  ],
  snowdin_library: [
    {
      id: 'sli_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* "Librarby". Sim, o erro na placa continua lá. Meu olho direito tá piscando.', m: 'annoyed' },
        { t: '* Pelo menos os livros têm história de verdade lá dentro.', m: 'curious' },
      ],
    },
  ],
  snowdin_frozen_river: [
    {
      id: 'sfr_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Gelo espesso o bastante pra refletir o teto inteiro da caverna. Calmo até demais.', m: 'neutral' },
      ],
    },
  ],
  snowdin_secret_glade: [
    {
      id: 'ssg_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Uma clareira fora do mapa, um monólito e uma lanterna. Claro que você achou isso.', m: 'surprised' },
        { t: '* Você tem talento pra se meter em lugares que o jogo quase escondeu.', m: 'smug' },
      ],
    },
  ],
  snowdin_zack_atelier: [
    {
      id: 'sza_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* O pátio de treinos do Zack. Dá pra sentir o quanto ele quer provar que é forte... mesmo sendo gentil demais pra isso.', m: 'soft' },
      ],
    },
  ],
  snowdin_zack_outpost: [
    {
      id: 'szo_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Um posto avançado com medalha polida e manual escrito à mão. Dedicação nível máximo.', m: 'amused' },
      ],
    },
  ],
  snowdin_undyne_house: [
    {
      id: 'suh_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Posto de treino da Guarda em Snowdin. Cheira a ferro, ambição e sopa fervendo demais.', m: 'amused' },
      ],
    },
  ],
  snowdin_zack_arena: [
    {
      id: 'szar_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Névoa branca. Quando a música muda aqui, você já sabe que vai sobrar drama com cachecol vermelho.', m: 'neutral' },
      ],
    },
    {
      id: 'szar_geno',
      routes: ['genocide'],
      lines: [
        { t: '* Ele ficou parado na névoa mesmo sabendo o risco.', m: 'silent' },
        { t: '* ...Não diz nada. Só anda.', m: 'cold' },
      ],
    },
  ],
  snowdin_waterfall_gate: [
    {
      id: 'swg_1',
      routes: ['pacifist', 'neutral'],
      lines: [
        { t: '* Adeus neve, olá umidade. Meu cabelo já tá agradecendo.', m: 'tired' },
      ],
    },
  ],
};
