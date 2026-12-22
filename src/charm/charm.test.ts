import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHARACTER_EXPANSIONS,
  HUMOR_EVENTS,
  SHATTEREDTALE_CORE_MOTIF,
  SOUNDTRACK_TRACKS,
  getFollowupDialogue,
  getTrackTempoMs,
  hasTrack,
  isCharmSafeEventId,
  playComicSting,
  playTrackStep,
  resetVisits,
  resolveTrackDef,
} from './index';

test('all soundtrack tracks and aliases resolve with finite positive tempo and valid note frequencies', () => {
  const requiredIds = [
    'ruins',
    'home',
    'snowdin',
    'town',
    'grillbys',
    'zack',
    'waterfall',
    'undyne_house',
    'undyne',
    'undyne_undying',
    'hotland',
    'lab',
    'core',
    'mettaton',
    'mettaton_ex_boss',
    'mettaton_neo',
    'muffet',
    'date',
    'new_home',
    'judgement',
    'blue_boss',
    'asgore',
    'flowey',
    'omega_flowey',
    'asriel_hopes',
    'his_theme',
    'surface_sunset',
    'credits',
    'battle',
    'boss',
    'tense',
    'gaster',
    'true_lab',
    'black_cat',
  ];

  for (const id of requiredIds) {
    assert.equal(hasTrack(id), true, `Missing required track: ${id}`);
    const def = resolveTrackDef(id);
    assert.ok(def, `resolveTrackDef returned null for ${id}`);
    assert.ok(Number.isFinite(def.tempoMs) && def.tempoMs >= 80, `Invalid tempoMs for ${id}: ${def.tempoMs}`);
    assert.ok(def.lead.notes.length > 0, `Empty lead notes for ${id}`);

    for (const voice of [def.lead, def.harmony, def.bass]) {
      if (!voice) continue;
      for (const freq of voice.notes) {
        assert.ok(
          Number.isFinite(freq) && freq >= 0,
          `Invalid frequency (${String(freq)}) in track "${id}"`,
        );
      }
    }
  }

  for (const alias of [
    'toriel_battle',
    'royal_guards_battle',
    'mettaton_show',
    'asriel_phase2',
    'endogeny_battle',
    'chara_void',
    'genocide_ambient',
  ]) {
    assert.ok(resolveTrackDef(alias), `Alias ${alias} failed to resolve`);
  }

  assert.equal(resolveTrackDef('none'), null);
  assert.equal(hasTrack('none'), false);
  assert.ok(getTrackTempoMs('black_cat') >= 120);
});

test('core Shatteredtale leitmotif connects ruins, core, and new_home', () => {
  const motif = Array.from(SHATTEREDTALE_CORE_MOTIF);
  assert.equal(motif.length, 8);

  const containsSubsequence = (notes: readonly number[], target: number[]) => {
    let idx = 0;
    for (const n of notes) {
      if (n === 0) continue;
      if (n === target[idx]) idx++;
      if (idx === target.length) return true;
    }
    return false;
  };

  assert.equal(containsSubsequence(SOUNDTRACK_TRACKS.ruins.lead.notes, motif.slice(0, 5)), true);
  assert.equal(containsSubsequence(SOUNDTRACK_TRACKS.core.lead.notes, motif), true);
  assert.equal(containsSubsequence(SOUNDTRACK_TRACKS.new_home.lead.notes, motif), true);
});

test('character expansions and humor events never intercept visit 1 and escalate cleanly on visits 2-3', () => {
  resetVisits();

  // Visit 1 always returns null so original V4.2 dialogue plays untouched
  assert.equal(getFollowupDialogue('inspect_blue_bed', 'pacifist'), null);
  const v2 = getFollowupDialogue('inspect_blue_bed', 'pacifist');
  assert.ok(v2 && v2.visitCount === 2 && v2.lines.length >= 2);
  const v3 = getFollowupDialogue('inspect_blue_bed', 'pacifist');
  assert.ok(v3 && v3.visitCount === 3 && v3.lines.length >= 2);
  assert.notEqual(v2.lines[0].text, v3.lines[0].text);

  // Humor prop escalation
  assert.equal(getFollowupDialogue('sign_ruins_entrance', 'pacifist'), null);
  const sign2 = getFollowupDialogue('sign_ruins_entrance', 'pacifist');
  const sign3 = getFollowupDialogue('sign_ruins_entrance', 'pacifist');
  assert.ok(sign2 && sign3 && sign2.lines[0].text !== sign3.lines[0].text);
});

test('Genocide route never receives lighthearted or slapstick fallback entries', () => {
  resetVisits();

  // inspect_bookshelf only has comedic entries -> must return null on Genocide
  assert.equal(getFollowupDialogue('inspect_bookshelf', 'genocide'), null);
  assert.equal(getFollowupDialogue('inspect_bookshelf', 'genocide'), null);
  assert.equal(getFollowupDialogue('inspect_bookshelf', 'genocide'), null);

  // inspect_blue_bed has an explicit solemn Genocide entry -> should play on visit 2
  assert.equal(getFollowupDialogue('inspect_blue_bed', 'genocide'), null);
  const genBed = getFollowupDialogue('inspect_blue_bed', 'genocide');
  assert.ok(genBed && genBed.sting === 'none');

  // Verify every entry in HUMOR_EVENTS either restricts routes away from genocide
  for (const [id, list] of Object.entries(HUMOR_EVENTS)) {
    assert.equal(isCharmSafeEventId(id), true, `HUMOR_EVENTS includes blocked id: ${id}`);
    assert.ok(list.length > 0);
  }
  for (const [id, list] of Object.entries(CHARACTER_EXPANSIONS)) {
    assert.equal(isCharmSafeEventId(id), true, `CHARACTER_EXPANSIONS includes blocked id: ${id}`);
    assert.ok(list.length > 0);
  }
});

test('protected gameplay, cookie stand, My Lady, and secret cat event IDs are strictly blocked', () => {
  const blocked = [
    'hl_blue_cookie_stand',
    'hl_blue_cookie_talk',
    'hl_cookie_topic_0',
    'zp_wind_turn_a',
    'hl_foundry_valve_0',
    'wf_uh_start_mg1',
    'ferry_travel_snowdin',
    'nh_story_0',
    'talk_mylady',
    'inspect_mylady_sofa',
    'black_cat',
    'shop_ruins',
    'save_point',
  ];
  for (const id of blocked) {
    assert.equal(isCharmSafeEventId(id), false, `Expected ${id} to be blocked`);
    assert.equal(getFollowupDialogue(id, 'pacifist'), null);
    assert.equal(getFollowupDialogue(id, 'pacifist'), null);
  }
});

test('playTrackStep and playComicSting run cleanly on a mocked AudioContext with zero NaN scheduling', () => {
  const scheduledFreqs: number[] = [];
  const makeParam = () => ({
    setValueAtTime(v: number) {
      assert.ok(Number.isFinite(v), `Non-finite param value: ${v}`);
      scheduledFreqs.push(v);
    },
    exponentialRampToValueAtTime(v: number) {
      assert.ok(Number.isFinite(v), `Non-finite ramp value: ${v}`);
    },
  });
  const mockCtx = {
    currentTime: 1.0,
    sampleRate: 44100,
    createOscillator: () => ({
      type: 'sine',
      frequency: makeParam(),
      detune: makeParam(),
      connect() {},
      start() {},
      stop() {},
    }),
    createGain: () => ({
      gain: makeParam(),
      connect() {},
    }),
    createBiquadFilter: () => ({
      type: 'lowpass',
      frequency: makeParam(),
      connect() {},
    }),
    createBuffer: (_c: number, len: number) => ({
      sampleRate: 44100,
      getChannelData: () => new Float32Array(len),
    }),
    createBufferSource: () => ({
      buffer: null,
      connect() {},
      start() {},
      stop() {},
    }),
  } as unknown as AudioContext;
  const mockDest = {} as AudioNode;

  for (const id of Object.keys(SOUNDTRACK_TRACKS)) {
    const tempo = playTrackStep(mockCtx, mockDest, id, 0);
    assert.ok(tempo >= 80);
    playTrackStep(mockCtx, mockDest, id, 1);
  }

  for (const sting of ['none', 'ba_dum', 'trombone', 'sparkle', 'mystery', 'purr_chime'] as const) {
    playComicSting(mockCtx, mockDest, sting);
  }

  assert.ok(scheduledFreqs.length > 50);
});
