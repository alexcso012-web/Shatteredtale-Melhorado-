import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadDateHelpers() {
  const htmlPath = path.resolve(process.cwd(), 'public/shatteredtale-refined.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  const dnMatch = html.match(/function dn\(a\)\{[^}]+\}/);
  const q8Match = html.match(/function Q8\(a\)\{[^}]+\}/);
  assert.ok(dnMatch, 'Expected function dn(a) in built HTML');
  assert.ok(q8Match, 'Expected function Q8(a) in built HTML');

  const sandbox: Record<string, unknown> = {};
  vm.runInNewContext(`${dnMatch[0]}\n${q8Match[0]}`, sandbox);

  const tarStart = html.indexOf('case"talk_alphys_resort_date":{');
  const tarEnd = html.indexOf('case"date_terrace_arrival":', tarStart);
  assert.ok(tarStart > 0 && tarEnd > tarStart, 'Expected talk_alphys_resort_date block');

  const talkBlock = html.slice(tarStart, tarEnd);
  return {
    html,
    dn: sandbox.dn as (flags: Record<string, unknown>) => boolean,
    Q8: sandbox.Q8 as (flags: Record<string, unknown>) => string,
    talkBlock,
  };
}

function basePacifistFlags(overrides: Record<string, unknown> = {}) {
  return {
    killsCount: 0,
    torielOutcome: 'spared',
    zackOutcome: 'spared',
    undyneOutcome: 'spared',
    rgOutcome: 'spared',
    muffetOutcome: 'spared',
    blueUndyneBond: 0,
    alphysDateRecruited: false,
    blueUndyneDateDone: false,
    ...overrides,
  };
}

test('V7.1.1 A: 0-kill Pacifist player with blueUndyneBond === 0 unlocks Blue × Undyne date', () => {
  const { dn } = loadDateHelpers();
  assert.equal(dn(basePacifistFlags()), true);
  assert.equal(
    dn(basePacifistFlags({ blueUndyneBond: 0, alphysDateRecruited: false })),
    true,
  );
  assert.equal(
    dn(basePacifistFlags({ blueUndyneBond: 2, alphysDateRecruited: true })),
    true,
  );
  assert.equal(
    dn(basePacifistFlags({ torielOutcome: 'none', zackOutcome: 'none', rgOutcome: 'none', muffetOutcome: 'none' })),
    true,
  );
});

test('V7.1.1 B: Q8 returns truthful, distinct cancellation reasons and never blames kills when killsCount === 0', () => {
  const { dn, Q8 } = loadDateHelpers();

  const undynePending = basePacifistFlags({ undyneOutcome: 'none' });
  assert.equal(dn(undynePending), false);
  assert.equal(Q8(undynePending), 'undyne_pending');

  const torielKilled = basePacifistFlags({ torielOutcome: 'killed' });
  assert.equal(dn(torielKilled), false);
  assert.equal(Q8(torielKilled), 'toriel');

  const zackKilled = basePacifistFlags({ zackOutcome: 'killed' });
  assert.equal(dn(zackKilled), false);
  assert.equal(Q8(zackKilled), 'zack');

  const undyneKilled = basePacifistFlags({ undyneOutcome: 'killed' });
  assert.equal(dn(undyneKilled), false);
  assert.equal(Q8(undyneKilled), 'undyne');

  const oneKill = basePacifistFlags({ killsCount: 1 });
  assert.equal(dn(oneKill), false);
  assert.equal(Q8(oneKill), 'kills');

  const rgKilled = basePacifistFlags({ rgOutcome: 'killed' });
  assert.equal(dn(rgKilled), false);
  assert.equal(Q8(rgKilled), 'kills');

  const muffetKilled = basePacifistFlags({ muffetOutcome: 'killed' });
  assert.equal(dn(muffetKilled), false);
  assert.equal(Q8(muffetKilled), 'kills');
});

test('V7.1.1 C: talk_alphys_resort_date has separate truthful branches and preserves Blue Natsuki × Undyne lore', () => {
  const { html, talkBlock } = loadDateHelpers();

  // Execute the real switch-case body via vm to verify what Alphys actually says for each reason
  const body = talkBlock
    .replace(/^case"talk_alphys_resort_date":/, '')
    .replace(/;$/, '');
  const runTalk = (flags: Record<string, unknown>, allowed: boolean, reason: string) => {
    const fn = new Function('e', 'dn', 'Q8', `${body}`);
    return fn(flags, () => allowed, () => reason) as Array<{ text: string; speaker?: string; onCompleteAction?: string }>;
  };

  // Eligible 0-kill Pacifist invites Frisk to Terraço Estrelado MTT to help Blue & Undyne
  const invite = runTalk(basePacifistFlags(), true, 'bond');
  assert.ok(invite.some((l) => l.text.includes('Undyne') && l.text.includes('Blue')));
  assert.equal(invite[invite.length - 1]?.onCompleteAction, 'recruit_alphys_for_date');

  // undyne_pending must NOT mention killed monsters
  const pending = runTalk(basePacifistFlags({ undyneOutcome: 'none' }), false, 'undyne_pending');
  assert.ok(pending.every((l) => !/abatidos/i.test(l.text)));
  assert.ok(pending.some((l) => /Undyne/i.test(l.text)));

  // toriel branch must mention Toriel, NOT generic killed monsters
  const toriel = runTalk(basePacifistFlags({ torielOutcome: 'killed' }), false, 'toriel');
  assert.ok(toriel.every((l) => !/abatidos/i.test(l.text)));
  assert.ok(toriel.some((l) => /Toriel/i.test(l.text)));

  // bond fallback must NOT mention killed monsters
  const bond = runTalk(basePacifistFlags(), false, 'bond');
  assert.ok(bond.every((l) => !/abatidos/i.test(l.text)));
  assert.ok(bond.some((l) => l.text.includes('Blue') && l.text.includes('Undyne')));

  // ONLY kills branch mentions "monstros abatidos"
  const kills = runTalk(basePacifistFlags({ killsCount: 1 }), false, 'kills');
  assert.ok(kills.some((l) => /monstros abatidos/i.test(l.text)));

  // Canonical Blue Natsuki × Undyne date scene & room refresh hooks
  assert.ok(html.includes('blue_undyne_date_scene'));
  assert.ok(html.includes('case"recruit_alphys_for_date":this.flags.alphysDateRecruited=!0,this.flags.blueUndyneBond=Math.max(this.flags.blueUndyneBond,1),this.rooms=M(this.flags);break;'));
  assert.ok(html.includes('case"hl_date_launch_selected_mg":this.dialogueQueue=[],this.activeDialogueEventId="",w.clearSceneTrack("dialogue"),'));
  assert.ok(html.includes('CAN\\xD4NICO Blue \\xD7 Undyne'));
  assert.ok(
    html.includes('Shatteredtale V7.1.1 — Encontro Blue × Undyne') ||
      html.includes('Shatteredtale V7.1.2 — Correção Abate Asgore e Pacifista'),
  );
});

test('V7.1.1 D: preserves prior V7.1 and V7.1.1 files on disk', () => {
  const v71Path = path.resolve(process.cwd(), 'shatteredtale-refined V7.1.html');
  const v711Path = path.resolve(process.cwd(), 'shatteredtale-refined V7.1.1.html');

  assert.ok(fs.existsSync(v71Path), 'V7.1 HTML must remain preserved on disk');
  assert.ok(fs.existsSync(v711Path), 'V7.1.1 standalone HTML must remain preserved on disk');
  assert.ok(fs.readFileSync(v71Path, 'utf8').includes('Shatteredtale V7.1 — Integridade e Polimento'));
  assert.ok(fs.readFileSync(v711Path, 'utf8').includes('Shatteredtale V7.1.1 — Encontro Blue × Undyne'));
});
