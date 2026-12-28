# SHATTEREDTALE — Documentação Técnica e Arquitetura

> **Versão atual:** Shatteredtale V7.1.2  
> **Stack:** TypeScript + HTML5 Canvas 2D (`320×240` pixel art nativo) + Web Audio API + React/Vite wrapper + esbuild bundle injector.

---

## 1. Como o Jogo é Compilado (Arquitetura de Build)

Shatteredtale possui uma arquitetura híbrida **vital de entender antes de editar**:

1. **Base legada (`public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html`, `1.82 MB`):** Contém o jogo-base completo (salas, diálogo, batalha, NPCs, inventário, save, áudio base).
2. **Módulos TypeScript modernos (`src/` — 52.772 linhas):** Cada grande evolução foi criada como um módulo isolado e testado com `node:test`.
3. **Injetor de build (`scripts/build-refined-html.mjs`, `2.647 linhas`):**
   - Empacota **20 módulos TypeScript** com `esbuild` em `<script id="st-*-engine">` independentes e os injeta no HTML final `public/shatteredtale-refined.html` (e espelha em `shatteredtale-refined V7.1.2.html`).
   - Aplica patches cirúrgicos verificados sobre o script principal da base V4.2 (ex.: V7.0.1 Monster Kid/instâncias, V7.1 proteção de saves, V7.1.1 encontro Blue × Undyne, V7.1.2 reparo de abate falso do Asgore).
4. **Wrapper React (`src/App.tsx`):** Exibe o iframe apontando para `/shatteredtale-refined.html` e botão de download para a versão atual.

### Comandos Principais
- `npm run dev` — Roda `node scripts/build-refined-html.mjs` e inicia Vite na porta `3000`.
- `npm run build` — Recompila o HTML refinado e o app React (`dist/`).
- `npm run lint` — `tsc --noEmit` (checagem TypeScript).
- Testes unitários: `npx tsx --test src/**/*.test.ts src/*.test.ts` (**157/157 passando na V7.1.2**).

---

## 2. Mapa dos 20 `<script>` Engines Injetados

| # | Script ID | Fonte em `src/` | Responsabilidade | Status |
|---:|---|---|---|---|
| 0 | `st-visual-engine` | `src/visuals/` | Sprites overworld, batalha, retratos 38×38, 63 tiles, 25 props, efeitos, paleta | Ativo |
| 1 | `st-director-engine` | `src/director/` | Diretor de cutscenes em tempo real (50 cenas, coreografia, render, controle de instâncias) | Sensível |
| 2 | `st-battle-fx-engine` | `src/battleVisuals/` | Temas de arena, projéteis refinados e molduras de batalha | Ativo |
| 3 | `st-puzzles-engine` | `src/puzzles/` | Puzzles de Hotland, Zack e perseguição de Undyne (5 fases) | Ativo |
| 4 | `st-death-engine` | `src/death/` | Animação de estilhaçamento da ALMA no Game Over | Ativo |
| 5 | `st-secret-cat-engine` | `src/secretCat/` | Encontro secreto da Gata Preta do Criador (12 rodadas) | Isolado |
| 6 | `st-charm-engine` | `src/charm/` | Humor, expansões de personagens e 34 trilhas Web Audio (`SOUNDTRACK_TRACKS`) | Ativo |
| 7 | `st-omega-flowey-engine` | `src/omegaFlowey/` | Batalha reimaginada de Omega Flowey + 6 almas | **PROTEGIDO** |
| 8 | `st-timeline-engine` | `src/timeline/` | Memória de Timeline, menu dinâmico e regras de esquecimento | **PROTEGIDO** |
| 9 | `st-chara-engine` | `src/chara/` | Companheiro Chara (12 humores, falas reativas a salas/objetos/rotas) | Ativo |
| 10 | `st-world-engine` | `src/worldExpansion/` | Expansão de salas extras (`ruins_bell_tower`, `toriel_home_sunroom`, etc.) | Ativo |
| 11 | `st-v51-engine` | `src/progressionV51/` | Regras de progressão, trava do True Lab, ligação especial pós-Omega Flowey | **CRÍTICO** |
| 12 | `st-asgore-engine` | `src/asgoreRemake/` | Remake da batalha de Asgore (10 padrões) | Ativo |
| 13 | `st-v53-engine` | `src/truePacifistV53/` | 7 eventos preparatórios Pacifista Verdadeiro + salas/terror do True Lab | Ativo |
| 14 | `st-v55-engine` | `src/asrielFinaleV55/` | Final Pacifista Verdadeiro completo e Asriel Dreemurr | **PROTEGIDO** |
| 15 | `st-v56-engine` | `src/epilogueV56/` | Despertar, mundo pós-jogo, elenco (88 nomes), pôr do sol e créditos | **PROTEGIDO** |
| 16 | `st-blue-v59-engine` | `src/blueGenocideV59/` | 26 turnos do Blue Genocide, Turno 16 e armadilha False Mercy | **PROTEGIDO** |
| 17 | `st-evolution-v60-engine` | `src/evolutionV60/` | Atmosfera por região, placas, partículas e juice de batalha | Ativo |
| 18 | `st-evolution-v70-engine` | `src/evolutionV70/` | Cadência de voz/diálogo, Eco/Valor, sliding em cantos, iluminação e graze | Ativo |
| 19 | `st-save-recovery-v703` | `src/saveRecovery/` | Seletor de slots, proteção contra sobrescrita, ring de 3 backups, hash de integridade | **CRÍTICO** |
| 20 | *(script principal)* | Base V4.2 + patches | Motor principal de jogo, 144 salas, batalha, NPCs, inventário, save | **MUITO SENSÍVEL** |

---

## 3. Detalhamento dos Sistemas Principais

### 3.1. Renderização de Sprites e Assets (100% Procedural)
- **Não existem PNGs, spritesheets nem arquivos MP3/WAV no jogo original.** Tudo é desenhado em tempo real no `<canvas>` `320×240` pelos módulos `src/visuals/` (`overworldSprites.ts`, `battleSprites.ts`, `portraits.ts`, `tiles.ts`, `props.ts`, `effects.ts`, `palette.ts`, `pixel.ts`).
- **Fallback no script principal:** Para inimigos regulares fora de `froggit`/`final_froggit`, `Qe()` no script principal desenha os sprites diretamente com retângulos pixelados (`i(ctx, x, y, w, h, col)`).
- **Correção V7.0.1:** `drawOverworldChar()` agora despacha corretamente `kid` / `monster_kid` / `kid_monster_npc` / `tpv53_kid_npc` para `drawMonsterKid()`, eliminando o bug do retângulo.
- **Pacote exportado:** Para facilitar o trabalho de Claude, todos os sprites foram renderizados fielmente em PNGs transparentes em `SHATTEREDTALE_ASSETS/`.

### 3.2. Diretor de Cenas & Controle de Instâncias (`src/director/`)
- Coordena **50 cenas** (`scenes.ts`), coreografia (`choreography.ts`) e desenho (`renderer.ts`).
- Possui `CharacterInstanceRecord` com `ownership` (`director | npc | follower | cutscene`) e `renderState` (`active | exiting | fading | released`) para impedir duplicação de personagens na mesma sala (V7.0.1).

### 3.3. Sistema de Salvamento & Proteção (`src/saveRecovery/`)
- **Chaves no `localStorage`:**
  - Save ativo: `shatteredtale_ruins_save_v1`
  - Slot ativo: `shatteredtale_active_save_slot_v2`
  - Slots: `slot_1`, `slot_2`, `slot_3`
  - Backup imediato: `shatteredtale_save_backup_v1`
  - Checkpoint da Sala do Trono: `shatteredtale_throne_checkpoint_v1`
  - Histórico rotativo (últimos 3 snapshots): `shatteredtale_save_history_v1`
  - Memória de Timeline (estritamente separada!): `shatteredtale_timeline_memory_v1`
  - Memória de Chara: `shatteredtale_chara_state_v1`
- **Regras V7.1:** Validação de integridade (`computeSaveIntegrityHash`), bloqueio de downgrade silencioso (`wouldSilentlyDowngradeSave`), recuperação automática de backup/histórico e diferenciação explícita entre *Novo Jogo*, *Continuar*, *Carregar Save* e *Reiniciar Rota*.

### 3.4. Áudio e Música (100% Web Audio API)
- `src/charm/soundtrack.ts` define **34 temas completos** (`SOUNDTRACK_TRACKS`, exportados em `SHATTEREDTALE_ASSETS/Audio/soundtrack_catalog.json`), tocados via síntese procedural (`lead`, `harmony`, `bass`).
- Módulos dedicados complementam: `src/omegaFlowey/audio.ts`, `src/asrielFinaleV55/audio.ts`, `src/epilogueV56/audio.ts`, `src/timeline/menuMusic.ts`, `src/evolutionV60/audio.ts`.

### 3.5. Salas e Controles
- **144 salas base** no script principal (Ruínas, Vila FDS, Casa de My Lady, Snowdin, Waterfall, Hotland, CORE, New Home, True Lab, Limbo de Gaster, Barreira, Superfície) + salas extras de `src/worldExpansion/rooms.ts` e `src/truePacifistV53/trueLabRooms.ts`.
- **Controles padrão:** Setas / WASD (mover), `Z` / `Enter` / `Espaço` (confirmar/interagir), `X` / `Shift` (cancelar/correr), menu in-game / `C`.

---

## 4. Fluxo de Comunicação Entre Sistemas

```text
[Jogador / Input]
   └─> [Script Principal V4.2+ (loop 320x240)]
          ├── Movimento & Salas ──> window.__ST_EVO_V70__ (corner slide / lighting)
          ├── Cutscenes         ──> window.__ST_DIRECTOR__ (ownership & render)
          ├── Render Visual     ──> window.__ST_VISUALS__ (overworld/battle/portraits/tiles/props)
          │                         └─ fallback Qe() para inimigos regulares
          ├── Diálogo Chara     ──> window.__ST_CHARA__ (12 humores, room-aware)
          ├── Encontro Blue×Und ──> flags.blueUndyneDateDone (corrigido V7.1.1)
          ├── Progressão/Gates  ──> window.__ST_V51__ + window.__ST_V53__ (True Lab & finale)
          ├── Chefes Especiais  ──> __ST_ASGORE__ | __ST_OMEGA_FLOWEY__ | __ST_V55__ | __ST_BLUE_V59__ | __ST_SECRET_CAT__
          ├── Áudio             ──> __ST_CHARM__ (34 trilhas) + áudios dedicados
          ├── Game Over         ──> __ST_DEATH__ (shatter + falas customizadas False Mercy)
          ├── Timeline/Menu     ──> __ST_TIMELINE__ (isolado dos slots!)
          └── Save / Load       ──> __ST_SAVE_RECOVERY__ (backup ring + integridade + stRepairSpuriousStoryKills)
```

---

## 5. Histórico Recente de Correções Importantes (Não Regredir!)

- **V7.0.1:** Correção do sprite do Monster Kid (`kid` em `drawOverworldChar`) e controle de instâncias únicas no Director.
- **V7.0.2:** Omega Flowey inicializa estritamente em `phase: 'intro'` (evita morte prematura antes do primeiro turno).
- **V7.0.3:** Recuperação de save/checkpoint na `throne_room` e modal de seleção de slots.
- **V7.1:** Auditoria completa de saves (ring de 3 backups, hash de integridade, guarda anti-downgrade silencioso).
- **V7.1.1:** Desbloqueio definitivo do Encontro **Blue Natsuki × Undyne** (`src/dateFixV711.test.ts`).
- **V7.1.2:** Correção do bug em que derrotar `asgore_boss` contava falso abate/XP/LV 2 e quebrava confiança de Undyne + auto-reparo `stRepairSpuriousStoryKills()` ao carregar save (`src/asgoreKillFixV712.test.ts`).
