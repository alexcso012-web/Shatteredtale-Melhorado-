# Status do polimento (29/12/2026)

## Feito nesta etapa (branch dev/corrige-retratos-v7.7)
- Causa: `scripts/polish-v77.mjs` pintava olhos, bocas e blocos de pele sobre os retratos atuais. Pinturas removidas; alias do Asriel mantido.
- Evidência: comparação em imagem de 6 retratos no Chromium, antes da mudança. Build, lint e testes NÃO foram rodados depois dela.

## Já constava na V7.7 (não reverificado)
- Saves, botões, ambientação por região, temas, 8 salas do True Lab, 163/163 testes.

## Problema encontrado, não corrigido
- `scripts/polish-v75.mjs` sobrescreve `shatteredtale-refined V7.1.2.html` a cada build. Use o arquivo do histórico do git como referência.

## Pendente
- Rodar `npm install && npm run build && npm run lint` e os testes.
- Expressões que voltam a ser iguais: redesenhar dentro do motor visual.
- Poses, sprites de corpo, retratos genéricos, menus, batalhas, geometria das salas, áudio, partida completa, celular físico, saves reais, ZIP e HTML finais.
