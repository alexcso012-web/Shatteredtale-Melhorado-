import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAT_ROUNDS,
  GENOCIDE_EXACT_LINE,
  MY_LADY_REACTIONS,
  TOTAL_PACIFIST_ROUNDS,
} from './index';
import {
  completeCatRound,
  createCatBattleState,
  handleCatAct,
  handleCatFightAttempt,
  prepareCatRoundAttack,
  registerCatEncounterStart,
  shouldTriggerCatEncounter,
  startGenocideFlee,
  tickCatState,
} from './engine';
import {
  hasSeenCatForRoute,
  readSeenRegistry,
  StorageLike,
} from './persistence';
import { getIntroLines } from './dialogues';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

const ENCOUNTER_ROOM = { id: 'ruins_plaza', encounterPool: ['froggit'], encounterRate: 0.0055 };
const SAFE_ROOM = { id: 'ruins_home', encounterPool: [], encounterRate: 0 };
const BOX = { x: 102, y: 104, w: 116, h: 84 };

test('1 & 2. Activation requires strictly > 1000G (1000G false, 1001G true)', () => {
  const storage = createMemoryStorage();
  const flags: Record<string, unknown> = {};
  assert.equal(shouldTriggerCatEncounter(0, flags, 'pacifist', ENCOUNTER_ROOM, storage), false);
  assert.equal(shouldTriggerCatEncounter(999, flags, 'pacifist', ENCOUNTER_ROOM, storage), false);
  assert.equal(shouldTriggerCatEncounter(1000, flags, 'pacifist', ENCOUNTER_ROOM, storage), false);
  assert.equal(shouldTriggerCatEncounter(1001, flags, 'pacifist', ENCOUNTER_ROOM, storage), true);
  assert.equal(shouldTriggerCatEncounter(2500, flags, 'pacifist', ENCOUNTER_ROOM, storage), true);
});

test('3. Does NOT trigger in rooms without random encounters', () => {
  const storage = createMemoryStorage();
  const flags: Record<string, unknown> = {};
  assert.equal(shouldTriggerCatEncounter(5000, flags, 'pacifist', SAFE_ROOM, storage), false);
  assert.equal(shouldTriggerCatEncounter(5000, flags, 'pacifist', { id: 'snowdin_town' }, storage), false);
});

test('4. 100% deterministic trigger on eligible room with >1000G and unseen route', () => {
  const storage = createMemoryStorage();
  const flags: Record<string, unknown> = {};
  for (let i = 0; i < 20; i++) {
    assert.equal(shouldTriggerCatEncounter(1001, flags, 'pacifist', ENCOUNTER_ROOM, storage), true);
  }
});

test('5. Pacifist battle has exactly 12 distinct rounds with non-empty attacks', () => {
  assert.equal(TOTAL_PACIFIST_ROUNDS, 12);
  assert.equal(CAT_ROUNDS.length, 12);
  const titles = new Set(CAT_ROUNDS.map((r) => r.title));
  assert.equal(titles.size, 12, 'All 12 rounds should have unique titles');

  const state = createCatBattleState('pacifist');
  for (let r = 0; r < 12; r++) {
    const atk = prepareCatRoundAttack(state, BOX);
    assert.equal(atk.roundNumber, r + 1);
    assert.ok(atk.bullets.length > 0, `Round ${r + 1} must spawn bullets`);
    const done = completeCatRound(state);
    if (r < 11) {
      assert.equal(done.battleRoundsComplete, false);
    } else {
      assert.equal(done.battleRoundsComplete, true);
      assert.ok(done.outroLines.length > 0);
      assert.equal(state.round, 12);
    }
  }
});

test('6. All ACT options return distinct, coherent responses', () => {
  const state = createCatBattleState('pacifist');
  const ids = ['check', 'pet', 'food', 'my_lady', 'play', 'ask_creator'];
  const speeches = new Set<string>();
  for (const id of ids) {
    const res = handleCatAct(state, id);
    assert.ok(res.messageText.length > 0);
    assert.ok(res.speech.length > 0);
    speeches.add(res.speech);
  }
  assert.equal(speeches.size, ids.length);
});

test('7 & 8. My Lady is repeatable, produces varied loving messages, and explicitly addresses the creator\'s wife', () => {
  const state = createCatBattleState('pacifist');
  const seenSpeeches = new Set<string>();
  for (let i = 0; i < MY_LADY_REACTIONS.length + 2; i++) {
    const res = handleCatAct(state, 'my_lady');
    assert.ok(/My Lady/i.test(res.speech), `My Lady speech #${i} must mention My Lady`);
    assert.equal(res.mood, 'my_lady');
    if (i < MY_LADY_REACTIONS.length) seenSpeeches.add(res.speech);
  }
  assert.equal(seenSpeeches.size, MY_LADY_REACTIONS.length);
  // Ensure clear distinction that it is NOT a generic romance for random players
  const hasDistinction = MY_LADY_REACTIONS.some(
    (m) =>
      /não pro resto|não for você|visitante aleatório|outra pessoa|exclusivamente/i.test(
        `${m.speech} ${m.flavorText}`,
      ),
  );
  assert.equal(hasDistinction, true);
});

test('9, 10, 11. Genocide attack deals 0 damage, says exact line, flees and finishes', () => {
  const state = createCatBattleState('genocide');
  const outcome = handleCatFightAttempt(state);
  assert.equal(outcome.damage, 0);
  assert.equal(outcome.speech, 'Mano, boa sorte aí.');
  assert.equal(GENOCIDE_EXACT_LINE, 'Mano, boa sorte aí.');
  assert.equal(outcome.triggerGenocideLine, true);
  assert.equal(state.phase, 'genocide_line');

  startGenocideFlee(state);
  assert.equal(state.phase, 'genocide_flee');
  let finished = false;
  for (let i = 0; i < 40; i++) {
    if (tickCatState(state, 0.05) === 'flee_done') {
      finished = true;
      break;
    }
  }
  assert.equal(finished, true);
  assert.equal(state.phase, 'done');
  assert.ok(state.catOffsetX > 150, 'Cat must physically dash off-screen right');
});

test('13–18. One-time persistence is saved immediately and completely independent across all 3 routes', () => {
  const storage = createMemoryStorage();
  const flagsP: Record<string, unknown> = {};
  const flagsN: Record<string, unknown> = {};
  const flagsG: Record<string, unknown> = {};

  // Trigger on Pacifist
  assert.equal(shouldTriggerCatEncounter(1500, flagsP, 'pacifist', ENCOUNTER_ROOM, storage), true);
  registerCatEncounterStart('pacifist', flagsP, storage);
  assert.equal(hasSeenCatForRoute('pacifist', flagsP, storage), true);
  assert.equal(shouldTriggerCatEncounter(1500, flagsP, 'pacifist', ENCOUNTER_ROOM, storage), false);

  // Simulate reload / fresh flags object on Pacifist: MUST remain blocked via storage
  assert.equal(shouldTriggerCatEncounter(2000, {}, 'pacifist', ENCOUNTER_ROOM, storage), false);

  // Neutral and Genocide MUST still be allowed independently!
  assert.equal(shouldTriggerCatEncounter(1500, flagsN, 'neutral', ENCOUNTER_ROOM, storage), true);
  assert.equal(shouldTriggerCatEncounter(1500, flagsG, 'genocide', ENCOUNTER_ROOM, storage), true);

  // Trigger on Genocide
  registerCatEncounterStart('genocide', flagsG, storage);
  assert.equal(shouldTriggerCatEncounter(5000, {}, 'genocide', ENCOUNTER_ROOM, storage), false);
  // Neutral is STILL allowed!
  assert.equal(shouldTriggerCatEncounter(1500, flagsN, 'neutral', ENCOUNTER_ROOM, storage), true);

  // Trigger on Neutral
  registerCatEncounterStart('neutral', flagsN, storage);
  assert.equal(shouldTriggerCatEncounter(1500, {}, 'neutral', ENCOUNTER_ROOM, storage), false);

  assert.deepEqual(readSeenRegistry(storage), {
    pacifist: true,
    neutral: true,
    genocide: true,
  });
});

test('Pacifist & Genocide intros contain key quote "Você não tem mais nada para fazer, não?"', () => {
  const pacIntro = getIntroLines('pacifist');
  const neuIntro = getIntroLines('neutral');
  const genIntro = getIntroLines('genocide');
  assert.ok(pacIntro.some((l) => l.includes('Você não tem mais nada para fazer, não?')));
  assert.ok(neuIntro.some((l) => l.includes('Você não tem mais nada para fazer, não?')));
  assert.ok(genIntro.some((l) => l.includes('Você não tem mais nada para fazer, não?')));
});
