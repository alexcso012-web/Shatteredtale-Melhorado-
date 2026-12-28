/**
 * Shatteredtale — Reimagined Omega Flowey Boss Battle Types.
 *
 * Strictly self-contained module isolated to `enemyId === "omega_flowey_boss"`.
 */

export type SoulId = 'cyan' | 'orange' | 'blue' | 'purple' | 'green' | 'yellow';

export interface SoulDef {
  id: SoulId;
  color: string;
  glow: string;
  label: string;
  trait: string;
  hint: string;
  weaponLabel: string;
}

export const HUMAN_SOULS: readonly SoulDef[] = [
  {
    id: 'cyan',
    color: '#4de8ff',
    glow: '#a8f8ff',
    label: 'CIANO',
    trait: 'PACIÊNCIA',
    hint: 'FIQUE IMÓVEL NAS LÂMINAS CIANO!',
    weaponLabel: 'Facas de Luz',
  },
  {
    id: 'orange',
    color: '#ff962e',
    glow: '#ffd29d',
    label: 'LARANJA',
    trait: 'BRAVURA',
    hint: 'NÃO PARE DE SE MOVER NAS ONDAS LARANJA!',
    weaponLabel: 'Luvas em Chamas',
  },
  {
    id: 'blue',
    color: '#3c78ff',
    glow: '#9bc0ff',
    label: 'AZUL',
    trait: 'INTEGRIDADE',
    hint: 'SALTE SOBRE AS SAPATILHAS E ESPINHOS!',
    weaponLabel: 'Sapatilhas do Eco',
  },
  {
    id: 'purple',
    color: '#c85aff',
    glow: '#ebb8ff',
    label: 'ROXA',
    trait: 'PERSEVERANÇA',
    hint: 'TROQUE DE LINHA (CIMA / BAIXO)!',
    weaponLabel: 'Caderno Rasgado',
  },
  {
    id: 'green',
    color: '#44e86a',
    glow: '#b4ffbe',
    label: 'VERDE',
    trait: 'BONDADE',
    hint: 'GIRE O ESCUDO (SETAS) PARA BLOQUEAR!',
    weaponLabel: 'Frigideira Dourada',
  },
  {
    id: 'yellow',
    color: '#ffe44d',
    glow: '#fff6b5',
    label: 'AMARELA',
    trait: 'JUSTIÇA',
    hint: 'ATIRE NOS ALVOS COM [Z / ENTER / ESPAÇO]!',
    weaponLabel: 'Revólver de Luz',
  },
];

export type OmegaPhase =
  | 'intro'
  | 'menu'
  | 'fight_timing'
  | 'fight_anim'
  | 'nightmare_dodge'
  | 'soul_intro'
  | 'soul_minigame'
  | 'soul_break'
  | 'finale_transition'
  | 'finale_dodge'
  | 'final_blow_menu'
  | 'fake_gameover'
  | 'soul_rebellion'
  | 'defeat_anim'
  | 'victory';

export type OmegaFaceMode =
  | 'smug'
  | 'laugh'
  | 'angry'
  | 'glitch'
  | 'panic'
  | 'hurt'
  | 'broken'
  | 'souls_rebel'
  | 'save_mock';

export type NightmareAttackId =
  | 'finger_guns'
  | 'vine_jaws'
  | 'petal_bombs'
  | 'flamethrower'
  | 'flytrap_eyes'
  | 'save_glitch_storm'
  | 'finale_barrage';

export type OmegaBulletKind =
  | 'thorn'
  | 'casing'
  | 'jaw_bar'
  | 'bomb'
  | 'shrapnel'
  | 'flame'
  | 'eyeball'
  | 'pellet'
  | 'cyan_knife'
  | 'orange_wave'
  | 'blue_shoe'
  | 'purple_word'
  | 'green_spark'
  | 'yellow_target'
  | 'player_shot'
  | 'heal_orb'
  | 'save_shard'
  | 'glitch_petal';

export interface OmegaBullet {
  id: number;
  kind: OmegaBulletKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax?: number;
  ay?: number;
  w: number;
  h: number;
  r: number;
  damage: number;
  color: string;
  accent?: string;
  age: number;
  maxAge: number;
  /** Delay before becoming active / lethal (telegraph phase) */
  delay: number;
  /** Special Undertale rule: cyan = safe while still, orange = safe while moving */
  rule?: 'still' | 'move';
  text?: string;
  lane?: number;
  dir?: 'up' | 'down' | 'left' | 'right';
  hp?: number;
  fuse?: number;
  exploded?: boolean;
  /** Saved state for SAVE FILE 2 rewind attack */
  history?: Array<{ x: number; y: number }>;
  reversing?: boolean;
  /** Visual spin or bounce */
  angle?: number;
  vAngle?: number;
  bounce?: boolean;
  /** Whether projectile grants healing on touch */
  heal?: number;
  /** For green shield blocking */
  blockable?: boolean;
  /** For yellow shooter hits */
  shootable?: boolean;
  dead?: boolean;
}

export interface OmegaPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  age: number;
  maxAge: number;
  scale?: number;
}

export interface OmegaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface OmegaArena {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type OmegaMusicMode = 'none' | 'omega_nightmare' | 'omega_soul_box' | 'omega_finale';

export type OmegaSfxEvent =
  | 'laugh'
  | 'save_glitch'
  | 'bomb_tick'
  | 'bomb_boom'
  | 'soul_break'
  | 'soul_heal'
  | 'fake_crash'
  | 'gun_shot'
  | 'final_shatter'
  | 'hit'
  | 'slash'
  | 'menu_move'
  | 'confirm'
  | 'shield_block'
  | 'jump';

export interface OmegaInputState {
  axisX: number;
  axisY: number;
  confirmPressed: boolean;
  confirmHeld: boolean;
  cancelPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
  hp: number;
  maxHp: number;
}

export interface OmegaTickResult {
  hpDelta: number;
  died: boolean;
  victory: boolean;
  musicMode: OmegaMusicMode;
  sfx: OmegaSfxEvent[];
}

export interface OmegaFloweyState {
  phase: OmegaPhase;
  phaseTimer: number;
  totalTime: number;
  turnCount: number;

  // Boss stats
  hp: number;
  maxHp: number;
  def: number;
  face: OmegaFaceMode;
  hurtTimer: number;
  shakeTimer: number;
  shakeMag: number;
  hitstopTimer: number;
  flashAlpha: number;
  flashColor: string;
  jawOpen: number;
  crtGlitch: number;
  speechText: string;
  bannerText: string;
  flavorText: string;

  // Player menu & timing bar
  menuIndex: number; // 0 = LUTAR, 1 = PEDIR AJUDA
  helpUnlocked: boolean;
  targetCursor: number; // 0..1
  targetDir: number;
  lastDamage: number;
  slashTimer: number;
  slashCrit: boolean;

  // Player soul inside arena
  arena: OmegaArena;
  soulX: number;
  soulY: number;
  soulVx: number;
  soulVy: number;
  soulGrounded: boolean;
  soulMovedThisTick: boolean;
  invulnTimer: number;
  purpleLane: number;
  shieldDir: 'up' | 'down' | 'left' | 'right';
  shotCooldown: number;
  yellowScore: number;

  // 6 Human Souls progress
  soulsFreed: SoulId[];
  activeSoul: SoulId | null;
  soulIndex: number;
  soulHpGained: number;

  // Attack tracking
  currentAttack: NightmareAttackId;
  attackWaveTimer: number;
  attackSubStep: number;
  attackDuration: number;
  saveSnapX: number;
  saveSnapY: number;
  saveSnapshotActive: boolean;
  saveRewindTriggered: boolean;
  saveBannerTimer: number;

  // Act II: Fake Game Over & Rebellion
  fakeGameOverTriggered: boolean;
  finaleActive: boolean;
  finaleFightReady: boolean;
  rebellionBeams: number; // 0..1 progress
  finalBlowReady: boolean;

  // Audio coordination
  musicMode: OmegaMusicMode;
  nextBulletId: number;
  bullets: OmegaBullet[];
  popups: OmegaPopup[];
  particles: OmegaParticle[];

  // Continuous real-time battle floating commands (NO traditional opening menu!)
  liveButtons: FloatingActionButton[];
  buttonSpawnTimer: number;
  continuousFightCooldown: number;
  nextButtonId: number;
  /** True when the continuous battle should immediately shift to corrupted Game Over on death */
  corruptedDeathTriggered: boolean;
}

export interface FloatingActionButton {
  id: number;
  kind: 'fight' | 'act';
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  age: number;
  maxAge: number;
  color: string;
  pulse: number;
}
