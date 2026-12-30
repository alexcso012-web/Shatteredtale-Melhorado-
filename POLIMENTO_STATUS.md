# Status do polimento (30/12/2026)

## Feito na branch dev/corrige-retratos-v7.7
- Removidas as pinturas da V7.7 sobre os retratos atuais (`polish-v77.mjs`).
- `polish-v78.mjs`: Blue (happy, wink, sad, shocked), Zack excited, Alphys happy, Undyne happy e Asgore warm desenhados dentro do motor visual.

## Testado
- v78 aplicado numa cópia do V7.1.2 e retratos renderizados no Chromium, sem erro de página.

## Não testado
- Build completo, lint, suíte de testes, jogo em andamento.

## Limitações
- Os rostos novos não piscam nem mexem a boca ao falar.
- `polish-v75.mjs` ainda sobrescreve o HTML V7.1.2 a cada build.

## Próximo passo
- Rodar `npm install && npm run build && npm run lint` e os testes. Depois: poses e sprites de corpo, retratos genéricos, menus, batalhas, geometria das salas, áudio, saves, celular, HTML e ZIP finais.
