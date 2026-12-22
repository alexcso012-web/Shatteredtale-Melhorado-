/**
 * Refined interactive objects, props, furniture, and secondary overworld NPCs
 * for Shatteredtale V4.2 (`Q`). Covers the most iconic props & NPCs with crisp
 * outlines, shadows, lighting, and animation while gracefully falling back to
 * V4.2 (now without the generic plastic bevel!) for minor remaining props.
 */
import { CHAR, OUTLINE } from './palette';
import {
  Ctx,
  drawSparkle,
  ellipsePx,
  outlinedEllipse,
  outlineRect,
  px,
  rect,
  shadow,
  softHalo,
} from './pixel';

export interface GameObj {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sprite: string;
  solid?: boolean;
}

export function drawObject(ctx: Ctx, obj: GameObj, t: number): boolean {
  const { x, y, w, h, sprite } = obj;
  const rx = Math.round(x);
  const ry = Math.round(y);

  switch (sprite) {
    case 'save_star': {
      // Iconic glowing golden SAVE point with rotating crisp pulse
      const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
      softHalo(ctx, rx + 8, ry + 8, 13 + pulse * 3, `rgba(255, 232, 102, ${0.32 + pulse * 0.22})`);
      shadow(ctx, rx + 8, ry + 14, 5, 1.5, 0.28);
      const col = pulse > 0.45 ? '#ffffff' : '#ffe44d';
      const rim = '#ffbe26';
      rect(ctx, rx + 6, ry + 1, 4, 14, OUTLINE.dark);
      rect(ctx, rx + 1, ry + 6, 14, 4, OUTLINE.dark);
      rect(ctx, rx + 7, ry + 2, 2, 12, rim);
      rect(ctx, rx + 2, ry + 7, 12, 2, rim);
      rect(ctx, rx + 5, ry + 5, 6, 6, col);
      rect(ctx, rx + 4, ry + 7, 8, 2, col);
      rect(ctx, rx + 7, ry + 4, 2, 8, col);
      return true;
    }

    case 'sign': {
      shadow(ctx, rx + 8, ry + 15, 6, 2, 0.34);
      outlineRect(ctx, rx + 6, ry + 9, 4, 7, '#633e26', OUTLINE.dark);
      outlineRect(ctx, rx + 2, ry + 2, 12, 9, '#91603b', OUTLINE.dark);
      rect(ctx, rx + 3, ry + 3, 10, 2, '#b88358');
      rect(ctx, rx + 4, ry + 6, 8, 1, '#472a18');
      rect(ctx, rx + 4, ry + 8, 6, 1, '#472a18');
      return true;
    }

    case 'pillar': {
      shadow(ctx, rx + w / 2, ry + h, w / 2, 3, 0.36);
      outlineRect(ctx, rx + 2, ry, w - 4, h, '#603578', OUTLINE.dark);
      rect(ctx, rx + 4, ry + 2, 3, h - 4, '#8b57a8');
      rect(ctx, rx + w - 6, ry + 2, 3, h - 4, '#412054');
      outlineRect(ctx, rx, ry, w, 4, '#8d5ea8', OUTLINE.dark);
      outlineRect(ctx, rx, ry + h - 4, w, 4, '#4f2b66', OUTLINE.dark);
      return true;
    }

    case 'fireplace': {
      shadow(ctx, rx + w / 2, ry + h, w / 2, 3, 0.36);
      outlineRect(ctx, rx, ry, w, h, '#6e4738', OUTLINE.dark);
      rect(ctx, rx + 2, ry + 2, w - 4, 3, '#966552');
      outlineRect(ctx, rx + 6, ry + 8, w - 12, h - 9, '#1a0c12', OUTLINE.dark);
      // Warm animated hearth fire!
      const f = Math.round(Math.sin(t * 9) * 1.5);
      softHalo(ctx, rx + w / 2, ry + h - 4, 18, 'rgba(255, 160, 50, 0.32)');
      ellipsePx(ctx, rx + w / 2, ry + h - 6, 6, 5 + f * 0.4, '#ff6a1a');
      ellipsePx(ctx, rx + w / 2, ry + h - 5, 4, 3.5, '#ffbb33');
      px(ctx, rx + w / 2, ry + h - 5, '#fff4a6');
      return true;
    }

    case 'holiday_tree': {
      shadow(ctx, rx + 12, ry + 26, 12, 3.5, 0.4);
      outlineRect(ctx, rx + 9, ry + 20, 6, 7, '#593625', OUTLINE.dark);
      outlineRect(ctx, rx + 2, ry + 14, 20, 8, '#164538', OUTLINE.dark);
      outlineRect(ctx, rx + 4, ry + 8, 16, 8, '#1f5c49', OUTLINE.dark);
      outlineRect(ctx, rx + 7, ry + 2, 10, 7, '#2a785d', OUTLINE.dark);
      // Twinkling ornaments!
      const colors = ['#ff4257', '#ffe44d', '#54d4ff', '#ff80d5'];
      const pts = [[6, 17], [16, 16], [11, 11], [15, 12], [8, 6]];
      pts.forEach(([ox, oy], i) => {
        const bright = Math.sin(t * 4 + i * 1.7) > 0;
        px(ctx, rx + ox, ry + oy, bright ? '#ffffff' : colors[i % colors.length]);
      });
      drawSparkle(ctx, rx + 12, ry + 1, '#ffe44d', 1);
      return true;
    }

    case 'snowman': {
      shadow(ctx, rx + 8, ry + 16, 6, 2, 0.34);
      outlinedEllipse(ctx, rx + 8, ry + 12, 6, 4.5, '#f0f5ff', OUTLINE.dark);
      outlinedEllipse(ctx, rx + 8, ry + 6, 4.5, 4, '#ffffff', OUTLINE.dark);
      rect(ctx, rx + 5, ry + 9, 6, 2, '#d9383a');
      px(ctx, rx + 6, ry + 5, OUTLINE.dark);
      px(ctx, rx + 10, ry + 5, OUTLINE.dark);
      px(ctx, rx + 8, ry + 6, '#ff8e2b');
      return true;
    }

    case 'echo_flower': {
      // Iconic glowing cyan Waterfall Echo Flower!
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.5 + rx * 0.2);
      softHalo(ctx, rx + 8, ry + 8, 11 + pulse * 3, `rgba(78, 242, 210, ${0.28 + pulse * 0.18})`);
      rect(ctx, rx + 7, ry + 9, 2, 7, '#1b635a');
      outlinedEllipse(ctx, rx + 8, ry + 6, 5, 4.5, '#3cd4f2', OUTLINE.dark);
      ellipsePx(ctx, rx + 8, ry + 6, 3, 2.5, pulse > 0.5 ? '#c4ffff' : '#7ef7ff');
      return true;
    }

    case 'glowing_mushroom': {
      const pulse = 0.5 + 0.5 * Math.sin(t * 3 + ry * 0.15);
      softHalo(ctx, rx + 8, ry + 8, 12, `rgba(110, 255, 220, ${0.22 + pulse * 0.2})`);
      outlineRect(ctx, rx + 6, ry + 9, 4, 6, '#c8f0e8', OUTLINE.dark);
      outlinedEllipse(ctx, rx + 8, ry + 6, 6.5, 4, '#36bfa0', OUTLINE.dark);
      px(ctx, rx + 5, ry + 5, '#b8fff0');
      px(ctx, rx + 10, ry + 4, '#b8fff0');
      return true;
    }

    case 'crystal_pillar': {
      const pulse = Math.sin(t * 2.5 + rx * 0.1) > 0;
      softHalo(ctx, rx + w / 2, ry + h / 2, 14, 'rgba(78, 242, 210, 0.22)');
      outlineRect(ctx, rx + 2, ry + 2, w - 4, h - 2, '#2bc2b8', OUTLINE.dark);
      rect(ctx, rx + 4, ry + 4, 3, h - 6, pulse ? '#c9fff5' : '#80f5e6');
      return true;
    }

    case 'lantern_post': {
      shadow(ctx, rx + 8, ry + 22, 5, 2, 0.34);
      outlineRect(ctx, rx + 6, ry + 6, 4, 16, '#2e3142', OUTLINE.dark);
      outlineRect(ctx, rx + 3, ry + 1, 10, 7, '#ffcf5c', OUTLINE.dark);
      softHalo(ctx, rx + 8, ry + 4, 18, 'rgba(255, 210, 110, 0.3)');
      rect(ctx, rx + 5, ry + 3, 6, 3, '#fff6c9');
      return true;
    }

    case 'gaster_door': {
      // Iconic stark mysterious gray door!
      outlineRect(ctx, rx, ry, w, h, '#9a9ea8', '#09070d');
      outlineRect(ctx, rx + 3, ry + 3, w - 6, h - 4, '#24252e', '#09070d');
      px(ctx, rx + w - 6, ry + h / 2, '#d8dce8');
      if (Math.sin(t * 4) > 0.7) {
        softHalo(ctx, rx + w / 2, ry + h / 2, 16, 'rgba(190, 120, 255, 0.18)');
      }
      return true;
    }

    case 'gaster_npc': {
      const float = Math.round(Math.sin(t * 2.2) * 1.2);
      shadow(ctx, rx + 8, ry + 20, 6, 2, 0.34);
      outlinedEllipse(ctx, rx + 8, ry + 13 + float, 6, 8, '#0c0912', '#352f45');
      outlinedEllipse(ctx, rx + 8, ry + 5 + float, 4.5, 5, '#eef0f5', '#0c0912');
      px(ctx, rx + 6, ry + 4 + float, '#0a070d');
      px(ctx, rx + 10, ry + 4 + float, '#0a070d');
      return true;
    }

    case 'grillby_npc': {
      shadow(ctx, rx + 8, ry + 18, 6, 2, 0.36);
      outlineRect(ctx, rx + 4, ry + 8, 8, 10, '#2a2230', OUTLINE.dark);
      rect(ctx, rx + 7, ry + 9, 2, 6, '#f2eee6');
      const fl = Math.round(Math.sin(t * 9));
      softHalo(ctx, rx + 8, ry + 4, 12, 'rgba(255, 160, 45, 0.28)');
      outlinedEllipse(ctx, rx + 8, ry + 4, 4.5, 4.5, '#ff771c', OUTLINE.dark);
      ellipsePx(ctx, rx + 8, ry + 1 + fl, 2.5, 2.5, '#ffe14d');
      rect(ctx, rx + 5, ry + 3, 2, 2, '#fff5d4');
      rect(ctx, rx + 9, ry + 3, 2, 2, '#fff5d4');
      return true;
    }

    case 'mylady_npc': {
      const bob = Math.round(Math.sin(t * 2.5) * 0.6);
      shadow(ctx, rx + 8, ry + 18, 6, 2, 0.34);
      // Halo!
      outlinedEllipse(ctx, rx + 8, ry - 2 + bob, 4.5, 1.5, '#ffe875', '#b88414');
      outlineRect(ctx, rx + 4, ry + 8 + bob, 8, 10, CHAR.mylady.dress, OUTLINE.dark);
      rect(ctx, rx + 7, ry + 9 + bob, 2, 7, '#f5d2e4');
      outlinedEllipse(ctx, rx + 8, ry + 4 + bob, 4.5, 4.2, CHAR.mylady.skin, OUTLINE.dark);
      rect(ctx, rx + 4, ry + bob, 8, 3, CHAR.mylady.hair);
      px(ctx, rx + 6, ry + 4 + bob, OUTLINE.dark);
      px(ctx, rx + 10, ry + 4 + bob, OUTLINE.dark);
      return true;
    }

    case 'muffet_npc': {
      const bob = Math.round(Math.sin(t * 2.8) * 0.6);
      shadow(ctx, rx + 8, ry + 19, 6, 2, 0.35);
      outlineRect(ctx, rx + 4, ry + 8 + bob, 8, 10, '#8f1f58', OUTLINE.dark);
      outlinedEllipse(ctx, rx + 8, ry + 4 + bob, 4.5, 4, '#c59de8', OUTLINE.dark);
      rect(ctx, rx + 3, ry + 1 + bob, 3, 3, '#241436');
      rect(ctx, rx + 10, ry + 1 + bob, 3, 3, '#241436');
      px(ctx, rx + 6, ry + 4 + bob, OUTLINE.dark);
      px(ctx, rx + 8, ry + 3 + bob, OUTLINE.dark);
      px(ctx, rx + 10, ry + 4 + bob, OUTLINE.dark);
      return true;
    }

    case 'temmie_npc':
    case 'temmie_shop':
    case 'temmie_artist':
    case 'temmie_chef':
    case 'temmie_sleepy':
    case 'temmie_rival': {
      const bounce = Math.sin(t * 6 + rx) > 0.4 ? -1 : 0;
      shadow(ctx, rx + 8, ry + 16, 5.5, 2, 0.32);
      outlineRect(ctx, rx + 4, ry + 8 + bounce, 8, 7, '#4d7ad6', OUTLINE.dark);
      rect(ctx, rx + 5, ry + 11 + bounce, 6, 1, '#f0d846');
      outlinedEllipse(ctx, rx + 8, ry + 4 + bounce, 5, 4, '#f7f8fc', OUTLINE.dark);
      rect(ctx, rx + 4, ry - 1 + bounce, 2, 3, '#f7f8fc');
      rect(ctx, rx + 10, ry - 1 + bounce, 2, 3, '#f7f8fc');
      px(ctx, rx + 6, ry + 4 + bounce, OUTLINE.dark);
      px(ctx, rx + 10, ry + 4 + bounce, OUTLINE.dark);
      return true;
    }

    case 'barrier_portal': {
      const pulse = Math.sin(t * 4.5);
      softHalo(ctx, rx + w / 2, ry + h / 2, Math.max(w, h) * 0.9, 'rgba(255, 255, 255, 0.32)');
      outlineRect(ctx, rx, ry, w, h, pulse > 0 ? '#eef5ff' : '#c9d9f5', '#2a3347');
      rect(ctx, rx + 2, ry + 2, w - 4, h - 4, '#ffffff');
      return true;
    }

    case 'soul_capsule': {
      const hues = ['#59d8ff', '#ff9632', '#4470ff', '#a855ff', '#44e064', '#ffe44d'];
      const col = hues[Math.abs(Math.floor(rx / 18)) % hues.length];
      softHalo(ctx, rx + w / 2, ry + h / 2, 11, col + '55');
      outlineRect(ctx, rx + 2, ry + 1, w - 4, h - 2, '#1f2636', OUTLINE.dark);
      rect(ctx, rx + 4, ry + 3, w - 8, h - 6, '#35435e');
      drawSparkle(ctx, rx + w / 2, ry + h / 2 + Math.round(Math.sin(t * 4) * 1), col, 1);
      return true;
    }

    case 'throne': {
      shadow(ctx, rx + w / 2, ry + h, w / 2, 4, 0.42);
      outlineRect(ctx, rx, ry, w, h, '#e8bc48', OUTLINE.dark);
      rect(ctx, rx + 2, ry + 2, w - 4, h - 4, '#b8851d');
      outlineRect(ctx, rx + 4, ry + 6, w - 8, h - 10, '#87223e', OUTLINE.dark);
      rect(ctx, rx + 6, ry + 8, w - 12, 3, '#b83254');
      return true;
    }

    case 'dead_tree': {
      shadow(ctx, rx + w / 2, ry + h - 1, w / 2, 3.5, 0.36);
      outlineRect(ctx, rx + w / 2 - 4, ry + 10, 8, h - 10, '#3e292b', OUTLINE.dark);
      rect(ctx, rx + w / 2 - 2, ry + 12, 2, h - 14, '#5e4042');
      // Gnarled Ruins branches
      rect(ctx, rx + 4, ry + 6, w - 8, 5, '#3e292b');
      rect(ctx, rx + 2, ry + 3, 6, 4, '#3e292b');
      rect(ctx, rx + w - 8, ry + 2, 6, 5, '#3e292b');
      return true;
    }

    default:
      return false;
  }
}
