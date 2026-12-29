// V7.7: objetos por região; Asriel warm/sad usam o retrato atual de asriel_kid. Nada é pintado sobre os rostos.
import fs from 'node:fs';
const file = 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
function runtime() {
  const V = window.__ST_VISUALS__, face = V.drawPortrait, room = V.drawRoomAtmosphere;
  V.drawPortrait = (g, id, ...r) => face(g, { asriel_warm: 'asriel_kid', asriel_sad: 'asriel_kid' }[id] || id, ...r);
  V.drawRoomAtmosphere = (g, id, tw, th, ...rest) => {
    const W = tw * 16, H = th * 16, t = performance.now() / 1000;
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
    const glow = 0.5 + 0.5 * Math.sin(t * 2);
    g.save();
    // cantos e laterais são sempre parede: não cobrem portas centrais nem o caminho
    [[0, 0], [W - 16, 0], [0, H * 0.22], [W - 16, H * 0.22], [0, H - 24], [W - 16, H - 24]].forEach(([x, y], i) => {
      if (/^snowdin/.test(id)) { for (let k = 0; k < 3; k++) { R('#1d4a3f', x + 6 - k * 2, y + 3 + k * 5, 4 + k * 4, 5); R('#eef6ff', x + 6 - k * 2, y + 3 + k * 5, 4 + k * 4, 1); } R('#4a2f22', x + 7, y + 18, 2, 4); }
      else if (/^waterfall/.test(id)) { R('#9fd8e8', x + 7, y + 10, 2, 8); g.globalAlpha = 0.5 + 0.5 * glow; R('#45e0ff', x + 4, y + 7, 8, 4); R('#45e0ff', x + 6, y + 5, 4, 2); g.globalAlpha = 1; }
      else if (/^hotland|^mtt|^core/.test(id)) { R('#3a3238', x + 5, y, 6, 22); R('#8a7d80', x + 6, y, 1, 22); R(/^core/.test(id) ? '#4ff' : '#ff7a2a', x + 5, y + 8 + (i % 2) * 6, 6, 2); g.globalAlpha = 0.35 * (1 - (t + i) % 1); R('#fff', x + 6, y - ((t + i) % 1) * 10, 4, 4); g.globalAlpha = 1; }
      else if (/^true_lab/.test(id)) { R('#20302c', x + 3, y + 2, 10, 20); R('#3f9d6a', x + 4, y + 8, 8, 13); R('#bfffd8', x + 6, y + 19 - ((t * 6 + i * 3) % 11), 1, 1); }
      else if (/^new_home|^throne|^judgement|^barrier/.test(id)) { R('#6b4a24', x + 3, y + 3, 10, 16); R('#ffd98a', x + 4, y + 4, 8, 14); R('#6b4a24', x + 7, y + 4, 2, 14); }
      else if (/^ruins/.test(id)) { for (let k = 0; k < 7; k++) { const sx = x + 7 + Math.sin(k + i) * 3; R('#3f6b3a', sx, y + k * 3, 2, 3); if (k % 2) R(k % 4 === 1 ? '#b8432f' : '#d9772b', sx + 2, y + k * 3, 3, 2); } }
      else { R('#5a4030', x + 6, y + 6, 4, 10); g.globalAlpha = 0.6 + 0.4 * glow; R('#ffcf66', x + 6, y + 3, 4, 4); g.globalAlpha = 1; }
    });
    g.restore();
    room(g, id, tw, th, ...rest);
  };
}
if (!html.includes('st-polish-v77')) {
  html = html.replace('Shatteredtale V7.6 ', 'Shatteredtale V7.7 ');
  const end = html.lastIndexOf('</body>');
  html = html.slice(0, end) + `<script id="st-polish-v77">(${runtime})()</script>` + html.slice(end);
  fs.writeFileSync(file, html);
}
