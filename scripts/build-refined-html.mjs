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
const SECRET_CAT_ENTRY = path.join(ROOT, 'src/secretCat/index.ts');
const CHARM_ENTRY = path.join(ROOT, 'src/charm/index.ts');
const OMEGA_FLOWEY_ENTRY = path.join(ROOT, 'src/omegaFlowey/index.ts');
const TIMELINE_ENTRY = path.join(ROOT, 'src/timeline/index.ts');
const CHARA_ENTRY = path.join(ROOT, 'src/chara/index.ts');
const WORLD_ENTRY = path.join(ROOT, 'src/worldExpansion/index.ts');
const V51_ENTRY = path.join(ROOT, 'src/progressionV51/index.ts');
const ASGORE_ENTRY = path.join(ROOT, 'src/asgoreRemake/index.ts');
const V53_ENTRY = path.join(ROOT, 'src/truePacifistV53/index.ts');
const V55_ENTRY = path.join(ROOT, 'src/asrielFinaleV55/index.ts');
const V56_ENTRY = path.join(ROOT, 'src/epilogueV56/index.ts');
const BLUE_V59_ENTRY = path.join(ROOT, 'src/blueGenocideV59/index.ts');
const EVO_V60_ENTRY = path.join(ROOT, 'src/evolutionV60/index.ts');
const EVO_V70_ENTRY = path.join(ROOT, 'src/evolutionV70/index.ts');
const SAVE_V703_ENTRY = path.join(ROOT, 'src/saveRecovery/index.ts');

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

  // 1. Bundle visual, scene director, battle FX, puzzles/chases, death, secret cat, charm, Omega Flowey, timeline, Chara & world expansion engines into compact IIFEs
  const [result, directorResult, battleFxResult, puzzlesResult, deathResult, secretCatResult, charmResult, omegaResult, timelineResult, charaResult, worldResult, v51Result, asgoreResult, v53Result, v55Result, v56Result, blueV59Result, evoV60Result, evoV70Result, saveV703Result] = await Promise.all([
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
    esbuild.build({
      entryPoints: [SECRET_CAT_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [CHARM_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [OMEGA_FLOWEY_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [TIMELINE_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [CHARA_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [WORLD_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [V51_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [ASGORE_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [V53_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [V55_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [V56_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [BLUE_V59_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [EVO_V60_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [EVO_V70_ENTRY],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      write: false,
    }),
    esbuild.build({
      entryPoints: [SAVE_V703_ENTRY],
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
  const secretCatBundle = secretCatResult.outputFiles[0].text;
  const charmBundle = charmResult.outputFiles[0].text;
  const omegaBundle = omegaResult.outputFiles[0].text;
  const timelineBundle = timelineResult.outputFiles[0].text;
  const charaBundle = charaResult.outputFiles[0].text;
  const worldBundle = worldResult.outputFiles[0].text;
  const v51Bundle = v51Result.outputFiles[0].text;
  const asgoreBundle = asgoreResult.outputFiles[0].text;
  const v53Bundle = v53Result.outputFiles[0].text;
  const v55Bundle = v55Result.outputFiles[0].text;
  const v56Bundle = v56Result.outputFiles[0].text;
  const blueV59Bundle = blueV59Result.outputFiles[0].text;
  const evoV60Bundle = evoV60Result.outputFiles[0].text;
  const evoV70Bundle = evoV70Result.outputFiles[0].text;
  const saveV703Bundle = saveV703Result.outputFiles[0].text;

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
  .st-ending-overlay {
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
  }
  .st-ending-scroll {
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    touch-action: pan-y;
    scrollbar-width: thin;
    scrollbar-color: rgba(250, 204, 21, 0.55) rgba(255, 255, 255, 0.06);
  }
  @media (max-height: 300px) {
    .st-ending-overlay {
      align-items: flex-start !important;
      padding: 4px !important;
    }
    .st-ending-card {
      max-height: none !important;
      overflow: visible !important;
    }
    .st-ending-scroll {
      overflow: visible !important;
      padding: 8px !important;
    }
    .st-ending-actions {
      position: sticky;
      bottom: 0;
      padding: 6px !important;
      flex-direction: row !important;
      flex-wrap: wrap !important;
      gap: 4px !important;
    }
    .st-ending-btn {
      width: auto !important;
      min-height: 32px !important;
      padding: 4px 8px !important;
      font-size: 10px !important;
    }
  }
</style>`;
  html = replaceOnce(html, '</head>', `${extraCss}\n</head>`, '</head>');

  // 4. Update title subtitle (V4.2 had stale "V3.6" label on title screen!)
  html = replaceOnce(
    html,
    `Shatteredtale V3.6 \\xB7 Atos 1\\u20135 (Hotland & CORE Finalizados)`,
    `Shatteredtale V7.0 \\xB7 Atos 1\\u20135 \\xB7 Evolu\\xE7\\xE3o Profunda`,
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
  const safeSecretCat = secretCatBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeCharm = charmBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeOmega = omegaBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeTimeline = timelineBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeChara = charaBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeWorld = worldBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeV51 = v51Bundle.replace(/<\/script>/gi, '<\\/script>');
  const safeAsgore = asgoreBundle.replace(/<\/script>/gi, '<\\/script>');
  const safeV53 = v53Bundle.replace(/<\/script>/gi, '<\\/script>');
  const safeV55 = v55Bundle.replace(/<\/script>/gi, '<\\/script>');
  const safeV56 = v56Bundle.replace(/<\/script>/gi, '<\\/script>');
  const safeBlueV59 = blueV59Bundle.replace(/<\/script>/gi, '<\\/script>');
  const safeEvoV60 = evoV60Bundle.replace(/<\/script>/gi, '<\\/script>');
  const safeEvoV70 = evoV70Bundle.replace(/<\/script>/gi, '<\\/script>');
  const safeSaveV703 = saveV703Bundle.replace(/<\/script>/gi, '<\\/script>');
  html =
    html.slice(0, gameScriptIdx) +
    `<script id="st-visual-engine">${safeBundle}</script>\n<script id="st-director-engine">${safeDirector}</script>\n<script id="st-battle-fx-engine">${safeBattleFx}</script>\n<script id="st-puzzles-engine">${safePuzzles}</script>\n<script id="st-death-engine">${safeDeath}</script>\n<script id="st-secret-cat-engine">${safeSecretCat}</script>\n<script id="st-charm-engine">${safeCharm}</script>\n<script id="st-omega-flowey-engine">${safeOmega}</script>\n<script id="st-timeline-engine">${safeTimeline}</script>\n<script id="st-chara-engine">${safeChara}</script>\n<script id="st-world-engine">${safeWorld}</script>\n<script id="st-v51-engine">${safeV51}</script>\n<script id="st-asgore-engine">${safeAsgore}</script>\n<script id="st-v53-engine">${safeV53}</script>\n<script id="st-v55-engine">${safeV55}</script>\n<script id="st-v56-engine">${safeV56}</script>\n<script id="st-blue-v59-engine">${safeBlueV59}</script>\n<script id="st-evolution-v60-engine">${safeEvoV60}</script>\n<script id="st-evolution-v70-engine">${safeEvoV70}</script>\n<script id="st-save-recovery-v703">${safeSaveV703}</script>\n` +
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
    `function ho(a,e,t,o,n,r=!1,_t=0){if(window.__ST_VISUALS__){window.__ST_VISUALS__.drawToriel(a,e,t,o,n,_t);return}`,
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
    `update(e){if(window.__ST_DIRECTOR__&&this.mode!=="title"&&this.mode!=="gameover"&&this.mode!=="chapter_end"&&window.__ST_DIRECTOR__.tick(e),this.totalTime+=e,`,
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

  // 11. Critical bug fixes, crash/softlock elimination & broken-event restoration
  // 11a. Allow startEventDialogue(e, skipActionForward) to render Ki() directly without bouncing back into executeAction()
  //      and safely exit dialogue if Ki() ever returns an empty array.
  html = replaceOnce(
    html,
    `startEventDialogue(e){if(e.startsWith("nh_story_")){`,
    `startEventDialogue(e,skipActionForward=!1){if(!skipActionForward&&e.startsWith("nh_story_")){`,
    'startEventDialogue skipActionForward sig',
  );
  html = replaceOnce(
    html,
    `if(new Set(["zp_wind_turn_a"`,
    `if(!skipActionForward&&new Set(["zp_wind_turn_a"`,
    'startEventDialogue guard zp forward set',
  );
  html = replaceOnce(
    html,
    `if(new Set(["hl_foundry_valve_0"`,
    `if(!skipActionForward&&new Set(["hl_foundry_valve_0"`,
    'startEventDialogue guard hl forward set',
  );
  html = replaceOnce(
    html,
    `if((e==="hl_blue_cookie_talk"||e==="hl_blue_cookie_stand")&&(this.flags.hlCookieVisits=Number(this.flags.hlCookieVisits??0)+1),`,
    `if(!skipActionForward&&(e==="hl_blue_cookie_talk"||e==="hl_blue_cookie_stand")&&(this.flags.hlCookieVisits=Number(this.flags.hlCookieVisits??0)+1),`,
    'startEventDialogue guard cookie visit count',
  );
  html = replaceOnce(
    html,
    `this.startDialogue(s)}startDialogue(e)`,
    `if(!s.length){this.dialogueQueue=[],this.activeDialogueEventId="",this.mode==="dialogue"&&(w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot());return}this.startDialogue(s)}startDialogue(e)`,
    'startEventDialogue empty array safe exit',
  );

  // 11b. Fix Blue's Cookie Stand (Pacifist 0/7 assuntos & buy menu) infinite recursion crash:
  //      executeAction -> startEventDialogue -> executeAction -> RangeError: Maximum call stack size exceeded
  html = replaceOnce(
    html,
    `case"hl_blue_cookie_talk":case"hl_cookie_buy_menu":case"hl_cookie_topics_menu":case"hl_cookie_topics_menu_2":if(!xi(this.flags)){this.startDialogue([{text:"* A banca n\\xE3o est\\xE1 aberta agora.",voice:"narrator"}]);break}this.startEventDialogue(e);break;`,
    `case"hl_blue_cookie_talk":case"hl_cookie_buy_menu":case"hl_cookie_topics_menu":case"hl_cookie_topics_menu_2":if(!xi(this.flags)){this.startDialogue([{text:"* A banca n\\xE3o est\\xE1 aberta agora.",voice:"narrator"}]);break}this.startEventDialogue(e,!0);break;`,
    'fix cookie menu infinite recursion',
  );
  html = replaceOnce(
    html,
    `case"hl_cookie_topic_0":case"hl_cookie_topic_1":case"hl_cookie_topic_2":case"hl_cookie_topic_3":case"hl_cookie_topic_4":case"hl_cookie_topic_5":case"hl_cookie_topic_6":{let t=Number(e.slice(-1));this.flags.hlCookieTopicsMask=Number(this.flags.hlCookieTopicsMask??0)|1<<t,this.startEventDialogue(e);break}`,
    `case"hl_cookie_topic_0":case"hl_cookie_topic_1":case"hl_cookie_topic_2":case"hl_cookie_topic_3":case"hl_cookie_topic_4":case"hl_cookie_topic_5":case"hl_cookie_topic_6":{let t=Number(e.slice(-1));this.flags.hlCookieTopicsMask=Number(this.flags.hlCookieTopicsMask??0)|1<<t,this.startEventDialogue(e,!0);break}`,
    'fix cookie 7 topics infinite recursion',
  );

  // 11c. Fix Hotland Research Unlock infinite recursion & preserve first-unlock text
  html = replaceOnce(
    html,
    `case"hl_research_unlock":this.flags.hlResearchDoorOpen||(this.flags.hlResearchDoorOpen=!0,w.playSpare(),this.rooms=M(this.flags)),this.startEventDialogue("hl_research_unlock");break;`,
    `case"hl_research_unlock":{let _d=Ki("hl_research_unlock",this.flags);this.flags.hlResearchDoorOpen||(this.flags.hlResearchDoorOpen=!0,w.playSpare(),this.rooms=M(this.flags)),this.startDialogue(_d);break}`,
    'fix hl_research_unlock recursion & message order',
  );
  html = replaceOnce(
    html,
    `case"hl_research_cache":!this.flags.hlResearchKeyTaken&&this.inventory.length<8&&(this.flags.hlResearchKeyTaken=!0,this.inventory.push("core_coolant_tea"),w.playSpare(),this.rooms=M(this.flags),this.emitSnapshot(),this.startDialogue([{text:"* Voc\\xEA achou um Ch\\xE1 Refrigerante do laborat\\xF3rio antigo! (+32 HP)",voice:"narrator"}]));break;`,
    `case"hl_research_cache":this.flags.hlResearchKeyTaken?this.startDialogue([{text:"* O compartimento de arquivo j\\xE1 est\\xE1 vazio.",voice:"narrator"}]):this.inventory.length>=8?this.startDialogue([{text:"* Sua mochila est\\xE1 cheia no momento.",voice:"narrator"}]):(this.flags.hlResearchKeyTaken=!0,this.inventory.push("core_coolant_tea"),w.playSpare(),this.rooms=M(this.flags),this.emitSnapshot(),this.startDialogue([{text:"* Voc\\xEA achou um Ch\\xE1 Refrigerante do laborat\\xF3rio antigo! (+32 HP)",voice:"narrator"}]));break;`,
    'fix hl_research_cache silent no-op feedback',
  );

  // 11d. Prevent stuck dialogue if hl_blue_walk_accept is invoked when unavailable
  html = replaceOnce(
    html,
    `case"hl_blue_walk_accept":if(!ad(this.flags))break;`,
    `case"hl_blue_walk_accept":if(!ad(this.flags)){this.advanceDialogue();break}`,
    'fix hl_blue_walk_accept guard exit',
  );

  // 11e. Fix ALL 21 choices that have BOTH reply[] AND triggerAction (previously triggerAction was silently dropped!)
  //      and guard against out-of-bounds choiceIdx.
  html = replaceOnce(
    html,
    `if(t.choices&&t.choices.length>0){let n=t.choices[this.choiceIdx];if(w.playConfirm(),n.reply&&n.reply.length>0){this.dialogueQueue=n.reply,this.dialogueIdx=0,this.dialogueCharCount=0,this.choiceIdx=0;return}`,
    `if(t.choices&&t.choices.length>0){let n=t.choices[this.choiceIdx];if(w.playConfirm(),!n){this.choiceIdx=0,this.advanceDialogue();return}if(n.reply&&n.reply.length>0){let _r=n.reply.slice();if(n.triggerAction){let _l=_r[_r.length-1];_r[_r.length-1]={..._l,onCompleteAction:_l.onCompleteAction??n.triggerAction}}this.dialogueQueue=_r,this.dialogueIdx=0,this.dialogueCharCount=0,this.choiceIdx=0;return}`,
    'fix updateDialogue reply + triggerAction drop',
  );

  // 11f. Never skip line 0 of a new dialogue opened inside onCompleteAction
  html = replaceExactCount(
    html,
    `if(t.onCompleteAction&&(this.executeAction(t.onCompleteAction),this.mode!=="dialogue"))return;this.advanceDialogue()`,
    `if(t.onCompleteAction){let _q=this.dialogueQueue,_i=this.dialogueIdx;if(this.executeAction(t.onCompleteAction),this.mode!=="dialogue"||this.dialogueQueue!==_q||this.dialogueIdx!==_i)return}this.advanceDialogue()`,
    2,
    'fix updateDialogue onCompleteAction skip',
  );

  // 11g. Exit dialogue cleanly when launching Ferry teleports or Date / Undyne House minigames
  html = replaceOnce(
    html,
    `case"ferry_snowdin":{if(!fr("snowdin",this.flags)){this.dialogueQueue.push({text:"* O rio ainda n\\xE3o conhece essa margem.",voice:"narrator"});break}w.playSpare(),this.roomId="snowdin_waterfall_gate";let t=Gu(this.rooms[this.roomId],this.flags,200,108);this.playerX=t.x,this.playerY=t.y,this.facing="left",this.updateRoomMusic(),this.emitSnapshot();break}case"ferry_waterfall":{if(!fr("waterfall",this.flags)){this.dialogueQueue.push({text:"* Voc\\xEA precisa avan\\xE7ar em Snowdin antes de navegar at\\xE9 Waterfall.",voice:"narrator"});break}w.playSpare(),this.roomId="waterfall_hub_crossroads";let t=Gu(this.rooms[this.roomId],this.flags,122,102);this.playerX=t.x,this.playerY=t.y,this.facing="right",this.updateRoomMusic(),this.emitSnapshot();break}case"ferry_hotland":{if(!fr("hotland",this.flags)){this.dialogueQueue.push({text:"* Voc\\xEA precisa concluir Waterfall antes de navegar at\\xE9 Hotland.",voice:"narrator"});break}w.playSpare(),this.roomId="hotland_entry";let t=Gu(this.rooms[this.roomId],this.flags,92,130);this.playerX=t.x,this.playerY=t.y,this.facing="right",this.updateRoomMusic(),this.emitSnapshot();break}`,
    `case"ferry_snowdin":{if(!fr("snowdin",this.flags)){this.startDialogue([{text:"* O rio ainda n\\xE3o conhece essa margem.",voice:"narrator"}]);break}w.playSpare(),this.roomId="snowdin_waterfall_gate";let t=Gu(this.rooms[this.roomId],this.flags,200,108);this.playerX=t.x,this.playerY=t.y,this.facing="left",this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.updateRoomMusic(),this.emitSnapshot();break}case"ferry_waterfall":{if(!fr("waterfall",this.flags)){this.startDialogue([{text:"* Voc\\xEA precisa avan\\xE7ar em Snowdin antes de navegar at\\xE9 Waterfall.",voice:"narrator"}]);break}w.playSpare(),this.roomId="waterfall_hub_crossroads";let t=Gu(this.rooms[this.roomId],this.flags,122,102);this.playerX=t.x,this.playerY=t.y,this.facing="right",this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.updateRoomMusic(),this.emitSnapshot();break}case"ferry_hotland":{if(!fr("hotland",this.flags)){this.startDialogue([{text:"* Voc\\xEA precisa concluir Waterfall antes de navegar at\\xE9 Hotland.",voice:"narrator"}]);break}w.playSpare(),this.roomId="hotland_entry";let t=Gu(this.rooms[this.roomId],this.flags,92,130);this.playerX=t.x,this.playerY=t.y,this.facing="right",this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.updateRoomMusic(),this.emitSnapshot();break}`,
    'fix ferry dialogue softlock',
  );
  html = replaceOnce(
    html,
    `case"wf_uh_start_mg1":this.wfUhPrecision=Zb(),w.playConfirm();break;case"wf_uh_start_mg2":this.wfUhCooking=Qb(),w.playConfirm();break;case"wf_uh_start_mg3_blue":this.flags.wfUhMg3BlueJoined=!0,this.wfUhTeam=ff(!0),w.playConfirm();break;case"wf_uh_start_mg3_solo":this.wfUhTeam=ff(!1),w.playConfirm();break;`,
    `case"wf_uh_start_mg1":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.wfUhPrecision=Zb(),w.playConfirm(),this.emitSnapshot();break;case"wf_uh_start_mg2":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.wfUhCooking=Qb(),w.playConfirm(),this.emitSnapshot();break;case"wf_uh_start_mg3_blue":this.flags.wfUhMg3BlueJoined=!0,this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.wfUhTeam=ff(!0),w.playConfirm(),this.emitSnapshot();break;case"wf_uh_start_mg3_solo":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.wfUhTeam=ff(!1),w.playConfirm(),this.emitSnapshot();break;`,
    'fix undyne house minigame dialogue softlock',
  );
  html = replaceOnce(
    html,
    `case"hl_date_start_tea":this.hlDateTea=kf();break;case"hl_date_start_pasta":this.hlDatePasta=Sf();break;case"hl_date_start_mettaton":this.hlDateMettaton=Af();break`,
    `case"hl_date_start_tea":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.hlDateTea=kf(),this.emitSnapshot();break;case"hl_date_start_pasta":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.hlDatePasta=Sf(),this.emitSnapshot();break;case"hl_date_start_mettaton":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.hlDateMettaton=Af(),this.emitSnapshot();break`,
    'fix hotland date minigame dialogue softlock',
  );

  // 11h. Fix Snowdrake & Chilldrake joke registration:
  //      (1) Restore unreachable snow.told/snow.speech flag updates when using ACT -> Check
  //      (2) Mark snow.told / snow.speech true when Snowdrake / Chilldrake actually speaks their joke in beginEnemyTurn()
  html = replaceOnce(
    html,
    `:t.messageText=o.checkText;t.subPhase="message";return}`,
    `:t.messageText=o.checkText;t.enemyId==="snowdrake"&&((t.snow??={}).told=!0);t.enemyId==="chilldrake"&&((t.snow??={}).speech=!0);t.subPhase="message";return}`,
    'fix snowdrake/chilldrake check flag dead code',
  );
  html = replaceOnce(
    html,
    `let t=this.getBossTurnSpeech(e);if(t){e.enemySpeech=t,e.subPhase="enemy_speech",this.justPressed.clear();return}`,
    `let t=this.getBossTurnSpeech(e);if(t){e.enemyId==="snowdrake"&&!e.spareable&&((e.snow??={}).told=!0),e.enemyId==="chilldrake"&&!e.spareable&&((e.snow??={}).speech=!0),e.enemySpeech=t,e.subPhase="enemy_speech",this.justPressed.clear();return}`,
    'fix snowdrake/chilldrake joke speech registration',
  );

  // 11i. Clear transient minigame/boat/cutscene/overlay/input state on loadFromSave & returnToTitle
  html = replaceOnce(
    html,
    `this.battle=null,this.dialogueQueue=[],this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.navHoldDir=null,this.mode="overworld",this.updateRoomMusic()}retryAfterGameOver()`,
    `this.battle=null,this.cutscene=null,this.storyEncounter=null,this.dialogueQueue=[],this.activeDialogueEventId="",this.wfBoat=null,this.wfSnailRace=null,this.wfUhPrecision=null,this.wfUhCooking=null,this.wfUhTeam=null,this.hlArtCanvas=null,this.hlDateTea=null,this.hlDatePasta=null,this.hlDateMettaton=null,this.fadeDir="none",this.fadeAlpha=0,this.pendingTransition=null,this.surpriseOverlayTimer=0,this.surpriseOverlayKind="none",this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.heldKeys.clear(),this.justPressed.clear(),this.touchHeld.clear(),this.navHoldDir=null,this.mode="overworld",this.updateRoomMusic()}retryAfterGameOver()`,
    'loadFromSave transient state cleanup',
  );
  html = replaceOnce(
    html,
    `this.battle=null,this.cutscene=null,this.dialogueQueue=[],this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.mode="title",w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    `this.battle=null,this.cutscene=null,this.storyEncounter=null,this.dialogueQueue=[],this.activeDialogueEventId="",this.wfBoat=null,this.wfSnailRace=null,this.wfUhPrecision=null,this.wfUhCooking=null,this.wfUhTeam=null,this.hlArtCanvas=null,this.hlDateTea=null,this.hlDatePasta=null,this.hlDateMettaton=null,this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.mode="title",w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    'returnToTitle transient state cleanup',
  );

  // 12. Secret Encounter: "O Gato Preto do Criador" (strictly isolated)
  // 12a. Register black_cat in enemy database br
  html = replaceOnce(
    html,
    `acts:[{id:"check",name:"Checar"},{id:"hug",name:"Abra\\xE7ar Vulkin"},{id:"flirt",name:"Elogiar Dupla"}],fleeable:!0}};`,
    `acts:[{id:"check",name:"Checar"},{id:"hug",name:"Abra\\xE7ar Vulkin"},{id:"flirt",name:"Elogiar Dupla"}],fleeable:!0},...(window.__ST_SECRET_CAT__?{black_cat:window.__ST_SECRET_CAT__.getEnemyDef()}:{})};`,
    'secret cat enemy DB registration',
  );

  // 12b. Sync per-route seen flags on startNewGame & loadFromSave
  html = replaceOnce(
    html,
    `this.flags=Qa(),this.memory.reset(this.activeSlot)`,
    `this.flags=Qa(),window.__ST_SECRET_CAT__&&window.__ST_SECRET_CAT__.syncSeenFlagsToObject(this.flags),this.memory.reset(this.activeSlot)`,
    'secret cat sync flags on startNewGame',
  );
  html = replaceOnce(
    html,
    `this.flags={...Qa(),...e.flags}`,
    `this.flags={...Qa(),...e.flags},window.__ST_SECRET_CAT__&&(window.__ST_SECRET_CAT__.syncFlagsIntoRegistry(this.flags),window.__ST_SECRET_CAT__.syncSeenFlagsToObject(this.flags))`,
    'secret cat sync flags on loadFromSave',
  );

  // 12c. Deterministic 100% activation in eligible encounter rooms when gold > 1000 & unseen on current route
  html = replaceOnce(
    html,
    `!p&&!m&&!h&&!g&&t.encounterPool&&t.encounterPool.length>0&&t.encounterRate&&(this.encounterSteps+=e*60,this.encounterSteps>140&&Math.random()<t.encounterRate)){`,
    `!p&&!m&&!h&&!g&&t.encounterPool&&t.encounterPool.length>0&&t.encounterRate&&(window.__ST_SECRET_CAT__&&window.__ST_SECRET_CAT__.shouldTriggerEncounter(this.stats.gold,this.flags,z(this.flags),t)||(this.encounterSteps+=e*60,this.encounterSteps>140&&Math.random()<t.encounterRate))){if(window.__ST_SECRET_CAT__&&window.__ST_SECRET_CAT__.shouldTriggerEncounter(this.stats.gold,this.flags,z(this.flags),t)){let _cr=z(this.flags);this.encounterSteps=0,window.__ST_SECRET_CAT__.registerEncounterStart(_cr,this.flags);let _sv=Zr();_sv&&eb({..._sv,flags:{..._sv.flags,[window.__ST_SECRET_CAT__.routeFlagKeys[_cr]]:!0}}),this.triggerEncounterWithFlash("black_cat");return}`,
    'secret cat 100% deterministic encounter trigger',
  );

  // 12d. Initialize catState on startBattle("black_cat") (and idempotently persist seen record immediately)
  html = replaceOnce(
    html,
    `e==="moldsmal"&&this.battle&&(this.battle.spareable=!0),e==="froggit"&&this.battle`,
    `e==="black_cat"&&this.battle&&window.__ST_SECRET_CAT__&&(()=>{let _cr=z(this.flags);window.__ST_SECRET_CAT__.registerEncounterStart(_cr,this.flags);let _sv=Zr();_sv&&eb({..._sv,flags:{..._sv.flags,[window.__ST_SECRET_CAT__.routeFlagKeys[_cr]]:!0}});let _cs=window.__ST_SECRET_CAT__.createBattleState(_cr);this.battle.catState=_cs,this.battle.subPhase="enemy_speech",this.battle.enemySpeech=window.__ST_SECRET_CAT__.getInitialSpeech(_cr),this.battle.mood=_cs.mood,this.battle.flavorText="* Uma gata preta comum aparece do nada!",this.battle.spareable=!1,this.battle.bullets=[],this.battle.catPendingActSpeech=null,this.battle.catAfterSpeech="menu"})(),e==="moldsmal"&&this.battle&&(this.battle.spareable=!0),e==="froggit"&&this.battle`,
    'secret cat startBattle init',
  );

  // 12e. Tick catState animations (entrance walk, hearts, purr, Genocide flee sprint) in updateBattle
  html = replaceOnce(
    html,
    `updateBattle(e){let t=this.battle;if(!t)return;let o=br[t.enemyId];`,
    `updateBattle(e){let t=this.battle;if(!t)return;let o=br[t.enemyId];if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){if(window.__ST_SECRET_CAT__.tickState(t.catState,e)==="flee_done"){this.battle=null,this.mode="overworld",this.updateRoomMusic(),this.emitSnapshot();return}if(t.subPhase==="cat_flee")return}`,
    'secret cat updateBattle animation tick & flee completion',
  );

  // 12f. Fight handling: ALWAYS 0 damage; on Genocide triggers exact line "Mano, boa sorte aí." & immediate flee
  html = replaceOnce(
    html,
    `if(t.targetCursor+=t.targetDir*e*1.45,t.targetCursor>1){`,
    `if(t.targetCursor+=t.targetDir*e*1.45,t.targetCursor>1){if(t.enemyId==="black_cat"){t.lastDamage=0,t.hurtTimer=0,t.slashTimer=.45,this.hitSlashSoundTimer=0,w.playAttackSlash(),t.subPhase="fight_anim";return}`,
    'secret cat fight_target overflow guard',
  );
  html = replaceOnce(
    html,
    `else t.enemyId==="mettaton_neo"?d=999999:t.enemyId==="asgore_boss"&&Te(this.flags)==="genocide"?d=t.enemyHp:t.enemyId==="omega_flowey_boss"&&t.omegaHelpUsed>=3?d=Math.max(d,165):t.enemyId==="asriel_boss"&&(d=0);`,
    `else t.enemyId==="black_cat"?d=0:t.enemyId==="mettaton_neo"?d=999999:t.enemyId==="asgore_boss"&&Te(this.flags)==="genocide"?d=t.enemyHp:t.enemyId==="omega_flowey_boss"&&t.omegaHelpUsed>=3?d=Math.max(d,165):t.enemyId==="asriel_boss"&&(d=0);`,
    'secret cat always 0 damage on confirm',
  );
  html = replaceOnce(
    html,
    `else if(t.enemyHp<=0)this.resolveBattleVictory("killed");else if(t.enemyId==="asgore_boss"&&Te(this.flags)==="true_pacifist"`,
    `else if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){let _fo=window.__ST_SECRET_CAT__.handleFightAttempt(t.catState);if(t.mood=_fo.mood,t.lastDamage=0,_fo.triggerGenocideLine){t.enemySpeech=_fo.speech,t.subPhase="enemy_speech",this.justPressed.clear(),this.emitSnapshot();return}t.messageText=_fo.messageText,t.catPendingActSpeech=_fo.speech,t.catAfterSpeech=t.spareable?"menu":"dodge",t.subPhase="message",this.justPressed.clear();return}else if(t.enemyHp<=0)this.resolveBattleVictory("killed");else if(t.enemyId==="asgore_boss"&&Te(this.flags)==="true_pacifist"`,
    'secret cat fight_anim outcome (Genocide exact line + Pacifist dodge)',
  );

  // 12g. ACT handling for black_cat (including repeatable My Lady, Fazer carinho, Oferecer comida, etc.)
  html = replaceOnce(
    html,
    `handleBattleAct(e){let t=this.battle;if(!t)return;t.enemyId==="blue_boss"&&(t.blueDidFightThisTurn=!1);`,
    `handleBattleAct(e){let t=this.battle;if(!t)return;if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){let _ar=window.__ST_SECRET_CAT__.handleAct(t.catState,e);t.messageText=_ar.messageText,t.flavorText=_ar.flavorText,t.mood=_ar.mood,t.catPendingActSpeech=_ar.speech,t.catAfterSpeech=t.catState.route==="genocide"||e==="my_lady"||t.spareable?"menu":"dodge",t.subPhase="message";return}t.enemyId==="blue_boss"&&(t.blueDidFightThisTurn=!1);`,
    'secret cat handleBattleAct delegation',
  );

  // 12h. Message -> speech bubble transition for black_cat ACT/FIGHT lines
  html = replaceOnce(
    html,
    `t.lostSoulPostMsg==="dodge"?(t.lostSoulPostMsg=null,this.startDodgePhase()):this.beginEnemyTurn());break}case"enemy_speech":{`,
    `t.enemyId==="black_cat"&&t.catPendingActSpeech?(t.enemySpeech=t.catPendingActSpeech,t.catPendingActSpeech=null,t.catState&&(t.catState.pendingSpeechQueue=[],t.catState.postSpeechAction=t.catAfterSpeech??"menu"),t.subPhase="enemy_speech",this.justPressed.clear()):t.lostSoulPostMsg==="dodge"?(t.lostSoulPostMsg=null,this.startDodgePhase()):this.beginEnemyTurn());break}case"enemy_speech":{`,
    'secret cat message to speech bubble',
  );

  // 12i. enemy_speech queue drain + Genocide flee start + spare unlock
  html = replaceOnce(
    html,
    `t.enemyId==="blue_boss"&&t.blueSpeechQueue&&t.blueSpeechQueue.length>0?(t.enemySpeech=t.blueSpeechQueue.shift(),this.justPressed.clear()):`,
    `t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__?t.catState.pendingSpeechQueue.length>0?(t.enemySpeech=t.catState.pendingSpeechQueue.shift(),this.justPressed.clear()):t.catState.postSpeechAction==="genocide_flee"?(window.__ST_SECRET_CAT__.startGenocideFlee(t.catState),t.enemySpeech="",t.subPhase="cat_flee",w.playBlueDash(),this.justPressed.clear(),this.emitSnapshot()):t.catState.postSpeechAction==="spare_ready"?(t.spareable=!0,t.mood="tired",t.catState.mood="tired",t.catState.postSpeechAction="menu",t.subPhase="menu",this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,this.emitSnapshot()):t.catState.postSpeechAction==="dodge"?(t.catState.postSpeechAction="menu",this.startDodgePhase()):(t.subPhase="menu",this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,this.emitSnapshot()):t.enemyId==="blue_boss"&&t.blueSpeechQueue&&t.blueSpeechQueue.length>0?(t.enemySpeech=t.blueSpeechQueue.shift(),this.justPressed.clear()):`,
    'secret cat enemy_speech queue & Genocide flee trigger',
  );

  // 12j. MERCY message before round 12 or on Genocide
  html = replaceOnce(
    html,
    `else if(t.spareable)this.battleSparkleTimer=.65,this.resolveBattleVictory("spared");`,
    `else if(t.spareable)this.battleSparkleTimer=.65,this.resolveBattleVictory("spared");else if(t.enemyId==="black_cat"){t.messageText=t.catState?.route==="genocide"?"* A Gata Preta nem pisca. Parece s\\xF3 esperar voc\\xEA apertar LUTAR.":"* A Gata Preta ainda quer terminar os 12 rounds de bagun\\xE7a!",t.catAfterSpeech=t.catState?.route==="genocide"?"menu":"dodge",t.subPhase="message",w.playConfirm()}`,
    'secret cat mercy message guard',
  );

  // 12k. beginEnemyTurn & startDodgePhase (12 cat rounds on Pacifist/Neutral; ZERO dodge rounds on Genocide)
  html = replaceOnce(
    html,
    `beginEnemyTurn(){let e=this.battle;if(!e)return;`,
    `beginEnemyTurn(){let e=this.battle;if(!e)return;if(e.enemyId==="black_cat"&&e.catState){if(e.catState.route==="genocide"||e.spareable){e.subPhase="menu",this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0;return}this.startDodgePhase();return}`,
    'secret cat beginEnemyTurn guard',
  );
  html = replaceOnce(
    html,
    `if(e.enemyId==="blue_boss"){let l=Math.min(za,Math.max(0,e.blueRound))`,
    `if(e.enemyId==="black_cat"&&e.catState&&window.__ST_SECRET_CAT__){if(e.catState.route==="genocide"||e.spareable){e.subPhase="menu",this.justPressed.clear();return}let _ck=window.__ST_SECRET_CAT__.prepareRoundAttack(e.catState,{x:102,y:104,w:116,h:84});e.bullets=_ck.bullets,e.dodgeTimer=_ck.duration,e.flavorText=_ck.flavor,e.mood="attacking",e.greenTurn=!1,e.soulMode="red",e.soulX=160,e.soulY=146,e.subPhase="dodge",e.activeGravityPull=null;return}if(e.enemyId==="blue_boss"){let l=Math.min(za,Math.max(0,e.blueRound))`,
    'secret cat startDodgePhase 12-round wave builder',
  );

  // 12l. Complete round after dodgeTimer <= 0; after round 12 show outro lines -> spare_ready
  html = replaceOnce(
    html,
    `if(t.enemyId==="flowey_tutorial"){this.battle=null,this.mode="dialogue",this.startEventDialogue("flowey_after_tutorial_rescue");return}`,
    `if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){let _cr=window.__ST_SECRET_CAT__.completeRound(t.catState);if(t.bullets=[],t.activeGravityPull=null,t.flavorText=_cr.flavorText,t.mood=t.catState.mood,_cr.battleRoundsComplete){t.enemySpeech=_cr.outroLines[0],t.subPhase="enemy_speech",this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,this.emitSnapshot();break}t.subPhase="menu",this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,this.emitSnapshot();break}if(t.enemyId==="flowey_tutorial"){this.battle=null,this.mode="dialogue",this.startEventDialogue("flowey_after_tutorial_rescue");return}`,
    'secret cat round completion & 12-round outro transition',
  );

  // 12m. Clean victory/spare message for black_cat (0 XP, 0 G)
  html = replaceOnce(
    html,
    `t.messageText=t.enemyId==="toriel_boss"?"* Toriel apaga as chamas e recua lentamente...":`,
    `t.messageText=t.enemyId==="black_cat"?"* A Gata Preta boceja satisfeita, acena com a cauda e some de volta pros bastidores.":t.enemyId==="toriel_boss"?"* Toriel apaga as chamas e recua lentamente...":`,
    'secret cat spare victory message',
  );

  // 12n. Visual hooks for black_cat backdrop, animated sprite, HUD round counter, "0" slash pop, and 13 custom bullet kinds
  html = replaceOnce(
    html,
    `if(window.__ST_BATTLE_FX__){window.__ST_BATTLE_FX__.drawBattleBackdrop(e,t.enemyId,z(this.flags)==="genocide",this.totalTime)}`,
    `if(t.enemyId==="black_cat"&&window.__ST_SECRET_CAT__){window.__ST_SECRET_CAT__.drawBackdrop(e,this.totalTime,z(this.flags)==="genocide",t.catState?.mood==="my_lady"||(t.catState?.heartBurstTimer??0)>0)}else if(window.__ST_BATTLE_FX__){window.__ST_BATTLE_FX__.drawBattleBackdrop(e,t.enemyId,z(this.flags)==="genocide",this.totalTime)}`,
    'secret cat backdrop render hook',
  );
  html = replaceOnce(
    html,
    `else Qe(e,t.enemyId,g,50,this.totalTime,_,t.spareable,b);`,
    `else if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){window.__ST_SECRET_CAT__.drawSprite(e,160,52,this.totalTime,t.catState)}else Qe(e,t.enemyId,g,50,this.totalTime,_,t.spareable,b);`,
    'secret cat sprite render hook',
  );
  html = replaceOnce(
    html,
    `if(t.enemyId==="blue_boss"?(e.fillStyle=t.blueRound>za?"#ffe44d":"#38b6ff",e.font="bold 7px monospace",e.fillText(t.blueRound>za?"EXAUSTO!":\`TURNO: \${t.blueRound}/\${za}\`,228,16)):`,
    `if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__?(e.fillStyle=t.spareable?"#ffe44d":t.catState.route==="genocide"?"#ff8aa0":"#d6baff",e.font="bold 7px monospace",e.fillText(window.__ST_SECRET_CAT__.getHudLabel(t.catState,t.spareable),226,16)):t.enemyId==="blue_boss"?(e.fillStyle=t.blueRound>za?"#ffe44d":"#38b6ff",e.font="bold 7px monospace",e.fillText(t.blueRound>za?"EXAUSTO!":\`TURNO: \${t.blueRound}/\${za}\`,228,16)):`,
    'secret cat HUD round counter',
  );
  html = replaceOnce(
    html,
    `else if(t.subPhase==="fight_anim")x4(e,160,56,t.slashTimer,t.lastDamage,t.enemyId==="blue_boss"&&t.lastDamage===0?"ERROU":void 0);`,
    `else if(t.subPhase==="fight_anim")x4(e,160,56,t.slashTimer,t.lastDamage,t.enemyId==="black_cat"?"0":t.enemyId==="blue_boss"&&t.lastDamage===0?"ERROU":void 0);`,
    'secret cat 0-damage slash display',
  );
  html = replaceOnce(
    html,
    `if(window.__ST_BATTLE_FX__){if(y.age<A){window.__ST_BATTLE_FX__.drawBulletTelegraph(e,y,u,this.totalTime);continue}window.__ST_BATTLE_FX__.drawBullet(e,y,this.totalTime);continue}`,
    `if(t.enemyId==="black_cat"&&window.__ST_SECRET_CAT__){if(y.age<A){window.__ST_BATTLE_FX__&&window.__ST_BATTLE_FX__.drawBulletTelegraph(e,y,u,this.totalTime);continue}window.__ST_SECRET_CAT__.drawBullet(e,y,this.totalTime);continue}if(window.__ST_BATTLE_FX__){if(y.age<A){window.__ST_BATTLE_FX__.drawBulletTelegraph(e,y,u,this.totalTime);continue}window.__ST_BATTLE_FX__.drawBullet(e,y,this.totalTime);continue}`,
    'secret cat custom bullet renderer hook',
  );

  // 13. Creative Expansion: Characters, Humor & Multi-Voice Leitmotif Soundtrack
  // 13a. Repeat-visit character & humor follow-ups (visit 1 ALWAYS plays original V4.2 dialogue untouched)
  html = replaceOnce(
    html,
    `seen_\${e}\`,r=Number(this.flags[n]??0),s=Ki(e,this.flags);this.flags[n]=r+1,`,
    `seen_\${e}\`,r=Number(this.flags[n]??0),s=Ki(e,this.flags);if(!skipActionForward&&typeof window<"u"&&window.__ST_CHARM__){let _cf=window.__ST_CHARM__.getFollowupDialogue(e,z(this.flags));_cf&&(_cf.sting&&_cf.sting!=="none"&&w.playComicSting&&w.playComicSting(_cf.sting),s=_cf.lines)}this.flags[n]=r+1,`,
    'charm repeat-visit character & humor hook',
  );

  // 13b. Reset repeat-visit counters on new game & return to title
  html = replaceOnce(
    html,
    `this.flags=Qa(),window.__ST_SECRET_CAT__&&window.__ST_SECRET_CAT__.syncSeenFlagsToObject(this.flags),this.memory.reset(this.activeSlot)`,
    `this.flags=Qa(),window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),window.__ST_SECRET_CAT__&&window.__ST_SECRET_CAT__.syncSeenFlagsToObject(this.flags),this.memory.reset(this.activeSlot)`,
    'charm resetVisits on startNewGame',
  );
  html = replaceOnce(
    html,
    `this.mode="title",w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    `this.mode="title",window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    'charm resetVisits on returnToTitle',
  );

  // 13c. Map black_cat battle music onto battle layer with custom backstage theme
  html = replaceOnce(
    html,
    `function Nf(a,e){return e||(a==="none"?"ambient":Vi[a]?.layer??"ambient")}`,
    `function Nf(a,e){return e||(a==="none"?"ambient":a==="black_cat"?"battle":Vi[a]?.layer??"ambient")}`,
    'charm black_cat battle music layer',
  );
  html = replaceOnce(
    html,
    `function Ov(a){let{enemyId:e,showKind:t,undying:o,asrielPhase:n}=a;return t?"mettaton_show":e==="toriel_boss"?"toriel_battle":`,
    `function Ov(a){let{enemyId:e,showKind:t,undying:o,asrielPhase:n}=a;return t?"mettaton_show":e==="black_cat"?"black_cat":e==="toriel_boss"?"toriel_battle":`,
    'charm black_cat music track map in Ov()',
  );

  // 13d. Upgrade Lf audio engine: add playComicSting(), skip missing .mp3/.ogg 404 fetches, and use multi-voice soundtrack
  html = replaceOnce(
    html,
    `playConfirm(){this.playTone(760,.05,"square",.045,920)}`,
    `playComicSting(e){if(this.muted||!e||e==="none"||typeof window>"u"||!window.__ST_CHARM__)return;this.ctx&&this.musicMaster&&window.__ST_CHARM__.playComicSting(this.ctx,this.musicMaster,e)}playConfirm(){this.playTone(760,.05,"square",.045,920)}`,
    'charm Lf.playComicSting method',
  );
  html = replaceOnce(
    html,
    `let n=this.getCandidateUrls(e,t?.basePath).filter(r=>!this.missingUrls.has(r));if(n.length>0&&typeof Audio<"u"){this.tryPlayExternalChain(e,n,0,o,t?.fadeMs??380);return}this.startLegacyFallbackSynth(e)}`,
    `if(typeof window<"u"&&window.__ST_CHARM__&&window.__ST_CHARM__.hasTrack(e)){this.startLegacyFallbackSynth(e);return}let n=this.getCandidateUrls(e,t?.basePath).filter(r=>!this.missingUrls.has(r));if(n.length>0&&typeof Audio<"u"){this.tryPlayExternalChain(e,n,0,o,t?.fadeMs??380);return}this.startLegacyFallbackSynth(e)}`,
    'charm route straight to multi-voice synth without 404 audio delays',
  );
  html = replaceOnce(
    html,
    `startLegacyFallbackSynth(e){let t=P8(e);if(t==="none"||this.muted||typeof window>"u"){this.playbackSource="none";return}if(this.playbackSource="fallback_synth",this.stepIndex=0,this.ctx&&this.musicMaster)try{let g=this.ctx.currentTime;this.musicMaster.gain.cancelScheduledValues(g),this.musicMaster.gain.setValueAtTime(Math.max(1e-4,this.musicVolume),g)}catch{}`,
    `startLegacyFallbackSynth(e){let t=P8(e);if(e==="none"||this.muted||typeof window>"u"){this.playbackSource="none";return}if(this.playbackSource="fallback_synth",this.stepIndex=0,this.ctx&&this.musicMaster)try{let g=this.ctx.currentTime;this.musicMaster.gain.cancelScheduledValues(g),this.musicMaster.gain.setValueAtTime(Math.max(1e-4,this.musicVolume),g)}catch{}if(window.__ST_CHARM__&&window.__ST_CHARM__.hasTrack(e)){let _tm=window.__ST_CHARM__.getTrackTempoMs(e),_tick=()=>{if(this.muted)return;this.ctx&&this.musicMaster&&window.__ST_CHARM__.playTrackStep(this.ctx,this.musicMaster,e,this.stepIndex++)};_tick(),this.stepTimer=window.setInterval(_tick,_tm);return}if(t==="none")return;`,
    'charm multi-voice WebAudio leitmotif playback inside startLegacyFallbackSynth',
  );

  // 13e. Audio touches for Secret Black Cat: purr_chime on My Lady ACT & sudden silence on Genocide punchline
  html = replaceOnce(
    html,
    `if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){let _ar=window.__ST_SECRET_CAT__.handleAct(t.catState,e);t.messageText=_ar.messageText,`,
    `if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){let _ar=window.__ST_SECRET_CAT__.handleAct(t.catState,e);e==="my_lady"&&w.playComicSting&&w.playComicSting("purr_chime"),t.messageText=_ar.messageText,`,
    'charm purr_chime sting on My Lady ACT',
  );
  html = replaceOnce(
    html,
    `if(t.mood=_fo.mood,t.lastDamage=0,_fo.triggerGenocideLine){t.enemySpeech=_fo.speech,`,
    `if(t.mood=_fo.mood,t.lastDamage=0,_fo.triggerGenocideLine){w.fadeToSilence&&w.fadeToSilence(160),t.enemySpeech=_fo.speech,`,
    'charm silence on black_cat Genocide punchline',
  );

  // 14. Reimagined Omega Flowey Boss Battle (STRICTLY isolated to enemyId === "omega_flowey_boss")
  // 14a. Add dedicated Omega Flowey audio controller methods on Lf (zero impact on other tracks)
  html = replaceOnce(
    html,
    `playComicSting(e){if(this.muted||!e||e==="none"||typeof window>"u"||!window.__ST_CHARM__)return;this.ctx&&this.musicMaster&&window.__ST_CHARM__.playComicSting(this.ctx,this.musicMaster,e)}`,
    `playOmegaSfx(e){if(this.muted||!e||typeof window>"u"||!window.__ST_OMEGA_FLOWEY__)return;this.ctx&&this.musicMaster&&window.__ST_OMEGA_FLOWEY__.playSfx(this.ctx,this.musicMaster,e)}playOmegaMusic(e,t,o){if(this.stopAllMusicImmediate(),this.currentTrack=e,this.activeLayer="boss",e==="none"||this.muted||typeof window>"u"||!window.__ST_OMEGA_FLOWEY__){this.playbackSource="none";return}this.playbackSource="fallback_synth",this.stepIndex=0;if(this.ctx&&this.musicMaster)try{let g=this.ctx.currentTime;this.musicMaster.gain.cancelScheduledValues(g),this.musicMaster.gain.setValueAtTime(Math.max(1e-4,this.musicVolume),g)}catch{}let _tm=window.__ST_OMEGA_FLOWEY__.getTempoMs(e,o?o():0),_tick=()=>{if(this.muted)return;this.ctx&&this.musicMaster&&window.__ST_OMEGA_FLOWEY__.playMusicStep(this.ctx,this.musicMaster,e,this.stepIndex++,t?t():null,o?o():0)};_tick(),this.stepTimer=window.setInterval(_tick,_tm)}playComicSting(e){if(this.muted||!e||e==="none"||typeof window>"u"||!window.__ST_CHARM__)return;this.ctx&&this.musicMaster&&window.__ST_CHARM__.playComicSting(this.ctx,this.musicMaster,e)}`,
    'omega flowey dedicated audio engine methods on Lf',
  );

  // 14b. Initialize isolated omegaState on startBattle("omega_flowey_boss")
  html = replaceOnce(
    html,
    `e==="black_cat"&&this.battle&&window.__ST_SECRET_CAT__`,
    `e==="omega_flowey_boss"&&this.battle&&window.__ST_OMEGA_FLOWEY__&&(()=>{let _max=(Number.isFinite(this.stats.maxHp)&&this.stats.maxHp>0)?this.stats.maxHp:40;this.stats.maxHp=_max;if(!Number.isFinite(this.stats.hp)||this.stats.hp<=0){this.stats.hp=_max}else if(this.stats.hp>_max){this.stats.hp=_max}this.justPressed&&this.justPressed.clear&&this.justPressed.clear();this.heldKeys&&this.heldKeys.clear&&this.heldKeys.clear();let _os=window.__ST_OMEGA_FLOWEY__.createState();this.battle.omegaState=_os,this.battle.omegaMusicMode="",this.battle.omegaSnapTimer=0,this.battle.enemyHp=_os.hp,this.battle.enemyMaxHp=_os.maxHp,this.battle.flavorText=_os.flavorText})(),e==="black_cat"&&this.battle&&window.__ST_SECRET_CAT__`,
    'omega flowey startBattle state init',
  );

  // 14c. Skip legacy music override while Omega Flowey's 3-movement soundtrack owns audio
  html = replaceOnce(
    html,
    `if(this.mode==="battle"){w.clearSceneTrack("dialogue"),w.clearSceneTrack("cutscene"),w.clearSceneTrack(`,
    `if(this.mode==="battle"){if(this.battle?.enemyId==="omega_flowey_boss"&&this.battle?.omegaState){this.battle.omegaMusicMode="";return}w.clearSceneTrack("dialogue"),w.clearSceneTrack("cutscene"),w.clearSceneTrack(`,
    'omega flowey isolate music from updateRoomMusic()',
  );

  // 14d. Handle full 60Hz update, input, HP, SFX, music transitions, corrupted death & victory exclusively for Omega Flowey
  html = replaceOnce(
    html,
    `if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){if(window.__ST_SECRET_CAT__.tickState(t.catState,e)==="flee_done"){`,
    `if(t.enemyId==="omega_flowey_boss"&&t.omegaState&&window.__ST_OMEGA_FLOWEY__){let _os=t.omegaState,_ax=this.getMoveAxis(),_res=window.__ST_OMEGA_FLOWEY__.tick(_os,e,{axisX:_ax.x,axisY:_ax.y,confirmPressed:this.consumePress("confirm"),confirmHeld:this.isHeld("confirm"),cancelPressed:this.consumePress("cancel"),leftPressed:this.consumePress("left"),rightPressed:this.consumePress("right"),upPressed:this.consumePress("up"),downPressed:this.consumePress("down"),hp:this.stats.hp,maxHp:this.stats.maxHp});if(t.enemyHp=_os.hp,t.enemyMaxHp=_os.maxHp,t.omegaHelpUsed=_os.soulsFreed.length,_res.hpDelta!==0&&(this.stats.hp=Math.max(0,Math.min(this.stats.maxHp,this.stats.hp+_res.hpDelta))),_res.sfx&&_res.sfx.length)for(let _sf of _res.sfx)w.playOmegaSfx&&w.playOmegaSfx(_sf);if(_res.musicMode!==t.omegaMusicMode&&(t.omegaMusicMode=_res.musicMode,w.playOmegaMusic&&w.playOmegaMusic(_res.musicMode,()=>_os.activeSoul,()=>_os.soulsFreed.length)),_res.died){w.playOmegaMusic&&w.playOmegaMusic("none"),this.omegaHijack=window.__ST_OMEGA_FLOWEY__.triggerCorruptedGameOver(),w.playOmegaSfx&&w.playOmegaSfx("fake_crash"),w.playOmegaSfx&&w.playOmegaSfx("laugh"),this.heldKeys.clear(),this.justPressed.clear(),this.touchHeld.clear(),this.navHoldDir=null,this.battle=null,this.mode="omega_hijack",this.emitSnapshot();return}if(_res.victory){w.playOmegaMusic&&w.playOmegaMusic("none"),window.__ST_OMEGA_FLOWEY__.clearHijackState(),this.omegaHijack=null,this.resolveBattleVictory("spared");let _w=t.onWinAction;this.heldKeys.clear(),this.justPressed.clear(),this.touchHeld.clear(),this.navHoldDir=null,this.navHoldTimer=0,this.battle=null,this.mode="overworld",this.updateRoomMusic();if(_w==="omega_flowey_complete"||t.enemyId==="omega_flowey_boss"){this.flags.omegaFloweyDefeated=!0,this.rooms=M(this.flags),this.startEventDialogue("post_omega_flowey_choice")}this.emitSnapshot();return}t.omegaSnapTimer=(t.omegaSnapTimer??0)+e,t.omegaSnapTimer>=.18&&(t.omegaSnapTimer=0,this.emitSnapshot());return}if(t.enemyId==="black_cat"&&t.catState&&window.__ST_SECRET_CAT__){if(window.__ST_SECRET_CAT__.tickState(t.catState,e)==="flee_done"){`,
    'omega flowey isolated updateBattle state machine hook with corrupted Game Over & clean clear',
  );

  // 14e. Full custom canvas render for Omega Flowey (biomech CRT horror + 6 soul arenas + Finale)
  html = replaceOnce(
    html,
    `try{let n=br[t.enemyId],r=t.spareable||t.torielSpareCount>=7;`,
    `try{if(t.enemyId==="omega_flowey_boss"&&t.omegaState&&window.__ST_OMEGA_FLOWEY__){window.__ST_OMEGA_FLOWEY__.render(e,t.omegaState,this.stats.hp,this.stats.maxHp,this.totalTime);return}let n=br[t.enemyId],r=t.spareable||t.torielSpareCount>=7;`,
    'omega flowey isolated renderBattle canvas hook',
  );

  // 14f. Mouse/touch click support directly on Omega Flowey's hijack screens, live floating buttons & final blow
  html = replaceOnce(
    html,
    `onCanvasTap(e,t){if(w.unlock(),`,
    `onCanvasTap(e,t){w.unlock();if(this.mode==="omega_hijack"&&this.omegaHijack){let _h=this.omegaHijack;if(_h.phase==="flowey_world_menu"){if(t>=144&&t<=180&&e>=60&&e<=156){_h.menuChoice=0,this.justPressed.add("confirm");return}if(t>=144&&t<=180&&e>=180&&e<=276){_h.menuChoice=1,this.justPressed.add("confirm");return}}this.justPressed.add("confirm");return}if(`,
    'omega flowey hijack canvas tap handler',
  );
  html = replaceOnce(
    html,
    `if(this.mode==="battle"&&this.battle){let o=this.battle,n=br[o.enemyId];`,
    `if(this.mode==="battle"&&this.battle){let o=this.battle,n=br[o.enemyId];if(o.enemyId==="omega_flowey_boss"&&o.omegaState){let _os=o.omegaState;if((_os.phase==="nightmare_dodge"||_os.phase==="finale_dodge")&&_os.liveButtons){for(let _lb of _os.liveButtons){if(e>=_lb.x-6&&e<=_lb.x+_lb.w+6&&t>=_lb.y-6&&t<=_lb.y+_lb.h+6){this.justPressed.add("confirm");return}}return}if(_os.phase==="menu"){if(t>=146&&t<=182&&e>=46&&e<=152){_os.menuIndex=0,this.justPressed.add("confirm");return}if(t>=146&&t<=182&&e>=168&&e<=274){_os.menuIndex=1,this.justPressed.add("confirm");return}}else if(_os.phase==="fight_timing"||_os.phase==="final_blow_menu"||_os.phase==="intro"||_os.phase==="fake_gameover"||_os.phase==="soul_break"){this.justPressed.add("confirm");return}return}`,
    'omega flowey in-canvas click/touch support for live floating buttons',
  );

  // 14g. Hijack trigger when story starts Omega Flowey (Stage 1: abrupt simulated close -> persistent trap)
  html = replaceOnce(
    html,
    `case"start_omega_flowey_battle":this.startBattle("omega_flowey_boss","omega_flowey_complete");break;`,
    `case"start_omega_flowey_battle":if(window.__ST_OMEGA_FLOWEY__){this.omegaHijack=window.__ST_OMEGA_FLOWEY__.beginHijack(),w.playOmegaMusic&&w.playOmegaMusic("none"),w.playOmegaSfx&&w.playOmegaSfx("fake_crash"),this.battle=null,this.dialogueQueue=[],this.mode="omega_hijack",this.emitSnapshot()}else this.startBattle("omega_flowey_boss","omega_flowey_complete");break;`,
    'omega flowey hijack trigger on start_omega_flowey_battle',
  );

  // 14h. Boot recovery on attachCanvas (page open, refresh, reopen returns straight to monologue after death!)
  html = replaceOnce(
    html,
    `attachCanvas(e){this.canvas=e,this.ctx=e.getContext("2d"),this.ctx&&(this.ctx.imageSmoothingEnabled=!1),this.startLoop(),this.emitSnapshot()}`,
    `attachCanvas(e){this.canvas=e,this.ctx=e.getContext("2d"),this.ctx&&(this.ctx.imageSmoothingEnabled=!1),window.__ST_OMEGA_FLOWEY__&&window.__ST_OMEGA_FLOWEY__.hasActiveHijack()&&(this.omegaHijack=window.__ST_OMEGA_FLOWEY__.resumeHijackOnBoot(),this.battle=null,this.mode="omega_hijack",w.playOmegaMusic&&w.playOmegaMusic("none")),this.startLoop(),this.emitSnapshot()}`,
    'omega flowey persistent hijack boot recovery in attachCanvas',
  );

  // 14i. Escape lock: refuse returning to normal title or loading previous save while hijack is active!
  html = replaceOnce(
    html,
    `this.pendingEncounterEnemy=null,this.mode="title",window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    `this.pendingEncounterEnemy=null;if(window.__ST_OMEGA_FLOWEY__&&window.__ST_OMEGA_FLOWEY__.hasActiveHijack()){this.omegaHijack=window.__ST_OMEGA_FLOWEY__.resumeHijackOnBoot(),this.battle=null,this.mode="omega_hijack",w.playOmegaMusic&&w.playOmegaMusic("none"),this.emitSnapshot();return}this.mode="title",window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    'omega flowey escape prevention on returnToTitle',
  );

  html = replaceOnce(
    html,
    `loadFromSave(e){this.inventory=_f([...e.inventory]).inventory,`,
    `loadFromSave(e){if(window.__ST_OMEGA_FLOWEY__&&window.__ST_OMEGA_FLOWEY__.hasActiveHijack()){this.omegaHijack=window.__ST_OMEGA_FLOWEY__.resumeHijackOnBoot(),this.battle=null,this.mode="omega_hijack",w.playOmegaMusic&&w.playOmegaMusic("none"),this.emitSnapshot();return}this.inventory=_f([...e.inventory]).inventory,`,
    'omega flowey escape prevention on loadFromSave',
  );

  // 14j. Update loop tick for omega_hijack (transitions straight into continuous battle when monologue ends!)
  html = replaceOnce(
    html,
    `update(e){if(window.__ST_DIRECTOR__&&this.mode!=="title"&&this.mode!=="gameover"&&this.mode!=="chapter_end"&&window.__ST_DIRECTOR__.tick(e),this.totalTime+=e,`,
    `update(e){if(this.mode==="omega_hijack"&&this.omegaHijack&&window.__ST_OMEGA_FLOWEY__){this.totalTime+=e;let _ax=this.getMoveAxis(),_sfx=window.__ST_OMEGA_FLOWEY__.tickHijack(this.omegaHijack,e,{axisX:_ax.x,axisY:_ax.y,confirmPressed:this.consumePress("confirm"),cancelPressed:this.consumePress("cancel"),leftPressed:this.consumePress("left"),rightPressed:this.consumePress("right"),upPressed:this.consumePress("up"),downPressed:this.consumePress("down")});if(_sfx&&_sfx.length)for(let _sf of _sfx)w.playOmegaSfx&&w.playOmegaSfx(_sf);if(this.omegaHijack.startBattleNow){this.omegaHijack=null,this.startBattle("omega_flowey_boss","omega_flowey_complete")}return}if(window.__ST_DIRECTOR__&&this.mode!=="title"&&this.mode!=="gameover"&&this.mode!=="chapter_end"&&window.__ST_DIRECTOR__.tick(e),this.totalTime+=e,`,
    'omega flowey hijack update tick',
  );

  // 14k. Render hook for omega_hijack (full-screen hijack stages & corrupted Game Over laugh wall)
  html = replaceOnce(
    html,
    `if(e.fillStyle=P.bgVoid,e.fillRect(0,0,H,X),this.mode==="intro")this.renderIntro(e);`,
    `if(e.fillStyle=P.bgVoid,e.fillRect(0,0,H,X),this.mode==="omega_hijack"&&this.omegaHijack&&window.__ST_OMEGA_FLOWEY__)window.__ST_OMEGA_FLOWEY__.renderHijack(e,this.omegaHijack,this.totalTime);else if(this.mode==="intro")this.renderIntro(e);`,
    'omega flowey hijack full-screen render hook',
  );

  // 14l. Keep mobile touch controls (joystick + Z/X/MENU) mounted during omega_hijack (e.g. void_walk "Caminhe até o save")
  html = replaceOnce(
    html,
    `f&&(f.mode==="overworld"||f.mode==="dialogue"||f.mode==="battle"||f.mode==="menu"||f.mode==="intro"||f.mode==="cutscene")&&(0,Xe.jsx)(_b,`,
    `f&&(f.mode==="overworld"||f.mode==="dialogue"||f.mode==="battle"||f.mode==="menu"||f.mode==="intro"||f.mode==="cutscene"||f.mode==="omega_hijack")&&(0,Xe.jsx)(_b,`,
    'omega flowey mobile touch controls visibility in omega_hijack',
  );

  // 15. Dynamic Main Menu, Route-Completion Reset, Timeline Archive & Character Memories
  // 15b. Dynamic 7-layer WebAudio main menu soundtrack controller on Lf
  html = replaceOnce(
    html,
    `playOmegaSfx(e){`,
    `playMenuMusic(){if(this.stopAllMusicImmediate(),this.currentTrack="st_dynamic_menu",this.activeLayer="ambient",this.muted||typeof window>"u"||!window.__ST_TIMELINE__){this.playbackSource="none";return}this.playbackSource="fallback_synth",this.stepIndex=0;if(this.ctx&&this.musicMaster)try{let g=this.ctx.currentTime;this.musicMaster.gain.cancelScheduledValues(g),this.musicMaster.gain.setValueAtTime(Math.max(1e-4,this.musicVolume),g)}catch{}let _mv=window.__ST_TIMELINE__.getMenuViewState(),_tm=window.__ST_TIMELINE__.getMenuTempoMs(_mv.musicStage,_mv.lastCompletedRoute,_mv.unlockCount),_tick=()=>{if(this.muted)return;this.ctx&&this.musicMaster&&window.__ST_TIMELINE__.playMenuMusicStep(this.ctx,this.musicMaster,this.stepIndex++,_mv.musicStage,_mv.lastCompletedRoute,_mv.unlockCount)};_tick(),this.stepTimer=window.setInterval(_tick,_tm)}playOmegaSfx(e){`,
    'timeline dynamic menu music method on Lf',
  );

  // 15c. Start dynamic menu music when resting on title screen (attachCanvas, returnToTitle, toggleMute)
  html = replaceOnce(
    html,
    `this.startLoop(),this.emitSnapshot()}detachCanvas()`,
    `this.mode==="title"&&w.playMenuMusic&&w.playMenuMusic(),this.startLoop(),this.emitSnapshot()}detachCanvas()`,
    'timeline menu music on attachCanvas',
  );
  html = replaceOnce(
    html,
    `this.mode="title",window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    `this.mode="title",window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),w.playMenuMusic?w.playMenuMusic():w.playMusic("none"),this.emitSnapshot()}togglePause()`,
    'timeline menu music on returnToTitle',
  );
  html = replaceOnce(
    html,
    `toggleMute(){w.toggleMute(),this.emitSnapshot()}`,
    `toggleMute(){w.toggleMute(),this.mode==="title"&&w.playMenuMusic&&w.playMenuMusic(),this.emitSnapshot()}`,
    'timeline menu music refresh on toggleMute',
  );

  // 15d. Upgrade hb Main Menu with living pixel-art canvas scene + Undertale-style Continue / Reset / Settings
  html = replaceOnce(
    html,
    `var hb=({snapshot:a,onNewGame:e,onContinue:t,onStartSnowdin:o,onStartWaterfall:n,onStartHotland:r,onStartAct5:s})=>{let{hasSave:d,saveSummary:u}=a,c=u?.unlockedActs??{snowdin:!1,waterfall:!1,hotland:!1,truelab:!1,newhome:!1};return(0,ee.jsxs)("div",{className:"fixed inset-0 z-20 flex flex-col items-center justify-between bg-[#08060c] px-6 py-10 text-stone-100",children:[(0,ee.jsxs)("svg",{"aria-hidden":"true",className:"pointer-events-none absolute inset-0 h-full w-full opacity-25",viewBox:"0 0 800 600",preserveAspectRatio:"xMidYMid slice",children:[(0,ee.jsx)("path",{d:"M120 600 L120 210 Q400 20 680 210 L680 600",fill:"none",stroke:"#48265c",strokeWidth:"6"}),(0,ee.jsx)("path",{d:"M180 600 L180 240 Q400 90 620 240 L620 600",fill:"none",stroke:"#2f173d",strokeWidth:"4"}),(0,ee.jsx)("path",{d:"M520 40 L488 135 L515 190 L470 280",fill:"none",stroke:"#9b4dca",strokeWidth:"2",strokeDasharray:"6 4"})]}),`,
    `var hb=({snapshot:a,onNewGame:e,onContinue:t,onStartSnowdin:o,onStartWaterfall:n,onStartHotland:r,onStartAct5:s,onToggleMute:tm,onMusicVolumeChange:mv,onSfxVolumeChange:sv})=>{let{hasSave:d,saveSummary:u}=a,c=u?.unlockedActs??{snowdin:!1,waterfall:!1,hotland:!1,truelab:!1,newhome:!1},cvRef=ft.useRef(null),[cfgOpen,setCfgOpen]=ft.useState(!1),menuSt=typeof window<"u"&&window.__ST_TIMELINE__?window.__ST_TIMELINE__.getMenuViewState():null;ft.useEffect(()=>{let cv=cvRef.current;if(!cv)return;let cx=cv.getContext("2d");if(!cx)return;cx.imageSmoothingEnabled=!1;let raf=0,t0=performance.now(),draw=now=>{if(window.__ST_TIMELINE__){let _mv=window.__ST_TIMELINE__.getMenuViewState();window.__ST_TIMELINE__.renderDynamicMenuScene(cx,_mv,(now-t0)/1e3)}raf=requestAnimationFrame(draw)};return raf=requestAnimationFrame(draw),()=>cancelAnimationFrame(raf)},[]);return(0,ee.jsxs)("div",{className:"fixed inset-0 z-20 flex flex-col items-center justify-between bg-[#08060c] px-6 py-10 text-stone-100",children:[(0,ee.jsx)("canvas",{ref:cvRef,width:320,height:240,"aria-hidden":"true",className:"pointer-events-none absolute inset-0 h-full w-full object-cover",style:{imageRendering:"pixelated"}}),`,
    'timeline living canvas inside hb main menu',
  );
  html = replaceOnce(
    html,
    `children:d?(0,ee.jsxs)(ee.Fragment,{children:[(0,ee.jsx)("button",{type:"button","data-start":"true",onClick:t,className:"min-w-[168px] cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-5 py-3 font-pixel text-sm text-yellow-300 transition-colors hover:bg-yellow-400/15 focus-visible:outline-2 focus-visible:outline-yellow-300 whitespace-nowrap",children:"Continuar"}),(0,ee.jsx)("button",{type:"button",onClick:e,className:"min-w-[168px] cursor-pointer border-2 border-stone-500 bg-[#120c1a] px-5 py-3 font-pixel text-sm text-stone-200 transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white whitespace-nowrap",children:"Novo Jogo"})]}):(0,ee.jsx)("button",{type:"button","data-start":"true",onClick:e,className:"min-w-[200px] cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-6 py-3.5 font-pixel text-sm text-yellow-300 transition-colors hover:bg-yellow-400/15 focus-visible:outline-2 focus-visible:outline-yellow-300 whitespace-nowrap",children:"Come\\xE7ar Jornada"})}),`,
    `children:d?(0,ee.jsxs)(ee.Fragment,{children:[(0,ee.jsx)("button",{type:"button","data-start":"true",onClick:t,className:"min-w-[144px] cursor-pointer border-2 border-yellow-400 bg-[#170f21]/90 px-4 py-2.5 font-pixel text-sm text-yellow-300 transition-colors hover:bg-yellow-400/15 focus-visible:outline-2 focus-visible:outline-yellow-300 whitespace-nowrap",children:"Continuar"}),(0,ee.jsx)("button",{type:"button",onClick:e,className:"min-w-[132px] cursor-pointer border-2 border-purple-400/80 bg-[#120c1a]/90 px-4 py-2.5 font-pixel text-sm text-purple-100 transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white whitespace-nowrap",children:"Reset"}),(0,ee.jsx)("button",{type:"button",onClick:()=>setCfgOpen(v=>!v),className:"min-w-[152px] cursor-pointer border-2 border-stone-500 bg-[#120c1a]/90 px-4 py-2.5 font-pixel text-xs text-stone-200 transition-colors hover:border-cyan-300 hover:text-cyan-200 whitespace-nowrap",children:"Configura\\xE7\\xF5es"})]}):(0,ee.jsxs)(ee.Fragment,{children:[(0,ee.jsx)("button",{type:"button","data-start":"true",onClick:e,className:"min-w-[180px] cursor-pointer border-2 border-yellow-400 bg-[#170f21]/90 px-5 py-3 font-pixel text-sm text-yellow-300 transition-colors hover:bg-yellow-400/15 focus-visible:outline-2 focus-visible:outline-yellow-300 whitespace-nowrap",children:"Novo Jogo"}),(0,ee.jsx)("button",{type:"button",onClick:()=>setCfgOpen(v=>!v),className:"min-w-[152px] cursor-pointer border-2 border-stone-500 bg-[#120c1a]/90 px-4 py-3 font-pixel text-xs text-stone-200 transition-colors hover:border-cyan-300 hover:text-cyan-200 whitespace-nowrap",children:"Configura\\xE7\\xF5es"})]})}),menuSt&&(menuSt.unlockCount>0||menuSt.resetCount>0)&&(0,ee.jsxs)("div",{className:"mt-3 text-[11px] tracking-wider text-purple-200/85",children:[menuSt.unlockCount,"/12 no cen\\xE1rio",menuSt.resetCount>0?\` \\xB7 \${menuSt.resetCount} \${menuSt.resetCount===1?"reset":"resets"}\`:""]}),cfgOpen&&(0,ee.jsxs)("div",{className:"mt-4 w-full max-w-xs space-y-2 border border-cyan-400/50 bg-[#0e0a16]/95 p-3.5 text-left text-xs text-stone-200",children:[(0,ee.jsxs)("div",{className:"flex items-center justify-between",children:[(0,ee.jsx)("span",{children:"\\xC1udio"}),tm&&(0,ee.jsx)("button",{type:"button",onClick:tm,className:"cursor-pointer border border-stone-500 px-2.5 py-1 text-[11px] hover:border-yellow-300",children:a.muted?"Silenciado":"Ligado"})]}),(0,ee.jsxs)("label",{className:"block",children:[\`M\\xFAsica (\${Math.round((a.musicVolume??.8)*100)}%)\`,(0,ee.jsx)("input",{type:"range",min:0,max:1,step:.05,value:a.musicVolume??.8,onChange:ev=>mv&&mv(parseFloat(ev.target.value)),className:"mt-1 w-full accent-yellow-400"})]}),(0,ee.jsxs)("label",{className:"block",children:[\`Efeitos (\${Math.round((a.sfxVolume??.8)*100)}%)\`,(0,ee.jsx)("input",{type:"range",min:0,max:1,step:.05,value:a.sfxVolume??.8,onChange:ev=>sv&&sv(parseFloat(ev.target.value)),className:"mt-1 w-full accent-cyan-400"})]})]}),`,
    'timeline Undertale-style Continue / Reset / Settings UI inside hb',
  );
  html = replaceOnce(
    html,
    `onStartAct5:h=>{e.current?.startAct5Chapter(h),a.current?.focus()}}),`,
    `onStartAct5:h=>{e.current?.startAct5Chapter(h),a.current?.focus()},onToggleMute:()=>e.current?.toggleMute(),onMusicVolumeChange:h=>e.current?.setMusicVolume(h),onSfxVolumeChange:h=>e.current?.setSfxVolume(h)}),`,
    'timeline pass audio settings callbacks to hb',
  );

  // 15e. Sync menu unlocks & genocide signal (NEVER triggers Reset!)
  html = replaceOnce(
    html,
    `this.flags.lastEnemyOutcome=e,`,
    `this.flags.lastEnemyOutcome=e,window.__ST_TIMELINE__&&window.__ST_TIMELINE__.syncProgressToMenuUnlocks(this.flags),`,
    'timeline sync unlocks on resolveBattleVictory start',
  );
  html = replaceOnce(
    html,
    `t.subPhase="end_wait",this.emitSnapshot()}`,
    `window.__ST_TIMELINE__&&window.__ST_TIMELINE__.syncProgressToMenuUnlocks(this.flags),t.subPhase="end_wait",this.emitSnapshot()}`,
    'timeline sync unlocks on resolveBattleVictory end',
  );
  html = replaceOnce(
    html,
    `this.flags={...Qa(),...e.flags},window.__ST_SECRET_CAT__`,
    `this.flags={...Qa(),...e.flags},window.__ST_TIMELINE__&&window.__ST_TIMELINE__.syncProgressToMenuUnlocks(this.flags),window.__ST_SECRET_CAT__`,
    'timeline sync unlocks only (NOT reset!) on loadFromSave',
  );

  // 15f. Record player battle deaths per encounter inside timeline store
  html = replaceExactCount(
    html,
    `this.storyEncounter=null,this.battle=null,this.mode="gameover"`,
    `this.storyEncounter=null,window.__ST_TIMELINE__&&this.battle?.enemyId&&window.__ST_TIMELINE__.recordBattleDeath(this.battle.enemyId),this.battle=null,this.mode="gameover"`,
    3,
    'timeline recordBattleDeath on normal battle gameover',
  );
  html = replaceOnce(
    html,
    `this.omegaHijack=window.__ST_OMEGA_FLOWEY__.triggerCorruptedGameOver(),`,
    `window.__ST_TIMELINE__&&window.__ST_TIMELINE__.recordBattleDeath("omega_flowey_boss"),this.omegaHijack=window.__ST_OMEGA_FLOWEY__.triggerCorruptedGameOver(),`,
    'timeline recordBattleDeath on Omega Flowey corrupted Game Over',
  );

  // 15g. Route-completion & manual Reset (preserves timeline archive + menu unlocks + Chara; wipes Blue/Flowey/Gaster conscious memories!)
  html = replaceOnce(
    html,
    `startNewGame(e=!1){w.unlock(),this.stats=Xr(),`,
    `startNewGame(e=!1){w.unlock(),!e&&window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.backupBeforeReset(this.activeSlot),!e&&window.__ST_TIMELINE__&&(()=>{let _f=this.flags||{},_st=this.stats||{},_pt=this.playTimeSeconds||0,_inMem=this.mode==="chapter_end"||_f.floweyMet||(_f.killsCount??0)>0||(_f.sparesCount??0)>0||_pt>15;if(!_inMem){let _sv=Ri(this.activeSlot)||Zr();if(_sv&&_sv.flags){_f={...Qa(),..._sv.flags},_st=_sv.stats||_st,_pt=_sv.playTimeSeconds||_pt}}if((this.mode==="chapter_end"||_f.act5Completed)&&(_f.act5Completed||_f.genocideCompleted||_f.barrierBroken||_f.omegaFloweyDefeated)){let _r=_f.genocideCompleted?"genocide":_f.barrierBroken||_f.act5Route==="true_pacifist"?"true_pacifist":"neutral";window.__ST_TIMELINE__.performRouteCompletionReset(_f,_st,_pt,_r)}else if(_f.floweyMet||(_f.killsCount??0)>0||(_f.sparesCount??0)>0||_pt>15){window.__ST_TIMELINE__.performManualReset(_f,_st,_pt)}})(),window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll(),window.__ST_V56__&&window.__ST_V56__.reset(),window.__ST_V55__&&window.__ST_V55__.reset(),window.__ST_DEATH__&&window.__ST_DEATH__.clear(),window.__ST_PUZZLES__&&window.__ST_PUZZLES__.stopChase(),this.cutscene=null,this.storyEncounter=null,this.wfBoat=null,this.wfSnailRace=null,this.wfUhPrecision=null,this.wfUhCooking=null,this.wfUhTeam=null,this.hlArtCanvas=null,this.hlDateTea=null,this.hlDatePasta=null,this.hlDateMettaton=null,this.fadeDir="none",this.fadeAlpha=0,this.pendingTransition=null,this.surpriseOverlayTimer=0,this.surpriseOverlayKind="none",this.touchHeld&&this.touchHeld.clear(),this._charaPendingRoomCheck=!1,this._lastCharaFx="none",this.stats=Xr(),`,
    'timeline route-completion & manual reset hook in startNewGame',
  );

  // 15h. Sync unlocks & prepend contextual timeline dialogue overlay for Blue, Flowey, Chara & W.D. Gaster
  html = replaceOnce(
    html,
    `if(!skipActionForward&&typeof window<"u"&&window.__ST_CHARM__){let _cf=window.__ST_CHARM__.getFollowupDialogue(e,z(this.flags));_cf&&(_cf.sting&&_cf.sting!=="none"&&w.playComicSting&&w.playComicSting(_cf.sting),s=_cf.lines)}this.flags[n]=r+1,`,
    `if(!skipActionForward&&typeof window<"u"&&window.__ST_CHARM__){let _cf=window.__ST_CHARM__.getFollowupDialogue(e,z(this.flags));_cf&&(_cf.sting&&_cf.sting!=="none"&&w.playComicSting&&w.playComicSting(_cf.sting),s=_cf.lines)}if(!skipActionForward&&typeof window<"u"&&window.__ST_TIMELINE__){window.__ST_TIMELINE__.syncProgressToMenuUnlocks(this.flags);let _tl=window.__ST_TIMELINE__.getTimelineDialogueOverlay(e);_tl&&_tl.length>0&&(s=[..._tl,...s])}this.flags[n]=r+1,`,
    'timeline contextual dialogue overlay & unlock sync in startEventDialogue',
  );

  // 16. Expanded Chara Companion System (Undertale Red & Yellow inspired, Shatteredtale-original)
  // Helper snippet inline: normalize CharaDialogueLine[] (mapping choices.responseLines -> choices.reply)
  const charaHydrate = `_cl.map(_l=>({text:_l.text,speaker:_l.speaker,portrait:_l.portrait,voice:_l.voice,glitch:_l.glitch,fx:_l.fx,...(_l.choices?{choices:_l.choices.map(_c=>({label:_c.label,reply:_c.responseLines.map(_r=>({text:_r.text,speaker:_r.speaker,portrait:_r.portrait,voice:_r.voice,fx:_r.fx}))}))}:{})}))`;

  // 16a. Upgrade existing CHARA talk button (`triggerCharaComment()`) while keeping legacy Sb() fallback
  html = replaceOnce(
    html,
    `triggerCharaComment(){if(this.mode!=="overworld")return;let e=z(this.flags),o=this.rooms[this.roomId]?.name??"este lugar",n=Sb(this.roomId,o,e,this.flags,this.stats,this.inventory.length,this.charaCommentCount);this.charaCommentCount+=1,w.playConfirm(),this.startDialogue([{text:n.text,speaker:"Chara",portrait:n.portrait,voice:"chara"}])}`,
    `triggerCharaComment(){if(this.mode!=="overworld")return;let e=z(this.flags),o=this.rooms[this.roomId]?.name??"este lugar",n=Sb(this.roomId,o,e,this.flags,this.stats,this.inventory.length,this.charaCommentCount);this.charaCommentCount+=1;w.playConfirm();if(typeof window<"u"&&window.__ST_CHARA__){let _cl=window.__ST_CHARA__.getTalkDialogue({roomId:this.roomId,roomName:o,route:e,flags:this.flags,stats:this.stats,inventoryCount:this.inventory.length,mode:this.mode},n);if(_cl&&_cl.length){this._lastCharaFx=_cl[_cl.length-1].fx||"fade";this.startDialogue(${charaHydrate});return}}this.startDialogue([{text:n.text,speaker:"Chara",portrait:n.portrait,voice:"chara"}])}`,
    'chara expanded triggerCharaComment handler',
  );

  // 16b. Optional opinionated Chara follow-up right after interacting with objects/signs/mirrors/props
  html = replaceOnce(
    html,
    `if(!skipActionForward&&typeof window<"u"&&window.__ST_TIMELINE__){window.__ST_TIMELINE__.syncProgressToMenuUnlocks(this.flags);let _tl=window.__ST_TIMELINE__.getTimelineDialogueOverlay(e);_tl&&_tl.length>0&&(s=[..._tl,...s])}this.flags[n]=r+1,`,
    `if(!skipActionForward&&typeof window<"u"&&window.__ST_TIMELINE__){window.__ST_TIMELINE__.syncProgressToMenuUnlocks(this.flags);let _tl=window.__ST_TIMELINE__.getTimelineDialogueOverlay(e);_tl&&_tl.length>0&&(s=[..._tl,...s])}if(!skipActionForward&&typeof window<"u"&&window.__ST_CHARA__&&s&&s.length>0){let _last=s[s.length-1];if(!_last.onCompleteAction&&(!_last.choices||_last.choices.length===0)){let _cl=window.__ST_CHARA__.getObjectReaction({roomId:this.roomId,roomName:this.rooms[this.roomId]?.name??"",route:z(this.flags),flags:this.flags,stats:this.stats,inventoryCount:this.inventory.length,mode:this.mode},e);_cl&&_cl.length>0&&(this._lastCharaFx=_cl[_cl.length-1].fx||"fade",s=[...s,...${charaHydrate}])}}this.flags[n]=r+1,`,
    'chara opinionated object follow-up in startEventDialogue',
  );

  // 16c. Subtle end-of-interaction FX when the final line of a Chara dialogue closes
  html = replaceOnce(
    html,
    `this.dialogueIdx++,this.dialogueCharCount=0,this.choiceIdx=0,this.dialogueIdx>=this.dialogueQueue.length&&(this.dialogueQueue=[],this.activeDialogueEventId="",this.mode==="dialogue"&&(w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot()))`,
    `let _prevLine=this.dialogueQueue[this.dialogueIdx];this.dialogueIdx++,this.dialogueCharCount=0,this.choiceIdx=0,this.dialogueIdx>=this.dialogueQueue.length&&(_prevLine&&_prevLine.speaker==="Chara"&&window.__ST_CHARA__&&window.__ST_CHARA__.triggerEndFx(_prevLine.fx||this._lastCharaFx||"fade",.9),this._lastCharaFx="none",this.dialogueQueue=[],this.activeDialogueEventId="",this.mode==="dialogue"&&(w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot()))`,
    'chara end-of-interaction pixel FX on dialogue close',
  );

  // 16d. Restrained proactive room-entry & silent cue check right after room transitions complete
  html = replaceOnce(
    html,
    `let o=this.pendingTransition;this.pendingTransition=null,o(),this.fadeDir="in"}`,
    `let o=this.pendingTransition;this.pendingTransition=null,o(),this.fadeDir="in";this._charaPendingRoomCheck=!0}`,
    'chara mark room check after transition',
  );

  // 16e. Safe overworld idle & room-entry check inside update() (never runs in battle/cutscene/dialogue/chase/hijack!)
  html = replaceOnce(
    html,
    `case"overworld":this.updateOverworld(e);break;`,
    `case"overworld":{this.updateOverworld(e);if(this.mode==="overworld"&&!this.storyEncounter&&!this.cutscene&&!this.battle&&!this.wfBoat&&!this.wfSnailRace&&!this.hlArtCanvas&&this.fadeDir==="none"&&window.__ST_CHARA__){let _cctx={roomId:this.roomId,roomName:this.rooms[this.roomId]?.name??"",route:z(this.flags),flags:this.flags,stats:this.stats,inventoryCount:this.inventory.length,mode:this.mode};if(this._charaPendingRoomCheck){this._charaPendingRoomCheck=!1;let _re=window.__ST_CHARA__.onRoomEnter(_cctx);if(_re){if(_re.silentOnly)window.__ST_CHARA__.triggerEndFx(_re.fx||"silent_dot",1.4);else{let _cl=_re.lines;this._lastCharaFx=_re.fx||"fade",this.startDialogue(${charaHydrate})}}}else{let _ax=this.getMoveAxis(),_mv=Math.abs(_ax.x)>.05||Math.abs(_ax.y)>.05,_id=window.__ST_CHARA__.tickIdle(e,_mv,_cctx);if(_id&&_id.lines&&_id.lines.length){let _cl=_id.lines;this._lastCharaFx=_id.fx||"fade",this.startDialogue(${charaHydrate})}}}break}`,
    'chara safe room-entry, silent-cue, and idle tick in overworld',
  );

  // 16f. Chara talking portrait animation + subtle mood accent overlay in dialogue box
  html = replaceOnce(
    html,
    `d&&t.portrait&&Bo(e,t.portrait,o+10,n+16,this.totalTime,!!t.glitch);let f=t.text.slice(0,Math.floor(this.dialogueCharCount));`,
    `d&&t.portrait&&Bo(e,t.portrait,o+10,n+16,this.totalTime,!!t.glitch||(t.speaker==="Chara"&&this.dialogueCharCount<t.text.length)),t.speaker==="Chara"&&window.__ST_CHARA__&&window.__ST_CHARA__.drawDialogueOverlay(e,t,o,n,r,s,this.totalTime,t.speaker==="Chara"&&this.dialogueCharCount<t.text.length);let f=t.text.slice(0,Math.floor(this.dialogueCharCount));`,
    'chara talking portrait animation and dialogue overlay',
  );

  // 16g. Subtle end-of-interaction pixel particles above player in overworld
  html = replaceOnce(
    html,
    `let f=this.getNearbyInteractTarget(t);f&&np(e,f.x+f.w/2,f.y,this.totalTime)}}`,
    `let f=this.getNearbyInteractTarget(t);f&&np(e,f.x+f.w/2,f.y,this.totalTime)}window.__ST_CHARA__&&window.__ST_CHARA__.drawEndFx(e,this.playerX,this.playerY)}`,
    'chara end-of-interaction FX render in overworld',
  );

  // 17. World Expansion — 7 new handcrafted rooms, bidirectional doors, enriched props, new scenes & Monster Kid bridge animation (ZERO battle changes!)
  // 17a. Augment room builder M(a) with 7 new rooms, bidirectional walkable doors, and enriched props in sparse existing rooms
  html = replaceOnce(
    html,
    `function M(a){return{...w4(a),...eS(a),...S4(a),...T4(a),...A4(a),...C4(a),...R4(a)}}`,
    `function M(a){let _r={...w4(a),...eS(a),...S4(a),...T4(a),...A4(a),...C4(a),...R4(a)};return typeof window<"u"&&window.__ST_WORLD__?window.__ST_WORLD__.augmentRooms(_r,a,z(a)):_r}`,
    'world expansion augmentRooms in M(a)',
  );

  // 17b. Route dialogues for all new rooms/props AND trigger upgraded Monster Kid bridge cinematic phases cleanly
  // MUST run BEFORE the empty-queue early-return so custom we_* events without base Ki() entries always open!
  html = replaceOnce(
    html,
    `if(!s.length){this.dialogueQueue=[],this.activeDialogueEventId="",this.mode==="dialogue"&&(w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot());return}this.startDialogue(s)`,
    `if(typeof window<"u"&&window.__ST_WORLD__){e==="kid_cliff_event"&&window.__ST_WORLD__.kidBridge.startPhase("slip"),e==="kid_cliff_saved_followup"&&window.__ST_WORLD__.kidBridge.startPhase("save_pull"),e==="kid_cliff_ignored_followup"&&window.__ST_WORLD__.kidBridge.startPhase("undyne_lunge");let _wd=window.__ST_WORLD__.getDialogue(e,z(this.flags),this.flags);_wd&&_wd.length>0&&(s=_wd)}if(!s.length){this.dialogueQueue=[],this.activeDialogueEventId="",this.mode==="dialogue"&&(w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot());return}this.startDialogue(s)`,
    'world expansion dialogues and Monster Kid bridge animation phases in startEventDialogue',
  );

  // 17c. Tick Monster Kid bridge animation gently outside battle
  html = replaceOnce(
    html,
    `if(window.__ST_DIRECTOR__&&this.mode!=="title"&&this.mode!=="gameover"&&this.mode!=="chapter_end"&&window.__ST_DIRECTOR__.tick(e),this.totalTime+=e,`,
    `if(window.__ST_DIRECTOR__&&this.mode!=="title"&&this.mode!=="gameover"&&this.mode!=="chapter_end"&&window.__ST_DIRECTOR__.tick(e),window.__ST_WORLD__&&window.__ST_WORLD__.kidBridge.tick(e),this.totalTime+=e,`,
    'world expansion Monster Kid bridge animation tick in update()',
  );

  // 17d. Render bespoke live room ambience & Monster Kid bridge overlay in SCREEN SPACE right after e.restore()
  html = replaceOnce(
    html,
    `if(e.restore(),z(this.flags)==="genocide"`,
    `if(e.restore(),window.__ST_WORLD__&&(window.__ST_WORLD__.renderAmbience(e,this.roomId,r,s,this.totalTime,z(this.flags)==="genocide"),this.roomId==="waterfall_quiet_bridge"&&window.__ST_WORLD__.kidBridge.render(e,this.totalTime,z(this.flags)==="genocide")),z(this.flags)==="genocide"`,
    'world expansion ambient animations & Monster Kid bridge render in screen space after e.restore()',
  );

  // 18. V5.1 — Mandatory Omega Flowey, Full Asgore First Battle, Strict True Lab Gating,
  //     Long Hopeful Neutral-Pacifist Phone Call & Post-Call Flowey Hint (ONLY if spared!)
  // 18a. Route resolver Te(a): require omegaFloweyDefeated + asgoreDefeated + 0 kills/EXP/LV1 + friendships + Mettaton + trueLabCompleted for true_pacifist
  html = replaceOnce(
    html,
    `Lh(a)&&a.trueLabCompleted?"true_pacifist":"neutral"}`,
    `Lh(a)&&a.trueLabCompleted&&(!window.__ST_V51__||window.__ST_V51__.isTruePacifistRoute(a))?"true_pacifist":"neutral"}`,
    'v51 strict true_pacifist condition in Te(a)',
  );

  // 18b. CORE elevator dialogue: Alphys only invites player to True Lab AFTER Omega Flowey & all prerequisites!
  html = replaceOnce(
    html,
    `case"finish_hotland_act4":return Lh(e)&&!e.trueLabCompleted?`,
    `case"finish_hotland_act4":return Lh(e)&&!e.trueLabCompleted&&(!window.__ST_V51__||window.__ST_V51__.canUnlockTrueLab(e))?`,
    'v51 gate Alphys True Lab invitation in finish_hotland_act4',
  );

  // 18c. Hard block enter_true_lab_from_core action unless real requirements are satisfied
  html = replaceOnce(
    html,
    `case"enter_true_lab_from_core":this.flags.hotlandCompleted=!0,this.flags.trueLabUnlocked=!0,this.flags.act5Started=!0,this.rooms=M(this.flags),this.transitionToRoom("true_lab_entry",168,196,"up");break;`,
    `case"enter_true_lab_from_core":if(window.__ST_V51__&&!this.flags._isDevTestShortcut&&!window.__ST_V51__.canEnterTrueLab(this.flags,this.stats)){this.startDialogue([{text:\`* \${window.__ST_V51__.getLockedTrueLabMessage(this.flags,this.stats)}\`,voice:"narrator"}]);break}this.flags.hotlandCompleted=!0,this.flags.trueLabUnlocked=!0,this.flags.act5Started=!0,this.rooms=M(this.flags),this.transitionToRoom("true_lab_entry",168,196,"up");break;`,
    'v51 strict guard on enter_true_lab_from_core',
  );

  // 18d. Hard guard on transitionToRoom for ANY true_lab_* room (no bypass via any door, script, or edge case!)
  html = replaceOnce(
    html,
    `transitionToRoom(e,t,o,n){this.fadeDir="out",`,
    `transitionToRoom(e,t,o,n){if(typeof e=="string"&&e.startsWith("true_lab_")&&window.__ST_V51__&&!this.flags._isDevTestShortcut&&!window.__ST_V51__.canEnterTrueLab(this.flags,this.stats)){this.startDialogue([{text:\`* \${window.__ST_V51__.getLockedTrueLabMessage(this.flags,this.stats)}\`,voice:"narrator"}]);return}this.fadeDir="out",`,
    'v51 hard guard on transitionToRoom for true_lab_*',
  );

  // 18e. Strict guard on restore_true_lab_power & ride_true_lab_to_new_home (requires all 4 keys + entered + omegaFloweyDefeated)
  html = replaceOnce(
    html,
    `case"restore_true_lab_power":this.flags.trueLabPowerRestored=!0,this.flags.trueLabCompleted=!0,w.playSave(),this.rooms=M(this.flags),this.emitSnapshot();break;`,
    `case"restore_true_lab_power":if(window.__ST_V51__&&!this.flags._isDevTestShortcut&&!window.__ST_V51__.canCompleteTrueLab(this.flags,this.stats)){this.startDialogue([{text:"* O gerador ainda n\xE3o responde \u2014 certifique-se de inserir as quatro chaves de seguran\xE7a.",voice:"narrator"}]);break}this.flags.trueLabPowerRestored=!0,this.flags.trueLabCompleted=!0,w.playSave(),this.saveNow(),this.rooms=M(this.flags),this.emitSnapshot();break;`,
    'v51 strict guard on restore_true_lab_power',
  );
  html = replaceOnce(
    html,
    `case"ride_true_lab_to_new_home":this.flags.trueLabCompleted=!0,this.flags.trueLabVinesBlocked=!0,this.flags.act5Started=!0,this.rooms=M(this.flags),this.transitionToRoom("new_home_entry",56,112,"right");break;`,
    `case"ride_true_lab_to_new_home":if(window.__ST_V51__&&!this.flags._isDevTestShortcut&&!window.__ST_V51__.isTruePacifistRoute(this.flags,this.stats)){this.startDialogue([{text:"* O elevador de emerg\xEAncia permanece trancado.",voice:"narrator"}]);break}this.flags.trueLabCompleted=!0,this.flags.trueLabVinesBlocked=!0,this.flags.act5Started=!0,this.rooms=M(this.flags),this.transitionToRoom("new_home_entry",56,112,"right");break;`,
    'v51 strict guard on ride_true_lab_to_new_home',
  );

  // 18f. Guarantee FULL Asgore battle on FIRST confrontation (ZERO turn-14 / 16%-HP early interrupt!)
  html = replaceOnce(
    html,
    `else if(t.enemyId==="asgore_boss"&&Te(this.flags)==="true_pacifist"&&(t.enemyHp<=Math.round(t.enemyMaxHp*.16)||t.turnNumber>=14)){`,
    `else if(t.enemyId==="asgore_boss"&&Te(this.flags)==="true_pacifist"&&(!window.__ST_V51__||window.__ST_V51__.shouldAllowAsgoreTorielInterruptInBattle(this.flags))&&(t.enemyHp<=Math.round(t.enemyMaxHp*.16)||t.turnNumber>=14)){`,
    'v51 disable premature Asgore interrupt #1 (post-attack)',
  );
  html = replaceOnce(
    html,
    `if(t.enemyId==="asgore_boss"&&Te(this.flags)==="true_pacifist"&&(t.turnNumber>=14||t.enemyHp<=Math.round(t.enemyMaxHp*.16))){`,
    `if(t.enemyId==="asgore_boss"&&Te(this.flags)==="true_pacifist"&&(!window.__ST_V51__||window.__ST_V51__.shouldAllowAsgoreTorielInterruptInBattle(this.flags))&&(t.turnNumber>=14||t.enemyHp<=Math.round(t.enemyMaxHp*.16))){`,
    'v51 disable premature Asgore interrupt #2 (turn start)',
  );

  // 18g. Persist omegaFloweyDefeated immediately when entering post_omega_flowey_choice (leaves resolveBattleVictory 400-byte hash 100% intact!)
  html = replaceOnce(
    html,
    `if(typeof window<"u"&&window.__ST_WORLD__){e==="kid_cliff_event"`,
    `if(e==="post_omega_flowey_choice"&&this.flags.omegaFloweyDefeated){this.flags.asgoreDefeated=!0,window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,this.stats),this.saveNow()}if(typeof window<"u"&&window.__ST_WORLD__){e==="kid_cliff_event"`,
    'v51 immediate persistent save on post_omega_flowey_choice',
  );

  // 18h. Returning to Barrier AFTER Omega Flowey + True Lab triggers Toriel's True Pacifist interruption → Asriel finale!
  html = replaceOnce(
    html,
    `case"barrier_asgore_confrontation":return e.asgoreDefeated||e.barrierBroken?[{text:"* O sil\\xEAncio preenche a c\\xE2mara da Barreira.",voice:"narrator"}]:`,
    `case"barrier_asgore_confrontation":return window.__ST_V51__&&window.__ST_V51__.canTriggerTruePacifistFinale(e)?[{text:"* Voc\xEA retorna \xE0 c\xE2mara da Barreira. A energia das seis almas vibra suavemente sob a luz branca...",voice:"narrator"},{text:"* Quando o sil\xEAncio parece absoluto, uma chama acolhedora e firme corta o sal\xE3o diante de voc\xEA!",voice:"narrator"},{text:"* Voc\xEA n\xE3o precisa enfrentar esse fardo sozinha nunca mais, minha crian\xE7a.",speaker:"Toriel",portrait:"toriel_warm",voice:"toriel",onCompleteAction:"true_pacifist_toriel_interrupt"}]:e.asgoreDefeated||e.barrierBroken?[{text:e.omegaFloweyDefeated&&!e.trueLabCompleted?"* O sil\xEAncio preenche a c\xE2mara da Barreira. Uma sensa\xE7\xE3o estranha diz que ainda existem caminhos e pessoas esperando por voc\xEA de volta no Subterr\xE2neo.":"* O sil\\xEAncio preenche a c\\xE2mara da Barreira.",voice:"narrator"}]:`,
    'v51 barrier_asgore_confrontation True Pacifist finale trigger on return after True Lab',
  );
  html = replaceOnce(
    html,
    `triggers:[{id:"barrier_asgore_trigger",x:108,y:140,w:168,h:44,onceFlag:"asgoreBossTriggered",eventId:"barrier_asgore_confrontation"}]}`,
    `triggers:[{id:"barrier_asgore_trigger",x:108,y:140,w:168,h:44,onceFlag:"asgoreBossTriggered",eventId:"barrier_asgore_confrontation"},...(window.__ST_V51__&&window.__ST_V51__.canTriggerTruePacifistFinale(a)?[{id:"barrier_tp_finale_trigger",x:108,y:140,w:168,h:44,onceFlag:"tpBarrierTriggered",eventId:"barrier_asgore_confrontation"}]:[])]}`,
    'v51 barrier_room return trigger for True Pacifist finale',
  );

  // 18i. Special long hopeful Neutral-Pacifist collective phone call + Flowey post-call hint (ONLY if spared!)
  html = replaceOnce(
    html,
    `n=o?Fh(o,this.flags,{blueTorielMetInTimeline:!!(this.flags.blueTorielMet||this.memory.data.relationships.blue_toriel?.met===!0),blueUndyneDatedInTimeline:!!(this.flags.blueUndyneDateDone||this.memory.data.relationships.blue_undyne?.romanceActive)}):[],r=Math.max(4,n.length);(this.consumePress("confirm")||this.consumePress("cancel"))&&(w.playConfirm(),t.step+=1,t.timer=0,t.step>=r&&(this.cutscene=null,this.flags.act5Completed=!0,this.mode="chapter_end",this.saveNow(),this.emitSnapshot()));return}`,
    `n=o?Fh(o,this.flags,{blueTorielMetInTimeline:!!(this.flags.blueTorielMet||this.memory.data.relationships.blue_toriel?.met===!0),blueUndyneDatedInTimeline:!!(this.flags.blueUndyneDateDone||this.memory.data.relationships.blue_undyne?.romanceActive)}):[];window.__ST_V51__&&(n=window.__ST_V51__.getEpilogueLines(this.flags,this.stats,n,Ut())??n);let r=Math.max(4,n.length);(this.consumePress("confirm")||this.consumePress("cancel"))&&(w.playConfirm(),t.step+=1,t.timer=0,t.step>=r&&(this.cutscene=null,this.flags.act5Completed=!0,window.__ST_V51__&&(window.__ST_V51__.shouldTriggerSpecialPhoneCall(this.flags,this.stats)&&(this.flags.specialPhoneCallDone=!0),window.__ST_V51__.shouldShowFloweyAfterCall(this.flags)&&(this.flags.floweyAfterCallDone=!0),window.__ST_V51__.sanitizeSaveFlags(this.flags,this.stats)),this.rooms=M(this.flags),this.mode="chapter_end",this.saveNow(),this.emitSnapshot()));return}`,
    'v51 special phone call & persistence flags in neutral_epilogue update',
  );
  html = replaceOnce(
    html,
    `blueUndyneDatedInTimeline:!!(this.flags.blueUndyneDateDone||this.memory.data.relationships.blue_undyne?.romanceActive)}):[{speaker:"Blue",portrait:"blue_serious",text:\`* "Voc\\xEA \${this.flags.floweyEndChoice==="killed"?"acabou com Flowey":"poupou aquela flor maluca"}. \${Cf(this.flags,"neutral")}"\`,accent:"#38b6ff",isFloweyAfterCall:!1}],r=Math.min(t.step,n.length-1),`,
    `blueUndyneDatedInTimeline:!!(this.flags.blueUndyneDateDone||this.memory.data.relationships.blue_undyne?.romanceActive)}):[{speaker:"Blue",portrait:"blue_serious",text:\`* "Voc\\xEA \${this.flags.floweyEndChoice==="killed"?"acabou com Flowey":"poupou aquela flor maluca"}. \${Cf(this.flags,"neutral")}"\`,accent:"#38b6ff",isFloweyAfterCall:!1}];window.__ST_V51__&&(n=window.__ST_V51__.getEpilogueLines(this.flags,this.stats,n,Ut())??n);let r=Math.min(t.step,n.length-1),`,
    'v51 special phone call lines in neutral_epilogue render',
  );

  // 18j. Save sanitization & migration (preserves omegaFloweyDefeated, kills, EXP, LV, floweyEndChoice, specialPhoneCallDone!)
  html = replaceOnce(
    html,
    `this.flags={...Qa(),...e.flags},window.__ST_TIMELINE__`,
    `this.flags={...Qa(),...e.flags},window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,e.stats??this.stats),window.__ST_TIMELINE__`,
    'v51 sanitizeSaveFlags on loadFromSave',
  );
  html = replaceOnce(
    html,
    `saveNow(){this.flags.asrielLostSoulActsJson=`,
    `saveNow(){window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,this.stats),this.flags.asrielLostSoulActsJson=`,
    'v51 sanitizeSaveFlags on saveNow',
  );

  // 18k. Isolate explicit dev test chapter shortcuts from normal save progression
  html = replaceOnce(
    html,
    `this.flags.act5Started=!0,e==="genocide"?`,
    `this.flags.act5Started=!0,this.flags._isDevTestShortcut=!0,e==="genocide"?`,
    'v51 isolate startAct5Chapter dev shortcut flag',
  );

  // 18l. Ensure V5.1 title reflects version cleanly in standalone HTML
  html = replaceOnce(
    html,
    '<title>Shatteredtale V4.2 — Edição Visual Refinada</title>',
    '<title>Shatteredtale V5.1 — Edição Refinada</title>',
    'v51 standalone HTML title',
  );

  // 19. V5.2 — Complete Neutral-Route Asgore Rounds Remake (10 original multi-stage rounds,
  //     royal ember ambience & millisecond-accurate trident/lancet telegraphs).
  //     EXCLUSIVELY affects `asgore_boss` in Neutral routes (zero changes to any other boss or route!).
  // 19a. Override bullets, duration, flavor, pose & round counter in startDodgePhase()
  html = replaceOnce(
    html,
    `if(e.bullets=op(e.enemyId,{x:102,y:104,w:116,h:84},s,this.stats.hp,e.torielSpareCount,t),e.enemyId==="toriel_boss"&&z(this.flags)==="genocide"){`,
    `if(e.bullets=op(e.enemyId,{x:102,y:104,w:116,h:84},s,this.stats.hp,e.torielSpareCount,t),e.enemyId==="asgore_boss"&&Te(this.flags)!=="genocide"&&Te(this.flags)!=="true_pacifist"&&window.__ST_ASGORE__){let _ar=e.asgoreRoundIdx??0,_ag=window.__ST_ASGORE__.prepareRound({roundIdx:_ar,turnNumber:e.turnNumber,enemyHp:e.enemyHp,enemyMaxHp:e.enemyMaxHp,asgoreTalkCount:e.asgoreTalkCount??0,box:{x:102,y:104,w:116,h:84},soulX:e.soulX,soulY:e.soulY});e.asgoreRoundIdx=_ar+1,e.asgorePhase=_ag.phase,e.asgoreRoundTitle=_ag.title,e.asgorePose=_ag.pose,e.bullets=_ag.bullets,e.dodgeTimer=_ag.duration,e.flavorText=_ag.phaseBanner?\`* \${_ag.phaseBanner}! \${_ag.flavor.slice(2)}\`:_ag.flavor,e.greenTurn=!1,e.soulMode="red"}else if(e.enemyId==="toriel_boss"&&z(this.flags)==="genocide"){`,
    'v52 Neutral Asgore multi-stage round override in startDodgePhase()',
  );

  // 19b. Render royal ember/petal backdrop glow & phase aura behind Asgore
  html = replaceOnce(
    html,
    `if(t.enemyId==="asgore_boss"&&Sa(this.flags)){`,
    `t.enemyId==="asgore_boss"&&Te(this.flags)!=="genocide"&&Te(this.flags)!=="true_pacifist"&&window.__ST_ASGORE__&&window.__ST_ASGORE__.renderBackdrop(e,t.asgorePhase??1,this.totalTime,t.subPhase==="dodge");if(t.enemyId==="asgore_boss"&&Sa(this.flags)){`,
    'v52 Neutral Asgore royal backdrop ambience in renderBattle()',
  );

  // 19c. Render crisp trident/lancet telegraph rails & round title banner inside battle box
  html = replaceOnce(
    html,
    `for(let y of t.bullets){let k=y.color??"#ffffff",A=y.delay??0;`,
    `t.enemyId==="asgore_boss"&&Te(this.flags)!=="genocide"&&Te(this.flags)!=="true_pacifist"&&window.__ST_ASGORE__&&window.__ST_ASGORE__.renderTelegraphs(e,t.bullets,u,this.totalTime,t.asgoreRoundTitle,t.asgorePhase??1);for(let y of t.bullets){let k=y.color??"#ffffff",A=y.delay??0;`,
    'v52 Neutral Asgore trident/lancet telegraphs & round banner in renderBattle()',
  );

  // 19d. Update standalone HTML title to V5.2
  html = replaceOnce(
    html,
    '<title>Shatteredtale V5.1 — Edição Refinada</title>',
    '<title>Shatteredtale V5.2 — Edição Refinada</title>',
    'v52 standalone HTML title',
  );

  // 20. V5.3 — True Pacifist Expansion (7 mandatory character events covering Blue, Zack,
  //     My Lady & A Gata Preta in Snowdin, Undyne, Monster Kid, Mettaton, Alphys),
  //     Organic Mini-Hints, Secret Lab Passage & 14-Room Interconnected Horror True Lab Labyrinth.
  // 20a. Augment M(a) rooms with the 8 new True Lab labyrinth rooms + event hotspots
  html = replaceOnce(
    html,
    `return typeof window<"u"&&window.__ST_WORLD__?window.__ST_WORLD__.augmentRooms(_r,a,z(a)):_r}`,
    `return typeof window<"u"&&window.__ST_WORLD__&&(_r=window.__ST_WORLD__.augmentRooms(_r,a,z(a))),typeof window<"u"&&window.__ST_V53__&&(_r=window.__ST_V53__.augmentRooms(_r,a)),_r}`,
    'v53 augmentRooms in M(a)',
  );

  // 20b. Custom pixel-art sprites for My Lady (w/ golden halo), Black Cat, and Monster Kid
  html = replaceOnce(
    html,
    `function Q(a,e,t){if(window.__ST_VISUALS__&&window.__ST_VISUALS__.drawObject(a,e,t))return;`,
    `function Q(a,e,t){if(window.__ST_V53__&&window.__ST_V53__.drawObject(a,e,t))return;if(window.__ST_VISUALS__&&window.__ST_VISUALS__.drawObject(a,e,t))return;`,
    'v53 custom sprites hook in Q()',
  );

  // 20c. Intercept V5.3 event & True Lab labyrinth dialogues right before empty-queue exit
  html = replaceOnce(
    html,
    `if(!s.length){this.dialogueQueue=[],this.activeDialogueEventId="",this.mode==="dialogue"&&(w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot());return}this.startDialogue(s)`,
    `if(typeof window<"u"&&window.__ST_V53__){let _vd=window.__ST_V53__.getDialogue(e,this.flags,this.stats);_vd&&_vd.length>0&&(s=_vd)}if(!s.length){this.dialogueQueue=[],this.activeDialogueEventId="",this.mode==="dialogue"&&(w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot());return}this.startDialogue(s)`,
    'v53 dialogues hook in startEventDialogue()',
  );

  // 20d. Intercept custom V5.3 actions right at top of executeAction(e)
  html = replaceOnce(
    html,
    `executeAction(e){switch(e){`,
    `executeAction(e){if(window.__ST_V53__){let _vr=window.__ST_V53__.executeAction(e,this.flags);if(_vr.handled){_vr.playSfx==="save"?w.playSave():_vr.playSfx==="spare"?w.playSpare():_vr.playSfx==="hurt"?w.playHurt():_vr.playSfx==="door"?w.playSave():_vr.playSfx==="confirm"&&w.playConfirm(),_vr.rebuildRooms&&(this.rooms=M(this.flags)),_vr.save&&this.saveNow(),this.emitSnapshot(),_vr.followupDialogue&&_vr.followupDialogue.length>0&&this.startDialogue(_vr.followupDialogue);return}}switch(e){`,
    'v53 custom actions hook in executeAction()',
  );

  // 20e. Strictly enforce ALL 7 mandatory V5.3 events on True Lab entry & CORE elevator
  html = replaceOnce(
    html,
    `case"enter_true_lab_from_core":if(window.__ST_V51__&&!this.flags._isDevTestShortcut&&!window.__ST_V51__.canEnterTrueLab(this.flags,this.stats)){this.startDialogue([{text:\`* \${window.__ST_V51__.getLockedTrueLabMessage(this.flags,this.stats)}\`,voice:"narrator"}]);break}`,
    `case"enter_true_lab_from_core":if(!this.flags._isDevTestShortcut&&((window.__ST_V51__&&!window.__ST_V51__.canEnterTrueLab(this.flags,this.stats))||(window.__ST_V53__&&!window.__ST_V53__.canOpenTrueLab(this.flags,this.stats)))){let _lm=window.__ST_V53__?window.__ST_V53__.getLockedPassageMessage(this.flags,this.stats):window.__ST_V51__.getLockedTrueLabMessage(this.flags,this.stats);this.startDialogue([{text:\`* \${_lm}\`,voice:"narrator"}]);break}`,
    'v53 strict guard on enter_true_lab_from_core',
  );
  html = replaceOnce(
    html,
    `transitionToRoom(e,t,o,n){if(typeof e=="string"&&e.startsWith("true_lab_")&&window.__ST_V51__&&!this.flags._isDevTestShortcut&&!window.__ST_V51__.canEnterTrueLab(this.flags,this.stats)){this.startDialogue([{text:\`* \${window.__ST_V51__.getLockedTrueLabMessage(this.flags,this.stats)}\`,voice:"narrator"}]);return}`,
    `transitionToRoom(e,t,o,n){if(typeof e=="string"&&e.startsWith("true_lab_")&&!this.flags._isDevTestShortcut&&((window.__ST_V51__&&!window.__ST_V51__.canEnterTrueLab(this.flags,this.stats))||(window.__ST_V53__&&!window.__ST_V53__.canOpenTrueLab(this.flags,this.stats)))){let _lm=window.__ST_V53__?window.__ST_V53__.getLockedPassageMessage(this.flags,this.stats):window.__ST_V51__.getLockedTrueLabMessage(this.flags,this.stats);this.startDialogue([{text:\`* \${_lm}\`,voice:"narrator"}]);return}`,
    'v53 hard guard on transitionToRoom for true_lab_*',
  );
  html = replaceOnce(
    html,
    `case"finish_hotland_act4":return Lh(e)&&!e.trueLabCompleted&&(!window.__ST_V51__||window.__ST_V51__.canUnlockTrueLab(e))?`,
    `case"finish_hotland_act4":return Lh(e)&&!e.trueLabCompleted&&(!window.__ST_V51__||window.__ST_V51__.canUnlockTrueLab(e))&&(!window.__ST_V53__||window.__ST_V53__.canOpenTrueLab(e))?`,
    'v53 gate finish_hotland_act4 invitation',
  );

  // 20f. Require ALL 4 keys + ALL 3 True Lab labyrinth puzzles before generator restores power
  html = replaceOnce(
    html,
    `case"restore_true_lab_power":if(window.__ST_V51__&&!this.flags._isDevTestShortcut&&!window.__ST_V51__.canCompleteTrueLab(this.flags,this.stats)){this.startDialogue([{text:"* O gerador ainda n\xE3o responde \u2014 certifique-se de inserir as quatro chaves de seguran\xE7a.",voice:"narrator"}]);break}`,
    `case"restore_true_lab_power":if(!this.flags._isDevTestShortcut&&((window.__ST_V51__&&!window.__ST_V51__.canCompleteTrueLab(this.flags,this.stats))||(window.__ST_V53__&&!window.__ST_V53__.canCompleteTrueLab(this.flags,this.stats)))){this.startDialogue([{text:"* O gerador ainda n\xE3o responde \u2014 certifique-se de reunir as 4 chaves, estabilizar o Extrator DT, religar os Rel\xE9s (A\u2192C\u2192B) e instalar a Bateria Auxiliar.",voice:"narrator"}]);break}`,
    'v53 strict guard on restore_true_lab_power',
  );

  // 20g. Tick whisper toast + eerie procedural WebAudio drone + trigger room-enter whisper
  html = replaceOnce(
    html,
    `window.__ST_WORLD__&&window.__ST_WORLD__.kidBridge.tick(e),this.totalTime+=e,`,
    `window.__ST_WORLD__&&window.__ST_WORLD__.kidBridge.tick(e),window.__ST_V53__&&(window.__ST_V53__.tickFx(e),window.__ST_V53__.syncHorrorAudio(this.mode==="title"||this.mode==="gameover"||this.mode==="chapter_end"?"":this.roomId,w.muted,!!this.flags.trueLabPowerRestored)),this.totalTime+=e,`,
    'v53 tick & horror audio in update()',
  );
  html = replaceOnce(
    html,
    `this._charaPendingRoomCheck=!0}`,
    `this._charaPendingRoomCheck=!0;window.__ST_V53__&&window.__ST_V53__.onRoomEnter(this.roomId,this.flags,this.stats)}`,
    'v53 room-enter organic whisper cue',
  );

  // 20h. Render True Lab horror darkness/flicker/spores, secret lab shimmer & whisper toast in screen space
  html = replaceOnce(
    html,
    `this.roomId==="waterfall_quiet_bridge"&&window.__ST_WORLD__.kidBridge.render(e,this.totalTime,z(this.flags)==="genocide")),z(this.flags)==="genocide"`,
    `this.roomId==="waterfall_quiet_bridge"&&window.__ST_WORLD__.kidBridge.render(e,this.totalTime,z(this.flags)==="genocide")),window.__ST_V53__&&window.__ST_V53__.renderScreenFx(e,this.roomId,this.flags,this.totalTime,Math.round(this.playerX+8-r),Math.round(this.playerY+8-s)),z(this.flags)==="genocide"`,
    'v53 horror atmosphere & whisper toast render',
  );

  // 20i. Chara Talk button gently delivers the active organic hint if expansion is active and pending
  html = replaceOnce(
    html,
    `if(_cl&&_cl.length){this._lastCharaFx=_cl[_cl.length-1].fx||"fade";this.startDialogue(${charaHydrate});return}`,
    `if(_cl&&_cl.length){this._lastCharaFx=_cl[_cl.length-1].fx||"fade";let _hq=_cl.map(_l=>({text:_l.text,speaker:_l.speaker,portrait:_l.portrait,voice:_l.voice,glitch:_l.glitch,fx:_l.fx,...(_l.choices?{choices:_l.choices.map(_c=>({label:_c.label,reply:_c.responseLines.map(_r=>({text:_r.text,speaker:_r.speaker,portrait:_r.portrait,voice:_r.voice,fx:_r.fx}))}))}:{})}));if(window.__ST_V53__&&window.__ST_V53__.isExpansionActive(this.flags,this.stats)&&!window.__ST_V53__.canOpenTrueLab(this.flags,this.stats)){let _hl=window.__ST_V53__.getHintDialogue(this.flags,this.stats);_hl&&_hl.length&&(_hq=[..._hq,..._hl])}this.startDialogue(_hq);return}`,
    'v53 Chara talk organic hint append',
  );

  // 20j. Save sanitization for V5.3 (blocks premature True Lab skips, preserves all completed events/puzzles)
  html = replaceOnce(
    html,
    `window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,e.stats??this.stats),window.__ST_TIMELINE__`,
    `window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,e.stats??this.stats),window.__ST_V53__&&window.__ST_V53__.sanitizeFlags(this.flags,e.stats??this.stats),window.__ST_TIMELINE__`,
    'v53 sanitizeFlags on loadFromSave',
  );
  html = replaceOnce(
    html,
    `saveNow(){window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,this.stats),`,
    `saveNow(){window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,this.stats),window.__ST_V53__&&window.__ST_V53__.sanitizeFlags(this.flags,this.stats),`,
    'v53 sanitizeFlags on saveNow',
  );

  // 20k. Update standalone HTML title to V5.6 (Complete Epilogue, Free Exploration & Interactive Credits)
  html = replaceOnce(
    html,
    '<title>Shatteredtale V5.2 — Edição Refinada</title>',
    '<title>Shatteredtale V5.6 — Edição Refinada</title>',
    'v56 standalone HTML title',
  );

  // 21. V5.5 — Complete Cinematic Remake of True Pacifist Finale & Asriel Dreemurr Battle.
  //     Non-destructive hooks strictly OUTSIDE all 7 SHA-256 hashed core battle methods!
  // 21a. Reusable callbacks helper & direct startCutscene intercept (toriel_intervention, asriel_reunion_barrier, asriel_hug)
  html = replaceOnce(
    html,
    `startCutscene(e,t){this.flags.act5Started=!0,this.mode="cutscene",this.cutscene={kind:e,step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:t},this.updateRoomMusic(),this.emitSnapshot()}`,
    `_v55Callbacks(){return{playTrack:_tr=>{try{w.pushSceneTrack(_tr,"cutscene")}catch{try{w.playMusic(_tr)}catch{}}},isMuted:()=>!!w.muted,saveSilent:_fl=>{try{this.flags=_fl,this.saveNow()}catch{}},onFinishToAwakening:(_cm,_fl)=>{this.flags={...this.flags,..._fl,asrielSaved:!0,barrierBroken:!0,asrielComforted:!!_cm},this.saveNow(),this.startCutscene("reunion_awakening","true_pacifist")},recordBlueTorielFirstMeeting:_fl=>{!_fl.blueTorielMet&&(_fl.blueTorielMet=!0),this.flags.blueTorielMet=!0;try{this.memory.recordEvent({id:"blue_toriel_first_meeting",label:"Primeiro encontro pessoal entre Blue e Toriel",status:"completed",roomId:"barrier_room",participants:["blue","toriel","asgore","frisk","undyne","alphys","zack"],outcome:"maternal_embrace",consequences:["blue_toriel_met"]})}catch{}}}}_v56Callbacks(){return{playTrack:_tr=>{try{w.pushSceneTrack(_tr,"cutscene")}catch{try{w.playMusic(_tr)}catch{}}},isMuted:()=>!!w.muted,saveNow:()=>{try{this.saveNow()}catch{}},onAwakeningDone:_fl=>{this.flags={...this.flags,..._fl,postGameUnlocked:!0,barrierBroken:!0};try{this.memory.recordEvent({id:"reunion_awakening",label:"Despertar com os amigos após quebrar a Barreira",status:"completed",roomId:"throne_room",participants:["frisk","toriel","asgore","blue","zack","undyne","alphys"],outcome:"awakened"})}catch{};this.cutscene=null,this.rooms=M(this.flags),this.roomId="throne_room",this.playerX=152,this.playerY=124,this.facing="down",this.mode="overworld",this.updateRoomMusic(),this.saveNow(),this.emitSnapshot()},onSunsetChoice:(_ch,_fl)=>{this.flags={...this.flags,..._fl,torielStayChoice:_ch,surfaceSunsetDone:!0};try{this.memory.recordEvent({id:"surface_sunset",label:"Pôr do sol na superfície",status:"completed",roomId:"surface_overlook",participants:["frisk","toriel","asgore","blue","zack","undyne","alphys"],outcome:_ch,relatedChoices:["toriel_stay_choice"]}),this.memory.recordChoice({id:"toriel_stay_choice",option:_ch,eventId:"surface_sunset",consequences:[_ch==="stay"?"stays_with_toriel":"travels_own_path"]})}catch{};this.saveNow()},onCreditsDone:_fl=>{this.flags={...this.flags,..._fl,creditsCompleted:!0};try{this.memory.recordEvent({id:"credits_true_pacifist",label:"Créditos da Rota Verdadeira Pacifista",status:"completed",roomId:"surface_overlook",participants:["frisk"],outcome:"completed"})}catch{};this.cutscene=null,this.mode="chapter_end",this.saveNow(),this.emitSnapshot()}}}startCutscene(e,t){if(window.__ST_V56__){if(e==="reunion_awakening"){this.flags.act5Started=!0,this.battle=null,this.dialogueQueue=[],this.mode="cutscene",this.cutscene={kind:"v56_awakening",step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:t},window.__ST_V56__.startAwakening(this.flags,this._v56Callbacks()),this.emitSnapshot();return}if(e==="surface_sunset"){this.flags.act5Started=!0,this.battle=null,this.dialogueQueue=[],this.mode="cutscene",this.cutscene={kind:"v56_sunset",step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:t},window.__ST_V56__.startSunset(this.flags,this._v56Callbacks()),this.emitSnapshot();return}if(e==="credits"){this.flags.act5Started=!0,this.battle=null,this.dialogueQueue=[],this.mode="cutscene",this.cutscene={kind:"v56_credits",step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:t},window.__ST_V56__.startCredits(this.flags,this._v56Callbacks()),this.emitSnapshot();return}}if(window.__ST_V55__){if(e==="toriel_intervention"){this.flags.act5Started=!0,this.battle=null,this.dialogueQueue=[],this.mode="cutscene",this.cutscene={kind:"v55_pre_battle",step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:t},window.__ST_V55__.startPreBattle(this.flags,this._v55Callbacks()),this.emitSnapshot();return}if(e==="asriel_reunion_barrier"||e==="asriel_hug"){this.flags.act5Started=!0,this.battle=null,this.dialogueQueue=[],this.mode="cutscene",this.cutscene={kind:"v55_post_battle",step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:t},window.__ST_V55__.startPostBattle(this.flags,this._v55Callbacks()),this.emitSnapshot();return}}this.flags.act5Started=!0,this.mode="cutscene",this.cutscene={kind:e,step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:t},this.updateRoomMusic(),this.emitSnapshot()}`,
    'v55+v56 startCutscene intercept & callbacks helpers',
  );

  // 21b. Direct Asriel battle launch action routes straight into V5.5 battle engine (with Invisible Checkpoint #1)
  html = replaceOnce(
    html,
    `this.flags.asrielCheckpoint=!0,this.stats.hp=this.stats.maxHp,this.saveNow(),this.startBattle("asriel_boss","asriel_boss_complete");break;`,
    `this.flags.asrielCheckpoint=!0,this.stats.hp=this.stats.maxHp;if(window.__ST_V55__){this.battle=null,this.dialogueQueue=[],this.mode="cutscene",this.cutscene={kind:"v55_battle",step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:"true_pacifist"},window.__ST_V55__.startBattle(this.flags,this._v55Callbacks(),1),this.emitSnapshot();break}this.saveNow(),this.startBattle("asriel_boss","asriel_boss_complete");break;`,
    'v55 start_asriel_battle action hook',
  );

  // 21c. Retry after Game Over respects Invisible Checkpoints #1 (Phase 1) and #2 (Phase 2)
  html = replaceOnce(
    html,
    `this.roomId=this.rooms.barrier_room?"barrier_room":this.roomId,this.startBattle("asriel_boss","asriel_boss_complete")),this.emitSnapshot()}`,
    `this.roomId=this.rooms.barrier_room?"barrier_room":this.roomId,window.__ST_V55__?(this.mode="cutscene",this.cutscene={kind:"v55_battle",step:0,timer:0,choiceIdx:0,scrollY:0,endingRoute:"true_pacifist"},window.__ST_V55__.startBattle(this.flags,this._v55Callbacks())):this.startBattle("asriel_boss","asriel_boss_complete")),this.emitSnapshot()}`,
    'v55 invisible checkpoint retry routing in retryAfterGameOver()',
  );

  // 21d. Protect V5.5 & V5.6 music tracks from updateRoomMusic() overrides while active
  html = replaceOnce(
    html,
    `updateRoomMusic(){let e=this.rooms[this.roomId];`,
    `updateRoomMusic(){if((window.__ST_V55__&&window.__ST_V55__.isActive())||(window.__ST_V56__&&window.__ST_V56__.isActive()))return;let e=this.rooms[this.roomId];`,
    'v55+v56 updateRoomMusic protection guard',
  );

  // 21e. Tick V5.5 & V5.6 at top of update(e)
  html = replaceOnce(
    html,
    `update(e){if(this.mode==="omega_hijack"`,
    `update(e){if(this.mode==="paused")return;if(window.__ST_V56__&&window.__ST_V56__.isActive()){this.totalTime+=e;let _ax=this.getMoveAxis();window.__ST_V56__.update(e,{axisX:_ax.x,axisY:_ax.y,confirmPressed:this.consumePress("confirm"),cancelPressed:this.consumePress("cancel"),leftPressed:this.consumePress("left"),rightPressed:this.consumePress("right"),upPressed:this.consumePress("up"),downPressed:this.consumePress("down")});return}if(window.__ST_V55__&&window.__ST_V55__.isActive()){this.totalTime+=e;let _ax=this.getMoveAxis();window.__ST_V55__.update(e,{axisX:_ax.x,axisY:_ax.y,confirmPressed:this.consumePress("confirm"),cancelPressed:this.consumePress("cancel"),leftPressed:this.consumePress("left"),rightPressed:this.consumePress("right"),upPressed:this.consumePress("up"),downPressed:this.consumePress("down")});return}if(this.mode==="omega_hijack"`,
    'v55+v56 update(e) loop hook',
  );

  // 21f. Full-screen 320x240 V5.5 & V5.6 render hook inside render()
  html = replaceOnce(
    html,
    `if(e.fillStyle=P.bgVoid,e.fillRect(0,0,H,X),this.mode==="omega_hijack"`,
    `if(e.fillStyle=P.bgVoid,e.fillRect(0,0,H,X),window.__ST_V56__&&window.__ST_V56__.isActive())window.__ST_V56__.render(e);else if(window.__ST_V55__&&window.__ST_V55__.isActive())window.__ST_V55__.render(e);else if(this.mode==="omega_hijack"`,
    'v55+v56 full-screen canvas render hook',
  );

  // 21g. Mobile/mouse tap forwarding directly to V5.5 & V5.6
  html = replaceOnce(
    html,
    `onCanvasTap(e,t){w.unlock();if(this.mode==="omega_hijack"`,
    `onCanvasTap(e,t){w.unlock();if(window.__ST_V56__&&window.__ST_V56__.isActive()){let _a=window.__ST_V56__.onTap(e,t);_a&&this.justPressed.add(_a);return}if(window.__ST_V55__&&window.__ST_V55__.isActive()){let _a=window.__ST_V55__.onTap(e,t);_a&&this.justPressed.add(_a);return}if(this.mode==="omega_hijack"`,
    'v55+v56 canvas tap forwarding',
  );

  // 21h. Reset V5.5 & V5.6 singletons cleanly on returnToTitle() and loadFromSave()
  html = replaceOnce(
    html,
    `returnToTitle(){window.__ST_DEATH__&&window.__ST_DEATH__.clear();`,
    `returnToTitle(){window.__ST_V56__&&window.__ST_V56__.reset();window.__ST_V55__&&window.__ST_V55__.reset();window.__ST_DEATH__&&window.__ST_DEATH__.clear();`,
    'v55+v56 cleanup on returnToTitle()',
  );
  html = replaceOnce(
    html,
    `loadFromSave(e){if(window.__ST_OMEGA_FLOWEY__`,
    `loadFromSave(e){window.__ST_V56__&&window.__ST_V56__.reset();window.__ST_V55__&&window.__ST_V55__.reset();if(window.__ST_OMEGA_FLOWEY__`,
    'v55+v56 cleanup on loadFromSave()',
  );

  // 22. V5.6 — Post-Game Free Exploration Hooks (rooms, sprites, dialogues, actions)
  html = replaceOnce(
    html,
    `typeof window<"u"&&window.__ST_V53__&&(_r=window.__ST_V53__.augmentRooms(_r,a)),_r}`,
    `typeof window<"u"&&window.__ST_V53__&&(_r=window.__ST_V53__.augmentRooms(_r,a)),typeof window<"u"&&window.__ST_V56__&&(_r=window.__ST_V56__.augmentRooms(_r,a)),_r}`,
    'v56 post-game augmentRooms hook in M(a)',
  );
  html = replaceOnce(
    html,
    `function Q(a,e,t){if(window.__ST_V53__&&window.__ST_V53__.drawObject(a,e,t))return;`,
    `function Q(a,e,t){if(window.__ST_V56__&&window.__ST_V56__.drawObject(a,e,t))return;if(window.__ST_V53__&&window.__ST_V53__.drawObject(a,e,t))return;`,
    'v56 post-game sprite renderer hook in Q()',
  );
  html = replaceOnce(
    html,
    `if(typeof window<"u"&&window.__ST_V53__){let _vd=window.__ST_V53__.getDialogue(e,this.flags,this.stats);_vd&&_vd.length>0&&(s=_vd)}`,
    `if(typeof window<"u"&&window.__ST_V53__){let _vd=window.__ST_V53__.getDialogue(e,this.flags,this.stats);_vd&&_vd.length>0&&(s=_vd)}if(typeof window<"u"&&window.__ST_V56__){let _ed=window.__ST_V56__.getDialogue(e,this.flags);_ed&&_ed.length>0&&(s=_ed)}`,
    'v56 post-game NPC & monster dialogue hook in startEventDialogue()',
  );
  html = replaceOnce(
    html,
    `executeAction(e){if(window.__ST_V53__){`,
    `executeAction(e){if(window.__ST_V56__){let _er=window.__ST_V56__.executeAction(e,this.flags);if(_er.handled){_er.playSfx==="save"&&w.playSave(),_er.save&&this.saveNow(),this.emitSnapshot();return}}if(window.__ST_V53__){`,
    'v56 custom action hook in executeAction()',
  );

  // 23. V5.7 — Full Scene Director Audit Upgrade (declarative regional choreography,
  //     per-line dialogue visual cues, speaker facing, room transition continuity & cleanup).
  //     Strictly OUTSIDE all 7 SHA-256 core battle methods and prior engine bundles!
  html = replaceOnce(
    html,
    `this.activeDialogueEventId=e;let n=\`seen_\${e}\`,`,
    `this.activeDialogueEventId=e;window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.triggerScene(e,this.roomId,this.playerX,this.playerY,this.flags);let n=\`seen_\${e}\`,`,
    'v57 director triggerScene on startEventDialogue()',
  );
  html = replaceOnce(
    html,
    `startDialogue(e){e.length&&(this.dialogueQueue=e,this.dialogueIdx=0,this.dialogueCharCount=0,this.choiceIdx=0,this.mode="dialogue",this.emitSnapshot())}`,
    `startDialogue(e){e.length&&(this.dialogueQueue=e,this.dialogueIdx=0,this.dialogueCharCount=0,this.choiceIdx=0,this.mode="dialogue",window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onDialogueLine(this.activeDialogueEventId,0,e[0].speaker,e[0].text,this.roomId,this.playerX,this.playerY),this.emitSnapshot())}`,
    'v57 director onDialogueLine on startDialogue()',
  );
  html = replaceOnce(
    html,
    `this.dialogueIdx++,this.dialogueCharCount=0,this.choiceIdx=0,this.dialogueIdx>=this.dialogueQueue.length&&`,
    `this.dialogueIdx++,this.dialogueCharCount=0,this.choiceIdx=0,this.dialogueIdx<this.dialogueQueue.length?window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onDialogueLine(this.activeDialogueEventId,this.dialogueIdx,this.dialogueQueue[this.dialogueIdx].speaker,this.dialogueQueue[this.dialogueIdx].text,this.roomId,this.playerX,this.playerY):window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onSceneEnd(this.activeDialogueEventId),this.dialogueIdx>=this.dialogueQueue.length&&`,
    'v57 director onDialogueLine / onSceneEnd on advanceDialogue()',
  );
  html = replaceOnce(
    html,
    `this.pendingTransition=()=>{e==="gaster_limbo"&&(this.flags.gasterReturnRoom=this.roomId),this.rooms=M(this.flags),this.roomId=e,`,
    `this.pendingTransition=()=>{let _prevRm=this.roomId;e==="gaster_limbo"&&(this.flags.gasterReturnRoom=this.roomId),this.rooms=M(this.flags),this.roomId=e,window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onRoomChange(_prevRm,e,t,o),`,
    'v57 director onRoomChange on transitionToRoom()',
  );
  html = replaceOnce(
    html,
    `returnToTitle(){window.__ST_V56__&&window.__ST_V56__.reset();window.__ST_V55__&&window.__ST_V55__.reset();`,
    `returnToTitle(){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll();window.__ST_V56__&&window.__ST_V56__.reset();window.__ST_V55__&&window.__ST_V55__.reset();`,
    'v57 director clearAll on returnToTitle()',
  );
  html = replaceOnce(
    html,
    `loadFromSave(e){window.__ST_V56__&&window.__ST_V56__.reset();window.__ST_V55__&&window.__ST_V55__.reset();`,
    `loadFromSave(e){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll();window.__ST_V56__&&window.__ST_V56__.reset();window.__ST_V55__&&window.__ST_V55__.reset();`,
    'v57 director clearAll on loadFromSave()',
  );
  html = replaceOnce(
    html,
    '<title>Shatteredtale V5.6 — Edição Refinada</title>',
    '<title>Shatteredtale V5.8 — Edição Auditada e Refinada</title>',
    'v58 standalone HTML title',
  );

  // 24. V5.8 — Full Quality Audit Fixes (pause lock on omega_hijack & choice reply director cue)
  html = replaceOnce(
    html,
    `togglePause(){this.mode==="title"||this.mode==="gameover"||this.mode==="chapter_end"||`,
    `togglePause(){this.mode==="title"||this.mode==="gameover"||this.mode==="chapter_end"||this.mode==="omega_hijack"||`,
    'v58 prevent togglePause breaking omega_hijack audio/state',
  );
  html = replaceOnce(
    html,
    `this.dialogueQueue=_r,this.dialogueIdx=0,this.dialogueCharCount=0,this.choiceIdx=0;return}`,
    `this.dialogueQueue=_r,this.dialogueIdx=0,this.dialogueCharCount=0,this.choiceIdx=0;window.__ST_DIRECTOR__&&_r[0]&&window.__ST_DIRECTOR__.onDialogueLine(this.activeDialogueEventId,0,_r[0].speaker,_r[0].text,this.roomId,this.playerX,this.playerY);return}`,
    'v58 sync director cue on choice reply line 0',
  );

  // 25. V5.9 — Blue Genocide 26-Turn Dialogue Expansion, Turn 16 Emotional Break & Real False Mercy Trap
  // 25a. Initialize blueV59 state on Blue Genocide battle start only (zero impact on other routes/battles)
  html = replaceOnce(
    html,
    `blueLastIntroIdx:f?.lastIntroIdx??-1,bluePattern:null,`,
    `blueLastIntroIdx:f?.lastIntroIdx??-1,blueV59:n&&r==="genocide"&&window.__ST_BLUE_V59__?window.__ST_BLUE_V59__.createState():null,bluePattern:null,`,
    'v59 init blueV59 state on blue_boss genocide',
  );

  // 25b. Provide unique original V5.9 dialogues for ALL 26 turns (preserving intro, reencounter & ACT/check/item replies)
  html = replaceOnce(
    html,
    `if(e.blueRound!==e.blueLastSpeechRound){let r=Wv(e.blueRound,this.flags.zackOutcome==="killed",e.blueDeathCount??0,e.blueLastIntroIdx??-1);if(r)return e.blueLastSpeechRound=e.blueRound,r}`,
    `if(e.blueRound!==e.blueLastSpeechRound){if(e.blueV59&&e.blueV59.active&&window.__ST_BLUE_V59__&&e.blueRound>=1&&e.blueRound<=26){let _v59d=window.__ST_BLUE_V59__.getTurnDialogue(e.blueRound);if(_v59d)return e.blueLastSpeechRound=e.blueRound,e.blueV59.lastShownTurn=e.blueRound,e.blueExpr=_v59d.expr,e.mood=_v59d.mood,_v59d.text}let r=Wv(e.blueRound,this.flags.zackOutcome==="killed",e.blueDeathCount??0,e.blueLastIntroIdx??-1);if(r)return e.blueLastSpeechRound=e.blueRound,r}`,
    'v59 unique turn dialogues 1..26 in getBossTurnSpeech',
  );

  // 25c. Hard-lock POUPAR / MERCY before Turn 16 monologue completes (and after rejecting mercy with FIGHT)
  html = replaceOnce(
    html,
    `enterBattleAction(e){let t=this.battle;t&&(this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,t.mainIdx=e,t.subIdx=0,e===0?(t.subPhase="fight_target",t.targetCursor=0,t.targetDir=1):e===1?t.subPhase="act_list":e===2?t.subPhase="item_list":t.subPhase="mercy_list")}`,
    `enterBattleAction(e){let t=this.battle;if(!t)return;if(e===3&&t.enemyId==="blue_boss"&&t.blueV59&&t.blueV59.active&&!t.blueV59.mercyUnlocked){w.playCancel(),this.justPressed.clear();return}this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,t.mainIdx=e,t.subIdx=0,e===0?(t.subPhase="fight_target",t.targetCursor=0,t.targetDir=1):e===1?t.subPhase="act_list":e===2?t.subPhase="item_list":t.subPhase="mercy_list"}`,
    'v59 block MERCY entry while locked in Blue Genocide',
  );

  // 25d. Skip locked POUPAR smoothly during left/right menu cursor navigation
  html = replaceOnce(
    html,
    `case"menu":{this.consumePress("left")?(t.mainIdx=Io(t.mainIdx,4,-1),w.playMoveCursor()):this.consumePress("right")&&(t.mainIdx=Io(t.mainIdx,4,1),w.playMoveCursor()),this.consumePress("confirm")&&(w.playConfirm(),this.enterBattleAction(t.mainIdx));break}`,
    `case"menu":{let _bLocked=t.enemyId==="blue_boss"&&t.blueV59&&t.blueV59.active&&!t.blueV59.mercyUnlocked,_mc=_bLocked?3:4;if(_bLocked&&t.mainIdx===3)t.mainIdx=0;this.consumePress("left")?(t.mainIdx=Io(t.mainIdx,_mc,-1),w.playMoveCursor()):this.consumePress("right")&&(t.mainIdx=Io(t.mainIdx,_mc,1),w.playMoveCursor()),this.consumePress("confirm")&&(w.playConfirm(),this.enterBattleAction(t.mainIdx));break}`,
    'v59 skip locked POUPAR on menu cursor wrap',
  );

  // 25e. Choosing POUPAR after Turn 16 monologue triggers real False Mercy dialogue -> lethal bone/blade trap!
  html = replaceOnce(
    html,
    `else if(t.enemyId==="blue_boss"){t.blueDidFightThisTurn=!1;let s=t.blueMercyCount??0,d=de.mercyReactions[s%de.mercyReactions.length];t.blueMercyCount=s+1,t.messageText=d.flavor,t.bluePendingActionSpeech=d.bossReply,t.subPhase="message",w.playConfirm()}`,
    `else if(t.enemyId==="blue_boss"){if(t.blueV59&&t.blueV59.active&&t.blueV59.mercyUnlocked&&window.__ST_BLUE_V59__){let _fm=window.__ST_BLUE_V59__.startFalseMercySequence(t.blueV59);t.blueDidFightThisTurn=!1,t.enemySpeech=_fm.text,t.blueExpr=_fm.expr,t.mood=_fm.mood,t.subPhase="blue_v59_seq",w.playConfirm(),this.justPressed.clear(),this.emitSnapshot()}else{t.blueDidFightThisTurn=!1;let s=t.blueMercyCount??0,d=de.mercyReactions[s%de.mercyReactions.length];t.blueMercyCount=s+1,t.messageText=d.flavor,t.bluePendingActionSpeech=d.bossReply,t.subPhase="message",w.playConfirm()}}`,
    'v59 trigger False Mercy sequence on Blue POUPAR confirm',
  );

  // 25f. Keep healing item at Turn 16 crossroads from prematurely bypassing the FIGHT vs MERCY choice
  html = replaceOnce(
    html,
    `t.enemyId==="blue_boss"){let u=s.used&&Ue[r]?.type==="heal";t.blueDidFightThisTurn=u,u&&(t.bluePendingActionSpeech=Yv)}`,
    `t.enemyId==="blue_boss"){let _atCross=t.blueV59&&t.blueV59.active&&t.blueV59.mercyUnlocked&&t.blueV59.postBreakChoice==="none";let u=!_atCross&&s.used&&Ue[r]?.type==="heal";t.blueDidFightThisTurn=u,u&&(t.bluePendingActionSpeech=Yv)}`,
    'v59 keep heal item from skipping Turn 16 crossroads',
  );

  // 25g. Keep ACT/ITEM messages at Turn 16 crossroads returning cleanly to menu with POUPAR unlocked
  html = replaceOnce(
    html,
    `t.lostSoulPostMsg==="dodge"?(t.lostSoulPostMsg=null,this.startDodgePhase()):this.beginEnemyTurn());break}case"enemy_speech":{`,
    `t.enemyId==="blue_boss"&&t.blueV59&&t.blueV59.active&&t.blueV59.mercyUnlocked&&t.blueV59.postBreakChoice==="none"&&!t.blueDidFightThisTurn?(t.subPhase="menu",this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,this.emitSnapshot()):t.lostSoulPostMsg==="dodge"?(t.lostSoulPostMsg=null,this.startDodgePhase()):this.beginEnemyTurn());break}case"blue_v59_seq":{if((this.consumePress("confirm")||this.consumePress("cancel"))&&t.blueV59&&window.__ST_BLUE_V59__){let _sr=window.__ST_BLUE_V59__.advanceSequence(t.blueV59);if(!_sr.done&&_sr.line){t.enemySpeech=_sr.line.text,t.blueExpr=_sr.line.expr,t.mood=_sr.line.mood,_sr.line.pauseMusic&&w.playMusic("none"),_sr.line.sfx==="snap"&&w.playHurt(),_sr.line.sfx==="glow"&&w.playConfirm(),this.justPressed.clear(),this.emitSnapshot()}else if(_sr.finishedKind==="turn16_break"){t.subPhase="menu",t.mainIdx=3,t.blueExpr="mercy_offer",t.mood="mercy_offer",t.flavorText="* Blue parou de atacar. O bot\\xE3o POUPAR est\\xE1 dispon\\xEDvel.",this.justPressed.clear(),this.navHoldDir=null,this.navHoldTimer=0,this.emitSnapshot()}else if(_sr.finishedKind==="continue_fight"){t.blueV59.prevMusicTrack&&t.blueV59.prevMusicTrack!=="none"&&w.playMusic(t.blueV59.prevMusicTrack),this.beginEnemyTurn()}else if(_sr.finishedKind==="false_mercy"){window.__ST_BLUE_V59__.activateTrap(t.blueV59,t.blueBox),t.blueExpr="trap_cold",t.mood="trap_cold",t.enemySpeech="",t.subPhase="blue_v59_trap",w.playHurt(),this.justPressed.clear(),this.emitSnapshot()}}break}case"blue_v59_trap":{if(t.blueV59&&t.blueV59.trap&&window.__ST_BLUE_V59__){let _te=window.__ST_BLUE_V59__.stepTrap(t.blueV59.trap,e,this.stats.hp,this.stats.maxHp);_te.playSlam&&w.playHurt(),_te.playSummon&&w.playConfirm(),_te.damage>0&&(this.stats.hp=Math.max(0,this.stats.hp-_te.damage),t.hurtTimer=.14,_te.playHurt&&w.playHurt(),this.emitSnapshot());if(_te.lethal||this.stats.hp<=0){Xv(),window.__ST_TIMELINE__&&window.__ST_TIMELINE__.recordBattleDeath("blue_boss"),window.__ST_DEATH__&&window.__ST_DEATH__.start(t.blueV59.trap.soulX,t.blueV59.trap.soulY,"#ff2233",window.__ST_BLUE_V59__.FALSE_MERCY_DEATH_LINES),this.mode="gameover",w.playMusic("none"),this.emitSnapshot();return}}break}case"enemy_speech":{`,
    'v59 add blue_v59_seq and blue_v59_trap update cases',
  );

  // 25h. Play CONTINUE_FIGHT_REACTION inside beginEnemyTurn when player rejects Turn 16 mercy with FIGHT
  html = replaceOnce(
    html,
    `let t=this.getBossTurnSpeech(e);if(t){e.enemyId==="snowdrake"&&!e.spareable&&((e.snow??={}).told=!0),e.enemyId==="chilldrake"&&!e.spareable&&((e.snow??={}).speech=!0),e.enemySpeech=t,e.subPhase="enemy_speech",this.justPressed.clear();return}`,
    `if(e.enemyId==="blue_boss"&&e.blueV59&&e.blueV59.active&&e.blueV59.mercyUnlocked&&e.blueV59.postBreakChoice==="none"&&e.blueDidFightThisTurn&&window.__ST_BLUE_V59__){let _cf=window.__ST_BLUE_V59__.startContinueFightReaction(e.blueV59);e.enemySpeech=_cf.text,e.blueExpr=_cf.expr,e.mood=_cf.mood,e.subPhase="blue_v59_seq",this.justPressed.clear(),this.emitSnapshot();return}let t=this.getBossTurnSpeech(e);if(t){e.enemyId==="snowdrake"&&!e.spareable&&((e.snow??={}).told=!0),e.enemyId==="chilldrake"&&!e.spareable&&((e.snow??={}).speech=!0),e.enemySpeech=t,e.subPhase="enemy_speech",this.justPressed.clear();return}`,
    'v59 play continue_fight reaction before Turn 17 starts',
  );

  // 25i. Trigger Turn 16 emotional break monologue strictly AFTER Turn 16's attack finishes (16 -> 17)
  html = replaceOnce(
    html,
    `S?t.blueRound=1:t.blueDidFightThisTurn&&(t.blueRound=Math.min(za+1,t.blueRound+1)),t.blueDidFightThisTurn=!1,t.blueDodgeCount=t.blueRound,t.turnNumber+=1,t.bluePm.clear(),t.bluePattern=null,t.blueSoulMode="red",t.blueFixedAccum=0,t.blueFixedStep=0,t.blueExpr=t.blueRound>za?"tired":"normal",t.mood=t.blueRound>=17?"tired":"angry",t.flavorText=Gf(t.blueRound,t.blueDeathCount??0),S&&de.postIntroAttack.length>0?(t.enemySpeech=de.postIntroAttack[0].text,t.blueExpr=de.postIntroAttack[0].expr,t.blueSpeechQueue=de.postIntroAttack.slice(1).map(T=>T.text),t.bluePostSpeechAction="menu",t.subPhase="enemy_speech"):t.subPhase="menu",`,
    `t._v59PrevBR=t.blueRound,S?t.blueRound=1:t.blueDidFightThisTurn&&(t.blueRound=Math.min(za+1,t.blueRound+1)),t.blueDidFightThisTurn=!1,t.blueDodgeCount=t.blueRound,t.turnNumber+=1,t.bluePm.clear(),t.bluePattern=null,t.blueSoulMode="red",t.blueFixedAccum=0,t.blueFixedStep=0,t.blueExpr=t.blueRound>za?"tired":"normal",t.mood=t.blueRound>=17?"tired":"angry",t.flavorText=Gf(t.blueRound,t.blueDeathCount??0),t.blueV59&&window.__ST_BLUE_V59__&&window.__ST_BLUE_V59__.shouldTriggerTurn16Break(t.blueV59,t._v59PrevBR,t.blueRound)?((()=>{let _m0=window.__ST_BLUE_V59__.startTurn16Break(t.blueV59,w.currentTrack);w.playMusic("tense"),t.enemySpeech=_m0.text,t.blueExpr=_m0.expr,t.mood=_m0.mood,t.subPhase="blue_v59_seq"})()):S&&de.postIntroAttack.length>0?(t.enemySpeech=de.postIntroAttack[0].text,t.blueExpr=de.postIntroAttack[0].expr,t.blueSpeechQueue=de.postIntroAttack.slice(1).map(T=>T.text),t.bluePostSpeechAction="menu",t.subPhase="enemy_speech"):t.subPhase="menu",`,
    'v59 trigger Turn 16 break monologue strictly after Turn 16 dodge ends',
  );

  // 25j. Render Blue's new expressive poses (exhausted, mercy_offer, trap_cold) & preserve all existing poses
  html = replaceOnce(
    html,
    `b=t.enemyId==="blue_boss"?t.blueRound>za||t.blueRound>=17?"tired":t.blueAttackAnim>0||t.subPhase==="dodge"?"attacking":t.blueExpr==="glow"||t.mood==="angry"?"angry":t.mood:`,
    `b=t.enemyId==="blue_boss"?(t.blueV59&&t.blueV59.active&&(t.blueExpr==="exhausted"||t.blueExpr==="mercy_offer"||t.blueExpr==="trap_cold"||t.subPhase==="blue_v59_trap"||t.blueV59.mercyUnlocked&&t.blueV59.postBreakChoice==="none"&&t.subPhase==="menu")?(t.subPhase==="blue_v59_trap"?"trap_cold":t.blueExpr==="exhausted"||t.blueExpr==="trap_cold"||t.blueExpr==="mercy_offer"?t.blueExpr:"mercy_offer"):t.blueRound>za||t.blueRound>=17?"tired":t.blueAttackAnim>0||t.subPhase==="dodge"?"attacking":t.blueExpr==="glow"||t.mood==="angry"?"angry":t.mood):`,
    'v59 pass exhausted/mercy_offer/trap_cold poses to drawBlueBoss',
  );

  // 25k. Show speech bubble during blue_v59_seq monologue & false mercy lines
  html = replaceOnce(
    html,
    `if((t.subPhase==="enemy_speech"||t.enemyId==="zack_boss"&&t.zackV33?.interruptedThisRound)&&t.enemySpeech){`,
    `if((t.subPhase==="enemy_speech"||t.subPhase==="blue_v59_seq"||t.enemyId==="zack_boss"&&t.zackV33?.interruptedThisRound)&&t.enemySpeech){`,
    'v59 render Blue speech bubble during blue_v59_seq',
  );

  // 25l. Render the real False Mercy bone-cage + magic blades trap overlay AND prompt hint during blue_v59_seq
  html = replaceOnce(
    html,
    `else if(t.subPhase==="message"||t.subPhase==="end_wait")`,
    `else if(t.subPhase==="blue_v59_trap"&&t.blueV59&&t.blueV59.trap&&window.__ST_BLUE_V59__)window.__ST_BLUE_V59__.drawTrap(e,t.blueV59.trap,this.totalTime);else if(t.subPhase==="blue_v59_seq"){this.drawWrappedText(e,t.blueV59?.sequenceKind==="false_mercy"?"* Blue ergueu a guarda... mas algo parece errado.":"* Blue baixou os bra\\xE7os para recuperar o f\\xF4lego.",u.x+12,u.y+24,u.w-24,12,"#c8d8f0",8.5),Math.sin(this.totalTime*6)>-.2&&(e.fillStyle="#ffe44d",e.font="8px monospace",e.fillText("\\u25BC",u.x+u.w-14,u.y+u.h-8))}else if(t.subPhase==="message"||t.subPhase==="end_wait")`,
    'v59 render false mercy trap overlay and monologue box hint',
  );

  // 25m. Pass mercyMode ('locked' | 'highlight') to drawCommandButtons for Blue Genocide
  html = replaceOnce(
    html,
    `window.__ST_BATTLE_FX__.drawCommandButtons(e,t.mainIdx,t.subPhase,t.enemyId,t.asrielPhase,t.mercyDestroyed,this.totalTime)`,
    `window.__ST_BATTLE_FX__.drawCommandButtons(e,t.mainIdx,t.subPhase,t.enemyId,t.asrielPhase,t.mercyDestroyed,this.totalTime,t.enemyId==="blue_boss"&&t.blueV59&&t.blueV59.active?(t.blueV59.mercyUnlocked?"highlight":"locked"):void 0)`,
    'v59 draw locked/unlocked golden POUPAR button',
  );

  // 25n. Allow mouse/touch tap to advance blue_v59_seq lines cleanly
  html = replaceOnce(
    html,
    `(o.subPhase==="message"||o.subPhase==="enemy_speech"||o.subPhase==="end_wait")&&this.justPressed.add("confirm")`,
    `(o.subPhase==="message"||o.subPhase==="enemy_speech"||o.subPhase==="blue_v59_seq"||o.subPhase==="end_wait")&&this.justPressed.add("confirm")`,
    'v59 tap-to-advance support for blue_v59_seq',
  );

  html = replaceOnce(
    html,
    '<title>Shatteredtale V5.8 — Edição Auditada e Refinada</title>',
    '<title>Shatteredtale V7.0 — Evolução Profunda</title>',
    'v61 standalone HTML title',
  );

  // 26. V6.0 — Holistic Evolution: Duplicate Actor Fix, Anchor Continuity, Procedural Audio Foley,
  //     Living Overworld Atmosphere, Region Plaques, [Z] Interact Prompts & Purely Visual Battle Juice.
  //     (ZERO changes to gameplay logic, difficulty, hitboxes, Blue Genocide 26 rounds or V5.9 dialogues!)
  // 26a. Register standing NPC anchors & pass roomId to drawObjectWithFacing to suppress ALL duplicate actors
  html = replaceOnce(
    html,
    `window.__ST_DIRECTOR__.drawObjectWithFacing(e,l,this.playerX,this.playerY,this.totalTime)`,
    `window.__ST_DIRECTOR__.drawObjectWithFacing(e,l,this.playerX,this.playerY,this.totalTime,this.roomId)`,
    'v60 pass roomId to drawObjectWithFacing',
  );
  html = replaceOnce(
    html,
    `for(let l of t.objects)Hu(l,this.flags)&&(this.surpriseOverlayTimer>0&&this.surpriseOverlayKind==="brothers_bridge"`,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.registerRoomNpcs&&window.__ST_DIRECTOR__.registerRoomNpcs(this.roomId,t.objects.filter(_o=>Hu(_o,this.flags)));for(let l of t.objects)Hu(l,this.flags)&&(this.surpriseOverlayTimer>0&&this.surpriseOverlayKind==="brothers_bridge"`,
    'v60 registerRoomNpcs for anchor handoff',
  );

  // 26b. Tick living overworld atmosphere, sparse regional ambience & purely visual battle juice in update(e)
  html = replaceOnce(
    html,
    `window.__ST_V53__&&(window.__ST_V53__.tickFx(e),window.__ST_V53__.syncHorrorAudio(this.mode==="title"||this.mode==="gameover"||this.mode==="chapter_end"?"":this.roomId,w.muted,!!this.flags.trueLabPowerRestored)),`,
    `window.__ST_V53__&&(window.__ST_V53__.tickFx(e),window.__ST_V53__.syncHorrorAudio(this.mode==="title"||this.mode==="gameover"||this.mode==="chapter_end"?"":this.roomId,w.muted,!!this.flags.trueLabPowerRestored)),window.__ST_EVO_V60__&&(window.__ST_EVO_V60__.tickWorld(e,this.roomId,this.mode,w.ctx,w.muted,w.musicVolume,!!(this.roomId.startsWith("true_lab_")&&!this.flags.trueLabPowerRestored)),this.mode==="battle"&&this.battle?window.__ST_EVO_V60__.tickBattle(e,this.battle.enemyId,z(this.flags)==="genocide",this.stats.hp,this.battle.enemyHp,this.battle.blueSoul?this.battle.blueSoul.x:this.battle.soulX,this.battle.blueSoul?this.battle.blueSoul.y:this.battle.soulY,w.ctx,w.muted,w.sfxVolume):window.__ST_EVO_V60__.onBattleExit()),`,
    'v60 tickWorld & tickBattle in update()',
  );

  // 26c. Surface-aware procedural footsteps & step micro-particles synced to real player movement
  html = replaceOnce(
    html,
    `let l=this.playerX+n*s*e;La(t,this.flags,l+2,this.playerY+6,12,9)||(this.playerX=l);let f=this.playerY+r*s*e;if(La(t,this.flags,this.playerX+2,f+6,12,9)||(this.playerY=f),this.walkPhase+=e,`,
    `let _v60px=this.playerX,_v60py=this.playerY,l=this.playerX+n*s*e;La(t,this.flags,l+2,this.playerY+6,12,9)||(this.playerX=l);let f=this.playerY+r*s*e;if(La(t,this.flags,this.playerX+2,f+6,12,9)||(this.playerY=f),window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onPlayerStep(this.roomId,this.playerX,this.playerY,Math.hypot(this.playerX-_v60px,this.playerY-_v60py),w.ctx,w.muted,w.sfxVolume),this.walkPhase+=e,`,
    'v60 surface-aware footstep SFX & step puffs',
  );

  // 26d. Material-matched door SFX & Undertale-style Region Arrival Plaque on transitions & new game
  html = replaceOnce(
    html,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onRoomChange(_prevRm,e,t,o),`,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onRoomChange(_prevRm,e,t,o),window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onRoomChange(_prevRm,e,w.ctx,w.muted,w.sfxVolume,this.rooms[e]?.name),`,
    'v60 door SFX & region arrival plaque on transition',
  );
  html = replaceOnce(
    html,
    `this.flags=Qa(),window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),`,
    `this.flags=Qa(),window.__ST_EVO_V60__&&(window.__ST_EVO_V60__.reset(),window.__ST_EVO_V60__.onRoomChange("",this.roomId,w.ctx,w.muted,w.sfxVolume,this.rooms[this.roomId]?.name)),window.__ST_CHARM__&&window.__ST_CHARM__.resetVisits(),`,
    'v60 reset & opening plaque on startNewGame',
  );

  // 26e. Render regional ambient particles, step puffs & accurate location plaque in screen space
  //      V6.1 Bug A Fix: Pass null for nearestInteract so ONLY base `np()` draws the single canonical [Z] prompt!
  html = replaceOnce(
    html,
    `window.__ST_V53__&&window.__ST_V53__.renderScreenFx(e,this.roomId,this.flags,this.totalTime,Math.round(this.playerX+8-r),Math.round(this.playerY+8-s)),`,
    `window.__ST_V53__&&window.__ST_V53__.renderScreenFx(e,this.roomId,this.flags,this.totalTime,Math.round(this.playerX+8-r),Math.round(this.playerY+8-s)),window.__ST_EVO_V60__&&window.__ST_EVO_V60__.renderWorldOverlay(e,this.roomId,r,s,z(this.flags)==="genocide",null,this.mode,this.totalTime),`,
    'v61 overworld atmosphere, step puffs & accurate location plaque (no duplicate Z prompt)',
  );

  // 26f. Purely visual battle mood particles (behind arena) & floating damage/heal/miss + slash sparks (on top)
  html = replaceOnce(
    html,
    `window.__ST_BATTLE_FX__.drawBattleBackdrop(e,t.enemyId,z(this.flags)==="genocide",this.totalTime)}`,
    `window.__ST_BATTLE_FX__.drawBattleBackdrop(e,t.enemyId,z(this.flags)==="genocide",this.totalTime);window.__ST_EVO_V60__&&window.__ST_EVO_V60__.renderArenaParticles(e,t.enemyId,z(this.flags)==="genocide")}`,
    'v60 battle arena mood particles',
  );
  html = replaceOnce(
    html,
    `e.moveTo(_+v-4,b+4),e.lineTo(_+4,b+y-4),e.stroke())})};o&&e.restore()`,
    `e.moveTo(_+v-4,b+4),e.lineTo(_+4,b+y-4),e.stroke())})};window.__ST_EVO_V60__&&window.__ST_EVO_V60__.renderBattleOverlay(e);o&&e.restore()`,
    'v60 battle floating damage/heal numbers & slash sparks overlay',
  );
  html = replaceOnce(
    html,
    `t.messageText="* Errou!",t.subPhase="message";return}`,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.spawnMissFloat(160,48),t.messageText="* Errou!",t.subPhase="message";return}`,
    'v60 floating miss text',
  );

  // 26g. Reset V6.0 cleanly on returnToTitle & loadFromSave
  html = replaceOnce(
    html,
    `returnToTitle(){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll();`,
    `returnToTitle(){window.__ST_EVO_V60__&&window.__ST_EVO_V60__.reset();window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll();`,
    'v60 reset on returnToTitle',
  );
  html = replaceOnce(
    html,
    `loadFromSave(e){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll();`,
    `loadFromSave(e){window.__ST_EVO_V60__&&window.__ST_EVO_V60__.reset();window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll();`,
    'v60 reset on loadFromSave',
  );

  // 27. V6.1 — Complete Audit & Critical Bug Fixes:
  //     (A) Eliminated duplicate [Z] prompt (above in 26e)
  //     (B) Fixed wrong location name (e.g. Vila FDS != SNOWDIN) via resolveLocation(roomId, roomName)
  //     (C) Unified canonical My Lady & Black Cat sprites across STVisuals, props, V5.3 & Director
  //     (D) Room-gated directed scenes, gated tick to active gameplay, cleaned scene state on battle/cutscene/end
  //     (E) Eliminated ALL duplicate Floweys (ruins_end_flowey & ruins_flowey) + follower/walk duplicates
  //     (ZERO changes to Blue Genocide battle, 26 rounds, Turn 16 break, False Mercy or V5.9 dialogues!)

  // 27a. Fix TWO/THREE FLOWEYS in ruins_end_flowey & ruins_flowey
  html = replaceOnce(
    html,
    `(this.roomId==="ruins_end_flowey"||this.roomId==="ruins_flowey"&&this.mode==="dialogue"&&this.activeDialogueEventId==="flowey_after_tutorial_rescue"&&!this.floweyPostBattleHidden&&!this.flags.torielMet)&&Qi(e,152,100,this.totalTime,this.roomId==="ruins_end_flowey"?"hesitant":"wicked")`,
    `((this.roomId==="ruins_end_flowey"&&!this.flags.ruinsCompleted&&!t.objects.some(_o=>Hu(_o,this.flags)&&_o.sprite==="flowey"))||this.roomId==="ruins_flowey"&&this.mode==="dialogue"&&this.activeDialogueEventId==="flowey_after_tutorial_rescue"&&!this.floweyPostBattleHidden&&!this.flags.torielMet)&&!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.hasActiveActor&&window.__ST_DIRECTOR__.hasActiveActor("flowey",this.roomId))&&(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.registerLiveAnchor&&window.__ST_DIRECTOR__.registerLiveAnchor(this.roomId,"flowey",152,100),Qi(e,152,100,this.totalTime,this.roomId==="ruins_end_flowey"?"hesitant":"wicked"))`,
    'v61 fix duplicate Flowey in ruins_end_flowey & ruins_flowey',
  );

  // 27b. Register live anchors & suppress duplicate Toriel follower, Monster Kid follower & Blue Hotland walk
  //      while also forwarding this.totalTime to Toriel for natural idle blinks!
  html = replaceOnce(
    html,
    `t.hasTorielFollower&&this.torielY<this.playerY?(ho(e,this.torielX,this.torielY,this.torielFacing,this.torielWalkPhase,!0),Aa(e,this.playerX,this.playerY,this.facing,this.walkPhase)):t.hasKidFollower&&this.flags.kidFollowerActive&&this.kidY<this.playerY?(Rd(e,this.kidX,this.kidY,this.kidWalkPhase),Aa(e,this.playerX,this.playerY,this.facing,this.walkPhase)):(Aa(e,this.playerX,this.playerY,this.facing,this.walkPhase),t.hasTorielFollower&&ho(e,this.torielX,this.torielY,this.torielFacing,this.torielWalkPhase,!0),t.hasKidFollower&&this.flags.kidFollowerActive&&Rd(e,this.kidX,this.kidY,this.kidWalkPhase))`,
    `t.hasTorielFollower&&window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.registerLiveAnchor&&window.__ST_DIRECTOR__.registerLiveAnchor(this.roomId,"toriel",this.torielX,this.torielY),t.hasKidFollower&&this.flags.kidFollowerActive&&window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.registerLiveAnchor&&window.__ST_DIRECTOR__.registerLiveAnchor(this.roomId,"kid",this.kidX,this.kidY),t.hasTorielFollower&&this.torielY<this.playerY?(!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.hasActiveActor&&window.__ST_DIRECTOR__.hasActiveActor("toriel",this.roomId))&&ho(e,this.torielX,this.torielY,this.torielFacing,this.torielWalkPhase,!0,this.totalTime),Aa(e,this.playerX,this.playerY,this.facing,this.walkPhase)):t.hasKidFollower&&this.flags.kidFollowerActive&&this.kidY<this.playerY?(!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.hasActiveActor&&window.__ST_DIRECTOR__.hasActiveActor("kid",this.roomId))&&Rd(e,this.kidX,this.kidY,this.kidWalkPhase),Aa(e,this.playerX,this.playerY,this.facing,this.walkPhase)):(Aa(e,this.playerX,this.playerY,this.facing,this.walkPhase),t.hasTorielFollower&&!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.hasActiveActor&&window.__ST_DIRECTOR__.hasActiveActor("toriel",this.roomId))&&ho(e,this.torielX,this.torielY,this.torielFacing,this.torielWalkPhase,!0,this.totalTime),t.hasKidFollower&&this.flags.kidFollowerActive&&!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.hasActiveActor&&window.__ST_DIRECTOR__.hasActiveActor("kid",this.roomId))&&Rd(e,this.kidX,this.kidY,this.kidWalkPhase))`,
    'v61 suppress duplicate Toriel & Monster Kid followers and forward t to Toriel',
  );
  html = replaceOnce(
    html,
    `sp(e,l.blueX+8,l.blueY+18,l.facing,l.phase,this.totalTime);`,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.registerLiveAnchor&&window.__ST_DIRECTOR__.registerLiveAnchor(this.roomId,"blue",l.blueX,l.blueY),!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.hasActiveActor&&window.__ST_DIRECTOR__.hasActiveActor("blue",this.roomId))&&sp(e,l.blueX+8,l.blueY+18,l.facing,l.phase,this.totalTime);`,
    'v61 suppress duplicate Blue Hotland walk sprite',
  );

  // 27c. Cleanly stop lingering scene actors when entering battles, cutscenes, or closing dialogue
  html = replaceOnce(
    html,
    `this.pendingEncounterEnemy=null,this.startBattle(o)`,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onSceneEnd(),this.pendingEncounterEnemy=null,this.startBattle(o)`,
    'v61 clear directed actors on battle start',
  );
  html = replaceOnce(
    html,
    `startCutscene(e,t){`,
    `startCutscene(e,t){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onSceneEnd();`,
    'v61 clear directed actors on cutscene start',
  );
  html = replaceOnce(
    html,
    `if(!t){w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot();return}`,
    `if(!t){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onSceneEnd(),w.clearSceneTrack("dialogue"),this.mode="overworld",this.emitSnapshot();return}`,
    'v61 clear directed actors when dialogue queue ends',
  );

  // 28. V6.2 — Real-Time Overworld Cinematics:
  //     (1) Live Overworld scenes (NO opaque fake surprise overlay hiding the real room)
  //     (2) Move brothers_bridge_trigger earlier on the bridge (x: 262 -> 204)
  //     (3) Fix Monster Kid premature fall on Line 0 via director beat world cues
  //     (4) Protagonist facing override & real-time acting overlay (handshake, reach, step_back)
  //     (5) Short non-softlocking beat guard for falls/handshakes/jumps
  //     (ZERO changes to Blue Genocide battle, 26 rounds, Turn 16 break, False Mercy or V5.9 dialogues!)

  // 28a. Use live overworld room for blue_first_encounter, brothers_bridge_cutscene,
  //      undyne_tall_grass_ambush, kid_cliff_event & save_kid_from_cliff
  html = replaceOnce(
    html,
    `e==="blue_first_encounter"&&r===0?(this.surpriseOverlayKind="blue",this.surpriseOverlayTimer=2.35):e==="brothers_bridge_cutscene"&&r===0?(this.surpriseOverlayKind="brothers_bridge",this.surpriseOverlayTimer=1.9):e==="undyne_tall_grass_ambush"&&r===0&&!this.flags.undyneAmbushDone?(this.surpriseOverlayKind="undyne",this.surpriseOverlayTimer=1.5,w.playHurt()):e==="kid_cliff_event"&&r===0&&!this.flags.kidCliffEventDone&&(this.surpriseOverlayKind="kid_fall",this.surpriseOverlayTimer=1.45,w.playHurt());`,
    `e==="blue_first_encounter"&&r===0?(!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.usesLiveOverworld("blue_first_encounter"))&&(this.surpriseOverlayKind="blue",this.surpriseOverlayTimer=2.35)):e==="brothers_bridge_cutscene"&&r===0?(!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.usesLiveOverworld("brothers_bridge_cutscene"))&&(this.surpriseOverlayKind="brothers_bridge",this.surpriseOverlayTimer=1.9)):e==="undyne_tall_grass_ambush"&&r===0&&!this.flags.undyneAmbushDone?(!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.usesLiveOverworld("undyne_tall_grass_ambush"))&&(this.surpriseOverlayKind="undyne",this.surpriseOverlayTimer=1.5),w.playHurt()):e==="kid_cliff_event"&&r===0&&!this.flags.kidCliffEventDone&&!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.usesLiveOverworld("kid_cliff_event"))&&(this.surpriseOverlayKind="kid_fall",this.surpriseOverlayTimer=1.45,w.playHurt());`,
    'v62 live overworld surprise overlay suppression',
  );
  html = replaceOnce(
    html,
    `case"save_kid_from_cliff":this.flags.kidCliffEventDone=!0,this.flags.kidCliffSaved=!0,this.flags.kidFollowerActive=!1,this.surpriseOverlayKind="kid_save",this.surpriseOverlayTimer=1.2,w.playHeal(),this.rooms=M(this.flags),this.startEventDialogue("kid_cliff_saved_followup");break;`,
    `case"save_kid_from_cliff":this.flags.kidCliffEventDone=!0,this.flags.kidCliffSaved=!0,this.flags.kidFollowerActive=!1,!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.usesLiveOverworld("kid_cliff_saved_followup"))&&(this.surpriseOverlayKind="kid_save",this.surpriseOverlayTimer=1.2),w.playHeal(),this.rooms=M(this.flags),this.startEventDialogue("kid_cliff_saved_followup");break;`,
    'v62 live overworld save_kid_from_cliff',
  );

  // 28b. Trigger Blue & Zack's bridge scene BEFORE the player walks past them
  html = replaceOnce(
    html,
    `{id:"brothers_bridge_trigger",x:262,y:20,w:48,h:190,onceFlag:"bridgeBrothersMet",eventId:"brothers_bridge_cutscene"}`,
    `{id:"brothers_bridge_trigger",x:204,y:20,w:48,h:190,onceFlag:"bridgeBrothersMet",eventId:"brothers_bridge_cutscene"}`,
    'v62 move brothers_bridge_trigger earlier on bridge',
  );

  // 28c. Remove premature Line 0 Monster Kid slip trigger & consume beat-synced world cues in update(e)
  html = replaceOnce(
    html,
    `e==="kid_cliff_event"&&window.__ST_WORLD__.kidBridge.startPhase("slip"),e==="kid_cliff_saved_followup"&&window.__ST_WORLD__.kidBridge.startPhase("save_pull"),e==="kid_cliff_ignored_followup"&&window.__ST_WORLD__.kidBridge.startPhase("undyne_lunge");`,
    `!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.usesLiveOverworld(e))&&(e==="kid_cliff_event"&&window.__ST_WORLD__.kidBridge.startPhase("slip"),e==="kid_cliff_saved_followup"&&window.__ST_WORLD__.kidBridge.startPhase("save_pull"),e==="kid_cliff_ignored_followup"&&window.__ST_WORLD__.kidBridge.startPhase("undyne_lunge"));`,
    'v62 disable premature Line 0 kidBridge slip',
  );
  html = replaceOnce(
    html,
    `window.__ST_DIRECTOR__&&this.mode!=="title"&&this.mode!=="gameover"&&this.mode!=="chapter_end"&&window.__ST_DIRECTOR__.tick(e),`,
    `window.__ST_DIRECTOR__&&this.mode!=="title"&&this.mode!=="gameover"&&this.mode!=="chapter_end"&&(window.__ST_DIRECTOR__.tick(e),(()=>{let _wc=window.__ST_DIRECTOR__.drainWorldCues?window.__ST_DIRECTOR__.drainWorldCues():[];for(let _c of _wc){if(_c==="kid_slip"){window.__ST_WORLD__&&window.__ST_WORLD__.kidBridge.startPhase("slip"),w.playHurt()}else if(_c==="kid_save"){window.__ST_WORLD__&&window.__ST_WORLD__.kidBridge.startPhase("save_pull"),w.playHeal()}else if(_c==="kid_undyne_lunge"){window.__ST_WORLD__&&window.__ST_WORLD__.kidBridge.startPhase("undyne_lunge"),w.playHurt()}}})()),`,
    'v62 consume beat-synced director world cues in update()',
  );

  // 28d. Protagonist live facing override & real-time acting overlay (handshake/reach/step_back/emote)
  html = replaceExactCount(
    html,
    `Aa(e,this.playerX,this.playerY,this.facing,this.walkPhase)`,
    `Aa(e,this.playerX,this.playerY,(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.getPlayerFacingOverride&&window.__ST_DIRECTOR__.getPlayerFacingOverride())||this.facing,this.walkPhase)`,
    3,
    'v62 protagonist live facing override in renderOverworld',
  );
  html = replaceOnce(
    html,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.drawActiveActors(e,this.roomId,this.totalTime);`,
    `window.__ST_DIRECTOR__&&(window.__ST_DIRECTOR__.drawActiveActors(e,this.roomId,this.totalTime),window.__ST_DIRECTOR__.drawPlayerActionOverlay&&window.__ST_DIRECTOR__.drawPlayerActionOverlay(e,this.playerX,this.playerY,this.facing,this.totalTime));`,
    'v62 draw protagonist acting overlay in renderOverworld',
  );

  // 28e. Short non-softlocking dialogue beat guard during dramatic physical moments (handshake/fall/jump)
  html = replaceOnce(
    html,
    `if(this.consumePress("confirm")){if(!o){this.dialogueCharCount=t.text.length;return}`,
    `if(this.consumePress("confirm")){if(o&&window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.isDialogueLocked&&window.__ST_DIRECTOR__.isDialogueLocked())return;if(!o){this.dialogueCharCount=t.text.length;window.__ST_EVO_V70__&&window.__ST_EVO_V70__.resetDialogueState();window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.setDialogueTypingState&&window.__ST_DIRECTOR__.setDialogueTypingState(!1);return}`,
    'v62 dialogue beat sync guard on confirm',
  );

  // 28f. Suppress duplicate static NPCs by explicit ID during live scenes
  html = replaceOnce(
    html,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.drawObjectWithFacing(e,l,this.playerX,this.playerY,this.totalTime,this.roomId)`,
    `window.__ST_DIRECTOR__&&((window.__ST_DIRECTOR__.isNpcSuppressed&&window.__ST_DIRECTOR__.isNpcSuppressed(l.id))||window.__ST_DIRECTOR__.drawObjectWithFacing(e,l,this.playerX,this.playerY,this.totalTime,this.roomId))`,
    'v62 suppress static NPCs by explicit id during live scenes',
  );

  // 29. V7.0 — Deep Undertale-Studied Evolution:
  //     (a) Expressive per-character dialogue cadence, punctuation pauses & silent punctuation blips
  //     (b) Overworld corner sliding (no snagging on 16x16 doorways) & optional exploration sprint (X/Shift)
  //     (c) Grounded contact shadow & subtle idle breathing under Frisk (purely visual, zero hitbox drift)
  //     (d) Emotional lighting moods & gentle region/route vignettes + Echo Value whispers
  //     (e) Contextual poetic SAVE point reflection toast
  //     (f) Purely visual battle graze sparks (STRICTLY disabled in Blue Genocide!)
  //     (ZERO changes to Blue Genocide battle, 26 rounds, Turn 16 break, False Mercy or V5.9 dialogues!)

  // 29a. Expressive dialogue typewriter + punctuation pauses + silent punctuation blips
  //      V7.2: Forwards live `speakingActive` to STDirector so speaking mouth/ticks pause on '...' and line completion!
  html = replaceOnce(
    html,
    `if(this.dialogueCharCount<t.text.length&&(this.dialogueCharCount=Math.min(t.text.length,this.dialogueCharCount+e*42),this.voiceTick+=e,this.voiceTick>.055&&(this.voiceTick=0,w.playVoiceBlip(t.voice??"narrator")),this.consumePress("cancel"))){`,
    `if(this.dialogueCharCount>=t.text.length){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.setDialogueTypingState&&window.__ST_DIRECTOR__.setDialogueTypingState(!1)}if(this.dialogueCharCount<t.text.length&&((()=>{if(window.__ST_EVO_V70__){let _vc=window.__ST_EVO_V70__.stepDialogue(t.text,this.dialogueCharCount,this.voiceTick,e,t.voice??"narrator");this.dialogueCharCount=_vc.nextCharCount,this.voiceTick=_vc.nextVoiceTick,_vc.shouldPlayBlip&&w.playVoiceBlip(t.voice??"narrator"),window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.setDialogueTypingState&&window.__ST_DIRECTOR__.setDialogueTypingState(_vc.speakingActive)}else{this.dialogueCharCount=Math.min(t.text.length,this.dialogueCharCount+e*42),this.voiceTick+=e,this.voiceTick>.055&&(this.voiceTick=0,w.playVoiceBlip(t.voice??"narrator")),window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.setDialogueTypingState&&window.__ST_DIRECTOR__.setDialogueTypingState(this.dialogueCharCount<t.text.length)}})(),this.consumePress("cancel"))){window.__ST_EVO_V70__&&window.__ST_EVO_V70__.resetDialogueState();window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.setDialogueTypingState&&window.__ST_DIRECTOR__.setDialogueTypingState(!1);`,
    'v70 expressive dialogue cadence & silent punctuation blips',
  );

  // 29b. Overworld corner sliding + optional exploration sprint (holding cancel X/Shift while moving)
  html = replaceOnce(
    html,
    `let _v60px=this.playerX,_v60py=this.playerY,l=this.playerX+n*s*e;La(t,this.flags,l+2,this.playerY+6,12,9)||(this.playerX=l);let f=this.playerY+r*s*e;if(La(t,this.flags,this.playerX+2,f+6,12,9)||(this.playerY=f),`,
    `let _v70run=this.mode==="overworld"&&!this.storyEncounter&&this.isHeld("cancel")?1.36:1,_v60px=this.playerX,_v60py=this.playerY,_v70sx=n*s*_v70run*e,_v70sy=r*s*_v70run*e,l=this.playerX+_v70sx;if(!La(t,this.flags,l+2,this.playerY+6,12,9))this.playerX=l;else if(window.__ST_EVO_V70__&&Math.abs(r)<.1){let _sl=window.__ST_EVO_V70__.computeCornerSlide(this.playerX,this.playerY,_v70sx,0,(_x,_y)=>La(t,this.flags,_x+2,_y+6,12,9));_sl.slid&&(this.playerY+=_sl.dy)}let f=this.playerY+_v70sy;if(!La(t,this.flags,this.playerX+2,f+6,12,9))this.playerY=f;else if(window.__ST_EVO_V70__&&Math.abs(n)<.1){let _sl=window.__ST_EVO_V70__.computeCornerSlide(this.playerX,this.playerY,0,_v70sy,(_x,_y)=>La(t,this.flags,_x+2,_y+6,12,9));_sl.slid&&(this.playerX+=_sl.dx)}if(`,
    'v70 overworld corner sliding & optional sprint',
  );
  // Close the `if(` cleanly by replacing the original matching continuation right after onPlayerStep
  html = replaceOnce(
    html,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onPlayerStep(this.roomId,this.playerX,this.playerY,Math.hypot(this.playerX-_v60px,this.playerY-_v60py),w.ctx,w.muted,w.sfxVolume),this.walkPhase+=e,`,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onPlayerStep(this.roomId,this.playerX,this.playerY,Math.hypot(this.playerX-_v60px,this.playerY-_v60py),w.ctx,w.muted,w.sfxVolume),this.walkPhase+=e*_v70run,`,
    'v70 scale walkPhase cleanly with sprint',
  );
  // Note: restore the original `if(` structure cleanly so JS syntax stays 100% valid
  html = replaceOnce(
    html,
    `if(window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onPlayerStep(this.roomId,this.playerX,this.playerY,Math.hypot(this.playerX-_v60px,this.playerY-_v60py),w.ctx,w.muted,w.sfxVolume),this.walkPhase+=e*_v70run,`,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onPlayerStep(this.roomId,this.playerX,this.playerY,Math.hypot(this.playerX-_v60px,this.playerY-_v60py),w.ctx,w.muted,w.sfxVolume),this.walkPhase+=e*_v70run;if(`,
    'v70 preserve if() block boundary around crate push',
  );

  // 29c. Ground contact shadow + subtle idle breathing on Frisk draw calls (visual only)
  html = replaceExactCount(
    html,
    `Aa(e,this.playerX,this.playerY,(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.getPlayerFacingOverride&&window.__ST_DIRECTOR__.getPlayerFacingOverride())||this.facing,this.walkPhase)`,
    `(window.__ST_EVO_V70__&&window.__ST_EVO_V70__.drawPlayerGrounding(e,this.playerX,this.playerY,this.mode==="overworld"&&(this.getMoveAxis().x!==0||this.getMoveAxis().y!==0)),Aa(e,this.playerX,this.playerY+(window.__ST_EVO_V70__?window.__ST_EVO_V70__.computeIdleBreathY(this.totalTime,this.getMoveAxis().x!==0||this.getMoveAxis().y!==0):0),(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.getPlayerFacingOverride&&window.__ST_DIRECTOR__.getPlayerFacingOverride())||this.facing,this.walkPhase))`,
    3,
    'v70 player ground contact shadow & idle breathing',
  );

  // 29d. Emotional lighting moods, Echo Value whispers & contextual SAVE toast
  html = replaceOnce(
    html,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onRoomChange(_prevRm,e,w.ctx,w.muted,w.sfxVolume,this.rooms[e]?.name),`,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.onRoomChange(_prevRm,e,w.ctx,w.muted,w.sfxVolume,this.rooms[e]?.name),window.__ST_EVO_V70__&&window.__ST_EVO_V70__.onRoomChange(e,z(this.flags)),`,
    'v70 Echo Value whisper check on room transition',
  );
  html = replaceOnce(
    html,
    `case"save_game":this.stats.hp=Math.max(this.stats.hp,this.stats.maxHp),this.saveNow(),w.playSave(),this.emitSnapshot();break;`,
    `case"save_game":this.stats.hp=Math.max(this.stats.hp,this.stats.maxHp),this.saveNow(),w.playSave(),window.__ST_EVO_V70__&&window.__ST_EVO_V70__.onSaveGame(this.roomId,z(this.flags),Number(window.__ST_TIMELINE__?.getState?.()?.resetCount??0)),this.emitSnapshot();break;`,
    'v70 contextual poetic SAVE reflection toast',
  );
  html = replaceOnce(
    html,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.renderWorldOverlay(e,this.roomId,r,s,z(this.flags)==="genocide",null,this.mode,this.totalTime),`,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.renderWorldOverlay(e,this.roomId,r,s,z(this.flags)==="genocide",null,this.mode,this.totalTime),window.__ST_EVO_V70__&&window.__ST_EVO_V70__.renderWorldMood(e,this.roomId,z(this.flags),this.totalTime,this.mode==="overworld"),`,
    'v70 emotional lighting vignette, whisper banner & save toast',
  );

  // 29e. Tick world toasts & purely visual battle graze sparks (STRICTLY excluded from Blue Genocide!)
  html = replaceOnce(
    html,
    `window.__ST_EVO_V60__&&(window.__ST_EVO_V60__.tickWorld(e,this.roomId,this.mode,w.ctx,w.muted,w.musicVolume,!!(this.roomId.startsWith("true_lab_")&&!this.flags.trueLabPowerRestored)),this.mode==="battle"&&this.battle?window.__ST_EVO_V60__.tickBattle(e,this.battle.enemyId,z(this.flags)==="genocide",this.stats.hp,this.battle.enemyHp,this.battle.blueSoul?this.battle.blueSoul.x:this.battle.soulX,this.battle.blueSoul?this.battle.blueSoul.y:this.battle.soulY,w.ctx,w.muted,w.sfxVolume):window.__ST_EVO_V60__.onBattleExit()),`,
    `window.__ST_EVO_V60__&&(window.__ST_EVO_V60__.tickWorld(e,this.roomId,this.mode,w.ctx,w.muted,w.musicVolume,!!(this.roomId.startsWith("true_lab_")&&!this.flags.trueLabPowerRestored)),this.mode==="battle"&&this.battle?window.__ST_EVO_V60__.tickBattle(e,this.battle.enemyId,z(this.flags)==="genocide",this.stats.hp,this.battle.enemyHp,this.battle.blueSoul?this.battle.blueSoul.x:this.battle.soulX,this.battle.blueSoul?this.battle.blueSoul.y:this.battle.soulY,w.ctx,w.muted,w.sfxVolume):window.__ST_EVO_V60__.onBattleExit()),window.__ST_EVO_V70__&&(window.__ST_EVO_V70__.tickWorld(e),this.mode==="battle"&&this.battle&&this.battle.subPhase==="dodge"?window.__ST_EVO_V70__.tickBattleGraze(e,this.battle.enemyId,z(this.flags),this.battle.soulX,this.battle.soulY,this.battle.bullets||[],w.ctx,w.muted,w.sfxVolume):window.__ST_EVO_V70__.clearBattleGraze()),`,
    'v70 world toast tick & non-invasive battle graze sparks',
  );
  html = replaceOnce(
    html,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.renderBattleOverlay(e);`,
    `window.__ST_EVO_V60__&&window.__ST_EVO_V60__.renderBattleOverlay(e);window.__ST_EVO_V70__&&window.__ST_EVO_V70__.renderBattleGraze(e);`,
    'v70 render battle graze sparks overlay',
  );

  // 29f. Re-roll Echo Value on full startNewGame reset & clear STDirector cleanly (V7.0.1)
  html = replaceOnce(
    html,
    `window.__ST_EVO_V60__&&(window.__ST_EVO_V60__.reset(),window.__ST_EVO_V60__.onRoomChange("",this.roomId,w.ctx,w.muted,w.sfxVolume,this.rooms[this.roomId]?.name)),`,
    `window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.clearAll(),window.__ST_EVO_V60__&&(window.__ST_EVO_V60__.reset(),window.__ST_EVO_V60__.onRoomChange("",this.roomId,w.ctx,w.muted,w.sfxVolume,this.rooms[this.roomId]?.name)),window.__ST_EVO_V70__&&(window.__ST_EVO_V70__.onFullReset(),window.__ST_EVO_V70__.onRoomChange(this.roomId,z(this.flags))),`,
    'v701 clear STDirector + v70 echo value reroll on startNewGame',
  );

  // 30. V7.0.3 — Save Recovery, Throne Room Checkpoint Protection & Responsive Ending Screen
  // 30a. Sync backup & throne_room checkpoint whenever saveNow() persists a valid save
  html = replaceOnce(
    html,
    `Zh(this.activeSlot,e)}persistUndyneRetryFlag(e){`,
    `Zh(this.activeSlot,e),window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.onSavePersisted(e)}persistUndyneRetryFlag(e){`,
    'v703 backup & throne_room checkpoint sync on saveNow()',
  );

  // 30b. Keep eb() legacy mirror writes in sync with backup (non-destructive to other slots)
  html = replaceOnce(
    html,
    `function eb(a){typeof window>"u"||!window.localStorage||window.localStorage.setItem(Yr,A3(a))}`,
    `function eb(a){typeof window>"u"||!window.localStorage||(window.localStorage.setItem(Yr,A3(a)),window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.onSavePersisted(a))}`,
    'v703 backup sync on eb()',
  );

  // 30c. Fix hasSave/saveSummary desync between Zr() (legacy mirror) and Ri(this.activeSlot) + backups
  html = replaceOnce(
    html,
    `getSnapshot(){let e=Zr(),t=e?Ph(e.stats,{...Qa(),...e.flags}):null,`,
    `getSnapshot(){let e=Ri(this.activeSlot)||Zr()||(window.__ST_SAVE_V703__?window.__ST_SAVE_V703__.findBestSave(this.activeSlot)?.save??null:null),t=e?Ph(e.stats,{...Qa(),...e.flags}):null,`,
    'v703 unified hasSave/saveSummary lookup in getSnapshot()',
  );

  // 30d. Recover valid checkpoint non-destructively when continueGame() finds missing/corrupted active slot
  html = replaceOnce(
    html,
    `continueGame(){let e=Ri(this.activeSlot);return e?(w.unlock(),this.loadFromSave(e),this.emitSnapshot(),!0):!1}`,
    `continueGame(){let e=Ri(this.activeSlot);if(!e&&window.__ST_SAVE_V703__){let _rec=window.__ST_SAVE_V703__.findBestSave(this.activeSlot);_rec&&_rec.save&&(e={..._rec.save,slotId:_rec.save.slotId??this.activeSlot,memory:jh(_rec.save,_rec.save.slotId??this.activeSlot),version:fn})}return e?(w.unlock(),this.loadFromSave(e),this.emitSnapshot(),!0):!1}`,
    'v703 non-destructive checkpoint fallback in continueGame()',
  );

  // 30e. Do not swallow Arrow/Space scroll keys while the ending screen (chapter_end) is open
  html = replaceOnce(
    html,
    `let T=document.body.dataset.mode;if((["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","Tab"].includes(S.code)||T!=="title"&&(S.code==="Enter"||S.code==="Backspace"))&&S.preventDefault(),`,
    `let T=document.body.dataset.mode;if(T==="chapter_end")return;if((["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","Tab"].includes(S.code)||T!=="title"&&(S.code==="Enter"||S.code==="Backspace"))&&S.preventDefault(),`,
    'v703 allow native scrolling keys inside chapter_end dialog',
  );

  // 30f. Responsive, viewport-capped, vertically scrollable chapter_end overlay with fixed action bar
  html = replaceOnce(
    html,
    `return(0,j.jsx)("div",{className:"fixed inset-0 z-30 flex items-center justify-center bg-[#08060c] px-4",role:"dialog","aria-modal":"true","aria-label":f?"Shatteredtale Conclu\\xEDdo":p?"Ato 4 Conclu\\xEDdo":m?"Ato 3 Conclu\\xEDdo":h?"Ato 2 Conclu\\xEDdo":"Cap\\xEDtulo 1 Conclu\\xEDdo",children:(0,j.jsxs)("div",{className:\`w-full max-w-lg border-2 p-7 text-center \${f?g==="true_pacifist"?"border-yellow-400/80 bg-[#14101f]":g==="genocide"?"border-red-600/80 bg-[#12060a]":"border-cyan-400/80 bg-[#0b131f]":"border-cyan-400/80 bg-[#0b131f]"}\`,children:[`,
    `return(0,j.jsx)("div",{className:"st-ending-overlay fixed inset-0 z-30 flex items-center justify-center overflow-y-auto overscroll-contain bg-[#08060c] p-2 sm:p-4",role:"dialog","aria-modal":"true","aria-label":f?"Shatteredtale Conclu\\xEDdo":p?"Ato 4 Conclu\\xEDdo":m?"Ato 3 Conclu\\xEDdo":h?"Ato 2 Conclu\\xEDdo":"Cap\\xEDtulo 1 Conclu\\xEDdo",onWheel:e=>e.stopPropagation(),onTouchStart:e=>e.stopPropagation(),onTouchMove:e=>e.stopPropagation(),onPointerDown:e=>e.stopPropagation(),onKeyDown:e=>e.stopPropagation(),children:(0,j.jsxs)("div",{className:\`st-ending-card my-auto flex max-h-[calc(100dvh-16px)] w-full max-w-lg flex-col overflow-hidden border-2 text-center sm:max-h-[calc(100dvh-32px)] \${f?g==="true_pacifist"?"border-yellow-400/80 bg-[#14101f]":g==="genocide"?"border-red-600/80 bg-[#12060a]":"border-cyan-400/80 bg-[#0b131f]":"border-cyan-400/80 bg-[#0b131f]"}\`,children:[(0,j.jsxs)("div",{className:"st-ending-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6",style:{WebkitOverflowScrolling:"touch",touchAction:"pan-y"},children:[`,
    'v703 responsive scrollable chapter_end outer + content container',
  );
  html = replaceOnce(
    html,
    `:_3(l.playTimeSeconds)})]})]}),(0,j.jsxs)("div",{className:"mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center",children:[a.hasSave&&(0,j.jsx)("button",{type:"button","data-start":"true",onClick:d,className:"cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-4 py-2.5 font-pixel text-xs text-yellow-300 hover:bg-yellow-400/15",children:"Carregar \\xDAltimo Save"}),(0,j.jsx)("button",{type:"button",onClick:u,className:"cursor-pointer border border-purple-400 bg-[#140d1f] px-4 py-2.5 font-pixel text-xs text-purple-200 hover:bg-purple-400/15",children:"Jogar Novamente"}),(0,j.jsx)("button",{type:"button",onClick:s,className:"cursor-pointer border border-stone-600 bg-[#120c1a] px-4 py-2.5 font-pixel text-xs text-stone-300 hover:border-white",children:"T\\xEDtulo"})]})]})})`,
    `:_3(l.playTimeSeconds)})]})]})]}),(0,j.jsxs)("div",{className:"st-ending-actions shrink-0 border-t border-white/15 bg-black/40 p-2.5 sm:p-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3",children:[a.hasSave&&(0,j.jsx)("button",{type:"button","data-start":"true",onClick:d,className:"st-ending-btn min-h-[40px] w-full cursor-pointer border-2 border-yellow-400 bg-[#170f21] px-3 py-2 font-pixel text-[11px] text-yellow-300 hover:bg-yellow-400/15 sm:w-auto sm:px-4 sm:py-2.5 sm:text-xs",children:"Carregar \\xDAltimo Save"}),(0,j.jsx)("button",{type:"button",onClick:u,className:"st-ending-btn min-h-[40px] w-full cursor-pointer border border-purple-400 bg-[#140d1f] px-3 py-2 font-pixel text-[11px] text-purple-200 hover:bg-purple-400/15 sm:w-auto sm:px-4 sm:py-2.5 sm:text-xs",children:"Jogar Novamente"}),(0,j.jsx)("button",{type:"button",onClick:s,className:"st-ending-btn min-h-[40px] w-full cursor-pointer border border-stone-600 bg-[#120c1a] px-3 py-2 font-pixel text-[11px] text-stone-300 hover:border-white sm:w-auto sm:px-4 sm:py-2.5 sm:text-xs",children:"T\\xEDtulo"})]})]})})`,
    'v703 fixed touch-friendly chapter_end action bar',
  );

  // 30g. Add non-destructive loadSaveByKey(key) method on game engine for the Slots / Recuperar Save picker
  html = replaceOnce(
    html,
    `getActiveSaveSlotId(){return this.activeSlot}`,
    `loadSaveByKey(e){if(!window.__ST_SAVE_V703__)return!1;let _s=window.__ST_SAVE_V703__.loadFromKey(e);if(!_s)return!1;let _sl=e.endsWith("_slot_1")?"slot_1":e.endsWith("_slot_2")?"slot_2":e.endsWith("_slot_3")?"slot_3":(_s.slotId==="slot_1"||_s.slotId==="slot_2"||_s.slotId==="slot_3"?_s.slotId:this.activeSlot),_hyd={..._s,slotId:_sl,memory:jh(_s,_sl),version:fn};return w.unlock(),this.activeSlot=_sl,Xh(_sl),this.loadFromSave(_hyd),this.emitSnapshot(),!0}getActiveSaveSlotId(){return this.activeSlot}`,
    'v703 loadSaveByKey() method on engine',
  );

  // 30h. Bind window.__ST_SAVE_V703__ to active engine instance and guard global keydown while modal is open
  html = replaceOnce(
    html,
    `let h=new zd(S=>{o(S)});e.current=h,`,
    `let h=new zd(S=>{o(S)});e.current=h,window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.bindEngine({getActiveSlot:()=>h.getActiveSaveSlotId(),loadByKey:k=>{let _ok=h.loadSaveByKey(k);return _ok&&a.current?.focus(),_ok},getRoomName:id=>h.rooms?.[id]?.name}),`,
    'v703 bindEngine on boot',
  );
  html = replaceOnce(
    html,
    `let T=document.body.dataset.mode;if(T==="chapter_end")return;`,
    `if(document.getElementById("st-slot-picker-modal"))return;let T=document.body.dataset.mode;if(T==="chapter_end")return;`,
    'v703 pause global keydown while slot picker modal is open',
  );

  // 30i. Visible "Slots / Recuperar Save" button in Pause Menu
  html = replaceOnce(
    html,
    `c&&(0,j.jsx)("button",{type:"button",onClick:c,className:"cursor-pointer border border-cyan-500/40 bg-[#0d1420] px-4 py-2 text-[11px] text-cyan-300 hover:border-cyan-300",children:"Mem\\xF3ria Narrativa (Dev)"}),`,
    `(typeof window<"u"&&window.__ST_SAVE_V703__)&&(0,j.jsx)("button",{type:"button",onClick:()=>window.__ST_SAVE_V703__.openSlotPicker(),className:"cursor-pointer border border-yellow-400/80 bg-[#1a1226] px-4 py-2.5 text-xs font-pixel text-yellow-300 hover:bg-yellow-400/15",children:"Slots / Recuperar Save"}),c&&(0,j.jsx)("button",{type:"button",onClick:c,className:"cursor-pointer border border-cyan-500/40 bg-[#0d1420] px-4 py-2 text-[11px] text-cyan-300 hover:border-cyan-300",children:"Mem\\xF3ria Narrativa (Dev)"}),`,
    'v703 Slots / Recuperar Save button in Pause Menu',
  );

  // 30j. Visible "Slots / Saves" button on Title Screen (both hasSave and !hasSave branches!)
  html = replaceOnce(
    html,
    `onClick:()=>setCfgOpen(v=>!v),className:"min-w-[152px] cursor-pointer border-2 border-stone-500 bg-[#120c1a]/90 px-4 py-2.5 font-pixel text-xs text-stone-200 transition-colors hover:border-cyan-300 hover:text-cyan-200 whitespace-nowrap",children:"Configura\\xE7\\xF5es"})`,
    `onClick:()=>setCfgOpen(v=>!v),className:"min-w-[152px] cursor-pointer border-2 border-stone-500 bg-[#120c1a]/90 px-4 py-2.5 font-pixel text-xs text-stone-200 transition-colors hover:border-cyan-300 hover:text-cyan-200 whitespace-nowrap",children:"Configura\\xE7\\xF5es"}),(0,ee.jsx)("button",{type:"button",onClick:()=>window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.openSlotPicker(),className:"min-w-[152px] cursor-pointer border-2 border-yellow-400/80 bg-[#1a1226]/90 px-4 py-2.5 font-pixel text-xs text-yellow-300 transition-colors hover:bg-yellow-400/15 whitespace-nowrap",children:"Slots / Saves"})`,
    'v703 Slots / Saves button on Title Screen (hasSave branch)',
  );
  html = replaceOnce(
    html,
    `onClick:()=>setCfgOpen(v=>!v),className:"min-w-[152px] cursor-pointer border-2 border-stone-500 bg-[#120c1a]/90 px-4 py-3 font-pixel text-xs text-stone-200 transition-colors hover:border-cyan-300 hover:text-cyan-200 whitespace-nowrap",children:"Configura\\xE7\\xF5es"})`,
    `onClick:()=>setCfgOpen(v=>!v),className:"min-w-[152px] cursor-pointer border-2 border-stone-500 bg-[#120c1a]/90 px-4 py-3 font-pixel text-xs text-stone-200 transition-colors hover:border-cyan-300 hover:text-cyan-200 whitespace-nowrap",children:"Configura\\xE7\\xF5es"}),(0,ee.jsx)("button",{type:"button",onClick:()=>window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.openSlotPicker(),className:"min-w-[152px] cursor-pointer border-2 border-yellow-400/80 bg-[#1a1226]/90 px-4 py-3 font-pixel text-xs text-yellow-300 transition-colors hover:bg-yellow-400/15 whitespace-nowrap",children:"Slots / Saves"})`,
    'v703 Slots / Saves button on Title Screen (!hasSave branch)',
  );

  // 31. V7.1 — Integridade Definitiva de Saves, Desduplicação Flowey/Director & Polimento Mobile/Áudio
  // 31a. Route Zh(slotId, save) through verified write + pre-backup + silent-downgrade guard
  html = replaceOnce(
    html,
    `function Zh(a,e){let t=Zu();if(!t)return;let o={...e,version:fn,slotId:a},n=JSON.stringify(o);t.setItem(db(a),n),a===Yh()&&t.setItem(Yr,n)}`,
    `function Zh(a,e){let t=Zu();if(!t)return;let o={...e,version:fn,slotId:a};if(window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.guardAutoSave){window.__ST_SAVE_V703__.guardAutoSave(a,o,db(a));return}try{let n=JSON.stringify(o);t.setItem(db(a),n),a===Yh()&&t.setItem(Yr,n)}catch{}}`,
    'v71 guarded write + silent-downgrade block in Zh()',
  );

  // 31b. Route eb(save) legacy mirror writes through verified write + silent-downgrade guard
  html = replaceOnce(
    html,
    `function eb(a){typeof window>"u"||!window.localStorage||(window.localStorage.setItem(Yr,A3(a)),window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.onSavePersisted(a))}`,
    `function eb(a){if(typeof window>"u"||!window.localStorage)return;if(window.__ST_SAVE_V703__&&window.__ST_SAVE_V703__.guardAutoSave){window.__ST_SAVE_V703__.guardAutoSave(Yh(),a,Yr);return}try{window.localStorage.setItem(Yr,A3(a))}catch{}}`,
    'v71 guarded write + silent-downgrade block in eb()',
  );

  // 31c. On reveal_toriel_rescue, release any lingering Flowey actor & claim exclusive overlay ownership
  html = replaceOnce(
    html,
    `case"reveal_toriel_rescue":this.floweyPostBattleHidden=!0,this.torielFireballTimer=1.05,w.playAttackSlash();break;`,
    `case"reveal_toriel_rescue":this.floweyPostBattleHidden=!0,this.torielFireballTimer=1.05,window.__ST_DIRECTOR__&&(window.__ST_DIRECTOR__.releaseCharacter&&window.__ST_DIRECTOR__.releaseCharacter("flowey",this.roomId,"flowey_npc"),window.__ST_DIRECTOR__.setOverlayOwnedChars&&window.__ST_DIRECTOR__.setOverlayOwnedChars(this.roomId,["flowey","toriel"])),w.playAttackSlash();break;`,
    'v71 release Flowey actor & claim overlay ownership on reveal_toriel_rescue',
  );

  // 31d. Release overlay ownership cleanly when torielFireballTimer completes
  html = replaceOnce(
    html,
    `this.torielFireballTimer>0&&(this.torielFireballTimer=Math.max(0,this.torielFireballTimer-e)),`,
    `this.torielFireballTimer>0&&(this.torielFireballTimer=Math.max(0,this.torielFireballTimer-e),this.torielFireballTimer===0&&window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.setOverlayOwnedChars&&window.__ST_DIRECTOR__.setOverlayOwnedChars(this.roomId,[])),`,
    'v71 release overlay ownership when torielFireballTimer ends',
  );

  // 31e. Suppress static flowey_npc in renderOverworld() while Toriel rescue fireball overlay runs
  html = replaceOnce(
    html,
    `this.surpriseOverlayTimer>0&&this.surpriseOverlayKind==="brothers_bridge"&&(l.id==="blue_bridge_npc"||l.id==="zack_bridge_npc")`,
    `(this.torielFireballTimer>0&&l.sprite==="flowey")||(this.surpriseOverlayTimer>0&&this.surpriseOverlayKind==="brothers_bridge"&&(l.id==="blue_bridge_npc"||l.id==="zack_bridge_npc"))`,
    'v71 suppress static flowey_npc during toriel rescue fireball overlay',
  );

  // 31f. Suppress hardcoded Flowey draw during torielFireballTimer
  html = replaceOnce(
    html,
    `this.roomId==="ruins_flowey"&&this.mode==="dialogue"&&this.activeDialogueEventId==="flowey_after_tutorial_rescue"&&!this.floweyPostBattleHidden&&!this.flags.torielMet`,
    `this.roomId==="ruins_flowey"&&this.mode==="dialogue"&&this.activeDialogueEventId==="flowey_after_tutorial_rescue"&&!this.floweyPostBattleHidden&&!this.flags.torielMet&&this.torielFireballTimer<=0`,
    'v71 suppress hardcoded Flowey draw during toriel rescue fireball overlay',
  );

  // 31g. Guard hlBlueWalkActive Grillby draw against active STDirector Blue actor duplication
  html = replaceOnce(
    html,
    `if(this.flags.hlBlueWalkActive&&this.roomId==="snowdin_grillbys"&&sp(e,this.hlBlueWalkX+8,this.hlBlueWalkY+18,this.hlBlueWalkFacing,this.hlBlueWalkPhase,this.totalTime),`,
    `if(this.flags.hlBlueWalkActive&&this.roomId==="snowdin_grillbys"&&!(window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.hasActiveActor&&window.__ST_DIRECTOR__.hasActiveActor("blue",this.roomId))&&sp(e,this.hlBlueWalkX+8,this.hlBlueWalkY+18,this.hlBlueWalkFacing,this.hlBlueWalkPhase,this.totalTime),`,
    'v71 deduplicate hlBlueWalkActive Blue sprite against STDirector',
  );

  // 31h. End active directed scene when entering any battle so holdOnEnd actors never linger behind battles
  html = replaceOnce(
    html,
    `startBattle(e,t){let o=br[e];this.mode="battle",`,
    `startBattle(e,t){window.__ST_DIRECTOR__&&window.__ST_DIRECTOR__.onSceneEnd&&window.__ST_DIRECTOR__.onSceneEnd();let o=br[e];this.mode="battle",`,
    'v71 end directed scene on startBattle',
  );

  // 31i. Reset torielFireballTimer on startNewGame & returnToTitle, and clear dialogue audio track on returnToTitle
  html = replaceOnce(
    html,
    `this.floweyPostBattleHidden=!1,this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.heldKeys.clear()`,
    `this.floweyPostBattleHidden=!1,this.torielFireballTimer=0,this.alertFlashTimer=0,this.pendingEncounterEnemy=null,this.heldKeys.clear()`,
    'v71 reset torielFireballTimer in startNewGame',
  );
  html = replaceOnce(
    html,
    `returnToTitle(){window.__ST_EVO_V60__&&window.__ST_EVO_V60__.reset();`,
    `returnToTitle(){try{w.clearSceneTrack("dialogue")}catch{}this.torielFireballTimer=0;this.floweyPostBattleHidden=!1;window.__ST_EVO_V60__&&window.__ST_EVO_V60__.reset();`,
    'v71 clean dialogue audio track & timers on returnToTitle',
  );

  // 31j. Clear Reset vs Continue vs Slots labeling + narrow mobile button wrapping + V7.1 title
  html = replaceOnce(
    html,
    `children:"Reset"})`,
    `title:"Cria backup autom\\xE1tico antes de iniciar um novo jogo",children:"Novo Jogo (Reset)"})`,
    'v71 clarify Novo Jogo (Reset) button copy & backup tooltip',
  );
  html = replaceOnce(
    html,
    `<title>Shatteredtale V7.0 — Evolução Profunda</title>`,
    `<title>Shatteredtale V7.1 — Integridade e Polimento</title>`,
    'v71 document title',
  );

  // 32. V7.1.1 — Correção do Encontro Blue Natsuki × Undyne (Terraço Estrelado MTT)
  // 32a. Remove chicken-and-egg lock on blueUndyneBond/alphysDateRecruited inside dn(a)
  //      so any 0-kill Pacifist player who spared Undyne (and didn't kill Zack/Toriel/RG/Muffet)
  //      can recruit Alphys as matchmaker and play the canonical Blue Natsuki × Undyne date.
  html = replaceOnce(
    html,
    `function dn(a){return a.killsCount>0||a.undyneOutcome!=="spared"||a.zackOutcome==="killed"||a.torielOutcome==="killed"||a.rgOutcome==="killed"||a.muffetOutcome==="killed"?!1:a.blueUndyneBond>=1||a.alphysDateRecruited}`,
    `function dn(a){return!(a.killsCount>0||a.undyneOutcome!=="spared"||a.zackOutcome==="killed"||a.torielOutcome==="killed"||a.rgOutcome==="killed"||a.muffetOutcome==="killed")}`,
    'v711 unlock Blue × Undyne date in dn(a) without bond chicken-and-egg lock',
  );

  // 32b. Distinguish undyne_pending from kills/bond in Q8(a)
  html = replaceOnce(
    html,
    `function Q8(a){return a.undyneOutcome==="killed"?"undyne":a.zackOutcome==="killed"?"zack":a.torielOutcome==="killed"?"toriel":a.killsCount>0||a.rgOutcome==="killed"||a.muffetOutcome==="killed"?"kills":"bond"}`,
    `function Q8(a){return a.undyneOutcome==="killed"?"undyne":a.zackOutcome==="killed"?"zack":a.torielOutcome==="killed"?"toriel":a.killsCount>0||a.rgOutcome==="killed"||a.muffetOutcome==="killed"?"kills":a.undyneOutcome!=="spared"?"undyne_pending":"bond"}`,
    'v711 return truthful cancellation reason in Q8(a)',
  );

  // 32c. Give distinct, truthful Alphys dialogue for every Q8(e) reason (NEVER blame kills when killsCount === 0)
  html = replaceOnce(
    html,
    `case"talk_alphys_resort_date":{let n=dn(e);if(e.blueUndyneDateDone)return[{text:"* A-ai meu Deus, voc\\xEA viu o jeito que os dois olharam um pro outro l\\xE1 no terra\\xE7o?! E-eu juro que N\\xC3O anotei tudo em um caderno novo... talvez s\\xF3 alguns rascunhos!",speaker:"Alphys",portrait:"alphys_blush",voice:"alphys"}];if(!n){let r=Q8(e);return r==="undyne"?[{text:"* ...Eu fiquei esperando a liga\\xE7\\xE3o da Undyne desde Waterfall. Os sensores perderam o sinal dela l\\xE1 no pico.",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* Eu ia... eu tinha organizado at\\xE9 umas lanternas no terra\\xE7o caso o Blue aparecesse, sabe? Esquece. N\\xE3o tem clima para nada disso agora.",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]:r==="zack"?[{text:"* ...O Blue n\\xE3o atende nenhuma chamada desde Snowdin, e eu recebi relatos horr\\xEDveis sobre o Zack.",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* N\\xE3o existe encontro nenhum quando algu\\xE9m desapareceu daquele jeito. S\\xF3... siga para o CORE.",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]:[{text:"* A-ah, Frisk... eu cheguei a reservar o Terra\\xE7o Estrelado l\\xE1 em cima para tentar aproximar o Blue e a Undyne...",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* Mas com os relatos de monstros abatidos pelo caminho, os dois est\\xE3o tensos demais. O encontro foi cancelado \\u2014 o clima esfriou totalmente.",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]}return[{text:"* F-Frisk!! Que bom que voc\\xEA chegou no sagu\\xE3o sem ferir ningu\\xE9m! Eu... eu tomei uma decis\\xE3o corajosa!!",speaker:"Alphys",portrait:"alphys_excited",voice:"alphys"},{text:"* A Undyne vive treinando at\\xE9 cair, e o Blue finge que n\\xE3o liga pra nada, mas os dois passam o tempo todo preocupados um com o outro! S\\xF3 falta um empurr\\xE3ozinho!",speaker:"Alphys",portrait:"alphys_blush",voice:"alphys"},{text:"* Suba pela porta norte logo ali atr\\xE1s at\\xE9 o Terra\\xE7o Estrelado MTT! Me ajude a preparar os detalhes para esse encontro acontecer!",speaker:"Alphys",portrait:"alphys_excited",voice:"alphys",onCompleteAction:"recruit_alphys_for_date"}]}`,
    `case"talk_alphys_resort_date":{let n=dn(e);if(e.blueUndyneDateDone)return[{text:"* A-ai meu Deus, voc\\xEA viu o jeito que os dois olharam um pro outro l\\xE1 no terra\\xE7o?! E-eu juro que N\\xC3O anotei tudo em um caderno novo... talvez s\\xF3 alguns rascunhos!",speaker:"Alphys",portrait:"alphys_blush",voice:"alphys"}];if(!n){let r=Q8(e);return r==="undyne"?[{text:"* ...Eu fiquei esperando a liga\\xE7\\xE3o da Undyne desde Waterfall. Os sensores perderam o sinal dela l\\xE1 no pico.",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* Eu ia... eu tinha organizado at\\xE9 umas lanternas no terra\\xE7o caso o Blue aparecesse, sabe? Esquece. N\\xE3o tem clima para nada disso agora.",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]:r==="zack"?[{text:"* ...O Blue n\\xE3o atende nenhuma chamada desde Snowdin, e eu recebi relatos horr\\xEDveis sobre o Zack.",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* N\\xE3o existe encontro nenhum quando algu\\xE9m desapareceu daquele jeito. S\\xF3... siga para o CORE.",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]:r==="toriel"?[{text:"* A-ah, Frisk... eu cheguei a reservar o Terra\\xE7o Estrelado l\\xE1 em cima para o Blue e a Undyne...",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* Mas o sil\\xEAncio vindo das Ru\\xEDnas deixou o Blue e eu muito abalados sobre o que aconteceu com a Toriel. N\\xE3o tem clima para o encontro agora.",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]:r==="undyne_pending"?[{text:"* A-ah, Frisk! Eu reservei o Terra\\xE7o Estrelado l\\xE1 em cima para tentar aproximar o Blue e a Undyne!",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* Mas a Undyne ainda est\\xE1 tensa desde Waterfall e n\\xE3o confirmou a paz com voc\\xEA! Se voc\\xEA conseguir se acertar com ela sem ferir ningu\\xE9m, o encontro acontece!",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]:r==="kills"?[{text:"* A-ah, Frisk... eu cheguei a reservar o Terra\\xE7o Estrelado l\\xE1 em cima para tentar aproximar o Blue e a Undyne...",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* Mas com os relatos de monstros abatidos pelo caminho, os dois est\\xE3o tensos demais. O encontro foi cancelado \\u2014 o clima esfriou totalmente.",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]:[{text:"* E-ei, Frisk! Eu ainda quero preparar o Terra\\xE7o Estrelado para o encontro do Blue e da Undyne!",speaker:"Alphys",portrait:"alphys_nervous",voice:"alphys"},{text:"* Fala com eles de novo e sobe pela porta norte logo ali atr\\xE1s quando quiser come\\xE7ar!",speaker:"Alphys",portrait:"alphys_shy",voice:"alphys"}]}return[{text:"* F-Frisk!! Que bom que voc\\xEA chegou no sagu\\xE3o sem ferir ningu\\xE9m! Eu... eu tomei uma decis\\xE3o corajosa!!",speaker:"Alphys",portrait:"alphys_excited",voice:"alphys"},{text:"* A Undyne vive treinando at\\xE9 cair, e o Blue finge que n\\xE3o liga pra nada, mas os dois passam o tempo todo preocupados um com o outro! S\\xF3 falta um empurr\\xE3ozinho!",speaker:"Alphys",portrait:"alphys_blush",voice:"alphys"},{text:"* Suba pela porta norte logo ali atr\\xE1s at\\xE9 o Terra\\xE7o Estrelado MTT! Me ajude a preparar os detalhes para esse encontro acontecer!",speaker:"Alphys",portrait:"alphys_excited",voice:"alphys",onCompleteAction:"recruit_alphys_for_date"}]}`,
    'v711 truthful dialogue branches for every Q8(e) reason in talk_alphys_resort_date',
  );

  // 32d. Refresh room objects immediately upon recruiting Alphys for the Blue × Undyne date
  //      and clear leftover dialogue state when launching the selected date minigame.
  html = replaceOnce(
    html,
    `case"recruit_alphys_for_date":this.flags.alphysDateRecruited=!0,this.flags.blueUndyneBond=Math.max(this.flags.blueUndyneBond,1);break;`,
    `case"recruit_alphys_for_date":this.flags.alphysDateRecruited=!0,this.flags.blueUndyneBond=Math.max(this.flags.blueUndyneBond,1),this.rooms=M(this.flags);break;`,
    'v711 refresh rooms on recruit_alphys_for_date',
  );
  html = replaceOnce(
    html,
    `case"hl_date_launch_selected_mg":this.mode="overworld",this.flags.datePrepActivity==="spaghetti"?this.hlDatePasta=Sf():this.flags.datePrepActivity==="mettaton"?this.hlDateMettaton=Af():this.hlDateTea=kf();break;`,
    `case"hl_date_launch_selected_mg":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),this.mode="overworld",this.flags.datePrepActivity==="spaghetti"?this.hlDatePasta=Sf():this.flags.datePrepActivity==="mettaton"?this.hlDateMettaton=Af():this.hlDateTea=kf(),this.emitSnapshot();break;`,
    'v711 clear dialogue track/queue cleanly when launching date minigame',
  );

  html = replaceOnce(
    html,
    `<title>Shatteredtale V7.1 — Integridade e Polimento</title>`,
    `<title>Shatteredtale V7.1.2 — Correção Abate Asgore e Pacifista</title>`,
    'v712 document title',
  );

  // 33. V7.1.2 — Correção definitiva do falso "abate" na luta contra Asgore (Rota Neutra -> Pacifista Verdadeira)
  //     Root cause: Asgore destroys the MERCY button in Neutral, forcing HP -> 0 -> resolveBattleVictory("killed"),
  //     which only excluded "dummy" and "napstablook". That falsely bumped killsCount 0 -> 1, logged "asgore_boss"
  //     in killedLog/enemyEncounters, flipped friskUndyneTrust to "betrayed", made Ph() add +12 fake XP (LV 1 -> 2),
  //     locked True Lab / Blue × Undyne date, and made Flowey claim the player killed someone!
  // 33a. Exclude scripted Neutral finale battles from Ci()/ib()/recordEnemyEncounter() kill counters
  html = replaceOnce(
    html,
    `ju=new Set(["dummy","napstablook","flowey_tutorial","amalgamate_endogeny"])`,
    `ju=new Set(["dummy","napstablook","flowey_tutorial","amalgamate_endogeny","asgore_boss","omega_flowey_boss"])`,
    'v712 exclude asgore_boss & omega_flowey_boss from Ci()/recordEnemyEncounter() kill counts',
  );

  // 33b. Exclude asgore_boss, omega_flowey_boss, and flowey_tutorial from killsCount, killedLog, enemyEncounters, and XP reward
  html = replaceOnce(
    html,
    `t.enemyId!=="dummy"&&t.enemyId!=="napstablook"&&(this.flags.killsCount+=1,Ui(this.flags,t.enemyId,"killed"),this.memory.recordEnemyEncounter({enemyId:t.enemyId,outcome:"killed",roomId:this.roomId,flags:this.flags}),`,
    `t.enemyId!=="dummy"&&t.enemyId!=="napstablook"&&t.enemyId!=="asgore_boss"&&t.enemyId!=="omega_flowey_boss"&&t.enemyId!=="flowey_tutorial"&&(this.flags.killsCount+=1,Ui(this.flags,t.enemyId,"killed"),this.memory.recordEnemyEncounter({enemyId:t.enemyId,outcome:"killed",roomId:this.roomId,flags:this.flags}),`,
    'v712 prevent asgore_boss/omega_flowey_boss/flowey_tutorial from incrementing killsCount or marking betrayed',
  );
  html = replaceOnce(
    html,
    `let d=t.enemyId==="napstablook"||t.enemyId==="dummy"?0:`,
    `let d=t.enemyId==="napstablook"||t.enemyId==="dummy"||t.enemyId==="asgore_boss"||t.enemyId==="omega_flowey_boss"||t.enemyId==="flowey_tutorial"?0:`,
    'v712 ensure scripted finale battles always grant 0 XP',
  );

  // 33c. Fix Flowey's after-call dialogue in Fh() so 0-kill players are never accused of hurting/killing anyone
  html = replaceOnce(
    html,
    `if(_>=4)m.push({speaker:"Flowey",portrait:"flowey_wicked",text:"* ...De novo? Voc\\xEA completou esse mesmo ciclo mais uma vez s\\xF3 pra ouvir o que muda no telefone? Ha. Eu nem tenho mais paci\\xEAncia pra explicar o final verdadeiro.",isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"});else if(_>=2)m.push({speaker:"Flowey",portrait:"flowey_hesitant",text:\`* ...J\\xE1 s\\xE3o \${_+1} finais neutros que voc\\xEA v\\xEA. Voc\\xEA gosta mesmo de colecionar consequ\\xEAncias, n\\xE9? Talvez, se parasse de machucar os outros... ou falasse com a Alphys...\`,isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"});else if(_===1)m.push({speaker:"Flowey",portrait:"flowey_hesitant",text:"* Ei. Eu lembro da sua \\xFAltima chamada neutra. Mudou alguma coisa desta vez... mas a Barreira continua inteira. Se quer o final de verdade, tenta um caminho sem mortes.",isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"});else{let b=a.commonKills>0||a.bossKills>0;m.push({speaker:"Flowey",portrait:b?"flowey_wicked":"flowey_hesitant",text:b?"* ...Por que me poupou se voc\\xEA deixou gente pra tr\\xE1s? Que seja. Se quer mesmo um final diferente, tente voltar... sem tirar nenhuma vida.":"* ...Voc\\xEA n\\xE3o machucou quase ningu\\xE9m, e ainda me poupou. Eu... n\\xE3o entendo. Volta e tenta falar mais com a Undyne e a Alphys. Talvez exista algo melhor.",isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"})}`,
    `let _hasKills=a.commonKills>0||a.bossKills>0;if(_>=4)m.push({speaker:"Flowey",portrait:"flowey_wicked",text:"* ...De novo? Voc\\xEA completou esse mesmo ciclo mais uma vez s\\xF3 pra ouvir o que muda no telefone? Ha. Eu nem tenho mais paci\\xEAncia pra explicar o final verdadeiro.",isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"});else if(_>=2)m.push({speaker:"Flowey",portrait:"flowey_hesitant",text:_hasKills?\`* ...J\\xE1 s\\xE3o \${_+1} finais neutros que voc\\xEA v\\xEA. Voc\\xEA gosta mesmo de colecionar consequ\\xEAncias, n\\xE9? Talvez, se parasse de machucar os outros... ou falasse com a Alphys...\`:(\`* ...J\\xE1 s\\xE3o \${_+1} finais neutros sem ferir ningu\\xE9m. Se quer o final de verdade, talvez esteja na hora de falar com o Blue, a Undyne e a Alphys...\`),isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"});else if(_===1)m.push({speaker:"Flowey",portrait:"flowey_hesitant",text:_hasKills?"* Ei. Eu lembro da sua \\xFAltima chamada neutra. Mudou alguma coisa desta vez... mas a Barreira continua inteira. Se quer o final de verdade, tenta um caminho sem mortes.":"* Ei. Voc\\xEA passou por tudo isso de novo sem tirar nenhuma vida... mas a Barreira continua inteira. Volta l\\xE1, aproxima o Blue e a Undyne e conversa com a Alphys!",isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"});else m.push({speaker:"Flowey",portrait:_hasKills?"flowey_wicked":"flowey_hesitant",text:_hasKills?"* ...Por que me poupou se voc\\xEA deixou gente pra tr\\xE1s? Que seja. Se quer mesmo um final diferente, tente voltar... sem tirar nenhuma vida.":"* ...Voc\\xEA n\\xE3o machucou ningu\\xE9m, e ainda me poupou. Eu... n\\xE3o entendo. Volta e tenta falar mais com o Blue, a Undyne e a Alphys. Talvez exista algo melhor.",isFloweyAfterCall:!0,sceneBeat:"flowey_after",accent:"#ffe44d"})`,
    'v712 make Flowey after-call lines truthful when 0 kills occurred',
  );

  // 33d. Automatic, strictly safe save-repair helper for Pacifist saves corrupted solely by the asgore_boss bug
  //      (so players do NOT have to replay the entire campaign to reach True Pacifist!)
  html = replaceOnce(
    html,
    `function dn(a){`,
    `function stRepairSpuriousStoryKills(a,e,t){if(!a)return!1;let o=new Set(["asgore_boss","omega_flowey_boss","flowey_tutorial","dummy","napstablook"]);if((a.killsRuins??0)>0||(a.killsSnowdin??0)>0||(a.killsWaterfall??0)>0||(a.killsHotland??0)>0)return!1;for(let u of["torielOutcome","doggoOutcome","dogsCoupleOutcome","lesserDogOutcome","greaterDogOutcome","zackOutcome","madDummyOutcome","undyneOutcome","rgOutcome","muffetOutcome","mettatonOutcome","wfShyrenOutcome"])if(a[u]==="killed")return!1;let n=(a.killedLog??"").split(",").map(u=>u.trim()).filter(Boolean),r=n.filter(u=>o.has(u));if(n.some(u=>!o.has(u)))return!1;let s=Array.isArray(e?.enemyEncounters)?e.enemyEncounters:[],d=s.filter(u=>u&&u.outcome==="killed");if(d.some(u=>!o.has(u.enemyId)))return!1;let c=Math.max(r.length,d.length);if(c===0)return!1;let l=Number(a.killsCount??0),f=Number(t?.xp??t?.exp??0);if(l>c||f>c*12)return!1;let p=n.filter(u=>!o.has(u));a.killedLog=p.join(","),a.killsCount=0,a.statsExp=0,a.statsLv=1,t&&(t.xp=0,t.lv=1),Array.isArray(e?.enemyEncounters)&&(e.enemyEncounters=s.filter(u=>!(u&&u.outcome==="killed"&&o.has(u.enemyId))));let m=e?.friskUndyneTrust;if(m&&m.stage==="betrayed"){let u=Array.isArray(m.events)?m.events:[],g=u.filter(v=>typeof v!="string"||!v.startsWith("betrayed_by_kill:")||!o.has(v.slice(17).split("@")[0]));g.some(v=>typeof v=="string"&&v.startsWith("betrayed_by_kill:"))||(m.events=g,m.stage=typeof m.trustedAtStep=="number"?"trusted":a.undyneOutcome==="spared"?"spared":"none",delete m.betrayedAtStep,a.friskUndyneTrust=m.stage)}let h=e?.neutralEnding;if(!h&&a.neutralEndingJson)try{h=JSON.parse(a.neutralEndingJson)}catch{}return h&&(Number(h.bossKills??0)>0||Number(h.commonKills??0)===0&&h.id==="neutral_betrayed_undyne")&&(a.neutralEndingId="",a.neutralEndingJson="",e&&(e.neutralEnding=null)),!0}function dn(a){`,
    'v712 add stRepairSpuriousStoryKills pure repair helper',
  );

  // 33e. Run stRepairSpuriousStoryKills automatically inside loadFromSave() before Ph() / sanitizeSaveFlags() / M()
  html = replaceOnce(
    html,
    `this.memory=new hn(t,this.activeSlot),this.memory.restoreLostSoulActsFromJson(this.flags.asrielLostSoulActsJson,this.flags.asrielLostSoulsMask??0),this.memory.syncFromFlags(this.flags,e.roomId),`,
    `this.memory=new hn(t,this.activeSlot);let _stStats=e.stats?{...e.stats}:{...this.stats},_stRepaired=stRepairSpuriousStoryKills(this.flags,this.memory.data,_stStats);this.memory.restoreLostSoulActsFromJson(this.flags.asrielLostSoulActsJson,this.flags.asrielLostSoulsMask??0),this.memory.syncFromFlags(this.flags,e.roomId),_stRepaired&&(window.__ST_V51__&&window.__ST_V51__.sanitizeSaveFlags(this.flags,_stStats),window.__ST_V53__&&window.__ST_V53__.sanitizeFlags(this.flags,_stStats)),`,
    'v712 invoke automatic save repair in loadFromSave() before stats/rooms recompute',
  );
  html = replaceOnce(
    html,
    `this.stats=Ph({...e.stats},this.flags),this.rooms=M(this.flags),`,
    `this.stats=Ph(_stStats,this.flags),this.rooms=M(this.flags),`,
    'v712 feed repaired _stStats into Ph()',
  );
  html = replaceOnce(
    html,
    `this.navHoldDir=null,this.mode="overworld",this.updateRoomMusic()}retryAfterGameOver()`,
    `this.navHoldDir=null,this.mode="overworld",_stRepaired&&this.saveNow(),this.updateRoomMusic()}retryAfterGameOver()`,
    'v712 persist repaired save via guarded saveNow() when corruption was healed',
  );

  fs.writeFileSync(OUT_HTML, html, 'utf8');
  // Preserve ALL prior versioned deliverables (V5.2–V7.1.1) untouched! Write new V7.1.2 standalone HTML.
  const V712_HTML = path.join(ROOT, 'shatteredtale-refined V7.1.2.html');
  fs.writeFileSync(V712_HTML, html, 'utf8');
  console.log(
    `[build-refined-html] Built ${path.relative(ROOT, OUT_HTML)} & ${path.relative(ROOT, V712_HTML)} (${(html.length / 1024).toFixed(1)} KB; visuals ${(visualsBundle.length / 1024).toFixed(1)} KB; director ${(directorBundle.length / 1024).toFixed(1)} KB; battleFx ${(battleFxBundle.length / 1024).toFixed(1)} KB; puzzles ${(puzzlesBundle.length / 1024).toFixed(1)} KB; death ${(deathBundle.length / 1024).toFixed(1)} KB; secretCat ${(secretCatBundle.length / 1024).toFixed(1)} KB; charm ${(charmBundle.length / 1024).toFixed(1)} KB; omegaFlowey ${(omegaBundle.length / 1024).toFixed(1)} KB; timeline ${(timelineBundle.length / 1024).toFixed(1)} KB; chara ${(charaBundle.length / 1024).toFixed(1)} KB; world ${(worldBundle.length / 1024).toFixed(1)} KB; v51 ${(v51Bundle.length / 1024).toFixed(1)} KB; asgore ${(asgoreBundle.length / 1024).toFixed(1)} KB; v53 ${(v53Bundle.length / 1024).toFixed(1)} KB; v55 ${(v55Bundle.length / 1024).toFixed(1)} KB; v56 ${(v56Bundle.length / 1024).toFixed(1)} KB; blueV59 ${(blueV59Bundle.length / 1024).toFixed(1)} KB; evoV61 ${(evoV60Bundle.length / 1024).toFixed(1)} KB; evoV70 ${(evoV70Bundle.length / 1024).toFixed(1)} KB; saveV71 ${(saveV703Bundle.length / 1024).toFixed(1)} KB)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
