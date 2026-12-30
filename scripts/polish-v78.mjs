// V7.8: expressões desenhadas dentro do motor visual (substituem o rosto padrão, sem camada por cima).
import fs from 'node:fs';
const file = 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
const D = 'i.dark';
const line = (a, b, c, d) => `_(e,n+${a},f+${b},n+${c},f+${d},${D})`;
const box = (x, y, w, h, c = D) => `r(e,n+${x},f+${y},${w},${h},${c})`;
const arc = (x, y) => [line(x, y + 2, x + 2, y), line(x + 2, y, x + 4, y + 2)];
const eyes = (y) => [box(12, y, 4, 3), `m(e,n+14,f+${y},"#ffffff")`, box(22, y, 4, 3), `m(e,n+24,f+${y},"#ffffff")`];
const grin = (x, y, w) => [`S(e,n+${x},f+${y},${w},4,"#ffffff",${D})`, box(x + 1, y + 2, w - 2, 1, '"#d9606a"')];
const face = (id, parts) => `a==="${id}"?(${parts.flat().join(',')}):`;
const patches = [
  ['I(e,n+28,f+12)):', face('happy', [arc(12, 15), arc(22, 15), grin(15, 21, 8)])
    + face('wink', [eyes(16).slice(0, 2), arc(22, 16), box(16, 22, 6, 1), `m(e,n+22,f+21,${D})`])
    + face('sad', [line(12, 15, 16, 13), line(22, 13, 26, 15), eyes(16), box(12, 19, 1, 3, '"#8fd8ff"'), box(17, 23, 5, 1)])
    + face('shocked', [line(12, 13, 16, 13), line(22, 13, 26, 13), eyes(15), box(17, 21, 4, 4)]), '(r(e,n+12,f+14,4,1,i.dark),'],
  ['A(e,n+28,f+10,"#ffe44d",1)):', face('excited', [eyes(15), grin(13, 19, 12), 'A(e,n+28,f+10,"#ffe44d",1)'])],
  ['I(e,n+27,f+11)):', face('happy', [arc(11, 14), grin(13, 20, 11)])],
  ['u.asgore.furShade),', face('warm', [arc(12, 13), arc(21, 13), 'F(e,n+9,f+18,"#f2889a")', 'F(e,n+25,f+18,"#f2889a")', box(16, 21, 6, 1), `m(e,n+15,f+20,${D})`, `m(e,n+22,f+20,${D})`]), 'a==="sad"'],
  // Alphys: ramo "happy" antes do rosto nervoso
  ['r(e,n+16,f+22,5,1,i.dark),I(e,n+29,f+10)):', face('happy', [arc(12, 15), arc(21, 15), grin(14, 21, 10)])],
];
if (!html.includes('/*st-v78*/')) {
  for (const [anchor, add, next = ''] of patches) {
    if (html.split(anchor + next).length !== 2) throw new Error('âncora não é única: ' + anchor);
    html = html.replace(anchor + next, () => anchor + add + next);
  }
  html = html.replace('<script id="st-visual-engine">', '<script id="st-visual-engine">/*st-v78*/');
  fs.writeFileSync(file, html);
}
