import assert from 'node:assert/strict';
import {
  computeCornerSlide,
  computeIdleBreathY,
  computePunctuationPause,
  getVoiceCadence,
  isSpeakableChar,
  STEvolutionV70,
  stepDialogueCadence,
} from './index';
import { findEchoEventForRoom, rollEchoValue } from './echoValue';
import { buildSaveReflection, detectAndSpawnGraze, getLightingMood } from './worldPolish';
import type { EvoV70State } from './types';

function makeFreshState(echoValue = 66): EvoV70State {
  return {
    echoValue,
    echoWhisperShownFor: {},
    dialoguePauseTimer: 0,
    dialogueLastCharIdx: -1,
    lastVoiceChar: '',
    speakingNow: false,
    runActive: false,
    grazeSparks: [],
    grazeCooldown: 0,
    grazeCount: 0,
    saveToast: null,
    whisperBanner: null,
    silenceFade: 0,
    lastRoomId: '',
  };
}

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

console.log('evolutionV70 test suite');

test('character cadences differ meaningfully (gaster slow < blue < narrator < zack < kid)', () => {
  assert.ok(getVoiceCadence('gaster').charsPerSec < getVoiceCadence('blue').charsPerSec);
  assert.ok(getVoiceCadence('blue').charsPerSec < getVoiceCadence('narrator').charsPerSec);
  assert.ok(getVoiceCadence('narrator').charsPerSec < getVoiceCadence('zack').charsPerSec);
  assert.ok(getVoiceCadence('zack').charsPerSec < getVoiceCadence('kid').charsPerSec);
  assert.equal(getVoiceCadence('unknown_voice').charsPerSec, getVoiceCadence('narrator').charsPerSec);
});

test('isSpeakableChar skips spaces, punctuation, dashes, and asterisks', () => {
  assert.equal(isSpeakableChar('A'), true);
  assert.equal(isSpeakableChar('é'), true);
  assert.equal(isSpeakableChar('7'), true);
  assert.equal(isSpeakableChar(' '), false);
  assert.equal(isSpeakableChar(','), false);
  assert.equal(isSpeakableChar('.'), false);
  assert.equal(isSpeakableChar('!'), false);
  assert.equal(isSpeakableChar('—'), false);
  assert.equal(isSpeakableChar('*'), false);
});

test('computePunctuationPause pauses longer on period/ellipsis than comma', () => {
  const comma = computePunctuationPause('Olá, tudo bem.', 3);
  const period = computePunctuationPause('Olá. Tudo bem?', 3);
  const ellipsisEnd = computePunctuationPause('Espera... não!', 8);
  assert.ok(comma > 0.08);
  assert.ok(period > comma);
  assert.ok(ellipsisEnd > period);
  assert.equal(computePunctuationPause('Olá', 1), 0);
});

test('stepDialogueCadence pauses cleanly at punctuation and emits zero blips on silence/spaces', () => {
  const text = 'Ei... espera, humana!';
  let count = 0;
  let pause = 0;
  let vTick = 0;
  let blips = 0;
  let sawPause = false;
  for (let i = 0; i < 80; i += 1) {
    const r = stepDialogueCadence(text, count, pause, vTick, 0.04, 'blue');
    count = r.nextCharCount;
    pause = r.nextPauseTimer;
    vTick = r.nextVoiceTick;
    if (r.isCurrentlyPaused) sawPause = true;
    if (r.shouldPlayBlip) {
      blips += 1;
      const ch = text[Math.min(text.length - 1, Math.max(0, Math.floor(count) - 1))];
      assert.equal(isSpeakableChar(ch), true, `blip fired on non-speakable char "${ch}"`);
    }
    if (count >= text.length) break;
  }
  assert.ok(sawPause, 'expected at least one punctuation pause');
  assert.ok(blips >= 3, 'expected multiple audible letter blips');
  assert.equal(count, text.length, 'must reach full text without softlocking');
});

test('computeCornerSlide gently nudges around a blocked doorway edge without entering solid tiles', () => {
  // Solid wall across x >= 20 except a doorway gap at y in [10, 18]
  const isBlocked = (x: number, y: number) => x >= 20 && !(y >= 10 && y <= 18);
  // Player slightly too low (y=21), trying to walk right into the doorway edge
  const res = computeCornerSlide(19, 21, 1.5, 0, isBlocked, 5, 1.15);
  assert.equal(res.slid, true);
  assert.equal(res.axis, 'y');
  assert.ok(res.dy < 0, 'should nudge upward toward the open gap');
  assert.equal(isBlocked(19, 21 + res.dy), false, 'nudge destination must be walkable');

  // Solid dead wall with no gap nearby -> must NOT slide
  const deadWall = (x: number) => x >= 20;
  const blocked = computeCornerSlide(19, 21, 1.5, 0, deadWall, 5, 1.15);
  assert.equal(blocked.slid, false);
  assert.equal(blocked.dx, 0);
  assert.equal(blocked.dy, 0);
});

test('computeIdleBreathY stays 0 while walking and pulses subtly when idle', () => {
  assert.equal(computeIdleBreathY(0.5, true), 0);
  assert.equal(computeIdleBreathY(1.2, true), 0);
  const idleVals = [0, 0.3, 0.6, 0.9, 1.2, 1.5].map((t) => computeIdleBreathY(t, false));
  assert.ok(idleVals.some((v) => v < 0), 'expected subtle upward breath frame');
  assert.ok(idleVals.some((v) => v === 0), 'expected rest frame');
});

test('rollEchoValue is bounded [1, 100] and findEchoEventForRoom matches Gaster echo band', () => {
  for (let i = 0; i < 40; i += 1) {
    const val = rollEchoValue(i * 1.37);
    assert.ok(Number.isInteger(val) && val >= 1 && val <= 100);
  }
  const ev = findEchoEventForRoom('waterfall_caverns', 66);
  assert.ok(ev && ev.id === 'echo_gaster_static');
  assert.equal(findEchoEventForRoom('waterfall_caverns', 10), null);
});

test('getLightingMood returns genocide desaturated mood and distinct region moods', () => {
  const home = getLightingMood('toriel_home_living', 'pacifist');
  const wf = getLightingMood('waterfall_caverns', 'pacifist');
  const gen = getLightingMood('snowdin_town', 'genocide');
  assert.notEqual(home.ambientTint, wf.ambientTint);
  assert.equal(gen.vignetteColor, '#160206');
});

test('buildSaveReflection adapts to route, region, and resetCount', () => {
  const vila = buildSaveReflection('vila_fds', 'pacifist', 0, 50);
  const gen = buildSaveReflection('snowdin_town', 'genocide', 2, 66);
  const loop = buildSaveReflection('ruins_entrance', 'neutral', 3, 42);
  assert.ok(vila.subtext.includes('Vila FDS'));
  assert.equal(gen.text, 'DETERMINAÇÃO');
  assert.ok(gen.subtext.includes('66'));
  assert.ok(loop.subtext.includes('Linha temporal 4'));
});

test('detectAndSpawnGraze triggers near-miss sparks in normal battles but NEVER in Blue Genocide', () => {
  const bullets = [{ x: 168, y: 150, radius: 3 }];
  const stBlue = makeFreshState();
  const blueHit = detectAndSpawnGraze(stBlue, 'blue_boss', 'genocide', 160, 150, bullets);
  assert.equal(blueHit, false, 'Blue Genocide must stay strictly untouched');
  assert.equal(stBlue.grazeSparks.length, 0);

  const stNorm = makeFreshState();
  const normHit = detectAndSpawnGraze(stNorm, 'toriel_boss', 'pacifist', 160, 150, bullets);
  assert.equal(normHit, true);
  assert.equal(stNorm.grazeSparks.length, 4);
  assert.equal(stNorm.grazeCount, 1);

  // Cooldown suppresses spam immediately after graze
  const spam = detectAndSpawnGraze(stNorm, 'toriel_boss', 'pacifist', 160, 150, bullets);
  assert.equal(spam, false);
});

test('STEvolutionV70 API integrates dialogue reset, full reset, save toast, and stats safely', () => {
  const echo1 = STEvolutionV70.getEchoValue();
  assert.ok(echo1 >= 1 && echo1 <= 100);
  STEvolutionV70.resetDialogueState();
  const step = STEvolutionV70.stepDialogue('Oi!', 0, 0, 0.04, 'toriel');
  assert.ok(step.nextCharCount > 0);
  STEvolutionV70.onSaveGame('vila_fds', 'pacifist', 0);
  STEvolutionV70.tickWorld(0.1);
  const rerolled = STEvolutionV70.onFullReset();
  assert.ok(rerolled >= 1 && rerolled <= 100);
  assert.equal(STEvolutionV70.getStats().grazeCount, 0);
});

console.log(`All ${passed} evolutionV70 tests passed.`);
