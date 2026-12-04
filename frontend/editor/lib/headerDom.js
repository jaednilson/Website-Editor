/**
 * Ponte entre o editor e o HTML gerado pelo PHP.
 * O editor não duplica o template: ele marca, edita e substitui o markup real.
 */
export const HEADER_SELECTOR = '[data-ed-component="header"]';

export const getHeader = () => document.querySelector(HEADER_SELECTOR);

export function enableInline(root) {
  root?.querySelectorAll('[data-ed-text]').forEach((el) => {
    try {
      el.contentEditable = 'plaintext-only';
    } catch {
      el.contentEditable = 'true';
    }
    el.spellcheck = true;
  });
}

export function disableInline(root) {
  root?.querySelectorAll('[contenteditable]').forEach((el) => el.removeAttribute('contenteditable'));
}

export function markSelected(root, type) {
  root?.querySelectorAll('.ed-is-selected').forEach((el) => el.classList.remove('ed-is-selected'));
  if (type) root?.querySelector(`[data-ed-type="${CSS.escape(type)}"]`)?.classList.add('ed-is-selected');
}

/** Troca o header atual por um novo HTML, preservando menu mobile aberto e foco. */
export function replaceHeader(html) {
  const current = getHeader();
  if (!current) return null;

  const focusedPath = document.activeElement?.closest?.('[data-ed-text]')?.dataset.edText;
  const wasOpen = current.classList.contains('is-open');

  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const next = tpl.content.firstElementChild;
  if (wasOpen) {
    next.classList.add('is-open');
    next.querySelector('.site-header__toggle')?.setAttribute('aria-expanded', 'true');
  }
  current.replaceWith(next);

  return { el: next, focusedPath };
}

export function focusAtEnd(el) {
  if (!el) return;
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}
