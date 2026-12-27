/**
 * V7.0 Emotional Lighting Moods, Contextual SAVE Reflections, & Non-Invasive Battle Graze Juice.
 * All visual layers stay subtle so pixel art remains crisp and readable at 320x240.
 */
import type { EvoV70State, LightingMood, RouteKind, SaveToast } from './types';

export const REGION_MOODS: Readonly<Record<string, LightingMood>> = {
  ruins: {
    topColor: 'rgba(32, 12, 46, 0.14)',
    bottomColor: 'rgba(18, 6, 24, 0.18)',
    vignetteAlpha: 0.13,
    vignetteColor: '#14081c',
    ambientTint: '#f0b860',
    ambientAlpha: 0.03,
  },
  home: {
    topColor: 'rgba(58, 30, 12, 0.10)',
    bottomColor: 'rgba(34, 14, 8, 0.12)',
    vignetteAlpha: 0.10,
    vignetteColor: '#22100a',
    ambientTint: '#ffbe6e',
    ambientAlpha: 0.05,
  },
  vila_fds: {
    topColor: 'rgba(16, 44, 30, 0.08)',
    bottomColor: 'rgba(12, 24, 18, 0.12)',
    vignetteAlpha: 0.09,
    vignetteColor: '#0c1c16',
    ambientTint: '#8df0a8',
    ambientAlpha: 0.035,
  },
  mylady_house: {
    topColor: 'rgba(52, 24, 42, 0.10)',
    bottomColor: 'rgba(28, 12, 24, 0.12)',
    vignetteAlpha: 0.10,
    vignetteColor: '#200c1a',
    ambientTint: '#ffbeea',
    ambientAlpha: 0.04,
  },
  snowdin: {
    topColor: 'rgba(10, 28, 56, 0.14)',
    bottomColor: 'rgba(6, 14, 34, 0.16)',
    vignetteAlpha: 0.12,
    vignetteColor: '#08142a',
    ambientTint: '#9ce0ff',
    ambientAlpha: 0.04,
  },
  waterfall: {
    topColor: 'rgba(4, 22, 42, 0.16)',
    bottomColor: 'rgba(2, 10, 26, 0.22)',
    vignetteAlpha: 0.15,
    vignetteColor: '#041022',
    ambientTint: '#52e0ff',
    ambientAlpha: 0.045,
  },
  hotland: {
    topColor: 'rgba(46, 14, 8, 0.10)',
    bottomColor: 'rgba(68, 22, 8, 0.16)',
    vignetteAlpha: 0.13,
    vignetteColor: '#240804',
    ambientTint: '#ff8a3c',
    ambientAlpha: 0.04,
  },
  core: {
    topColor: 'rgba(6, 22, 36, 0.14)',
    bottomColor: 'rgba(4, 14, 24, 0.18)',
    vignetteAlpha: 0.14,
    vignetteColor: '#04101c',
    ambientTint: '#6be6ff',
    ambientAlpha: 0.04,
  },
  truelab: {
    topColor: 'rgba(8, 24, 16, 0.20)',
    bottomColor: 'rgba(4, 14, 10, 0.24)',
    vignetteAlpha: 0.18,
    vignetteColor: '#04100a',
    ambientTint: '#78e08a',
    ambientAlpha: 0.04,
  },
  gaster_limbo: {
    topColor: 'rgba(12, 4, 20, 0.24)',
    bottomColor: 'rgba(6, 2, 12, 0.28)',
    vignetteAlpha: 0.22,
    vignetteColor: '#06020e',
    ambientTint: '#b46cff',
    ambientAlpha: 0.06,
  },
  judgement: {
    topColor: 'rgba(48, 34, 8, 0.10)',
    bottomColor: 'rgba(18, 12, 4, 0.16)',
    vignetteAlpha: 0.14,
    vignetteColor: '#181004',
    ambientTint: '#ffd966',
    ambientAlpha: 0.045,
  },
  surface: {
    topColor: 'rgba(68, 38, 18, 0.08)',
    bottomColor: 'rgba(32, 18, 12, 0.08)',
    vignetteAlpha: 0.06,
    vignetteColor: '#24120a',
    ambientTint: '#ffd278',
    ambientAlpha: 0.05,
  },
  new_home: {
    topColor: 'rgba(20, 20, 28, 0.14)',
    bottomColor: 'rgba(12, 12, 18, 0.16)',
    vignetteAlpha: 0.12,
    vignetteColor: '#0c0c14',
    ambientTint: '#e2e6f2',
    ambientAlpha: 0.025,
  },
};

export function getLightingMood(roomId: string, route: RouteKind): LightingMood {
  const r = (roomId || '').toLowerCase();
  let key = 'ruins';
  if (r.startsWith('gaster_')) key = 'gaster_limbo';
  else if (r.startsWith('true_lab_')) key = 'truelab';
  else if (r.includes('judgement') || r.includes('last_corridor')) key = 'judgement';
  else if (r.includes('surface') || r.includes('overlook')) key = 'surface';
  else if (r === 'vila_fds' || r.startsWith('vila_house_')) key = 'vila_fds';
  else if (r.startsWith('mylady_')) key = 'mylady_house';
  else if (r.startsWith('toriel_home') || r.includes('home_kitchen') || r.includes('home_living') || r.includes('home_hall')) key = 'home';
  else if (r.startsWith('snowdin_') || r.includes('grillby')) key = 'snowdin';
  else if (r.startsWith('waterfall_')) key = 'waterfall';
  else if (r.startsWith('hotland_') || r.startsWith('mtt_resort_')) key = 'hotland';
  else if (r.startsWith('core_')) key = 'core';
  else if (r.startsWith('new_home') || r.includes('throne') || r.includes('barrier')) key = 'new_home';

  const base = REGION_MOODS[key] ?? REGION_MOODS.ruins;
  if (route === 'genocide') {
    return {
      topColor: 'rgba(24, 4, 8, 0.16)',
      bottomColor: 'rgba(12, 2, 6, 0.22)',
      vignetteAlpha: Math.min(0.24, base.vignetteAlpha + 0.07),
      vignetteColor: '#160206',
      ambientTint: '#8a92a4',
      ambientAlpha: 0.05,
    };
  }
  return base;
}

/**
 * Draws a subtle atmospheric lighting wash + soft perimeter vignette.
 * Keeps center crystal clear so pixel sprites and UI stay razor sharp.
 */
export function drawLightingOverlay(
  ctx: CanvasRenderingContext2D,
  roomId: string,
  route: RouteKind,
  totalTime: number,
): void {
  const mood = getLightingMood(roomId, route);
  const breathe = roomId.startsWith('gaster_') ? 0.04 * Math.sin(totalTime * 2.1) : 0;

  ctx.save();
  // Subtle vertical light gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 240);
  grad.addColorStop(0, mood.topColor);
  grad.addColorStop(0.5, 'rgba(0,0,0,0)');
  grad.addColorStop(1, mood.bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 240);

  // Very gentle radial perimeter vignette
  const v = ctx.createRadialGradient(160, 120, 88, 160, 120, 200);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, mood.vignetteColor);
  ctx.globalAlpha = Math.max(0.04, Math.min(0.26, mood.vignetteAlpha + breathe));
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 320, 240);

  // Warm/cool ambient glaze
  ctx.globalAlpha = mood.ambientAlpha;
  ctx.fillStyle = mood.ambientTint;
  ctx.fillRect(0, 0, 320, 240);
  ctx.restore();
}

/**
 * Builds a poetic Undertale-style SAVE reflection toast matching region, route, and reset count.
 */
export function buildSaveReflection(
  roomId: string,
  route: RouteKind,
  resetCount: number,
  echoValue: number,
): SaveToast {
  if (route === 'genocide') {
    return {
      text: 'DETERMINAÇÃO',
      subtext: resetCount > 0 ? `Eco #${echoValue} — nada foi esquecido.` : 'O silêncio observa cada passo.',
      accent: '#ff4f5e',
      timer: 0,
      duration: 2.3,
    };
  }
  const r = (roomId || '').toLowerCase();
  let sub = 'Sua jornada foi preservada.';
  let accent = '#ffe46b';
  if (r.startsWith('vila_fds') || r.startsWith('vila_house_')) {
    sub = 'As luzes da Vila FDS aquecem sua determinação.';
    accent = '#8ef0a6';
  } else if (r.startsWith('snowdin_')) {
    sub = 'O frio não apaga suas pegadas.';
    accent = '#8ce0ff';
  } else if (r.startsWith('waterfall_')) {
    sub = 'O eco das águas guarda sua promessa.';
    accent = '#5ce6ff';
  } else if (r.startsWith('hotland_') || r.startsWith('core_')) {
    sub = 'A engrenagem pulsa no seu ritmo.';
    accent = '#ffa854';
  } else if (r.startsWith('true_lab_')) {
    sub = 'A verdade permanece inteira aqui.';
    accent = '#9cf5a4';
  } else if (r.startsWith('new_home') || r.includes('judgement')) {
    sub = 'Quase no fim do caminho.';
    accent = '#ffe69e';
  } else if (resetCount > 0) {
    sub = `Linha temporal ${resetCount + 1} — Eco ${echoValue}.`;
    accent = '#d8b4ff';
  }
  return {
    text: 'ARQUIVO SALVO',
    subtext: sub,
    accent,
    timer: 0,
    duration: 2.3,
  };
}

export function drawSaveToast(ctx: CanvasRenderingContext2D, state: EvoV70State): void {
  const s = state.saveToast;
  if (!s) return;
  const t = s.timer;
  const d = s.duration;
  let alpha = 1;
  if (t < 0.25) alpha = t / 0.25;
  else if (t > d - 0.45) alpha = Math.max(0, (d - t) / 0.45);
  if (alpha <= 0.02) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(10, 8, 18, 0.90)';
  ctx.fillRect(62, 188, 196, 30);
  ctx.strokeStyle = s.accent;
  ctx.lineWidth = 1;
  ctx.strokeRect(62.5, 188.5, 195, 29);
  ctx.textAlign = 'center';
  ctx.font = 'bold 8px monospace';
  ctx.fillStyle = s.accent;
  ctx.fillText(`★ ${s.text}`, 160, 200);
  ctx.font = '6px monospace';
  ctx.fillStyle = '#f2eef8';
  ctx.fillText(s.subtext.slice(0, 46), 160, 211);
  ctx.restore();
}

/**
 * Purely visual graze sparkle check for non-Blue-Genocide battles.
 * NEVER modifies hitboxes, damage, HP, TP, turns, or bullet physics.
 */
export function detectAndSpawnGraze(
  state: EvoV70State,
  enemyId: string,
  route: RouteKind,
  soulX: number,
  soulY: number,
  bullets: Array<{ x?: number; y?: number; w?: number; h?: number; radius?: number }>,
): boolean {
  // Strictly preserve Blue Genocide battle untouched!
  if (enemyId === 'blue_boss' && route === 'genocide') return false;
  if (state.grazeCooldown > 0 || !bullets || bullets.length === 0) return false;

  for (let i = 0; i < bullets.length; i += 1) {
    const b = bullets[i];
    if (typeof b.x !== 'number' || typeof b.y !== 'number') continue;
    const rad = typeof b.radius === 'number' ? b.radius : Math.max((b.w ?? 6) * 0.5, (b.h ?? 6) * 0.5);
    const dist = Math.hypot(soulX - b.x, soulY - b.y);
    // Near-miss halo band just outside the hurt hitbox
    if (dist > rad + 2 && dist < rad + 12) {
      state.grazeCooldown = 0.14;
      state.grazeCount += 1;
      for (let k = 0; k < 4; k += 1) {
        const ang = (Math.PI * 2 * k) / 4 + Math.random() * 0.8;
        state.grazeSparks.push({
          x: soulX + (b.x - soulX) * 0.45,
          y: soulY + (b.y - soulY) * 0.45,
          vx: Math.cos(ang) * (24 + Math.random() * 18),
          vy: Math.sin(ang) * (24 + Math.random() * 18),
          age: 0,
          maxAge: 0.24,
          color: k % 2 === 0 ? '#ffe875' : '#9eeeff',
        });
      }
      if (state.grazeSparks.length > 24) {
        state.grazeSparks.splice(0, state.grazeSparks.length - 24);
      }
      return true;
    }
  }
  return false;
}

export function drawGrazeSparks(ctx: CanvasRenderingContext2D, state: EvoV70State): void {
  if (state.grazeSparks.length === 0) return;
  ctx.save();
  for (const s of state.grazeSparks) {
    const k = Math.max(0, 1 - s.age / s.maxAge);
    ctx.globalAlpha = k * 0.9;
    ctx.fillStyle = s.color;
    const sz = k > 0.5 ? 2 : 1;
    ctx.fillRect(Math.round(s.x), Math.round(s.y), sz, sz);
  }
  ctx.restore();
}
