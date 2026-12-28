/**
 * Shatteredtale V5.6 — Public Runtime Bridge (`window.__ST_V56__`).
 *
 * Unifies:
 *   - `reunion_awakening` animated cinema
 *   - `surface_sunset` animated cinema
 *   - `credits` interactive credits (vignettes, Asriel jumpscare, infinite-HP dodge,
 *     remade Final Photo, animated Toriel pie & goodnight kiss)
 *   - Free exploration world augmentation (`augmentRooms`, `drawObject`, `getDialogue`, `executeAction`)
 */

import {
  createAwakeningState,
  renderAwakening,
  tickAwakening,
  type AwakeningState,
} from './awakeningCinema';
import { setEpilogueMuted } from './audio';
import {
  getPostGameDialogue,
  SHATTEREDTALE_FULL_CAST,
} from './castAndDialogues';
import {
  createCreditsState,
  renderCredits,
  tickCredits,
  type CreditsState,
} from './creditsCinema';
import {
  createSunsetState,
  renderSunset,
  tickSunset,
  type SunsetState,
} from './sunsetCinema';
import type {
  EpilogueActionResult,
  EpilogueLine,
  EpilogueMode,
  FlagsMap,
  RoomLike,
  RoomObjectDef,
  V56Callbacks,
} from './types';
import { augmentPostGameRooms, drawPostGameObject } from './worldAugment';

export interface V56RuntimeInput {
  axisX: number;
  axisY: number;
  confirmPressed: boolean;
  cancelPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  upPressed: boolean;
  downPressed: boolean;
}

export class V56EpilogueController {
  mode: EpilogueMode = 'idle';
  awakening: AwakeningState | null = null;
  sunset: SunsetState | null = null;
  credits: CreditsState | null = null;
  private callbacks: V56Callbacks | null = null;

  isActive(): boolean {
    return this.mode !== 'idle';
  }

  reset(): void {
    this.mode = 'idle';
    this.awakening = null;
    this.sunset = null;
    this.credits = null;
    this.callbacks = null;
  }

  startAwakening(flags: FlagsMap, callbacks: V56Callbacks): void {
    this.callbacks = callbacks;
    setEpilogueMuted(callbacks.isMuted());
    this.awakening = createAwakeningState(flags, callbacks);
    this.sunset = null;
    this.credits = null;
    this.mode = 'awakening';
  }

  startSunset(flags: FlagsMap, callbacks: V56Callbacks): void {
    this.callbacks = callbacks;
    setEpilogueMuted(callbacks.isMuted());
    this.sunset = createSunsetState(flags, callbacks);
    this.awakening = null;
    this.credits = null;
    this.mode = 'sunset';
  }

  startCredits(flags: FlagsMap, callbacks: V56Callbacks): void {
    this.callbacks = callbacks;
    setEpilogueMuted(callbacks.isMuted());
    this.credits = createCreditsState(flags, callbacks);
    this.awakening = null;
    this.sunset = null;
    this.mode = 'credits';
  }

  update(dt: number, input: V56RuntimeInput): void {
    if (!this.isActive() || !this.callbacks) return;
    setEpilogueMuted(this.callbacks.isMuted());

    if (this.mode === 'awakening' && this.awakening) {
      const r = tickAwakening(this.awakening, dt, input.confirmPressed || input.cancelPressed, this.callbacks);
      if (r.finished) this.reset();
      return;
    }

    if (this.mode === 'sunset' && this.sunset) {
      const r = tickSunset(this.sunset, dt, input, this.callbacks);
      if (r.finished) {
        // Automatically launch the interactive V5.6 credits!
        this.startCredits(this.sunset.flagsRef, this.callbacks);
      }
      return;
    }

    if (this.mode === 'credits' && this.credits) {
      const r = tickCredits(this.credits, dt, input, this.callbacks);
      if (r.finished) this.reset();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (this.mode === 'awakening' && this.awakening) {
      renderAwakening(ctx, this.awakening);
    } else if (this.mode === 'sunset' && this.sunset) {
      renderSunset(ctx, this.sunset);
    } else if (this.mode === 'credits' && this.credits) {
      renderCredits(ctx, this.credits);
    }
  }

  onTap(x: number, y: number): 'confirm' | null {
    if (!this.isActive()) return null;
    if (this.mode === 'sunset' && this.sunset?.stage === 'choice' && y >= 176 && y <= 228) {
      this.sunset.choiceIdx = y < 204 ? 0 : 1;
      return 'confirm';
    }
    void x;
    return 'confirm';
  }

  augmentRooms(rooms: Record<string, RoomLike>, flags: FlagsMap): Record<string, RoomLike> {
    return augmentPostGameRooms(rooms, flags);
  }

  drawObject(ctx: CanvasRenderingContext2D, obj: RoomObjectDef, t: number): boolean {
    return drawPostGameObject(ctx, obj, t);
  }

  getDialogue(eventId: string, flags: FlagsMap): EpilogueLine[] | null {
    if (!flags.postGameUnlocked && !flags.barrierBroken && !eventId.startsWith('epv56_')) {
      return null;
    }
    return getPostGameDialogue(eventId, flags);
  }

  executeAction(action: string, flags: FlagsMap): EpilogueActionResult {
    if (action === 'epv56_mark_asriel_ruins') {
      flags.epv56_asrielRuinsDone = true;
      return { handled: true, save: true, playSfx: 'save' };
    }
    return { handled: false };
  }

  getCastCount(): number {
    return SHATTEREDTALE_FULL_CAST.length;
  }
}

const singleton = new V56EpilogueController();

if (typeof window !== 'undefined') {
  (window as unknown as { __ST_V56__: V56EpilogueController }).__ST_V56__ = singleton;
}

export { singleton as v56Epilogue };
export * from './types';
export * from './castAndDialogues';
export * from './worldAugment';
export * from './awakeningCinema';
export * from './sunsetCinema';
export * from './creditsCinema';
