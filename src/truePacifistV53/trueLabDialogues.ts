/**
 * Shatteredtale V5.3 — True Lab Horror Labyrinth Dialogues, Logs & Multi-Room Puzzles.
 *
 * Cross-room interconnected puzzles (100% solvable, resettable, softlock-proof):
 *   1. Archive Logs (#18-#21) → reveals biometric code `4-1-9` for Mirror Hallway
 *      AND torn relay blueprint `A -> C -> B` for Ventilation Relay Room!
 *   2. Quarantine Fuse → stabilizes DT Extractor in `true_lab_dt_core` (`trueLabDtStabilized`).
 *   3. Ventilation Relays (`A -> C -> B`) → opens shortcut to `true_lab_corridor` (`trueLabCircuitSolved`).
 *   4. Cryo Valves A (Freezer) + B (Quarantine) → unlocks Auxiliary Battery in Observation (`trueLabBatteryFound`).
 *   5. Plus the 4 original colored keys (`Red`, `Yellow`, `Green`, `Blue`)!
 */

import type { DialogueLine, FlagsRecord } from './types';
import type { ActionOutcome } from './events';

export function getTrueLabV53Dialogue(eventId: string, flags: FlagsRecord): DialogueLine[] | null {
  switch (eventId) {
    // --- NEXUS ---
    case 'tl53_nexus_map':
      return [
        {
          text: '* Um diagrama de emergência riscado por cima do acrílico pisca em azul pálido:',
          voice: 'narrator',
        },
        {
          text: '* [OESTE-NORTE]: Pias e Dormitório (Chaves) · [SUL]: Arquivo & Quarentena · [LESTE]: Espelho, Extrator DT & Relés · [NORTE]: Gerador (selado).',
          voice: 'narrator',
        },
        {
          text: '* Alguém desenhou uma flecha trêmula em volta do Arquivo: "COMECE PELOS REGISTROS ANTES DE TENTAR O ESPELHO".',
          voice: 'narrator',
        },
      ];
    case 'tl53_nexus_west_sign':
      return [
        {
          text: '* Ala de Higiene e Repouso. Uma luz fluorescente moribunda range acima da porta.',
          voice: 'narrator',
        },
      ];
    case 'tl53_nexus_east_sign':
      return [
        {
          text: '* Corredor de Espelhamento & Extração DT. O ar cheira a ozônio e poeira queimada.',
          voice: 'narrator',
        },
      ];
    case 'tl53_nexus_south_sign':
      return [
        {
          text: '* No chão, marcas de garras antigas param exatamente diante da entrada do Arquivo Lacrado.',
          voice: 'narrator',
        },
      ];

    // --- ARCHIVE & CODE / RELAY CLUES ---
    case 'tl53_log_18':
      return [
        {
          text: '* REGISTRO #18: "Os monstros que caíram não morrem logo. Só... ficam ali, vazios. Se eu conseguir fazê-los segurar a própria forma com Determinação..."',
          voice: 'narrator',
        },
        {
          text: '* REGISTRO #18 (rodapé riscado): "Eles merecem voltar pras famílias. Por que eu ainda estou suando frio?"',
          voice: 'narrator',
        },
        {
          text: '* (...As letras ficam mais tortas no fim da página.)',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    case 'tl53_log_19':
      return [
        {
          text: '* REGISTRO #19: "Deu certo! Não só eles acordaram — eles sorriram! Eu... eu quase liguei pra Undyne."',
          voice: 'narrator',
        },
        {
          text: '* "...Ainda bem que eu não liguei. Três horas depois, o monitor começou a derreter junto com a sombra deles."',
          voice: 'narrator',
          onCompleteAction: 'tl53_read_archive_code',
        },
        {
          text: '* Um bilhete colado atrás do terminal mostra o código biométrico do Corredor do Espelho: **4 - 1 - 9**.',
          voice: 'narrator',
        },
      ];
    case 'tl53_log_21':
      return [
        {
          text: '* REGISTRO #21: "Eu perdi a conta de quantos recados deixei no celular sem responder. Se alguém descer aqui... por favor, não abra a porta do fundo da Quarentena."',
          voice: 'narrator',
        },
        {
          text: '* No verso: "Um fusível térmico reserva ainda está na caixa à esquerda da Quarentena. Use-o no Extrator DT."',
          voice: 'narrator',
        },
      ];
    case 'tl53_relay_blueprint':
      return [
        {
          text: '* Você limpa a poeira de um diagrama elétrico rasgado!',
          voice: 'narrator',
          onCompleteAction: 'tl53_read_relay_blueprint',
        },
        {
          text: '* "ORDEM SEGURA DO QUADRO DE RELÉS (Ala Leste): primeiro **A**, depois **C**, por último **B**. Qualquer outra ordem desarma o circuito."',
          voice: 'narrator',
        },
      ];
    case 'tl53_archive_whisper':
      return [
        {
          text: '* Um zumbido grave atravessa o piso. Por um segundo, você jura ouvir alguém repetindo o próprio nome atrás da parede.',
          voice: 'narrator',
        },
      ];

    // --- QUARANTINE WING ---
    case 'tl53_quarantine_fuse':
      if (flags.trueLabFuseFound) {
        return [
          {
            text: '* A caixa de disjuntor está vazia. Só restam marcas de queimado em volta do soquete.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Dentro da caixa metálica fria há um **Fusível Principal** intacto, envolto em plástico isolante.',
          voice: 'narrator',
          onCompleteAction: 'tl53_take_fuse',
        },
        {
          text: '* Parece compatível com o Extrator de Determinação no setor leste!',
          voice: 'narrator',
        },
      ];
    case 'tl53_valve_b':
      if (flags.trueLabValveB) {
        return [
          {
            text: '* A Válvula Criogênica B já está totalmente aberta. Um vapor gelado sopra silenciosamente pelo duto.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Você força a pesada **Válvula Criogênica B**. O metal range como se não fosse girado há anos — e finalmente cede!',
          voice: 'narrator',
          onCompleteAction: 'tl53_turn_valve_b',
        },
        {
          text: flags.trueLabValveA
            ? '* Em algum lugar bem acima, uma trava pneumática destranca com um eco profundo! A Sala de Observação deve estar liberada agora.'
            : '* Metade da pressão foi liberada. Ainda parece faltar outra válvula na Câmara Criogênica...',
          voice: 'narrator',
        },
      ];
    case 'tl53_log_24':
      return [
        {
          text: '* REGISTRO #24: "Eu tentei desligar as câmeras hoje. Mas as telas continuaram acesas... mostrando a mim mesma parada atrás da janela."',
          voice: 'narrator',
        },
      ];
    case 'tl53_deadend_bulkhead':
      return [
        {
          text: '* Uma comporta maciça soldada por dentro. Não existe maçaneta — apenas dezenas de riscos verticais feitos na altura de um rosto.',
          voice: 'narrator',
        },
        {
          text: '* (...Definitivamente não queremos saber o que parou de bater aí atrás. Vamos embora.)',
          speaker: 'Chara',
          portrait: 'chara_cold',
          voice: 'chara',
        },
      ];

    // --- MIRROR HALLWAY ---
    case 'tl53_uncanny_mirror':
      return [
        {
          text: '* Você se aproxima do espelho rachado. Seu reflexo demora meio segundo demais para virar a cabeça...',
          voice: 'narrator',
          onCompleteAction: 'tl53_seen_mirror',
        },
        {
          text: '* Quando você pisca, o reflexo já está sorrindo — embora o seu rosto esteja completamente sério.',
          voice: 'narrator',
        },
        {
          text: '* (...Ei. Isso NÃO fui eu.)',
          speaker: 'Chara',
          portrait: 'chara_neutral',
          voice: 'chara',
        },
      ];
    case 'tl53_mirror_keypad':
      if (flags.trueLabMirrorUnlocked) {
        return [
          {
            text: '* O painel biométrico exibe uma luz verde pálida: ACESSO LIBERADO.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Um teclado de 3 dígitos pisca em vermelho: "DIGITE A SENHA DE CONTENÇÃO".',
          voice: 'narrator',
          choices: [
            {
              label: flags.trueLabCodeRead ? 'Digitar 4 - 1 - 9 (do Arquivo)' : 'Tentar 4 - 1 - 9',
              reply: [
                {
                  text: '* *bip... bip... bip...* — UM ESTALO SECO ecoa pela porta leste! A fechadura biométrica se abre.',
                  voice: 'narrator',
                  onCompleteAction: 'tl53_unlock_mirror_door',
                },
              ],
            },
            {
              label: 'Tentar 1 - 2 - 3',
              reply: [
                {
                  text: '* *BZZZZ!* Acesso negado. A luz vermelha pisca mais forte. (Talvez o código esteja no Arquivo Lacrado ao sul do Nexus.)',
                  voice: 'narrator',
                },
              ],
            },
            {
              label: 'Tentar 9 - 9 - 9',
              reply: [
                {
                  text: '* *BZZZZ!* O teclado cheira a poeira aquecida. Procure nos registros do Arquivo Lacrado.',
                  voice: 'narrator',
                },
              ],
            },
          ],
        },
      ];
    case 'tl53_mirror_floor_note':
      return [
        {
          text: '* Um caco de vidro com fita crepe colada: "Se ele piscar antes de você, dê um passo para trás."',
          voice: 'narrator',
        },
      ];

    // --- DT EXTRACTOR CORE ---
    case 'tl53_dt_extractor':
      if (flags.trueLabDtStabilized) {
        return [
          {
            text: '* O Extrator de Determinação agora pulsa em um azul contido e estável. A temperatura da sala caiu.',
            voice: 'narrator',
          },
        ];
      }
      if (!flags.trueLabFuseFound) {
        return [
          {
            text: '* A colossal máquina lembra uma caveira metálica suspensa sobre fios negros. Um painel lateral está carbonizado e sem fusível.',
            voice: 'narrator',
          },
          {
            text: '* ALERTA: FUSÍVEL PRINCIPAL AUSENTE. (Verifique a Ala de Quarentena, ao sul do Nexus e a leste do Arquivo.)',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Você encaixa o **Fusível Principal** encontrado na Quarentena no núcleo do Extrator de Determinação!',
          voice: 'narrator',
          onCompleteAction: 'tl53_stabilize_dt',
        },
        {
          text: '* Por um segundo, uma luz carmesim ilumina cada arranhão das paredes — depois se acalma em um pulso azul profundo. Setor DT estabilizado!',
          voice: 'narrator',
        },
      ];
    case 'tl53_log_25':
      return [
        {
          text: '* REGISTRO #25: "A máquina ainda responde como se respirasse. Quando eu desligo a tomada, o tubo central ainda brilha por quarenta segundos."',
          voice: 'narrator',
        },
      ];
    case 'tl53_dt_side_vat':
      return [
        {
          text: '* Um tanque vazio com um líquido escuro ressecado no fundo. O vidro está quente por dentro.',
          voice: 'narrator',
        },
      ];

    // --- VENTILATION RELAY SEQUENCE (A -> C -> B) ---
    case 'tl53_relay_a':
      if (flags.trueLabCircuitSolved) return [{ text: '* Relé A energizado e estável.', voice: 'narrator' }];
      return [
        {
          text: '* Você puxa a alavanca do **Relé A**. Uma faísca azul salta pelos cabos!',
          voice: 'narrator',
          onCompleteAction: 'tl53_press_relay_a',
        },
      ];
    case 'tl53_relay_b':
      if (flags.trueLabCircuitSolved) return [{ text: '* Relé B energizado e estável.', voice: 'narrator' }];
      return [
        {
          text: '* Você puxa a alavanca do **Relé B**.',
          voice: 'narrator',
          onCompleteAction: 'tl53_press_relay_b',
        },
      ];
    case 'tl53_relay_c':
      if (flags.trueLabCircuitSolved) return [{ text: '* Relé C energizado e estável.', voice: 'narrator' }];
      return [
        {
          text: '* Você puxa a alavanca do **Relé C**.',
          voice: 'narrator',
          onCompleteAction: 'tl53_press_relay_c',
        },
      ];
    case 'tl53_relay_status': {
      if (flags.trueLabCircuitSolved) {
        return [
          {
            text: '* CIRCUITO RESTAURADO! O atalho oeste para a Galeria da Determinação está aberto.',
            voice: 'narrator',
          },
        ];
      }
      const step = Number(flags.trueLabRelayStep ?? 0);
      return [
        {
          text: `* Monitor de corrente — Estágio atual: ${step}/3. (A planta no Arquivo Lacrado diz: **A → C → B**.)`,
          voice: 'narrator',
        },
      ];
    }

    // --- CRYO FREEZER ---
    case 'tl53_valve_a':
      if (flags.trueLabValveA) {
        return [
          {
            text: '* A Válvula Criogênica A já está aberta. O gelo ao redor dela trinca em estalos finos.',
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Você gira a **Válvula Criogênica A** com as duas mãos geladas até o fim da rosca!',
          voice: 'narrator',
          onCompleteAction: 'tl53_turn_valve_a',
        },
        {
          text: flags.trueLabValveB
            ? '* *CLANK!* A pressão caiu nos dois setores! A tranca da Sala de Observação a leste acabou de se soltar.'
            : '* Pressão parcial liberada. Falta girar a Válvula B na Ala de Quarentena.',
          voice: 'narrator',
        },
      ];
    case 'tl53_freezer_shadow':
      return [
        {
          text: '* Uma geladeira desligada há meses... mas há marcas úmidas de pegadas saindo de baixo da porta e desaparecendo no meio da sala.',
          voice: 'narrator',
        },
      ];
    case 'tl53_log_26':
      return [
        {
          text: '* REGISTRO #26: "Eu baixei a temperatura pra ver se eles paravam de escorrer. Em vez disso, começaram a cantar uma melodia que eu nunca ouvi."',
          voice: 'narrator',
        },
      ];

    // --- OBSERVATION DECK ---
    case 'tl53_aux_battery':
      if (flags.trueLabBatteryFound) {
        return [
          {
            text: '* O berço metálico da Célula de Bateria Auxiliar está vazio.',
            voice: 'narrator',
          },
        ];
      }
      if (!flags.trueLabValveA || !flags.trueLabValveB) {
        const missing: string[] = [];
        if (!flags.trueLabValveA) missing.push('Válvula A (Câmara Criogênica)');
        if (!flags.trueLabValveB) missing.push('Válvula B (Ala de Quarentena)');
        return [
          {
            text: `* A trava pneumática da **Célula de Bateria Auxiliar** ainda está pressurizada. Falta abrir: ${missing.join(' e ')}.`,
            voice: 'narrator',
          },
        ];
      }
      return [
        {
          text: '* Com as duas válvulas abertas, a tampa de vidro desliza com um assobio frio! Você recolhe a **Célula de Bateria Auxiliar**.',
          voice: 'narrator',
          onCompleteAction: 'tl53_take_battery',
        },
        {
          text: '* Agora o Gerador Central poderá finalmente ser reativado quando você tiver as quatro chaves!',
          voice: 'narrator',
        },
      ];
    case 'tl53_obs_glass':
      return [
        {
          text: '* Um vidro espelhado de mão única. Do outro lado, três camas vazias — mas os lençóis parecem ter sido puxados há poucos segundos.',
          voice: 'narrator',
        },
      ];
    case 'tl53_obs_final_tape':
      return [
        {
          text: '* Uma fita cassete com a etiqueta "NÃO OUVIR": um chiado longo... seguido por uma voz cansada e embargada de Alphys:',
          voice: 'narrator',
        },
        {
          text: '* "...Se eu não tiver coragem de sair daqui, diga à Undyne que eu sinto muito. Por favor, diga que eu só queria salvar todo mundo."',
          speaker: 'Alphys',
          portrait: 'alphys_nervous',
          voice: 'alphys',
        },
      ];

    // --- UPGRADED GENERATOR CHECK (inside native `true_lab_power`) ---
    case 'inspect_true_lab_generator': {
      if (flags.trueLabPowerRestored) return null; // Let native post-restore text run
      const missing: string[] = [];
      if (!flags.trueLabRedKey) missing.push('Chave Vermelha (Pias)');
      if (!flags.trueLabYellowKey) missing.push('Chave Amarela (Dormitório)');
      if (!flags.trueLabGreenKey) missing.push('Chave Verde (Banheira)');
      if (!flags.trueLabBlueKey) missing.push('Chave Azul (Geladeira)');
      if (!flags.trueLabDtStabilized) missing.push('Estabilizar Extrator DT (com Fusível da Quarentena)');
      if (!flags.trueLabCircuitSolved) missing.push('Circuito de Relés (A → C → B)');
      if (!flags.trueLabBatteryFound) missing.push('Bateria Auxiliar (Observação — Válvulas A e B)');

      if (missing.length > 0) {
        return [
          {
            text: `* O Gerador Central ainda não responde. Faltam: ${missing.join(' · ')}.`,
            voice: 'narrator',
          },
        ];
      }
      return null; // All requirements met → let native generator restore run!
    }

    default:
      return null;
  }
}

export function executeTrueLabAction(
  action: string,
  flags: FlagsRecord,
): ActionOutcome {
  switch (action) {
    case 'tl53_read_archive_code':
      flags.trueLabCodeRead = true;
      return { handled: true, playSfx: 'confirm', save: true };
    case 'tl53_read_relay_blueprint':
      flags.trueLabRelayClueRead = true;
      return { handled: true, playSfx: 'confirm', save: true };
    case 'tl53_take_fuse':
      flags.trueLabFuseFound = true;
      return { handled: true, playSfx: 'save', save: true };
    case 'tl53_turn_valve_a':
      flags.trueLabValveA = true;
      return { handled: true, playSfx: 'door', save: true };
    case 'tl53_turn_valve_b':
      flags.trueLabValveB = true;
      return { handled: true, playSfx: 'door', save: true };
    case 'tl53_seen_mirror':
      flags.trueLabMirrorSeen = true;
      return { handled: true, playSfx: 'hurt', save: true };
    case 'tl53_unlock_mirror_door':
      flags.trueLabMirrorUnlocked = true;
      return { handled: true, playSfx: 'door', save: true, rebuildRooms: true };
    case 'tl53_stabilize_dt':
      if (!flags.trueLabFuseFound) return { handled: true };
      flags.trueLabDtStabilized = true;
      return { handled: true, playSfx: 'save', save: true, rebuildRooms: true };
    case 'tl53_press_relay_a': {
      flags.trueLabRelayStep = 1;
      return {
        handled: true,
        playSfx: 'confirm',
        save: true,
        followupDialogue: [{ text: '* Relé A energizado! (1/3)', voice: 'narrator' }],
      };
    }
    case 'tl53_press_relay_c': {
      if (Number(flags.trueLabRelayStep ?? 0) === 1) {
        flags.trueLabRelayStep = 2;
        return {
          handled: true,
          playSfx: 'confirm',
          save: true,
          followupDialogue: [{ text: '* Relé C acoplado com sucesso! (2/3)', voice: 'narrator' }],
        };
      }
      flags.trueLabRelayStep = 0;
      return {
        handled: true,
        playSfx: 'hurt',
        save: true,
        followupDialogue: [
          { text: '* *CLACK!* Ordem errada — o quadro desarmou e voltou para 0/3. (Dica no Arquivo: **A → C → B**.)', voice: 'narrator' },
        ],
      };
    }
    case 'tl53_press_relay_b': {
      if (Number(flags.trueLabRelayStep ?? 0) === 2) {
        flags.trueLabRelayStep = 3;
        flags.trueLabCircuitSolved = true;
        return {
          handled: true,
          playSfx: 'save',
          save: true,
          rebuildRooms: true,
          followupDialogue: [
            { text: '* *BZZZZ-CLACK!* Os três relés travam em uníssono! A luz de emergência da ala leste acende e o atalho para a Galeria da Determinação se abre!', voice: 'narrator' },
          ],
        };
      }
      flags.trueLabRelayStep = 0;
      return {
        handled: true,
        playSfx: 'hurt',
        save: true,
        followupDialogue: [
          { text: '* *ZAP!* O circuito desarmou e voltou para 0/3. (Tente começar pelo **Relé A**, depois **C**, depois **B**.)', voice: 'narrator' },
        ],
      };
    }
    case 'tl53_take_battery':
      if (!flags.trueLabValveA || !flags.trueLabValveB) return { handled: true };
      flags.trueLabBatteryFound = true;
      return { handled: true, playSfx: 'save', save: true };
    default:
      return { handled: false };
  }
}
