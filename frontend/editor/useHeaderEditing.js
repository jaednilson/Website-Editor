import { useEffect, useRef, useState } from 'react';
import {
  HEADER_SELECTOR, disableInline, enableInline, focusAtEnd, getHeader, markSelected, replaceHeader,
} from './lib/headerDom.js';

const PREVIEW_DELAY = 180;

/**
 * Liga o modo edição ao header real da página:
 *  - destaca/seleciona áreas, bloqueia navegação dos links
 *  - edição de texto inline (contenteditable)
 *  - prévia ao vivo renderizada pelo PHP quando a estrutura muda
 */
export function useHeaderEditing({ state, dispatch, api, path }) {
  const editing = state.mode === 'edit';
  const stateRef = useRef(state);
  stateRef.current = state;
  const snapshotRef = useRef(null);
  const [domVersion, setDomVersion] = useState(0);

  // Liga/desliga o modo edição no DOM.
  useEffect(() => {
    if (!editing) return undefined;
    const html = document.documentElement;
    const header = getHeader();
    snapshotRef.current = header?.outerHTML ?? null;
    html.classList.add('ed-editing');
    enableInline(header);

    const onClick = (e) => {
      if (e.target.closest('#ed-root')) return;
      if (!e.target.closest(HEADER_SELECTOR)) {
        dispatch({ type: 'select', selected: null });
        return;
      }
      if (e.target.closest('a')) e.preventDefault();
      const region = e.target.closest('[data-ed-type]');
      if (region) dispatch({ type: 'select', selected: region.dataset.edType });
    };
    const onInput = (e) => {
      const el = e.target.closest?.('[data-ed-text]');
      if (!el || !el.closest(HEADER_SELECTOR)) return;
      dispatch({ type: 'update', path: el.dataset.edText, value: el.textContent, rerender: false, at: Date.now() });
    };
    const onKeyDown = (e) => {
      const inline = e.target.closest?.('[data-ed-text]');
      if (inline && e.key === 'Enter') {
        e.preventDefault();
        inline.blur();
      }
      if (e.key === 'Escape') dispatch({ type: 'select', selected: null });
      // Ctrl+Z desfaz a última alteração — exceto dentro de campos de texto,
      // onde o navegador já desfaz a digitação daquele campo.
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        const t = e.target;
        const typing = t.closest?.('input, textarea, select, [contenteditable]');
        if (!typing) {
          e.preventDefault();
          dispatch({ type: 'undo' });
        }
      }
    };
    const onPaste = (e) => {
      if (!e.target.closest?.('[data-ed-text]')) return;
      e.preventDefault();
      const text = (e.clipboardData?.getData('text/plain') || '').replace(/\s+/g, ' ');
      document.execCommand('insertText', false, text);
    };
    // No modo edição, a busca do header não envia o formulário (não sai da página).
    const onSubmit = (e) => {
      if (e.target.closest?.(HEADER_SELECTOR)) e.preventDefault();
    };
    const onBeforeUnload = (e) => {
      if (stateRef.current.dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('paste', onPaste);
    document.addEventListener('submit', onSubmit, true);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('input', onInput);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('submit', onSubmit, true);
      window.removeEventListener('beforeunload', onBeforeUnload);
      html.classList.remove('ed-editing');
      const current = getHeader();
      disableInline(current);
      markSelected(current, null);
    };
  }, [editing, dispatch]);

  // Destaque da área selecionada (reaplicado após cada troca de HTML).
  useEffect(() => {
    if (editing) markSelected(getHeader(), state.selected);
  }, [editing, state.selected, domVersion]);

  // Prévia ao vivo: o PHP renderiza o rascunho e o header é trocado.
  useEffect(() => {
    if (!editing || state.renderVersion === 0) return undefined;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      const requested = stateRef.current.version;
      try {
        const res = await api.previewHeader(stateRef.current.draft, path, ctrl.signal);
        if (stateRef.current.version !== requested) {
          dispatch({ type: 'rerender' }); // houve edição durante a requisição
          return;
        }
        applyHtml(res.html, true);
        dispatch({ type: 'preview:done', errors: res.errors });
      } catch (err) {
        if (err.name !== 'AbortError') dispatch({ type: 'notice', notice: { type: 'error', text: err.message } });
      }
    }, PREVIEW_DELAY);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, state.renderVersion]);

  function applyHtml(html, keepEditing) {
    const result = replaceHeader(html);
    if (!result) return;
    if (keepEditing) {
      enableInline(result.el);
      if (result.focusedPath) {
        focusAtEnd(result.el.querySelector(`[data-ed-text="${CSS.escape(result.focusedPath)}"]`));
      }
    }
    setDomVersion((v) => v + 1);
  }

  /** Restaura o header como estava antes de entrar no modo edição. */
  function restoreSnapshot() {
    if (snapshotRef.current) applyHtml(snapshotRef.current, false);
  }

  return { applyHtml, restoreSnapshot, domVersion };
}
