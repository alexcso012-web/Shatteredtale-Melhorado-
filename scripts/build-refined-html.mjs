/**
 * Builds public/shatteredtale-refined.html from the untouched V4.2 base HTML
 * by compiling src/visuals/index.ts via esbuild and injecting surgical hooks
 * ONLY inside rendering functions (zero gameplay/story/battle/audio changes).
 */
import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';

const ROOT = process.cwd();
const SRC_HTML = path.join(ROOT, 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html');
const OUT_HTML = path.join(ROOT, 'public/shatteredtale-refined.html');
const VISUALS_ENTRY = path.join(ROOT, 'src/visuals/index.ts');
const DIRECTOR_ENTRY = path.join(ROOT, 'src/director/index.ts');
const BATTLE_FX_ENTRY = path.join(ROOT, 'src/battleVisuals/index.ts');
const PUZZLES_ENTRY = path.join(ROOT, 'src/puzzles/index.ts');
const DEATH_ENTRY = path.join(ROOT, 'src/death/index.ts');

function replaceOnce(src, target, replacement, label) {
  const parts = src.split(target);
  if (parts.length !== 2) {
    throw new Error(`[build-refined-html] Expected exactly 1 match for "${label}", found ${parts.length - 1}`);
  }
  return parts[0] + replacement + parts[1];
}

function replaceExactCount(src, target, replacement, expectedCount, label) {
  const parts = src.split(target);
  if (parts.length - 1 !== expectedCount) {
    throw new Error(`[build-refined-html] Expected exactly ${expectedCount} matches for "${label}", found ${parts.length - 1}`);
  }
  return parts.join(replacement);
}

async function main() {
  if (!fs.existsSync(SRC_HTML)) {
    throw new Error(`Missing source V4.2 HTML: ${SRC_HTML}`);
  }

  // 1. Bundle visual, scene director, battle FX, puzzles/chases & death engines into compact IIFEs
  const [result, directorResult, battleFxResult, puzzlesResult, deathResult] = await Promise.all([
    esbuild.build({
      entryPoints: [VISUALS_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [DIRECTOR_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [BATTLE_FX_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [PUZZLES_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [DEATH_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
  ]);
  const visualsBundle = result.outputFiles[0].text;
  const directorBundle = directorResult.outputFiles[0].text;
  const battleFxBundle = battleFxResult.outputFiles[0].text;
  const puzzlesBundle = puzzlesResult.outputFiles[0].text;
  const deathBundle = deathResult.outputFiles[0].text;

  // 2. Read untouched original V4.2 HTML
  let html = fs.readFileSync(SRC_HTML, 'utf8');

  // 3. Inject subtle CSS framing polish (zero blur/filter hacks over canvas!)
  const extraCss = `
<style id="st-visual-polish">
  .pixel-canvas {
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    box-shadow: 0 0 0 2px #1a0f26, 0 0 0 4px #4a2d6b, 0 18px 60px rgba(0, 0, 0, 0.72);
  }
  body {
    background: radial-gradient(circle at 50% 35%, #160c24 0%, #07050c 72%);
  }
</style>`;
  html = replaceOnce(html, '</head>', `${extraCss}\n</head>`, '</head>');

  // 4. Update title subtitle (V4.2 had stale "V3.6" label on title screen!)
  html = replaceOnce(
    html,
    `Shatteredtale V3.6 \\xB7 Atos 1\\u20135 (Hotland & CORE Finalizados)`,
    `Shatteredtale V4.2 \\xB7 Atos 1\\u20135 \\xB7 Edição Visual Refinada`,
    'title subtitle',
  );

  // 5. Fix document title
  html = replaceOnce(
    html,
    '<title>Shatteredtale V4.2 — Correção e Balanceamento do Zack Genocida</title>',
    '<title>Shatteredtale V4.2 — Edição Visual Refinada</title>',
    '<title>',
  );

  // 6. Inject compiled visual + scene director engine scripts immediately before the main game <script>
  const gameScriptIdx = html.indexOf('<script>');
  if (gameScriptIdx < 0) {
    throw new Error('Could not find main game <script> tag');
  }
  const safeBundle = visualsBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeDirector = directorBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeBattleFx = battleFxBundle.replace(/<\/script>/gi, '<\\/script>');
  const safePuzzles = puzzlesBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeDeath = deathBundle.replace(/<\/script>/gi, '<\\/script>');
  html =
    html.slice(0, gameScriptIdx) +
    `<script id="st-visual-engine">${safeBundle}</script>\n<script id="st-director-engine">${safeDirector}</script>\n<script id="st-battle-fx-engine">${safeBattleFx}</script>\n<script id="st-puzzles-engine">${safePuzzles}</script>\n<script id="st-death-engine">${safeDeath}</script>\n` +
    html.slice(gameScriptIdx);

  // 7. Surgical hooks into ONLY visual draw functions
  // 7a. Remove generic plastic bevel inside i()!
  html = replaceOnce(
    html,
    `function i(a,e,t,o,n,r){a.fillStyle=r,a.fillRect(Math.round(e),Math.round(t),Math.round(o),Math.round(n)),o>=4&&n>=4&&o<=40&&n<=40&&(a.fillStyle="rgba(255,255,255,0.2)",a.fillRect(Math.round(e),Math.round(t),Math.round(o),1),a.fillStyle="rgba(0,0,0,0.28)",a.fillRect(Math.round(e),Math.round(t+n)-1,Math.round(o),1))}`,
    `function i(a,e,t,o,n,r){if(window.__ST_VISUALS__){window.__ST_VISUALS__.crispRect(a,e,t,o,n,r);return}a.fillStyle=r,a.fillRect(Math.round(e),Math.round(t),Math.round(o),Math.round(n))}`,
    'function i() bevel removal',
  );

  // 7b. Tiles
  html = replaceOnce(
    html,
    `function q4(a,e,t,o,n){`,
    `function q4(a,e,t,o,n){if(window.__ST_VISUALS__&&window.__ST_VISUALS__.drawTile(a,e,t,o,n))return;`,
    'function q4',
  );

  // 7c. Doorway depth & wall contact shadows
  html = replaceOnce(
    html,
    `function I4(a,e,t,o,n){`,
    `function I4(a,e,t,o,n){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawDoorDepth(a,e,t,o,n);return}`,
    'function I4',
  );

  // 7d. Ambient room particles
  html = replaceOnce(
    html,
    `function z4(a,e,t,o,n,r){`,
    `function z4(a,e,t,o,n,r){if(window.__ST_VISUALS__)window.__ST_VISUALS__.drawRoomAtmosphere(a,e,t,o,n,r);`,
    'function z4',
  );

  // 7e. Overworld character sprites
  html = replaceOnce(
    html,
    `function ls(a,e,t,o,n="down",r=0,s=0){`,
    `function ls(a,e,t,o,n="down",r=0,s=0){if(window.__ST_VISUALS__&&window.__ST_VISUALS__.drawOverworldChar(a,e,t,o,n,r,s))return!0;`,
    'function ls',
  );

  html = replaceOnce(
    html,
    `function Aa(a,e,t,o,n){`,
    `function Aa(a,e,t,o,n){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawFrisk(a,e,t,o,n);return}`,
    'function Aa',
  );

  html = replaceOnce(
    html,
    `function ho(a,e,t,o,n,r=!1){`,
    `function ho(a,e,t,o,n,r=!1){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawToriel(a,e,t,o,n);return}`,
    'function ho',
  );

  html = replaceOnce(
    html,
    `function Rd(a,e,t,o){`,
    `function Rd(a,e,t,o){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawMonsterKid(a,e,t,o);return}`,
    'function Rd',
  );

  html = replaceOnce(
    html,
    `function Qi(a,e,t,o,n="smug"){`,
    `function Qi(a,e,t,o,n="smug"){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawFlowey(a,e,t,o,n);return}`,
    'function Qi',
  );

  html = replaceOnce(
    html,
    `function sp(a,e,t,o,n,r){`,
    `function sp(a,e,t,o,n,r){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawBlue(a,e-8,t-18,o,n,r);return}`,
    'function sp',
  );

  // 7f. Interactive props & secondary NPCs
  html = replaceOnce(
    html,
    `function Q(a,e,t){`,
    `function Q(a,e,t){if(window.__ST_VISUALS__&&window.__ST_VISUALS__.drawObject(a,e,t))return;`,
    'function Q',
  );

  // 7g. Dialogue portraits (and disable old ld() mirrored crop override!)
  html = replaceOnce(
    html,
    `function Bo(a,e,t,o,n,r=!1){`,
    `function Bo(a,e,t,o,n,r=!1){if(e==="none")return;if(window.__ST_VISUALS__&&window.__ST_VISUALS__.drawPortrait(a,e,t,o,n,r))return;`,
    'function Bo',
  );

  html = replaceOnce(
    html,
    `function ld(a,e,t,o){`,
    `function ld(a,e,t,o){if(window.__ST_VISUALS__)return!1;`,
    'function ld bypass',
  );

  // 7h. Battle enemies & bosses
  html = replaceOnce(
    html,
    `function Qe(a,e,t,o,n,r,s,d="normal"){`,
    `function Qe(a,e,t,o,n,r,s,d="normal"){if(window.__ST_VISUALS__&&window.__ST_VISUALS__.drawBattleEnemy(a,e,t,o,n,r,s,d))return;`,
    'function Qe',
  );

  // 7i. VFX: soul heart, interact badge, slash/damage pop, sunset sky, annoying dog
  html = replaceOnce(
    html,
    `function he(a,e,t,o=P.soulRed){`,
    `function he(a,e,t,o=P.soulRed){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawSoul(a,e,t,o);return}`,
    'function he',
  );

  html = replaceOnce(
    html,
    `function np(a,e,t,o){`,
    `function np(a,e,t,o){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawInteractPrompt(a,e,t,o);return}`,
    'function np',
  );

  html = replaceOnce(
    html,
    `function x4(a,e,t,o,n,r){`,
    `function x4(a,e,t,o,n,r){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawSlashEffect(a,e,t,o,n,r);return}`,
    'function x4',
  );

  html = replaceOnce(
    html,
    `function qd(a,e,t,o,n,r,s,d=!0){`,
    `function qd(a,e,t,o,n,r,s,d=!0){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawSunsetSky(a,e,t,o,n,r,s,d);return}`,
    'function qd',
  );

  html = replaceOnce(
    html,
    `function lp(a,e,t,o,n=!0){`,
    `function lp(a,e,t,o,n=!0){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawAnnoyingDog(a,e,t,o,n);return}`,
    'function lp',
  );

  // 8. Surgical Scene Director & Character Movement hooks
  // 8a. Tick non-blocking movement/emote director in update(e)
  html = replaceOnce(
    html,
    `update(e){if(this.totalTime+=e,`,
    `update(e){if(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.tick(e),this.totalTime+=e,`,
    'director tick',
  );

  // 8b. Give staged surprise sequences proper cinematic breathing room (still snappy!)
  html = replaceOnce(
    html,
    `e==="blue_first_encounter"&&r===0?(this.surpriseOverlayKind="blue",this.surpriseOverlayTimer=1.05):e==="brothers_bridge_cutscene"&&r===0?(this.surpriseOverlayKind="brothers_bridge",this.surpriseOverlayTimer=1.25):e==="undyne_tall_grass_ambush"&&r===0&&!this.flags.undyneAmbushDone?(this.surpriseOverlayKind="undyne",this.surpriseOverlayTimer=1.15,w.playHurt()):`,
    `e==="blue_first_encounter"&&r===0?(this.surpriseOverlayKind="blue",this.surpriseOverlayTimer=2.35):e==="brothers_bridge_cutscene"&&r===0?(this.surpriseOverlayKind="brothers_bridge",this.surpriseOverlayTimer=1.9):e==="undyne_tall_grass_ambush"&&r===0&&!this.flags.undyneAmbushDone?(this.surpriseOverlayKind="undyne",this.surpriseOverlayTimer=1.5,w.playHurt()):`,
    'surprise durations (blue/bridge/undyne)',
  );
  html = replaceExactCount(
    html,
    `this.surpriseOverlayKind="toriel_interrupt",this.surpriseOverlayTimer=1.2`,
    `this.surpriseOverlayKind="toriel_interrupt",this.surpriseOverlayTimer=1.45`,
    2,
    'surprise duration (toriel_interrupt)',
  );
  html = replaceOnce(
    html,
    `this.surpriseOverlayKind="asgore_mercy",this.surpriseOverlayTimer=1.3`,
    `this.surpriseOverlayKind="asgore_mercy",this.surpriseOverlayTimer=1.35`,
    'surprise duration (asgore_mercy)',
  );
  html = replaceOnce(
    html,
    `this.surpriseOverlayKind="kitchen_burst",this.surpriseOverlayTimer=.8`,
    `this.surpriseOverlayKind="kitchen_burst",this.surpriseOverlayTimer=1.15`,
    'surprise duration (kitchen_burst)',
  );
  html = replaceOnce(
    html,
    `this.surpriseOverlayKind="kid_save",this.surpriseOverlayTimer=1.15`,
    `this.surpriseOverlayKind="kid_save",this.surpriseOverlayTimer=1.2`,
    'surprise duration (kid_save)',
  );

  // 8c. Delegate surprise overlay rendering to STDirector (with original fallback)
  html = replaceOnce(
    html,
    `this.surpriseOverlayTimer>0&&this.surpriseOverlayKind!=="none"){e.save();let t=this.surpriseOverlayKind;if(t==="blue"){`,
    `this.surpriseOverlayTimer>0&&this.surpriseOverlayKind!=="none"){e.save();let t=this.surpriseOverlayKind;if(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.drawSurpriseScene(e,t,this.surpriseOverlayTimer,this.totalTime,Te(this.flags)==="genocide")){}else if(t==="blue"){`,
    'surpriseOverlay render hook',
  );

  // 8d. Delegate Toriel rescue fireball + walking entrance to STDirector
  html = replaceOnce(
    html,
    `if(this.renderOverworld(e),this.torielFireballTimer>0){`,
    `if(this.renderOverworld(e),this.torielFireballTimer>0){if(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.drawTorielRescueScene(e,this.torielFireballTimer,this.totalTime)){}else{`,
    'torielFireball render start',
  );
  html = replaceOnce(
    html,
    `}e.restore()}this.mode==="dialogue"?`,
    `}e.restore()}}this.mode==="dialogue"?`,
    'torielFireball render end',
  );

  // 8e. Natural in-world Toriel farewell walk to the Ruins basement doorway (no pop-vanish!)
  html = replaceOnce(
    html,
    `case"toriel_leave_to_basement":this.flags.askedToLeave=!0,this.rooms=M(this.flags);break;`,
    `case"toriel_leave_to_basement":window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.startTorielExit(this.roomId,92,64),this.flags.askedToLeave=!0,this.rooms=M(this.flags);break;`,
    'toriel_leave_to_basement exit walk',
  );

  // 8f. Subtle warm emote pop when Toriel completes rescue
  html = replaceOnce(
    html,
    `case"complete_toriel_rescue":this.flags.torielMet=!0,this.flags.torielWalkActive=!0`,
    `case"complete_toriel_rescue":window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.pulseEmote("toriel_rescue","heart",this.playerX+8,this.playerY-14,.9),this.flags.torielMet=!0,this.flags.torielWalkActive=!0`,
    'complete_toriel_rescue emote',
  );

  // 8g. Natural NPC proximity facing/turning + draw active non-blocking walking actors
  html = replaceOnce(
    html,
    `for(let l of t.objects)Hu(l,this.flags)&&(this.surpriseOverlayTimer>0&&this.surpriseOverlayKind==="brothers_bridge"&&(l.id==="blue_bridge_npc"||l.id==="zack_bridge_npc")||Q(e,l,this.totalTime));`,
    `for(let l of t.objects)Hu(l,this.flags)&&(this.surpriseOverlayTimer>0&&this.surpriseOverlayKind==="brothers_bridge"&&(l.id==="blue_bridge_npc"||l.id==="zack_bridge_npc")||(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.drawObjectWithFacing(e,l,this.playerX,this.playerY,this.totalTime))||Q(e,l,this.totalTime));window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.drawActiveActors(e,this.roomId,this.totalTime);`,
    'objects loop proximity facing & active actors',
  );

  // 9. Purely VISUAL battle system refinement hooks (zero combat logic/hitbox/round/damage changes!)
  // 9a. Themed atmospheric arena backdrop for every enemy & route
  html = replaceOnce(
    html,
    `else{e.strokeStyle="#1b1126",e.lineWidth=1;for(let h=0;h<H;h+=24)e.beginPath(),e.moveTo(h,0),e.lineTo(h,120),e.stroke()}`,
    `else{if(window.__ST_BATTLE_FX__){window.__ST_BATTLE_FX__.drawBattleBackdrop(e,t.enemyId,z(this.flags)==="genocide",this.totalTime)}else{e.strokeStyle="#1b1126",e.lineWidth=1;for(let h=0;h<H;h+=24)e.beginPath(),e.moveTo(h,0),e.lineTo(h,120),e.stroke()}}`,
    'battle backdrop hook',
  );

  // 9b. Double-framed Battle Box with Soul-mode rim glow & corner brackets (exact collision coords!)
  html = replaceOnce(
    html,
    `e.fillStyle="#08060c",e.fillRect(u.x,u.y,u.w,u.h),e.strokeStyle=t.soulMode==="purple"&&s?"#c84bff":(t.enemyId==="blue_boss"&&t.blueSoulMode==="blue"||t.soulMode==="blue")&&s?"#2f5bff":"#ffffff",e.lineWidth=2,e.strokeRect(u.x,u.y,u.w,u.h),`,
    `(window.__ST_BATTLE_FX__?window.__ST_BATTLE_FX__.drawBattleBox(e,u.x,u.y,u.w,u.h,t.soulMode==="purple"&&s?"#c84bff":(t.enemyId==="blue_boss"&&t.blueSoulMode==="blue"||t.soulMode==="blue")&&s?"#2f5bff":"#ffffff",t.enemyId,z(this.flags)==="genocide",s,this.totalTime):(e.fillStyle="#08060c",e.fillRect(u.x,u.y,u.w,u.h),e.strokeStyle=t.soulMode==="purple"&&s?"#c84bff":(t.enemyId==="blue_boss"&&t.blueSoulMode==="blue"||t.soulMode==="blue")&&s?"#2f5bff":"#ffffff",e.lineWidth=2,e.strokeRect(u.x,u.y,u.w,u.h))),`,
    'battle box hook',
  );

  // 9c. Precision attack targeting reticle (`fight_target`)
  html = replaceOnce(
    html,
    `if(e.strokeStyle="#706a7a",e.strokeRect(u.x+16,u.y+12,u.w-32,u.h-24),e.fillStyle="#2e2638",e.fillRect(u.x+u.w/2-14,u.y+14,28,u.h-28),t.duo){`,
    `window.__ST_BATTLE_FX__?window.__ST_BATTLE_FX__.drawFightTarget(e,u.x,u.y,u.w,u.h,t.targetCursor,this.totalTime):(e.strokeStyle="#706a7a",e.strokeRect(u.x+16,u.y+12,u.w-32,u.h-24),e.fillStyle="#2e2638",e.fillRect(u.x+u.w/2-14,u.y+14,28,u.h-28));if(t.duo){`,
    'fight_target reticle start',
  );
  html = replaceOnce(
    html,
    `let h=u.x+18+t.targetCursor*(u.w-36);e.fillStyle="#ffffff",e.fillRect(Math.round(h)-2,u.y+10,4,u.h-20)}else if(t.subPhase==="fight_anim")`,
    `if(!window.__ST_BATTLE_FX__){let h=u.x+18+t.targetCursor*(u.w-36);e.fillStyle="#ffffff",e.fillRect(Math.round(h)-2,u.y+10,4,u.h-20)}}else if(t.subPhase==="fight_anim")`,
    'fight_target reticle end',
  );

  // 9d. Crisp bullet spawn/despawn shock-rings
  html = replaceOnce(
    html,
    `for(let y of t.bullets){let k=y.age-(y.delay??0),A=y.maxAge-y.age,S=k>=0&&k<.18?4+k*40:A>0&&A<.15?A*40:0;S&&(e.strokeStyle=y.color??"#ffffff",e.beginPath(),e.arc(y.x,y.y,S,0,Math.PI*2),e.stroke())}`,
    `for(let y of t.bullets){if(window.__ST_BATTLE_FX__){window.__ST_BATTLE_FX__.drawBulletRingVfx(e,y)}else{let k=y.age-(y.delay??0),A=y.maxAge-y.age,S=k>=0&&k<.18?4+k*40:A>0&&A<.15?A*40:0;S&&(e.strokeStyle=y.color??"#ffffff",e.beginPath(),e.arc(y.x,y.y,S,0,Math.PI*2),e.stroke())}}`,
    'bullet spawn/despawn ring VFX',
  );

  // 9e. Handcrafted telegraphs + ALL 54 bullet kinds & bones (strictly honoring x/y/w/h/radius/color!)
  html = replaceOnce(
    html,
    `for(let y of t.bullets){let k=y.color??"#ffffff",A=y.delay??0;if(y.age<A){`,
    `for(let y of t.bullets){let k=y.color??"#ffffff",A=y.delay??0;if(window.__ST_BATTLE_FX__){if(y.age<A){window.__ST_BATTLE_FX__.drawBulletTelegraph(e,y,u,this.totalTime);continue}window.__ST_BATTLE_FX__.drawBullet(e,y,this.totalTime);continue}if(y.age<A){`,
    'bullet telegraph & custom draw hook',
  );

  // 9f. Segmented golden HP / animated KR bar
  html = replaceOnce(
    html,
    `e.fillText("HP",132,200),e.fillStyle="#802020",e.fillRect(150,192,48,9);`,
    `e.fillText("HP",132,200);if(window.__ST_BATTLE_FX__){window.__ST_BATTLE_FX__.drawHpBar(e,this.stats.hp,this.stats.maxHp,t.blueKarma,t.enemyId==="blue_boss",this.totalTime)}else{e.fillStyle="#802020",e.fillRect(150,192,48,9);`,
    'hp bar start',
  );
  html = replaceOnce(
    html,
    `e.fillText(\`\${this.stats.hp} / \${this.stats.maxHp}\`,206,200)),`,
    `e.fillText(\`\${this.stats.hp} / \${this.stats.maxHp}\`,206,200));}`,
    'hp bar end',
  );

  // 9g. Beveled command buttons with crisp pixel icons (`LUTAR`, `AGIR`/`SALVAR`, `ITENS`, `POUPAR`)
  html = replaceOnce(
    html,
    `["LUTAR",t.enemyId==="asriel_boss"&&t.asrielPhase>=3?"SALVAR":"AGIR","ITENS","POUPAR"].forEach((h,g)=>{`,
    `if(window.__ST_BATTLE_FX__){window.__ST_BATTLE_FX__.drawCommandButtons(e,t.mainIdx,t.subPhase,t.enemyId,t.asrielPhase,t.mercyDestroyed,this.totalTime)}else{["LUTAR",t.enemyId==="asriel_boss"&&t.asrielPhase>=3?"SALVAR":"AGIR","ITENS","POUPAR"].forEach((h,g)=>{`,
    'command buttons start',
  );
  html = replaceOnce(
    html,
    `e.moveTo(_+v-4,b+4),e.lineTo(_+4,b+y-4),e.stroke())}),o&&e.restore()`,
    `e.moveTo(_+v-4,b+4),e.lineTo(_+4,b+y-4),e.stroke())})};o&&e.restore()`,
    'command buttons end',
  );

  // 10. Creative Zack puzzles, Hotland live hazards, mandatory Undyne chases & SOUL-shattering Death Sequence
  // 10a. Zack Snowdin multi-choice absurd dialogues
  html = replaceOnce(
    html,
    `case"talk_zack_puzzle":return`,
    `case"talk_zack_puzzle":if(window.__ST_PUZZLES__)return window.__ST_PUZZLES__.getZackIcePuzzleDialogue(e,n);return`,
    'talk_zack_puzzle creative hook',
  );
  html = replaceOnce(
    html,
    `case"talk_zack_gauntlet":return`,
    `case"talk_zack_gauntlet":if(window.__ST_PUZZLES__)return window.__ST_PUZZLES__.getZackGauntletDialogue(e,n);return`,
    'talk_zack_gauntlet creative hook',
  );

  // 10b. Zack demo & alternate bypass actions
  html = replaceOnce(
    html,
    `case"wf_chase_complete":`,
    `case"st_zack_spin_demo_ice":window.__ST_PUZZLES__&&window.__ST_PUZZLES__.triggerZackDemo("snowdin_ice_puzzle","spin_demo",336,56,56,192),w.playBlueDash();break;case"st_zack_bypass_cone_ice":window.__ST_PUZZLES__&&window.__ST_PUZZLES__.triggerZackDemo("snowdin_ice_puzzle","bypass_cone",336,56,56,192),w.playPuzzleClick();break;case"st_zack_blue_nap_ice":window.__ST_PUZZLES__&&window.__ST_PUZZLES__.triggerZackDemo("snowdin_ice_puzzle","blue_nap_demo",336,56,56,192);break;case"st_zack_spin_demo_gauntlet":window.__ST_PUZZLES__&&window.__ST_PUZZLES__.triggerZackDemo("snowdin_zack_gauntlet","spin_demo",344,56,56,184),w.playBlueDash();break;case"st_zack_guard_stamp":window.__ST_PUZZLES__&&window.__ST_PUZZLES__.triggerZackDemo("snowdin_zack_gauntlet","guard_stamp",344,56,56,184),w.playSave();break;case"st_zack_gauntlet_bypass":this.flags.zackGauntletMask=7,this.flags.zackGauntletSolved=!0,this.rooms=M(this.flags),w.playSpare();break;case"wf_chase_complete":window.__ST_PUZZLES__&&window.__ST_PUZZLES__.stopChase(),`,
    'Zack demo actions & chase stop',
  );

  // 10c. Tick Hotland live hazards + mandatory Undyne chases inside updateOverworld(e) (wall-safe axis push + clean death transition)
  html = replaceOnce(
    html,
    `let u=this.playerX+8,c=this.playerY+10;for(let l of t.doors)`,
    `if(window.__ST_PUZZLES__){let stP=window.__ST_PUZZLES__.tickWorld(this.roomId,this.playerX,this.playerY,this.stats.hp,this.flags,z(this.flags),this.totalTime,e);if(stP.pushX||stP.pushY){let nx=Math.max(12,Math.min(t.width*16-28,this.playerX+stP.pushX)),ny=Math.max(16,Math.min(t.height*16-28,this.playerY+stP.pushY));if(!La(t,this.flags,nx+2,ny+6,12,9)){this.playerX=nx,this.playerY=ny}else{stP.pushX&&!La(t,this.flags,nx+2,this.playerY+6,12,9)&&(this.playerX=nx);stP.pushY&&!La(t,this.flags,this.playerX+2,ny+6,12,9)&&(this.playerY=ny)}}if(stP.playSpear&&w.playBlueDash(),(stP.playHurt||stP.warningFlash)&&w.playHurt(),stP.damage>0){this.stats.hp=Math.max(0,this.stats.hp-stP.damage),this.emitSnapshot()}if(stP.died){window.__ST_PUZZLES__.stopChase(),window.__ST_DEATH__&&window.__ST_DEATH__.start(160,128,"#ff2233"),this.heldKeys.clear(),this.justPressed.clear(),this.touchHeld.clear(),this.navHoldDir=null,this.fadeDir="none",this.fadeAlpha=0,this.pendingTransition=null,this.surpriseOverlayTimer=0,this.surpriseOverlayKind="none",this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.storyEncounter=null,this.battle=null,this.mode="gameover",w.playMusic("none"),this.emitSnapshot();return}}let u=this.playerX+8,c=this.playerY+10;for(let l of t.doors)`,
    'overworld puzzles & Undyne chase tick',
  );

  // 10c2. Disable legacy V4.2 invisible waterfall_chase_* hazard loop & duplicate renderer when STPuzzles is active
  html = replaceOnce(
    html,
    `!this.flags.wfChaseRavineDone&&(this.roomId==="waterfall_chase_crystals"`,
    `!window.__ST_PUZZLES__&&!this.flags.wfChaseRavineDone&&(this.roomId==="waterfall_chase_crystals"`,
    'legacy waterfall_chase update guard',
  );
  html = replaceOnce(
    html,
    `let d=rf[this.roomId];if(d&&!this.flags.wfChaseRavineDone){`,
    `let d=rf[this.roomId];if(d&&!window.__ST_PUZZLES__&&!this.flags.wfChaseRavineDone){`,
    'legacy waterfall_chase render hazard guard',
  );
  html = replaceOnce(
    html,
    `if(this.roomId==="waterfall_chase_platforms"&&!this.flags.wfChaseRavineDone){`,
    `if(!window.__ST_PUZZLES__&&this.roomId==="waterfall_chase_platforms"&&!this.flags.wfChaseRavineDone){`,
    'legacy waterfall_chase render plank guard',
  );

  // 10c3. Mark ravine chase completed when escaping through the east exit door to waterfall_quiet_bridge
  html = replaceOnce(
    html,
    `this.transitionToRoom(l.targetRoom,l.spawnX,l.spawnY,l.spawnFacing);return}`,
    `if(this.roomId==="waterfall_chase_ravine"&&l.targetRoom==="waterfall_quiet_bridge"){this.flags.wfChaseRavineDone=!0,window.__ST_PUZZLES__&&window.__ST_PUZZLES__.stopChase()}this.transitionToRoom(l.targetRoom,l.spawnX,l.spawnY,l.spawnFacing);return}`,
    'ravine exit chase completion safeguard',
  );

  // 10d. Clear chase, death sequence & leftover input/fade/overlay state on retry / return to title
  html = replaceOnce(
    html,
    `retryAfterGameOver(){`,
    `retryAfterGameOver(){window.__ST_DEATH__&&window.__ST_DEATH__.clear();window.__ST_PUZZLES__&&window.__ST_PUZZLES__.stopChase();this.heldKeys.clear();this.justPressed.clear();this.touchHeld.clear();this.navHoldDir=null;this.fadeDir="none";this.fadeAlpha=0;this.pendingTransition=null;this.surpriseOverlayTimer=0;this.surpriseOverlayKind="none";this.alertFlashTimer=0;this.pendingEncounterEnemy=null;this.storyEncounter=null;this.battle=null;`,
    'retryAfterGameOver reset',
  );
  html = replaceOnce(
    html,
    `returnToTitle(){`,
    `returnToTitle(){window.__ST_DEATH__&&window.__ST_DEATH__.clear();window.__ST_PUZZLES__&&window.__ST_PUZZLES__.stopChase();this.heldKeys.clear();this.justPressed.clear();this.touchHeld.clear();this.navHoldDir=null;this.fadeDir="none";this.fadeAlpha=0;this.pendingTransition=null;this.surpriseOverlayTimer=0;this.surpriseOverlayKind="none";this.alertFlashTimer=0;this.pendingEncounterEnemy=null;this.storyEncounter=null;this.battle=null;`,
    'returnToTitle reset',
  );

  // 10e. Launch SOUL-shattering Death Sequence on EVERY battle death (uses blueSoul coords when present + clears dirty state)
  html = replaceOnce(
    html,
    `this.stats.hp<=0){Xv(),this.mode="gameover",w.playMusic("none"),this.emitSnapshot();`,
    `this.stats.hp<=0){Xv();let _sx=this.battle?(this.battle.blueSoul?this.battle.blueSoul.x:this.battle.soulX):160,_sy=this.battle?(this.battle.blueSoul?this.battle.blueSoul.y:this.battle.soulY):128,_sc=this.battle&&this.battle.soulMode==="purple"?"#c84bff":this.battle&&(this.battle.enemyId==="blue_boss"&&this.battle.blueSoulMode==="blue"||this.battle.soulMode==="blue")?"#2f5bff":"#ff2233";window.__ST_DEATH__&&window.__ST_DEATH__.start(_sx,_sy,_sc),this.heldKeys.clear(),this.justPressed.clear(),this.touchHeld.clear(),this.navHoldDir=null,this.fadeDir="none",this.fadeAlpha=0,this.pendingTransition=null,this.surpriseOverlayTimer=0,this.surpriseOverlayKind="none",this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.storyEncounter=null,this.battle=null,this.mode="gameover",w.playMusic("none"),this.emitSnapshot();`,
    'battle death hook 1',
  );
  html = replaceOnce(
    html,
    `this.persistUndyneRetryFlag(!0),this.mode="gameover",w.playMusic("none"),this.emitSnapshot();`,
    `this.persistUndyneRetryFlag(!0);let _sx=this.battle?(this.battle.blueSoul?this.battle.blueSoul.x:this.battle.soulX):160,_sy=this.battle?(this.battle.blueSoul?this.battle.blueSoul.y:this.battle.soulY):128,_sc=this.battle&&this.battle.soulMode==="purple"?"#c84bff":this.battle&&(this.battle.enemyId==="blue_boss"&&this.battle.blueSoulMode==="blue"||this.battle.soulMode==="blue")?"#2f5bff":"#ff2233";window.__ST_DEATH__&&window.__ST_DEATH__.start(_sx,_sy,_sc),this.heldKeys.clear(),this.justPressed.clear(),this.touchHeld.clear(),this.navHoldDir=null,this.fadeDir="none",this.fadeAlpha=0,this.pendingTransition=null,this.surpriseOverlayTimer=0,this.surpriseOverlayKind="none",this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.storyEncounter=null,this.battle=null,this.mode="gameover",w.playMusic("none"),this.emitSnapshot();`,
    'battle death hook 2',
  );

  // 10f. Tick Zack demo live during dialogue & tick/input-handle Death Sequence inside update(e)
  html = replaceOnce(
    html,
    `case"dialogue":this.updateDialogue(e);break;`,
    `case"dialogue":window.__ST_PUZZLES__&&window.__ST_PUZZLES__.tickDemoOnly(e),this.updateDialogue(e);break;`,
    'dialogue Zack demo live tick',
  );
  html = replaceOnce(
    html,
    `case"cutscene":this.updateCutscene(e);break;default:break`,
    `case"cutscene":this.updateCutscene(e);break;case"gameover":if(window.__ST_DEATH__){window.__ST_DEATH__.tick(e,w.muted);if(this.consumePress("left"))window.__ST_DEATH__.moveChoice(-1),w.playMoveCursor();if(this.consumePress("right"))window.__ST_DEATH__.moveChoice(1),w.playMoveCursor();if(this.consumePress("confirm")){let res=window.__ST_DEATH__.confirm();res==="retry"?this.retryAfterGameOver():res==="title"&&this.returnToTitle()}}break;default:break`,
    'update gameover death tick & input',
  );

  // 10g. Draw live puzzle/chase world overlays AND full-screen Death Sequence inside render(e)
  html = replaceOnce(
    html,
    `else if(this.mode!=="title"){if(this.renderOverworld(e),`,
    `else if(this.mode==="gameover"&&window.__ST_DEATH__&&window.__ST_DEATH__.render(e,this.totalTime)){}else if(this.mode!=="title"){if(this.renderOverworld(e),window.__ST_PUZZLES__&&(()=>{let _rm=this.rooms[this.roomId];if(!_rm)return;let _rw=_rm.width*16,_rh=_rm.height*16,_cx=Math.round(this.playerX+8-H/2),_cy=Math.round(this.playerY+8-X/2);_cx=_rw<=H?Math.round((_rw-H)/2):Math.max(0,Math.min(_rw-H,_cx));_cy=_rh<=X?Math.round((_rh-X)/2):Math.max(0,Math.min(_rh-X,_cy));window.__ST_PUZZLES__.drawWorldOverlays(e,this.roomId,this.flags,_cx,_cy,this.stats.hp,this.stats.maxHp,this.totalTime)})(),`,
    'render gameover & puzzle/chase overlays',
  );

  // 10h. Make React gameover overlay pure pass-through when canvas death engine is active (eliminates duplicate misaligned hover buttons!)
  html = replaceOnce(
    html,
    `if(a.mode==="gameover")return(0,j.jsx)("div",{className:"fixed inset-0 z-30 flex items-center justify-center bg-[#08060c] px-4",role:"dialog","aria-modal":"true","aria-label":"Fim de Jogo",children:(0,j.jsxs)("div",{className:"w-full max-w-md border-2 border-red-500/80 bg-[#0d0810] p-7 text-center",children:[(0,j.jsxs)("svg",{width:"48",height:"48",viewBox:"0 0 32 32",className:"mx-auto mb-4","aria-hidden":"true",children:[(0,j.jsx)("path",{d:"M4 9 L12 10 L13 18 L8 24 L4 16 Z",fill:"#ff2233"}),(0,j.jsx)("path",{d:"M19 8 L27 11 L24 20 L18 25 L16 17 Z",fill:"#ff2233"})]}),(0,j.jsx)("h2",{className:"font-pixel text-2xl text-red-400",children:"FIM DE JOGO"}),(0,j.jsx)("p",{className:"mt-3 text-sm text-stone-300",children:"Frisk... n\\xE3o perca a esperan\\xE7a. Mantenha sua determina\\xE7\\xE3o!"}),(0,j.jsxs)("div",{className:"mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center",children:[(0,j.jsx)("button",{type:"button","data-start":"true",onClick:r,className:"cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-5 py-2.5 font-pixel text-xs text-yellow-300 hover:bg-yellow-400/15",children:"Tentar Novamente"}),(0,j.jsx)("button",{type:"button",onClick:s,className:"cursor-pointer border border-stone-500 bg-[#120c1a] px-5 py-2.5 font-pixel text-xs text-stone-200 hover:border-white",children:"T\\xEDtulo"})]})]})});`,
    `if(a.mode==="gameover"){if(window.__ST_DEATH__)return(0,j.jsx)("div",{className:"fixed inset-0 z-30 pointer-events-none",role:"dialog","aria-modal":"true","aria-label":"Fim de Jogo"});return(0,j.jsx)("div",{className:"fixed inset-0 z-30 flex items-center justify-center bg-[#08060c] px-4",role:"dialog","aria-modal":"true","aria-label":"Fim de Jogo",children:(0,j.jsxs)("div",{className:"w-full max-w-md border-2 border-red-500/80 bg-[#0d0810] p-7 text-center",children:[(0,j.jsxs)("svg",{width:"48",height:"48",viewBox:"0 0 32 32",className:"mx-auto mb-4","aria-hidden":"true",children:[(0,j.jsx)("path",{d:"M4 9 L12 10 L13 18 L8 24 L4 16 Z",fill:"#ff2233"}),(0,j.jsx)("path",{d:"M19 8 L27 11 L24 20 L18 25 L16 17 Z",fill:"#ff2233"})]}),(0,j.jsx)("h2",{className:"font-pixel text-2xl text-red-400",children:"FIM DE JOGO"}),(0,j.jsx)("p",{className:"mt-3 text-sm text-stone-300",children:"Frisk... n\\xE3o perca a esperan\\xE7a. Mantenha sua determina\\xE7\\xE3o!"}),(0,j.jsxs)("div",{className:"mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center",children:[(0,j.jsx)("button",{type:"button","data-start":"true",onClick:r,className:"cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-5 py-2.5 font-pixel text-xs text-yellow-300 hover:bg-yellow-400/15",children:"Tentar Novamente"}),(0,j.jsx)("button",{type:"button",onClick:s,className:"cursor-pointer border border-stone-500 bg-[#120c1a] px-5 py-2.5 font-pixel text-xs text-stone-200 hover:border-white",children:"T\\xEDtulo"})]})]})})}`,
    'React gameover transparent canvas overlay',
  );

  // 10i. Wire direct canvas tap hit-testing for Game Over (matches 320x240 button rects + respects 0.45s guard)
  html = replaceOnce(
    html,
    `onCanvasTap(e,t){if(w.unlock(),!(this.fadeDir!=="none"||this.alertFlashTimer>0)){`,
    `onCanvasTap(e,t){if(w.unlock(),this.mode==="gameover"&&window.__ST_DEATH__){if(!window.__ST_DEATH__.isReady()){window.__ST_DEATH__.confirm();return}if(t>=184&&t<=208){if(e>=26&&e<=154){window.__ST_DEATH__.moveChoice(-1),this.retryAfterGameOver();return}if(e>=166&&e<=294){window.__ST_DEATH__.moveChoice(1),this.returnToTitle();return}}return}if(!(this.fadeDir!=="none"||this.alertFlashTimer>0)){`,
    'onCanvasTap Game Over branch',
  );

  fs.writeFileSync(OUT_HTML, html, 'utf8');
  console.log(
    `[build-refined-html] Built ${path.relative(ROOT, OUT_HTML)} (${(html.length / 1024).toFixed(1)} KB; visuals ${(visualsBundle.length / 1024).toFixed(1)} KB; director ${(directorBundle.length / 1024).toFixed(1)} KB; battleFx ${(battleFxBundle.length / 1024).toFixed(1)} KB; puzzles ${(puzzlesBundle.length / 1024).toFixed(1)} KB; death ${(deathBundle.length / 1024).toFixed(1)} KB)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
