import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BLUE_V59_BREAK_ROUND,
  BLUE_V59_CONTINUE_FIGHT_REACTION,
  BLUE_V59_FALSE_MERCY_DEATH_LINES,
  BLUE_V59_FALSE_MERCY_LINES,
  BLUE_V59_TOTAL_ROUNDS,
  BLUE_V59_TURN_16_MONOLOGUE,
  BLUE_V59_TURN_DIALOGUES,
  activateFalseMercyTrap,
  advanceBlueV59Sequence,
  createBlueTrapState,
  createBlueV59State,
  drawBlueTrapOverlay,
  getAllBlueV59TurnNumbers,
  getBlueV59TurnDialogue,
  shouldTriggerTurn16Break,
  startContinueFightReaction,
  startFalseMercySequence,
  startTurn16Break,
  stepBlueTrapState,
} from './index';
import { createDeathSequence, stepDeathSequence } from '../death/deathSequence';

function makeMockCtx() {
  const noop = () => {};
  return {
    save: noop,
    restore: noop,
    translate: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    arc: noop,
    moveTo: noop,
    lineTo: noop,
    stroke: noop,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D;
}

test('1 & 2. All 26 turns have unique non-empty dialogues mapped cleanly to rounds 1..26', () => {
  const nums = getAllBlueV59TurnNumbers();
  assert.equal(nums.length, BLUE_V59_TOTAL_ROUNDS);
  assert.equal(nums[0], 1);
  assert.equal(nums[nums.length - 1], 26);

  const uniqueTexts = new Set<string>();
  for (let r = 1; r <= 26; r++) {
    const entry = getBlueV59TurnDialogue(r);
    assert.ok(entry, `Missing dialogue for turn ${r}`);
    assert.equal(entry.turn, r);
    assert.ok(entry.text.trim().length > 20, `Turn ${r} dialogue too short`);
    assert.ok(!uniqueTexts.has(entry.text), `Duplicate dialogue text on turn ${r}`);
    uniqueTexts.add(entry.text);
  }
  assert.equal(getBlueV59TurnDialogue(0), null);
  assert.equal(getBlueV59TurnDialogue(27), null);
});

test('3. Emotional progression covers resets (1-5), surface days / Snowdin wake-up (6-10), confrontation (11-15), break (16), aftermath (17-26)', () => {
  const early = [1, 2, 3, 4, 5].map((r) => BLUE_V59_TURN_DIALOGUES[r].text).join(' ');
  const midSurface = [6, 7, 8, 9, 10].map((r) => BLUE_V59_TURN_DIALOGUES[r].text).join(' ');
  const personal = [11, 12, 13, 14, 15].map((r) => BLUE_V59_TURN_DIALOGUES[r].text).join(' ');
  const breakLine = BLUE_V59_TURN_DIALOGUES[16].text;
  const aftermath = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26].map((r) => BLUE_V59_TURN_DIALOGUES[r].text).join(' ');

  assert.match(early, /botão|tabuleiro|reprise|antes/i);
  assert.match(midSurface, /superfície/i);
  assert.match(midSurface, /snowdin/i);
  assert.match(personal, /por que você ainda faz isso|estaca zero|apagar tudo/i);
  assert.match(breakLine, /conversa/i);
  assert.match(aftermath, /escolher lutar|fim da linha|superfície/i);
});

test('4 & 5. Turn 16 break triggers strictly ONCE right after Turn 16 completes (16 -> 17), never earlier', () => {
  const st = createBlueV59State();
  assert.equal(st.mercyUnlocked, false);

  for (let r = 0; r < BLUE_V59_BREAK_ROUND; r++) {
    assert.equal(shouldTriggerTurn16Break(st, r, r + 1), false, `Must not trigger on ${r}->${r + 1}`);
  }
  assert.equal(shouldTriggerTurn16Break(st, 16, 17), true);

  const first = startTurn16Break(st, 'judgement');
  assert.equal(first.text, BLUE_V59_TURN_16_MONOLOGUE[0].text);
  assert.equal(st.mercyUnlocked, false, 'MERCY must stay locked during monologue');
  assert.equal(st.prevMusicTrack, 'judgement');
  assert.equal(shouldTriggerTurn16Break(st, 16, 17), false, 'Break must never repeat');

  // Step through entire monologue and confirm all lines show
  const seen: string[] = [first.text];
  let safety = 0;
  while (safety++ < 30) {
    const res = advanceBlueV59Sequence(st);
    if (res.done) {
      assert.equal(res.finishedKind, 'turn16_break');
      break;
    }
    if (res.line) seen.push(res.line.text);
  }
  assert.equal(seen.length, BLUE_V59_TURN_16_MONOLOGUE.length);
  assert.ok(seen.join(' ').includes('superfície'));
  assert.ok(seen.join(' ').includes('snowdin'));
  assert.equal(st.breakDone, true);
  assert.equal(st.mercyUnlocked, true, 'MERCY unlocks ONLY after monologue finishes');
});

test('6, 7 & 8. Choosing FIGHT locks MERCY back, plays continue reaction once, and never resets battle', () => {
  const st = createBlueV59State();
  startTurn16Break(st, 'judgement');
  while (!advanceBlueV59Sequence(st).done) {
    // advance
  }
  assert.equal(st.mercyUnlocked, true);

  const first = startContinueFightReaction(st);
  assert.equal(first.text, BLUE_V59_CONTINUE_FIGHT_REACTION[0].text);
  assert.equal(st.postBreakChoice, 'fight');
  assert.equal(st.mercyUnlocked, false, 'MERCY closes once player chooses FIGHT');

  let linesSeen = 1;
  while (true) {
    const res = advanceBlueV59Sequence(st);
    if (res.done) {
      assert.equal(res.finishedKind, 'continue_fight');
      break;
    }
    linesSeen++;
  }
  assert.equal(linesSeen, BLUE_V59_CONTINUE_FIGHT_REACTION.length);
  assert.equal(st.sequenceKind, 'none');
  assert.equal(st.killedByFalseMercy, false);
});

test('9, 10 & 11. Choosing MERCY triggers false mercy dialogue -> real lethal trap -> HP reaches 0 -> custom Game Over lines', () => {
  const st = createBlueV59State();
  startTurn16Break(st, 'judgement');
  while (!advanceBlueV59Sequence(st).done) {
    // advance
  }

  const first = startFalseMercySequence(st);
  assert.equal(first.text, BLUE_V59_FALSE_MERCY_LINES[0].text);
  assert.equal(st.postBreakChoice, 'mercy');
  assert.equal(st.mercyUnlocked, false);

  let sawColdPause = Boolean(first.pauseMusic);
  while (true) {
    const res = advanceBlueV59Sequence(st);
    if (res.line?.pauseMusic) sawColdPause = true;
    if (res.done) {
      assert.equal(res.finishedKind, 'false_mercy');
      break;
    }
  }
  assert.equal(sawColdPause, true, 'False mercy must include dramatic music cut beat');

  activateFalseMercyTrap(st, { x: 102, y: 104, w: 116, h: 84 });
  assert.ok(st.trap);
  assert.equal(st.killedByFalseMercy, true);

  let hp = 92;
  const maxHp = 92;
  let sawSlam = false;
  let sawSummon = false;
  let sawHurt = false;
  let lethal = false;
  const ctx = makeMockCtx();

  for (let i = 0; i < 200 && hp > 0; i++) {
    const ev = stepBlueTrapState(st.trap!, 0.04, hp, maxHp);
    if (ev.playSlam) sawSlam = true;
    if (ev.playSummon) sawSummon = true;
    if (ev.playHurt) sawHurt = true;
    hp = Math.max(0, hp - ev.damage);
    drawBlueTrapOverlay(ctx, st.trap!, i * 0.04);
    if (ev.lethal) {
      lethal = true;
      break;
    }
  }

  assert.equal(sawSlam, true, 'Trap must slam bone walls');
  assert.equal(sawSummon, true, 'Trap must summon magic blades');
  assert.equal(sawHurt, true, 'Trap must deal real damage ticks');
  assert.equal(hp, 0, 'Trap must reduce player HP all the way to 0');
  assert.equal(lethal, true);

  // Verify Game Over sequence accepts Blue's custom post-defeat speech
  const death = createDeathSequence(160, 146, '#ff2233', 1, BLUE_V59_FALSE_MERCY_DEATH_LINES);
  assert.equal(death.line1, BLUE_V59_FALSE_MERCY_DEATH_LINES[0]);
  assert.equal(death.line2, BLUE_V59_FALSE_MERCY_DEATH_LINES[1]);
  for (let i = 0; i < 250; i++) stepDeathSequence(death, 0.05);
  assert.equal(death.readyForInput, true);
});

test('12. Retry creates a fresh clean state with zero leaked flags', () => {
  const retry = createBlueV59State();
  assert.equal(retry.mercyUnlocked, false);
  assert.equal(retry.breakTriggered, false);
  assert.equal(retry.breakDone, false);
  assert.equal(retry.postBreakChoice, 'none');
  assert.equal(retry.sequenceKind, 'none');
  assert.equal(retry.trap, null);
  assert.equal(retry.killedByFalseMercy, false);
});

test('13. Direct createBlueTrapState kills even high-HP player safely before timeout', () => {
  const trap = createBlueTrapState();
  let hp = 150;
  for (let i = 0; i < 150 && hp > 0; i++) {
    const ev = stepBlueTrapState(trap, 0.05, hp, 150);
    hp = Math.max(0, hp - ev.damage);
  }
  assert.equal(hp, 0);
  assert.equal(trap.active, false);
  assert.equal(trap.phase, 'done');
});
