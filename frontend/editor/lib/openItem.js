/**
 * Clique num item na tela → abre a janela do elemento, na aba da lista, com AQUELE item aberto (2026-12-20; regra do
 * editor inteiro: card de serviço, número, projeto, depoimento, slide, pergunta, contato...).
 *
 * O item sai do próprio HTML, sem marcação a mais: os textos editáveis de um item têm o caminho com o índice
 * (data-ed-text="services.stats.0.label" → lista "services.stats", item 0). Subindo do ponto clicado, o primeiro
 * ancestral cujos textos são todos de UM item é o item. A janela abre na aba cujo painel cuida da lista
 * (errorPrefixes; state.js › 'select' com list) e o painel abre o item (useRequestedItem, nos painéis de lista).
 * O pedido fica guardado por pouco tempo, até o painel montar (a janela pode ainda não existir no clique).
 */
import { useEffect } from 'react';

const INDEXED = /^(.+)\.(\d+)\.[^.]+(?:\.[^.]+)*$/;
const WAIT_MS = 2500;
let pending = null;

/** { list, index } do item clicado dentro da região (data-ed-type), ou null. */
export function itemFromClick(target, region) {
  const pairsIn = (el) => {
    const found = new Map();
    const texts = el.matches('[data-ed-text]') ? [el, ...el.querySelectorAll('[data-ed-text]')] : el.querySelectorAll('[data-ed-text]');
    for (const t of texts) {
      const m = INDEXED.exec(t.dataset.edText ?? '');
      if (m) found.set(`${m[1]}#${m[2]}`, { list: m[1], index: Number(m[2]) });
    }
    return [...found.values()];
  };
  for (let el = target; el && region.contains(el); el = el.parentElement) {
    const pairs = pairsIn(el);
    if (pairs.length === 1) return pairs[0];
    if (pairs.length > 1) return null; // passou do item (a lista inteira)
  }
  return null;
}

export function requestItem(list, index) {
  pending = { list, index, at: Date.now() };
  window.dispatchEvent(new CustomEvent('ed:open-item', { detail: pending }));
}

/** list: caminho da lista no conteúdo (ex.: 'services.stats'); onOpen(index) abre o item. */
export function useRequestedItem(list, onOpen) {
  useEffect(() => {
    const take = (req) => {
      if (!req || req.list !== list || Date.now() - req.at > WAIT_MS) return;
      pending = null;
      onOpen(req.index);
      // rola até o item aberto, depois do render
      requestAnimationFrame(() => document.querySelector(`[data-ed-list-item="${list}:${req.index}"]`)?.scrollIntoView({ block: 'nearest' }));
    };
    take(pending);
    const on = (e) => take(e.detail);
    window.addEventListener('ed:open-item', on);
    return () => window.removeEventListener('ed:open-item', on);
  }, [list]); // eslint-disable-line react-hooks/exhaustive-deps
}
