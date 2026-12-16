/**
 * Ponte entre o editor e o HTML gerado pelo PHP, para todos os componentes da página.
 * O editor não duplica templates: ele marca, edita e substitui o markup real.
 *  - raiz do componente: [data-ed-component="<nome>"]  (header, home, ...)
 *  - área editável:      [data-ed-type="<tipo>"]        (a própria raiz pode ser uma área)
 *  - texto na página:    [data-ed-text="<caminho no conteúdo do componente>"]
 */
export const ROOT_SELECTOR = '[data-ed-component]';
export const HEADER_SELECTOR = '[data-ed-component="header"]';

export const getRoot = (name) => document.querySelector(`[data-ed-component="${CSS.escape(name)}"]`);
export const getHeader = () => getRoot('header');
export const allRoots = () => [...document.querySelectorAll(ROOT_SELECTOR)];
export const componentOf = (el) => el?.closest?.(ROOT_SELECTOR)?.dataset.edComponent ?? null;

/** Seleção = "componente:tipo" (ex.: "header:logo", "home:banner-title"). */
export const selKey = (component, type) => `${component}:${type}`;
export function parseSel(key) {
  if (!key) return { component: null, type: null };
  const i = key.indexOf(':');
  return { component: key.slice(0, i), type: key.slice(i + 1) };
}

/** Elemento de uma área editável dentro de um componente. */
export function regionEl(component, type) {
  const root = getRoot(component);
  if (!root || !type) return null;
  if (root.dataset.edType === type) return root;
  const elements = root.querySelectorAll(`[data-ed-type="${CSS.escape(type)}"]`);
  return Array.from(elements).find((el) => el.getClientRects().length) ?? elements[0] ?? null;
}

/**
 * Texto editável na página: o contenteditable só fica ligado ENQUANTO se digita (liga no clique, desliga ao sair).
 * Motivo (2026-12-08): com o texto editável, o "text-wrap: balance" do Chrome reserva uma linha vazia embaixo
 * (bug do Título); desligado, o texto quebra exatamente como o visitante vê.
 */
export function makeEditable(el) {
  if (!el || el.isContentEditable) return;
  try {
    el.contentEditable = 'plaintext-only';
  } catch {
    el.contentEditable = 'true';
  }
}

export function enableInline(root) {
  root?.querySelectorAll('[data-ed-text]').forEach((el) => {
    el.spellcheck = true;
  });
}

export function disableInline(root) {
  root?.querySelectorAll('[contenteditable]').forEach((el) => el.removeAttribute('contenteditable'));
}

/** Destaca a área selecionada (em qualquer componente) e limpa as demais. */
export function markSelected(key) {
  document.querySelectorAll('.ed-is-selected').forEach((el) => el.classList.remove('ed-is-selected'));
  const { component, type } = parseSel(key);
  regionEl(component, type)?.classList.add('ed-is-selected');
}

/** Troca o HTML de um componente, preservando menu mobile aberto e foco no texto. */
export function replaceComponent(name, html) {
  const current = getRoot(name);
  if (!current) return null;

  const active = document.activeElement?.closest?.('[data-ed-text]');
  const focusedPath = active && componentOf(active) === name ? active.dataset.edText : null;
  const wasOpen = current.classList.contains('is-open');

  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  // A raiz marcada (data-ed-component), não a 1ª tag: um <style>/<script> solto antes dela não pode virar o componente
  const next = [...tpl.content.children].find((el) => el.dataset.edComponent === name) ?? tpl.content.firstElementChild;
  if (!next) return null;
  if (wasOpen) {
    next.classList.add('is-open');
    next.querySelector('.site-header__toggle')?.setAttribute('aria-expanded', 'true');
  }
  current.replaceWith(next);
  return { el: next, focusedPath };
}

export function focusAtEnd(el) {
  if (!el) return;
  makeEditable(el);
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}
