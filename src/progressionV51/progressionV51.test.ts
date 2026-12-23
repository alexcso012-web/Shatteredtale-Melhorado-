import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSpecialNeutralPacifistCall,
  canCompleteTrueLab,
  canEnterTrueLab,
  canTriggerTruePacifistFinale,
  canUnlockTrueLab,
  getMissingTrueLabPrerequisites,
  hasZeroKillsAndExp,
  isTruePacifistRoute,
  resolveEffectiveAct5Route,
  sanitizeSaveFlags,
  shouldAllowAsgoreTorielInterruptInBattle,
  shouldShowFloweyAfterCall,
  shouldTriggerSpecialPhoneCall,
} from './index';

function fullPacifistFlags(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    killsCount: 0,
    killsRuins: 0,
    killsSnowdin: 0,
    killsWaterfall: 0,
    killsHotland: 0,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    rgOutcome: 'spared',
    muffetOutcome: 'spared',
    mettatonOutcome: 'spared',
    mettatonBossDone: true,
    blueUndyneDateDone: true,
    blueUndyneBond: 2,
    blueTorielMet: true,
    alphysLabVisited: true,
    asgoreDefeated: false,
    omegaFloweyDefeated: false,
    floweyEndChoice: 'none',
    trueLabUnlocked: false,
    trueLabEntered: false,
    trueLabPowerRestored: false,
    trueLabCompleted: false,
    trueLabRedKey: false,
    trueLabYellowKey: false,
    trueLabGreenKey: false,
    trueLabBlueKey: false,
    barrierBroken: false,
    ...overrides,
  };
}

const lv1Stats = { lv: 1, xp: 0, hp: 20, maxHp: 20 };

test('Scenario 1: Complete Pacifist from start requires Asgore -> Omega Flowey -> Special Call -> Flowey -> True Lab -> Finale', () => {
  const f = fullPacifistFlags();

  // Before Asgore & Omega Flowey: True Lab LOCKED, route is NOT true_pacifist!
  assert.equal(canUnlockTrueLab(f, lv1Stats), false);
  assert.equal(canEnterTrueLab(f, lv1Stats), false);
  assert.equal(isTruePacifistRoute(f, lv1Stats), false);
  assert.equal(resolveEffectiveAct5Route('neutral', f, lv1Stats), 'neutral');
  assert.equal(shouldAllowAsgoreTorielInterruptInBattle(f), false);

  // Beat Asgore + Omega Flowey + spare Flowey
  f.asgoreDefeated = true;
  f.omegaFloweyDefeated = true;
  f.floweyEndChoice = 'spared';

  // Special phone call triggers EVEN THOUGH all friendships were already complete!
  assert.equal(shouldTriggerSpecialPhoneCall(f, lv1Stats), true);
  assert.equal(shouldShowFloweyAfterCall(f), true);
  const call = buildSpecialNeutralPacifistCall(f, lv1Stats, 0);
  assert.ok(call && call.length >= 40, 'Special phone call must be genuinely long');

  // Flowey appears strictly AFTER the phone call closes
  const firstFloweyIdx = call.findIndex((l) => l.isFloweyAfterCall);
  assert.ok(firstFloweyIdx > 30, 'Flowey must appear AFTER the entire collective phone call');
  assert.ok(
    call.slice(firstFloweyIdx).every((l) => l.speaker === 'Flowey' && l.isFloweyAfterCall),
    'All post-call lines must belong to Flowey',
  );

  // Now True Lab unlocks because Omega Flowey + Asgore + 0 kills/EXP/LV1 + friendships + Mettaton are ALL met
  assert.equal(canUnlockTrueLab(f, lv1Stats), true);
  assert.equal(canEnterTrueLab(f, lv1Stats), true);
  assert.equal(isTruePacifistRoute(f, lv1Stats), false); // Not until True Lab is genuinely completed!

  // Complete True Lab with all 4 keys
  f.trueLabEntered = true;
  assert.equal(canCompleteTrueLab(f, lv1Stats), false);
  f.trueLabRedKey = true;
  f.trueLabYellowKey = true;
  f.trueLabGreenKey = true;
  f.trueLabBlueKey = true;
  assert.equal(canCompleteTrueLab(f, lv1Stats), true);

  f.trueLabCompleted = true;
  f.trueLabPowerRestored = true;
  assert.equal(isTruePacifistRoute(f, lv1Stats), true);
  assert.equal(canTriggerTruePacifistFinale(f, lv1Stats), true);
  assert.equal(resolveEffectiveAct5Route('neutral', f, lv1Stats), 'true_pacifist');
});

test('Scenario 2: Zero kills with incomplete friendships still gets Special Call & Flowey hint, but True Lab stays locked', () => {
  const f = fullPacifistFlags({
    blueUndyneDateDone: false,
    asgoreDefeated: true,
    omegaFloweyDefeated: true,
    floweyEndChoice: 'spared',
  });

  // Special phone call + Flowey hint MUST still play!
  assert.equal(shouldTriggerSpecialPhoneCall(f, lv1Stats), true);
  const call = buildSpecialNeutralPacifistCall(f, lv1Stats, 0);
  assert.ok(call && call.some((l) => l.isFloweyAfterCall));

  // True Lab MUST remain locked until missing friendship is completed!
  assert.equal(canUnlockTrueLab(f, lv1Stats), false);
  assert.equal(canEnterTrueLab(f, lv1Stats), false);
  assert.deepEqual(getMissingTrueLabPrerequisites(f, lv1Stats), ['blue_undyne_date']);

  // Return & finish friendship -> True Lab unlocks!
  f.blueUndyneDateDone = true;
  assert.equal(canUnlockTrueLab(f, lv1Stats), true);
});

test('Scenario 3: Killing even one monster or gaining EXP/LV blocks True Lab and Special Phone Call', () => {
  const killedOne = fullPacifistFlags({
    killsCount: 1,
    killsRuins: 1,
    asgoreDefeated: true,
    omegaFloweyDefeated: true,
    floweyEndChoice: 'spared',
  });
  assert.equal(hasZeroKillsAndExp(killedOne, { lv: 2, xp: 10 }), false);
  assert.equal(shouldTriggerSpecialPhoneCall(killedOne, { lv: 2, xp: 10 }), false);
  assert.equal(buildSpecialNeutralPacifistCall(killedOne, { lv: 2, xp: 10 }), null);
  assert.equal(canUnlockTrueLab(killedOne, { lv: 2, xp: 10 }), false);
  assert.equal(isTruePacifistRoute(killedOne, { lv: 2, xp: 10 }), false);

  // Save sanitization must NEVER erase kill history
  sanitizeSaveFlags(killedOne, { lv: 2, xp: 10 });
  assert.equal(killedOne.killsCount, 1);
  assert.equal(killedOne.killsRuins, 1);
  assert.equal(killedOne.trueLabUnlocked, false);

  // Pure EXP / LV check even if killsCount were desynced
  const xpOnly = fullPacifistFlags({ asgoreDefeated: true, omegaFloweyDefeated: true });
  assert.equal(hasZeroKillsAndExp(xpOnly, { lv: 1, xp: 5 }), false);
  assert.equal(hasZeroKillsAndExp(xpOnly, { lv: 2, xp: 0 }), false);
});

test('Scenario 4: Asgore first battle never interrupts early on turn 14 or 16% HP', () => {
  const f = fullPacifistFlags();
  assert.equal(shouldAllowAsgoreTorielInterruptInBattle(f), false);
  f.trueLabCompleted = true; // even if forced
  assert.equal(shouldAllowAsgoreTorielInterruptInBattle(f), false);
});

test('Scenario 5 & 6: Legacy premature True Lab flags are sanitized before Omega Flowey, preserved after Omega Flowey', () => {
  const legacyPreOmega = fullPacifistFlags({
    trueLabUnlocked: true,
    trueLabEntered: true,
    trueLabCompleted: true,
    trueLabPowerRestored: true,
    trueLabVinesBlocked: true,
    omegaFloweyDefeated: false,
  });
  sanitizeSaveFlags(legacyPreOmega, lv1Stats);
  assert.equal(legacyPreOmega.trueLabUnlocked, false);
  assert.equal(legacyPreOmega.trueLabEntered, false);
  assert.equal(legacyPreOmega.trueLabCompleted, false);
  assert.equal(legacyPreOmega.trueLabPowerRestored, false);
  assert.equal(legacyPreOmega.trueLabVinesBlocked, false);

  // Once Omega Flowey IS defeated and saved, sanitization keeps it permanently
  const postOmega = fullPacifistFlags({
    asgoreDefeated: true,
    omegaFloweyDefeated: true,
    floweyEndChoice: 'spared',
    specialPhoneCallDone: true,
    floweyAfterCallDone: true,
  });
  sanitizeSaveFlags(postOmega, lv1Stats);
  assert.equal(postOmega.omegaFloweyDefeated, true);
  assert.equal(postOmega.floweyEndChoice, 'spared');
  assert.equal(postOmega.specialPhoneCallDone, true);
  assert.equal(postOmega.floweyAfterCallDone, true);
  assert.equal(postOmega.trueLabUnlocked, true);
});

test('Scenario 7: Special phone call includes alive cast only (NO Asgore!), multiple acts, hope theme, and direct-to-player feel', () => {
  const f = fullPacifistFlags({
    asgoreDefeated: true,
    omegaFloweyDefeated: true,
    floweyEndChoice: 'spared',
  });
  const call = buildSpecialNeutralPacifistCall(f, lv1Stats, 0);
  assert.ok(call);

  const phoneLines = call.filter((l) => !l.isFloweyAfterCall);
  const speakers = new Set(phoneLines.map((l) => l.speaker));

  // Alive cast must participate
  for (const name of ['Blue', 'Zack', 'Toriel', 'Undyne', 'Kid Monster', 'Alphys', 'Mettaton', 'Muffet', 'Napstablook']) {
    assert.ok(speakers.has(name), `Expected alive speaker ${name} in special call`);
  }
  // Asgore died in Flowey's ambush -> MUST NOT appear as speaker in the call!
  assert.equal(speakers.has('Asgore'), false, 'Dead Asgore must NOT participate in the phone call');
  assert.equal(speakers.has('Flowey'), false, 'Flowey must NOT appear inside the phone call itself');

  // Verify emotional warmth / hope / direct-to-player tone exists
  const fullText = phoneLines.map((l) => l.text).join(' ').toLowerCase();
  assert.ok(fullText.includes('esperança'));
  assert.ok(fullText.includes('do outro lado'));
  assert.ok(fullText.includes('não desist') || fullText.includes('pretende desistir'));
  assert.ok(phoneLines.length >= 40, `Expected >=40 phone lines, got ${phoneLines.length}`);
});

test('Scenario 8: Flowey appears ONLY if spared, gives broad exploration hints (not "talk to Alphys" checklist), omitted if killed', () => {
  const spared = fullPacifistFlags({
    asgoreDefeated: true,
    omegaFloweyDefeated: true,
    floweyEndChoice: 'spared',
  });
  const sparedCall = buildSpecialNeutralPacifistCall(spared, lv1Stats, 0)!;
  const floweyLines = sparedCall.filter((l) => l.isFloweyAfterCall);
  assert.ok(floweyLines.length >= 6);
  const floweyText = floweyLines.map((l) => l.text).join(' ').toLowerCase();
  assert.equal(floweyText.includes('alphys'), false, 'Flowey must NOT reduce hint to "go befriend Alphys"');
  assert.ok(floweyText.includes('mais tempo') || floweyText.includes('devagar'));

  // Killed Flowey: special phone call STILL plays, Flowey MUST NOT appear!
  const killed = fullPacifistFlags({
    asgoreDefeated: true,
    omegaFloweyDefeated: true,
    floweyEndChoice: 'killed',
  });
  const killedCall = buildSpecialNeutralPacifistCall(killed, lv1Stats, 0)!;
  assert.ok(killedCall.length >= 40);
  assert.equal(killedCall.some((l) => l.isFloweyAfterCall), false, 'Killed Flowey MUST NOT appear after call');
});

test('Scenario 9: Genocide route & standard Neutral remain unaffected', () => {
  const geno = {
    killsCount: 94,
    killsRuins: 20,
    killsSnowdin: 16,
    killsWaterfall: 18,
    killsHotland: 40,
    torielOutcome: 'killed',
    zackOutcome: 'killed',
    undyneOutcome: 'killed',
    mettatonOutcome: 'killed',
  };
  assert.equal(resolveEffectiveAct5Route('genocide', geno, { lv: 19, xp: 56000 }), 'genocide');
  assert.equal(canUnlockTrueLab(geno, { lv: 19, xp: 56000 }), false);
  assert.equal(shouldTriggerSpecialPhoneCall(geno, { lv: 19, xp: 56000 }), false);
});
