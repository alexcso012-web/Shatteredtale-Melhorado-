// V7.2: texto do canvas mais legível, sem ultrapassar a tela.
import fs from 'node:fs';
const [inp = 'public/shatteredtale-refined.html', out = inp] = process.argv.slice(2);
let html = fs.readFileSync(inp, 'utf8');
const shim = `<script id="st-polish-v72">(()=>{const P=CanvasRenderingContext2D.prototype,
f=Object.getOwnPropertyDescriptor(P,'font'),min={6:8.5,7:9,8:10,9:10.5};
Object.defineProperty(P,'font',{...f,set(v){f.set.call(this,String(v).replace(/^(?:bold )?([6-9])px monospace$/,(m,n)=>'bold '+min[n]+'px monospace'))}});
const draw=P.fillText;P.fillText=function(t,x,y,w){
if(w===undefined&&this.canvas.width===320&&this.getTransform().a===1){const a=this.textAlign,
r=a==='center'?2*Math.min(x,320-x):a==='right'||a==='end'?x:320-x;if(r>24)w=r-3}
return w===undefined?draw.call(this,t,x,y):draw.call(this,t,x,y,w)}})()</script>`;
if (!html.includes('st-polish-v72')) html = html.replace('<head>', () => '<head>' + shim);
fs.writeFileSync(out, html);
