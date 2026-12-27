/**
 * Living Overworld atmosphere, region classification, step micro-particles,
 * Undertale-style Region Arrival Plaque, and subtle [Z] interactable prompt.
 * Purely visual — zero collision, trigger, or gameplay state changes.
 */
import type { AmbienceParticle, EvoV60State, RegionId, RegionMeta, ResolvedLocation, StepPuff } from './types';

export const REGION_META: Readonly<Record<RegionId, RegionMeta>> = {
  ruins: {
    id: 'ruins',
    label: 'RUÍNAS',
    subtitle: 'Pedra antiga e silêncio dourado',
    accent: '#e8b95b',
    bg: 'rgba(28, 12, 34, 0.88)',
    doorMaterial: 'stone',
    stepColor: '#c7a4d6',
    particleColor: '#ffe49e',
    particleAlt: '#c98be0',
  },
  home: {
    id: 'home',
    label: 'LAR',
    subtitle: 'Aroma de torta e lareira acesa',
    accent: '#ffb86c',
    bg: 'rgba(34, 18, 16, 0.90)',
    doorMaterial: 'wood',
    stepColor: '#f0cfa0',
    particleColor: '#ffd485',
    particleAlt: '#ff8a4c',
  },
  vila_fds: {
    id: 'vila_fds',
    label: 'VILA FDS',
    subtitle: 'Bairro acolhedor escondido entre ruínas',
    accent: '#8de6a2',
    bg: 'rgba(14, 28, 22, 0.90)',
    doorMaterial: 'wood',
    stepColor: '#c4e8c4',
    particleColor: '#9ef2b4',
    particleAlt: '#ffe9a6',
  },
  mylady_house: {
    id: 'mylady_house',
    label: 'CASA DE MY LADY',
    subtitle: 'Acolhimento suave e luz dourada',
    accent: '#f7b2d9',
    bg: 'rgba(34, 16, 30, 0.90)',
    doorMaterial: 'wood',
    stepColor: '#f5d2e4',
    particleColor: '#ffe875',
    particleAlt: '#f7b2d9',
  },
  snowdin: {
    id: 'snowdin',
    label: 'SNOWDIN',
    subtitle: 'Vento frio e pegadas na neve',
    accent: '#8cd9ff',
    bg: 'rgba(12, 22, 42, 0.90)',
    doorMaterial: 'snow',
    stepColor: '#eef8ff',
    particleColor: '#ffffff',
    particleAlt: '#9ee2ff',
  },
  waterfall: {
    id: 'waterfall',
    label: 'WATERFALL',
    subtitle: 'Eco de água e flores brilhantes',
    accent: '#5ce1ff',
    bg: 'rgba(6, 18, 36, 0.90)',
    doorMaterial: 'water',
    stepColor: '#7ce8ff',
    particleColor: '#58e8ff',
    particleAlt: '#b0fff8',
  },
  hotland: {
    id: 'hotland',
    label: 'HOTLAND',
    subtitle: 'Calor metálico e vapor ascendente',
    accent: '#ff8844',
    bg: 'rgba(36, 14, 12, 0.90)',
    doorMaterial: 'metal',
    stepColor: '#ffbe82',
    particleColor: '#ff9944',
    particleAlt: '#ffe07a',
  },
  core: {
    id: 'core',
    label: 'CORE',
    subtitle: 'Pulso elétrico no coração do monte',
    accent: '#6be5ff',
    bg: 'rgba(8, 18, 30, 0.92)',
    doorMaterial: 'glass',
    stepColor: '#7ceeff',
    particleColor: '#48dcff',
    particleAlt: '#c4ffff',
  },
  new_home: {
    id: 'new_home',
    label: 'NEW HOME',
    subtitle: 'A capital em paz sob o tempo',
    accent: '#d9dde6',
    bg: 'rgba(18, 18, 26, 0.90)',
    doorMaterial: 'stone',
    stepColor: '#d0d4e0',
    particleColor: '#f2f4fa',
    particleAlt: '#ffe6a8',
  },
  judgement: {
    id: 'judgement',
    label: 'ÚLTIMO CORREDOR',
    subtitle: 'Luz dourada entre colunas',
    accent: '#ffd86b',
    bg: 'rgba(26, 18, 8, 0.90)',
    doorMaterial: 'stone',
    stepColor: '#ffe49e',
    particleColor: '#ffe696',
    particleAlt: '#fff8d4',
  },
  truelab: {
    id: 'truelab',
    label: 'LABORATÓRIO',
    subtitle: 'Zumbido frio e arquivos selados',
    accent: '#9cf5a4',
    bg: 'rgba(8, 18, 14, 0.92)',
    doorMaterial: 'metal',
    stepColor: '#a8d8b0',
    particleColor: '#88e09a',
    particleAlt: '#d4f5dc',
  },
  gaster_limbo: {
    id: 'gaster_limbo',
    label: '???',
    subtitle: 'Limbo do código',
    accent: '#c48aff',
    bg: 'rgba(8, 6, 14, 0.94)',
    doorMaterial: 'void',
    stepColor: '#d0b8f0',
    particleColor: '#a65be8',
    particleAlt: '#f0e8ff',
  },
  surface: {
    id: 'surface',
    label: 'SUPERFÍCIE',
    subtitle: 'Céu aberto e brisa dourada',
    accent: '#ffcf6e',
    bg: 'rgba(38, 22, 14, 0.88)',
    doorMaterial: 'wood',
    stepColor: '#ffe6a6',
    particleColor: '#ffe69e',
    particleAlt: '#ffb878',
  },
  unknown: {
    id: 'unknown',
    label: 'SUBSOLO',
    subtitle: '',
    accent: '#c8b4e6',
    bg: 'rgba(16, 10, 24, 0.88)',
    doorMaterial: 'void',
    stepColor: '#d0c4e0',
    particleColor: '#d8c4ff',
    particleAlt: '#ffffff',
  },
};

export function classifyRegion(roomId: string): RegionId {
  if (!roomId) return 'unknown';
  const r = roomId.toLowerCase();
  if (r.startsWith('gaster_')) return 'gaster_limbo';
  if (r.startsWith('true_lab_')) return 'truelab';
  if (r.includes('judgement') || r.includes('last_corridor')) return 'judgement';
  if (r.includes('surface') || r.includes('overlook')) return 'surface';
  if (r.startsWith('new_home') || r.includes('throne_room') || r.includes('barrier_room')) return 'new_home';
  if (r === 'vila_fds' || r.startsWith('vila_house_')) return 'vila_fds';
  if (r.startsWith('mylady_')) return 'mylady_house';
  if (r.startsWith('toriel_home') || r.includes('home_kitchen') || r.includes('home_living') || r.includes('home_hall') || r.includes('frisk_room') || r.includes('toriel_room')) return 'home';
  if (r.startsWith('snowdin_') || r.includes('grillby')) return 'snowdin';
  if (r.startsWith('waterfall_')) return 'waterfall';
  if (r.startsWith('hotland_') || r.startsWith('mtt_resort_')) return 'hotland';
  if (r.startsWith('core_')) return 'core';
  if (r.startsWith('ruins_') || r.includes('flower_bed')) return 'ruins';
  return 'unknown';
}

/**
 * V6.1 Root-Cause Fix for Wrong Location Names:
 * Resolves exact display label, subtitle, and deduplication `groupKey` from
 * `roomId` + real `roomName` so locations like "Vila FDS", "Casa de My Lady",
 * "Grillby's", "Além do Portão", "Clareira Oculta", and "Vila da Temmie"
 * NEVER display the wrong parent region name (like "SNOWDIN").
 */
export function resolveLocation(roomId: string, roomName?: string): ResolvedLocation {
  const r = (roomId || '').toLowerCase();
  const region = classifyRegion(r);
  const meta = REGION_META[region];

  if (r === 'vila_fds' || r.startsWith('vila_house_')) {
    const sub = roomName && roomName.includes('—') ? roomName.split('—')[1].trim() : meta.subtitle;
    return {
      groupKey: 'vila_fds',
      region: 'vila_fds',
      label: 'VILA FDS',
      subtitle: sub || meta.subtitle,
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: 'wood',
    };
  }
  if (r.startsWith('mylady_')) {
    return {
      groupKey: 'mylady_house',
      region: 'mylady_house',
      label: 'CASA DE MY LADY',
      subtitle: meta.subtitle,
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: 'wood',
    };
  }
  if (r === 'gaster_limbo') {
    return {
      groupKey: 'gaster_limbo',
      region: 'gaster_limbo',
      label: 'LIMBO DO CÓDIGO',
      subtitle: '???',
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: 'void',
    };
  }
  if (r === 'ruins_end_flowey') {
    return {
      groupKey: 'ruins_end_flowey',
      region: 'ruins',
      label: 'ALÉM DO PORTÃO',
      subtitle: 'Uma flor espera à frente',
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: 'stone',
    };
  }
  if (r === 'ruins_tree_courtyard') {
    return {
      groupKey: 'ruins_tree_courtyard',
      region: 'ruins',
      label: 'PÁTIO DA TORIEL',
      subtitle: 'Árvore antiga sob as ruínas',
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: 'stone',
    };
  }
  if (r === 'snowdin_secret_glade') {
    return {
      groupKey: 'snowdin_secret_glade',
      region: 'snowdin',
      label: 'CLAREIRA OCULTA',
      subtitle: 'Snowdin — Recanto silencioso',
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: 'snow',
    };
  }
  if (r === 'snowdin_brothers_house') {
    return {
      groupKey: 'snowdin_brothers_house',
      region: 'snowdin',
      label: 'CASA DE BLUE & ZACK',
      subtitle: 'Meia-noite quente na neve',
      accent: '#9ee2ff',
      bg: 'rgba(18, 26, 46, 0.90)',
      doorMaterial: 'wood',
    };
  }
  if (r === 'snowdin_grillbys') {
    return {
      groupKey: 'snowdin_grillbys',
      region: 'snowdin',
      label: "GRILLBY'S",
      subtitle: 'Calor e conversa tranquila',
      accent: '#ffad52',
      bg: 'rgba(38, 18, 12, 0.92)',
      doorMaterial: 'wood',
    };
  }
  if (r === 'snowdin_library' || r === 'snowdin_shop' || r === 'snowdin_inn') {
    const labelMap: Record<string, string> = {
      snowdin_library: 'BIBLIOTECA',
      snowdin_shop: 'LOJA DE SNOWDIN',
      snowdin_inn: 'POUSADA NEVADO',
    };
    return {
      groupKey: r,
      region: 'snowdin',
      label: labelMap[r],
      subtitle: 'Snowdin',
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: 'wood',
    };
  }
  if (r === 'waterfall_temmie_village') {
    return {
      groupKey: 'waterfall_temmie_village',
      region: 'waterfall',
      label: 'VILA DA TEMMIE',
      subtitle: 'hOI!! bem-vindo!',
      accent: '#a8e6ff',
      bg: meta.bg,
      doorMaterial: 'water',
    };
  }
  if (r.startsWith('waterfall_undyne_')) {
    return {
      groupKey: 'waterfall_undyne_house',
      region: 'waterfall',
      label: 'CASA DE UNDYNE',
      subtitle: 'Cheiro de treino e macarrão',
      accent: '#ff6e5e',
      bg: 'rgba(16, 22, 42, 0.90)',
      doorMaterial: 'wood',
    };
  }
  if (r === 'waterfall_napsta_house' || r === 'waterfall_blook_acres') {
    return {
      groupKey: 'waterfall_blook',
      region: 'waterfall',
      label: r === 'waterfall_napsta_house' ? 'CASA DO NAPSTABLOOK' : 'BLOOK ACRES',
      subtitle: 'Waterfall',
      accent: '#a8d4ff',
      bg: meta.bg,
      doorMaterial: 'wood',
    };
  }
  if (r === 'hotland_lab' || r === 'hotland_lab_annex') {
    return {
      groupKey: 'hotland_lab',
      region: 'hotland',
      label: 'LABORATÓRIO DA ALPHYS',
      subtitle: 'Monitores e café frio',
      accent: '#ffd86b',
      bg: 'rgba(18, 24, 34, 0.92)',
      doorMaterial: 'metal',
    };
  }
  if (r === 'hotland_art_club') {
    return {
      groupKey: 'hotland_art_club',
      region: 'hotland',
      label: 'CLUBE DE ARTE',
      subtitle: 'Hotland',
      accent: '#ff96d1',
      bg: meta.bg,
      doorMaterial: 'metal',
    };
  }
  if (r.startsWith('mtt_resort_')) {
    return {
      groupKey: 'mtt_resort',
      region: 'hotland',
      label: 'MTT RESORT',
      subtitle: 'Mármore, neon e glamour',
      accent: '#ff66c4',
      bg: 'rgba(34, 14, 36, 0.92)',
      doorMaterial: 'glass',
    };
  }

  // Default: use canonical region metadata, but if roomId is unknown and roomName exists, display roomName cleanly
  if (region === 'unknown' && roomName) {
    const clean = roomName.split('—')[0].trim().toUpperCase().slice(0, 24);
    const sub = roomName.includes('—') ? roomName.split('—')[1].trim().slice(0, 32) : '';
    return {
      groupKey: clean || r,
      region,
      label: clean || meta.label,
      subtitle: sub,
      accent: meta.accent,
      bg: meta.bg,
      doorMaterial: meta.doorMaterial,
    };
  }

  return {
    groupKey: region,
    region,
    label: meta.label,
    subtitle: meta.subtitle,
    accent: meta.accent,
    bg: meta.bg,
    doorMaterial: meta.doorMaterial,
  };
}

export function createRegionParticles(region: RegionId, count = 18): AmbienceParticle[] {
  const out: AmbienceParticle[] = [];
  const cap = Math.max(0, Math.min(36, count));
  for (let i = 0; i < cap; i += 1) {
    const seed = (i * 73.13 + region.length * 19.7) % 1;
    const x = ((i * 53 + 17) % 320);
    const y = ((i * 41 + 29) % 240);
    let vx = 4;
    let vy = -3;
    let size = 1;
    let alpha = 0.28;
    if (region === 'snowdin') {
      vx = -10 - (i % 5) * 3;
      vy = 18 + (i % 4) * 6;
      size = i % 3 === 0 ? 2 : 1;
      alpha = 0.48;
    } else if (region === 'hotland') {
      vx = (i % 2 === 0 ? 1 : -1) * (3 + (i % 3) * 2);
      vy = -16 - (i % 5) * 4;
      size = i % 4 === 0 ? 2 : 1;
      alpha = 0.42;
    } else if (region === 'waterfall') {
      vx = Math.sin(i * 1.7) * 5;
      vy = -6 - (i % 3) * 2;
      size = i % 3 === 0 ? 2 : 1;
      alpha = 0.46;
    } else if (region === 'core') {
      vx = (i % 2 === 0 ? 8 : -8);
      vy = -10;
      size = 1;
      alpha = 0.36;
    } else if (region === 'truelab') {
      vx = (i % 2 === 0 ? 2 : -2);
      vy = 4 + (i % 3);
      size = 1;
      alpha = 0.24;
    } else if (region === 'judgement' || region === 'surface') {
      vx = 5 + (i % 3);
      vy = -4 + (i % 2) * 2;
      size = i % 4 === 0 ? 2 : 1;
      alpha = 0.34;
    } else if (region === 'home' || region === 'mylady_house') {
      vx = Math.sin(i) * 2;
      vy = -7 - (i % 3);
      size = 1;
      alpha = 0.3;
    } else if (region === 'vila_fds') {
      vx = 4 + (i % 3);
      vy = -3 + (i % 2) * 2;
      size = i % 5 === 0 ? 2 : 1;
      alpha = 0.3;
    } else if (region === 'gaster_limbo') {
      vx = (i % 2 === 0 ? 1 : -1) * (1 + (i % 2));
      vy = (i % 2 === 0 ? -2 : 2);
      size = 1;
      alpha = 0.2;
    } else {
      vx = 2 + (seed - 0.5) * 4;
      vy = -3 - (i % 3);
      size = 1;
      alpha = 0.22;
    }
    out.push({ x, y, vx, vy, size, phase: i * 0.9, alpha, alt: i % 3 === 0 });
  }
  return out;
}

export function spawnStepPuff(state: EvoV60State, x: number, y: number, region: RegionId): void {
  const meta = REGION_META[region];
  const kind: StepPuff['kind'] =
    region === 'waterfall' ? 'ripple' : region === 'hotland' || region === 'core' ? 'spark' : 'puff';
  const puff: StepPuff = {
    x: x + (Math.random() - 0.5) * 4,
    y: y + (Math.random() - 0.5) * 1.5,
    vx: (Math.random() - 0.5) * 10,
    vy: kind === 'ripple' ? 0 : -8 - Math.random() * 6,
    age: 0,
    maxAge: kind === 'ripple' ? 0.38 : 0.28,
    size: kind === 'ripple' ? 3 : region === 'snowdin' ? 2.5 : 1.5,
    color: meta.stepColor,
    kind,
  };
  state.stepPuffs.push(puff);
  if (state.stepPuffs.length > 28) {
    state.stepPuffs.splice(0, state.stepPuffs.length - 28);
  }
}

export function triggerLocationPlaque(state: EvoV60State, loc: ResolvedLocation): boolean {
  if (loc.region === 'unknown' && !loc.label) return false;
  state.plaque = {
    regionId: loc.region,
    label: loc.label,
    subtitle: loc.subtitle,
    accent: loc.accent,
    bg: loc.bg,
    timer: 0,
    duration: 2.35,
  };
  return true;
}

export function triggerRegionPlaque(state: EvoV60State, region: RegionId): boolean {
  if (region === 'unknown') return false;
  const meta = REGION_META[region];
  state.plaque = {
    regionId: region,
    label: meta.label,
    subtitle: meta.subtitle,
    accent: meta.accent,
    bg: meta.bg,
    timer: 0,
    duration: 2.35,
  };
  return true;
}

export function tickAtmosphere(state: EvoV60State, dt: number, roomId: string): void {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const region = classifyRegion(roomId);
  if (state.regionParticlesFor !== region) {
    state.regionParticles = createRegionParticles(region, region === 'snowdin' ? 26 : 16);
    state.regionParticlesFor = region;
  }

  for (const p of state.regionParticles) {
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.phase += safeDt * 2.4;
    if (p.x < -6) p.x += 332;
    if (p.x > 326) p.x -= 332;
    if (p.y < -6) p.y += 252;
    if (p.y > 246) p.y -= 252;
  }

  for (let i = state.stepPuffs.length - 1; i >= 0; i -= 1) {
    const s = state.stepPuffs[i];
    s.age += safeDt;
    s.x += s.vx * safeDt;
    s.y += s.vy * safeDt;
    if (s.age >= s.maxAge) {
      state.stepPuffs.splice(i, 1);
    }
  }

  if (state.plaque) {
    state.plaque.timer += safeDt;
    if (state.plaque.timer >= state.plaque.duration) {
      state.plaque = null;
    }
  }
}

export function drawRegionParticles(
  ctx: CanvasRenderingContext2D,
  state: EvoV60State,
  region: RegionId,
  isGenocide: boolean,
): void {
  if (region === 'unknown' || state.regionParticles.length === 0) return;
  const meta = REGION_META[region];
  ctx.save();
  for (const p of state.regionParticles) {
    const pulse = 0.6 + 0.4 * Math.sin(p.phase);
    const a = p.alpha * pulse * (isGenocide && region === 'snowdin' ? 0.55 : 1);
    ctx.globalAlpha = Math.max(0.05, Math.min(0.8, a));
    ctx.fillStyle = p.alt ? meta.particleAlt : meta.particleColor;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.restore();
}

export function drawStepPuffs(
  ctx: CanvasRenderingContext2D,
  state: EvoV60State,
  camX: number,
  camY: number,
): void {
  if (state.stepPuffs.length === 0) return;
  ctx.save();
  for (const s of state.stepPuffs) {
    const k = Math.max(0, 1 - s.age / s.maxAge);
    const sx = Math.round(s.x - camX);
    const sy = Math.round(s.y - camY);
    if (s.kind === 'ripple') {
      const r = s.size + (1 - k) * 5;
      ctx.globalAlpha = k * 0.55;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.globalAlpha = k * 0.65;
      ctx.fillStyle = s.color;
      const sz = Math.max(1, Math.round(s.size * (0.5 + 0.5 * k)));
      ctx.fillRect(sx, sy, sz, sz);
    }
  }
  ctx.restore();
}

export function drawRegionPlaque(ctx: CanvasRenderingContext2D, state: EvoV60State): void {
  const pl = state.plaque;
  if (!pl) return;
  const t = pl.timer;
  const d = pl.duration;
  let alpha = 1;
  if (t < 0.35) alpha = t / 0.35;
  else if (t > d - 0.55) alpha = Math.max(0, (d - t) / 0.55);
  if (alpha <= 0.02) return;

  const slideY = t < 0.35 ? Math.round((1 - t / 0.35) * -8) : 0;
  const bw = 152;
  const bh = pl.subtitle ? 26 : 18;
  const bx = Math.round((320 - bw) / 2);
  const by = 10 + slideY;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pl.bg;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = pl.accent;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  // Subtle inner pixel corners
  ctx.fillStyle = pl.accent;
  ctx.fillRect(bx + 2, by + 2, 2, 2);
  ctx.fillRect(bx + bw - 4, by + 2, 2, 2);
  ctx.fillRect(bx + 2, by + bh - 4, 2, 2);
  ctx.fillRect(bx + bw - 4, by + bh - 4, 2, 2);

  ctx.textAlign = 'center';
  ctx.font = 'bold 8px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(pl.label, 160, by + 11);
  if (pl.subtitle) {
    ctx.font = '6px monospace';
    ctx.fillStyle = pl.accent;
    ctx.fillText(pl.subtitle, 160, by + 21);
  }
  ctx.restore();
}

export function drawInteractPrompt(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  t: number,
): void {
  const bob = Math.round(Math.sin(t * 5.2) * 1.6);
  const px = Math.round(screenX);
  const py = Math.round(screenY - 12 + bob);
  if (px < 8 || px > 312 || py < 8 || py > 232) return;

  ctx.save();
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = '#0d0718';
  ctx.fillRect(px - 6, py - 6, 12, 11);
  ctx.strokeStyle = '#ffe46b';
  ctx.lineWidth = 1;
  ctx.strokeRect(px - 5.5, py - 5.5, 11, 10);
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe46b';
  ctx.fillText('Z', px, py + 2);
  ctx.restore();
}
