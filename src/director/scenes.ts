/**
 * Declarative Scene Choreography Library for Shatteredtale V5.7.
 * Covers Ruínas, Casa de Toriel, Snowdin, Waterfall, Casa de Undyne,
 * Hotland, Laboratório de Alphys, CORE, Laboratório Verdadeiro e New Home.
 *
 * Strictly preserves Shatteredtale continuity:
 * - Undyne likes Blue Natsuki romantically (NEVER Alphys).
 * - Blue is relaxed/calm; Zack is energetic and dramatic.
 */
import type { DirectedSceneDef } from './types';

export const DIRECTED_SCENES: Readonly<Record<string, DirectedSceneDef>> = {
  // ===========================================================================
  // 1. RUÍNAS & CASA DE TORIEL
  // ===========================================================================
  toriel_phone_reveal: {
    eventId: 'toriel_phone_reveal',
    region: 'ruins',
    rooms: ['ruins_pillars', 'ruins_perspective'],
    note: 'Toriel espia atrás do pilar de pedra, pausa com "..." e sai acolhedora até Frisk',
    actors: [
      {
        id: 'toriel_pillar_reveal',
        sprite: 'toriel',
        offsetX: 54,
        offsetY: -22,
        facing: 'left',
        motion: 'peek',
        silhouette: 0.45,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: 46, y: -14, speed: 24, pause: 0.45, face: 'left', emote: '...', emoteDuration: 0.7, silhouette: 0.2, motion: 'peek', relToPlayer: true },
          { x: 24, y: -2, speed: 40, pause: 0.25, face: 'left', emote: 'wave', emoteDuration: 0.9, silhouette: 0, motion: 'wave', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'emerge', actorId: 'toriel_pillar_reveal', motion: 'peek', duration: 0.6 },
      { lineIdx: 1, action: 'wave', actorId: 'toriel_pillar_reveal', emote: 'heart', duration: 0.9 },
    ],
  },

  talk_toriel_switches: {
    eventId: 'talk_toriel_switches',
    region: 'ruins',
    rooms: ['ruins_switches'],
    note: 'Toriel caminha ao lado dos interruptores e olha orgulhosa para Frisk',
    actors: [
      {
        id: 'toriel_switches_guide',
        sprite: 'toriel',
        offsetX: 34,
        offsetY: -8,
        facing: 'down',
        motion: 'walk',
        maxAge: 10,
        waypoints: [
          { x: 22, y: -6, speed: 36, pause: 0.4, face: 'left', emote: 'spark', emoteDuration: 0.8, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'wave', actorId: 'toriel_switches_guide', emote: 'star', duration: 0.8 },
    ],
  },

  talk_toriel_home: {
    eventId: 'talk_toriel_home',
    region: 'ruins',
    rooms: ['toriel_home_foyer', 'toriel_home_kitchen', 'toriel_home_hallway'],
    note: 'Toriel vira-se calmamente com sorriso materno e acena',
    actors: [
      {
        id: 'toriel_home_actor',
        sprite: 'toriel',
        offsetX: 28,
        offsetY: -6,
        facing: 'left',
        motion: 'wave',
        initialEmote: 'heart',
        initialEmoteDuration: 0.9,
        maxAge: 9,
        waypoints: [
          { x: 22, y: -4, speed: 26, pause: 0.6, face: 'left', wave: true, relToPlayer: true },
        ],
      },
    ],
  },

  we_toriel_tea_scene: {
    eventId: 'we_toriel_tea_scene',
    region: 'ruins',
    rooms: ['toriel_home_kitchen', 'toriel_home_sunroom'],
    note: 'Toriel oferece chá com movimento suave e coração discreto',
    actors: [
      {
        id: 'toriel_tea',
        sprite: 'toriel',
        offsetX: 26,
        offsetY: -8,
        facing: 'left',
        motion: 'walk',
        initialEmote: 'note',
        initialEmoteDuration: 0.8,
        maxAge: 10,
        waypoints: [
          { x: 20, y: -6, speed: 22, pause: 0.5, face: 'left', emote: 'heart', relToPlayer: true },
        ],
      },
    ],
  },

  toriel_final_confrontation: {
    eventId: 'toriel_final_confrontation',
    region: 'ruins',
    rooms: ['ruins_basement', 'ruins_exit_gate'],
    note: 'Toriel dá um passo hesitante, encara o portão e suspira antes de encarar Frisk',
    actors: [
      {
        id: 'toriel_gate',
        sprite: 'toriel',
        offsetX: 0,
        offsetY: -32,
        facing: 'up',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 12,
        waypoints: [
          { x: 0, y: -26, speed: 24, pause: 0.55, face: 'down', emote: '...', emoteDuration: 0.9, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'emote', actorId: 'toriel_gate', emote: 'sweat', duration: 0.8 },
    ],
  },

  flowey_chapter_epilogue: {
    eventId: 'flowey_chapter_epilogue',
    region: 'ruins',
    rooms: ['ruins_end_flowey'],
    note: 'Flowey emerge da terra com sorriso travesso e afunda de volta no solo',
    actors: [
      {
        id: 'flowey_epilogue',
        sprite: 'flowey',
        offsetX: 0,
        offsetY: -28,
        facing: 'down',
        motion: 'emerge',
        initialEmote: '!',
        initialEmoteDuration: 0.7,
        maxAge: 14,
        holdOnEnd: true,
        waypoints: [
          { x: 0, y: -26, speed: 18, pause: 1.0, face: 'down', motion: 'emerge', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'hop', actorId: 'flowey_epilogue', hopHeight: 6, emote: 'spark' },
      { lineIdx: 2, action: 'sink', actorId: 'flowey_epilogue', duration: 0.75 },
    ],
  },

  start_napstablook_battle: {
    eventId: 'start_napstablook_battle',
    region: 'ruins',
    rooms: ['ruins_napstablook'],
    note: 'Napstablook flutua timidamente para o lado e suspira',
    actors: [
      {
        id: 'napsta_ruins',
        sprite: 'napstablook',
        offsetX: 28,
        offsetY: -12,
        facing: 'left',
        motion: 'float',
        alpha: 0.88,
        initialEmote: '...',
        initialEmoteDuration: 0.9,
        maxAge: 8,
        waypoints: [
          { x: 24, y: -10, speed: 16, pause: 0.4, face: 'left', motion: 'float', relToPlayer: true },
        ],
      },
    ],
  },

  we_ruins_bell_froggit: {
    eventId: 'we_ruins_bell_froggit',
    region: 'ruins',
    note: 'Froggit salta curioso ao som do sino rachado das Ruínas',
    actors: [
      {
        id: 'froggit_bell',
        sprite: 'froggit',
        offsetX: -28,
        offsetY: -4,
        facing: 'right',
        motion: 'hop',
        initialEmote: '?',
        initialEmoteDuration: 0.75,
        maxAge: 8,
        waypoints: [
          { x: -18, y: -4, speed: 34, pause: 0.4, face: 'right', emote: 'note', motion: 'hop', hopHeight: 8, relToPlayer: true },
        ],
      },
    ],
  },

  // ===========================================================================
  // 2. SNOWDIN & CIDADE DE SNOWDIN
  // ===========================================================================
  tpv53_event_blue_zack: {
    eventId: 'tpv53_event_blue_zack',
    region: 'snowdin',
    rooms: ['snowdin_brothers_house', 'snowdin_town'],
    note: 'Blue caminha tranquilo enquanto Zack pula animado planejando o jantar (vínculo fraterno canônico)',
    actors: [
      {
        id: 'blue_home_v57',
        sprite: 'blue',
        offsetX: -34,
        offsetY: -8,
        facing: 'right',
        motion: 'walk',
        initialEmote: 'note',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 16,
        waypoints: [
          { x: -24, y: -6, speed: 28, pause: 0.5, face: 'right', relToPlayer: true },
        ],
      },
      {
        id: 'zack_home_v57',
        sprite: 'zack',
        offsetX: 44,
        offsetY: -10,
        facing: 'left',
        motion: 'dash',
        initialEmote: 'star',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 16,
        waypoints: [
          { x: 24, y: -6, speed: 74, pause: 0.25, face: 'left', emote: '!', motion: 'hop', hopHeight: 9, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'hop', actorId: 'zack_home_v57', hopHeight: 8, emote: 'spark' },
      { lineIdx: 2, action: 'wave', actorId: 'blue_home_v57', emote: 'heart', duration: 0.9 },
    ],
  },

  tpv53_event_mylady_cat: {
    eventId: 'tpv53_event_mylady_cat',
    region: 'snowdin',
    rooms: ['snowdin_town', 'mylady_living'],
    note: 'My Lady acena sorrindo sob a auréola dourada enquanto a Gata Preta salta ao lado',
    actors: [
      {
        id: 'mylady_v57',
        sprite: 'mylady',
        offsetX: -26,
        offsetY: -12,
        facing: 'right',
        motion: 'wave',
        initialEmote: 'heart',
        initialEmoteDuration: 0.95,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: -20, y: -10, speed: 20, pause: 0.5, face: 'right', wave: true, relToPlayer: true },
        ],
      },
      {
        id: 'cat_v57',
        sprite: 'black_cat',
        offsetX: 28,
        offsetY: -4,
        facing: 'left',
        motion: 'hop',
        initialEmote: 'note',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: 18, y: -4, speed: 36, pause: 0.4, face: 'left', motion: 'hop', hopHeight: 6, relToPlayer: true },
        ],
      },
    ],
  },

  talk_zack_puzzle: {
    eventId: 'talk_zack_puzzle',
    region: 'snowdin',
    rooms: ['snowdin_ice_puzzle'],
    note: 'Zack corre orgulhoso em volta do enigma e faz um salto dramático',
    actors: [
      {
        id: 'zack_puzzle_v57',
        sprite: 'zack',
        offsetX: 40,
        offsetY: -6,
        facing: 'left',
        motion: 'dash',
        initialEmote: '!',
        initialEmoteDuration: 0.75,
        maxAge: 10,
        waypoints: [
          { x: 24, y: -6, speed: 78, pause: 0.3, face: 'left', emote: 'star', motion: 'hop', hopHeight: 10, relToPlayer: true },
        ],
      },
    ],
  },

  talk_zack_gauntlet: {
    eventId: 'talk_zack_gauntlet',
    region: 'snowdin',
    rooms: ['snowdin_zack_gauntlet'],
    note: 'Zack salta com confiança diante da armadilha de Snowdin',
    actors: [
      {
        id: 'zack_gauntlet_v57',
        sprite: 'zack',
        offsetX: 44,
        offsetY: -8,
        facing: 'left',
        motion: 'dash',
        initialEmote: 'spark',
        initialEmoteDuration: 0.8,
        maxAge: 10,
        waypoints: [
          { x: 24, y: -6, speed: 82, pause: 0.35, face: 'left', motion: 'hop', hopHeight: 10, relToPlayer: true },
        ],
      },
    ],
  },

  talk_town_bunny: {
    eventId: 'talk_town_bunny',
    region: 'snowdin',
    rooms: ['snowdin_town'],
    note: 'Moradora coelha recua assustada com suor frio',
    actors: [
      {
        id: 'bunny_react',
        sprite: 'frisk',
        offsetX: 28,
        offsetY: 0,
        facing: 'left',
        motion: 'recoil',
        alpha: 0,
        maxAge: 4,
        initialEmote: 'sweat',
        initialEmoteDuration: 1.0,
        waypoints: [],
      },
    ],
  },

  // ===========================================================================
  // 3. WATERFALL & CASA DE UNDYNE (BLUE × UNDYNE CANÔNICO!)
  // ===========================================================================
  undyne_peak_confrontation: {
    eventId: 'undyne_peak_confrontation',
    region: 'waterfall',
    rooms: ['waterfall_undyne_peak'],
    note: 'Undyne surge em silhueta escura sob brilho ciano e avança com determinação',
    actors: [
      {
        id: 'undyne_peak_v57',
        sprite: 'undyne',
        offsetX: 0,
        offsetY: -46,
        facing: 'down',
        motion: 'dash',
        silhouette: 0.85,
        initialEmote: '!',
        initialEmoteDuration: 0.8,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: 0, y: -26, speed: 68, pause: 0.4, face: 'down', silhouette: 0, motion: 'walk', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'shake', actorId: 'undyne_peak_v57', emote: 'angry', duration: 0.6 },
    ],
  },

  kid_cliff_event: {
    eventId: 'kid_cliff_event',
    region: 'waterfall',
    rooms: ['waterfall_quiet_bridge'],
    note: 'Monster Kid escorrega na beira da ponte e treme pedindo ajuda',
    actors: [
      {
        id: 'kid_cliff_v57',
        sprite: 'kid',
        offsetX: 26,
        offsetY: 6,
        facing: 'left',
        motion: 'recoil',
        initialEmote: 'shock',
        initialEmoteDuration: 1.0,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: 26, y: 12, speed: 30, pause: 0.4, face: 'left', emote: 'sweat', relToPlayer: true },
        ],
      },
    ],
  },

  kid_cliff_saved_followup: {
    eventId: 'kid_cliff_saved_followup',
    region: 'waterfall',
    rooms: ['waterfall_quiet_bridge'],
    note: 'Monster Kid é puxado de volta para a ponte em segurança com salto de alívio',
    actors: [
      {
        id: 'kid_saved_v57',
        sprite: 'kid',
        offsetX: 24,
        offsetY: 14,
        facing: 'left',
        motion: 'hop',
        initialEmote: '!',
        initialEmoteDuration: 0.7,
        maxAge: 10,
        waypoints: [
          { x: 16, y: -2, speed: 56, pause: 0.35, face: 'left', emote: 'heart', motion: 'hop', hopHeight: 9, relToPlayer: true },
        ],
      },
    ],
  },

  kid_cliff_ignored_followup: {
    eventId: 'kid_cliff_ignored_followup',
    region: 'waterfall',
    rooms: ['waterfall_quiet_bridge'],
    note: 'Undyne salta pela ponte num piscar de olhos e resgata Monster Kid do abismo',
    actors: [
      {
        id: 'undyne_rescue_v57',
        sprite: 'undyne',
        offsetX: 74,
        offsetY: -18,
        facing: 'left',
        motion: 'dash',
        initialEmote: '!',
        initialEmoteDuration: 0.7,
        maxAge: 12,
        waypoints: [
          { x: 26, y: -2, speed: 120, pause: 0.3, face: 'down', motion: 'hop', hopHeight: 12, emote: 'angry', relToPlayer: true },
        ],
      },
      {
        id: 'kid_rescued_v57',
        sprite: 'kid',
        offsetX: 28,
        offsetY: 18,
        facing: 'left',
        motion: 'hop',
        maxAge: 12,
        waypoints: [
          { x: 34, y: -6, speed: 78, pause: 0.35, face: 'left', emote: 'shock', motion: 'hop', hopHeight: 8, relToPlayer: true },
        ],
      },
    ],
  },

  tpv53_event_undyne: {
    eventId: 'tpv53_event_undyne',
    region: 'waterfall',
    rooms: ['waterfall_undyne_house', 'waterfall_undyne_living', 'waterfall_undyne_dining'],
    note: 'CANÔNICO Blue × Undyne: Undyne anda nervosa com suor frio; Blue entra calmo e vira o rosto pra ela',
    actors: [
      {
        id: 'undyne_nervous_v57',
        sprite: 'undyne',
        offsetX: -24,
        offsetY: -10,
        facing: 'right',
        motion: 'pace',
        initialEmote: 'sweat',
        initialEmoteDuration: 1.0,
        holdOnEnd: true,
        maxAge: 16,
        waypoints: [
          { x: -18, y: -8, speed: 24, pause: 0.35, face: 'right', motion: 'pace', relToPlayer: true },
          { x: -28, y: -8, speed: 24, pause: 0.35, face: 'right', emote: 'heart', motion: 'pace', relToPlayer: true },
        ],
      },
      {
        id: 'blue_visit_v57',
        sprite: 'blue',
        offsetX: 52,
        offsetY: -8,
        facing: 'left',
        motion: 'walk',
        initialEmote: 'note',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 16,
        waypoints: [
          { x: 24, y: -8, speed: 30, pause: 0.5, face: 'left', emote: 'wave', motion: 'wave', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'emote', actorId: 'undyne_nervous_v57', emote: 'heart', duration: 0.9 },
      { lineIdx: 2, action: 'wave', actorId: 'blue_visit_v57', emote: '...', duration: 0.9 },
    ],
  },

  wf_uh_blue_undyne_talk: {
    eventId: 'wf_uh_blue_undyne_talk',
    region: 'waterfall',
    rooms: ['waterfall_undyne_house', 'waterfall_undyne_dining'],
    note: 'Zack recua discretamente deixando Blue e Undyne conversarem à sós',
    actors: [
      {
        id: 'zack_slip_out',
        sprite: 'zack',
        offsetX: -12,
        offsetY: -12,
        facing: 'up',
        motion: 'sneak',
        initialEmote: 'spark',
        initialEmoteDuration: 0.7,
        maxAge: 8,
        waypoints: [
          { x: -58, y: -22, speed: 38, pause: 0.2, face: 'left', targetAlpha: 0, relToPlayer: true },
        ],
      },
      {
        id: 'blue_with_undyne',
        sprite: 'blue',
        offsetX: 24,
        offsetY: -6,
        facing: 'left',
        motion: 'walk',
        initialEmote: 'heart',
        initialEmoteDuration: 0.9,
        maxAge: 12,
        waypoints: [
          { x: 18, y: -6, speed: 18, pause: 0.6, face: 'left', relToPlayer: true },
        ],
      },
    ],
  },

  tpv53_event_monster_kid: {
    eventId: 'tpv53_event_monster_kid',
    region: 'waterfall',
    rooms: ['waterfall_hub_crossroads', 'waterfall_quiet_bridge'],
    note: 'Monster Kid corre animado até Frisk dando um pulinho de empolgação',
    actors: [
      {
        id: 'kid_v57',
        sprite: 'kid',
        offsetX: 44,
        offsetY: -4,
        facing: 'left',
        motion: 'dash',
        initialEmote: '!',
        initialEmoteDuration: 0.75,
        holdOnEnd: true,
        maxAge: 12,
        waypoints: [
          { x: 22, y: -4, speed: 62, pause: 0.3, face: 'left', emote: 'star', motion: 'hop', hopHeight: 9, relToPlayer: true },
        ],
      },
    ],
  },

  wf_shyren_special_event: {
    eventId: 'wf_shyren_special_event',
    region: 'waterfall',
    rooms: ['waterfall_shyren_stage'],
    note: 'Shyren recua tímida e depois se aproxima suavemente cantando',
    actors: [
      {
        id: 'shyren_stage',
        sprite: 'napstablook',
        offsetX: 30,
        offsetY: -14,
        facing: 'left',
        motion: 'float',
        alpha: 0.75,
        initialEmote: '...',
        initialEmoteDuration: 0.85,
        maxAge: 12,
        waypoints: [
          { x: 22, y: -12, speed: 18, pause: 0.45, face: 'left', emote: 'note', motion: 'float', relToPlayer: true },
        ],
      },
    ],
  },

  flowey_waterfall_shore: {
    eventId: 'flowey_waterfall_shore',
    region: 'waterfall',
    rooms: ['waterfall_garbage_shore', 'waterfall_hub_crossroads'],
    note: 'Flowey brota repentinamente na margem de Waterfall e depois afunda no chão',
    actors: [
      {
        id: 'flowey_shore',
        sprite: 'flowey',
        offsetX: 34,
        offsetY: -12,
        facing: 'left',
        motion: 'emerge',
        initialEmote: '!',
        initialEmoteDuration: 0.7,
        maxAge: 12,
        waypoints: [
          { x: 24, y: -10, speed: 24, pause: 1.0, face: 'left', motion: 'emerge', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'sink', actorId: 'flowey_shore', duration: 0.7 },
    ],
  },

  inspect_gaster_door_outside: {
    eventId: 'inspect_gaster_door_outside',
    region: 'waterfall',
    rooms: ['waterfall_mystery_corridor'],
    note: 'Vulto glitchado de W.D. Gaster pisca sutilmente atrás da porta cinzenta e desaparece',
    actors: [
      {
        id: 'gaster_door_glimpse',
        sprite: 'gaster',
        offsetX: 0,
        offsetY: -22,
        facing: 'down',
        motion: 'glitch',
        silhouette: 0.75,
        alpha: 0.65,
        initialEmote: '...',
        initialEmoteDuration: 0.8,
        maxAge: 4.5,
        waypoints: [
          { x: 0, y: -22, speed: 8, pause: 1.1, face: 'down', targetAlpha: 0, motion: 'glitch', relToPlayer: true },
        ],
      },
    ],
  },

  // ===========================================================================
  // 4. HOTLAND, LABORATÓRIO DE ALPHYS & RESORT
  // ===========================================================================
  tpv53_event_alphys_prep: {
    eventId: 'tpv53_event_alphys_prep',
    region: 'hotland',
    rooms: ['hotland_lab', 'hotland_lab_annex'],
    note: 'Alphys anda nervosa de um lado para o outro com gota de suor antes de encarar Frisk',
    actors: [
      {
        id: 'alphys_prep_v57',
        sprite: 'alphys',
        offsetX: -28,
        offsetY: -10,
        facing: 'right',
        motion: 'pace',
        initialEmote: 'sweat',
        initialEmoteDuration: 1.0,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: -18, y: -8, speed: 28, pause: 0.3, face: 'right', motion: 'pace', relToPlayer: true },
          { x: -24, y: -8, speed: 26, pause: 0.4, face: 'right', emote: 'spark', motion: 'wave', relToPlayer: true },
        ],
      },
    ],
  },

  tpv53_event_alphys_secret: {
    eventId: 'tpv53_event_alphys_secret',
    region: 'hotland',
    rooms: ['hotland_lab'],
    note: 'Alphys guia o olhar de Frisk até a passagem secreta atrás dos monitores',
    actors: [
      {
        id: 'alphys_secret_v57',
        sprite: 'alphys',
        offsetX: 28,
        offsetY: -16,
        facing: 'up',
        motion: 'walk',
        initialEmote: '...',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: 24, y: -22, speed: 24, pause: 0.5, face: 'down', emote: 'sweat', relToPlayer: true },
        ],
      },
    ],
  },

  tpv53_event_mettaton: {
    eventId: 'tpv53_event_mettaton',
    region: 'hotland',
    rooms: ['mtt_resort_lobby', 'hotland_news_studio', 'hotland_musical_stage'],
    note: 'Mettaton entra sob holofote teatral brilhante, gira e acena com estrelinhas',
    actors: [
      {
        id: 'mettaton_spotlight_v57',
        sprite: 'mettaton',
        offsetX: 52,
        offsetY: -14,
        facing: 'left',
        motion: 'dash',
        spotlight: true,
        initialEmote: 'star',
        initialEmoteDuration: 1.0,
        holdOnEnd: true,
        maxAge: 15,
        waypoints: [
          { x: 24, y: -12, speed: 58, pause: 0.4, face: 'down', emote: 'spark', motion: 'wave', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'wave', actorId: 'mettaton_spotlight_v57', emote: 'star', duration: 0.9 },
    ],
  },

  hl_blue_cookie_talk: {
    eventId: 'hl_blue_cookie_talk',
    region: 'hotland',
    rooms: ['hotland_market_district', 'hotland_blue_walk'],
    note: 'Blue acena descontraído atrás da banca de cookies',
    actors: [
      {
        id: 'blue_cookie_v57',
        sprite: 'blue',
        offsetX: 24,
        offsetY: -12,
        facing: 'left',
        motion: 'wave',
        initialEmote: 'note',
        initialEmoteDuration: 0.85,
        maxAge: 10,
        waypoints: [
          { x: 22, y: -12, speed: 16, pause: 0.5, face: 'left', wave: true, relToPlayer: true },
        ],
      },
    ],
  },

  hl_date_arrival_seq: {
    eventId: 'hl_date_arrival_seq',
    region: 'hotland',
    rooms: ['hotland_date_terrace'],
    note: 'Encontro canônico de Blue e Undyne no terraço sob luzes quentes',
    actors: [
      {
        id: 'blue_date_v57',
        sprite: 'blue',
        offsetX: -28,
        offsetY: -12,
        facing: 'right',
        motion: 'walk',
        initialEmote: 'note',
        initialEmoteDuration: 0.8,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: -18, y: -10, speed: 24, pause: 0.4, face: 'right', emote: 'heart', relToPlayer: true },
        ],
      },
      {
        id: 'undyne_date_v57',
        sprite: 'undyne',
        offsetX: 34,
        offsetY: -12,
        facing: 'left',
        motion: 'pace',
        initialEmote: 'sweat',
        initialEmoteDuration: 0.9,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: 18, y: -10, speed: 28, pause: 0.4, face: 'left', emote: 'heart', relToPlayer: true },
        ],
      },
    ],
  },

  finish_hotland_act4: {
    eventId: 'finish_hotland_act4',
    region: 'core',
    rooms: ['hotland_end_threshold', 'core_entrance'],
    note: 'Alphys corre atrás de Frisk ofegante com suor frio antes de dar o convite do Laboratório Verdadeiro',
    actors: [
      {
        id: 'alphys_call_v57',
        sprite: 'alphys',
        offsetX: -48,
        offsetY: -6,
        facing: 'right',
        motion: 'dash',
        initialEmote: '!',
        initialEmoteDuration: 0.75,
        maxAge: 12,
        waypoints: [
          { x: -24, y: -6, speed: 56, pause: 0.35, face: 'right', emote: 'sweat', motion: 'pace', relToPlayer: true },
        ],
      },
    ],
  },

  // ===========================================================================
  // 5. LABORATÓRIO VERDADEIRO (HORROR ATMOSFÉRICO)
  // ===========================================================================
  tl53_uncanny_mirror: {
    eventId: 'tl53_uncanny_mirror',
    region: 'true_lab',
    note: 'Sombra sutil atrasa meio segundo no espelho rachado',
    actors: [
      {
        id: 'mirror_glitch_v57',
        sprite: 'chara',
        offsetX: 0,
        offsetY: -22,
        facing: 'down',
        motion: 'glitch',
        silhouette: 0.85,
        alpha: 0.55,
        maxAge: 3.5,
        waypoints: [
          { x: 0, y: -22, speed: 6, pause: 0.9, face: 'down', targetAlpha: 0, motion: 'glitch', relToPlayer: true },
        ],
      },
    ],
  },

  tl53_freezer_shadow: {
    eventId: 'tl53_freezer_shadow',
    region: 'true_lab',
    note: 'Vulto escuro desliza rapidamente para fora do campo de visão',
    actors: [
      {
        id: 'freezer_shade_v57',
        sprite: 'gaster',
        offsetX: 18,
        offsetY: -18,
        facing: 'right',
        motion: 'sneak',
        silhouette: 0.95,
        alpha: 0.5,
        maxAge: 3.2,
        waypoints: [
          { x: 64, y: -18, speed: 48, pause: 0.1, face: 'right', targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
  },

  // ===========================================================================
  // 6. NEW HOME, SALA DO TRONO & BARREIRA
  // ===========================================================================
  barrier_asgore_confrontation: {
    eventId: 'barrier_asgore_confrontation',
    region: 'new_home',
    rooms: ['barrier_room', 'throne_room'],
    note: 'Asgore mantém as costas voltadas em silêncio e vira-se lentamente com solenidade',
    actors: [
      {
        id: 'asgore_turn_v57',
        sprite: 'asgore',
        offsetX: 0,
        offsetY: -36,
        facing: 'up',
        motion: 'walk',
        initialEmote: '...',
        initialEmoteDuration: 1.0,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: 0, y: -32, speed: 12, pause: 0.9, face: 'down', emote: '...', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'face_player', actorId: 'asgore_turn_v57', emote: 'sweat' },
    ],
  },

  true_pacifist_toriel_interrupt: {
    eventId: 'true_pacifist_toriel_interrupt',
    region: 'new_home',
    rooms: ['barrier_room'],
    note: 'Toriel entra velozmente com brilho quente para proteger Frisk diante da Barreira',
    actors: [
      {
        id: 'toriel_save_v57',
        sprite: 'toriel',
        offsetX: -62,
        offsetY: -8,
        facing: 'right',
        motion: 'dash',
        spotlight: true,
        initialEmote: '!',
        initialEmoteDuration: 0.75,
        holdOnEnd: true,
        maxAge: 14,
        waypoints: [
          { x: -18, y: -8, speed: 92, pause: 0.35, face: 'right', emote: 'heart', relToPlayer: true },
        ],
      },
    ],
  },

  neutral_betrayed_undyne: {
    eventId: 'neutral_betrayed_undyne',
    region: 'global',
    note: 'Blue abaixa o olhar em silêncio melancólico ao contar as consequências',
    actors: [
      {
        id: 'blue_somber_v57',
        sprite: 'blue',
        offsetX: -28,
        offsetY: -6,
        facing: 'right',
        motion: 'walk',
        initialEmote: '...',
        initialEmoteDuration: 1.0,
        maxAge: 8,
        waypoints: [],
      },
    ],
  },
};

export const DIRECTED_SCENE_LIST: readonly DirectedSceneDef[] = Object.values(DIRECTED_SCENES);
