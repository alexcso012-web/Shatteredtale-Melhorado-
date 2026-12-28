/**
 * Refined procedural 16x16 pixel-art tile renderer for Shatteredtale V4.2.
 * Round 2 Polish:
 * - Seamless golden flower beds (zero square lawn borders per tile!)
 * - Softened painterly Ruins stone mortar (no heavy dark grid lines!)
 * - Jagged branching violet fracture rifts with crisp white core
 * - Architectural Ruins doorway archway framing & wall drop-shadows
 */
import { BIOME } from './palette';
import {
  Ctx,
  ditherRect,
  drawSparkle,
  linePx,
  px,
  rect,
  softEllipse,
  softHalo,
  tileHash,
} from './pixel';

export const TOTAL_TILE_IDS = 63;

export function drawTile(
  ctx: Ctx,
  id: number,
  tx: number,
  ty: number,
  t: number,
): boolean {
  const x = tx * 16;
  const y = ty * 16;
  const alt = (tx + ty) % 2 === 0;
  const h1 = tileHash(tx, ty, 1);
  const h2 = tileHash(tx, ty, 2);
  const h3 = tileHash(tx, ty, 3);

  switch (id) {
    // --- RUINS ---
    case 0: {
      // Softened, painterly Ruins stone flagstones (subtle mortar, organic cracks & pebbles)
      const base = h3 > 0.68 ? '#311c40' : h3 < 0.25 ? '#2c193a' : alt ? '#2e1a3d' : '#301b3f';
      rect(ctx, x, y, 16, 16, base);
      // Soft low-contrast mortar so floor reads as unified stone room
      rect(ctx, x, y + 15, 16, 1, 'rgba(18, 8, 28, 0.34)');
      rect(ctx, x + 15, y, 1, 16, 'rgba(18, 8, 28, 0.26)');
      if (h1 > 0.78) {
        px(ctx, x + 3, y + 4, '#21112e');
        rect(ctx, x + 4, y + 5, 3, 1, '#21112e');
        px(ctx, x + 7, y + 6, '#21112e');
        px(ctx, x + 4, y + 4, 'rgba(195, 145, 235, 0.14)');
      } else if (h1 < 0.18) {
        rect(ctx, x + 9, y + 9, 2, 1, 'rgba(190, 140, 230, 0.16)');
        px(ctx, x + 11, y + 10, 'rgba(190, 140, 230, 0.12)');
      }
      if (h2 > 0.9) {
        // Rare stray fallen autumn leaf pixel accent
        px(ctx, x + 6, y + 11, BIOME.ruins.leafGold);
        px(ctx, x + 7, y + 11, BIOME.ruins.leafRed);
      }
      return true;
    }
    case 1: {
      // Rich Ruins masonry wall (staggered plum bricks, cap bevel, creeping moss)
      rect(ctx, x, y, 16, 16, BIOME.ruins.wallMid);
      rect(ctx, x, y, 16, 2, BIOME.ruins.wallCap);
      rect(ctx, x, y + 2, 16, 2, BIOME.ruins.wallTop);
      rect(ctx, x, y + 13, 16, 3, BIOME.ruins.wallDark);
      rect(ctx, x, y + 7, 16, 1, '#2e153e');
      rect(ctx, x, y + 12, 16, 1, '#240f33');
      const off = (tx % 2) * 3;
      rect(ctx, x + 6 + off % 4, y + 4, 1, 3, '#2e153e');
      rect(ctx, x + 2 + off, y + 8, 1, 4, '#2e153e');
      rect(ctx, x + 10 + (off % 3), y + 8, 1, 4, '#2e153e');
      rect(ctx, x + 1, y + 4, 5, 1, BIOME.ruins.wallBrick);
      rect(ctx, x + 9, y + 4, 6, 1, BIOME.ruins.wallBrick);
      rect(ctx, x + 4, y + 8, 6, 1, BIOME.ruins.wallBrick);
      if (h2 > 0.72) {
        rect(ctx, x + 2, y + 12, 4, 2, BIOME.ruins.moss);
        px(ctx, x + 3, y + 12, BIOME.ruins.mossLight);
        px(ctx, x + 5, y + 13, '#244a30');
      }
      return true;
    }
    case 2: {
      // Lush seamless autumn red & gold leaf carpet
      rect(ctx, x, y, 16, 16, '#2e1a3d');
      const sway = Math.sin(t * 2 + tx) > 0.65 ? 1 : 0;
      rect(ctx, x, y + 2, 7, 5, BIOME.ruins.leafRed);
      rect(ctx, x + 1, y + 2, 4, 2, BIOME.ruins.leafRedHi);
      rect(ctx, x + 7, y + 5, 9, 6, BIOME.ruins.leafGold);
      rect(ctx, x + 8, y + 6, 5, 2, BIOME.ruins.leafGoldHi);
      rect(ctx, x + 2 + sway, y + 10, 6, 5, BIOME.ruins.leafRed);
      rect(ctx, x + 9, y, 6, 4, BIOME.ruins.leafGold);
      px(ctx, x + 11, y + 1, BIOME.ruins.leafGoldHi);
      px(ctx, x + 4, y + 12, '#691b28');
      px(ctx, x + 12, y + 9, '#a36818');
      return true;
    }
    case 3: {
      // SEAMLESS golden flower bed (continuous lush grass + varied blossoms, no tile borders!)
      rect(ctx, x, y, 16, 16, '#254528');
      // Organic grass tufts bleeding across tile boundaries
      if (h1 > 0.35) rect(ctx, x + 1, y + 3, 5, 4, '#2d5430');
      if (h2 > 0.35) rect(ctx, x + 9, y + 10, 6, 4, '#2d5430');
      rect(ctx, x + Math.round(h1 * 10), y + 8, 3, 2, '#1e3820');
      const sw = Math.sin(t * 2.1 + tx * 0.9 + ty * 0.7) > 0.25 ? 1 : 0;
      const drawBloom = (bx: number, by: number, large: boolean) => {
        px(ctx, bx, by + 2, BIOME.ruins.stemDark);
        if (large) {
          rect(ctx, bx - 1, by - 1, 3, 3, BIOME.ruins.goldFlower);
          px(ctx, bx, by - 2, BIOME.ruins.goldFlowerHi);
          px(ctx, bx - 2, by, BIOME.ruins.goldFlower);
          px(ctx, bx + 2, by, BIOME.ruins.goldFlower);
          px(ctx, bx, by + 1, BIOME.ruins.goldFlowerShade);
          px(ctx, bx, by, '#fffad4');
        } else {
          px(ctx, bx - 1, by, BIOME.ruins.goldFlower);
          px(ctx, bx + 1, by, BIOME.ruins.goldFlower);
          px(ctx, bx, by - 1, BIOME.ruins.goldFlowerHi);
          px(ctx, bx, by + 1, BIOME.ruins.goldFlowerShade);
          px(ctx, bx, by, '#fff8c9');
        }
      };
      drawBloom(x + 3 + Math.round(h1 * 3) + sw, y + 3 + Math.round(h2 * 2), h3 > 0.45);
      drawBloom(x + 11 + Math.round(h3 * 2), y + 5 + Math.round(h1 * 2), h1 < 0.45);
      drawBloom(x + 5 + Math.round(h2 * 2), y + 12, h2 > 0.5);
      if (h3 > 0.35) drawBloom(x + 12 - sw, y + 12, false);
      return true;
    }
    case 4: {
      rect(ctx, x, y, 16, 16, '#07050a');
      return true;
    }
    case 5: {
      rect(ctx, x, y, 16, 16, '#161b3a');
      const sh = Math.floor((t * 2.2 + tx + ty * 0.4) % 4);
      rect(ctx, x + 2 + sh * 2, y + 4, 5, 1, '#4c67b8');
      rect(ctx, x + 7 - sh, y + 10, 5, 1, '#394f94');
      px(ctx, x + ((sh * 3 + 5) % 13), y + 7, '#7da1ff');
      return true;
    }
    case 6: {
      rect(ctx, x, y, 16, 16, '#2f1b3e');
      rect(ctx, x + 2, y + 4, 4, 3, '#6d6578');
      px(ctx, x + 3, y + 4, '#9e96ad');
      rect(ctx, x + 10, y + 10, 4, 3, '#6d6578');
      px(ctx, x + 11, y + 10, '#9e96ad');
      return true;
    }
    case 7: {
      rect(ctx, x, y, 16, 16, '#2f1b3e');
      for (const [ox, oy] of [[2, 3], [10, 3], [2, 10], [10, 10]]) {
        rect(ctx, x + ox, y + oy, 4, 3, '#140a1a');
        px(ctx, x + ox + 1, y + oy + 1, '#382247');
      }
      return true;
    }
    // --- HOME ---
    case 8: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.home.floorA : BIOME.home.floorB);
      rect(ctx, x, y + 7, 16, 1, BIOME.home.floorLine);
      rect(ctx, x, y + 15, 16, 1, BIOME.home.floorLine);
      rect(ctx, x + (alt ? 6 : 11), y, 1, 7, BIOME.home.floorLine);
      rect(ctx, x + (alt ? 12 : 4), y + 8, 1, 7, BIOME.home.floorLine);
      rect(ctx, x + 1, y + 1, 10, 1, 'rgba(255, 225, 185, 0.14)');
      return true;
    }
    case 9: {
      rect(ctx, x, y, 16, 16, BIOME.home.wall);
      rect(ctx, x, y, 16, 3, BIOME.home.wallTrim);
      rect(ctx, x, y + 3, 16, 1, BIOME.home.wallHi);
      rect(ctx, x, y + 12, 16, 4, BIOME.home.wallDark);
      rect(ctx, x + 3, y + 4, 1, 8, 'rgba(0,0,0,0.08)');
      rect(ctx, x + 11, y + 4, 1, 8, 'rgba(0,0,0,0.08)');
      return true;
    }
    case 10: {
      rect(ctx, x, y, 16, 16, BIOME.home.carpet);
      rect(ctx, x, y, 16, 2, BIOME.home.carpetMid);
      rect(ctx, x, y + 14, 16, 2, BIOME.home.carpetMid);
      rect(ctx, x + 1, y + 2, 14, 1, BIOME.home.carpetGold);
      rect(ctx, x + 1, y + 13, 14, 1, BIOME.home.carpetGold);
      if (alt) px(ctx, x + 7, y + 7, 'rgba(255, 220, 130, 0.25)');
      return true;
    }
    case 11: {
      // Seamless glowing dimensional fracture rift (jagged lightning vein + dark tear)
      rect(ctx, x, y, 16, 16, '#2e1a3d');
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.5 + tx * 0.7);
      softHalo(ctx, x + 8, y + 8, 12, `rgba(175, 82, 255, ${0.24 + pulse * 0.16})`);
      // Dark fissure backing spanning across tile edges cleanly
      linePx(ctx, x, y + 3, x + 6, y + 8, '#0c0514', 4);
      linePx(ctx, x + 6, y + 8, x + 12, y + 6, '#0c0514', 4);
      linePx(ctx, x + 12, y + 6, x + 15, y + 13, '#0c0514', 3);
      // Glowing violet energy core
      linePx(ctx, x, y + 3, x + 6, y + 8, BIOME.fracture.glow, 2);
      linePx(ctx, x + 6, y + 8, x + 12, y + 6, pulse > 0.45 ? BIOME.fracture.bright : BIOME.fracture.glow, 2);
      linePx(ctx, x + 12, y + 6, x + 15, y + 13, BIOME.fracture.glow, 1);
      // Branching micro-crack
      linePx(ctx, x + 6, y + 8, x + 3, y + 14, '#7d34bf', 1);
      px(ctx, x + 7, y + 8, '#ffffff');
      if (pulse > 0.65) px(ctx, x + 11, y + 6, '#ffffff');
      return true;
    }
    case 12: {
      rect(ctx, x, y, 16, 16, '#21112b');
      rect(ctx, x + 2, y + 2, 12, 12, '#311a42');
      rect(ctx, x + 7, y + 4, 2, 8, '#5f3d7a');
      rect(ctx, x + 4, y + 7, 8, 2, '#5f3d7a');
      return true;
    }
    // --- SNOWDIN ---
    case 13: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.snowdin.snowA : BIOME.snowdin.snowB);
      if (h1 > 0.65) {
        rect(ctx, x + 2, y + 6, 5, 2, BIOME.snowdin.snowShade);
        px(ctx, x + 3, y + 5, '#ffffff');
      }
      if (h2 > 0.85) {
        px(ctx, x + 11, y + 11, '#ffffff');
        px(ctx, x + 12, y + 10, '#dcecff');
      }
      return true;
    }
    case 14: {
      rect(ctx, x, y, 16, 16, BIOME.snowdin.snowTrail);
      ditherRect(ctx, x, y, 16, 16, BIOME.snowdin.snowShade, 2, alt ? 0 : 1);
      rect(ctx, x, y, 16, 1, BIOME.snowdin.snowDeep);
      if (h1 > 0.5) {
        rect(ctx, x + 3, y + 5, 4, 2, '#9ab2d9');
        rect(ctx, x + 9, y + 10, 4, 2, '#9ab2d9');
      }
      return true;
    }
    case 15: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.snowdin.iceLight : BIOME.snowdin.iceMid);
      rect(ctx, x + 1, y + 2, 7, 2, BIOME.snowdin.iceHi);
      rect(ctx, x + 3, y + 4, 4, 1, '#ffffff');
      rect(ctx, x + 8, y + 10, 6, 2, BIOME.snowdin.iceDark);
      return true;
    }
    case 16: {
      rect(ctx, x, y, 16, 16, '#0f2224');
      rect(ctx, x + 6, y + 13, 4, 3, '#472a1c');
      rect(ctx, x + 1, y + 8, 14, 5, BIOME.snowdin.pineDark);
      rect(ctx, x + 1, y + 8, 14, 2, BIOME.snowdin.pineSnow);
      rect(ctx, x + 3, y + 4, 10, 5, BIOME.snowdin.pineMid);
      rect(ctx, x + 3, y + 4, 10, 2, BIOME.snowdin.pineSnow);
      rect(ctx, x + 5, y + 1, 6, 4, BIOME.snowdin.pineLight);
      rect(ctx, x + 6, y + 1, 4, 1, '#ffffff');
      return true;
    }
    case 17: {
      rect(ctx, x, y, 16, 16, BIOME.snowdin.riverDeep);
      const s = Math.floor((t * 2.2 + tx) % 4);
      rect(ctx, x + 2 + s * 2, y + 3, 6, 1, BIOME.snowdin.riverIce);
      rect(ctx, x + 6 - s, y + 10, 6, 1, '#82b6f7');
      return true;
    }
    case 18: {
      rect(ctx, x, y, 16, 16, BIOME.snowdin.woodA);
      for (const py of [3, 8, 13]) {
        rect(ctx, x, y + py, 16, 1, BIOME.snowdin.woodDark);
        rect(ctx, x, y + py - 1, 16, 1, BIOME.snowdin.woodHi);
      }
      rect(ctx, x + 2, y + 1, 1, 1, BIOME.snowdin.woodDark);
      rect(ctx, x + 13, y + 10, 1, 1, BIOME.snowdin.woodDark);
      return true;
    }
    case 19: {
      rect(ctx, x, y, 16, 16, BIOME.snowdin.cabinWall);
      rect(ctx, x, y, 16, 4, BIOME.snowdin.snowA);
      rect(ctx, x, y + 4, 16, 1, BIOME.snowdin.snowShade);
      rect(ctx, x, y + 10, 16, 1, '#3d2217');
      rect(ctx, x, y + 15, 16, 1, '#2a160e');
      return true;
    }
    case 20: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.snowdin.tavernFloor : BIOME.snowdin.tavernFloorAlt);
      rect(ctx, x, y + 7, 16, 1, '#26140d');
      rect(ctx, x, y + 15, 16, 1, '#26140d');
      return true;
    }
    // --- WATERFALL ---
    case 21: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.waterfall.stoneA : BIOME.waterfall.stoneB);
      rect(ctx, x, y + 15, 16, 1, 'rgba(10, 16, 30, 0.45)');
      rect(ctx, x + 15, y, 1, 16, 'rgba(10, 16, 30, 0.35)');
      if (h1 > 0.72) rect(ctx, x + 3, y + 4, 4, 1, BIOME.waterfall.stoneHi);
      if (h2 > 0.88) px(ctx, x + 10, y + 10, BIOME.waterfall.crystalDark);
      return true;
    }
    case 22: {
      rect(ctx, x, y, 16, 16, BIOME.waterfall.wallDark);
      rect(ctx, x, y, 16, 3, BIOME.waterfall.wallCap);
      rect(ctx, x, y + 3, 16, 2, BIOME.waterfall.wallTop);
      rect(ctx, x + 1, y + 6, 6, 5, BIOME.waterfall.wallMid);
      rect(ctx, x + 8, y + 8, 7, 5, BIOME.waterfall.wallMid);
      if (h1 > 0.78) {
        px(ctx, x + 4, y + 8, BIOME.waterfall.crystal);
        px(ctx, x + 5, y + 8, BIOME.waterfall.crystalHi);
      }
      return true;
    }
    case 23: {
      rect(ctx, x, y, 16, 16, BIOME.waterfall.waterDark);
      const s = Math.floor((t * 2.8 + tx + ty * 0.5) % 4);
      rect(ctx, x + 2 + s * 2, y + 4, 5, 1, BIOME.waterfall.waterGlow);
      rect(ctx, x + 7 - s, y + 10, 6, 1, BIOME.waterfall.waterFoam);
      return true;
    }
    case 24: {
      rect(ctx, x, y, 16, 16, '#05142b');
      const s = Math.floor((t * 10 + ty * 3) % 8);
      rect(ctx, x + 2, y + s, 3, 6, '#2b86bd');
      rect(ctx, x + 9, y + ((s + 4) % 8), 3, 6, '#5cf2ff');
      rect(ctx, x + 5, y + ((s + 2) % 8), 2, 4, '#a6fbff');
      return true;
    }
    case 25: {
      rect(ctx, x, y, 16, 16, BIOME.waterfall.boardA);
      rect(ctx, x, y + 4, 16, 1, BIOME.waterfall.boardLine);
      rect(ctx, x, y + 9, 16, 1, BIOME.waterfall.boardLine);
      rect(ctx, x, y + 14, 16, 1, BIOME.waterfall.boardLine);
      return true;
    }
    case 26: {
      rect(ctx, x, y, 16, 16, BIOME.waterfall.stoneA);
      const sw = Math.sin(t * 2.6 + tx + ty) > 0 ? 1 : 0;
      for (let c = 0; c < 4; c++) {
        const rx = x + 2 + c * 3 + (c % 2 === 0 ? sw : 0);
        rect(ctx, rx, y + 4, 2, 10, BIOME.waterfall.reed);
        rect(ctx, rx, y + 2, 2, 2, BIOME.waterfall.reedGlow);
      }
      return true;
    }
    case 27: {
      rect(ctx, x, y, 16, 16, BIOME.waterfall.waterDark);
      softEllipse(ctx, x + 8, y + 8, 6.5, 6, '#299e8b');
      softEllipse(ctx, x + 8, y + 8, 4.5, 4, '#62f2c8');
      px(ctx, x + 8, y + 7, '#e0fff6');
      return true;
    }
    case 28: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.gaster.floorA : BIOME.gaster.floorB);
      if ((tx + ty) % 5 === 0) {
        drawSparkle(ctx, x + 8, y + 8, Math.sin(t * 3 + tx) > 0.4 ? '#8966b8' : '#2f2940', 0);
      }
      return true;
    }
    // --- HOTLAND ---
    case 29: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.hotland.floorA : BIOME.hotland.floorB);
      rect(ctx, x, y, 16, 1, 'rgba(255, 195, 160, 0.08)');
      rect(ctx, x, y + 15, 16, 1, 'rgba(18, 10, 16, 0.45)');
      if (h1 > 0.65) {
        rect(ctx, x + 3, y + 6, 4, 2, BIOME.hotland.floorGrate);
        rect(ctx, x + 9, y + 10, 4, 2, BIOME.hotland.floorGrate);
      }
      return true;
    }
    case 30: {
      rect(ctx, x, y, 16, 16, BIOME.hotland.lavaDeep);
      const s = Math.floor((t * 3.5 + tx + ty) % 4);
      rect(ctx, x, y + 1, 16, 14, BIOME.hotland.lavaMid);
      rect(ctx, x + 2 + s * 2, y + 3, 6, 3, BIOME.hotland.lavaGlow);
      rect(ctx, x + 7 - s, y + 10, 6, 3, BIOME.hotland.lavaGlow);
      if (Math.sin(t * 5 + tx * 2 + ty) > 0.4) {
        rect(ctx, x + 4 + s, y + 4, 2, 1, BIOME.hotland.lavaBright);
      }
      return true;
    }
    case 31: {
      rect(ctx, x, y, 16, 16, BIOME.hotland.wallMid);
      rect(ctx, x, y, 16, 2, BIOME.hotland.wallCap);
      rect(ctx, x, y + 2, 16, 2, BIOME.hotland.wallTop);
      rect(ctx, x, y + 13, 16, 3, BIOME.hotland.wallDark);
      rect(ctx, x + 4, y + 6, 8, 4, '#441a1e');
      return true;
    }
    case 32: {
      rect(ctx, x, y, 16, 16, BIOME.hotland.vent);
      for (const py of [2, 6, 10]) {
        rect(ctx, x + 2, y + py, 12, 2, '#1f1014');
        rect(ctx, x + 2, y + py + 2, 12, 1, '#6e474b');
      }
      if (Math.sin(t * 7 + tx) > 0.4) px(ctx, x + 7, y + 4, '#ffffff');
      return true;
    }
    case 33: {
      rect(ctx, x, y, 16, 16, BIOME.hotland.floorB);
      const pulse = Math.sin(t * 18) > 0;
      rect(ctx, x + 5, y, 6, 16, 'rgba(255, 50, 75, 0.28)');
      rect(ctx, x + 7, y, 2, 16, pulse ? '#ff2940' : '#ff94a0');
      return true;
    }
    // --- RESORT ---
    case 34: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.resort.marbleA : BIOME.resort.marbleB);
      rect(ctx, x, y + 15, 16, 1, 'rgba(18, 8, 28, 0.35)');
      rect(ctx, x + 15, y, 1, 16, 'rgba(18, 8, 28, 0.28)');
      if (h1 > 0.72) rect(ctx, x + 3, y + 2, 4, 1, BIOME.resort.marbleHi);
      return true;
    }
    // --- CORE ---
    case 35: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.core.floorA : BIOME.core.floorB);
      rect(ctx, x, y, 16, 1, BIOME.core.grid);
      rect(ctx, x, y, 1, 16, BIOME.core.grid);
      if (Math.sin(t * 4 + (tx + ty) * 0.7) > 0.6) {
        rect(ctx, x + 6, y + 6, 4, 4, 'rgba(72, 198, 255, 0.35)');
        px(ctx, x + 7, y + 7, BIOME.core.gridBright);
      }
      return true;
    }
    case 36: {
      rect(ctx, x, y, 16, 16, BIOME.core.wallMid);
      rect(ctx, x, y, 16, 2, BIOME.core.wallTop);
      rect(ctx, x, y + 2, 16, 1, BIOME.core.accent);
      rect(ctx, x, y + 14, 16, 2, BIOME.core.wallDark);
      if (alt) rect(ctx, x + 6, y + 7, 4, 3, '#1e4280');
      return true;
    }
    // --- TRUE LAB ---
    case 37: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.trueLab.floorA : BIOME.trueLab.floorB);
      rect(ctx, x, y + 15, 16, 1, BIOME.trueLab.grout);
      rect(ctx, x + 15, y, 1, 16, BIOME.trueLab.grout);
      if (h2 > 0.85) rect(ctx, x + 3, y + 5, 5, 3, BIOME.trueLab.stain);
      return true;
    }
    case 38: {
      rect(ctx, x, y, 16, 16, BIOME.trueLab.wallMid);
      rect(ctx, x, y, 16, 3, BIOME.trueLab.wallTop);
      rect(ctx, x, y + 14, 16, 2, BIOME.trueLab.wallDark);
      if (h1 > 0.78) rect(ctx, x + 5, y + 6, 6, 2, BIOME.trueLab.glow);
      return true;
    }
    // --- NEW HOME / JUDGEMENT HALL / THRONE / BARRIER / SURFACE ---
    case 39: {
      rect(ctx, x, y, 16, 16, alt ? BIOME.newHome.floorA : BIOME.newHome.floorB);
      rect(ctx, x, y + 15, 16, 1, 'rgba(20, 22, 30, 0.45)');
      rect(ctx, x + 15, y, 1, 16, 'rgba(20, 22, 30, 0.35)');
      return true;
    }
    case 40: {
      rect(ctx, x, y, 16, 16, BIOME.newHome.wallMid);
      rect(ctx, x, y, 16, 3, BIOME.newHome.wallTop);
      rect(ctx, x, y + 14, 16, 2, BIOME.newHome.wallDark);
      return true;
    }
    case 44: {
      const lit = tx % 4 === 1 || tx % 4 === 2;
      rect(ctx, x, y, 16, 16, lit ? (alt ? '#dbb74e' : '#cc9f38') : alt ? '#4d5266' : '#434759');
      rect(ctx, x, y + 15, 16, 1, lit ? 'rgba(140, 111, 38, 0.45)' : 'rgba(30, 32, 44, 0.45)');
      if (lit) rect(ctx, x + 1, y + 1, 14, 2, 'rgba(255, 244, 180, 0.28)');
      return true;
    }
    case 45: {
      rect(ctx, x, y, 16, 16, '#2e2517');
      rect(ctx, x + 2, y, 12, 16, '#876b29');
      rect(ctx, x + 4, y, 8, 16, '#c7a040');
      rect(ctx, x + 5, y, 2, 16, '#ffe68a');
      rect(ctx, x + 10, y, 2, 16, '#6e551e');
      return true;
    }
    case 46: {
      rect(ctx, x, y, 16, 16, alt ? '#435230' : '#394728');
      const sw = Math.sin(t * 2 + tx) > 0 ? 1 : 0;
      if ((tx * 5 + ty * 3) % 3 === 0) {
        rect(ctx, x + 3 + sw, y + 4, 4, 4, BIOME.ruins.goldFlower);
        px(ctx, x + 4 + sw, y + 5, '#fff8c9');
        rect(ctx, x + 9, y + 10, 3, 3, BIOME.ruins.goldFlower);
      }
      return true;
    }
    case 48: {
      rect(ctx, x, y, 16, 16, alt ? '#487f3d' : '#3f7337');
      if (h1 > 0.55) {
        px(ctx, x + 4, y + 6, '#75bf5c');
        px(ctx, x + 5, y + 5, '#a2e07b');
        px(ctx, x + 11, y + 11, '#2b5224');
      }
      return true;
    }
    default:
      return false;
  }
}

/** Enhanced room wall drop-shadows & architectural doorway framing (`I4`) */
export function drawDoorDepth(
  ctx: Ctx,
  tiles: number[][],
  w: number,
  h: number,
  doors: Array<{ x: number; y: number; w: number; h: number }>,
): void {
  const isWallId = (id: number | undefined) =>
    id === 1 || id === 9 || id === 19 || id === 22 || id === 31 || id === 36 || id === 38 || id === 40 || id === 42;

  // Crisp grounded drop-shadow beneath walls
  ctx.fillStyle = 'rgba(8, 4, 15, 0.34)';
  for (let r = 0; r < h - 1; r++) {
    for (let c = 0; c < w; c++) {
      if (isWallId(tiles[r]?.[c]) && !isWallId(tiles[r + 1]?.[c])) {
        ctx.fillRect(c * 16, (r + 1) * 16, 16, 4);
      }
    }
  }

  // Frame north doorway openings cleanly with subtle stone jambs & warm glow
  for (const d of doors || []) {
    const dx = d.x * 16;
    const dy = d.y * 16;
    const dw = Math.max(16, (d.w || 1) * 16);
    const dh = Math.max(16, (d.h || 1) * 16);
    softHalo(ctx, dx + dw / 2, dy + dh / 2, Math.max(dw, dh) * 0.9, 'rgba(255, 224, 165, 0.14)');
    // Subtle dark recessed interior band for top exits
    if (d.y === 0) {
      rect(ctx, dx, dy, dw, 3, 'rgba(10, 5, 18, 0.6)');
      rect(ctx, dx - 2, dy, 2, 16, '#8f52ad');
      rect(ctx, dx + dw, dy, 2, 16, '#8f52ad');
      rect(ctx, dx - 3, dy, 1, 16, '#21102c');
      rect(ctx, dx + dw + 2, dy, 1, 16, '#21102c');
    }
  }
}

/** Atmospheric biome-matched ambient particles (`z4`) */
export function drawRoomAtmosphere(
  ctx: Ctx,
  roomId: string,
  w: number,
  h: number,
  _tiles: number[][],
  t: number,
): void {
  const pw = w * 16;
  const ph = h * 16;

  if (roomId.startsWith('ruins_')) {
    for (let i = 0; i < 8; i++) {
      const mx = (i * 57 + t * 8) % pw;
      const my = (i * 41 + Math.sin(t + i) * 10 + t * 3) % ph;
      px(ctx, mx, my, i % 3 === 0 ? 'rgba(255, 214, 112, 0.5)' : 'rgba(220, 155, 255, 0.35)');
    }
  } else if (roomId.startsWith('snowdin_')) {
    for (let i = 0; i < 16; i++) {
      const sx = (i * 39 + Math.sin(t * 0.8 + i) * 14 + t * 6) % pw;
      const sy = (i * 29 + t * (16 + (i % 4) * 4)) % ph;
      rect(ctx, sx, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, 'rgba(240, 248, 255, 0.7)');
    }
  } else if (roomId.startsWith('waterfall_')) {
    for (let i = 0; i < 10; i++) {
      const fx = (i * 49 + Math.sin(t * 0.7 + i * 2) * 18) % pw;
      const fy = (i * 37 + Math.cos(t * 0.6 + i) * 14) % ph;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.9));
      softHalo(ctx, fx, fy, 4, `rgba(78, 242, 210, ${alpha})`);
      px(ctx, fx, fy, '#e0fff9');
    }
  } else if (roomId.startsWith('hotland_')) {
    for (let i = 0; i < 10; i++) {
      const ex = (i * 43 + Math.sin(t * 1.5 + i) * 12) % pw;
      const ey = ph - ((i * 33 + t * (18 + (i % 3) * 6)) % ph);
      px(ctx, ex, ey, i % 2 === 0 ? '#ffaa33' : '#ff5522');
    }
  } else if (roomId.startsWith('core_')) {
    for (let i = 0; i < 8; i++) {
      const cx = (i * 51) % pw;
      const cy = ph - ((i * 27 + t * 14) % ph);
      px(ctx, cx, cy, 'rgba(92, 224, 255, 0.6)');
    }
  } else if (roomId === 'judgement_hall' || roomId === 'throne_room') {
    ctx.fillStyle = 'rgba(255, 222, 122, 0.06)';
    for (let i = 1; i < w - 1; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i * 16, 0);
      ctx.lineTo(i * 16 + 24, 0);
      ctx.lineTo(i * 16 + 52, ph);
      ctx.lineTo(i * 16 + 20, ph);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      const gx = (i * 37 + Math.sin(t + i) * 12) % pw;
      const gy = (i * 29 + t * 8) % ph;
      px(ctx, gx, gy, 'rgba(255, 240, 150, 0.55)');
    }
  }
}
