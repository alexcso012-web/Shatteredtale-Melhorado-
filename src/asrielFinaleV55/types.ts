/**
 * Shatteredtale V5.5 — Complete True Pacifist Finale & Asriel Dreemurr Remake Types.
 */

export type FlagsMap = Record<string, unknown>;

export type V55Mode =
  | 'idle'
  | 'pre_battle'
  | 'battle'
  | 'post_battle';

export type Expression =
  | 'neutral'
  | 'happy'
  | 'warm'
  | 'worried'
  | 'sad'
  | 'angry'
  | 'fierce'
  | 'shocked'
  | 'blush'
  | 'smirk'
  | 'smug'
  | 'wicked'
  | 'laugh'
  | 'crying'
  | 'proud'
  | 'saved'
  | 'hesitant'
  | 'determined'
  | 'shadow';

export interface CinemaLine {
  speaker?: string;
  text: string;
  expr?: Partial<Record<ActorId, Expression>>;
  focus?: ActorId | 'all' | 'none' | 'barrier';
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  duration?: number;
  sfx?: string;
  onEnter?: string;
}

export type ActorId =
  | 'frisk'
  | 'toriel'
  | 'asgore'
  | 'undyne'
  | 'zack'
  | 'blue'
  | 'alphys'
  | 'flowey'
  | 'asriel';

export interface ActorState {
  id: ActorId;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  visible: boolean;
  facing: 'left' | 'right' | 'back' | 'front';
  expr: Expression;
  bob: number;
  captured: boolean;
  captureLift: number; // 0..1 how high vines lift them
  shielding: boolean;
  opacity: number;
  scale: number;
}

export interface BattleBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  w?: number;
  h?: number;
  color: string;
  kind:
    | 'fire'
    | 'star'
    | 'star_shard'
    | 'lightning'
    | 'saber'
    | 'buster'
    | 'wing_feather'
    | 'beam_wall'
    | 'orb'
    | 'spear'
    | 'bone'
    | 'laser'
    | 'petal';
  age: number;
  maxAge: number;
  delay: number;
  waveAmp?: number;
  waveFreq?: number;
  splitAt?: number;
  didSplit?: boolean;
  damage: number;
  angle?: number;
}

export interface LostSoulDef {
  id: 'toriel_asgore' | 'undyne' | 'alphys' | 'blue_zack';
  bit: number;
  name: string;
  color: string;
  intro: string;
  acts: { label: string; reply: string; nextExpr: Expression }[];
  savedLine: string;
}

export type BattleSubStage =
  | 'phase1_intro'
  | 'menu'
  | 'speech'
  | 'dodge'
  | 'refuse'
  | 'hyper_goner'
  | 'phase2_transform'
  | 'phase2_intro'
  | 'save_unlock'
  | 'lost_soul_menu'
  | 'lost_soul_dodge'
  | 'lost_soul_saved'
  | 'memories'
  | 'asriel_breakdown'
  | 'final_beam'
  | 'final_survive'
  | 'done';

export interface AsrielBattleState {
  phase: 1 | 2;
  subStage: BattleSubStage;
  turn: number;
  phase2Turn: number;
  hp: number;
  maxHp: number;
  hpDisplay: string; // Supports "0.0000000001"
  soulX: number;
  soulY: number;
  soulInvuln: number;
  soulRefuseCount: number;
  refuseTimer: number;
  box: { x: number; y: number; w: number; h: number };
  bullets: BattleBullet[];
  dodgeTimer: number;
  stageTimer: number;
  totalTime: number;
  asrielExpr: Expression;
  asrielSpeech: string;
  flavorText: string;
  mainIdx: number; // 0=LUTAR, 1=AGIR/SALVAR, 2=ITENS, 3=POUPAR
  subIdx: number;
  saveUnlocked: boolean;
  commandGlitch: number;
  shatteredButtons: number; // 0..4 during final beam
  savedMask: number; // bits 1|2|4|8
  activeSoulId: LostSoulDef['id'] | null;
  activeSoulProgress: number;
  activeSoulMessage: string;
  memoryIndex: number;
  memoryTimer: number;
  beamPhase: number;
  beamIntensity: number;
  finalDecimalIdx: number;
  checkpoint1Saved: boolean;
  checkpoint2Saved: boolean;
  items: { name: string; heal: number }[];
  hopeBoost: number; // damage reduction earned by Hope/Dream
  lastAttackId: string;
}

export interface V55Callbacks {
  playTrack: (trackId: string) => void;
  isMuted: () => boolean;
  saveSilent: (flags: FlagsMap) => void;
  onFinishToAwakening: (comforted: boolean, flags: FlagsMap) => void;
  recordBlueTorielFirstMeeting?: (flags: FlagsMap) => void;
}
