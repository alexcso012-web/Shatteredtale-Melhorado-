/**
 * Declarative Real-Time Overworld Scene Choreography Library — Shatteredtale V6.2.
 * Covers Ruínas, Casa de Toriel, Snowdin, Vila FDS, Waterfall, Casa de Undyne,
 * Hotland, Laboratório de Alphys, CORE, Laboratório Verdadeiro, New Home e Superfície.
 *
 * Strictly preserves Shatteredtale continuity:
 * - Undyne likes Blue Natsuki romantically (NEVER Alphys).
 * - Blue is relaxed/calm; Zack is energetic and dramatic.
 * - Blue's Genocide battle logic/difficulty/26 rounds remain 100% untouched.
 */
import type { DirectedSceneDef } from './types';

export const DIRECTED_SCENES: Readonly<Record<string, DirectedSceneDef>> = {
  // ===========================================================================
  // 1. RUÍNAS & CASA DE TORIEL
  // ===========================================================================
  flowey_first_encounter: {
    eventId: 'flowey_first_encounter',
    region: 'ruins',
    rooms: ['ruins_flowey'],
    note: 'Flowey brota do solo na frente de Frisk, reage às falas e afunda ao final',
    actors: [
      {
        id: 'flowey_intro_v62',
        sprite: 'flowey',
        absX: 152,
        absY: 96,
        facing: 'down',
        motion: 'emerge',
        initialEmote: 'spark',
        initialEmoteDuration: 0.75,
        holdOnEnd: true,
        maxAge: 26,
        waypoints: [
          { x: 152, y: 96, speed: 12, pause: 0.3, face: 'down' },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'emerge', actorId: 'flowey_intro_v62', motion: 'emerge', duration: 0.55 },
      { lineIdx: 1, action: 'hop', actorId: 'flowey_intro_v62', hopHeight: 6, emote: 'note', playerFacing: 'up' },
      { lineIdx: 2, action: 'emote', actorId: 'flowey_intro_v62', emote: 'spark', duration: 0.7 },
      { lineIdx: 3, action: 'shake', actorId: 'flowey_intro_v62', emote: 'angry', duration: 0.65, playerEmote: '!' },
    ],
  },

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
        maxAge: 18,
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
        maxAge: 14,
        waypoints: [
          { x: 22, y: -6, speed: 36, pause: 0.4, face: 'left', emote: 'spark', emoteDuration: 0.8, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'wave', actorId: 'toriel_switches_guide', emote: 'star', duration: 0.8 },
    ],
  },

  toriel_courtyard_arrival: {
    eventId: 'toriel_courtyard_arrival',
    region: 'ruins',
    rooms: ['ruins_tree_courtyard'],
    note: 'Toriel caminha da porta de casa pelo pátio dourado e acena acolhedora para Frisk',
    actors: [
      {
        id: 'toriel_courtyard_v62',
        sprite: 'toriel',
        offsetX: 0,
        offsetY: -44,
        facing: 'down',
        motion: 'walk',
        initialEmote: 'heart',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 18,
        waypoints: [
          { x: 0, y: -24, speed: 30, pause: 0.4, face: 'down', wave: true, relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 0, y: -68, speed: 34, pause: 0.1, face: 'up', targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'wave', actorId: 'toriel_courtyard_v62', duration: 0.9, playerFacing: 'up' },
      { lineIdx: 1, action: 'point', actorId: 'toriel_courtyard_v62', face: 'up', duration: 0.9 },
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
        maxAge: 12,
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
        maxAge: 12,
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
        maxAge: 20,
        waypoints: [
          { x: 0, y: -26, speed: 22, pause: 0.65, face: 'up', emote: '...', emoteDuration: 1.0, relToPlayer: true },
          { x: 0, y: -24, speed: 18, pause: 0.35, face: 'down', relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 0, y: -44, speed: 24, pause: 0.25, face: 'up', targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'emote', actorId: 'toriel_gate', emote: '...', duration: 0.9, playerFacing: 'up' },
      { lineIdx: 1, action: 'emote', actorId: 'toriel_gate', emote: 'sweat', duration: 0.85, playerFacing: 'up' },
      { lineIdx: 2, action: 'face_player', actorId: 'toriel_gate' },
    ],
  },

  flowey_chapter_epilogue: {
    eventId: 'flowey_chapter_epilogue',
    region: 'ruins',
    rooms: ['ruins_end_flowey'],
    note: 'Flowey continua suavemente da posição real em (152,100), salta na fala e afunda no solo no final',
    actors: [
      {
        id: 'flowey_epilogue',
        sprite: 'flowey',
        offsetX: 0,
        offsetY: -28,
        facing: 'down',
        motion: 'walk',
        maxAge: 18,
        holdOnEnd: true,
        waypoints: [
          { x: 152, y: 100, speed: 24, pause: 0.35, face: 'down' },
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
        maxAge: 10,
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
        maxAge: 10,
        waypoints: [
          { x: -18, y: -4, speed: 34, pause: 0.4, face: 'right', emote: 'note', motion: 'hop', hopHeight: 8, relToPlayer: true },
        ],
      },
    ],
  },

  // ===========================================================================
  // 2. SNOWDIN — CRITICAL CASES #1 (BLUE) & #2 (BLUE & ZACK BRIDGE) + VILA FDS
  // ===========================================================================
  blue_first_encounter: {
    eventId: 'blue_first_encounter',
    region: 'snowdin',
    rooms: ['snowdin_forest_entry'],
    liveOverworld: true,
    suppressNpcIds: ['blue_entry_npc'],
    skipIfFlag: ['seen_blue_first_encounter'],
    note: 'V6.2 LIVE OVERWORLD: Blue entra pela direita deixando pegadas na neve, para diante de Frisk, acena, aperta a mão em tempo real e assenta em (268,96)',
    actors: [
      {
        id: 'blue_entry_v62',
        sprite: 'blue',
        absX: 316,
        absY: 96,
        facing: 'left',
        motion: 'walk',
        silhouette: 0.85,
        leaveFootprints: true,
        holdOnEnd: true,
        maxAge: 34,
        waypoints: [
          { x: 24, y: -2, speed: 46, pause: 0.25, face: 'left', silhouette: 0, emote: 'note', emoteDuration: 0.75, relToPlayer: true, leaveFootprints: true },
        ],
        exitWaypoints: [
          { x: 268, y: 96, speed: 30, pause: 0.15, face: 'down' },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'silhouette', actorId: 'blue_entry_v62', silhouette: 0, playerFacing: 'right', playerEmote: '!', duration: 0.8 },
      { lineIdx: 1, action: 'wave', actorId: 'blue_entry_v62', duration: 0.9, playerFacing: 'right' },
      { lineIdx: 2, action: 'handshake', actorId: 'blue_entry_v62', targetActorId: 'player', duration: 1.5, playerFacing: 'right', playerPose: 'handshake', emote: 'spark', lockDialogue: 0.65 },
      { lineIdx: 3, action: 'emote', actorId: 'blue_entry_v62', emote: 'sweat', duration: 0.9 },
      { lineIdx: 4, action: 'point', actorId: 'blue_entry_v62', face: 'right', duration: 0.95 },
      { lineIdx: 5, action: 'wave', actorId: 'blue_entry_v62', emote: 'note', duration: 0.85 },
      { lineIdx: 6, action: 'idle', actorId: 'blue_entry_v62' },
    ],
  },

  brothers_bridge_cutscene: {
    eventId: 'brothers_bridge_cutscene',
    region: 'snowdin',
    rooms: ['snowdin_bridge_path'],
    liveOverworld: true,
    suppressNpcIds: ['blue_bridge_npc', 'zack_bridge_npc'],
    skipIfFlag: ['seen_brothers_bridge_cutscene'],
    note: 'V6.2 LIVE OVERWORLD: Blue e Zack atuam diretamente na ponte de madeira, alternam fala/escuta, gesticulam e SAEM CAMINHANDO para leste ao fim do diálogo',
    actors: [
      {
        id: 'blue_bridge_v62',
        sprite: 'blue',
        absX: 312,
        absY: 88,
        facing: 'left',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 38,
        waypoints: [
          { x: 34, y: -4, speed: 34, pause: 0.2, face: 'left', relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 388, y: 92, speed: 36, pause: 0.15, face: 'right' },
          { x: 454, y: 102, speed: 40, pause: 0.05, face: 'right', targetAlpha: 0 },
        ],
      },
      {
        id: 'zack_bridge_v62',
        sprite: 'zack',
        absX: 348,
        absY: 88,
        facing: 'left',
        motion: 'dash',
        initialEmote: '!',
        initialEmoteDuration: 0.8,
        holdOnEnd: true,
        maxAge: 38,
        waypoints: [
          { x: 58, y: -4, speed: 78, pause: 0.18, face: 'left', motion: 'hop', hopHeight: 9, relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 456, y: 102, speed: 74, pause: 0.05, face: 'right', motion: 'dash', targetAlpha: 0 },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'hop', actorId: 'zack_bridge_v62', hopHeight: 9, emote: '!', playerFacing: 'right' },
      { lineIdx: 1, action: 'wave', actorId: 'blue_bridge_v62', duration: 0.85 },
      { lineIdx: 2, action: 'shake', actorId: 'zack_bridge_v62', emote: 'shock', duration: 0.65 },
      { lineIdx: 3, action: 'emote', actorId: 'blue_bridge_v62', emote: 'note', duration: 0.85 },
      { lineIdx: 4, action: 'hop', actorId: 'zack_bridge_v62', hopHeight: 10, emote: 'star' },
      { lineIdx: 5, action: 'point', actorId: 'zack_bridge_v62', face: 'left', duration: 1.0 },
      { lineIdx: 6, action: 'point', actorId: 'zack_bridge_v62', face: 'right', emote: 'spark', duration: 0.95 },
      { lineIdx: 7, action: 'wave', actorId: 'blue_bridge_v62', emote: '...', duration: 0.95 },
    ],
  },

  zack_boss_confrontation: {
    eventId: 'zack_boss_confrontation',
    region: 'snowdin',
    rooms: ['snowdin_zack_arena', 'snowdin_waterfall_gate'],
    note: 'Zack marcha determinado na névoa, aponta dramático e salta antes da batalha',
    actors: [
      {
        id: 'zack_boss_v62',
        sprite: 'zack',
        offsetX: 54,
        offsetY: -8,
        facing: 'left',
        motion: 'dash',
        silhouette: 0.65,
        initialEmote: '!',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 22,
        waypoints: [
          { x: 26, y: -6, speed: 62, pause: 0.3, face: 'left', silhouette: 0, motion: 'hop', hopHeight: 9, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'point', actorId: 'zack_boss_v62', face: 'left', emote: 'spark', duration: 0.95, playerFacing: 'right' },
      { lineIdx: 2, action: 'hop', actorId: 'zack_boss_v62', hopHeight: 10, emote: 'star' },
    ],
  },

  vila_fds_arrival: {
    eventId: 'vila_fds_arrival',
    region: 'snowdin',
    rooms: ['vila_fds'],
    note: 'Blue acena descontraído na chegada à Vila FDS',
    actors: [
      {
        id: 'blue_vila_v62',
        sprite: 'blue',
        offsetX: -32,
        offsetY: -10,
        facing: 'right',
        motion: 'walk',
        initialEmote: 'note',
        initialEmoteDuration: 0.85,
        maxAge: 14,
        waypoints: [
          { x: -20, y: -6, speed: 30, pause: 0.5, face: 'right', wave: true, relToPlayer: true },
        ],
      },
    ],
  },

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
        maxAge: 22,
        waypoints: [
          { x: -24, y: -6, speed: 28, pause: 0.5, face: 'right', relToPlayer: true },
        ],
        exitWaypoints: [
          { x: -58, y: -6, speed: 30, pause: 0.1, face: 'left', targetAlpha: 0, relToPlayer: true },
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
        maxAge: 22,
        waypoints: [
          { x: 24, y: -6, speed: 74, pause: 0.25, face: 'left', emote: '!', motion: 'hop', hopHeight: 9, relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 64, y: -6, speed: 68, pause: 0.1, face: 'right', motion: 'dash', targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'face_actor', actorId: 'blue_home_v57', targetActorId: 'zack_home_v57' },
      { lineIdx: 1, action: 'hop', actorId: 'zack_home_v57', hopHeight: 8, emote: 'spark' },
      { lineIdx: 2, action: 'wave', actorId: 'blue_home_v57', emote: 'heart', duration: 0.9 },
    ],
  },

  tpv53_event_mylady_cat: {
    eventId: 'tpv53_event_mylady_cat',
    region: 'snowdin',
    rooms: ['snowdin_secret_glade', 'mylady_living', 'snowdin_town'],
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
        maxAge: 18,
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
        maxAge: 18,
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
        maxAge: 12,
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
        maxAge: 12,
        waypoints: [
          { x: 24, y: -6, speed: 82, pause: 0.35, face: 'left', motion: 'hop', hopHeight: 10, relToPlayer: true },
        ],
      },
    ],
  },

  // ===========================================================================
  // 3. WATERFALL — CRITICAL CASE #3 (MONSTER KID & UNDYNE BRIDGE) + BLUE × UNDYNE
  // ===========================================================================
  kid_first_meeting: {
    eventId: 'kid_first_meeting',
    region: 'waterfall',
    rooms: ['waterfall_caverns', 'waterfall_hub_crossroads'],
    note: 'Monster Kid corre animado ao encontro de Frisk, salta falando de Undyne e dispara à frente',
    actors: [
      {
        id: 'kid_meet_v62',
        sprite: 'kid',
        offsetX: -48,
        offsetY: -2,
        facing: 'right',
        motion: 'dash',
        initialEmote: '!',
        initialEmoteDuration: 0.8,
        holdOnEnd: true,
        maxAge: 18,
        waypoints: [
          { x: -20, y: -2, speed: 68, pause: 0.25, face: 'right', motion: 'hop', hopHeight: 8, relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 92, y: -2, speed: 78, pause: 0.05, face: 'right', motion: 'dash', targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'hop', actorId: 'kid_meet_v62', hopHeight: 8, emote: 'star', playerFacing: 'left' },
    ],
  },

  undyne_tall_grass_ambush: {
    eventId: 'undyne_tall_grass_ambush',
    region: 'waterfall',
    rooms: ['waterfall_tall_grass'],
    liveOverworld: true,
    note: 'V6.2 LIVE OVERWORLD: Undyne surge em silhueta escura acima do juncal real, recua após a tensão e desaparece pela trilha',
    actors: [
      {
        id: 'undyne_ambush_v62',
        sprite: 'undyne',
        offsetX: 16,
        offsetY: -36,
        facing: 'down',
        motion: 'walk',
        silhouette: 0.92,
        initialEmote: '!',
        initialEmoteDuration: 0.8,
        holdOnEnd: true,
        maxAge: 22,
        waypoints: [
          { x: 16, y: -24, speed: 52, pause: 0.4, face: 'down', silhouette: 0.25, relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 76, y: -38, speed: 68, pause: 0.05, face: 'right', motion: 'dash', silhouette: 0.85, targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'shake', actorId: 'undyne_ambush_v62', emote: '!', duration: 0.6, playerFacing: 'up', playerEmote: '!' },
      { lineIdx: 1, action: 'silhouette', actorId: 'undyne_ambush_v62', silhouette: 0, emote: 'angry', duration: 0.8 },
    ],
  },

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
        maxAge: 18,
        waypoints: [
          { x: 0, y: -26, speed: 68, pause: 0.4, face: 'down', silhouette: 0, motion: 'walk', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'shake', actorId: 'undyne_peak_v57', emote: 'angry', duration: 0.6, playerFacing: 'up' },
    ],
  },

  kid_cliff_event: {
    eventId: 'kid_cliff_event',
    region: 'waterfall',
    rooms: ['waterfall_quiet_bridge'],
    liveOverworld: true,
    suppressNpcIds: ['undyne_bridge_watch'],
    note: 'V6.2 TIMING FIX: Kid fica SEGURO na ponte nas falas 0 e 1, aponta pra Undyne, e SÓ escorrega/cai na fala 2 ("AAAH! EU ESCORREGUEI!")',
    actors: [
      {
        id: 'kid_cliff_v62',
        sprite: 'kid',
        offsetX: -16,
        offsetY: 2,
        facing: 'right',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 42,
        waypoints: [],
      },
      {
        id: 'undyne_cliff_v62',
        sprite: 'undyne',
        absX: 344,
        absY: 102,
        facing: 'left',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 42,
        waypoints: [],
      },
    ],
    beats: [
      // Fala 0: Seguro na ponte — aponta animado para Undyne (SEM queda prematura!)
      { lineIdx: 0, action: 'hop', actorId: 'kid_cliff_v62', hopHeight: 7, emote: 'star', playerFacing: 'right' },
      // Fala 1: Kid corre empolgado rumo à beirada; Undyne alerta!
      { lineIdx: 1, action: 'walk_to', actorId: 'kid_cliff_v62', x: 18, y: 2, relToPlayer: true, speed: 56, face: 'right' },
      { lineIdx: 1, action: 'shake', actorId: 'undyne_cliff_v62', emote: '!', duration: 0.7 },
      // Fala 2: MOMENTO EXATO DO ESCORREGÃO E QUEDA!
      { lineIdx: 2, action: 'slip', actorId: 'kid_cliff_v62', x: 24, y: 18, relToPlayer: true, speed: 62, face: 'left', emote: 'shock', duration: 0.85, lockDialogue: 0.75, worldCue: 'kid_slip', playerFacing: 'right', playerEmote: '!' },
      // Fala 3: Pendurado sobre o abismo enquanto jogador escolhe!
      { lineIdx: 3, action: 'hang', actorId: 'kid_cliff_v62', x: 24, y: 18, relToPlayer: true, emote: 'sweat', duration: 1.0, playerPose: 'reach', playerFacing: 'right' },
    ],
  },

  kid_cliff_saved_followup: {
    eventId: 'kid_cliff_saved_followup',
    region: 'waterfall',
    rooms: ['waterfall_quiet_bridge'],
    liveOverworld: true,
    suppressNpcIds: ['undyne_bridge_watch'],
    note: 'V6.2 LIVE OVERWORLD: Frisk estende a mão, Kid salta salvo de volta à ponte e Undyne segue para o Pico',
    actors: [
      {
        id: 'kid_saved_v62',
        sprite: 'kid',
        offsetX: 24,
        offsetY: 18,
        facing: 'left',
        motion: 'hang',
        holdOnEnd: true,
        maxAge: 28,
        waypoints: [],
        exitWaypoints: [
          { x: -72, y: 4, speed: 64, pause: 0.05, face: 'left', motion: 'dash', targetAlpha: 0, relToPlayer: true },
        ],
      },
      {
        id: 'undyne_saved_v62',
        sprite: 'undyne',
        absX: 344,
        absY: 102,
        facing: 'left',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 28,
        waypoints: [],
        exitWaypoints: [
          { x: 438, y: 102, speed: 58, pause: 0.05, face: 'right', targetAlpha: 0 },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'jump', actorId: 'kid_saved_v62', x: 16, y: 0, relToPlayer: true, hopHeight: 16, duration: 0.5, emote: '!', playerPose: 'reach', playerFacing: 'right', worldCue: 'kid_save', lockDialogue: 0.45 },
      { lineIdx: 1, action: 'hop', actorId: 'kid_saved_v62', hopHeight: 9, emote: 'heart' },
      { lineIdx: 2, action: 'emote', actorId: 'undyne_saved_v62', emote: '...', duration: 0.9 },
    ],
  },

  kid_cliff_ignored_followup: {
    eventId: 'kid_cliff_ignored_followup',
    region: 'waterfall',
    rooms: ['waterfall_quiet_bridge'],
    liveOverworld: true,
    suppressNpcIds: ['undyne_bridge_watch'],
    note: 'V6.2 LIVE OVERWORLD: Frisk recua, Undyne SALTA pela ponte em arco ciano e resgata Kid do abismo em tempo real!',
    actors: [
      {
        id: 'undyne_rescue_v62',
        sprite: 'undyne',
        absX: 344,
        absY: 102,
        facing: 'left',
        motion: 'dash',
        initialEmote: '!',
        initialEmoteDuration: 0.75,
        holdOnEnd: true,
        maxAge: 28,
        waypoints: [],
        exitWaypoints: [
          { x: 444, y: 102, speed: 78, pause: 0.05, face: 'right', motion: 'dash', targetAlpha: 0 },
        ],
      },
      {
        id: 'kid_rescued_v62',
        sprite: 'kid',
        offsetX: 24,
        offsetY: 18,
        facing: 'left',
        motion: 'hang',
        holdOnEnd: true,
        maxAge: 28,
        waypoints: [],
        exitWaypoints: [
          { x: -78, y: 2, speed: 76, pause: 0.05, face: 'left', motion: 'dash', targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
    beats: [
      // Fala 0: Salto heroico balístico de Undyne + arranco de Kid!
      { lineIdx: 0, action: 'jump', actorId: 'undyne_rescue_v62', x: 24, y: 0, relToPlayer: true, hopHeight: 24, duration: 0.55, emote: 'angry', playerPose: 'step_back', playerFacing: 'right', worldCue: 'kid_undyne_lunge', lockDialogue: 0.55 },
      { lineIdx: 0, action: 'jump', actorId: 'kid_rescued_v62', x: 38, y: -2, relToPlayer: true, hopHeight: 16, duration: 0.55, emote: 'shock' },
      // Fala 1: Undyne aponta furiosa e manda Kid embora!
      { lineIdx: 1, action: 'point', actorId: 'undyne_rescue_v62', face: 'left', emote: 'angry', duration: 1.0 },
    ],
  },

  tpv53_event_undyne: {
    eventId: 'tpv53_event_undyne',
    region: 'waterfall',
    rooms: ['waterfall_undyne_house', 'waterfall_undyne_living', 'waterfall_undyne_dining'],
    note: 'CANÔNICO Blue × Undyne: Undyne anda nervosa com suor frio; Blue entra calmo e acena para ela',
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
        maxAge: 22,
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
        maxAge: 22,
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
        maxAge: 10,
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
        maxAge: 16,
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
        maxAge: 16,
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
        maxAge: 14,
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
        maxAge: 14,
        waypoints: [
          { x: 24, y: -10, speed: 24, pause: 1.0, face: 'left', motion: 'emerge', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'sink', actorId: 'flowey_shore', duration: 0.7 },
    ],
  },

  gaster_chess_scene: {
    eventId: 'gaster_chess_scene',
    region: 'waterfall',
    rooms: ['gaster_limbo'],
    note: 'W.D. Gaster desliza silenciosamente em silhueta glitchada diante do tabuleiro',
    actors: [
      {
        id: 'gaster_chess_v62',
        sprite: 'gaster',
        offsetX: 0,
        offsetY: -36,
        facing: 'down',
        motion: 'glitch',
        silhouette: 0.45,
        alpha: 0.88,
        initialEmote: '...',
        initialEmoteDuration: 1.0,
        holdOnEnd: true,
        maxAge: 28,
        waypoints: [
          { x: 0, y: -26, speed: 16, pause: 0.7, face: 'down', motion: 'float', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'silhouette', actorId: 'gaster_chess_v62', silhouette: 0.15, emote: '?', playerFacing: 'up' },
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
  // 4. HOTLAND, LABORATÓRIO DE ALPHYS, MTT RESORT & CORE
  // ===========================================================================
  alphys_lab_first_meeting: {
    eventId: 'alphys_lab_first_meeting',
    region: 'hotland',
    rooms: ['hotland_lab'],
    note: 'Alphys anda nervosa pelos monitores, leva um susto ao ver Frisk e acena tímida',
    actors: [
      {
        id: 'alphys_intro_v62',
        sprite: 'alphys',
        offsetX: 34,
        offsetY: -12,
        facing: 'left',
        motion: 'pace',
        initialEmote: '!',
        initialEmoteDuration: 0.8,
        holdOnEnd: true,
        maxAge: 26,
        waypoints: [
          { x: 24, y: -10, speed: 30, pause: 0.35, face: 'left', emote: 'sweat', relToPlayer: true },
          { x: 28, y: -10, speed: 22, pause: 0.25, face: 'left', relToPlayer: true },
        ],
        exitWaypoints: [
          { x: 56, y: -14, speed: 36, pause: 0.1, face: 'right', targetAlpha: 0, relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'recoil', actorId: 'alphys_intro_v62', emote: 'shock', playerFacing: 'right' },
      { lineIdx: 1, action: 'wave', actorId: 'alphys_intro_v62', emote: 'sweat', duration: 0.9 },
      { lineIdx: 2, action: 'point', actorId: 'alphys_intro_v62', face: 'left', emote: 'spark', duration: 0.85 },
    ],
  },

  mettaton_cooking_intro: {
    eventId: 'mettaton_cooking_intro',
    region: 'hotland',
    rooms: ['hotland_cooking_studio', 'hotland_lab'],
    note: 'Mettaton desliza ao palco sob holofote brilhante e faz pose dramática',
    actors: [
      {
        id: 'mtt_cooking_v62',
        sprite: 'mettaton',
        offsetX: 52,
        offsetY: -16,
        facing: 'left',
        motion: 'dash',
        spotlight: true,
        initialEmote: 'star',
        initialEmoteDuration: 0.95,
        holdOnEnd: true,
        maxAge: 24,
        waypoints: [
          { x: 24, y: -12, speed: 60, pause: 0.35, face: 'down', motion: 'wave', emote: 'spark', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'wave', actorId: 'mtt_cooking_v62', emote: 'star', duration: 0.95, playerFacing: 'right' },
    ],
  },

  mettaton_news_intro: {
    eventId: 'mettaton_news_intro',
    region: 'hotland',
    rooms: ['hotland_news_studio'],
    note: 'Mettaton entra sob holofote no estúdio de notícias e aponta para a câmera',
    actors: [
      {
        id: 'mtt_news_v62',
        sprite: 'mettaton',
        offsetX: 50,
        offsetY: -14,
        facing: 'left',
        motion: 'dash',
        spotlight: true,
        initialEmote: 'spark',
        initialEmoteDuration: 0.9,
        holdOnEnd: true,
        maxAge: 22,
        waypoints: [
          { x: 24, y: -10, speed: 58, pause: 0.35, face: 'down', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 1, action: 'point', actorId: 'mtt_news_v62', face: 'left', emote: 'star', duration: 0.9 },
    ],
  },

  muffet_confrontation: {
    eventId: 'muffet_confrontation',
    region: 'hotland',
    rooms: ['hotland_muffet_lair'],
    note: 'Muffet caminha elegante pelo salão das aranhas e observa Frisk com sorriso contido',
    actors: [
      {
        id: 'muffet_v62',
        sprite: 'muffet',
        offsetX: 0,
        offsetY: -36,
        facing: 'down',
        motion: 'walk',
        initialEmote: 'note',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 22,
        waypoints: [
          { x: 0, y: -22, speed: 28, pause: 0.45, face: 'down', emote: 'spark', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'face_player', actorId: 'muffet_v62', emote: 'note', playerFacing: 'up' },
      { lineIdx: 1, action: 'hop', actorId: 'muffet_v62', hopHeight: 6, emote: 'spark' },
    ],
  },

  date_terrace_arrival: {
    eventId: 'date_terrace_arrival',
    region: 'hotland',
    rooms: ['hotland_date_terrace'],
    note: 'CANÔNICO Blue × Undyne: ambos se aproximam no terraço sob luzes quentes e se encaram',
    actors: [
      {
        id: 'blue_terrace_v62',
        sprite: 'blue',
        offsetX: -32,
        offsetY: -12,
        facing: 'right',
        motion: 'walk',
        initialEmote: 'note',
        initialEmoteDuration: 0.85,
        holdOnEnd: true,
        maxAge: 22,
        waypoints: [
          { x: -18, y: -10, speed: 26, pause: 0.4, face: 'right', emote: 'heart', relToPlayer: true },
        ],
      },
      {
        id: 'undyne_terrace_v62',
        sprite: 'undyne',
        offsetX: 36,
        offsetY: -12,
        facing: 'left',
        motion: 'pace',
        initialEmote: 'sweat',
        initialEmoteDuration: 0.9,
        holdOnEnd: true,
        maxAge: 22,
        waypoints: [
          { x: 18, y: -10, speed: 28, pause: 0.4, face: 'left', emote: 'heart', relToPlayer: true },
        ],
      },
    ],
  },

  mettaton_final_confrontation: {
    eventId: 'mettaton_final_confrontation',
    region: 'core',
    rooms: ['core_final_corridor'],
    note: 'Mettaton surge no centro do palco do CORE sob holofote teatral intenso',
    actors: [
      {
        id: 'mtt_final_v62',
        sprite: 'mettaton',
        offsetX: 0,
        offsetY: -44,
        facing: 'down',
        motion: 'dash',
        spotlight: true,
        initialEmote: 'star',
        initialEmoteDuration: 0.95,
        holdOnEnd: true,
        maxAge: 22,
        waypoints: [
          { x: 0, y: -24, speed: 54, pause: 0.4, face: 'down', wave: true, relToPlayer: true },
        ],
      },
    ],
  },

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
        maxAge: 18,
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
        maxAge: 18,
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
        maxAge: 18,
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
        maxAge: 12,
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
        maxAge: 18,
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
        maxAge: 18,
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
        maxAge: 16,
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
  // 6. NEW HOME, ÚLTIMO CORREDOR, BARREIRA & SUPERFÍCIE
  // ===========================================================================
  judgement_hall_confrontation: {
    eventId: 'judgement_hall_confrontation',
    region: 'new_home',
    rooms: ['judgement_hall'],
    note: 'Direção estritamente visual no Último Corredor (ZERO alteração na batalha Genocida do Blue!)',
    actors: [
      {
        id: 'blue_judgement_v62',
        sprite: 'blue',
        offsetX: 34,
        offsetY: -4,
        facing: 'left',
        motion: 'walk',
        initialEmote: '...',
        initialEmoteDuration: 1.0,
        holdOnEnd: true,
        maxAge: 28,
        waypoints: [
          { x: 26, y: -4, speed: 20, pause: 0.5, face: 'left', relToPlayer: true },
        ],
      },
    ],
  },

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
        initialEmoteDuration: 1.1,
        holdOnEnd: true,
        maxAge: 24,
        waypoints: [
          { x: 0, y: -32, speed: 14, pause: 0.95, face: 'up', emote: '...', emoteDuration: 1.0, relToPlayer: true },
          { x: 0, y: -28, speed: 18, pause: 0.4, face: 'down', relToPlayer: true },
        ],
      },
    ],
    beats: [
      { lineIdx: 0, action: 'emote', actorId: 'asgore_turn_v57', emote: '...', duration: 1.0, playerFacing: 'up' },
      { lineIdx: 1, action: 'face_player', actorId: 'asgore_turn_v57', emote: 'sweat', playerFacing: 'up' },
      { lineIdx: 2, action: 'walk_to', actorId: 'asgore_turn_v57', x: 0, y: -24, relToPlayer: true, speed: 20, face: 'down' },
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
        maxAge: 18,
        waypoints: [
          { x: -18, y: -8, speed: 92, pause: 0.35, face: 'right', emote: 'heart', relToPlayer: true },
        ],
      },
    ],
  },

  surface_sunset_arrival: {
    eventId: 'surface_sunset_arrival',
    region: 'new_home',
    rooms: ['surface_overlook'],
    note: 'Os amigos caminham juntos sob o pôr do sol na Superfície (Blue e Undyne lado a lado)',
    actors: [
      {
        id: 'toriel_sunset_v62',
        sprite: 'toriel',
        offsetX: -28,
        offsetY: -12,
        facing: 'up',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 24,
        waypoints: [{ x: -22, y: -16, speed: 20, pause: 0.5, face: 'up', relToPlayer: true }],
      },
      {
        id: 'blue_sunset_v62',
        sprite: 'blue',
        offsetX: 22,
        offsetY: -10,
        facing: 'up',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 24,
        waypoints: [{ x: 18, y: -14, speed: 20, pause: 0.5, face: 'up', relToPlayer: true }],
      },
      {
        id: 'undyne_sunset_v62',
        sprite: 'undyne',
        offsetX: 40,
        offsetY: -10,
        facing: 'up',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 24,
        waypoints: [{ x: 34, y: -14, speed: 22, pause: 0.5, face: 'up', emote: 'heart', relToPlayer: true }],
      },
      {
        id: 'zack_sunset_v62',
        sprite: 'zack',
        offsetX: -48,
        offsetY: -10,
        facing: 'up',
        motion: 'walk',
        holdOnEnd: true,
        maxAge: 24,
        waypoints: [{ x: -40, y: -14, speed: 24, pause: 0.5, face: 'up', emote: 'star', relToPlayer: true }],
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
        maxAge: 10,
        waypoints: [],
      },
    ],
  },
};

export const DIRECTED_SCENE_LIST: readonly DirectedSceneDef[] = Object.values(DIRECTED_SCENES);
