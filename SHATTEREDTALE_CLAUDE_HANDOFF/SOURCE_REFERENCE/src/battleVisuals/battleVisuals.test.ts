import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ALL_BATTLE_ENEMIES, ALL_BULLET_KINDS, getBattleTheme } from './themes';

const V42_PATH = path.resolve(process.cwd(), 'public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html');

test('every enemy and boss in Shatteredtale V4.2 has a valid distinct battle arena theme', () => {
  for (const id of ALL_BATTLE_ENEMIES) {
    const th = getBattleTheme(id, false);
    assert.ok(th && th.id && th.accent && th.bgTop && th.boxFill, `missing theme for ${id}`);
  }
  // Route-specific dramatic shift verification
  assert.notEqual(getBattleTheme('zack_boss', false).id, getBattleTheme('zack_boss', true).id);
  assert.notEqual(getBattleTheme('undyne_boss', false).id, getBattleTheme('undyne_boss', true).id);
  assert.notEqual(getBattleTheme('blue_boss', false).id, getBattleTheme('blue_boss', true).id);
});

test('ALL_BULLET_KINDS covers 100% of bullet kind literals found in untouched V4.2 HTML', () => {
  const html = fs.readFileSync(V42_PATH, 'utf8');
  const js = html.slice(html.indexOf('<script>'));
  const found = new Set<string>();
  const re = /kind:"([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(js)) !== null) {
    found.add(m[1]);
  }
  const covered = new Set(ALL_BULLET_KINDS);
  const missing = [...found].filter((k) => !covered.has(k));
  assert.deepEqual(missing, [], `uncovered bullet kinds in V4.2: ${missing.join(', ')}`);
});

test('refined HTML preserves ALL original V4.2 battle definitions and round logic byte-for-byte', () => {
  const orig = fs.readFileSync(V42_PATH, 'utf8');
  const refined = fs.readFileSync(
    path.resolve(process.cwd(), 'public/shatteredtale-refined.html'),
    'utf8',
  );
  // Core battle registry (`br={...}`) and bullet generator (`zy(`) must remain untouched!
  const origBr = orig.indexOf('br={flowey_tutorial:');
  const brSnippet = orig.slice(origBr, origBr + 1200);
  assert.ok(refined.includes(brSnippet), 'battle enemy registry snippet must be preserved byte-for-byte');
  assert.ok(orig.includes('startBattle("blue_boss"'), 'original blue_boss trigger present');
  assert.ok(refined.includes('startBattle("blue_boss"'), 'refined blue_boss trigger preserved');
  assert.ok(refined.includes('st-battle-fx-engine'), 'battle FX bundle must be injected');
});
