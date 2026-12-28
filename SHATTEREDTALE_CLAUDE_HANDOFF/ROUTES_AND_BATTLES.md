# SHATTEREDTALE — Documentação das Rotas e Batalhas

> **Versão de referência:** Shatteredtale V7.1.2  
> Todos os números de HP/ATK/DEF/XP/G abaixo foram extraídos diretamente da tabela real de inimigos (`br`) em `shatteredtale-refined V7.1.2.html` e dos módulos TypeScript em `src/`.

---

## 1. Visão Geral dos Chefes e Mini-Chefes

| ID | Nome | HP | ATK | DEF | XP | Gold | Módulo Especial |
|---|---|---:|---:|---:|---:|---:|---|
| `flowey_tutorial` | Flowey | — | — | — | 0 | 0 | Script principal (tutorial 3 turnos → Toriel) |
| `toriel_boss` | Toriel | 260 | 7 | 2 | 150 | 0 | Script principal |
| `zack_boss` | Zack Natsuki | 300 | 10 | 5 | 200 | 65 | Script principal (balanceado na V4.2) |
| `undyne_boss` | Undyne / Undying | 380 | 13 | 7 | 500 | 90 | Script principal + `src/puzzles/undyneChase.ts` |
| `royal_guards` | RG 01 & RG 02 | 260 | 14 | 9 | 220 | 85 | Script principal |
| `muffet_boss` | Muffet | 340 | 15 | 8 | 300 | 110 | Script principal |
| `mettaton_boss` | Mettaton EX | 460 | 16 | 9 | 800 | 160 | Script principal |
| `mettaton_neo` | Mettaton NEO | 30000 | 90 | 9 | 50000 | 0 | Script principal (Genocida) |
| `amalgamate_endogeny` | Endogeny | 200 | 9 | 12 | 0 | 0 | Script principal / `src/truePacifistV53/` |
| `asgore_boss` | ASGORE | 460 | 14 | 12 | 0 | 150 | `src/asgoreRemake/` (`st-asgore-engine`) |
| `omega_flowey_boss` | OMEGA FLOWEY | 520 | 16 | 10 | 0 | 0 | `src/omegaFlowey/` (`st-omega-flowey-engine`) |
| `asriel_boss` | ASRIEL DREEMURR | 9999 | 15 | 99 | 0 | 0 | `src/asrielFinaleV55/` (`st-v55-engine`) |
| `blue_boss` | Blue Natsuki | 180 | 11 | 7 | 99999 | 0 | `src/blueGenocideV59/` (`st-blue-v59-engine`) |
| *(secreto)* | A Gata Preta do Criador | — | — | — | 0 | 0 | `src/secretCat/` (`st-secret-cat-engine`) |

> ⚠️ **Bug crítico já corrigido na V7.1.2 (`asgore_boss`):** Asgore destrói o botão `MERCY`, portanto sua derrota na Rota Neutra é uma etapa obrigatória de história e **NÃO** deve jamais incrementar `killsCount`, conceder XP ou quebrar `friskUndyneTrust`. A função `stRepairSpuriousStoryKills` repara saves antigos automaticamente ao carregar.

---

## 2. Batalhas Principais em Detalhe

### 2.1. ASGORE (`asgore_boss`) — `src/asgoreRemake/`
- **Contexto:** Sala do Trono / Barreira. Asgore destrói o botão `POUPAR`. Na V5.1+, a primeira batalha **nunca** é interrompida precocemente por Toriel.
- **Padrões de ataque (`src/asgoreRemake/patterns.ts`):**
  `tridente_real`, `chuva_cruzada`, `helice_dourada`, `pinca_de_chama`, `cascata_ricochete`, `coroa_fechada`, `danca_do_tridente`, `muralha_alternada`, `eclipse_escarlate`, `ultima_promessa`.
- **Mecânica de tridente / alma:** Varreduras horizontais azuis (fique parado) e laranjas (continue se movendo), anéis de fogo com abertura, conversas que reduzem levemente o dano (`asgoreTalkCount >= 2` reduz de 11 para 8 no fallback).
- **Saída:** Transição direta para a emboscada de Flowey → **Omega Flowey**.

### 2.2. OMEGA FLOWEY (`omega_flowey_boss`) — `src/omegaFlowey/`
- **Contexto:** Obrigatório após Asgore na Rota Neutra e pré-requisito estrito do True Lab (`src/progressionV51/rules.ts`).
- **Sequência de fases (`OmegaPhase`):**
  `intro` → `menu` → `fight_timing` / `fight_anim` → `nightmare_dodge` → `soul_intro` → `soul_minigame` → `soul_break` (para as **6 Almas Humanas**) → `finale_transition` → `finale_dodge` → `final_blow_menu` → `fake_gameover` → `soul_rebellion` → `defeat_anim` → `victory`.
- **Nota de correção V7.0.2:** A batalha **DEVE** inicializar em `phase: 'intro'` (nunca direto em `nightmare_dodge`), garantindo `INTRO → MENU INICIAL → AÇÃO DO JOGADOR → PRIMEIRO ATAQUE` sem dano prematuro.
- **Ataques de pesadelo:** `finger_guns`, `vine_jaws`, `petal_bombs`, `flamethrower`, `flytrap_eyes`, `save_glitch_storm` (rewind do ARQUIVO 02!), `finale_barrage`.
- **6 Minijogos das Almas Humanas (`HUMAN_SOULS`):**
  1. **Ciano (Paciência):** Fique imóvel nas lâminas ciano.
  2. **Laranja (Bravura):** Não pare de se mover nas ondas laranja.
  3. **Azul (Integridade):** Salte sobre sapatilhas e espinhos.
  4. **Roxa (Perseverança):** Troque de linha (cima/baixo).
  5. **Verde (Bondade):** Gire o escudo (setas) para bloquear.
  6. **Amarela (Justiça):** Atire nos alvos com `[Z / Enter / Espaço]`.
- **Pós-vitória:** Marca `omegaFloweyDefeated = true` e `asgoreDefeated = true`, escolha final `floweyEndChoice` (`spared` / `killed`).

### 2.3. ASRIEL DREEMURR (`asriel_boss`) — `src/asrielFinaleV55/`
- **Contexto:** Clímax exclusivo da **Rota Pacifista Verdadeira**, acionado automaticamente ao entrar em `barrier_room` após concluir os 7 eventos V5.3 + o Laboratório Verdadeiro (4 chaves).
- **Subestágios (`BattleSubStage`):**
  `phase1_intro` → `menu` → `speech` → `dodge` → `refuse` ("Mas recusou") → `hyper_goner` → `phase2_transform` → `phase2_intro` → `save_unlock` → `lost_soul_menu` / `lost_soul_dodge` / `lost_soul_saved` → `memories` → `asriel_breakdown` → `final_beam` → `final_survive` (HP exibido até `0.0000000001`) → `done`.
- **4 Almas Perdidas (`LostSoulDef`):**
  1. `toriel_asgore` (bit 1)
  2. `undyne` (bit 2)
  3. `alphys` (bit 4)
  4. `blue_zack` (bit 8)
- **Checkpoints internos:** `checkpoint1Saved`, `checkpoint2Saved`.
- **Saída:** Cena pós-batalha (`postBattleCinema.ts`) com opção de confortar Asriel (`asrielComforted`) → Despertar na Sala do Trono (`src/epilogueV56/`).

### 2.4. BLUE GENOCIDE (`blue_boss`) — `src/blueGenocideV59/` ⚠️ PROTEGIDO!
> **NÃO MODIFICAR mecânicas, textos, turnos, Turno 16 ou armadilha False Mercy!**
- **Total de turnos:** `BLUE_V59_TOTAL_ROUNDS = 26`.
- **Turno de ruptura:** `BLUE_V59_BREAK_ROUND = 16` (executa monólogo de 11 falas estritamente na transição `16 -> 17`).
- **Trava de `MERCY`:** `mercyUnlocked` inicia `false` e só vira `true` ao fim do monólogo do Turno 16.
- **Se escolher `FIGHT` após Turno 16:** Reação `BLUE_V59_CONTINUE_FIGHT_REACTION` → tranca `mercyUnlocked = false` novamente → continua Turnos 17–26.
- **Se escolher `MERCY` após Turno 16:** Diálogo `BLUE_V59_FALSE_MERCY_LINES` (corte de música na fala `"...não."`) → armadilha real e letal em `src/blueGenocideV59/trap.ts`:
  - `lock` (`0.65s`): Fecha caixa para `72×64` + paredes de ossos + anel ciano.
  - `blades` (`1.95s`): 8 lâminas mágicas girando com linhas de telégrafo vermelhas.
  - `crush` (até `4.2s`): Lâminas convergem; causa `max(10, ceil(maxHp / 7))` de dano a cada `0.16s` até HP chegar a `0` (`lethal: true`).
  - Game Over customizado com `BLUE_V59_FALSE_MERCY_DEATH_LINES`.
- **Karma e Esquiva:** Geridos no script principal via `t.blueKarma` e `t.blueDodgeOffset`.

### 2.5. BLUE LAST BREATH
- **Status:** **Não implementado na V7.1.2 (0 referências no código).** Deverá ser criado como módulo separado caso solicitado futuramente.

### 2.6. A GATA PRETA DO CRIADOR (Encontro Secreto) — `src/secretCat/`
- **Isolamento:** Totalmente independente da progressão de rotas. Registra vistos em `CatSeenRegistry` (`pacifist`, `neutral`, `genocide`).
- **Comportamento por rota:**
  - **Pacifista / Neutro:** 12 rodadas completas de batalha lúdica:
    1. *Novelo Desenrolado*, 2. *Patadas de Aviso*, 3. *Derrubar a Caneca*, 4. *Ponto de Laser*, 5. *Salto Surpresa*, 6. *Corrida das 3 da Manhã*, 7. *Caixa de Papelão*, 8. *Mariposa na Janela*, 9. *Arranhão Duplo*, 10. *Petiscos Voadores*, 11. *Soneca no Teclado*, 12. *Grande Bagunça Felina*.
  - **ACT especial `my_lady`:** Dedicatória especial e repetível à esposa do criador ("My Lady"), com corações dourados e halo rosa.
  - **Genocida:** Não luta — diz sua fala (`genocide_line`) e foge (`genocide_flee`).

### 2.7. Inimigos Regulares e Duplas
- **Ruínas:** `dummy`, `froggit`, `whimsun`, `moldsmal`, `loox`, `vegetoid`, `napstablook`, dupla `froggit_whimsun`.
- **Snowdin:** `snowdrake`, `icecap`, `chilldrake`, `doggo`, `dogamy_dogaressa`, `lesser_dog`, `greater_dog`, dupla `snowdrake_icecap`.
- **Waterfall:** `aaron`, `woshua`, `moldbygg`, `shyren`, `mad_dummy`, dupla `aaron_woshua`.
- **Hotland:** `vulkin`, `tsunderplane`, `pyrope`, `royal_guards`, `muffet_boss`, dupla `vulkin_tsunderplane`.
- **CORE:** `final_froggit`, `knight_knight`, `madjick`, `mettaton_boss`, `mettaton_neo`.
- **Verdadeiro Laboratório:** `amalgamate_endogeny`.
