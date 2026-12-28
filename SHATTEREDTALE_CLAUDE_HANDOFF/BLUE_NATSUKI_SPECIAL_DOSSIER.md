# BLUE NATSUKI — Dossiê Especial de Personagem

> **Versão de referência:** Shatteredtale V7.1.2  
> **Fontes verificadas:** `src/epilogueV56/castAndDialogues.ts`, `src/blueGenocideV59/*`, `src/visuals/overworldSprites.ts`, `src/visuals/battleSprites.ts`, `src/visuals/portraits.ts`, `src/timeline/dialogues.ts`, `src/timeline/types.ts`, `shatteredtale-refined V7.1.2.html`

> ⚠️ **Regra de ouro de fidelidade:** **Blue Natsuki NÃO é o Sans de Undertale.** Ele é um personagem original criado para Shatteredtale. **Nunca** substitua seu lore, personalidade, visual, relações ou batalha pelo Sans original.

---

## 1. Identidade e História Base

- **Nome completo:** Blue Natsuki
- **Nomes alternativos / apelidos:** Blue, BLUE (na batalha Genocida)
- **Espécie:** Metade humano, metade monstro (*confirmado diretamente no `checkText` de `blue_boss`: `"* BLUE — ATK 1 / DEF 1. Metade humano, metade monstro. Consegue criar armas mágicas e se lembra de tudo."`*)
- **Idade:** Não confirmada explicitamente no código (irmão de Zack Natsuki, que tem 15 anos confirmados).
- **Família:** Irmão de **Zack Natsuki** (vivem juntos em `snowdin_brothers_house` — Casa de Blue & Zack, em Snowdin).
- **Primeira aparição:** `snowdin_forest_entry` (cena `blue_first_encounter`).
- **Papel no universo:** Personagem central/protagonista secundário, interesse romântico de **Undyne** (e NÃO Alphys — regra explícita em `src/epilogueV56/castAndDialogues.ts`), parceiro cômico do irmão Zack e chefe final da **Rota Genocida** (`blue_boss` no Último Corredor / `judgement_hall`).

### Personalidade e Maneira de Falar
- **Estilo de fala:** Letras minúsculas, humor seco, tranquilo e irônico (regra canônica documentada em `src/epilogueV56/castAndDialogues.ts`: *"Blue speaks in lowercase dry humor"*).
- **Comportamento:** Descontraído, observador, gosta de cochilar no posto/sofá, joga xadrez, aprecia café e cookies (`Cookie do Blue`), mas percebe imediatamente anomalias e mudanças na expressão de Frisk.
- **Qualidades:** Inteligente, leal ao irmão Zack, empático, corajoso sob pressão, extremamente perspicaz para notar inconsistências ("peças do tabuleiro").
- **Defeitos / vulnerabilidades:** Cansaço emocional profundo diante dos resets, tendência a mascarar dor com piadas secas, dificuldade em confiar após ver tudo se apagar repetidamente.
- **Medos e motivações:** Proteger o vínculo com Zack, Undyne e os amigos; evitar que os dias vividos na superfície desapareçam outra vez com um único clique de Reset.

---

## 2. Aparência Visual

- **Cabelo / traços marcantes:** Cabelo escuro com **orelhas de gato** (características em todos os sprites e retratos — nunca remova!).
- **Olhos:** Olho esquerdo sombreado/normal; olho direito **brilha em ciano intenso** em combate, alerta ou modo sério (`drawBlue(..., glowingEyes)` e poses de batalha).
- **Roupa:** Casaco/jaqueta azul aberta sobre camiseta branca com detalhe escuro/zíper central, cachecol/gola escura, calça escura e **pantufas claras/fofas**.
- **Diferenças em relação a Undertale original:** Não é um esqueleto; é meio-humano/meio-monstro com orelhas de gato, lâmina/energia mágica invocada na mão e estilo próprio de retrato.

---

## 3. Relações Principais

| Personagem | Relação em Shatteredtale (Confirmada no código) |
|---|---|
| **Zack Natsuki** | Irmão (mora junto em `snowdin_brothers_house`). Zack tem energia de "irmão mais velho orgulhoso/entusiasmado" e recruta recente da Guarda Real; Blue apoia e provoca o irmão com carinho. |
| **Undyne** | **Interesse romântico / encontro canônico (`blueUndyneDateDone`).** O encontro acontece no **MTT Resort → Terraço Estrelado MTT** (`hotland_date_terrace`). **NUNCA** troque Undyne×Blue por Undyne×Alphys! |
| **Frisk** | Relação dinâmica por rota: amigável e observadora no Pacifista/Neutro; confronto emocional devastador na Genocida. |
| **W.D. Gaster** | **Não confirmado em diálogo direto de parentesco/criação.** Existe evento de porta pós-jogo (`talk_blue_postgame_gaster_door`) e ambos participam do ecossistema de anomalias de código/limbo. Qualquer teoria extra permanece **Não confirmada**. |
| **Alphys** | Auxilia no evento do encontro de Blue e Undyne (`talk_alphys_resort_date`, `recruit_alphys_for_date`). |
| **Chara** | Chara observa/comenta ações no mundo e é a única que mantém memórias explícitas entre Resets no sistema `Timeline`. |

---

## 4. Natureza da Alma, Determinação, Poderes e Memórias

- **Natureza da alma:** **Não confirmado** o traço/cor exata da alma humana parcial no código (sabe-se apenas pelo `checkText` que é metade humano, metade monstro).
- **Determinação:** Não é atribuída explicitamente a Blue uma alma de Determinação pura como Frisk; sua resistência é narrativa/emocional e focada em leitura de padrão e fadiga.
- **Criação de armas mágicas:** Confirmado no `checkText` e nos sprites/ataques: Blue cria **lâminas mágicas ciano** (`blue_battle_poses_sheet.png`, `src/blueGenocideV59/trap.ts` com 8 lâminas mágicas convergentes).
- **Estatísticas em `blue_boss`:**
  - `checkText`: `ATK 1 / DEF 1` (lore narrativo).
  - Estatísticas reais do banco de inimigos: `hp: 180`, `maxHp: 180`, `atk: 11`, `def: 7`, `xpReward: 99999`, `goldReward: 0`, `boss: true`, `fleeable: false`.
- **Habilidades relacionadas a Sans:** A estrutura mecânica de julgamento final (esquiva, Karma/dano residual `t.blueKarma`, fadiga em 26 turnos, `MERCY` destravada após monólogo) lembra estruturalmente o arquétipo de chefe final de julgamento — mas **toda a escrita, lâminas, visual e história pertencem exclusivamente a Blue Natsuki.**
- **⚠️ Regra sutil das memórias dos Resets (ATENÇÃO!):**
  - No módulo `src/timeline/dialogues.ts` (`ForgetfulMemory`), a memória **consciente** de Blue (`store.memories.blue.aware`) é **sempre zerada** (`false`) em Resets de conclusão de rota: fora da luta Genocida, ele reage **apenas** com *déjà vu* sutil e leitura de expressão.
  - Já **dentro** do arco da **Batalha Genocida (`src/blueGenocideV59/dialogues.ts`)**, o próprio `checkText` e os diálogos dos 26 turnos mostram Blue lembrando explicitamente dos dias vividos na superfície e de acordar de volta em Snowdin. **Preserve essa distinção** — não "conserte" um sistema sobrescrevendo o outro sem decisão explícita do criador!

---

## 5. As Três Versões — ESTRITAMENTE SEPARADAS

### 5.1. Blue Normal (Pacifista / Neutro / Overworld / Encontro)
- **Contexto:** Aparece em Snowdin (`snowdin_forest_entry`, `snowdin_brothers_house`, `snowdin_hot_cocoa_hut`, `snowdin_town`), Waterfall (`waterfall_undyne_house`), Hotland (`hotland_blue_walk`, `hotland_date_terrace`), e no epílogo/clímax da Pacifista Verdadeira (`src/asrielFinaleV55/sprites.ts`).
- **Encontro com Undyne:** Flag `blueUndyneDateDone`. Exige Alphys, ausência de abates e vínculo adequado (corrigido definitivamente na **V7.1.1**, ver `src/dateFixV711.test.ts`).
- **Reunião com os Irmãos (V5.3):** Evento `tpV53_blueZackDone` na Casa dos Irmãos em Snowdin (`snowdin_brothers_house`).
- **Almas Perdidas (Asriel V5.5):** Aparece junto de Zack (`id: 'blue_zack'`) no combate final contra Asriel Dreemurr.

### 5.2. Blue Genocide (`src/blueGenocideV59/` — NÃO MODIFICAR SEM AUTORIZAÇÃO!)
- **Local:** `judgement_hall` (O Último Corredor — Sala do Julgamento), apenas na Rota Genocida.
- **Módulo isolado:** `src/blueGenocideV59/` exposto em `window.__ST_BLUE_V59__` (`st-blue-v59-engine`).
- **Estrutura preservada (26 turnos obrigatórios):**
  - **Turnos 1–5:** Ironia, provocações e primeiros sinais de memória dos resets.
  - **Turnos 6–10:** Frustração crescente e lembranças dos dias reais vividos na superfície (vento quente, sol, acordar de volta em Snowdin).
  - **Turnos 11–15:** Confronto direto e pessoal contra quem aperta o botão de reiniciar.
  - **Turno 16 (`BLUE_V59_BREAK_ROUND = 16`):** Ruptura emocional! Somente **após** o ataque do Turno 16 terminar (transição `16 -> 17`), executa o longo monólogo `BLUE_V59_TURN_16_MONOLOGUE` (11 falas, orelhas caídas, pose `exhausted`) e **destrava o botão POUPAR (`mercyUnlocked = true`)**.
  - **Encruzilhada pós-Turno 16:**
    - Se o jogador escolhe **LUTAR (`FIGHT`)**: Executa `BLUE_V59_CONTINUE_FIGHT_REACTION` (3 falas), tranca `mercyUnlocked = false` novamente e continua normalmente do **Turno 17 ao Turno 26**.
    - Se o jogador escolhe **POUPAR (`MERCY`)**: Executa `BLUE_V59_FALSE_MERCY_LINES` (6 falas, transição de alívio → frio/sombrio `trap_cold`, `pauseMusic: true`), depois ativa a **armadilha REAL e letal de False Mercy (`src/blueGenocideV59/trap.ts`)**:
      - Fase `lock` (`0.0–0.65s`): Fecha a caixa de batalha para `72×64` em torno da alma com barras de ossos nas 4 paredes e anel ciano pulsante.
      - Fase `blades` (`0.65–1.95s`): Invoca **8 lâminas mágicas** girando com linhas de telégrafo vermelhas.
      - Fase `crush` (`1.95–4.2s`): Lâminas convergem até a alma, causando ticks reais de dano (`max(10, ceil(maxHp / 7))` a cada `0.16s`) até HP chegar a `0` (`lethal: true`), acionando o Game Over especial com `BLUE_V59_FALSE_MERCY_DEATH_LINES`.
  - **Turnos 17–26:** Ressaca emocional após o jogador rejeitar a trégua até o fim da linha no Turno 26.
- **Mecânica de Karma e Esquiva:** O código principal controla `t.blueKarma` (barra visual de HP roxa/dano residual) e `t.blueDodgeOffset` (esquiva quando `lastDamage === 0`).
- **Botão POUPAR trancado:** Antes do fim do monólogo do Turno 16, o botão POUPAR fica estritamente bloqueado (`mercyUnlocked = false`).

### 5.3. Blue Last Breath
> **Status verificado no código (V7.1.2): NÃO IMPLEMENTADO / NÃO ENCONTRADO.**
- Uma varredura completa em `src/`, `scripts/`, `shatteredtale-refined V7.1.2.html` e `Shatteredtale_V4.2__2__b9b5310d.html` retornou **0 ocorrências** de `last_breath`, `lastBreath` ou `Last Breath`.
- **Importante para Claude:** Caso o criador peça para implementar *Blue Last Breath* no futuro, ele deve ser criado como um **sistema totalmente independente**, **sem depender nem alterar** `Blue Normal` nem `src/blueGenocideV59/`. Nenhum sprite ou código foi inventado aqui.

---

## 6. Inventário de Sprites e Variantes de Blue

Todos os PNGs estão em `SHATTEREDTALE_ASSETS/Characters/Blue/` e `SHATTEREDTALE_ASSETS/Spritesheets/`:

| Arquivo | Tipo | Uso / Pose |
|---|---|---|
| `blue_overworld_down.png`, `up`, `left`, `right` | Overworld parado | 4 direções |
| `blue_walking_down.png`, `up`, `left`, `right` | Overworld andando | 4 direções (frame de passo) |
| `blue_overworld_glowing_eyes.png` | Overworld variante | Olhos brilhando em ciano |
| `blue_asriel_finale.png` | Cena V5.5 | Sprite do clímax Pacifista Verdadeiro |
| `blue_battle_normal.png` | Batalha | Pose normal |
| `blue_battle_genocide.png` | Batalha Genocida | Pose `attacking` (mão erguida + orbe ciano) |
| `blue_genocide_angry.png` | Batalha Genocida | Pose `angry` (dentes cerrados + orbe) |
| `blue_genocide_tired.png` | Batalha Genocida | Pose `tired` (suor, fadiga) |
| `blue_genocide_exhausted.png` | Batalha Genocida | Pose `exhausted` (orelhas caídas, Turno 16) |
| `blue_genocide_mercy_offer.png` | Batalha Genocida | Pose `mercy_offer` (olhos fechados, sorriso triste) |
| `blue_genocide_trap_cold.png` | Batalha Genocida | Pose `trap_cold` (sombra no rosto + olho ciano frio) |
| `blue_genocide_glow.png` | Batalha Genocida | Variante de brilho |
| `portrait_blue_*.png` (10 arquivos) | Retratos `38×38` | `calm`, `smirk`, `serious`, `anxious`, `flustered`, `happy`, `sad`, `shocked`, `tired`, `wink` |
| `Spritesheets/blue_overworld_sheet.png` | Spritesheet `2×4` | 4 direções × (idle, walk) |
| `Spritesheets/blue_battle_poses_sheet.png` | Spritesheet `4×2` | Todas as 8 poses de batalha lado a lado |
| `Bosses/blue_genocide_trap_lock.png`, `blades`, `crush` | Overlay `320×240` | As 3 fases da armadilha de False Mercy |
