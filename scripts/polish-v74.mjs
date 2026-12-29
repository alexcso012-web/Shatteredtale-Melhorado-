// V7.4: ambientação por região, fade entre salas, 4 temas originais e botões.
import fs from 'node:fs';
const [inp = 'public/shatteredtale-refined.html', out = inp] = process.argv.slice(2);
let html = fs.readFileSync(inp, 'utf8');

function runtime() {
  const V = window.__ST_VISUALS__, C = window.__ST_CHARM__;
  // [padrão, tom, luz, partícula, quantidade, velocidade vertical, tamanho]
  const R = [
    [/^snowdin/, '70,130,220,.10', '200,230,255,.16', '#eef6ff', 42, 16, 2],
    [/^waterfall/, '10,40,120,.22', '60,200,255,.22', '#7fe9ff', 26, -7, 1],
    [/^hotland|^mtt/, '150,40,0,.14', '255,110,20,.26', '#ffb347', 24, -22, 2],
    [/^core/, '0,60,90,.16', '0,220,255,.18', '#6ff6ff', 16, -30, 1],
    [/^true_lab/, '0,30,20,.30', '90,255,170,.10', '#8dffc0', 10, -4, 1],
    [/^new_home|^throne|^judgement|^barrier/, '90,60,20,.10', '255,210,120,.20', '#ffe6a8', 18, -5, 1],
    [/^toriel|^vila|^mylady|^surface/, '80,40,20,.06', '255,190,120,.14', '#ffdca0', 10, 3, 1],
  ];
  let last, since = 0;
  const room = V.drawRoomAtmosphere;
  V.drawRoomAtmosphere = (g, id, tw, th, ...rest) => {
    room(g, id, tw, th, ...rest);
    const W = tw * 16, H = th * 16, t = performance.now() / 1000;
    if (id !== last) { last = id; since = t; }
    g.save();
    const r = R.find((x) => x[0].test(id));
    if (r) {
      const [, tint, light, color, n, vy, size] = r;
      g.fillStyle = `rgba(${tint})`; g.fillRect(0, 0, W, H);
      const l = g.createLinearGradient(0, vy < 0 ? H : 0, 0, H / 2);
      l.addColorStop(0, `rgba(${light})`); l.addColorStop(1, 'transparent');
      g.fillStyle = l; g.fillRect(0, 0, W, H);
      g.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const y = (((i * 47 + t * vy * (1 + (i % 3) * 0.25)) % H) + H) % H;
        const x = (i * 83 + Math.sin(t + i) * 7 + W) % W;
        g.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(t * 1.5 + i));
        g.fillRect(x | 0, y | 0, size, size);
      }
    }
    const fade = 1 - (t - since) / 0.45;
    if (fade > 0) { g.globalAlpha = fade; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    g.restore();
  };

  // Temas originais: 16 compassos de 6 passos (A B). Letras = graus da escala.
  const major = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], minor = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15];
  const M = [[0, 4], [5, 4], [7, 4], [9, 3]], m = [[0, 3], [8, 4], [10, 4], [7, 3]];
  const themes = {
    snowdin: [250, 67, major, M, 'triangle', '0120013201320120',
      'c.eg.e f.hf.d e.ce.g d..b.. c.eg.e h.ge.c d.fe.b c..... h.h.ge f.a.c. g.ig.e f..d.. e.g.h. j.hf.d e.d.b. c.....'],
    waterfall: [360, 64, minor, m, 'sine', '0103012301030120',
      'e..... h..g.. e..c.. d..... e..... i..h.. g..e.. b..... h..j.. i..... f..h.. g..... e..c.. d..b.. c..d.. a.....'],
    hotland: [180, 62, minor, m, 'square', '0023002301230030',
      'aa.ce. aa.ed. cc.eg. hg.ed. aa.ce. h.g.ec ff.hf. e.b... h.hh.g f.ff.e g.gi.g hg.e.. h.hj.h i.hg.e fe.db. a.a...'],
    new_home: [420, 60, major, M, 'triangle', '0301012003010210',
      'e..g.. j..h.. f..e.. g..... h..j.. i..g.. e..d.. c..... c..e.. f..h.. g..e.. d..... e..g.. h..f.. d..b.. c.....'],
  };
  const note = (ctx, dest, midi, at, dur, vol, type) => {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    a.gain.setValueAtTime(0, at);
    a.gain.linearRampToValueAtTime(type === 'square' ? vol * 0.4 : vol, at + 0.03);
    a.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(a).connect(dest); o.start(at); o.stop(at + dur + 0.05);
  };
  window.__stTheme = (id, ctx, dest, step, at = ctx.currentTime) => {
    const [ms, base, scale, chords, type, har, mel] = themes[id];
    const line = mel.replace(/ /g, ''), s = step % line.length, beat = s % 6, len = ms / 1000;
    const [root, third] = chords[har[Math.floor(s / 6)]];
    const d = scale['abcdefghij'.indexOf(line[s])];
    if (d !== undefined) note(ctx, dest, base + d, at, len * 3.2, 0.1, type);
    if (beat === 0 || beat === 3) note(ctx, dest, base - 24 + root + (beat ? 7 : 0), at, len * 2.6, 0.09, 'sine');
    else note(ctx, dest, base - 12 + root + (beat % 3 === 1 ? third : 7), at, len * 1.5, 0.03, 'triangle');
  };
  const step = C.playTrackStep, tempo = C.getTrackTempoMs;
  C.playTrackStep = (ctx, dest, id, i, ...r) => (Object.hasOwn(themes, id) ? window.__stTheme(id, ctx, dest, i) : step(ctx, dest, id, i, ...r));
  C.getTrackTempoMs = (id) => (Object.hasOwn(themes, id) ? themes[id][0] : tempo(id));
}

const css = `button{min-height:44px;min-width:44px;touch-action:manipulation;transition:transform .08s,box-shadow .12s}
button:active{transform:scale(.95);box-shadow:0 0 0 2px #ffd23f,0 0 14px #ffd23f88}
button:focus-visible{outline:2px solid #ffd23f;outline-offset:3px}`;
if (!html.includes('st-polish-v74')) {
  html = html.replace('Shatteredtale V7.3 ', 'Shatteredtale V7.4 ');
  const end = html.lastIndexOf('</body>');
  html = html.slice(0, end) + `<style>${css}</style><script id="st-polish-v74">(${runtime})()</script>` + html.slice(end);
  fs.writeFileSync(out, html);
}
