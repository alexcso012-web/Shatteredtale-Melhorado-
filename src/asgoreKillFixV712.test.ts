import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadBuiltHtml() {
  const htmlPath = path.resolve(process.cwd(), 'public/shatteredtale-refined.html');
  return fs.readFileSync(htmlPath, 'utf8');
}

function loadRepairHelper(html: string) {
  const idx = html.indexOf('function stRepairSpuriousStoryKills(');
  const end = html.indexOf('function dn(a){', idx);
  assert.ok(idx > 0 && end > idx, 'Expected stRepairSpuriousStoryKills right before dn()');
  const sandbox: Record<string, unknown> = {};
  vm.runInNewContext(html.slice(idx, end), sandbox);
  return sandbox.stRepairSpuriousStoryKills as (
    flags: Record<string, unknown>,
    memoryData: Record<string, unknown>,
    stats: Record<string, unknown>,
  ) => boolean;
}

function makeAsgoreCorruptedSave() {
  return {
    flags: {
      killsCount: 1,
      killsRuins: 0,
      killsSnowdin: 0,
      killsWaterfall: 0,
      killsHotland: 0,
      killedLog: 'asgore_boss',
      torielOutcome: 'spared',
      zackOutcome: 'spared',
      undyneOutcome: 'spared',
      rgOutcome: 'spared',
      muffetOutcome: 'spared',
      mettatonOutcome: 'spared',
      asgoreDefeated: true,
      omegaFloweyDefeated: true,
      blueUndyneDateDone: false,
      statsExp: 12,
      statsLv: 2,
      friskUndyneTrust: 'betrayed',
      neutralEndingId: 'neutral_betrayed_undyne',
      neutralEndingJson: JSON.stringify({
        id: 'neutral_betrayed_undyne',
        bossKills: 1,
        commonKills: 0,
      }),
    },
    memoryData: {
      enemyEncounters: [
        { enemyId: 'froggit', outcome: 'spared', isBoss: false },
        { enemyId: 'undyne_boss', outcome: 'spared', isBoss: true },
        { enemyId: 'asgore_boss', outcome: 'killed', isBoss: true },
      ],
      friskUndyneTrust: {
        stage: 'betrayed',
        trustedAtStep: 5,
        betrayedAtStep: 12,
        events: ['betrayed_by_kill:asgore_boss@12'],
      },
      neutralEnding: {
        id: 'neutral_betrayed_undyne',
        bossKills: 1,
        commonKills: 0,
      },
    },
    stats: {
      xp: 12,
      lv: 2,
      hp: 24,
      maxHp: 24,
    },
  };
}

test('V7.1.2 A: resolves root cause — asgore_boss and omega_flowey_boss are excluded from kill tracking & XP', () => {
  const html = loadBuiltHtml();
  assert.ok(
    html.includes('ju=new Set(["dummy","napstablook","flowey_tutorial","amalgamate_endogeny","asgore_boss","omega_flowey_boss"])'),
  );
  assert.ok(
    html.includes('t.enemyId!=="dummy"&&t.enemyId!=="napstablook"&&t.enemyId!=="asgore_boss"&&t.enemyId!=="omega_flowey_boss"&&t.enemyId!=="flowey_tutorial"&&(this.flags.killsCount+=1,'),
  );
  assert.ok(
    html.includes('let d=t.enemyId==="napstablook"||t.enemyId==="dummy"||t.enemyId==="asgore_boss"||t.enemyId==="omega_flowey_boss"||t.enemyId==="flowey_tutorial"?0:'),
  );
  assert.ok(html.includes('stRepairSpuriousStoryKills(this.flags,this.memory.data,_stStats)'));
  assert.ok(html.includes('_stRepaired&&this.saveNow()'));
});

test('V7.1.2 B: stRepairSpuriousStoryKills heals an Asgore-corrupted Pacifist save completely (0 kills, LV 1, XP 0, trust restored)', () => {
  const html = loadBuiltHtml();
  const repair = loadRepairHelper(html);
  const save = makeAsgoreCorruptedSave();

  const repaired = repair(save.flags, save.memoryData, save.stats);
  assert.equal(repaired, true);
  assert.equal(save.flags.killsCount, 0);
  assert.equal(save.flags.killedLog, '');
  assert.equal(save.flags.statsExp, 0);
  assert.equal(save.flags.statsLv, 1);
  assert.equal(save.stats.xp, 0);
  assert.equal(save.stats.lv, 1);
  assert.equal(save.flags.friskUndyneTrust, 'trusted');
  assert.equal(save.memoryData.friskUndyneTrust.stage, 'trusted');
  assert.equal(save.memoryData.friskUndyneTrust.events.length, 0);
  assert.equal(save.memoryData.enemyEncounters.length, 2);
  assert.equal(save.flags.neutralEndingId, '');
  assert.equal(save.flags.neutralEndingJson, '');
  assert.equal(save.memoryData.neutralEnding, null);
  // Real progress stays intact!
  assert.equal(save.flags.asgoreDefeated, true);
  assert.equal(save.flags.omegaFloweyDefeated, true);
});

test('V7.1.2 C: stRepairSpuriousStoryKills NEVER pardons a genuine kill', () => {
  const html = loadBuiltHtml();
  const repair = loadRepairHelper(html);

  const realCommonKill = makeAsgoreCorruptedSave();
  realCommonKill.flags.killsRuins = 1;
  assert.equal(repair(realCommonKill.flags, realCommonKill.memoryData, realCommonKill.stats), false);
  assert.equal(realCommonKill.flags.killsCount, 1);

  const realBossKill = makeAsgoreCorruptedSave();
  realBossKill.flags.torielOutcome = 'killed';
  assert.equal(repair(realBossKill.flags, realBossKill.memoryData, realBossKill.stats), false);
  assert.equal(realBossKill.flags.killsCount, 1);

  const realLogKill = makeAsgoreCorruptedSave();
  realLogKill.flags.killedLog = 'froggit,asgore_boss';
  realLogKill.flags.killsCount = 2;
  assert.equal(repair(realLogKill.flags, realLogKill.memoryData, realLogKill.stats), false);
  assert.equal(realLogKill.flags.killsCount, 2);

  const realHigherCount = makeAsgoreCorruptedSave();
  realHigherCount.flags.killsCount = 3;
  assert.equal(repair(realHigherCount.flags, realHigherCount.memoryData, realHigherCount.stats), false);
  assert.equal(realHigherCount.flags.killsCount, 3);
});

test('V7.1.2 D: Flowey zero-kill after-call never accuses player of hurting or killing anyone', () => {
  const html = loadBuiltHtml();
  assert.ok(!html.includes('n\\xE3o machucou quase ningu\\xE9m'));
  assert.ok(html.includes('n\\xE3o machucou ningu\\xE9m, e ainda me poupou'));
  assert.ok(html.includes('sem tirar nenhuma vida... mas a Barreira continua inteira'));
  assert.ok(html.includes('finais neutros sem ferir ningu\\xE9m'));
});

test('V7.1.2 E: preserves prior V7.1 and V7.1.1 files and keeps public HTML synced with V7.1.2', () => {
  const v71Path = path.resolve(process.cwd(), 'shatteredtale-refined V7.1.html');
  const v711Path = path.resolve(process.cwd(), 'shatteredtale-refined V7.1.1.html');
  const v712Path = path.resolve(process.cwd(), 'shatteredtale-refined V7.1.2.html');
  const pubPath = path.resolve(process.cwd(), 'public/shatteredtale-refined.html');

  assert.ok(fs.existsSync(v71Path));
  assert.ok(fs.existsSync(v711Path));
  assert.ok(fs.existsSync(v712Path));
  assert.equal(fs.readFileSync(v712Path, 'utf8'), fs.readFileSync(pubPath, 'utf8'));
});
