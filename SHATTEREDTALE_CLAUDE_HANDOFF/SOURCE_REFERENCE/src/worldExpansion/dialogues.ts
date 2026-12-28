/**
 * Dialogues & mini-scenes for all 7 new Shatteredtale expansion rooms
 * and enriched props inside sparse existing rooms.
 * Route-aware (pacifist / neutral / genocide) and faithful to each character's personality.
 */

export interface ExpansionDialogueLine {
  text: string;
  speaker?: string;
  portrait?: string;
  voice?: string;
  choices?: Array<{
    label: string;
    reply: ExpansionDialogueLine[];
  }>;
}

export function getWorldExpansionDialogue(
  eventId: string,
  route: string,
  flags: Record<string, unknown>,
): ExpansionDialogueLine[] | null {
  const isGeno = route === 'genocide';
  const torielGone = Boolean(flags.torielDefeated || flags.torielOutcome === 'killed' || flags.torielOutcome === 'spared');

  switch (eventId) {
    // === 1. RUÍNAS — Campanário Antigo ===
    case 'we_ruins_bell_ring':
      return isGeno
        ? [
            { text: '* Você bate no sino rachado. O som ecoa pelas Ruínas vazias... ninguém responde.', voice: 'narrator' },
            { text: '* Nem o sino parece querer anunciar a sua chegada.', speaker: 'Chara', portrait: 'chara_cold', voice: 'chara' },
          ]
        : [
            { text: '* BLONNNG—*crec*—onng...', voice: 'narrator' },
            { text: '* O sino antigo é tão rachado que o eco parece rir de volta.', voice: 'narrator' },
            { text: '* Nota 10 em drama. Nota 2 em afinação.', speaker: 'Chara', portrait: 'chara_amused', voice: 'chara' },
          ];
    case 'we_ruins_tapestry':
      return [
        { text: '* Uma placa antiga meio coberta de musgo descreve dias em que este campanário anunciava a chegada da primavera no subsolo.', voice: 'narrator' },
        { text: '* Mesmo sem ver o sol, os monstros ainda marcavam o tempo com esperança.', speaker: 'Chara', portrait: 'chara_soft', voice: 'chara' },
      ];
    case 'we_ruins_bell_tea':
      return [
        { text: '* Uma mesinha com xícaras de pedra lascadas. Toriel costumava subir aqui para ler em paz.', voice: 'narrator' },
      ];
    case 'we_ruins_bell_sign':
      return [
        { text: '* "CAMPANÁRIO DAS RUÍNAS — Por favor, não toque às 3h da manhã. O Froggit do andar de baixo trabalha cedo."', voice: 'narrator' },
      ];
    case 'we_ruins_bell_flowers':
      return [
        { text: '* Flores douradas cresceram ao redor do vaso caído, subindo em direção à luz fraca da janela.', voice: 'narrator' },
      ];
    case 'we_ruins_bell_brick':
      return [
        { text: '* Debaixo de um tijolo solto há um papel dobrado: "Receita secreta de caramelo: coloque amor e NÃO queime a forma."', voice: 'narrator' },
        { text: '* ...Que decepção. Eu torcia por um chocolate escondido.', speaker: 'Chara', portrait: 'chara_annoyed', voice: 'chara' },
      ];
    case 'we_ruins_bell_froggit':
      return [
        { text: '* Ribbit! Este sino costumava ser o meu alarme, mas depois que ele rachou eu acordo de rir.', speaker: 'Froggit', portrait: 'froggit', voice: 'monster' },
      ];

    // === 2. CASA DE TORIEL — Estufa de Chá ===
    case 'we_toriel_tea_scene':
      if (isGeno) {
        return [
          { text: '* A estufa de chá está silenciosa. As folhas no bule já secaram há muito tempo.', voice: 'narrator' },
        ];
      }
      if (torielGone) {
        return [
          { text: '* Um bule morno e um bilhete dobrado com cuidado: "Para o pequeno visitante — nunca se esqueça de descansar entre as tempestades."', voice: 'narrator' },
          { text: '* ...Ela sempre pensa em todo mundo menos em si mesma.', speaker: 'Chara', portrait: 'chara_soft', voice: 'chara' },
        ];
      }
      return [
        { text: '* Oh, você descobriu o meu cantinho favorito da casa!', speaker: 'Toriel', portrait: 'toriel_warm', voice: 'toriel' },
        { text: '* Sempre que a chuva das Ruínas bate forte demais, eu venho preparar chá de hortelã e olhar o jardim.', speaker: 'Toriel', portrait: 'toriel_warm', voice: 'toriel' },
        {
          text: '* Aceita um pouco de chá quente antes de continuar explorando?',
          speaker: 'Toriel',
          portrait: 'toriel_warm',
          voice: 'toriel',
          choices: [
            {
              label: 'Com certeza!',
              reply: [
                { text: '* Que maravilha! Toma cuidado que ainda está bem quentinho.', speaker: 'Toriel', portrait: 'toriel_warm', voice: 'toriel' },
                { text: '* (O calor do chá faz até o subsolo parecer um lar de verdade.)', voice: 'narrator' },
                { text: '* ...Não conta, mas é gostoso mesmo.', speaker: 'Chara', portrait: 'chara_blush', voice: 'chara' },
              ],
            },
            {
              label: 'Tem chocolate quente?',
              reply: [
                { text: '* Oh! Vou anotar na lista de compras do subsolo só por causa desse sorriso.', speaker: 'Toriel', portrait: 'toriel_warm', voice: 'toriel' },
                { text: '* EU TE AMO, TORIEL. Quero dizer— *ahem*. Boa sugestão, parceiro.', speaker: 'Chara', portrait: 'chara_surprised', voice: 'chara' },
              ],
            },
          ],
        },
      ];
    case 'we_sun_herbs':
      return [{ text: '* Hortelã, camomila e flores secas organizadas em etiquetas impecáveis à mão.', voice: 'narrator' }];
    case 'we_sun_recipes':
      return [{ text: '* Livros de receitas de tortas, sopas e... "101 usos questionáveis para caracóis".', voice: 'narrator' }];
    case 'we_sun_chair':
      return [{ text: '* Uma cadeira macia virada para a janela. Dá para sentir que alguém lê aqui todas as noites.', voice: 'narrator' }];
    case 'we_sun_lamp':
      return [{ text: '* Uma luminária âmbar quente que transforma a estufa em uma cápsula fora do tempo.', voice: 'narrator' }];
    case 'we_sun_window':
      return [{ text: '* Lá fora, folhas vermelhas caem lentamente sobre o jardim interno.', voice: 'narrator' }];
    case 'we_sun_letter':
      return [
        { text: '* Uma carta inacabada sobre a mesa: "Caros visitantes... mesmo que eu não possa impedir suas escolhas, espero que encontrem gentileza lá fora."', voice: 'narrator' },
      ];

    // === 3. SNOWDIN — Cabana do Chocolate Quente ===
    case 'we_cocoa_brothers_scene':
      if (isGeno) {
        return [{ text: '* Duas canecas intocadas descansam na mesa fria.', voice: 'narrator' }];
      }
      return [
        { text: '* eu tô falando sério, zack. marshmallow é basicamente espuma doce com crise de identidade.', speaker: 'Blue Natsuki', portrait: 'blue_smirk', voice: 'blue' },
        { text: '* BLASFÊMIA, BLUE! Um verdadeiro membro da Guarda Real aprecia a simetria heroica do marshmallow derretido!', speaker: 'Zack', portrait: 'zack_determined', voice: 'zack' },
        { text: '* Ei, Frisk! Decide esse debate histórico pra gente!', speaker: 'Zack', portrait: 'zack_happy', voice: 'zack' },
        {
          text: '* O que vai em cima do chocolate quente?',
          speaker: 'Blue Natsuki',
          portrait: 'blue_calm',
          voice: 'blue',
          choices: [
            {
              label: 'Marshmallows!',
              reply: [
                { text: '* HA!! A JUSTIÇA VENCEU NOVAMENTE!', speaker: 'Zack', portrait: 'zack_proud', voice: 'zack' },
                { text: '* ...justo. vou pedir dose dupla de calma e fingir que não ouvi.', speaker: 'Blue Natsuki', portrait: 'blue_smirk', voice: 'blue' },
              ],
            },
            {
              label: 'Chocolate puro!',
              reply: [
                { text: '* ...olha só. finalmente alguém prático nesta mesa.', speaker: 'Blue Natsuki', portrait: 'blue_calm', voice: 'blue' },
                { text: '* Definitivamente meu jogador favorito.', speaker: 'Chara', portrait: 'chara_smug', voice: 'chara' },
              ],
            },
            {
              label: 'Ketchup?',
              reply: [
                { text: '* ...não. até eu tenho limites, kid.', speaker: 'Blue Natsuki', portrait: 'blue_anxious', voice: 'blue' },
                { text: '* AAAAAH! MINHA HONRA CULINÁRIA!', speaker: 'Zack', portrait: 'zack_shocked', voice: 'zack' },
                { text: '* Saia desta cabana imediatamente.', speaker: 'Chara', portrait: 'chara_annoyed', voice: 'chara' },
              ],
            },
          ],
        },
      ];
    case 'we_cocoa_stove':
      return [{ text: '* Um caldeirão de chocolate quente borbulhando devagar. O cheiro enche a cabana inteira.', voice: 'narrator' }];
    case 'we_cocoa_menu':
      return [{ text: '* Balcão de madeira escura. "Chocolate Clássico — grátis para quem não quebrar as canecas."', voice: 'narrator' }];
    case 'we_cocoa_juke':
      return [{ text: '* Uma jukebox antiga tocando acordes quentes enquanto a neve bate no vidro.', voice: 'narrator' }];
    case 'we_cocoa_board':
      return [{ text: '* "AVISO: Blue deve 14 canecas. Zack prometeu pagar em poses épicas. Proposta recusada."', voice: 'narrator' }];
    case 'we_cocoa_secret_note':
      return [{ text: '* Um rabisco no guardanapo: "Se um fantasma de suéter verde estiver aí, deixe um pouco pra ela."', voice: 'narrator' }, { text: '* ...Ei. Quem deixou isso aqui?!', speaker: 'Chara', portrait: 'chara_blush', voice: 'chara' }];
    case 'we_cocoa_regular':
      return [{ text: '* Venho aqui só pelo cheiro e pelo show grátis dos irmãos discutindo bebida quente.', speaker: 'Morador', voice: 'monster' }];

    // === 4. WATERFALL — Enseada das Lanternas Azuis ===
    case 'we_wf_lantern_echo':
      return isGeno
        ? [{ text: '* (Eco fraco) "...alguém... apagou as lanternas?"', voice: 'narrator' }]
        : [
            { text: '* (Eco suave) "...a Undyne disse que essas lanternas levam nossos desejos até o teto... talvez algum chegue lá em cima."', voice: 'narrator' },
            { text: '* Parece um lugar onde até quem fala alto fica quietinho pra escutar.', speaker: 'Chara', portrait: 'chara_soft', voice: 'chara' },
          ];
    case 'we_cove_crystal_note':
      return [{ text: '* Cristais azuis vibram em harmonia quando a água encosta no píer de madeira.', voice: 'narrator' }];
    case 'we_cove_lantern_wish':
      return [{ text: '* Dezenas de lanternas de papel azul flutuam suavemente sobre o lago subterrâneo.', voice: 'narrator' }];
    case 'we_cove_bench':
      return [{ text: '* Um banco coberto de musgo fofo. Ótimo lugar para ouvir o eco das cavernas sem pressa.', voice: 'narrator' }];
    case 'we_cove_fishing':
      return [{ text: '* Peixinhos bioluminescentes nadam em círculos ao redor da sua sombra.', voice: 'narrator' }];
    case 'we_cove_mushroom':
      return [{ text: '* Cogumelos luminosos que acendem em azul quando você respira perto.', voice: 'narrator' }];
    case 'we_cove_lantern_sign':
      return [{ text: '* "ENSEADA DAS LANTERNAS — Traga um desejo, deixe uma memória, não jogue lixo no lago."', voice: 'narrator' }];

    // === 5. HOTLAND — Deck de Observação Vulcânica ===
    case 'we_hl_obs_scene':
      if (isGeno) {
        return [{ text: '* As telas de observação mostram apenas corredores vazios sob a luz vermelha.', voice: 'narrator' }];
      }
      return [
        { text: '* A-ah! Você achou o deck! E-eu só estava checando a pressão do magma e... ok, vendo o índice de audiência do Mettaton.', speaker: 'Alphys', portrait: 'alphys_nervous', voice: 'alphys' },
        { text: '* *BZZZT!* QUERIDA! Nunca subestime o poder dramático de uma janela panorâmica sobre lava!', speaker: 'Mettaton', portrait: 'mettaton_ex', voice: 'mettaton' },
        { text: '* M-METTATON! Como você invadiu o monitor de segurança de novo?!', speaker: 'Alphys', portrait: 'alphys_shy', voice: 'alphys' },
        { text: '* Carisma não pede senha, Dra. Alphys. Beijos ao vivo!', speaker: 'Mettaton', portrait: 'mettaton_ex', voice: 'mettaton' },
        { text: '* Essa dupla funciona à base de ansiedade científica e glitter de alta voltagem.', speaker: 'Chara', portrait: 'chara_amused', voice: 'chara' },
      ];
    case 'we_obs_telemetry':
      return [{ text: '* Gráficos de calor subindo e descendo em ritmo constante. Alguém colou um adesivo de anime no canto do botão de emergência.', voice: 'narrator' }];
    case 'we_obs_ratings':
      return [{ text: '* "Audiência atual: 12.400. Reclamações sobre jatos de vapor no rosto: 3.102."', voice: 'narrator' }];
    case 'we_obs_magma_view':
      return [{ text: '* Pelo telescópio reforçado, rios de magma brilham sob pontes gigantescas de aço.', voice: 'narrator' }];
    case 'we_obs_notes':
      return [{ text: '* Quadro branco lotado de equações, setas e um bilhete enorme: "REABASTECER MIOJO URGENTE."', voice: 'narrator' }];
    case 'we_obs_snacks':
      return [{ text: '* Uma caixa de biscoitos esquecida ao lado do console de resfriamento.', voice: 'narrator' }];

    // === 6. CORE — Passarela das Turbinas ===
    case 'we_core_turbine_log':
      return [
        { text: '* TERMINAL #04 — "As turbinas principais convertem energia geotérmica em eletricidade para toda a Capital desde a construção original."', voice: 'narrator' },
        { text: '* Nota de rodapé parcialmente apagada: "...o arquiteto anterior assinou apenas com uma inicial antes de desaparecer."', voice: 'narrator' },
        { text: '* ...Sempre sobra a sombra dele nas paredes.', speaker: 'Chara', portrait: 'chara_glitch', voice: 'chara' },
      ];
    case 'we_core_warning':
      return [{ text: '* "AVISO: Mantenha as mãos longe das turbinas giratórias. O departamento jurídico agradece."', voice: 'narrator' }];
    case 'we_core_reactor_hum':
      return [{ text: '* O zumbido profundo das máquinas faz o chão de aço vibrar sob seus pés.', voice: 'narrator' }];
    case 'we_core_tool_crate':
      return [{ text: '* Chaves inglesas, fitas isolantes e um capacete com um adesivo que diz "EU ❤️ TURBINAS".', voice: 'narrator' }];
    case 'we_core_crack_whisper':
      return [{ text: '* A pequena fenda azul reflete o brilho das turbinas num ângulo que não deveria existir.', voice: 'narrator' }, { text: '* Não olha tempo demais pra dentro dela.', speaker: 'Chara', portrait: 'chara_cold', voice: 'chara' }];

    // === 7. NEW HOME — Sacada Real ===
    case 'we_nh_balcony_scene':
      if (isGeno) {
        return [{ text: '* A capital inteira jaz quieta sob uma névoa cinza. Nem o vento se move aqui.', voice: 'narrator' }];
      }
      return [
        { text: '* Você se senta no banco de pedra por um instante. Lá embaixo, as luzes de New Home brilham como vagas-lumes calmos.', voice: 'narrator' },
        { text: '* Asgore costumava trazer duas xícaras de chá pra cá quando não conseguia dormir.', speaker: 'Chara', portrait: 'chara_soft', voice: 'chara' },
        { text: '* Ele errava muita coisa... mas nunca esqueceu de regar as flores.', speaker: 'Chara', portrait: 'chara_soft', voice: 'chara' },
      ];
    case 'we_nh_watering_can':
      return [{ text: '* Um regador de latão velho, polido pelo uso constante de mãos muito grandes e muito gentis.', voice: 'narrator' }];
    case 'we_nh_balcony_musicbox':
      return [
        { text: '* Você abre a caixinha de veludo. Uma melodia suave e antiga ecoa no vento da sacada antes de parar.', voice: 'narrator' },
        { text: '* ...Fecha com cuidado. Deixa ela inteira aqui.', speaker: 'Chara', portrait: 'chara_silent', voice: 'chara' },
      ];
    case 'we_nh_city_view':
      return [{ text: '* Telhados cinzentos, ruas silenciosas e postes dourados estendem-se até o horizonte subterrâneo.', voice: 'narrator' }];
    case 'we_nh_skyline_note':
      return [{ text: '* Uma pequena placa gravada na grade: "Um dia, nossas crianças verão o pôr do sol de verdade."', voice: 'narrator' }];
    case 'we_nh_memory_flowers':
      return [{ text: '* Flores douradas balançam suavemente sob a brisa morna da sacada.', voice: 'narrator' }];

    // === PROPS ADICIONADOS EM SALAS EXISTENTES POUCO POVOADAS ===
    case 'we_prop_napsta_mixtape':
      return [{ text: '* Um bilhete grudado numa fita cassete: "Faixas tristes para ouvir enquanto finge que é parte do chão."', voice: 'narrator' }];
    case 'we_prop_mossy_sign':
      return [{ text: '* "Cuidado: fantasma tímido na área. Por favor, dê elogios em volume moderado."', voice: 'narrator' }];
    case 'we_prop_lib_lamp':
      return [{ text: '* Uma lâmpada âmbar quentinha. Perfeita para ler até o amanhecer (mesmo sem amanhecer).', voice: 'narrator' }];
    case 'we_prop_lib_bookmark':
      return [{ text: '* Alguém deixou um marcador de papel aqui escrito: "Nunca confie num livro de piadas escrito pelo Blue."', voice: 'narrator' }];
    case 'we_prop_frozen_lantern':
      return [{ text: '* Uma lanterna parcialmente congelada que ainda brilha em azul suave sobre o rio.', voice: 'narrator' }];
    case 'we_prop_skate_sign':
      return [{ text: '* "PISTA DE PATINAÇÃO — Recorde atual: 2 segundos em pé (Zack)."', voice: 'narrator' }];
    case 'we_prop_glade_bench':
      return [{ text: '* Um banco coberto de neve limpa. Quase ninguém sabe que este canto existe.', voice: 'narrator' }];
    case 'we_prop_glade_rune':
      return [{ text: '* Runas antigas entalhadas na pedra gelada. A neve nunca acumula sobre elas.', voice: 'narrator' }];
    case 'we_prop_zack_spaghetti':
      return [{ text: '* Uma panela ainda morna. O aroma mistura determinação, orégano e decisões ousadas.', voice: 'narrator' }];
    case 'we_prop_zack_pose_board':
      return [{ text: '* Esboços de 12 poses heroicas numeradas com estrelas douradas pelo próprio Zack.', voice: 'narrator' }];
    case 'we_prop_zack_thermos':
      return [{ text: '* Uma garrafa térmica decorada com adesivo: "COMBUSTÍVEL DE PATRULHA".', voice: 'narrator' }];
    case 'we_prop_zack_checklist':
      return [{ text: '* "1. Ajustar cachecol. 2. Treinar grito heroico. 3. Lembrar o Blue de acordar."', voice: 'narrator' }];
    case 'we_prop_core_map':
      return [{ text: '* Um mapa esquemático do CORE destacando as passarelas suspensas e o nível de energia atual.', voice: 'narrator' }];
    case 'we_prop_core_cart':
      return [{ text: '* Um carrinho de manutenção estacionado com cuidado longe dos lasers.', voice: 'narrator' }];
    case 'we_prop_core_warrior_sign':
      return [{ text: '* "CAMINHO DO GUERREIRO — Luz, coragem e piso extremamente encerado."', voice: 'narrator' }];
    case 'we_prop_jh_plaque':
      return [{ text: '* "Que a luz dourada deste corredor lembre a cada viajante o peso de suas escolhas."', voice: 'narrator' }];
    default:
      return null;
  }
}
