/**
 * Emotional multi-stage Death & SOUL-Shattering Game Over Sequence for Shatteredtale V4.2.
 * Phases:
 *  1. fade_focus (0.00 - 0.65s): pitch-black isolation + red SOUL pulled to center
 *  2. crack      (0.65 - 1.75s): 3-step visible fracture lines spreading with micro-shake
 *  3. split      (1.75 - 2.35s): clean heart split in two halves with white snap ring
 *  4. shatter    (2.35 - 4.05s): 10 physics shards burst, arc, spin, fall & fade
 *  5. title_fade (4.05 - 4.95s): "FIM DE JOGO" emblem fades in softly
 *  6. message    (4.95s+)      : gradual typewriter encouragement + "Mantenha sua determinação..."
 *  7. ready                    : Retry / Title selection cleanly wired to V4.2 save/load
 */

export type DeathPhase =
  | 'fade_focus'
  | 'crack'
  | 'split'
  | 'shatter'
  | 'title_fade'
  | 'message'
  | 'ready';

export interface SoulShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  alpha: number;
}

export interface DeathSequenceState {
  active: boolean;
  elapsed: number;
  phase: DeathPhase;
  originX: number;
  originY: number;
  soulColor: string;
  deathCount: number;
  shards: SoulShard[];
  crackStage: number; // 0..3
  line1: string;
  line2: string;
  typed1: number;
  typed2: number;
  linePauseTimer: number;
  typeAccum: number;
  soundFlags: {
    thump: boolean;
    crack1: boolean;
    crack2: boolean;
    crack3: boolean;
    split: boolean;
    shatter: boolean;
    theme: boolean;
  };
  readyForInput: boolean;
  selectedIdx: 0 | 1; // 0 = Tentar Novamente, 1 = Título
}

const ENCOURAGEMENT_LINES = [
  'Não pode desistir agora...',
  'Nossa esperança repousa em você...',
  'Ainda não acabou!',
  'Não perca a esperança!',
  'Respire fundo... você consegue.',
];

const SHARD_TEMPLATES: Array<[number, number, number, number, string]> = [
  [-56, -72, 4, -5.0, '#ff2233'],
  [-32, -96, 3, -3.5, '#ff5566'],
  [-18, -64, 5, 2.5, '#ff2233'],
  [-68, -32, 3, -6.0, '#d91628'],
  [-42, -16, 4, 4.0, '#ff8899'],
  [54, -76, 4, 5.2, '#ff2233'],
  [28, -92, 3, 3.8, '#ff5566'],
  [16, -58, 5, -2.8, '#ff2233'],
  [66, -28, 3, 6.2, '#d91628'],
  [40, -14, 4, -4.1, '#ff8899'],
];

export function createDeathSequence(
  originX = 160,
  originY = 128,
  soulColor = '#ff2233',
  deathCount = 1,
  customLines?: [string, string],
): DeathSequenceState {
  const line1 = customLines
    ? customLines[0]
    : deathCount <= 1
      ? ENCOURAGEMENT_LINES[0]
      : ENCOURAGEMENT_LINES[(deathCount - 1) % ENCOURAGEMENT_LINES.length];
  const line2 = customLines ? customLines[1] : 'Frisk! Mantenha sua determinação...';
  const safeX = Number.isFinite(originX) ? originX : 160;
  const safeY = Number.isFinite(originY) ? originY : 128;
  return {
    active: true,
    elapsed: 0,
    phase: 'fade_focus',
    originX: Math.max(32, Math.min(288, safeX)),
    originY: Math.max(32, Math.min(208, safeY)),
    soulColor,
    deathCount,
    shards: SHARD_TEMPLATES.map(([vx, vy, size, vrot, color], idx) => ({
      x: 160 + (idx < 5 ? -4 : 4),
      y: 118 + ((idx % 3) - 1) * 3,
      vx,
      vy,
      size,
      rot: idx * 0.6,
      vrot,
      color,
      alpha: 1,
    })),
    crackStage: 0,
    line1,
    line2,
    typed1: 0,
    typed2: 0,
    linePauseTimer: 0,
    typeAccum: 0,
    soundFlags: {
      thump: false,
      crack1: false,
      crack2: false,
      crack3: false,
      split: false,
      shatter: false,
      theme: false,
    },
    readyForInput: false,
    selectedIdx: 0,
  };
}

export interface DeathStepEvents {
  playThump: boolean;
  playCrack: boolean;
  playSplit: boolean;
  playShatter: boolean;
  playTheme: boolean;
  playVoiceTick: boolean;
}

/** Pure deterministic tick for the multi-stage Game Over sequence */
export function stepDeathSequence(state: DeathSequenceState, rawDt: number): DeathStepEvents {
  const ev: DeathStepEvents = {
    playThump: false,
    playCrack: false,
    playSplit: false,
    playShatter: false,
    playTheme: false,
    playVoiceTick: false,
  };
  if (!state.active) return ev;

  const dt = Math.min(0.05, Math.max(0, rawDt));
  state.elapsed += dt;
  const e = state.elapsed;

  if (e >= 0.05 && !state.soundFlags.thump) {
    state.soundFlags.thump = true;
    ev.playThump = true;
  }

  if (e < 0.65) {
    state.phase = 'fade_focus';
  } else if (e < 1.75) {
    state.phase = 'crack';
    if (e >= 0.7 && !state.soundFlags.crack1) {
      state.soundFlags.crack1 = true;
      state.crackStage = 1;
      ev.playCrack = true;
    } else if (e >= 1.08 && !state.soundFlags.crack2) {
      state.soundFlags.crack2 = true;
      state.crackStage = 2;
      ev.playCrack = true;
    } else if (e >= 1.44 && !state.soundFlags.crack3) {
      state.soundFlags.crack3 = true;
      state.crackStage = 3;
      ev.playCrack = true;
    }
  } else if (e < 2.35) {
    state.phase = 'split';
    state.crackStage = 3;
    if (!state.soundFlags.split) {
      state.soundFlags.split = true;
      ev.playSplit = true;
    }
  } else if (e < 4.05) {
    state.phase = 'shatter';
    if (!state.soundFlags.shatter) {
      state.soundFlags.shatter = true;
      ev.playShatter = true;
    }
    const localAlpha = Math.max(0, 1 - Math.max(0, e - 3.0) / 0.95);
    for (const sh of state.shards) {
      sh.vy += 170 * dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.rot += sh.vrot * dt;
      sh.alpha = localAlpha;
    }
  } else if (e < 4.95) {
    state.phase = 'title_fade';
    if (!state.soundFlags.theme) {
      state.soundFlags.theme = true;
      ev.playTheme = true;
    }
  } else {
    if (!state.soundFlags.theme) {
      state.soundFlags.theme = true;
      ev.playTheme = true;
    }
    if (state.typed1 < state.line1.length) {
      state.phase = 'message';
      state.typeAccum += dt;
      while (state.typeAccum >= 0.042 && state.typed1 < state.line1.length) {
        state.typeAccum -= 0.042;
        state.typed1++;
        const ch = state.line1[state.typed1 - 1];
        if (ch && ch !== ' ') ev.playVoiceTick = true;
      }
    } else if (state.linePauseTimer < 0.55) {
      state.phase = 'message';
      state.linePauseTimer += dt;
    } else if (state.typed2 < state.line2.length) {
      state.phase = 'message';
      state.typeAccum += dt;
      while (state.typeAccum >= 0.046 && state.typed2 < state.line2.length) {
        state.typeAccum -= 0.046;
        state.typed2++;
        const ch = state.line2[state.typed2 - 1];
        if (ch && ch !== ' ') ev.playVoiceTick = true;
      }
    } else {
      state.phase = 'ready';
      state.readyForInput = true;
    }
  }

  return ev;
}

/** Skip smoothly to full message + ready retry prompt when player presses confirm */
export function advanceDeathPrompt(
  state: DeathSequenceState,
): 'ignore' | 'skip_to_ready' | 'retry' | 'title' {
  if (state.elapsed < 0.45) {
    return 'ignore';
  }
  if (!state.readyForInput) {
    state.elapsed = Math.max(state.elapsed, 5.2);
    state.phase = 'ready';
    state.crackStage = 3;
    state.typed1 = state.line1.length;
    state.typed2 = state.line2.length;
    state.linePauseTimer = 0.72;
    state.readyForInput = true;
    state.shards.forEach((sh) => {
      sh.alpha = 0;
    });
    return 'skip_to_ready';
  }
  return state.selectedIdx === 0 ? 'retry' : 'title';
}

let sharedDeathAudioCtx: AudioContext | null = null;

function getSharedDeathAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    if (!sharedDeathAudioCtx || sharedDeathAudioCtx.state === 'closed') {
      sharedDeathAudioCtx = new AudioCtx();
    }
    if (sharedDeathAudioCtx.state === 'suspended') {
      sharedDeathAudioCtx.resume().catch(() => {});
    }
    return sharedDeathAudioCtx;
  } catch {
    return null;
  }
}

/** Lightweight procedural WebAudio sounds for soul crack, shatter, and tender Determination arpeggio */
export function playDeathAudioEvent(ev: DeathStepEvents, muted: boolean): void {
  if (muted || typeof window === 'undefined') return;
  const ctx = getSharedDeathAudioCtx();
  if (!ctx) return;

  const tone = (freq: number, dur: number, type: OscillatorType, vol: number, endFreq?: number, delay = 0) => {
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Ignore autoplay errors before user gesture
    }
  };

  if (ev.playThump) tone(84, 0.24, 'triangle', 0.12, 38);
  if (ev.playCrack) {
    tone(1280, 0.07, 'square', 0.055, 320);
    tone(680, 0.09, 'sawtooth', 0.04, 180, 0.02);
  }
  if (ev.playSplit) {
    tone(210, 0.28, 'sawtooth', 0.095, 58);
    tone(980, 0.1, 'square', 0.06, 220);
  }
  if (ev.playShatter) {
    [1180, 940, 720, 540, 380, 260].forEach((f, idx) => {
      tone(f, 0.16, 'triangle', 0.045, f * 0.45, idx * 0.032);
    });
  }
  if (ev.playVoiceTick) {
    tone(118 + Math.random() * 14, 0.04, 'triangle', 0.04);
  }
  if (ev.playTheme) {
    // Gentle Determination-inspired melancholic arpeggio (original motif)
    const seq = [
      [261.63, 0.0],
      [329.63, 0.42],
      [392.0, 0.84],
      [329.63, 1.26],
      [293.66, 1.72],
      [349.23, 2.14],
      [440.0, 2.56],
      [392.0, 3.04],
    ];
    for (const [f, d] of seq) {
      tone(f, 0.46, 'triangle', 0.04, undefined, d);
    }
  }
}

/** Draw sculpted crisp half-heart (left = -1, right = 1) scaled 2x for dramatic centerpiece */
function drawSoulHalf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  side: -1 | 1,
  color: string,
  crackStage: number,
  scale = 2,
): void {
  const s = scale;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.fillStyle = color;

  if (side === -1) {
    ctx.fillRect(-5 * s, -4 * s, 5 * s, 4 * s);
    ctx.fillRect(-4 * s, -6 * s, 3 * s, 2 * s);
    ctx.fillRect(-4 * s, 0, 4 * s, 2 * s);
    ctx.fillRect(-3 * s, 2 * s, 3 * s, 2 * s);
    ctx.fillRect(-2 * s, 4 * s, 2 * s, 2 * s);
    ctx.fillRect(-1 * s, 6 * s, 1 * s, 2 * s);
    // Crisp specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-4 * s, -4 * s, 1 * s, 2 * s);
  } else {
    ctx.fillRect(0, -4 * s, 5 * s, 4 * s);
    ctx.fillRect(1 * s, -6 * s, 3 * s, 2 * s);
    ctx.fillRect(0, 0, 4 * s, 2 * s);
    ctx.fillRect(0, 2 * s, 3 * s, 2 * s);
    ctx.fillRect(0, 4 * s, 2 * s, 2 * s);
    ctx.fillRect(0, 6 * s, 1 * s, 2 * s);
  }

  // Visible progressive fracture cracks cutting through the SOUL
  if (crackStage > 0) {
    ctx.strokeStyle = '#09030b';
    ctx.lineWidth = Math.max(1.5, s * 0.9);
    ctx.beginPath();
    if (side === -1) {
      ctx.moveTo(0, -5 * s);
      ctx.lineTo(-1 * s, -2 * s);
      if (crackStage >= 2) {
        ctx.lineTo(0, 1 * s);
        ctx.lineTo(-2 * s, 3 * s);
      }
      if (crackStage >= 3) {
        ctx.lineTo(0, 6 * s);
        // Side branch fracture
        ctx.moveTo(-1 * s, -2 * s);
        ctx.lineTo(-4 * s, -1 * s);
      }
    } else {
      if (crackStage >= 2) {
        ctx.moveTo(0, 1 * s);
        ctx.lineTo(2 * s, 0);
      }
      if (crackStage >= 3) {
        ctx.moveTo(2 * s, 0);
        ctx.lineTo(4 * s, -2 * s);
        ctx.moveTo(0, 4 * s);
        ctx.lineTo(2 * s, 5 * s);
      }
    }
    ctx.stroke();

    // Hot white crack inner flash
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  ctx.restore();
}

/** Full-screen 320x240 pixel-art renderer for the Death & Game Over sequence */
export function drawDeathSequence(ctx: CanvasRenderingContext2D, state: DeathSequenceState, t: number): void {
  if (!state.active) return;

  ctx.save();
  // Pure pitch-black dramatic stage
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 320, 240);

  const e = state.elapsed;

  // Stage 1: fade_focus — smoothly pull SOUL to dramatic center spotlight
  if (state.phase === 'fade_focus') {
    const p = Math.min(1, e / 0.65);
    const ease = 1 - Math.pow(1 - p, 3);
    const sx = state.originX + (160 - state.originX) * ease;
    const sy = state.originY + (118 - state.originY) * ease;
    const col = p > 0.25 ? '#ff2233' : state.soulColor; // briefly reverts to crimson!
    const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 36);
    g.addColorStop(0, 'rgba(255, 42, 68, 0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 40, sy - 40, 80, 80);
    drawSoulHalf(ctx, sx, sy, -1, col, 0, 2);
    drawSoulHalf(ctx, sx, sy, 1, col, 0, 2);
  }

  // Stage 2: crack — trembling spotlight + glowing white-dark cracks growing in 3 steps
  else if (state.phase === 'crack') {
    const shake = state.crackStage > 0 ? Math.sin(t * 68) * (0.8 + state.crackStage * 0.7) : 0;
    const sy = 118 + Math.round(Math.cos(t * 54) * state.crackStage * 0.4);
    const g = ctx.createRadialGradient(160, 118, 2, 160, 118, 42 + state.crackStage * 8);
    g.addColorStop(0, 'rgba(255, 58, 78, 0.42)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(100, 58, 120, 120);

    drawSoulHalf(ctx, 160 + shake, sy, -1, '#ff2233', state.crackStage, 2);
    drawSoulHalf(ctx, 160 + shake, sy, 1, '#ff2233', state.crackStage, 2);
  }

  // Stage 3: split — clean separation in two halves with white snap ring
  else if (state.phase === 'split') {
    const p = (e - 1.75) / 0.6;
    const gap = Math.round(2 + Math.pow(p, 0.7) * 14);
    const ringR = 8 + p * 38;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(160, 118, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawSoulHalf(ctx, 160 - gap, 118 + Math.round(p * 2), -1, '#ff2233', 3, 2);
    drawSoulHalf(ctx, 160 + gap, 118 - Math.round(p * 2), 1, '#ff2233', 3, 2);

    if (p < 0.18) {
      ctx.fillStyle = `rgba(255,255,255,${(1 - p / 0.18) * 0.65})`;
      ctx.fillRect(0, 0, 320, 240);
    }
  }

  // Stage 4: shatter — physics shards disperse outward, spin, fall & twinkle
  else if (state.phase === 'shatter') {
    const p = (e - 2.35) / 1.7;
    if (p < 0.14) {
      ctx.fillStyle = `rgba(255, 80, 96, ${(1 - p / 0.14) * 0.4})`;
      ctx.fillRect(0, 0, 320, 240);
    }
    for (const sh of state.shards) {
      if (sh.alpha <= 0.02) continue;
      ctx.save();
      ctx.globalAlpha = sh.alpha;
      ctx.translate(Math.round(sh.x), Math.round(sh.y));
      ctx.rotate(sh.rot);
      ctx.fillStyle = '#0c040e';
      ctx.fillRect(-sh.size / 2 - 1, -sh.size / 2 - 1, sh.size + 2, sh.size + 2);
      ctx.fillStyle = sh.color;
      ctx.fillRect(-sh.size / 2, -sh.size / 2, sh.size, sh.size);
      ctx.fillStyle = '#fff0f2';
      ctx.fillRect(-sh.size / 2, -sh.size / 2, 1, 1);
      ctx.restore();
    }
  }

  // Stage 5, 6, 7: FIM DE JOGO emblem + gradual emotional typewriter messages + retry choices
  if (e >= 4.05) {
    const fadeIn = Math.min(1, (e - 4.05) / 0.85);
    ctx.save();
    ctx.globalAlpha = fadeIn;

    // Warm crimson/amber determination radial behind emblem
    const g = ctx.createRadialGradient(160, 74, 8, 160, 74, 96);
    g.addColorStop(0, 'rgba(255, 58, 72, 0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(40, 10, 240, 130);

    // Ornate stylized FIM DE JOGO pixel plaque
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 26px "Silkscreen", monospace';
    ctx.fillStyle = '#3b0b16';
    ctx.fillText('FIM DE', 160, 56 + 2);
    ctx.fillText('JOGO', 160, 86 + 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('FIM DE', 160, 56);
    ctx.fillStyle = '#ffe44d';
    ctx.fillText('JOGO', 160, 86);

    // Thin crimson accent rule
    ctx.fillStyle = 'rgba(255, 56, 76, 0.65)';
    ctx.fillRect(88, 108, 144, 1);

    // Gradual typewriter emotional messages
    const msg1 = state.line1.slice(0, state.typed1);
    const msg2 = state.line2.slice(0, state.typed2);
    ctx.textAlign = 'center';
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#f1edf7';
    if (msg1) ctx.fillText(msg1, 160, 138);
    ctx.fillStyle = '#ffe44d';
    if (msg2) ctx.fillText(msg2, 160, 158);

    // Interactive Retry / Title selector (once ready)
    if (state.readyForInput) {
      const btnY = 196;
      const drawChoice = (label: string, cx: number, active: boolean) => {
        ctx.fillStyle = active ? '#1d1208' : '#0b0710';
        ctx.fillRect(cx - 64, btnY - 12, 128, 24);
        ctx.strokeStyle = active ? '#ffe44d' : '#6f5f87';
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeRect(cx - 64, btnY - 12, 128, 24);
        if (active) {
          const pulse = Math.round(Math.sin(t * 7) * 0.6);
          ctx.fillStyle = '#ff2233';
          ctx.fillRect(cx - 56, btnY - 3 + pulse, 5, 5);
        }
        ctx.fillStyle = active ? '#ffe44d' : '#d8d0e5';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(label, cx + 6, btnY + 1);
      };
      drawChoice('Tentar Novamente', 90, state.selectedIdx === 0);
      drawChoice('Título', 230, state.selectedIdx === 1);
    }

    ctx.restore();
  }

  ctx.restore();
}
