import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ENHANCED_BATTLE_ENEMIES } from './battleSprites';
import { hexToRgb, makeRamp, shiftHex, tileHash, validateSpriteGrid } from './pixel';
import { supportsPortrait } from './portraits';
import { TOTAL_TILE_IDS } from './tiles';

test('hexToRgb and makeRamp produce valid distinct 3-shade ramps', () => {
  assert.deepEqual(hexToRgb('#ff2233'), [255, 34, 51]);
  assert.deepEqual(hexToRgb('#fff'), [255, 255, 255]);
  const [dark, mid, light] = makeRamp('#4c75c4', 28);
  assert.equal(mid, '#4c75c4');
  assert.match(dark, /^#[0-9a-f]{6}$/);
  assert.match(light, /^#[0-9a-f]{6}$/);
  assert.notEqual(dark, mid);
  assert.notEqual(light, mid);
  assert.equal(shiftHex('#000000', -40), '#000000');
  assert.equal(shiftHex('#ffffff', 40), '#ffffff');
});

test('tileHash is deterministic and bounded in [0, 1)', () => {
  const a = tileHash(5, 9, 1);
  const b = tileHash(5, 9, 1);
  const c = tileHash(6, 9, 1);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.ok(a >= 0 && a < 1);
  assert.ok(c >= 0 && c < 1);
});

test('validateSpriteGrid catches ragged rows and unknown palette keys', () => {
  const pal = { X: '#ffffff', O: '#000000' };
  assert.equal(validateSpriteGrid(['.XX.', 'XOOX'], pal).ok, true);
  assert.equal(validateSpriteGrid(['.XX', 'XOOX'], pal).ok, false);
  assert.equal(validateSpriteGrid(['.Z..', 'XXXX'], pal).ok, false);
  assert.equal(validateSpriteGrid(['....'], pal).ok, false);
});

test('all portrait IDs referenced in Shatteredtale V4.2 are recognized', () => {
  const htmlPath = path.resolve('public/assets/aistudio/Shatteredtale_V4.2__2__b9b5310d.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const portraits = [...new Set([...html.matchAll(/portrait:"([^"]+)"/g)].map((m) => m[1]))];
  assert.ok(portraits.length >= 70, `expected >= 70 portraits, got ${portraits.length}`);
  const missing = portraits.filter((id) => !supportsPortrait(id));
  assert.deepEqual(missing, [], `unsupported portrait IDs: ${missing.join(', ')}`);
});

test('core tile ID count matches V4.2 and enhanced battle bosses cover main cast', () => {
  assert.equal(TOTAL_TILE_IDS, 63);
  for (const boss of [
    'blue_boss',
    'zack_boss',
    'undyne_boss',
    'toriel_boss',
    'mettaton_boss',
    'mettaton_neo',
    'asgore_boss',
    'omega_flowey_boss',
    'asriel_boss',
    'flowey_tutorial',
  ]) {
    assert.ok(
      (ENHANCED_BATTLE_ENEMIES as readonly string[]).includes(boss),
      `missing boss ${boss}`,
    );
  }
});
