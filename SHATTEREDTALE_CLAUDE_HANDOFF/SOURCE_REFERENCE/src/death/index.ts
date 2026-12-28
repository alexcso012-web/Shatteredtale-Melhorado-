import {
  advanceDeathPrompt,
  createDeathSequence,
  DeathSequenceState,
  drawDeathSequence,
  playDeathAudioEvent,
  stepDeathSequence,
} from './deathSequence';

export interface STDeathAPI {
  version: string;
  state: DeathSequenceState | null;
  deathCount: number;
  start: (originX?: number, originY?: number, soulColor?: string, customLines?: [string, string]) => void;
  tick: (dt: number, muted?: boolean) => void;
  render: (ctx: CanvasRenderingContext2D, t: number) => boolean;
  moveChoice: (dir: -1 | 1) => void;
  confirm: () => 'ignore' | 'skip_to_ready' | 'retry' | 'title';
  clear: () => void;
  isReady: () => boolean;
}

const STDeath: STDeathAPI = {
  version: '4.2-death-seq',
  state: null,
  deathCount: 0,
  start(originX = 160, originY = 128, soulColor = '#ff2233', customLines?: [string, string]) {
    this.deathCount += 1;
    this.state = createDeathSequence(originX, originY, soulColor, this.deathCount, customLines);
  },
  tick(dt: number, muted = false) {
    if (!this.state) return;
    const ev = stepDeathSequence(this.state, dt);
    playDeathAudioEvent(ev, muted);
  },
  render(ctx: CanvasRenderingContext2D, t: number): boolean {
    if (!this.state) return false;
    drawDeathSequence(ctx, this.state, t);
    return true;
  },
  moveChoice(dir: -1 | 1) {
    if (!this.state || !this.state.readyForInput) return;
    this.state.selectedIdx = dir < 0 ? 0 : 1;
  },
  confirm(): 'ignore' | 'skip_to_ready' | 'retry' | 'title' {
    if (!this.state) return 'retry';
    return advanceDeathPrompt(this.state);
  },
  clear() {
    this.state = null;
  },
  isReady() {
    return Boolean(this.state?.readyForInput);
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_DEATH__: STDeathAPI }).__ST_DEATH__ = STDeath;
}

export { STDeath };
