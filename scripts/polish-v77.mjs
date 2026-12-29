// V7.7: expressões que antes eram idênticas, Asriel sem retrato genérico, objetos por região.
import fs from 'node:fs';
const file = 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
function runtime() {
  const V = window.__ST_VISUALS__, face = V.drawPortrait, room = V.drawRoomAtmosphere;
  V.drawPortrait = (g, id, x, y, t, talking) => {
    const alias = { asriel_warm: 'asriel_kid', asriel_sad: 'asriel_kid' }[id];
    const done = face(g, alias || id, x, y, t, talking);
    x = Math.round(x); y = Math.round(y);
    const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    const ink = '#241018';
    const arc = (skin, a, b) => { R(skin, a - 1, b - 1, 5, 5); R(ink, a, b + 1, 1, 1); R(ink, a + 1, b, 1, 1); R(ink, a + 2, b + 1, 1, 1); };
    const open = (a, b, w) => { R(ink, a, b, w, 3); R('#fff', a + 1, b, w - 2, 1); R('#d9606a', a + 1, b + 2, w - 2, 1); };
    const tear = (a, b) => R('#8fd8ff', a, b + Math.floor(t * 5) % 4, 1, 2);
    const blush = (a, b) => { R('#f2889a', a, b, 3, 1); R('#f2889a', a + 10, b, 3, 1); };
    const spark = (a, b) => { if (Math.sin(t * 7) > 0) { R('#fff3a0', a, b - 1, 1, 3); R('#fff3a0', a - 1, b, 3, 1); } };
    if (id === 'zack_happy') open(15, 20, 7);
    if (id === 'zack_excited') { open(15, 19, 8); spark(6, 9); spark(26, 12); }
    if (id === 'blue_happy') { arc('#f3d9c8', 12, 16); arc('#f3d9c8', 22, 16); }
    if (id === 'blue_wink') arc('#f3d9c8', 22, 16);
    if (id === 'blue_sad') { R(ink, 12, 13, 3, 1); R(ink, 22, 13, 3, 1); tear(13, 19); }
    if (id === 'blue_shocked') { R(ink, 18, 20, 4, 4); R('#d9606a', 19, 22, 2, 1); }
    if (id === 'blue_calm') { R('#f3d9c8', 12, 15, 3, 1); R('#f3d9c8', 22, 15, 3, 1); }
    if (id === 'alphys_happy') open(13, 21, 7);
    if (id === 'undyne_happy') open(11, 20, 10);
    if (id === 'asgore_warm') { arc('#f5f0e6', 11, 15); arc('#f5f0e6', 19, 15); blush(9, 19); }
    if (id === 'asriel_warm') blush(9, 20);
    if (id === 'asriel_sad') { tear(12, 18); tear(21, 18); }
    return done;
  };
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
