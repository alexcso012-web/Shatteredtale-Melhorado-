/**
 * Shatteredtale V5.6 — Post-Game Free Exploration World Augmentation.
 *
 * When `flags.postGameUnlocked || flags.barrierBroken`:
 *   - Places Asriel child at `ruins_start` (golden flower bed!) for his emotional farewell.
 *   - Places spared battle monsters visibly across Ruínas, Snowdin, Waterfall, Hotland, CORE.
 *   - Places the 4 optional post-liberation mini-events rewarding backtracking across every region.
 *   - Provides crisp pixel-art drawObject() renderer for Asriel & epilogue silhouettes.
 */

import { drawAsrielChild } from '../asrielFinaleV55/sprites';
import type { FlagsMap, RoomLike, RoomObjectDef } from './types';

function addUniqueObj(room: RoomLike, obj: RoomObjectDef): void {
  if (!room.objects) room.objects = [];
  if (!room.objects.some((o) => o.id === obj.id)) {
    room.objects.push(obj);
  }
}

export function augmentPostGameRooms(
  rooms: Record<string, RoomLike>,
  flags: FlagsMap,
): Record<string, RoomLike> {
  if (!flags.postGameUnlocked && !flags.barrierBroken) return rooms;

  const kills = Number(flags.killsCount ?? 0);

  // 1. ASRIEL at the Golden Flower Bed in `ruins_start`!
  if (rooms.ruins_start) {
    addUniqueObj(rooms.ruins_start, {
      id: 'epv56_asriel_ruins',
      kind: 'npc',
      sprite: 'epv56_asriel',
      x: 152,
      y: 120,
      w: 18,
      h: 20,
      label: 'Asriel',
      eventId: 'epv56_asriel_ruins',
      solid: true,
    });
    // Spared Ruins monsters celebrating near the starting flowers
    if (kills === 0) {
      addUniqueObj(rooms.ruins_start, {
        id: 'epv56_froggit_npc',
        kind: 'npc',
        sprite: 'epv56_orb',
        x: 92,
        y: 132,
        w: 16,
        h: 16,
        label: 'Froggit',
        eventId: 'froggit',
      });
    }
  }

  // 2. Ruins Plaza — Whimsun, Moldsmal, Loox, Vegetoid
  if (rooms.ruins_plaza && kills === 0) {
    addUniqueObj(rooms.ruins_plaza, {
      id: 'epv56_whimsun_npc', kind: 'npc', sprite: 'epv56_orb', x: 84, y: 120, w: 16, h: 16, label: 'Whimsun', eventId: 'whimsun',
    });
    addUniqueObj(rooms.ruins_plaza, {
      id: 'epv56_loox_npc', kind: 'npc', sprite: 'epv56_orb', x: 188, y: 126, w: 16, h: 16, label: 'Loox', eventId: 'loox',
    });
    addUniqueObj(rooms.ruins_plaza, {
      id: 'epv56_vegetoid_npc', kind: 'npc', sprite: 'epv56_orb', x: 238, y: 120, w: 16, h: 16, label: 'Vegetoid', eventId: 'vegetoid',
    });
  }

  // 3. Snowdin Town — Optional Picnic Event (Blue, Zack & Undyne) + Spared dogs/drakes
  if (rooms.snowdin_town) {
    addUniqueObj(rooms.snowdin_town, {
      id: 'epv56_ev_snowdin_picnic',
      kind: 'npc',
      sprite: 'epv56_star',
      x: 200,
      y: 170,
      w: 22,
      h: 22,
      label: 'Piquenique',
      eventId: 'epv56_ev_snowdin_picnic',
    });
    if (kills === 0) {
      addUniqueObj(rooms.snowdin_town, {
        id: 'epv56_snowdrake_npc', kind: 'npc', sprite: 'epv56_orb', x: 132, y: 196, w: 16, h: 16, label: 'Snowdrake', eventId: 'snowdrake',
      });
      addUniqueObj(rooms.snowdin_town, {
        id: 'epv56_doggo_npc', kind: 'npc', sprite: 'epv56_orb', x: 268, y: 190, w: 16, h: 16, label: 'Doggo', eventId: 'doggo',
      });
      addUniqueObj(rooms.snowdin_town, {
        id: 'epv56_greater_dog_npc', kind: 'npc', sprite: 'epv56_orb', x: 318, y: 196, w: 18, h: 18, label: 'Greater Dog', eventId: 'greater_dog',
      });
    }
  }

  // 4. Waterfall Crossroads & Shyren Stage — Concert of Sunlight + Spared monsters
  if (rooms.waterfall_hub_crossroads) {
    addUniqueObj(rooms.waterfall_hub_crossroads, {
      id: 'epv56_ev_waterfall_concert',
      kind: 'npc',
      sprite: 'epv56_star',
      x: 160,
      y: 120,
      w: 22,
      h: 22,
      label: 'Ensaio ao Sol',
      eventId: 'epv56_ev_waterfall_concert',
    });
    if (kills === 0) {
      addUniqueObj(rooms.waterfall_hub_crossroads, {
        id: 'epv56_aaron_npc', kind: 'npc', sprite: 'epv56_orb', x: 96, y: 136, w: 16, h: 16, label: 'Aaron', eventId: 'aaron',
      });
      addUniqueObj(rooms.waterfall_hub_crossroads, {
        id: 'epv56_woshua_npc', kind: 'npc', sprite: 'epv56_orb', x: 224, y: 136, w: 16, h: 16, label: 'Woshua', eventId: 'woshua',
      });
      addUniqueObj(rooms.waterfall_hub_crossroads, {
        id: 'epv56_monster_kid_npc', kind: 'npc', sprite: 'epv56_orb', x: 128, y: 108, w: 16, h: 16, label: 'Monster Kid', eventId: 'monster_kid',
      });
    }
  }

  // 5. Hotland Lab — Alphys Goodbye Event + Spared Hotland monsters
  if (rooms.hotland_lab) {
    addUniqueObj(rooms.hotland_lab, {
      id: 'epv56_ev_hotland_lab_goodbye',
      kind: 'npc',
      sprite: 'epv56_star',
      x: 168,
      y: 128,
      w: 22,
      h: 22,
      label: 'Despedida do Lab',
      eventId: 'epv56_ev_hotland_lab_goodbye',
    });
    if (flags.muffetOutcome !== 'killed') {
      addUniqueObj(rooms.hotland_lab, {
        id: 'epv56_vulkin_npc', kind: 'npc', sprite: 'epv56_orb', x: 92, y: 140, w: 16, h: 16, label: 'Vulkin', eventId: 'vulkin',
      });
      addUniqueObj(rooms.hotland_lab, {
        id: 'epv56_tsunderplane_npc', kind: 'npc', sprite: 'epv56_orb', x: 248, y: 140, w: 16, h: 16, label: 'Tsunderplane', eventId: 'tsunderplane',
      });
    }
  }

  // 6. CORE Entrance — Toast Event (Mettaton & RG 01/02) + Final Froggit / Knight Knight / Madjick
  if (rooms.core_entrance) {
    addUniqueObj(rooms.core_entrance, {
      id: 'epv56_ev_core_toast',
      kind: 'npc',
      sprite: 'epv56_star',
      x: 192,
      y: 128,
      w: 22,
      h: 22,
      label: 'Brinde no CORE',
      eventId: 'epv56_ev_core_toast',
    });
    if (kills === 0) {
      addUniqueObj(rooms.core_entrance, {
        id: 'epv56_final_froggit_npc', kind: 'npc', sprite: 'epv56_orb', x: 112, y: 138, w: 16, h: 16, label: 'Final Froggit', eventId: 'final_froggit',
      });
      addUniqueObj(rooms.core_entrance, {
        id: 'epv56_knight_knight_npc', kind: 'npc', sprite: 'epv56_orb', x: 256, y: 138, w: 16, h: 16, label: 'Knight Knight', eventId: 'knight_knight',
      });
    }
  }

  // 7. Throne Room — Main cast waiting warmly before heading north to the Barrier & Surface
  if (rooms.throne_room) {
    const friends: [string, string, number, number][] = [
      ['toriel', 'Toriel', 112, 118],
      ['asgore', 'Asgore', 196, 118],
      ['blue', 'Blue', 96, 152],
      ['zack', 'Zack', 136, 160],
      ['undyne', 'Undyne', 208, 152],
      ['alphys', 'Alphys', 240, 160],
    ];
    for (const [id, label, x, y] of friends) {
      addUniqueObj(rooms.throne_room, {
        id: `epv56_throne_${id}`,
        kind: 'npc',
        sprite: 'epv56_friend',
        x,
        y,
        w: 16,
        h: 18,
        label,
        eventId: id,
      });
    }
  }

  return rooms;
}

export function drawPostGameObject(
  ctx: CanvasRenderingContext2D,
  obj: RoomObjectDef,
  t: number,
): boolean {
  if (!obj.sprite || !obj.sprite.startsWith('epv56_')) return false;
  const cx = Math.round(obj.x + (obj.w ?? 16) / 2);
  const cy = Math.round(obj.y + (obj.h ?? 16) / 2);

  if (obj.sprite === 'epv56_asriel') {
    drawAsrielChild(ctx, cx, cy, 'warm', t, false, 0.92, 0);
    return true;
  }

  if (obj.sprite === 'epv56_star') {
    // Shimmering golden event sparkle
    const r = 5 + Math.sin(t * 5) * 1.5;
    ctx.save();
    ctx.fillStyle = '#ffe46b';
    ctx.fillRect(cx - 1, cy - r, 2, r * 2);
    ctx.fillRect(cx - r, cy - 1, r * 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
    ctx.restore();
    return true;
  }

  if (obj.sprite === 'epv56_friend') {
    // Soft tinted silhouette badge with floating dot
    const hop = Math.abs(Math.sin(t * 3 + cx * 0.1)) * 1.4;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 7, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = obj.id.includes('blue') ? '#38b6ff' : obj.id.includes('undyne') ? '#e04f4f' : obj.id.includes('toriel') ? '#c8a2ff' : obj.id.includes('asgore') ? '#ffcf5c' : obj.id.includes('alphys') ? '#ffe85c' : '#ff8a4c';
    ctx.fillRect(cx - 5, cy - 7 - hop, 10, 12);
    ctx.fillStyle = '#fff8f0';
    ctx.fillRect(cx - 4, cy - 13 - hop, 8, 7);
    ctx.restore();
    return true;
  }

  if (obj.sprite === 'epv56_orb') {
    // Cheerful spared monster sprite marker
    const bob = Math.abs(Math.sin(t * 3.8 + cx * 0.2)) * 2;
    ctx.save();
    ctx.fillStyle = '#d8e8ff';
    ctx.fillRect(cx - 4, cy - 6 - bob, 8, 8);
    ctx.fillStyle = '#1b1d2e';
    ctx.fillRect(cx - 2, cy - 4 - bob, 1.5, 2);
    ctx.fillRect(cx + 1, cy - 4 - bob, 1.5, 2);
    ctx.restore();
    return true;
  }

  return false;
}
