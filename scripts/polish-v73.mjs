// V7.3: ambientação e tema original das Ruins, volume dos efeitos cômicos, versão.
import fs from 'node:fs';
const [inp = 'public/shatteredtale-refined.html', out = inp] = process.argv.slice(2);
let html = fs.readFileSync(inp, 'utf8');

function runtime() {
  const V = window.__ST_VISUALS__, C = window.__ST_CHARM__;
  window.__stSfx = (w) => {
    if (!w._stSfx) (w._stSfx = w.ctx.createGain()).connect(w.ctx.destination);
    w._stSfx.gain.value = w.sfxVolume;
    return w._stSfx;
  };
  const room = V.drawRoomAtmosphere.bind(V);
  V.drawRoomAtmosphere = (g, id, tw, th, ...rest) => {
    room(g, id, tw, th, ...rest);
    if (!/^ruins/.test(id)) return;
    const W = tw * 16, H = th * 16, t = performance.now() / 1000;
    g.save();
    const fill = (style, x, y, w, h) => { g.fillStyle = style; g.fillRect(x, y, w, h); };
    const grad = (x0, y0, x1, y1, a, b) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, a); l.addColorStop(1, b); return l; };
    fill(grad(0, 16, 0, 48, 'rgba(5,0,15,.6)', 'transparent'), 0, 16, W, 32);
    fill(grad(16, 0, 40, 0, 'rgba(5,0,15,.45)', 'transparent'), 16, 0, 24, H);
    fill(grad(W - 16, 0, W - 40, 0, 'rgba(5,0,15,.45)', 'transparent'), W - 40, 0, 24, H);
    g.globalCompositeOperation = 'lighter';
    for (const [x, i] of [[W * 0.3, 0], [W * 0.68, 2]]) {
      g.fillStyle = grad(0, 0, 0, H, `rgba(255,214,150,${0.13 + 0.03 * Math.sin(t * 0.7 + i)})`, 'transparent');
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 22, 0); g.lineTo(x + 52, H * 0.85); g.lineTo(x - 2, H * 0.85); g.fill();
    }
    for (let i = 0; i < 18; i++) fill('rgba(255,230,180,.35)', (i * 67 + t * 4) % W, (i * 41 + Math.sin(t + i) * 6 + H) % H, 1, 1);
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 9; i++) {
      const y = (i * 53 + t * (9 + (i % 3) * 3)) % H, x = (i * 89 + Math.sin(t * 1.3 + i) * 10 + W) % W;
      fill(['#b8432f', '#d9772b', '#8f2f3c'][i % 3], x | 0, y | 0, 3, 2);
    }
    g.restore();
  };

  // Tema original "Pedra e Folha": 32 compassos de 6 colcheias (A B C A').
  const A = 'e..c.a d.ef.. g..e.c e..... h..g.e f.ed.c d..b.c ';
  const mel = (A + 'a..... h.ij.h g.eg.. f.gh.f e..... j.ih.g h.ge.c d.ef.d e..... '
    + 'a..... ..c... e..... ..d... f..... ..e... d..... ...... ' + A + 'a..c.e').replace(/ /g, '');
  const har = 'dGCadFGdFCFaFCGadFaGFCGddFCadFGd';
  const chords = { d: [50, 3], G: [43, 4], C: [48, 4], a: [45, 3], F: [41, 4] };
  const notes = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77];
  const note = (ctx, dest, midi, at, dur, vol, type) => {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    a.gain.setValueAtTime(0, at);
    a.gain.linearRampToValueAtTime(vol, at + 0.03);
    a.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(a).connect(dest); o.start(at); o.stop(at + dur + 0.05);
  };
  window.__stRuins = (ctx, dest, step, at = ctx.currentTime) => {
    const s = step % mel.length, bar = Math.floor(s / 6), beat = s % 6;
    const [root, third] = chords[har[bar]], quiet = bar >= 16 && bar < 24;
    const n = notes['abcdefghij'.indexOf(mel[s])];
    if (n) note(ctx, dest, n, at, 1.1, 0.11, 'triangle');
    if (n && !quiet) note(ctx, dest, n, at + 0.45, 0.6, 0.025, 'sine');
    if (beat === 0) note(ctx, dest, root, at, 1.7, 0.1, 'sine');
    else if (!quiet || beat === 3) note(ctx, dest, root + 12 + [0, third, 7, 12, 7, third][beat], at, 0.5, 0.035, 'triangle');
  };
  const step = C.playTrackStep.bind(C), tempo = C.getTrackTempoMs.bind(C);
  const isRuins = (id) => /ruins/i.test(id) && !/battle|boss|toriel/i.test(id);
  C.playTrackStep = (ctx, dest, id, i, ...r) => (isRuins(id) ? window.__stRuins(ctx, dest, i) : step(ctx, dest, id, i, ...r));
  C.getTrackTempoMs = (id) => (isRuins(id) ? 300 : tempo(id));
}

const must = (from, to) => {
  if (!html.includes(from)) throw new Error('trecho não encontrado: ' + from.slice(0, 60));
  html = html.replace(from, () => to);
};
if (!html.includes('st-polish-v73')) {
  must('this.ctx&&this.musicMaster&&window.__ST_CHARM__.playComicSting(this.ctx,this.musicMaster,e)',
    'this.ctx&&window.__ST_CHARM__.playComicSting(this.ctx,window.__stSfx(this),e)');
  // faixa iniciada antes da liberação do áudio ficava muda: cria o canal no próprio passo
  const tick = 'this.ctx&&this.musicMaster&&window.__ST_CHARM__.playTrackStep';
  must(tick, 'const _x=this.ensureContext();_x&&this.ensureMusicMaster(_x);' + tick);
  must('Shatteredtale V7.0 ', 'Shatteredtale V7.3 ');
  // no fim da página: o motor consulta os módulos em tempo de execução
  const end = html.lastIndexOf('</body>');
  html = html.slice(0, end) + `<script id="st-polish-v73">(${runtime})()</script>` + html.slice(end);
  fs.writeFileSync(out, html);
}
