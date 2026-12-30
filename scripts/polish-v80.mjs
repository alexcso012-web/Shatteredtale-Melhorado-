// V8.0: sombras de contato das paredes em todas as salas; confirmação antes de reiniciar.
import fs from 'node:fs';
const file = process.argv[2] || 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
function runtime() {
  const V = window.__ST_VISUALS__, tile = V.drawTile, seen = new Map(), W = new Set([1, 4, 9, 16, 19, 22, 31, 36, 38, 40, 42, 45, 49]);
  V.drawTile = (g, type, x, y, ...r) => {
    const done = tile(g, type, x, y, ...r); // o jogo usa o retorno: sem ele desenha o piso antigo por cima
    seen.set(x + ',' + y, type);
    if (done && !W.has(type)) {
      const X = x * 16, Y = y * 16, dark = (a, ...q) => { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(...q); };
      if (W.has(seen.get(x + ',' + (y - 1)))) { dark(0.34, X, Y, 16, 3); dark(0.2, X, Y + 3, 16, 3); dark(0.1, X, Y + 6, 16, 3); }
      if (W.has(seen.get(x - 1 + ',' + y))) { dark(0.26, X, Y, 3, 16); dark(0.12, X + 3, Y, 3, 16); }
      if (W.has(seen.get(x + 1 + ',' + y))) dark(0.18, X + 13, Y, 3, 16);
    }
    return done;
  };
  addEventListener('click', (e) => {
    const b = e.target.closest?.('button');
    if (b && /Jogar Novamente|Novo Jogo \(Reset\)/.test(b.textContent) && !confirm('Começar do zero? O progresso deste slot pode ser substituído.')) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
}
if (!html.includes('st-polish-v80')) {
  const end = html.lastIndexOf('</body>');
  html = html.slice(0, end) + `<script id="st-polish-v80">(${runtime})()</script>` + html.slice(end);
  fs.writeFileSync(file, html);
}
