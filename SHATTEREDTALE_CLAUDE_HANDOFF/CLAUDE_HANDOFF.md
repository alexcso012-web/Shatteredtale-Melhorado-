# CLAUDE_HANDOFF — Guia Principal de Transferência (Shatteredtale)

> **Leia este arquivo primeiro.** Ele concentra tudo o que você precisa saber para continuar o desenvolvimento de **Shatteredtale** com segurança, fidelidade narrativa e zero regressões.

---

## 1. O Que é Shatteredtale?
- **Shatteredtale** é uma fangame/AU narrativa de *Undertale* em **português brasileiro (PT-BR)**, rodando em `<canvas>` `320×240` pixel art nativo com síntese musical via **Web Audio API**.
- **Versão mais recente e ativa:** **V7.1.2** (`shatteredtale-refined V7.1.2.html` / `public/shatteredtale-refined.html`).
- **Status dos testes automatizados:** **157/157** testes unitários passando (`npx tsx --test src/**/*.test.ts src/*.test.ts`), `compile_applet` e `tsc --noEmit` verdes.
- **Desenvolvimento creditado no jogo:** `Sr.Kaito`, `Javis`, `Gemini`.

---

## 2. Mapa deste Pacote (`SHATTEREDTALE_CLAUDE_HANDOFF/`)

| Arquivo / Pasta | Conteúdo |
|---|---|
| **`CLAUDE_HANDOFF.md`** | Este índice geral e regras de trabalho. |
| **`BLUE_NATSUKI_SPECIAL_DOSSIER.md`** | Dossiê exclusivo de **Blue Natsuki** (Normal, Genocide e status de Last Breath). |
| **`SHATTEREDTALE_STORY_BIBLE.md`** | Bíblia narrativa: premissa, cânone, cronologia, rotas, finais, memórias de timeline e mistérios abertos. |
| **`ROUTES_AND_BATTLES.md`** | Guia completo de rotas, chefes, inimigos, Omega Flowey, Asriel V5.5, Blue Genocide V5.9 e Gata Preta. |
| **`SHATTEREDTALE_TECHNICAL_DOCUMENTATION.md`** | Arquitetura híbrida (base V4.2 + 20 engines `src/`), build pipeline, saves, áudio, salas e correções. |
| **`SPRITE_CATALOG.md`** | Catálogo detalhado de **todos os 323 PNGs exportados** com dimensões, variantes e grids. |
| **`ORIGINAL_INVENTORY.md`** / `.json` | Inventário bruto dos **177 arquivos originais** do repositório. |
| **`ASSET_MANIFEST.json`** | Manifesto estruturado de todos os PNGs exportados. |
| **`VERIFICATION_REPORT.md`** | Relatório final com contagens verificadas, limitações e checagens. |
| **`CHARACTERS/`** | **20 fichas individuais detalhadas** + `ALL_NPCS_AND_ENEMIES_INDEX.md` cobrindo **todos os 88 membros reais do elenco**. |
| **`SHATTEREDTALE_ASSETS/`** | **323 PNGs transparentes** organizados (`Characters/`, `Enemies/`, `Bosses/`, `Overworld/`, `Spritesheets/`, `Locations/`, `Backgrounds/`, `Effects/`, `Audio/`). |
| **`SOURCE_REFERENCE/`** | Cópia completa e leve de `src/`, `scripts/`, `package.json`, `metadata.json`, `tsconfig.json`, `vite.config.ts` e `index.html`. |

> **Nota crucial sobre assets:** No repositório original **NÃO existem PNGs, spritesheets nem MP3/WAV estáticos**. Tudo é **100% procedural** (Canvas 2D + Web Audio API). Os **323 PNGs** neste pacote foram renderizados diretamente do código real do jogo para servir de referência visual fiel e imediata.

---

## 3. Regras de Ouro de Cânone (NUNCA quebre!)

1. **Blue Natsuki NÃO é o Sans de Undertale.** É metade humano, metade monstro, tem **orelhas de gato**, olho ciano brilhante, cria **lâminas mágicas** e fala em **letras minúsculas com humor seco**.
2. **Zack Natsuki NÃO é o Papyrus.** Tem 15 anos, está há duas semanas na Guarda Real, usa cachecol vermelho esvoaçante e energia de irmão orgulhoso.
3. **O encontro canônico é `Blue Natsuki × Undyne` (`blueUndyneDateDone`).** **NUNCA** confunda com Undyne × Alphys!
4. **Blue Normal ≠ Blue Genocide ≠ Blue Last Breath:**
   - **Blue Genocide** (`src/blueGenocideV59/`): **26 turnos obrigatórios**, ruptura emocional no **Turno 16** (11 falas após o ataque `16 -> 17`), botão `MERCY` bloqueado antes do Turno 16 e **armadilha REAL e letal de False Mercy** se o jogador escolher `MERCY` depois do Turno 16. **NÃO altere sem ordem explícita!**
   - **Blue Last Breath**: **NÃO existe ainda** na V7.1.2 (0 referências no código). Se for criado no futuro, deve ser um módulo **independente**.
5. **Após Omega Flowey, Asgore NÃO volta à Sala do Trono.** Em Shatteredtale, `asgoreDefeated` e `omegaFloweyDefeated` permanecem salvos; para abrir a **Pacifista Verdadeira**, o jogador completa o encontro Blue × Undyne, os 7 eventos V5.3, o Laboratório Verdadeiro (4 chaves) e volta para **`barrier_room`**, onde a sequência final começa automaticamente.
6. **Memórias de Timeline (`src/timeline/`):** **Chara SEMPRE se lembra** de tudo entre Resets; **Blue, Flowey e Gaster** têm memória consciente resetada (`ForgetfulMemory`) fora dos diálogos específicos de combate do Blue Genocide.
7. **My Lady & A Gata Preta do Criador:** Conteúdo original de homenagem afetiva do criador à sua esposa. Preserve sempre com carinho.

---

## 4. Sistemas Mais Delicados (Cuidado ao Editar!)

- **Save System (`src/saveRecovery/`):** Nunca sobrescreva ou apague saves válidos silenciosamente. Mantenha `shatteredtale_timeline_memory_v1` e `shatteredtale_chara_state_v1` **estritamente separados** dos slots `slot_1`..`slot_3`.
- **Engines protegidos (não alterar sem autorização explícita):**
  - `st-blue-v59-engine` (`src/blueGenocideV59/`)
  - `st-omega-flowey-engine` (`src/omegaFlowey/`)
  - `st-v55-engine` (`src/asrielFinaleV55/`)
  - `st-v56-engine` (`src/epilogueV56/`)
  - `st-timeline-engine` (`src/timeline/`)
- **Build pipeline (`scripts/build-refined-html.mjs`):** Sempre rode `node scripts/build-refined-html.mjs` após editar `src/`, seguido de `npx tsx --test src/**/*.test.ts src/*.test.ts` e `npm run lint`. Preserve os builds históricos `shatteredtale-refined V5.2.html`–`V7.1.2.html` intactos na raiz do repositório.
- **Correções recentes que não podem regredir:**
  - `V7.0.1`: Monster Kid (`kid`) em `drawOverworldChar()` + controle de instâncias únicas no Director.
  - `V7.0.2`: Omega Flowey sempre inicia em `phase: 'intro'`.
  - `V7.0.3` / `V7.1`: Proteção de saves, backup ring (3 snapshots), seletor de slots e checkpoint da `throne_room`.
  - `V7.1.1`: Encontro **Blue Natsuki × Undyne** desbloqueado (`src/dateFixV711.test.ts`).
  - `V7.1.2`: `asgore_boss` nunca conta abate falso/XP/LV 2 + auto-reparo `stRepairSpuriousStoryKills()` (`src/asgoreKillFixV712.test.ts`).

---

## 5. Como Começar a Trabalhar Aqui
1. Leia `BLUE_NATSUKI_SPECIAL_DOSSIER.md` e `SHATTEREDTALE_STORY_BIBLE.md`.
2. Consulte `SHATTEREDTALE_TECHNICAL_DOCUMENTATION.md` para localizar o módulo exato em `SOURCE_REFERENCE/src/`.
3. Use `SPRITE_CATALOG.md` + `SHATTEREDTALE_ASSETS/` como referência visual exata (nunca substitua personagens originais por sprites genéricos!).
4. Antes de qualquer mudança estrutural, crie uma nova versão em vez de sobrescrever builds antigos e rode todos os testes.
