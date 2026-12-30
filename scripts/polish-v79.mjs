// V7.9: Toriel continua em cena depois da bola de fogo; faixa de eco sem corte.
import fs from 'node:fs';
const file = process.argv[2] || 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
const rep = (a, b) => { if (!html.includes(a)) throw new Error('não achei ' + a); html = html.replace(a, () => b); };
function runtime() {
  const V = window.__ST_VISUALS__, D = window.__ST_DIRECTOR__, frisk = V.drawFrisk;
  for (const n of ['onSceneEnd', 'onRoomChange', 'clearAll']) { const o = D[n].bind(D); D[n] = (...a) => { window.__stRescue = 0; return o(...a); }; }
  // a cena original (fogo + Toriel) dura 1,05 s; só depois disso mantemos a Toriel, para não duplicar
  V.drawFrisk = (g, ...r) => {
    const done = frisk(g, ...r), s = window.__stRescue;
    if (s && performance.now() - s > 1050) V.drawOverworldChar(g, 'toriel', 194, 96, 'left', 0, 0);
    return done;
  };
}
if (!html.includes('st-polish-v79')) {
  rep('case"reveal_toriel_rescue":', 'case"reveal_toriel_rescue":window.__stRescue=performance.now();');
  rep('e.fillRect(18,206,284,20)', 'e.fillRect(18,196,284,30)');
  rep('e.strokeRect(18.5,206.5,283,19)', 'e.strokeRect(18.5,196.5,283,29)');
  rep('e.fillText(t.text.slice(0,62),160,218)', "t.text.split(' ').reduce((l,w)=>((l[l.length-1]+' '+w).length>48?l.push(w):l[l.length-1]=(l[l.length-1]+' '+w).trim(),l),['']).forEach((s,k,l)=>e.fillText(s,160,(l.length>1?208:214)+k*11))");
  const end = html.lastIndexOf('</body>');
  html = html.slice(0, end) + `<script id="st-polish-v79">(${runtime})()</script>` + html.slice(end);
  fs.writeFileSync(file, html);
}
