# Status (30/12/2026)

Branch: dev/corrige-retratos-v7.7. Entrega atual: V8.0 (montada sem o build oficial).

## Feito
- V7.6: sprites antigos por cima dos atuais, corrigido.
- V7.9: Toriel permanece no resgate; faixa de eco em duas linhas (não confirmada visualmente).
- V8.0: sombras de contato nas paredes; confirmação em "Jogar Novamente" e "Novo Jogo (Reset)".

## Testado no navegador (V8.0)
- 161 salas forçadas e desenhadas sem erro de página (sem andar nem disparar eventos).
- Fim dos créditos simulado: "Continuar" volta a throne_room. Retorno ao início não reproduzido.
- Cancelar e aceitar a confirmação.

## Pendente
- Build, lint e suíte; geometria e objetos por região; animações; menus; batalhas; áudio; backup de save.

## Próximo passo
- `npm install && npm run build && npm run lint` num ambiente com rede e conferir se o resultado bate com a V8.0.
