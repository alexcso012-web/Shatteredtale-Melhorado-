/**
 * Shatteredtale Original Multi-Voice WebAudio Soundtrack & Leitmotif Engine.
 *
 * Built around an original core Shatteredtale leitmotif (D minor / F major):
 *   D4 -> F4 -> A4 -> G4 -> F4 -> E4 -> C4 -> D4
 * Transformed across regions, character themes, battles, and emotional finales.
 *
 * Uses soft ADSR envelopes, gentle low-pass warmth, optional swing timing,
 * subtle echo tails, and filtered percussion — strictly zero harsh beeps.
 */
import type { ComicStingKind, MusicTrackDef, TrackVoice } from './types';

// Musical note frequencies (Hz)
const N = {
  _: 0,
  // Octave 2
  C2: 65.41, Cs2: 69.3, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  // Octave 3
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0,
  G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  // Octave 4
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99,
  G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  // Octave 5
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99,
  G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  // Octave 6
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
} as const;

/** Core Shatteredtale Leitmotif (shared melodic DNA across the soundtrack) */
export const SHATTEREDTALE_CORE_MOTIF: readonly number[] = [
  N.D4, N.F4, N.A4, N.G4, N.F4, N.E4, N.C4, N.D4,
];

export const SOUNDTRACK_TRACKS: Readonly<Record<string, MusicTrackDef>> = {
  // === 1. RUINS (Core Motif — delicate music-box echoes) ===
  ruins: {
    id: 'ruins',
    title: 'Ecos das Ruínas',
    motifGroup: 'core',
    tempoMs: 255,
    reverbMix: 0.22,
    lead: {
      wave: 'triangle',
      vol: 0.045,
      cutoff: 2200,
      gate: 1.5,
      notes: [
        N.D4, N.F4, N.A4, N._, N.G4, N.F4, N.E4, N._,
        N.C4, N.E4, N.G4, N._, N.F4, N.E4, N.D4, N._,
        N.D4, N.F4, N.A4, N.C5, N.Bb4, N.A4, N.G4, N._,
        N.F4, N.E4, N.D4, N.E4, N.C4, N._, N.D4, N._,
      ],
    },
    harmony: {
      wave: 'sine',
      vol: 0.022,
      gate: 1.2,
      notes: [
        N.F3, N.A3, N.D4, N.A3, N.G3, N.Bb3, N.E4, N.Bb3,
        N.E3, N.G3, N.C4, N.G3, N.F3, N.A3, N.D4, N.A3,
        N.F3, N.A3, N.D4, N.A3, N.D3, N.F3, N.Bb3, N.F3,
        N.E3, N.G3, N.A3, N.G3, N.E3, N.G3, N.F3, N._,
      ],
    },
    bass: {
      wave: 'sine',
      vol: 0.038,
      gate: 2.2,
      notes: [
        N.D3, N._, N._, N._, N.Bb2, N._, N._, N._,
        N.C3, N._, N._, N._, N.D3, N._, N._, N._,
        N.D3, N._, N._, N._, N.G3, N._, N._, N._,
        N.A3, N._, N._, N._, N.D3, N._, N._, N._,
      ],
    },
  },

  // === 2. HOME (Toriel — warm F-major hearth lullaby inversion of core motif) ===
  home: {
    id: 'home',
    title: 'Lareira Quieta',
    motifGroup: 'toriel',
    tempoMs: 310,
    reverbMix: 0.24,
    lead: {
      wave: 'sine',
      vol: 0.052,
      gate: 1.85,
      notes: [
        N.F4, N.A4, N.C5, N.A4, N.Bb4, N.A4, N.G4, N._,
        N.E4, N.G4, N.C5, N.G4, N.A4, N.G4, N.F4, N._,
        N.F4, N.A4, N.D5, N.C5, N.Bb4, N.A4, N.G4, N.F4,
        N.E4, N.F4, N.G4, N.A4, N.F4, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.018,
      cutoff: 1500,
      gate: 1.4,
      notes: [
        N.A3, N.C4, N.F4, N.C4, N.Bb3, N.D4, N.G4, N.D4,
        N.G3, N.C4, N.E4, N.C4, N.A3, N.C4, N.F4, N.C4,
        N.A3, N.D4, N.F4, N.D4, N.Bb3, N.D4, N.G4, N.D4,
        N.G3, N.Bb3, N.C4, N.E4, N.A3, N.C4, N.F4, N._,
      ],
    },
    bass: {
      wave: 'sine',
      vol: 0.036,
      gate: 2.5,
      notes: [
        N.F3, N._, N._, N._, N.G3, N._, N._, N._,
        N.C3, N._, N._, N._, N.F3, N._, N._, N._,
        N.D3, N._, N._, N._, N.Bb2, N._, N._, N._,
        N.C3, N._, N._, N._, N.F3, N._, N._, N._,
      ],
    },
  },

  // === 3. SNOWDIN (Breezy winter walk) ===
  snowdin: {
    id: 'snowdin',
    title: 'Passos na Neve',
    motifGroup: 'blue_zack',
    tempoMs: 215,
    reverbMix: 0.14,
    lead: {
      wave: 'triangle',
      vol: 0.044,
      cutoff: 2600,
      gate: 0.95,
      notes: [
        N.G4, N.B4, N.D5, N._, N.C5, N.B4, N.A4, N._,
        N.G4, N.A4, N.B4, N.D5, N.E5, N.D5, N.B4, N._,
        N.C5, N.E5, N.G5, N._, N.F5, N.E5, N.D5, N.C5,
        N.B4, N.C5, N.D5, N.A4, N.G4, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'sine',
      vol: 0.02,
      gate: 0.85,
      notes: [
        N.D4, N.G4, N.B4, N.G4, N.D4, N.Fs4, N.A4, N.Fs4,
        N.D4, N.G4, N.B4, N.G4, N.E4, N.G4, N.B4, N.G4,
        N.E4, N.G4, N.C5, N.G4, N.D4, N.G4, N.B4, N.G4,
        N.D4, N.Fs4, N.A4, N.C5, N.B4, N.G4, N.D4, N._,
      ],
    },
    bass: {
      wave: 'triangle',
      vol: 0.032,
      cutoff: 900,
      gate: 1.5,
      notes: [
        N.G3, N._, N.D3, N._, N.Fs3, N._, N.D3, N._,
        N.E3, N._, N.B2, N._, N.C3, N._, N.G3, N._,
        N.C3, N._, N.G3, N._, N.D3, N._, N.A3, N._,
        N.D3, N._, N.Fs3, N._, N.G3, N._, N.D3, N._,
      ],
    },
    drums: 'K..H..H.K..H..H.K..H..H.K..H.R..',
    drumVol: 0.014,
  },

  // === 4. TOWN (Lively Snowdin Village) ===
  town: {
    id: 'town',
    title: 'Praça das Luzes',
    motifGroup: 'blue_zack',
    tempoMs: 195,
    reverbMix: 0.1,
    lead: {
      wave: 'triangle',
      vol: 0.044,
      cutoff: 3000,
      gate: 0.9,
      notes: [
        N.C5, N.E5, N.G5, N.E5, N.D5, N.F5, N.A5, N.G5,
        N.E5, N.D5, N.C5, N.D5, N.E5, N.G5, N.E5, N._,
        N.F5, N.E5, N.D5, N.C5, N.D5, N.F5, N.G5, N.A5,
        N.G5, N.E5, N.D5, N.B4, N.C5, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'square',
      vol: 0.012,
      cutoff: 1200,
      gate: 0.65,
      notes: [
        N.E4, N._, N.G4, N._, N.F4, N._, N.A4, N._,
        N.E4, N._, N.G4, N._, N.C4, N._, N.E4, N._,
        N.F4, N._, N.A4, N._, N.G4, N._, N.B4, N._,
        N.E4, N._, N.G4, N._, N.C4, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'triangle',
      vol: 0.036,
      cutoff: 800,
      gate: 1.1,
      notes: [
        N.C3, N._, N.G3, N._, N.D3, N._, N.A3, N._,
        N.E3, N._, N.B3, N._, N.C3, N._, N.G3, N._,
        N.F3, N._, N.C4, N._, N.G3, N._, N.D4, N._,
        N.G3, N._, N.B3, N._, N.C3, N._, N._, N._,
      ],
    },
    drums: 'K.H.R.H.K.H.R.H.K.H.R.H.K.H.S.H.',
    drumVol: 0.016,
  },

  // === 5. GRILLBY'S (Cozy late-night blues/jazz lounge) ===
  grillbys: {
    id: 'grillbys',
    title: 'Café da Esquina',
    motifGroup: 'blue_zack',
    tempoMs: 265,
    swing: 0.16,
    reverbMix: 0.16,
    lead: {
      wave: 'sine',
      vol: 0.048,
      gate: 1.35,
      notes: [
        N.D4, N.F4, N.A4, N._, N.C5, N.B4, N.A4, N.F4,
        N.G4, N.Bb4, N.D5, N._, N.C5, N.A4, N.G4, N._,
        N.F4, N.A4, N.C5, N._, N.Bb4, N.A4, N.G4, N.F4,
        N.E4, N.G4, N.F4, N.E4, N.D4, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.018,
      cutoff: 1200,
      gate: 1.4,
      notes: [
        N.F3, N._, N.A3, N._, N.E3, N._, N.G3, N._,
        N.G3, N._, N.Bb3, N._, N.F3, N._, N.A3, N._,
        N.D3, N._, N.F3, N._, N.G3, N._, N.Bb3, N._,
        N.A3, N._, N.G3, N._, N.F3, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'sine',
      vol: 0.042,
      gate: 1.25,
      notes: [
        N.D3, N._, N.E3, N._, N.F3, N._, N.Fs3, N._,
        N.G3, N._, N.A3, N._, N.Bb3, N._, N.A3, N._,
        N.D3, N._, N.F3, N._, N.G3, N._, N.Bb3, N._,
        N.A3, N._, N.G3, N._, N.D3, N._, N._, N._,
      ],
    },
    drums: 'K..H..R.K..H..R.K..H..R.K..H.R.H',
    drumVol: 0.014,
  },

  // === 6. ZACK (Earnest, proud rookie Royal Guard march!) ===
  zack: {
    id: 'zack',
    title: 'Postura de Duas Semanas!',
    motifGroup: 'blue_zack',
    tempoMs: 135,
    reverbMix: 0.08,
    lead: {
      wave: 'square',
      vol: 0.025,
      cutoff: 2000,
      gate: 0.8,
      notes: [
        N.G4, N.G4, N.B4, N.D5, N.C5, N.B4, N.A4, N.D5,
        N.G4, N.B4, N.D5, N.G5, N.Fs5, N.E5, N.D5, N._,
        N.C5, N.C5, N.E5, N.G5, N.Fs5, N.E5, N.D5, N.C5,
        N.B4, N.D5, N.C5, N.A4, N.G4, N.D5, N.G4, N._,
      ],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.026,
      cutoff: 1800,
      gate: 0.75,
      notes: [
        N.B3, N.B3, N.D4, N.G4, N.E4, N.D4, N.C4, N.Fs4,
        N.B3, N.D4, N.G4, N.B4, N.A4, N.G4, N.Fs4, N._,
        N.E4, N.E4, N.G4, N.C5, N.A4, N.G4, N.Fs4, N.E4,
        N.D4, N.G4, N.E4, N.C4, N.B3, N.Fs4, N.B3, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.018,
      cutoff: 650,
      gate: 0.7,
      notes: [
        N.G2, N.D3, N.G2, N.D3, N.A2, N.D3, N.A2, N.D3,
        N.G2, N.D3, N.G2, N.B2, N.D3, N.A2, N.D3, N._,
        N.C3, N.G3, N.C3, N.G3, N.D3, N.A3, N.D3, N.Fs3,
        N.G3, N.D3, N.C3, N.D3, N.G2, N.D3, N.G2, N._,
      ],
    },
    drums: 'K.S.K.SSK.S.K.SHK.S.K.SSK.SHS.K.',
    drumVol: 0.024,
  },

  // === 7. WATERFALL (Shimmering echoing crystal harp) ===
  waterfall: {
    id: 'waterfall',
    title: 'Águas que Ecoam',
    motifGroup: 'waterfall_undyne',
    tempoMs: 260,
    reverbMix: 0.28,
    lead: {
      wave: 'sine',
      vol: 0.048,
      gate: 1.9,
      notes: [
        N.A4, N._, N.E4, N.A4, N.C5, N.B4, N.A4, N._,
        N.G4, N._, N.D4, N.G4, N.B4, N.A4, N.G4, N._,
        N.F4, N._, N.C4, N.F4, N.A4, N.G4, N.F4, N._,
        N.E4, N.G4, N.B4, N.A4, N.E4, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.02,
      cutoff: 2000,
      gate: 1.3,
      notes: [
        N.E4, N.A4, N.C5, N.E4, N.A4, N.C5, N.E4, N.A4,
        N.D4, N.G4, N.B4, N.D4, N.G4, N.B4, N.D4, N.G4,
        N.C4, N.F4, N.A4, N.C4, N.F4, N.A4, N.C4, N.F4,
        N.B3, N.E4, N.G4, N.B3, N.E4, N.G4, N.B3, N._,
      ],
    },
    bass: {
      wave: 'sine',
      vol: 0.036,
      gate: 2.8,
      notes: [
        N.A3, N._, N._, N._, N.A3, N._, N._, N._,
        N.G3, N._, N._, N._, N.G3, N._, N._, N._,
        N.F3, N._, N._, N._, N.F3, N._, N._, N._,
        N.E3, N._, N._, N._, N.E3, N._, N._, N._,
      ],
    },
  },

  // === 8. UNDYNE HOUSE (Energetic cozy cooking chaos!) ===
  undyne_house: {
    id: 'undyne_house',
    title: 'Cozinha em Chamas',
    motifGroup: 'waterfall_undyne',
    tempoMs: 165,
    reverbMix: 0.08,
    lead: {
      wave: 'triangle',
      vol: 0.045,
      cutoff: 2800,
      gate: 0.85,
      notes: [
        N.E4, N.G4, N.B4, N.D5, N.E5, N.D5, N.B4, N.G4,
        N.A4, N.C5, N.E5, N.D5, N.C5, N.B4, N.A4, N._,
        N.G4, N.B4, N.D5, N.E5, N.Fs5, N.E5, N.D5, N.B4,
        N.C5, N.B4, N.A4, N.Fs4, N.E4, N._, N.E4, N._,
      ],
    },
    bass: {
      wave: 'triangle',
      vol: 0.038,
      cutoff: 800,
      gate: 0.9,
      notes: [
        N.E3, N._, N.B2, N._, N.E3, N._, N.G3, N._,
        N.A3, N._, N.E3, N._, N.A3, N._, N.C4, N._,
        N.G3, N._, N.D3, N._, N.G3, N._, N.B3, N._,
        N.C3, N._, N.D3, N._, N.E3, N._, N.B2, N._,
      ],
    },
    drums: 'K.H.S.H.K.H.S.HHK.H.S.H.K.S.K.SS',
    drumVol: 0.02,
  },

  // === 9. UNDYNE & UNDYNE UNDYING ===
  undyne: {
    id: 'undyne',
    title: 'Lança da Justiça',
    motifGroup: 'waterfall_undyne',
    tempoMs: 122,
    reverbMix: 0.1,
    lead: {
      wave: 'sawtooth',
      vol: 0.026,
      cutoff: 2200,
      gate: 0.88,
      notes: [
        N.E4, N.G4, N.B4, N.E5, N.D5, N.B4, N.A4, N.G4,
        N.E4, N.B4, N.D5, N.E5, N.G5, N.Fs5, N.E5, N.D5,
        N.C5, N.E5, N.G5, N.Fs5, N.E5, N.D5, N.B4, N.A4,
        N.B4, N.E5, N.D5, N.B4, N.A4, N.G4, N.Fs4, N.E4,
      ],
    },
    harmony: {
      wave: 'square',
      vol: 0.015,
      cutoff: 1600,
      gate: 0.7,
      notes: [
        N.B3, N._, N.E4, N._, N.G4, N._, N.Fs4, N._,
        N.B3, N._, N.D4, N._, N.E4, N._, N.B3, N._,
        N.C4, N._, N.E4, N._, N.D4, N._, N.Fs4, N._,
        N.E4, N._, N.B3, N._, N.A3, N._, N.B3, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.022,
      cutoff: 650,
      gate: 0.85,
      notes: [
        N.E2, N.E2, N.G2, N.B2, N.E2, N.E2, N.D3, N.B2,
        N.C3, N.C3, N.D3, N.D3, N.E2, N.E2, N.G2, N.B2,
        N.C3, N.C3, N.G2, N.G2, N.D3, N.D3, N.A2, N.A2,
        N.E2, N.E2, N.B2, N.B2, N.A2, N.G2, N.Fs2, N.E2,
      ],
    },
    drums: 'K.HSK.HSK.HSK.SSK.HSK.HSK.HSS.SS',
    drumVol: 0.028,
  },

  undyne_undying: {
    id: 'undyne_undying',
    title: 'Determinação Imortal',
    motifGroup: 'waterfall_undyne',
    tempoMs: 112,
    reverbMix: 0.14,
    lead: {
      wave: 'sawtooth',
      vol: 0.028,
      cutoff: 2600,
      gate: 0.92,
      notes: [
        N.E5, N.D5, N.B4, N.E5, N.G5, N.Fs5, N.E5, N.D5,
        N.C5, N.D5, N.E5, N.B4, N.A4, N.B4, N.E5, N._,
        N.G5, N.Fs5, N.E5, N.D5, N.E5, N.G5, N.A5, N.G5,
        N.Fs5, N.E5, N.D5, N.B4, N.C5, N.D5, N.E5, N._,
      ],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.028,
      cutoff: 2200,
      gate: 0.8,
      notes: [
        N.G4, N._, N.E4, N._, N.B4, N._, N.A4, N._,
        N.E4, N._, N.G4, N._, N.Fs4, N._, N.E4, N._,
        N.B4, N._, N.G4, N._, N.C5, N._, N.B4, N._,
        N.A4, N._, N.Fs4, N._, N.G4, N._, N.B4, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 720,
      gate: 0.85,
      notes: [
        N.E2, N.E2, N.E2, N.G2, N.A2, N.A2, N.B2, N.B2,
        N.C3, N.C3, N.D3, N.D3, N.E2, N.E2, N.B2, N.E2,
        N.C3, N.C3, N.G2, N.G2, N.A2, N.A2, N.B2, N.B2,
        N.D3, N.D3, N.C3, N.B2, N.E2, N.E2, N.E2, N._,
      ],
    },
    drums: 'KHSHKHSHKHSHKSSSKHSHKHSHKHSHKSSS',
    drumVol: 0.03,
  },

  // === 10. HOTLAND / LAB / CORE / METTATON ===
  hotland: {
    id: 'hotland',
    title: 'Engrenagens de Magma',
    motifGroup: 'hotland_mettaton',
    tempoMs: 175,
    reverbMix: 0.08,
    lead: {
      wave: 'triangle',
      vol: 0.042,
      cutoff: 2400,
      gate: 0.85,
      notes: [
        N.C4, N.Eb4, N.G4, N.Bb4, N.G4, N.F4, N.Eb4, N.D4,
        N.C4, N.F4, N.Bb4, N.C5, N.Bb4, N.G4, N.F4, N.Eb4,
        N.C4, N.Eb4, N.G4, N.C5, N.Bb4, N.G4, N.F4, N.Eb4,
        N.D4, N.F4, N.G4, N.Bb4, N.C5, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'square',
      vol: 0.011,
      cutoff: 1200,
      gate: 0.55,
      notes: [
        N.G3, N._, N.Bb3, N._, N.C4, N._, N.G3, N._,
        N.F3, N._, N.Ab3, N._, N.Bb3, N._, N.F3, N._,
        N.Eb3, N._, N.G3, N._, N.Bb3, N._, N.Eb3, N._,
        N.G3, N._, N.B3, N._, N.C4, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.02,
      cutoff: 550,
      gate: 0.8,
      notes: [
        N.C3, N._, N.C3, N.Eb3, N.F3, N._, N.G3, N._,
        N.C3, N._, N.Bb2, N.G2, N.F2, N._, N.G2, N._,
        N.C3, N._, N.Eb3, N._, N.F3, N._, N.G3, N._,
        N.G2, N._, N.B2, N._, N.C3, N._, N._, N._,
      ],
    },
    drums: 'K.H.S.H.K.H.S.HHK.H.S.H.K.S.R.H.',
    drumVol: 0.022,
  },

  lab: {
    id: 'lab',
    title: 'Notas da Alphys',
    motifGroup: 'hotland_mettaton',
    tempoMs: 205,
    reverbMix: 0.1,
    lead: {
      wave: 'square',
      vol: 0.02,
      cutoff: 1600,
      gate: 0.72,
      notes: [
        N.G4, N.A4, N.C5, N.A4, N.G4, N.E4, N.D4, N.E4,
        N.G4, N.C5, N.D5, N.C5, N.A4, N.G4, N.E4, N._,
        N.F4, N.A4, N.C5, N.D5, N.E5, N.D5, N.C5, N.A4,
        N.G4, N.E4, N.D4, N.G4, N.C4, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'triangle',
      vol: 0.03,
      cutoff: 800,
      gate: 1.0,
      notes: [
        N.C3, N._, N.G3, N._, N.E3, N._, N.G3, N._,
        N.F3, N._, N.C4, N._, N.G3, N._, N.D4, N._,
        N.A3, N._, N.E3, N._, N.F3, N._, N.C4, N._,
        N.G3, N._, N.B3, N._, N.C3, N._, N._, N._,
      ],
    },
    drums: 'K..HR..HK..HR..HK..HR..HK..H.R..',
    drumVol: 0.015,
  },

  core: {
    id: 'core',
    title: 'Pulso do Núcleo',
    motifGroup: 'core',
    tempoMs: 132,
    reverbMix: 0.12,
    lead: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 2500,
      gate: 0.85,
      notes: [
        N.D4, N.F4, N.A4, N.G4, N.F4, N.E4, N.C4, N.D4,
        N.D4, N.A4, N.C5, N.Bb4, N.A4, N.G4, N.F4, N.E4,
        N.F4, N.A4, N.D5, N.C5, N.Bb4, N.A4, N.G4, N.F4,
        N.E4, N.G4, N.A4, N.C5, N.D5, N._, N.A4, N._,
      ],
    },
    harmony: {
      wave: 'square',
      vol: 0.014,
      cutoff: 1700,
      gate: 0.65,
      notes: [
        N.A3, N.D4, N.F4, N.D4, N.G3, N.C4, N.E4, N.C4,
        N.F3, N.Bb3, N.D4, N.Bb3, N.G3, N.A3, N.C4, N.A3,
        N.A3, N.D4, N.F4, N.D4, N.Bb3, N.D4, N.G4, N.D4,
        N.A3, N.C4, N.E4, N.G4, N.F4, N.D4, N.A3, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.022,
      cutoff: 680,
      gate: 0.8,
      notes: [
        N.D3, N.D3, N.F3, N.D3, N.C3, N.C3, N.E3, N.C3,
        N.Bb2, N.Bb2, N.D3, N.Bb2, N.A2, N.A2, N.C3, N.A2,
        N.D3, N.D3, N.F3, N.A3, N.G3, N.G3, N.Bb3, N.G3,
        N.A2, N.A2, N.E3, N.A3, N.D3, N.A2, N.D3, N._,
      ],
    },
    drums: 'K.HSK.HSK.HSK.SSK.HSK.HSK.HSKSSS',
    drumVol: 0.025,
  },

  mettaton: {
    id: 'mettaton',
    title: 'Drama Ao Vivo!',
    motifGroup: 'hotland_mettaton',
    tempoMs: 128,
    reverbMix: 0.1,
    lead: {
      wave: 'square',
      vol: 0.026,
      cutoff: 2800,
      gate: 0.85,
      notes: [
        N.A4, N.C5, N.E5, N.D5, N.C5, N.E5, N.G5, N.E5,
        N.A4, N.D5, N.F5, N.E5, N.D5, N.C5, N.B4, N.C5,
        N.A4, N.C5, N.E5, N.A5, N.G5, N.F5, N.E5, N.D5,
        N.E5, N.C5, N.D5, N.B4, N.A4, N.E5, N.A4, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 780,
      gate: 0.85,
      notes: [
        N.A2, N.A3, N.A2, N.G3, N.F2, N.F3, N.E2, N.E3,
        N.D2, N.D3, N.D2, N.F3, N.E2, N.E3, N.G2, N.G3,
        N.A2, N.A3, N.C3, N.C4, N.D3, N.D4, N.F3, N.F4,
        N.E3, N.E2, N.G2, N.B2, N.A2, N.E3, N.A2, N._,
      ],
    },
    drums: 'K.H.S.H.K.H.S.HHK.H.S.H.K.S.S.SS',
    drumVol: 0.028,
  },

  mettaton_ex_boss: {
    id: 'mettaton_ex_boss',
    title: 'Brilho em Alta Tensão',
    motifGroup: 'hotland_mettaton',
    tempoMs: 120,
    reverbMix: 0.12,
    lead: {
      wave: 'sawtooth',
      vol: 0.026,
      cutoff: 3000,
      gate: 0.88,
      notes: [
        N.A4, N.C5, N.E5, N.A5, N.G5, N.E5, N.D5, N.E5,
        N.F5, N.E5, N.D5, N.C5, N.B4, N.D5, N.E5, N._,
        N.C5, N.E5, N.G5, N.A5, N.G5, N.F5, N.E5, N.D5,
        N.E5, N.D5, N.C5, N.B4, N.A4, N.E5, N.A5, N._,
      ],
    },
    harmony: {
      wave: 'square',
      vol: 0.015,
      cutoff: 1800,
      gate: 0.6,
      notes: [
        N.E4, N._, N.A4, N._, N.G4, N._, N.B4, N._,
        N.A4, N._, N.F4, N._, N.E4, N._, N.G4, N._,
        N.G4, N._, N.C5, N._, N.B4, N._, N.G4, N._,
        N.E4, N._, N.G4, N._, N.E4, N._, N.A4, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 800,
      gate: 0.82,
      notes: [
        N.A2, N.A3, N.G2, N.G3, N.F2, N.F3, N.E2, N.E3,
        N.D2, N.D3, N.F2, N.F3, N.E2, N.E3, N.G2, N.G3,
        N.C3, N.C4, N.B2, N.B3, N.A2, N.A3, N.G2, N.G3,
        N.F2, N.F3, N.E2, N.E3, N.A2, N.A3, N.A2, N._,
      ],
    },
    drums: 'KHSHKHSKKHSHKSSSKHSHKHSKKHSHKSSS',
    drumVol: 0.028,
  },

  mettaton_neo: {
    id: 'mettaton_neo',
    title: 'Último Holofote',
    motifGroup: 'eerie',
    tempoMs: 145,
    reverbMix: 0.2,
    lead: {
      wave: 'sawtooth',
      vol: 0.02,
      cutoff: 1400,
      gate: 0.7,
      notes: [N.A4, N._, N.E4, N._, N.F4, N._, N.E4, N._, N.D4, N._, N.C4, N._, N.B3, N._, N.A3, N._],
    },
    bass: {
      wave: 'sine',
      vol: 0.036,
      gate: 2.0,
      notes: [N.A2, N._, N._, N._, N.G2, N._, N._, N._, N.F2, N._, N._, N._, N.E2, N._, N._, N._],
    },
    drums: 'K.......K.......K.......K...S...',
    drumVol: 0.02,
  },

  muffet: {
    id: 'muffet',
    title: 'Valsa da Vitrine',
    motifGroup: 'hotland_mettaton',
    tempoMs: 142,
    reverbMix: 0.1,
    lead: {
      wave: 'triangle',
      vol: 0.044,
      cutoff: 2700,
      gate: 0.85,
      notes: [
        N.E4, N.G4, N.B4, N.E5, N.Eb5, N.B4, N.G4, N.E4,
        N.F4, N.A4, N.C5, N.E5, N.D5, N.B4, N.A4, N.G4,
        N.E4, N.G4, N.B4, N.Fs5, N.E5, N.D5, N.B4, N.G4,
        N.A4, N.B4, N.C5, N.Eb5, N.E5, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'triangle',
      vol: 0.035,
      cutoff: 700,
      gate: 0.9,
      notes: [
        N.E3, N._, N.B2, N._, N.E3, N._, N.B2, N._,
        N.F3, N._, N.C3, N._, N.G3, N._, N.D3, N._,
        N.E3, N._, N.B2, N._, N.G3, N._, N.D3, N._,
        N.A3, N._, N.B2, N._, N.E3, N._, N._, N._,
      ],
    },
    drums: 'K.H.R.H.K.H.R.H.K.H.R.H.K.R.S.H.',
    drumVol: 0.018,
  },

  date: {
    id: 'date',
    title: 'Encontro Fora do Roteiro',
    motifGroup: 'blue_zack',
    tempoMs: 210,
    reverbMix: 0.16,
    lead: {
      wave: 'sine',
      vol: 0.05,
      gate: 1.35,
      notes: [
        N.E4, N.G4, N.B4, N.D5, N.C5, N.B4, N.A4, N.G4,
        N.F4, N.A4, N.C5, N.E5, N.D5, N.C5, N.B4, N._,
        N.E4, N.G4, N.C5, N.E5, N.D5, N.B4, N.A4, N.G4,
        N.F4, N.A4, N.G4, N.F4, N.E4, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.019,
      cutoff: 1800,
      gate: 1.1,
      notes: [
        N.G3, N.B3, N.D4, N.B3, N.A3, N.C4, N.E4, N.C4,
        N.F3, N.A3, N.C4, N.A3, N.G3, N.B3, N.D4, N.B3,
        N.C4, N.E4, N.G4, N.E4, N.B3, N.D4, N.G4, N.D4,
        N.A3, N.C4, N.B3, N.D4, N.G3, N._, N._, N._,
      ],
    },
  },

  // === 11. NEW HOME / JUDGEMENT / BLUE BOSS (Emotional Climax of Core Motif!) ===
  new_home: {
    id: 'new_home',
    title: 'Memórias de um Lar',
    motifGroup: 'core',
    tempoMs: 285,
    reverbMix: 0.28,
    lead: {
      wave: 'triangle',
      vol: 0.05,
      cutoff: 2000,
      gate: 1.9,
      notes: [
        N.D4, N.F4, N.A4, N.G4, N.F4, N.E4, N.C4, N.D4,
        N.F4, N.A4, N.C5, N.Bb4, N.A4, N.G4, N.F4, N._,
        N.D4, N.F4, N.A4, N.D5, N.C5, N.Bb4, N.A4, N.G4,
        N.F4, N.E4, N.D4, N.E4, N.C4, N._, N.D4, N._,
      ],
    },
    harmony: {
      wave: 'sine',
      vol: 0.025,
      gate: 1.7,
      notes: [
        N.A3, N._, N.D4, N._, N.G3, N._, N.C4, N._,
        N.A3, N._, N.C4, N._, N.Bb3, N._, N.A3, N._,
        N.F3, N._, N.A3, N._, N.G3, N._, N.Bb3, N._,
        N.A3, N._, N.G3, N._, N.F3, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'sine',
      vol: 0.04,
      gate: 2.8,
      notes: [
        N.D3, N._, N._, N._, N.C3, N._, N._, N._,
        N.F3, N._, N._, N._, N.Bb2, N._, N._, N._,
        N.D3, N._, N._, N._, N.G3, N._, N._, N._,
        N.A3, N._, N._, N._, N.D3, N._, N._, N._,
      ],
    },
  },

  judgement: {
    id: 'judgement',
    title: 'Corredor do Silêncio',
    motifGroup: 'core',
    tempoMs: 360,
    reverbMix: 0.3,
    lead: {
      wave: 'sine',
      vol: 0.048,
      gate: 2.2,
      notes: [N.D4, N._, N.F4, N.A4, N._, N.G4, N.F4, N._, N.E4, N._, N.C4, N.D4, N._, N._, N._, N._],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.018,
      cutoff: 1200,
      gate: 2.4,
      notes: [N.A3, N._, N._, N._, N.Bb3, N._, N._, N._, N.G3, N._, N._, N._, N.F3, N._, N._, N._],
    },
    drums: 'R...R...R...R...',
    drumVol: 0.008,
  },

  blue_boss: {
    id: 'blue_boss',
    title: 'Última Promessa de Blue',
    motifGroup: 'core',
    tempoMs: 112,
    reverbMix: 0.12,
    lead: {
      wave: 'square',
      vol: 0.026,
      cutoff: 2600,
      gate: 0.85,
      notes: [
        N.D4, N.D4, N.D5, N.A4, N._, N.Ab4, N.G4, N.F4,
        N.D4, N.F4, N.G4, N.A4, N.C5, N.Bb4, N.A4, N.G4,
        N.D4, N.F4, N.A4, N.D5, N.C5, N.Bb4, N.A4, N.F4,
        N.E4, N.G4, N.F4, N.E4, N.D4, N._, N.A4, N._,
      ],
    },
    harmony: {
      wave: 'sawtooth',
      vol: 0.014,
      cutoff: 1600,
      gate: 0.7,
      notes: [
        N.F3, N._, N.A3, N._, N.D4, N._, N.C4, N._,
        N.Bb3, N._, N.D4, N._, N.E4, N._, N.C4, N._,
        N.A3, N._, N.D4, N._, N.G3, N._, N.Bb3, N._,
        N.A3, N._, N.G3, N._, N.F3, N._, N.A3, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 720,
      gate: 0.85,
      notes: [
        N.D2, N.D2, N.D3, N.D2, N.C2, N.C2, N.C3, N.C2,
        N.Bb2, N.Bb2, N.F2, N.Bb2, N.A2, N.A2, N.E3, N.A2,
        N.D2, N.D2, N.F2, N.A2, N.G2, N.G2, N.Bb2, N.G2,
        N.A2, N.A2, N.C3, N.E3, N.D2, N.A2, N.D2, N._,
      ],
    },
    drums: 'KHSHKHSSKHSHKHSSKHSHKHSSKHSSKSSS',
    drumVol: 0.028,
  },

  asgore: {
    id: 'asgore',
    title: 'Peso da Coroa',
    motifGroup: 'core',
    tempoMs: 138,
    reverbMix: 0.16,
    lead: {
      wave: 'sawtooth',
      vol: 0.025,
      cutoff: 2000,
      gate: 0.92,
      notes: [
        N.B3, N.D4, N.Fs4, N.B4, N.A4, N.Fs4, N.E4, N.D4,
        N.B3, N.E4, N.G4, N.B4, N.A4, N.G4, N.Fs4, N.E4,
        N.D4, N.Fs4, N.A4, N.B4, N.A4, N.Fs4, N.E4, N.D4,
        N.E4, N.Fs4, N.G4, N.Fs4, N.E4, N.D4, N.B3, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 600,
      gate: 1.0,
      notes: [
        N.B2, N.B2, N.Fs2, N.B2, N.G2, N.G2, N.D3, N.G2,
        N.E2, N.E2, N.B2, N.E2, N.Fs2, N.Fs2, N.C3, N.Fs2,
        N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.E3, N.A2,
        N.B2, N.Fs2, N.G2, N.A2, N.B2, N._, N._, N._,
      ],
    },
    drums: 'K.HSK.H.K.HSK.SSK.HSK.H.K.S.S.K.',
    drumVol: 0.026,
  },

  // === 12. FLOWEY / ASRIEL / ENDING ===
  flowey: {
    id: 'flowey',
    title: 'Sorriso de Pétalas',
    motifGroup: 'flowey_asriel',
    tempoMs: 185,
    lead: {
      wave: 'square',
      vol: 0.02,
      cutoff: 1900,
      gate: 0.78,
      notes: [N.C5, N.E5, N.D5, N.E5, N.C5, N.E5, N.G5, N.E5, N.C5, N.E5, N.D5, N.E5, N.F5, N.E5, N.D5, N.C5],
    },
    bass: {
      wave: 'triangle',
      vol: 0.028,
      cutoff: 700,
      gate: 0.9,
      notes: [N.C3, N._, N.G3, N._, N.C3, N._, N.G3, N._, N.F3, N._, N.G3, N._, N.C3, N._, N.G2, N._],
    },
  },

  omega_flowey: {
    id: 'omega_flowey',
    title: 'Estática do Caos',
    motifGroup: 'eerie',
    tempoMs: 112,
    lead: {
      wave: 'sawtooth',
      vol: 0.022,
      cutoff: 2400,
      detune: 14,
      gate: 0.65,
      notes: [N.A3, N.A4, N.Bb3, N.Bb4, N.B3, N.B4, N.Ab3, N.C5, N.G3, N.D5, N.Fs3, N.Eb5],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 500,
      detune: -18,
      gate: 0.85,
      notes: [N.A2, N._, N.Bb2, N._, N.B2, N._, N.G2, N._, N.F2, N._, N.E2, N._],
    },
    drums: 'KSSKHSKKSSKH',
    drumVol: 0.028,
  },

  asriel_hopes: {
    id: 'asriel_hopes',
    title: 'Céu Aberto',
    motifGroup: 'flowey_asriel',
    tempoMs: 128,
    reverbMix: 0.16,
    lead: {
      wave: 'triangle',
      vol: 0.048,
      cutoff: 3200,
      gate: 1.05,
      notes: [
        N.F4, N.A4, N.C5, N.F5, N.E5, N.C5, N.Bb4, N.A4,
        N.F4, N.A4, N.D5, N.C5, N.Bb4, N.A4, N.G4, N._,
        N.F4, N.A4, N.C5, N.E5, N.F5, N.E5, N.D5, N.C5,
        N.Bb4, N.C5, N.D5, N.E5, N.F5, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'sine',
      vol: 0.022,
      gate: 0.9,
      notes: [
        N.A3, N.C4, N.F4, N.C4, N.G3, N.C4, N.E4, N.C4,
        N.D3, N.F3, N.Bb3, N.F3, N.C3, N.E3, N.G3, N.E3,
        N.A3, N.C4, N.F4, N.C4, N.Bb3, N.D4, N.F4, N.D4,
        N.G3, N.Bb3, N.C4, N.E4, N.A3, N.C4, N.F4, N._,
      ],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.022,
      cutoff: 720,
      gate: 0.9,
      notes: [
        N.F2, N.F3, N.F2, N.F3, N.C3, N.C4, N.C3, N.C4,
        N.D3, N.D4, N.D3, N.D4, N.Bb2, N.Bb3, N.C3, N.C4,
        N.F2, N.F3, N.F2, N.F3, N.G2, N.G3, N.G2, N.G3,
        N.Bb2, N.Bb3, N.C3, N.C4, N.F2, N.C3, N.F3, N._,
      ],
    },
    drums: 'K.HSK.H.K.HSK.SSK.HSK.H.K.S.S.SS',
    drumVol: 0.026,
  },

  his_theme: {
    id: 'his_theme',
    title: 'Uma Canção Para Você',
    motifGroup: 'flowey_asriel',
    tempoMs: 325,
    reverbMix: 0.3,
    lead: {
      wave: 'sine',
      vol: 0.056,
      gate: 2.2,
      notes: [
        N.F4, N.C5, N.Bb4, N.F4, N.A4, N.Bb4, N.C5, N._,
        N.F4, N.C5, N.Bb4, N.F4, N.A4, N.G4, N.F4, N._,
        N.G4, N.A4, N.Bb4, N.C5, N.D5, N.C5, N.Bb4, N.A4,
        N.G4, N.A4, N.G4, N.F4, N._, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'triangle',
      vol: 0.02,
      cutoff: 1400,
      gate: 2.0,
      notes: [
        N.A3, N._, N.F3, N._, N.Bb3, N._, N.C4, N._,
        N.A3, N._, N.G3, N._, N.F3, N._, N._, N._,
        N.Bb3, N._, N.D4, N._, N.C4, N._, N.A3, N._,
        N.G3, N._, N.C4, N._, N.F3, N._, N._, N._,
      ],
    },
  },

  surface_sunset: {
    id: 'surface_sunset',
    title: 'Horizonte Dourado',
    motifGroup: 'core',
    tempoMs: 280,
    reverbMix: 0.28,
    lead: {
      wave: 'triangle',
      vol: 0.05,
      cutoff: 2400,
      gate: 2.0,
      notes: [
        N.F4, N.A4, N.C5, N.E5, N.D5, N.C5, N.A4, N.G4,
        N.F4, N.G4, N.A4, N.C5, N.Bb4, N.A4, N.G4, N._,
        N.F4, N.A4, N.C5, N.F5, N.E5, N.D5, N.C5, N.A4,
        N.G4, N.A4, N.Bb4, N.C5, N.F4, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'sine',
      vol: 0.036,
      gate: 2.8,
      notes: [
        N.F3, N._, N._, N._, N.E3, N._, N._, N._,
        N.D3, N._, N._, N._, N.C3, N._, N._, N._,
        N.Bb2, N._, N._, N._, N.A2, N._, N._, N._,
        N.G2, N._, N.C3, N._, N.F3, N._, N._, N._,
      ],
    },
  },

  credits: {
    id: 'credits',
    title: 'Até Logo, Subterrâneo',
    motifGroup: 'core',
    tempoMs: 185,
    reverbMix: 0.14,
    lead: {
      wave: 'triangle',
      vol: 0.046,
      cutoff: 2800,
      gate: 1.0,
      notes: [
        N.F4, N.A4, N.C5, N.D5, N.C5, N.A4, N.G4, N.F4,
        N.G4, N.A4, N.Bb4, N.C5, N.D5, N.C5, N.Bb4, N.A4,
        N.F4, N.A4, N.C5, N.F5, N.E5, N.D5, N.C5, N.A4,
        N.G4, N.A4, N.Bb4, N.C5, N.F5, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'sine',
      vol: 0.02,
      gate: 1.1,
      notes: [
        N.A3, N.C4, N.F4, N.C4, N.A3, N.C4, N.G3, N.Bb3,
        N.Bb3, N.D4, N.G4, N.D4, N.C4, N.E4, N.G4, N.E4,
        N.A3, N.C4, N.F4, N.C4, N.Bb3, N.D4, N.F4, N.D4,
        N.G3, N.Bb3, N.C4, N.E4, N.A3, N._, N._, N._,
      ],
    },
    drums: 'K.H.S.H.K.H.S.H.K.H.S.H.K.S.K.H.',
    drumVol: 0.018,
  },

  // === 13. STANDARD BATTLE / BOSS ===
  battle: {
    id: 'battle',
    title: 'Encontro no Caminho',
    motifGroup: 'battle',
    tempoMs: 148,
    lead: {
      wave: 'square',
      vol: 0.022,
      cutoff: 2100,
      gate: 0.78,
      notes: [N.D4, N.D4, N.A4, N.G4, N.D4, N.C4, N.D4, N.Bb4, N.A4, N.G4, N.F4, N.E4, N.D4, N.C4, N.D4, N._],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.02,
      cutoff: 600,
      gate: 0.8,
      notes: [N.D3, N.D3, N.F3, N.D3, N.Bb2, N.Bb2, N.C3, N.C3, N.D3, N.D3, N.F3, N.E3, N.D3, N.A2, N.D3, N._],
    },
    drums: 'K.H.S.H.K.H.S.HH',
    drumVol: 0.022,
  },

  boss: {
    id: 'boss',
    title: 'Coração em Alerta',
    motifGroup: 'battle',
    tempoMs: 134,
    lead: {
      wave: 'sawtooth',
      vol: 0.024,
      cutoff: 2300,
      gate: 0.85,
      notes: [N.D4, N.F4, N.A4, N.D5, N.C5, N.A4, N.G4, N.F4, N.D4, N.F4, N.A4, N.C5, N.Bb4, N.A4, N.G4, N.E4],
    },
    bass: {
      wave: 'sawtooth',
      vol: 0.022,
      cutoff: 650,
      gate: 0.85,
      notes: [N.D2, N.D2, N.F2, N.A2, N.G2, N.G2, N.Bb2, N.G2, N.A2, N.A2, N.C3, N.E3, N.D2, N.A2, N.D2, N._],
    },
    drums: 'K.HSK.HSK.HSK.SS',
    drumVol: 0.026,
  },

  // === 14. EERIE / SILENCE / GENOCIDE ===
  tense: {
    id: 'tense',
    title: 'Ar Pesado',
    motifGroup: 'eerie',
    tempoMs: 360,
    reverbMix: 0.28,
    lead: { wave: 'triangle', vol: 0.026, cutoff: 950, gate: 1.8, notes: [N.D3, N._, N.Eb3, N._, N.D3, N.F3, N.Cs3, N._] },
    bass: { wave: 'sine', vol: 0.032, gate: 3.0, notes: [N.D2, N._, N._, N._, N.Cs2, N._, N._, N._] },
  },

  gaster: {
    id: 'gaster',
    title: 'Entre Códigos',
    motifGroup: 'eerie',
    tempoMs: 280,
    reverbMix: 0.3,
    lead: { wave: 'triangle', vol: 0.03, cutoff: 1300, detune: 8, gate: 1.1, notes: [N.Bb3, N.B3, N.D4, N.B3, N.A3, N.Bb3, N.C4, N.Bb3] },
    bass: { wave: 'sine', vol: 0.03, detune: -6, gate: 2.5, notes: [N.D2, N._, N._, N._, N.Eb2, N._, N._, N._] },
  },

  true_lab: {
    id: 'true_lab',
    title: 'Sala Esquecida',
    motifGroup: 'eerie',
    tempoMs: 320,
    reverbMix: 0.28,
    lead: { wave: 'sine', vol: 0.032, detune: -10, gate: 1.7, notes: [N.A3, N.Bb3, N._, N.G3, N.Ab3, N._, N.B3, N.Fs3] },
    bass: { wave: 'sine', vol: 0.028, gate: 3.0, notes: [N.A2, N._, N._, N._, N.Ab2, N._, N._, N._] },
  },

  // === 15. SECRET BLACK CAT BACKSTAGE THEME ("Gata Preta")! ===
  black_cat: {
    id: 'black_cat',
    title: 'Ronronar nos Bastidores',
    motifGroup: 'secret_cat',
    tempoMs: 175,
    swing: 0.19,
    reverbMix: 0.14,
    lead: {
      wave: 'triangle',
      vol: 0.048,
      cutoff: 2900,
      gate: 0.82,
      notes: [
        N.E4, N.G4, N.Bb4, N.A4, N._, N.G4, N.E4, N.D4,
        N.E4, N.A4, N.B4, N.C5, N._, N.B4, N.A4, N.G4,
        N.F4, N.A4, N.C5, N.Bb4, N._, N.A4, N.F4, N.E4,
        N.Eb4, N.Fs4, N.A4, N.G4, N.E4, N._, N._, N._,
      ],
    },
    harmony: {
      wave: 'sine',
      vol: 0.02,
      gate: 0.9,
      notes: [
        N.B3, N._, N.D4, N._, N.C4, N._, N.E4, N._,
        N.C4, N._, N.E4, N._, N.B3, N._, N.D4, N._,
        N.A3, N._, N.C4, N._, N.Bb3, N._, N.D4, N._,
        N.A3, N._, N.C4, N._, N.B3, N._, N._, N._,
      ],
    },
    bass: {
      wave: 'sine',
      vol: 0.042,
      gate: 1.05,
      notes: [
        N.E3, N._, N.G3, N._, N.A3, N._, N.Bb3, N._,
        N.B3, N._, N.A3, N._, N.G3, N._, N.Fs3, N._,
        N.F3, N._, N.A3, N._, N.Bb3, N._, N.A3, N._,
        N.B2, N._, N.Eb3, N._, N.E3, N._, N._, N._,
      ],
    },
    drums: 'K..H..R.K..H..R.K..H..R.K..HR.S.',
    drumVol: 0.016,
  },
};

// Map alternate/extended track aliases from Ov()/Pv() cleanly to our full compositions
const TRACK_ALIASES: Readonly<Record<string, string>> = {
  toriel_battle: 'boss',
  royal_guards_battle: 'battle',
  mettaton_show: 'mettaton',
  asriel_phase2: 'asriel_hopes',
  endogeny_battle: 'true_lab',
  final_froggit_battle: 'battle',
  knight_knight_battle: 'boss',
  madjick_battle: 'boss',
  chara_void: 'tense',
  genocide_ambient: 'tense',
};

export function resolveTrackDef(trackId: string): MusicTrackDef | null {
  if (!trackId || trackId === 'none') return null;
  const direct = SOUNDTRACK_TRACKS[trackId];
  if (direct) return direct;
  const alias = TRACK_ALIASES[trackId];
  if (alias && SOUNDTRACK_TRACKS[alias]) return SOUNDTRACK_TRACKS[alias];
  return SOUNDTRACK_TRACKS.tense;
}

/** Play a single enveloped, optionally low-pass-filtered oscillator note */
function triggerVoiceNote(
  ctx: AudioContext,
  dest: AudioNode,
  voice: TrackVoice,
  freq: number,
  startTime: number,
  durSec: number,
  reverbMix = 0,
): void {
  if (freq <= 0 || !Number.isFinite(freq)) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = voice.wave;
    osc.frequency.setValueAtTime(freq, startTime);
    if (voice.detune) osc.detune.setValueAtTime(voice.detune, startTime);

    const gate = voice.gate ?? 0.9;
    const totalDur = Math.max(0.05, durSec * gate);
    const attack = Math.min(0.025, totalDur * 0.22);
    const peak = Math.max(0.0005, voice.vol);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peak, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + totalDur);

    let chainEnd: AudioNode = osc;
    if (voice.cutoff && ctx.createBiquadFilter) {
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(voice.cutoff, startTime);
      chainEnd.connect(filt);
      chainEnd = filt;
    }
    chainEnd.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + totalDur + 0.03);

    // Subtle soft echo tail for atmospheric warmth (zero FeedbackNode overhead!)
    if (reverbMix > 0.05) {
      const echoOsc = ctx.createOscillator();
      const echoGain = ctx.createGain();
      echoOsc.type = 'sine';
      echoOsc.frequency.setValueAtTime(freq, startTime + 0.16);
      echoGain.gain.setValueAtTime(0.0001, startTime + 0.16);
      echoGain.gain.exponentialRampToValueAtTime(peak * reverbMix, startTime + 0.19);
      echoGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16 + totalDur * 1.15);
      echoOsc.connect(echoGain);
      echoGain.connect(dest);
      echoOsc.start(startTime + 0.16);
      echoOsc.stop(startTime + 0.19 + totalDur * 1.15);
    }
  } catch {
    // Ignore audio scheduling errors during tab suspend/cleanup
  }
}

let cachedNoise: AudioBuffer | null = null;
function getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  try {
    if (cachedNoise && cachedNoise.sampleRate === ctx.sampleRate) return cachedNoise;
    const len = Math.floor(ctx.sampleRate * 0.15);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    cachedNoise = buf;
    return buf;
  } catch {
    return null;
  }
}

function triggerDrum(
  ctx: AudioContext,
  dest: AudioNode,
  kind: string,
  startTime: number,
  vol: number,
): void {
  if (kind === '.' || kind === ' ') return;
  try {
    if (kind === 'K') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, startTime);
      osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);
      g.gain.setValueAtTime(vol * 1.4, startTime);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
      osc.connect(g);
      g.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.12);
    } else if (kind === 'S' || kind === 'H' || kind === 'R') {
      const buf = getNoiseBuffer(ctx);
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      const dur = kind === 'S' ? 0.09 : kind === 'R' ? 0.035 : 0.028;
      const peak = kind === 'S' ? vol * 0.85 : kind === 'R' ? vol * 0.45 : vol * 0.35;
      g.gain.setValueAtTime(peak, startTime);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      src.connect(g);
      g.connect(dest);
      src.start(startTime);
      src.stop(startTime + dur + 0.01);
    }
  } catch {
    // Ignore WebAudio noise errors
  }
}

/**
 * Play one full step of a multi-voice track on the game's AudioContext.
 * Returns the timer interval (ms) for this track.
 */
export function playTrackStep(
  ctx: AudioContext | null,
  dest: AudioNode | null,
  trackId: string,
  stepIndex: number,
): number {
  const def = resolveTrackDef(trackId);
  if (!def || !ctx || !dest) return 240;

  const baseSec = def.tempoMs / 1000;
  const swingOffset =
    def.swing && stepIndex % 2 === 1 ? baseSec * def.swing : 0;
  const t0 = ctx.currentTime + swingOffset;

  const leadFreq = def.lead.notes[stepIndex % def.lead.notes.length] ?? 0;
  triggerVoiceNote(ctx, dest, def.lead, leadFreq, t0, baseSec, def.reverbMix ?? 0);

  if (def.harmony) {
    const hFreq = def.harmony.notes[stepIndex % def.harmony.notes.length] ?? 0;
    triggerVoiceNote(ctx, dest, def.harmony, hFreq, t0, baseSec, (def.reverbMix ?? 0) * 0.6);
  }
  if (def.bass) {
    const bFreq = def.bass.notes[stepIndex % def.bass.notes.length] ?? 0;
    triggerVoiceNote(ctx, dest, def.bass, bFreq, t0, baseSec, 0);
  }
  if (def.drums) {
    const dChar = def.drums[stepIndex % def.drums.length];
    triggerDrum(ctx, dest, dChar, t0, def.drumVol ?? 0.016);
  }
  return def.tempoMs;
}

/** Subtle comedic or heartwarming one-shot audio sting */
export function playComicSting(
  ctx: AudioContext | null,
  dest: AudioNode | null,
  kind: ComicStingKind,
): void {
  if (!ctx || !dest || kind === 'none') return;
  const t = ctx.currentTime;
  try {
    if (kind === 'ba_dum') {
      triggerDrum(ctx, dest, 'K', t, 0.03);
      triggerDrum(ctx, dest, 'S', t + 0.12, 0.03);
      triggerDrum(ctx, dest, 'H', t + 0.25, 0.028);
    } else if (kind === 'trombone') {
      const seq = [N.D4, N.Cs4, N.C4, N.B3];
      seq.forEach((f, idx) => {
        triggerVoiceNote(
          ctx,
          dest,
          { wave: 'sawtooth', vol: 0.022, cutoff: 900, gate: idx === 3 ? 2.4 : 0.9, notes: [f] },
          f,
          t + idx * 0.16,
          0.16,
          0,
        );
      });
    } else if (kind === 'sparkle' || kind === 'purr_chime') {
      const seq =
        kind === 'purr_chime'
          ? [N.F4, N.A4, N.C5, N.E5, N.F5]
          : [N.G4, N.B4, N.D5, N.G5];
      seq.forEach((f, idx) => {
        triggerVoiceNote(
          ctx,
          dest,
          { wave: 'sine', vol: 0.035, gate: 1.9, notes: [f] },
          f,
          t + idx * 0.065,
          0.18,
          0.18,
        );
      });
    } else if (kind === 'mystery') {
      [N.C4, N.Eb4, N.B4].forEach((f, idx) => {
        triggerVoiceNote(
          ctx,
          dest,
          { wave: 'triangle', vol: 0.03, cutoff: 1400, gate: 1.6, notes: [f] },
          f,
          t + idx * 0.11,
          0.22,
          0.22,
        );
      });
    }
  } catch {
    // Ignore audio sting errors
  }
}
