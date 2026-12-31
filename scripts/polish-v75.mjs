// V7.5: salas do True Lab sem `triggers` travavam o jogo; mantém a cópia V7.1.2 sincronizada (teste E).
import fs from 'node:fs';
import './polish-v76.mjs';
import './polish-v77.mjs';
import './polish-v78.mjs';
import './polish-v79.mjs';
import './polish-v80.mjs';
import './polish-v81.mjs';
const file = 'public/shatteredtale-refined.html';
let html = fs.readFileSync(file, 'utf8');
if (!html.includes('_stRooms')) {
  const found = /augmentRooms:([\w$]+),/g;
  if (!found.test(html)) throw new Error('augmentRooms não encontrado');
  html = html.replace(found, (m, fn) => `augmentRooms:(...a)=>{const _stRooms=${fn}(...a);for(const k in _stRooms||{})_stRooms[k].triggers??=[];return _stRooms},`);
}
fs.writeFileSync(file, html);
fs.writeFileSync('shatteredtale-refined V7.1.2.html', html);
