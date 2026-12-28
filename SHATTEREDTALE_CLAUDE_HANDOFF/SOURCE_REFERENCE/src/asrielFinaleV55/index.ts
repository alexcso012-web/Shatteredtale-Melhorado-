/**
 * Shatteredtale V5.5 — Public Runtime Bridge (`window.__ST_V55__`).
 *
 * Orchestrates the entire remade True Pacifist finale inside the existing 320×240 canvas:
 *   1. Pre-battle 10-act cinema (`startPreBattle`)
 *   2. Asriel Phases 1 & 2 + Invisible Checkpoints #1/#2 (`startBattle`)
 *   3. Post-battle farewell, Barrier shatter & animated hug (`startPostBattle`)
 */

import {
  createAsrielBattleState,
  renderAsrielBattle,
  tickAsrielBattle,
  type BattleInput,
} from './asrielBattle';
import { setSfxMuted } from './audio';
import {
  createPostBattleState,
  renderPostBattle,
  tickPostBattle,
  type PostBattleState,
} from './postBattleCinema';
import {
  createPreBattleState,
  renderPreBattle,
  tickPreBattle,
  type PreBattleState,
} from './preBattleCinema';
import type { AsrielBattleState, FlagsMap, V55Callbacks, V55Mode } from './types';

export interface V55RuntimeInput {
  axisX: number;
  axisY: number;
  confirmPressed: boolean;
  cancelPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
}

export class V55FinaleController {
  mode: V55Mode = 'idle';
  pre: PreBattleState | null = null;
  battle: AsrielBattleState | null = null;
  post: PostBattleState | null = null;
  private flagsRef: FlagsMap = {};
  private callbacks: V55Callbacks | null = null;

  isActive(): boolean {
    return this.mode !== 'idle';
  }

  getCheckpointStage(flags: FlagsMap): 1 | 2 {
    return Number(flags.asrielV55Stage ?? 1) === 2 ? 2 : 1;
  }

  reset(): void {
    this.mode = 'idle';
    this.pre = null;
    this.battle = null;
    this.post = null;
    this.callbacks = null;
  }

  startPreBattle(flags: FlagsMap, callbacks: V55Callbacks): void {
    this.flagsRef = flags;
    this.callbacks = callbacks;
    setSfxMuted(callbacks.isMuted());
    this.pre = createPreBattleState(flags, callbacks);
    this.battle = null;
    this.post = null;
    this.mode = 'pre_battle';
  }

  startBattle(flags: FlagsMap, callbacks: V55Callbacks, forceStage?: 1 | 2): void {
    this.flagsRef = flags;
    this.callbacks = callbacks;
    setSfxMuted(callbacks.isMuted());
    const stage = forceStage ?? this.getCheckpointStage(flags);
    this.battle = createAsrielBattleState(stage, flags, callbacks);
    this.pre = null;
    this.post = null;
    this.mode = 'battle';
  }

  startPostBattle(flags: FlagsMap, callbacks: V55Callbacks): void {
    this.flagsRef = flags;
    this.callbacks = callbacks;
    setSfxMuted(callbacks.isMuted());
    this.post = createPostBattleState(flags, callbacks);
    this.pre = null;
    this.battle = null;
    this.mode = 'post_battle';
  }

  update(dt: number, input: V55RuntimeInput): void {
    if (!this.isActive() || !this.callbacks) return;
    setSfxMuted(this.callbacks.isMuted());

    if (this.mode === 'pre_battle' && this.pre) {
      const res = tickPreBattle(this.pre, dt, input, this.callbacks);
      if (res.finished) {
        this.startBattle(this.flagsRef, this.callbacks, 1);
      }
      return;
    }

    if (this.mode === 'battle' && this.battle) {
      const bi: BattleInput = input;
      const res = tickAsrielBattle(this.battle, dt, bi, this.flagsRef, this.callbacks);
      if (res.finished) {
        this.startPostBattle(this.flagsRef, this.callbacks);
      }
      return;
    }

    if (this.mode === 'post_battle' && this.post) {
      const res = tickPostBattle(this.post, dt, input, this.callbacks);
      if (res.finished) {
        this.mode = 'idle';
        this.post = null;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (this.mode === 'pre_battle' && this.pre) {
      renderPreBattle(ctx, this.pre);
    } else if (this.mode === 'battle' && this.battle) {
      renderAsrielBattle(ctx, this.battle);
    } else if (this.mode === 'post_battle' && this.post) {
      renderPostBattle(ctx, this.post);
    }
  }

  /** Mobile & mouse tap support mapped directly to buttons/choice rows. */
  onTap(x: number, y: number): 'confirm' | 'left' | 'right' | 'up' | 'down' | null {
    if (!this.isActive()) return null;
    if (this.mode === 'battle' && this.battle) {
      if (this.battle.subStage === 'menu' && y >= 200 && y <= 236) {
        const idx = Math.floor((x - 12) / 76);
        if (idx >= 0 && idx < 4) {
          this.battle.mainIdx = idx;
          return 'confirm';
        }
      }
      if (this.battle.subStage === 'lost_soul_menu' && y >= 120 && y <= 180) {
        const row = Math.floor((y - 124) / 14);
        if (row >= 0 && row < 3) {
          this.battle.subIdx = row;
          return 'confirm';
        }
      }
    }
    if (this.mode === 'post_battle' && this.post?.stage === 'choice' && y >= 180 && y <= 228) {
      this.post.choiceIdx = y < 204 ? 0 : 1;
      return 'confirm';
    }
    return 'confirm';
  }
}

const singleton = new V55FinaleController();

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_V55__: V55FinaleController }).__ST_V55__ = singleton;
}

export { singleton as v55Finale };
export * from './types';
export * from './preBattleCinema';
export * from './asrielBattle';
export * from './postBattleCinema';
