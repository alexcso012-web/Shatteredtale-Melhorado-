// V8.1: detalhes de piso por região, respiração dos personagens parados e efeito de cura.
import fs from 'node:fs';
const file = process.argv[2] || 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
function runtime() {
  const V = window.__ST_VISUALS__, tile = V.drawTile, actor = V.drawOverworldChar;
  const crack = [['#5a3a70', 3, 9, 4, 1], ['#5a3a70', 6, 8, 1, 1], ['#b8602f', 10, 4, 3, 2]];
  const grass = [['#6fae4e', 4, 8, 1, 4], ['#6fae4e', 6, 9, 1, 3], ['#ffd6e8', 11, 5, 2, 2]];
  const metal = [['rgba(0,0,0,.45)', 2, 2, 2, 2], ['rgba(0,0,0,.45)', 12, 2, 2, 2], ['rgba(0,0,0,.45)', 2, 12, 2, 2], ['rgba(0,0,0,.45)', 12, 12, 2, 2]];
  const inlay = [['rgba(255,214,120,.3)', 7, 5, 2, 6], ['rgba(255,214,120,.3)', 5, 7, 6, 2]];
  const D = {
    0: crack, 8: [['rgba(40,18,6,.5)', 4, 6, 7, 1], ['rgba(40,18,6,.5)', 6, 5, 3, 1]], 51: grass, 54: grass, 48: grass,
    13: [['#ffffff', 3, 3, 1, 1], ['#ffffff', 12, 9, 1, 1], ['rgba(80,120,170,.3)', 5, 8, 3, 2], ['rgba(80,120,170,.3)', 9, 12, 3, 2]],
    21: [['#46e0d0', 4, 11, 2, 1], ['#46e0d0', 5, 9, 1, 1], ['#8ff5ff', 11, 5, 1, 1]],
    29: metal, 34: metal, 35: metal, 37: [['rgba(90,255,170,.16)', 4, 7, 8, 5], ['rgba(90,255,170,.16)', 7, 12, 3, 2]],
    39: inlay, 44: inlay, 46: inlay, 47: inlay,
  };
  V.drawTile = (g, type, x, y, ...r) => {
    const done = tile(g, type, x, y, ...r);
    if (done && D[type] && (((x * 73856093) ^ (y * 19349663)) >>> 0) % 7 === 0)
      for (const [c, a, b, w, h] of D[type]) { g.fillStyle = c; g.fillRect(x * 16 + a, y * 16 + b, w, h); }
    return done;
  };
  V.drawOverworldChar = (g, id, x, y, dir, frame, ...r) =>
    actor(g, id, x, y + (!frame && id !== 'frisk' && Math.sin(performance.now() / 420 + x) > 0.55 ? -1 : 0), dir, frame, ...r);
  let last;
  const heal = () => {
    const box = document.querySelector('canvas')?.getBoundingClientRect();
    if (!box) return;
    for (let i = 0; i < 12; i++) {
      const p = document.createElement('div'); p.textContent = '+'; p.className = 'st-heal';
      p.style.cssText = `position:fixed;left:${box.left + box.width * (0.25 + Math.random() * 0.5)}px;top:${box.top + box.height * 0.65}px;color:#6dff8a;font:bold 18px monospace;pointer-events:none;z-index:99`;
      document.body.append(p);
      p.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(-${50 + i * 6}px)`, opacity: 0 }], { duration: 900, delay: i * 35, fill: 'both' }).onfinish = () => p.remove();
    }
  };
  (function watch() {
    const G = window.__G, now = G?.stats && { hp: G.stats.hp, mode: G.mode };
    if (now && last && now.mode === last.mode && /battle|overworld/.test(now.mode) && now.hp > last.hp) heal();
    last = now; requestAnimationFrame(watch);
  })();
}
if (!html.includes('st-polish-v81')) {
  if (!html.includes('emitSnapshot(){')) throw new Error('emitSnapshot não encontrado');
  html = html.replace('emitSnapshot(){', () => 'emitSnapshot(){window.__G=this;');
  const end = html.lastIndexOf('</body>');
  html = html.slice(0, end) + `<script id="st-polish-v81">(${runtime})()</script>` + html.slice(end);
  fs.writeFileSync(file, html);
}
