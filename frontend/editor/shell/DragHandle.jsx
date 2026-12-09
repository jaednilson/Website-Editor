import { useEffect, useRef, useState } from 'react';
import { getHeader } from '../lib/headerDom.js';
import { solve, toLayout, withHidden } from '../lib/freeLayout.js';

/** Elementos do header que podem ser posicionados (mesma lista do HeaderSchema::ITEMS). */
export const MOVABLE = ['logo', 'nav', 'social', 'search', 'phone', 'cta'];
const SNAP = 8; // px: distância para "grudar" no centro da página

const itemEl = (type) => getHeader()?.querySelector(`[data-ed-type="${type}"]`);

/** O header está em uma linha (desktop)? O ponto de quebra vem do servidor (data-ed-bp). */
const isDesktop = () => window.innerWidth >= Number(getHeader()?.dataset.edBp || 960);

/** Mede blocos, limites da página e margem mínima no DOM atual. */
function measure(fixed = []) {
  const header = getHeader();
  const inner = header.querySelector('.site-header__inner');
  const cs = getComputedStyle(inner);
  const r = inner.getBoundingClientRect();
  const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--space-5')) || 24;
  // fixed: elementos fora da linha arrastável (ex.: logo no topo) — não entram no cálculo
  const blocks = MOVABLE.filter((id) => !fixed.includes(id)).map((id) => {
    const el = itemEl(id);
    const b = el?.getBoundingClientRect();
    return el && el.offsetParent !== null ? { id, el, x: b.left, w: b.width } : null;
  }).filter(Boolean).sort((a, b) => a.x - b.x);
  return {
    header,
    blocks,
    box: { min: r.left + parseFloat(cs.paddingLeft), max: r.right - parseFloat(cs.paddingRight), gap },
  };
}

/** Aplica o layout na hora (sem esperar a prévia do servidor). */
function applyLayoutNow(header, { order, space }) {
  order.forEach((id, i) => itemEl(id)?.style.setProperty('--o', 2 * i + 1));
  header.querySelectorAll('[data-ed-space]').forEach((s) => {
    const k = Number(s.dataset.edSpace);
    s.style.setProperty('--o', 2 * k);
    s.style.setProperty('--g', space[k] ?? 0);
  });
}

/**
 * Alça de arraste do elemento selecionado: posição livre na horizontal.
 * O bloco segue o mouse; vizinhos são empurrados mantendo a margem mínima;
 * passar do meio de um vizinho troca os dois de lado; nada sai dos limites da página.
 * Teclado: ← → movem 8 px (Shift: 40 px).
 */
export default function DragHandle({ selected, layout, fixed = [], onLayout }) {
  const [rect, setRect] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [centerGuide, setCenterGuide] = useState(null);
  const drag = useRef(null);
  const movable = MOVABLE.includes(selected) && !fixed.includes(selected);

  // Acompanha a posição do elemento (texto editado, prévia, rolagem, redimensionamento).
  useEffect(() => {
    if (!movable) {
      setRect(null);
      return undefined;
    }
    let frame;
    let last = '';
    const tick = () => {
      const el = itemEl(selected);
      const r = isDesktop() && el ? el.getBoundingClientRect() : null;
      const key = r ? `${r.left}|${r.top}|${r.width}|${r.height}` : '';
      if (key !== last) {
        last = key;
        setRect(r);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [selected, movable]);

  if (!movable || !rect) return null;

  /** Calcula e mostra (via transform) o resultado de colocar o bloco em dragX. */
  function preview(d, dragX) {
    const placed = solve(d.blocks, selected, dragX, d.box);
    placed.forEach((p) => {
      const b = d.blocks.find((o) => o.id === p.id);
      const dx = p.x - b.x;
      b.el.style.transform = dx ? `translateX(${dx}px)` : '';
    });
    return placed;
  }

  function finish(d, placed) {
    d.blocks.forEach((b) => {
      b.el.classList.remove('ed-dragging', 'ed-shifting');
      b.el.style.transform = '';
    });
    // Os espaçadores do HTML correspondem só aos blocos visíveis; o layout salvo é completo.
    const visible = toLayout(placed, d.box);
    applyLayoutNow(d.header, visible);
    onLayout(withHidden(visible, layout));
  }

  function onPointerDown(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    const m = measure(fixed);
    const self = m.blocks.find((b) => b.id === selected);
    if (!self) return;
    drag.current = { ...m, self, startX: e.clientX, placed: null };
    self.el.classList.add('ed-dragging');
    m.blocks.forEach((b) => b !== self && b.el.classList.add('ed-shifting'));
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  }

  function onPointerMove(e) {
    const d = drag.current;
    if (!d) return;
    let dragX = d.self.x + (e.clientX - d.startX);

    // "Gruda" no centro da página e mostra a guia central.
    const pageCenter = (d.box.min + d.box.max) / 2;
    if (Math.abs(dragX + d.self.w / 2 - pageCenter) <= SNAP) dragX = pageCenter - d.self.w / 2;

    d.placed = preview(d, dragX);
    // A guia só aparece se o bloco realmente ficou centralizado (outro bloco pode impedir).
    const mine = d.placed.find((p) => p.id === selected);
    setCenterGuide(Math.abs(mine.x + mine.w / 2 - pageCenter) < 0.5 ? pageCenter : null);
  }

  function onPointerUp() {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    setCenterGuide(null);
    if (d.placed) finish(d, d.placed);
    else d.blocks.forEach((b) => b.el.classList.remove('ed-dragging', 'ed-shifting'));
  }

  function onKeyDown(e) {
    const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    const d = measure(fixed);
    const self = d.blocks.find((b) => b.id === selected);
    if (!self) return;
    finish(d, solve(d.blocks, selected, self.x + dir * (e.shiftKey ? 40 : 8), d.box));
  }

  return (
    <>
      {centerGuide !== null && <div className="ed-center-guide" style={{ left: centerGuide }} aria-hidden="true" />}
      <button
        type="button"
        className={`ed-drag${dragging ? ' is-dragging' : ''}`}
        style={{ left: rect.right + 6, top: rect.top + rect.height / 2 - 12 }}
        aria-label="Mover elemento (arraste ou use as setas ← →; Shift para passos maiores)"
        title="Arraste para posicionar na horizontal"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor"
          strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18" />
        </svg>
      </button>
    </>
  );
}
