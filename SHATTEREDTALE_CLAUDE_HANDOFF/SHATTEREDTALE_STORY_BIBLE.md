# SHATTEREDTALE — Bíblia da História (`STORY BIBLE`)

> **Versão de referência:** Shatteredtale V7.1.2  
> **Nota:** Esta bíblia separa estritamente **fatos confirmados no código**, **regras de lore canônico** e **mistérios ainda não respondidos**. Nenhuma resposta foi inventada para segredos intencionais.

---

## 1. Premissa e Universo

**Shatteredtale** é uma fangame/AU narrativa de *Undertale* inteiramente em português brasileiro (PT-BR), que preserva a estrutura emocional e de exploração do Subterrâneo (Ruínas → Snowdin → Waterfall → Hotland → CORE → New Home → Barreira → Superfície), mas **substitui parte do elenco central por personagens originais** e aprofunda eventos opcionais, encontros, memórias de timeline e finais.

### Principais diferenças canônicas em relação ao Undertale original
| Aspecto | Undertale Original | Shatteredtale (Confirmado) |
|---|---|---|
| Dupla de irmãos em Snowdin | Sans & Papyrus | **Blue Natsuki & Zack Natsuki** (nenhum dos dois é esqueleto!) |
| Interesse romântico de Undyne | Alphys | **Blue Natsuki** (`blueUndyneDateDone`, Terraço Estrelado MTT) |
| Chefe final da Rota Genocida | Sans | **Blue Natsuki** (`blue_boss`, 26 turnos, lâminas mágicas, False Mercy letal) |
| Chefe de Snowdin | Papyrus | **Zack Natsuki** (15 anos, 2 semanas na Guarda Real) |
| Personagens secretos/meta | Gaster / So Sorry / Dog | **W.D. Gaster**, **My Lady** (homenagem à esposa do criador), **A Gata Preta do Criador** (encontro secreto de 12 rodadas) e **Vila FDS** |
| Companheiro de diálogo | Narrador implícito | **Chara** (`src/chara/`) acompanha Frisk ativamente com 12 expressões, reagindo a salas, objetos e rotas |

---

## 2. Cronologia dos Acontecimentos (Ordem Temporal)

1. **Antes da queda de Frisk:** Guerra/selamento dos monstros no Subterrâneo pela Barreira (mencionado em placas `war_plaque` e memórias de New Home). Família Dreemurr (Asgore, Toriel, Asriel) e a história das almas humanas caídas (6 almas presas nos recipientes reais).
2. **Queda de Chara e tragédia original:** Referenciada em New Home (`new_home_garden_memory`, `new_home_basement_coffins`), na presença fantasmagórica/narradora de **Chara** e na origem de **Flowey** / **Asriel**.
3. **Experimentos de Determinação no Laboratório Verdadeiro:** Alphys realiza experimentos com Determinação e cria amalgamados instáveis como **Endogeny**, registrados nos logs 18–26 (`src/truePacifistV53/trueLabRooms.ts`).
4. **Início da campanha atual (Frisk cai nas Ruínas):**
   - **Ato 1 — Ruínas:** Flowey tenta enganar Frisk → Toriel resgata Frisk → puzzles, Vila FDS (opcional), torre dos sinos (expansão de mundo), casa de Toriel (incluindo jardim/solário), confronto contra **Toriel** na saída das Ruínas.
   - **Ato 2 — Snowdin:** Reencontro com Flowey na saída → primeiro encontro com **Blue Natsuki** e **Zack Natsuki** → cães da Guarda Real (Doggo, Dogamy & Dogaressa, Lesser Dog, Greater Dog) → circuitos/puzzles de Zack (`snowdin_ice_puzzle`, `snowdin_zack_gauntlet`, `snowdin_zack_atelier`) → Cidade de Snowdin, Grillby's, Pousada, Biblioteca, Rio Congelado, **Clareira Oculta** (My Lady & Gata Preta) → confronto contra **Zack**.
   - **Ato 3 — Waterfall:** Monster Kid, perseguição de Undyne em 5 fases, Shyren, Vila Temmie, Loja do Gerson, Casa de Napstablook, Casa de Undyne, Corredor Cinzento (**porta de W.D. Gaster** e `gaster_limbo`), **Boneco Furioso**, confronto contra **Undyne** (ou **Undyne a Imortal** na Genocida).
   - **Ato 4 — Hotland & CORE:** Laboratório da Alphys (e Anexo de Análise DT), Fundições, Complexo de Transporte, Clube de Arte (**Mina, Teo, Luma**), Distrito Comercial, programas de TV do **Mettaton**, **RG 01 & RG 02**, **Muffet**, **MTT Resort** (e **Terraço Estrelado MTT** para o encontro Blue × Undyne), **CORE** e confronto contra **Mettaton EX** (ou **Mettaton NEO** na Genocida).
   - **Ato 5 — New Home, Julgamento & Barreira:** A Capital, Casa de Asgore, Subsolo dos Caixões, **Último Corredor / Sala do Julgamento** (onde acontece **Blue Genocide** na Rota Genocida), Sala do Trono e **A Barreira**.
5. **Clímax por rota (ver Seção 3 abaixo).**
6. **Ciclo de Resets / Timelines:** Registrado em `shatteredtale_timeline_memory_v1`. Cada conclusão de rota cria um snapshot histórico preservado fora dos slots de save.

---

## 3. Rotas, Diferenças e Finais

### 3.1. Rota Neutra (`neutral`)
- O jogador enfrenta **Asgore** em luta completa (nunca interrompida precocemente — regra V5.1).
- Em seguida, **Flowey** embosca e inicia a batalha obrigatória de **Omega Flowey** (`src/omegaFlowey/`).
- Após Omega Flowey, o jogador escolhe **poupar** ou **matar** Flowey (`floweyEndChoice`).
- **9 arquétipos de finais Neutros confirmados no código:**
  1. `neutral_family` — *Um Lar Ainda Possível* (Conselho de Toriel, Zack, Undyne e Blue)
  2. `neutral_betrayed_undyne` — *A Confiança Quebrada*
  3. `neutral_exiled_queen_rebellion` — *A Rainha Exilada*
  4. `neutral_undyne_ruler` — *A Era da Capitã*
  5. `neutral_mettaton_ruler` — *O Reino de Mettaton*
  6. `neutral_zack_ruler` — *O Rei Zack*
  7. `neutral_dog_ruler` — *O Cão no Trono*
  8. `neutral_leaderless` — *Um Subsolo Sem Rei*
  9. `neutral_alphys_evacuation` — *A Última Evacuação* (Genocida abortada em Hotland)
- **Ligação coletiva especial (0 abates, LV 1, 0 XP):** Após Omega Flowey, se o jogador não matou ninguém, recebe a ligação esperançosa (`src/progressionV51/specialCall.ts`), seguida pela dica de Flowey (**apenas** se `floweyEndChoice === 'spared'`).

### 3.2. Rota Pacifista → Pacifista Verdadeira (`true_pacifist`)
> **Diferença importante em relação a Undertale original:** Após derrotar Omega Flowey, **Asgore permanece marcado como derrotado** (`asgoreDefeated = true`) e sai da Sala do Trono/Barreira. O jogador **não** luta contra Asgore novamente!

**Fluxo obrigatório (enforced por `src/progressionV51/rules.ts` e `st-v53-engine`):**
1. **Pré-requisitos Pacifistas:** 0 abates, LV 1, 0 XP; Toriel, Zack, Undyne e Mettaton poupados (RG e Muffet não abatidos); laboratório de Alphys visitado; Asgore e Omega Flowey derrotados; **Encontro Blue Natsuki × Undyne** concluído (`blueUndyneDateDone`).
2. **7 Eventos Preparatórios V5.3 (em sequência):**
   1. `tpV53_blueZackDone` — Casa dos Irmãos em Snowdin (`snowdin_brothers_house`)
   2. `tpV53_myLadyCatDone` — Clareira Oculta em Snowdin (`snowdin_secret_glade`)
   3. `tpV53_undyneDone` — Casa de Undyne em Waterfall (`waterfall_undyne_house`)
   4. `tpV53_monsterKidDone` — Ponte do Silêncio em Waterfall (`waterfall_quiet_bridge`)
   5. `tpV53_mettatonDone` — Saguão do MTT Resort (`mtt_resort_lobby`)
   6. `tpV53_alphysPrepDone` — Anexo de Análise DT (`hotland_lab_annex`)
   7. `tpV53_alphysSecretDone` — Laboratório da Alphys (`hotland_lab`)
3. **Laboratório Verdadeiro (`true_lab_*`):** Porta de aço do "Banheiro" em `hotland_lab`. O jogador coleta as **4 chaves** (`Red`, `Yellow`, `Green`, `Blue`), enfrenta **Endogeny**, restaura a energia e conclui `trueLabCompleted`.
4. **Retorno à Barreira (`barrier_room`):** O gatilho `barrier_tp_finale_trigger` inicia automaticamente a sequência V5.5:
   - Interrupção da **Toriel** reunindo o elenco (`preBattleCinema.ts`)
   - **Asriel Dreemurr** (Fase 1 → Hiper Goner → Fase 2 → salvar Almas Perdidas `toriel_asgore`, `undyne`, `alphys`, `blue_zack` → memórias → raio final → conforto opcional `asrielComforted`)
   - Quebra da Barreira (`barrierBroken = true`)
5. **Epílogo V5.6 (`src/epilogueV56/`):** Despertar na Sala do Trono → passeio livre para conversar com todo o elenco (incluindo Asriel no canteiro de flores das Ruínas) → **Pôr do Sol na Superfície** (`surface_overlook`) → Créditos completos com os **88 personagens reais** + créditos de desenvolvimento (`Sr.Kaito`, `Javis`, `Gemini`).

### 3.3. Rota Genocida (`genocide`)
- Esvaziamento de encontros por região → **Toriel** (1 golpe) → **Zack** (batalha balanceada revisada desde a V4.2) → **Undyne a Imortal** → **Mettaton NEO** (1 golpe) → **Blue Natsuki** no Último Corredor (`judgement_hall`, 26 turnos, Turno 16 + False Mercy letal!).
- Abortar a rota em Hotland leva ao final neutro `neutral_alphys_evacuation`.

---

## 4. Regras de Memória entre Resets (Cânone de `src/timeline/`)

- **Chara (`CharaMemory`):** **SEMPRE se lembra** de tudo entre Resets (`aware: true`) — número de resets, rotas concluídas, chefes abatidos, genocídios completos/abortados, total de abates.
- **Blue Natsuki, Flowey e W.D. Gaster (`ForgetfulMemory`):** Em Resets de conclusão de rota, a memória consciente no sistema `Timeline` **sempre retorna para `aware: false`** (reagem apenas por *déjà vu* sutil). *Exceção narrativa:* dentro do combate **Blue Genocide**, os diálogos dos 26 turnos mostram Blue lembrando claramente da superfície e dos loops.

---

## 5. Mistérios Intencionais (NÃO inventar respostas!)

- **Origem exata da porta cinzenta e do `gaster_limbo`:** W.D. Gaster observa variáveis e anomalias de código como uma "equação interrompida", sem explicação definitiva de seu passado ou ligação familiar.
- **Fendas silenciosas (`ruins_crack_chamber`, `inspect_glade_crack`):** "Costuras frouxas" neste mundo mencionadas por Chara — deixadas intencionalmente em aberto.
- **Metáfora da "My Lady" e da "Gata Preta do Criador":** Conteúdo metalinguístico e de homenagem afetiva ao criador e sua esposa — intencionalmente fora da tragédia principal da Barreira.
- **Natureza e cor exata da alma de Blue Natsuki:** Apenas estabelecido que é "metade humano, metade monstro".
- **Blue Last Breath:** Ainda não existe no código da V7.1.2.
