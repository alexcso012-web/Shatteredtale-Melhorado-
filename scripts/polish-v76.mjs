// V7.6: menus, animação de inimigos, impacto dos golpes, sombras de objetos, passos e cliques.
import fs from 'node:fs';
const file = 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
function runtime() {
  const V = window.__ST_VISUALS__, wrap = (n, f) => { const o = V[n]; V[n] = (...a) => f(o, ...a); };
  // o jogo faz `if (V.draw...()) return;`: todo wrapper PRECISA devolver o resultado,
  // senão o desenho antigo de reserva é pintado por cima da arte atual.
  wrap('drawBattleEnemy', (draw, g, id, cx, cy, t, hurt, ...r) => {
    if (/omega|blue/i.test(id)) return draw(g, id, cx, cy, t, hurt, ...r);
    const now = performance.now() / 1000, k = 1 + 0.025 * Math.sin(now * 2.4);
    g.save(); g.translate(cx + (hurt > 0 ? Math.sin(now * 60) * 3 : 0), cy); g.scale(2 - k, k); g.translate(-cx, -cy);
    const done = draw(g, id, cx, cy, t, hurt, ...r); g.restore();
    return done;
  });
  wrap('drawSlashEffect', (draw, g, cx, cy, timer, dmg, miss) => {
    const done = draw(g, cx, cy, timer, dmg, miss);
    if (timer <= 0 || miss) return done;
    const r = 14 + (performance.now() / 12) % 16;
    g.save(); g.strokeStyle = '#fff3b0'; g.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * (r + 7), cy + Math.sin(a) * (r + 7)); g.stroke(); }
    g.restore();
    return done;
  });
  wrap('drawObject', (draw, g, o, ...r) => {
    if (o.solid) { g.save(); g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(o.x + o.w / 2 + 2, o.y + o.h - 1, o.w * 0.55, 4, 0, 0, 7); g.fill(); g.restore(); }
    return draw(g, o, ...r);
  });
  let ac;
  const blip = (freq, dur, vol) => {
    let p = {}; try { p = JSON.parse(localStorage.getItem('shatteredtale_audio_prefs_v3')) || {}; } catch {}
    const level = p.muted ? 0 : p.sfxVolume ?? 0.85;
    if (!ac || !level) return;
    const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime;
    o.type = 'square'; o.frequency.value = freq; a.gain.setValueAtTime(vol * level, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(a).connect(ac.destination); o.start(t); o.stop(t + dur); window.__stBlips = (window.__stBlips || 0) + 1;
  };
  const unlock = () => { ac ||= new AudioContext(); ac.resume(); };
  addEventListener('keydown', unlock, true);
  addEventListener('pointerdown', (e) => { unlock(); if (e.target.closest('button:not([class*="rounded-full"])')) blip(660, 0.07, 0.05); }, true);
  let last, walked = 0;
  wrap('drawFrisk', (draw, g, x, y, ...r) => {
    const d = last ? Math.hypot(x - last[0], y - last[1]) : 0;
    last = [x, y]; walked = d < 12 ? walked + d : 0;
    if (walked >= 16) { walked = 0; blip(95, 0.05, 0.05); }
    return draw(g, x, y, ...r);
  });
}
const css = `button:not([class*="rounded-full"]){background:#000!important;border:3px solid #fff!important;border-radius:2px!important;letter-spacing:.04em}
button:not([class*="rounded-full"]):is(:hover,:active,:focus-visible){border-color:#ffd23f!important;color:#ffd23f!important}
button:not([class*="rounded-full"]):is(:active,:focus-visible)::before{content:'\\2665  ';color:#ff2a3d}`;
if (!html.includes('st-polish-v76')) {
  html = html.replace('Shatteredtale V7.4 ', 'Shatteredtale V7.6 ');
  const end = html.lastIndexOf('</body>');
  html = html.slice(0, end) + `<style>${css}</style><script id="st-polish-v76">(${runtime})()</script>` + html.slice(end);
  fs.writeFileSync(file, html);
}
