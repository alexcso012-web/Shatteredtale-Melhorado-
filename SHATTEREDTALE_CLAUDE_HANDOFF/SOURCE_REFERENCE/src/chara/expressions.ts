/**
 * Chara portrait animation helpers & subtle canvas overlay effects.
 * Never mutates global canvas state or interferes with other characters' sprites.
 */
import type { CharaDialogueLine, CharaFxKind, CharaMood } from './types';

export const CHARA_MOODS: readonly CharaMood[] = [
  'neutral',
  'amused',
  'cold',
  'annoyed',
  'curious',
  'surprised',
  'soft',
  'smug',
  'blush',
  'tired',
  'glitch',
  'silent',
] as const;

export function moodToPortrait(mood?: CharaMood): `chara_${CharaMood}` {
  return `chara_${mood && CHARA_MOODS.includes(mood) ? mood : 'neutral'}`;
}

export function moodToDefaultFx(mood?: CharaMood): CharaFxKind {
  switch (mood) {
    case 'amused':
    case 'smug':
      return 'sparkle';
    case 'glitch':
      return 'glitch';
    case 'silent':
      return 'silent_dot';
    case 'soft':
    case 'blush':
      return 'heart_tiny';
    case 'annoyed':
      return 'irritated';
    default:
      return 'fade';
  }
}

export function drawCharaDialogueOverlay(
  ctx: CanvasRenderingContext2D,
  line: CharaDialogueLine | null | undefined,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  totalTime: number,
  speaking: boolean,
): void {
  if (!line || line.speaker !== 'Chara') return;
  const mood = ((line.portrait || 'chara_neutral').split('_')[1] || 'neutral') as CharaMood;
  ctx.save();

  // Subtle top accent shimmer line inside the dialogue box tailored to Chara's mood
  const lineColor =
    mood === 'cold' || mood === 'glitch'
      ? 'rgba(230, 52, 86, 0.55)'
      : mood === 'soft' || mood === 'blush'
        ? 'rgba(148, 224, 152, 0.45)'
        : mood === 'smug' || mood === 'surprised'
          ? 'rgba(255, 224, 102, 0.45)'
          : 'rgba(110, 194, 122, 0.35)';
  ctx.fillStyle = lineColor;
  ctx.fillRect(boxX + 4, boxY + 3, boxW - 8, 1);

  // Subtle breathing/speaking indicator dot next to portrait corner
  if (speaking && mood !== 'silent') {
    const pulse = 0.55 + Math.sin(totalTime * 14) * 0.35;
    ctx.fillStyle =
      mood === 'cold' || mood === 'glitch'
        ? `rgba(255, 68, 96, ${pulse})`
        : `rgba(142, 232, 148, ${pulse})`;
    ctx.fillRect(boxX + 46, boxY + 14, 2, 2);
  }

  // Tiny contextual glyph in upper-right corner of the dialogue box
  const gx = boxX + boxW - 14;
  const gy = boxY + 9;
  if (mood === 'silent') {
    const dotStep = Math.floor(totalTime * 2) % 4;
    ctx.fillStyle = 'rgba(195, 210, 195, 0.65)';
    for (let i = 0; i < Math.min(3, dotStep + 1); i++) {
      ctx.fillRect(gx - 6 + i * 4, gy + 2, 2, 2);
    }
  } else if (mood === 'glitch' && Math.sin(totalTime * 21) > 0.35) {
    ctx.fillStyle = 'rgba(255, 48, 92, 0.45)';
    ctx.fillRect(boxX + 3, boxY + Math.floor((Math.sin(totalTime * 37) * 0.5 + 0.5) * (boxH - 6)), boxW - 6, 1);
  } else if (mood === 'smug' || mood === 'amused') {
    if (Math.sin(totalTime * 5.2) > 0.2) {
      ctx.fillStyle = 'rgba(255, 236, 128, 0.72)';
      ctx.fillRect(gx, gy - 1, 1, 5);
      ctx.fillRect(gx - 2, gy + 1, 5, 1);
    }
  } else if (mood === 'soft') {
    const floatY = Math.round(Math.sin(totalTime * 3.5));
    ctx.fillStyle = 'rgba(242, 140, 166, 0.65)';
    ctx.fillRect(gx - 1, gy + floatY, 1, 1);
    ctx.fillRect(gx + 1, gy + floatY, 1, 1);
    ctx.fillRect(gx - 2, gy + 1 + floatY, 5, 1);
    ctx.fillRect(gx - 1, gy + 2 + floatY, 3, 1);
    ctx.fillRect(gx, gy + 3 + floatY, 1, 1);
  }

  ctx.restore();
}

export function drawCharaEndFx(
  ctx: CanvasRenderingContext2D,
  playerX: number,
  playerY: number,
  fx: CharaFxKind,
  timer: number,
  duration: number,
): void {
  if (fx === 'none' || timer <= 0 || duration <= 0) return;
  const p = 1 - Math.max(0, Math.min(1, timer / duration));
  const alpha = Math.max(0, 1 - p);
  const cx = Math.round(playerX + 8);
  const cy = Math.round(playerY - 4 - p * 10);

  ctx.save();
  ctx.globalAlpha = alpha;

  if (fx === 'sparkle') {
    ctx.fillStyle = '#ffe875';
    const spread = Math.round(3 + p * 6);
    ctx.fillRect(cx - spread, cy, 2, 2);
    ctx.fillRect(cx + spread, cy - 2, 2, 2);
    ctx.fillRect(cx, cy - spread, 1, 3);
    ctx.fillRect(cx - 1, cy - spread + 1, 3, 1);
  } else if (fx === 'silent_dot') {
    ctx.fillStyle = '#d4e6d6';
    ctx.fillRect(cx - 4, cy + 4, 2, 2);
    ctx.fillRect(cx, cy + 4, 2, 2);
    ctx.fillRect(cx + 4, cy + 4, 2, 2);
  } else if (fx === 'heart_tiny') {
    ctx.fillStyle = '#f28ca6';
    ctx.fillRect(cx - 2, cy, 2, 1);
    ctx.fillRect(cx + 1, cy, 2, 1);
    ctx.fillRect(cx - 2, cy + 1, 5, 1);
    ctx.fillRect(cx - 1, cy + 2, 3, 1);
    ctx.fillRect(cx, cy + 3, 1, 1);
  } else if (fx === 'glitch') {
    ctx.fillStyle = '#ff3366';
    ctx.fillRect(cx - 7 + Math.round(p * 4), cy, 6, 1);
    ctx.fillStyle = '#4be8ff';
    ctx.fillRect(cx + 1 - Math.round(p * 4), cy + 3, 6, 1);
  } else if (fx === 'irritated') {
    ctx.fillStyle = '#ff7259';
    ctx.fillRect(cx + 5, cy, 1, 4);
    ctx.fillRect(cx + 5, cy + 5, 1, 1);
  } else {
    // fade — delicate floating leaf/ghost mote
    ctx.fillStyle = '#8ee094';
    ctx.fillRect(cx - 2, cy, 2, 2);
    ctx.fillRect(cx + 3, cy + 2, 1, 1);
  }

  ctx.restore();
}
