/**
 * Types for Shatteredtale's additive Character, Humor & Soundtrack module.
 */

export type CharmRoute = 'pacifist' | 'neutral' | 'genocide';

export type ComicStingKind = 'none' | 'ba_dum' | 'trombone' | 'sparkle' | 'mystery' | 'purr_chime';

export interface CharmLine {
  text: string;
  speaker?: string;
  portrait?: string;
  voice?: string;
}

export interface CharmEntry {
  /** Which repeat visit (2 = 2nd inspect, 3 = 3rd inspect, etc.) triggers this */
  minVisit: number;
  lines: CharmLine[];
  /** Optional subtle audio punctuation played softly when the joke/moment lands */
  sting?: ComicStingKind;
  /** Optional route restriction; omitted means Pacifist & Neutral (never absurd on Genocide) */
  routes?: readonly CharmRoute[];
}

export type WaveType = 'sine' | 'triangle' | 'square' | 'sawtooth';

export interface TrackVoice {
  wave: WaveType;
  vol: number;
  /** Frequency in Hz (0 = rest) */
  notes: readonly number[];
  /** Relative octave/note duration ratio (1 = normal step, 0.5 = staccato, 1.8 = legato) */
  gate?: number;
  /** Soft detune in cents for warmth/chorus or eerie tension */
  detune?: number;
  /** Optional cutoff frequency for low-pass filter on this voice */
  cutoff?: number;
}

export interface MusicTrackDef {
  id: string;
  title: string;
  motifGroup:
    | 'core'
    | 'toriel'
    | 'blue_zack'
    | 'waterfall_undyne'
    | 'hotland_mettaton'
    | 'flowey_asriel'
    | 'eerie'
    | 'secret_cat'
    | 'battle';
  tempoMs: number;
  swing?: number; // 0..0.28 for laid-back jazzy feel
  reverbMix?: number; // subtle echo tail strength (0..0.28)
  lead: TrackVoice;
  harmony?: TrackVoice;
  bass?: TrackVoice;
  /** Pattern of drum chars per step: 'K'=kick, 'S'=snare, 'H'=hat, 'R'=rim, '.'=rest */
  drums?: string;
  drumVol?: number;
}
