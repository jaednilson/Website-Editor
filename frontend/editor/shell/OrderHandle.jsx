import { useEffect, useState } from 'react';
import { getIn } from '../lib/path.js';

/**
 * Setas ▲▼ do elemento selecionado (2026-12-21): trocam a ordem com o vizinho que divide o mesmo lugar.
 * - Dentro do Container: reordena blocks.container.<bloco>.members (a ordem do próprio Container).
 * - Fora (caixa solta, grupo com o Container, ou no fluxo do bloco): grava blocks.container.<bloco>.order —
 *   o ContainerElement.php reordena no servidor (o Container conta pelo primeiro membro).
 * Só a ordem: a Posição na .window_edit continua como está.
 */
const isBox = (n) => n?.classList?.contains('container-element')
  && !n.classList.contains('container-element--solo') && !n.classList.contains('container-element--group');
// Invólucro com elementos dentro (ex.: .page-head com Título e Subtítulo) também é uma peça (2026-12-21), como o Container
const isUnit = (n) => n instanceof Element && (n.hasAttribute('data-cel') || isBox(n) || Boolean(n.querySelector('[data-cel]')));
const membersOf = (n) => (n.hasAttribute('data-cel') ? [n.dataset.cel] : [...n.querySelectorAll('[data-cel]')].map((m) => m.dataset.cel));

/** O elemento selecionado e os vizinhos dele (no mesmo pai). */
function locate() {
  const sel = document.querySelector('.ed-is-selected');
  if (!sel) return null;
  const unit = isBox(sel) ? sel : sel.closest('[data-cel]');
  // Só o próprio elemento (um card ou texto de dentro dos cards não move a lista inteira); o Botão CTA marca o invólucro
  if (unit && unit !== sel && unit.hasAttribute('data-ed-type')) return null;
  const block = unit?.closest('[data-block-id], #site-footer');
  if (!unit || !block) return null;
  const blockId = block.id === 'site-footer' ? 'contact' : block.dataset.blockId;
  const parent = unit.parentElement;
  const inside = isBox(parent) || parent.classList.contains('container-element__text');
  const units = [...parent.children].filter((n) => (inside ? n.hasAttribute('data-cel') : isUnit(n)));
  const i = units.indexOf(unit);
  if (i < 0 || units.length < 2) return null;
  return { unit, blockId, inside, units, i };
}

export default function OrderHandle({ selected, draft, update }) {
  const [view, setView] = useState(null);

  useEffect(() => {
    if (!selected || !update) {
      setView(null);
      return undefined;
    }
    let frame;
    let last = '';
    const tick = () => {
      const at = locate();
      const r = at?.unit.getBoundingClientRect();
      const key = at && r.width ? `${r.right}|${r.top}|${at.i}|${at.units.length}|${at.blockId}` : '';
      if (key !== last) {
        last = key;
        setView(key ? { rect: r, up: at.i > 0, down: at.i < at.units.length - 1 } : null);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [selected, update]);

  if (!view) return null;

  function move(dir) {
    const at = locate();
    if (!at) return;
    const j = at.i + dir;
    if (j < 0 || j >= at.units.length) return;
    const raw = getIn(draft, 'blocks.container');
    const all = raw && !Array.isArray(raw) ? raw : {};
    const cel = all[at.blockId] ?? {};
    const seq = [...at.units];
    [seq[at.i], seq[j]] = [seq[j], seq[at.i]];
    const list = seq.flatMap(membersOf);
    let patch;
    if (at.inside) {
      // Membros do Container: os que estão na tela trocam de lugar; os outros (desligados) ficam onde estavam
      const members = [...(cel.members ?? [])];
      const slots = members.map((m, k) => (list.includes(m) ? k : -1)).filter((k) => k >= 0);
      slots.forEach((k, n) => { members[k] = list[n]; });
      patch = { members };
    } else {
      // Ordem do lugar inteiro (todos os vizinhos), depois a dos outros lugares como estava
      patch = { order: [...list, ...(cel.order ?? []).filter((m) => !list.includes(m))] };
    }
    update('blocks.container', { ...all, [at.blockId]: { ...cel, ...patch } });
  }

  const { rect } = view;
  return (
    <div className="ed-order" style={{ left: rect.right + 6, top: rect.top }} role="group" aria-label="Ordem do elemento">
      <button type="button" className="ed-order__btn" disabled={!view.up} onClick={() => move(-1)}
        title="Subir (antes do elemento de cima)" aria-label="Subir elemento">
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor"
          strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 15l6-6 6 6" /></svg>
      </button>
      <button type="button" className="ed-order__btn" disabled={!view.down} onClick={() => move(1)}
        title="Descer (depois do elemento de baixo)" aria-label="Descer elemento">
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor"
          strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </button>
    </div>
  );
}
