import type { SaveInspectionEntry } from './saveRecovery';

const MODAL_ID = 'st-slot-picker-modal';

const ROOM_LABELS: Record<string, string> = {
  ruins_start: 'Início das Ruínas',
  ruins_entrance: 'Entrada das Ruínas',
  throne_room: 'Sala do Trono — Jardim Dourado',
  barrier_room: 'A Barreira',
  surface_overlook: 'Superfície — Mirante',
  judgement_hall: 'Sala do Julgamento',
  new_home_the_end: 'New Home — O Fim',
  snowdin_town: 'Snowdin',
  waterfall_hub: 'Waterfall',
  hotland_core: 'Hotland / CORE',
};

function formatRoomName(roomId: string | null, lookup?: (roomId: string) => string | undefined): string {
  if (!roomId) return '—';
  const custom = lookup?.(roomId);
  if (custom) return custom;
  return ROOM_LABELS[roomId] ?? roomId.replace(/_/g, ' ');
}

function formatDate(iso: string | null): string {
  if (!iso) return 'sem data';
  try {
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return 'sem data';
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso.slice(0, 16);
  }
}

export function closeSlotPickerModal(): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(MODAL_ID);
  if (existing) existing.remove();
}

export interface OpenSlotPickerOptions {
  entries: SaveInspectionEntry[];
  activeSlot: string;
  onSelectKey: (key: string) => boolean;
  getRoomName?: (roomId: string) => string | undefined;
}

export function openSlotPickerModal(options: OpenSlotPickerOptions): void {
  if (typeof document === 'undefined') return;
  closeSlotPickerModal();

  const overlay = document.createElement('div');
  overlay.id = MODAL_ID;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Slots e Recuperação de Save');
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:90',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'padding:8px',
    'background:rgba(5,3,10,0.88)',
    'overflow-y:auto',
    'overscroll-behavior:contain',
    '-webkit-overflow-scrolling:touch',
    'font-family:monospace,sans-serif',
  ].join(';');

  const stop = (e: Event) => e.stopPropagation();
  overlay.addEventListener('wheel', stop);
  overlay.addEventListener('touchstart', stop, { passive: true });
  overlay.addEventListener('touchmove', stop, { passive: true });
  overlay.addEventListener('pointerdown', stop);
  overlay.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSlotPickerModal();
    }
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSlotPickerModal();
  });

  const card = document.createElement('div');
  card.style.cssText = [
    'width:100%',
    'max-width:460px',
    'max-height:calc(100dvh - 16px)',
    'display:flex',
    'flex-direction:column',
    'overflow:hidden',
    'border:2px solid #facc15',
    'background:#0e0918',
    'color:#f3f4f6',
    'box-shadow:0 18px 50px rgba(0,0,0,0.75)',
  ].join(';');

  const header = document.createElement('div');
  header.style.cssText =
    'flex-shrink:0;padding:12px 14px;border-bottom:1px solid rgba(250,204,21,0.35);background:#160f26;display:flex;align-items:center;justify-content:space-between;gap:8px;';

  const titleWrap = document.createElement('div');
  const title = document.createElement('div');
  title.textContent = 'SLOTS & RECUPERAR SAVE';
  title.style.cssText = 'font-size:13px;font-weight:700;color:#fde047;letter-spacing:0.06em;';
  const sub = document.createElement('div');
  sub.textContent = `Slot ativo: ${options.activeSlot.replace('_', ' ').toUpperCase()}`;
  sub.style.cssText = 'font-size:11px;color:#cbd5e1;margin-top:2px;';
  titleWrap.appendChild(title);
  titleWrap.appendChild(sub);

  const closeTop = document.createElement('button');
  closeTop.type = 'button';
  closeTop.textContent = 'Fechar';
  closeTop.style.cssText =
    'cursor:pointer;border:1px solid #9ca3af;background:#1d142b;color:#f3f4f6;padding:6px 10px;font-size:11px;min-height:34px;';
  closeTop.addEventListener('click', closeSlotPickerModal);

  header.appendChild(titleWrap);
  header.appendChild(closeTop);

  const body = document.createElement('div');
  body.style.cssText = [
    'flex:1',
    'min-height:0',
    'overflow-y:auto',
    'overscroll-behavior:contain',
    '-webkit-overflow-scrolling:touch',
    'touch-action:pan-y',
    'padding:10px 12px',
    'display:flex',
    'flex-direction:column',
    'gap:8px',
  ].join(';');

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'display:none;padding:8px 10px;font-size:11px;border:1px solid #f87171;background:#2a0f18;color:#fecaca;';
  body.appendChild(statusMsg);

  const validCount = options.entries.filter((e) => e.valid).length;
  if (validCount === 0) {
    const empty = document.createElement('div');
    empty.textContent = 'Nenhum save válido encontrado neste navegador.';
    empty.style.cssText =
      'padding:16px 12px;text-align:center;font-size:12px;color:#cbd5e1;border:1px dashed rgba(148,163,184,0.45);background:#120d1f;';
    body.appendChild(empty);
  }

  for (const entry of options.entries) {
    // Show all 3 main slots always; show backup/mirror rows when valid (to avoid noise)
    if (entry.isBackup && !entry.valid) continue;

    const isActive = entry.slotId !== null && entry.slotId === options.activeSlot;
    const row = document.createElement('div');
    row.style.cssText = [
      'display:flex',
      'flex-wrap:wrap',
      'align-items:center',
      'justify-content:space-between',
      'gap:8px',
      'padding:10px',
      `border:1px solid ${entry.roomId === 'throne_room' ? '#facc15' : isActive ? '#38bdf8' : 'rgba(148,163,184,0.35)'}`,
      entry.valid ? 'background:#171026' : 'background:#100b19;opacity:0.7',
    ].join(';');

    const info = document.createElement('div');
    info.style.cssText = 'min-width:160px;flex:1;';

    const nameEl = document.createElement('div');
    nameEl.style.cssText = 'font-size:12px;font-weight:700;color:' + (entry.roomId === 'throne_room' ? '#fde047' : entry.isBackup ? '#67e8f9' : '#f8fafc') + ';';
    nameEl.textContent = entry.label + (isActive ? ' (Ativo)' : '');
    info.appendChild(nameEl);

    const meta = document.createElement('div');
    meta.style.cssText = 'font-size:11px;color:#cbd5e1;margin-top:3px;line-height:1.35;';
    if (entry.valid) {
      const roomText = formatRoomName(entry.roomId, options.getRoomName);
      const hpText = entry.hp !== null && entry.maxHp !== null ? `HP ${entry.hp}/${entry.maxHp}` : entry.hp !== null ? `HP ${entry.hp}` : '';
      const lvText = entry.lv !== null ? `LV ${entry.lv}` : '';
      const statsParts = [lvText, hpText].filter(Boolean).join(' · ');
      meta.textContent = `${roomText}${statsParts ? ` — ${statsParts}` : ''} · ${formatDate(entry.savedAtIso)}`;
    } else {
      meta.textContent = 'Vazio';
    }
    info.appendChild(meta);

    row.appendChild(info);

    if (entry.valid) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = entry.isBackup ? 'Recuperar' : 'Carregar';
      btn.style.cssText = [
        'cursor:pointer',
        'min-height:40px',
        'padding:6px 14px',
        'font-size:11px',
        'font-weight:700',
        `border:2px solid ${entry.roomId === 'throne_room' ? '#facc15' : entry.isBackup ? '#22d3ee' : '#a855f7'}`,
        'background:#201435',
        `color:${entry.roomId === 'throne_room' ? '#fde047' : entry.isBackup ? '#a5f3fc' : '#f3e8ff'}`,
      ].join(';');
      btn.addEventListener('click', () => {
        const ok = options.onSelectKey(entry.key);
        if (ok) {
          closeSlotPickerModal();
        } else {
          statusMsg.style.display = 'block';
          statusMsg.textContent = 'Não foi possível carregar este save.';
        }
      });
      row.appendChild(btn);
    }

    body.appendChild(row);
  }

  const footer = document.createElement('div');
  footer.style.cssText =
    'flex-shrink:0;padding:8px 12px;border-top:1px solid rgba(255,255,255,0.12);background:#120c1e;font-size:10px;color:#94a3b8;text-align:center;';
  footer.textContent = 'Carregar um slot ou backup não apaga outros saves, Timeline ou memórias.';

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(footer);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
  closeTop.focus();
}
