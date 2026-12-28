# Flowey / Omega Flowey

## Identificação
- **Nome:** Flowey / Omega Flowey
- **Nomes alternativos:** Flowey a Flor, OMEGA FLOWEY
- **Idade:** Não confirmada (forma atual de Asriel sem alma)
- **Espécie:** Flor dourada imbuída com Determinação
- **Relações familiares:** Originalmente Asriel Dreemurr (filho de Toriel e Asgore)
- **Relações importantes:** Manipula Frisk; rouba as 6 Almas Humanas após Asgore.
- **Primeira aparição:** `ruins_flowey` (`flowey_first_encounter`)

## Aparência
Flor amarela de 6 pétalas e caule verde (expressões `friendly`, `smug`, `wicked`, `shocked`). Como **Omega Flowey**: TV industrial com rosto distorcido, mandíbula vegetal com dentes, cabos/vinhas mecânicas e 6 almas humanas orbitando (8 modos faciais em `src/omegaFlowey/renderer.ts`).

- **Diferenças em relação ao Undertale original:** Batalha de Omega Flowey totalmente reimaginada em módulo próprio (`src/omegaFlowey/`), **obrigatória** antes do True Lab (`src/progressionV51/rules.ts`). No sistema `Timeline`, sua memória consciente é resetada (`ForgetfulMemory`).

## Personalidade
Cínico, manipulador, sádico quando poderoso, hesitante/assustado quando confrontado com piedade.

## História
Tenta atacar Frisk no tutorial, acompanha/espiona o progresso (`flowey_chapter_epilogue`, `flowey_waterfall_shore`), embosca após Asgore virando Omega Flowey (`omegaFloweyDefeated = true`). Se poupado (`floweyEndChoice === "spared"`), aparece após a ligação coletiva dando dica para o verdadeiro final.

## Habilidades e Poderes
Pétalas/vinhas, manipulação do ARQUIVO 02 (`save_glitch_storm`), minijogos das 6 Almas. Stats: `omega_flowey_boss` HP 520, ATK 16, DEF 10, XP 0.

## Participação no Jogo
`ruins_flowey`, `ruins_end_flowey`, `waterfall_garbage_shore`, `barrier_room` / arena Omega Flowey.

## Pontos Não Confirmados / Em Aberto
Número exato de timelines anteriores antes da campanha atual.

## Sprites e Assets Exportados
- `SHATTEREDTALE_ASSETS/Characters/Flowey/flowey_overworld.png` (`15×19`, individual_sprite, variante: `overworld_idle`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/flowey_overworld_friendly.png` (`15×19`, individual_sprite, variante: `overworld_friendly`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/flowey_overworld_smug.png` (`15×19`, individual_sprite, variante: `overworld_smug`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/flowey_overworld_wicked.png` (`15×19`, individual_sprite, variante: `overworld_wicked`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/flowey_overworld_shocked.png` (`15×19`, individual_sprite, variante: `overworld_shocked`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/flowey_battle_tutorial.png` (`55×64`, boss_sprite, variante: `battle_tutorial`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_visual_engine.png` (`107×107`, boss_sprite, variante: `battle_visual_engine`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_smug.png` (`320×240`, boss_sprite, variante: `omega_engine_smug`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_laugh.png` (`320×240`, boss_sprite, variante: `omega_engine_laugh`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_angry.png` (`320×240`, boss_sprite, variante: `omega_engine_angry`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_glitch.png` (`320×240`, boss_sprite, variante: `omega_engine_glitch`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_panic.png` (`320×240`, boss_sprite, variante: `omega_engine_panic`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_hurt.png` (`320×240`, boss_sprite, variante: `omega_engine_hurt`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_souls_rebel.png` (`320×240`, boss_sprite, variante: `omega_engine_souls_rebel`)
- `SHATTEREDTALE_ASSETS/Bosses/omega_flowey_broken.png` (`320×240`, boss_sprite, variante: `omega_engine_broken`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/flowey_asriel_finale.png` (`32×40`, individual_sprite, variante: `asriel_finale_v55`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/portrait_flowey_smug.png` (`38×38`, portrait, variante: `flowey_smug`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/portrait_flowey_wicked.png` (`38×38`, portrait, variante: `flowey_wicked`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/portrait_flowey_hesitant.png` (`38×38`, portrait, variante: `flowey_hesitant`)
- `SHATTEREDTALE_ASSETS/Characters/Flowey/portrait_omega_flowey.png` (`38×38`, portrait, variante: `omega_flowey`)
