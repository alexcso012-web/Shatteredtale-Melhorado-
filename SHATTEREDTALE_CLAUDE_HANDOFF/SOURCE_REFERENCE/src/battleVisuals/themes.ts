/**
 * Complete visual theme & coverage registry for ALL Shatteredtale V4.2 battles
 * across Pacifist, Neutral, Genocide, optional, and special encounters.
 */

export type ArenaMotif =
  | 'ruins'
  | 'snowdin'
  | 'waterfall'
  | 'hotland'
  | 'core'
  | 'muffet'
  | 'mettaton'
  | 'true_lab'
  | 'judgement'
  | 'throne'
  | 'omega'
  | 'asriel'
  | 'flowey';

export interface BattleTheme {
  id: string;
  bgTop: string;
  bgBottom: string;
  gridColor: string;
  accent: string;
  accentSoft: string;
  boxFill: string;
  motif: ArenaMotif;
}

export const ALL_BATTLE_ENEMIES: readonly string[] = [
  'flowey_tutorial',
  'dummy',
  'froggit',
  'whimsun',
  'moldsmal',
  'loox',
  'vegetoid',
  'napstablook',
  'froggit_whimsun',
  'toriel_boss',
  'snowdrake',
  'icecap',
  'chilldrake',
  'doggo',
  'dogamy_dogaressa',
  'lesser_dog',
  'greater_dog',
  'snowdrake_icecap',
  'zack_boss',
  'aaron',
  'woshua',
  'moldbygg',
  'shyren',
  'mad_dummy',
  'aaron_woshua',
  'undyne_boss',
  'vulkin',
  'tsunderplane',
  'pyrope',
  'royal_guards',
  'vulkin_tsunderplane',
  'muffet_boss',
  'final_froggit',
  'knight_knight',
  'madjick',
  'mettaton_boss',
  'mettaton_neo',
  'amalgamate_endogeny',
  'blue_boss',
  'asgore_boss',
  'omega_flowey_boss',
  'asriel_boss',
];

export const ALL_BULLET_KINDS: readonly string[] = [
  'amalgamate_wave',
  'blade',
  'blob',
  'blue',
  'bomb',
  'bone',
  'bonus',
  'bubble',
  'carrot',
  'common',
  'crystal',
  'curious',
  'decoy',
  'disco_bomb',
  'dumbbell',
  'fire',
  'fire_spiral',
  'fly',
  'frog',
  'funny',
  'gaster_blaster',
  'good',
  'hazard',
  'heal_pellet',
  'heart_wave',
  'ice',
  'knife',
  'lava',
  'lightning',
  'log',
  'magic_orb',
  'moth',
  'normal',
  'note',
  'orange',
  'orb',
  'pair',
  'paw',
  'pellet',
  'plane',
  'rare',
  'ring',
  'rock',
  'shield_wall',
  'spear',
  'spider',
  'star_blazing',
  'sun_orb',
  'sword_slash',
  'tear',
  'trident_sweep',
  'urgent',
  'vine_lash',
  'white',
];

const THEMES: Readonly<Record<string, BattleTheme>> = {
  ruins: {
    id: 'ruins',
    bgTop: '#160b21',
    bgBottom: '#07040b',
    gridColor: 'rgba(138, 86, 178, 0.24)',
    accent: '#c084f5',
    accentSoft: 'rgba(192, 132, 245, 0.22)',
    boxFill: '#08050c',
    motif: 'ruins',
  },
  toriel: {
    id: 'toriel',
    bgTop: '#1f0d24',
    bgBottom: '#09040c',
    gridColor: 'rgba(214, 136, 90, 0.22)',
    accent: '#ffae52',
    accentSoft: 'rgba(255, 174, 82, 0.22)',
    boxFill: '#09050b',
    motif: 'ruins',
  },
  flowey: {
    id: 'flowey',
    bgTop: '#0d0905',
    bgBottom: '#040203',
    gridColor: 'rgba(255, 228, 77, 0.14)',
    accent: '#ffe44d',
    accentSoft: 'rgba(255, 228, 77, 0.2)',
    boxFill: '#060406',
    motif: 'flowey',
  },
  snowdin: {
    id: 'snowdin',
    bgTop: '#0e192f',
    bgBottom: '#050812',
    gridColor: 'rgba(128, 178, 232, 0.22)',
    accent: '#82c8ff',
    accentSoft: 'rgba(130, 200, 255, 0.2)',
    boxFill: '#060912',
    motif: 'snowdin',
  },
  zack: {
    id: 'zack',
    bgTop: '#1a1026',
    bgBottom: '#07060f',
    gridColor: 'rgba(230, 74, 88, 0.22)',
    accent: '#ff5263',
    accentSoft: 'rgba(255, 82, 99, 0.22)',
    boxFill: '#08060c',
    motif: 'snowdin',
  },
  zack_genocide: {
    id: 'zack_genocide',
    bgTop: '#1b0910',
    bgBottom: '#050204',
    gridColor: 'rgba(255, 58, 74, 0.26)',
    accent: '#ff384d',
    accentSoft: 'rgba(255, 56, 77, 0.24)',
    boxFill: '#070305',
    motif: 'snowdin',
  },
  waterfall: {
    id: 'waterfall',
    bgTop: '#08182a',
    bgBottom: '#040914',
    gridColor: 'rgba(72, 202, 235, 0.2)',
    accent: '#54e1f5',
    accentSoft: 'rgba(84, 225, 245, 0.2)',
    boxFill: '#040912',
    motif: 'waterfall',
  },
  undyne: {
    id: 'undyne',
    bgTop: '#071d30',
    bgBottom: '#030812',
    gridColor: 'rgba(80, 232, 255, 0.25)',
    accent: '#5ee6ff',
    accentSoft: 'rgba(94, 230, 255, 0.24)',
    boxFill: '#040912',
    motif: 'waterfall',
  },
  undyne_undying: {
    id: 'undyne_undying',
    bgTop: '#06202e',
    bgBottom: '#03070e',
    gridColor: 'rgba(94, 255, 206, 0.28)',
    accent: '#7affd4',
    accentSoft: 'rgba(122, 255, 212, 0.24)',
    boxFill: '#030810',
    motif: 'waterfall',
  },
  hotland: {
    id: 'hotland',
    bgTop: '#240f12',
    bgBottom: '#0a0406',
    gridColor: 'rgba(255, 132, 56, 0.22)',
    accent: '#ff9042',
    accentSoft: 'rgba(255, 144, 66, 0.2)',
    boxFill: '#0a0506',
    motif: 'hotland',
  },
  muffet: {
    id: 'muffet',
    bgTop: '#220926',
    bgBottom: '#09030c',
    gridColor: 'rgba(224, 96, 214, 0.24)',
    accent: '#f06be8',
    accentSoft: 'rgba(240, 107, 232, 0.22)',
    boxFill: '#09040c',
    motif: 'muffet',
  },
  core: {
    id: 'core',
    bgTop: '#0c162b',
    bgBottom: '#050812',
    gridColor: 'rgba(92, 186, 255, 0.24)',
    accent: '#63bfff',
    accentSoft: 'rgba(99, 191, 255, 0.22)',
    boxFill: '#060912',
    motif: 'core',
  },
  mettaton: {
    id: 'mettaton',
    bgTop: '#240c29',
    bgBottom: '#0a0510',
    gridColor: 'rgba(255, 102, 178, 0.26)',
    accent: '#ff66b2',
    accentSoft: 'rgba(255, 102, 178, 0.24)',
    boxFill: '#09050e',
    motif: 'mettaton',
  },
  mettaton_neo: {
    id: 'mettaton_neo',
    bgTop: '#1d0822',
    bgBottom: '#060208',
    gridColor: 'rgba(255, 68, 138, 0.28)',
    accent: '#ff448a',
    accentSoft: 'rgba(255, 68, 138, 0.24)',
    boxFill: '#07030a',
    motif: 'mettaton',
  },
  true_lab: {
    id: 'true_lab',
    bgTop: '#0b141a',
    bgBottom: '#04070a',
    gridColor: 'rgba(190, 212, 230, 0.16)',
    accent: '#cbdcf0',
    accentSoft: 'rgba(203, 220, 240, 0.18)',
    boxFill: '#05080a',
    motif: 'true_lab',
  },
  blue: {
    id: 'blue',
    bgTop: '#101830',
    bgBottom: '#050712',
    gridColor: 'rgba(56, 182, 255, 0.24)',
    accent: '#38b6ff',
    accentSoft: 'rgba(56, 182, 255, 0.22)',
    boxFill: '#05070e',
    motif: 'judgement',
  },
  blue_genocide: {
    id: 'blue_genocide',
    bgTop: '#121226',
    bgBottom: '#04040a',
    gridColor: 'rgba(92, 242, 255, 0.24)',
    accent: '#5cf2ff',
    accentSoft: 'rgba(92, 242, 255, 0.22)',
    boxFill: '#04050a',
    motif: 'judgement',
  },
  asgore: {
    id: 'asgore',
    bgTop: '#26140c',
    bgBottom: '#090504',
    gridColor: 'rgba(255, 168, 64, 0.24)',
    accent: '#ffaa38',
    accentSoft: 'rgba(255, 170, 56, 0.22)',
    boxFill: '#090504',
    motif: 'throne',
  },
  omega_flowey: {
    id: 'omega_flowey',
    bgTop: '#101a0d',
    bgBottom: '#040604',
    gridColor: 'rgba(130, 255, 92, 0.2)',
    accent: '#7aff5c',
    accentSoft: 'rgba(122, 255, 92, 0.2)',
    boxFill: '#050705',
    motif: 'omega',
  },
  asriel: {
    id: 'asriel',
    bgTop: '#14082b',
    bgBottom: '#06020f',
    gridColor: 'rgba(255, 224, 102, 0.22)',
    accent: '#ffe44d',
    accentSoft: 'rgba(255, 228, 77, 0.22)',
    boxFill: '#06030d',
    motif: 'asriel',
  },
};

export function getBattleTheme(enemyId: string, isGenocide = false): BattleTheme {
  switch (enemyId) {
    case 'flowey_tutorial':
      return THEMES.flowey;
    case 'toriel_boss':
      return THEMES.toriel;
    case 'dummy':
    case 'froggit':
    case 'whimsun':
    case 'moldsmal':
    case 'loox':
    case 'vegetoid':
    case 'napstablook':
    case 'froggit_whimsun':
      return THEMES.ruins;
    case 'snowdrake':
    case 'icecap':
    case 'chilldrake':
    case 'doggo':
    case 'dogamy_dogaressa':
    case 'lesser_dog':
    case 'greater_dog':
    case 'snowdrake_icecap':
      return THEMES.snowdin;
    case 'zack_boss':
      return isGenocide ? THEMES.zack_genocide : THEMES.zack;
    case 'aaron':
    case 'woshua':
    case 'moldbygg':
    case 'shyren':
    case 'mad_dummy':
    case 'aaron_woshua':
      return THEMES.waterfall;
    case 'undyne_boss':
      return isGenocide ? THEMES.undyne_undying : THEMES.undyne;
    case 'vulkin':
    case 'tsunderplane':
    case 'pyrope':
    case 'royal_guards':
    case 'vulkin_tsunderplane':
      return THEMES.hotland;
    case 'muffet_boss':
      return THEMES.muffet;
    case 'final_froggit':
    case 'knight_knight':
    case 'madjick':
      return THEMES.core;
    case 'mettaton_boss':
      return THEMES.mettaton;
    case 'mettaton_neo':
      return THEMES.mettaton_neo;
    case 'amalgamate_endogeny':
      return THEMES.true_lab;
    case 'blue_boss':
      return isGenocide ? THEMES.blue_genocide : THEMES.blue;
    case 'asgore_boss':
      return THEMES.asgore;
    case 'omega_flowey_boss':
      return THEMES.omega_flowey;
    case 'asriel_boss':
      return THEMES.asriel;
    default:
      return THEMES.ruins;
  }
}
