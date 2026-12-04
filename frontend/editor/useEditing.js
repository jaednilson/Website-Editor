import { useEffect, useRef, useState } from 'react';
import {
  ROOT_SELECTOR, allRoots, componentOf, disableInline, enableInline, focusAtEnd, getRoot, markSelected,
  replaceComponent, selKey,
} from './lib/headerDom.js';

const PREVIEW_DELAY = 180;

/**
 * Liga o modo edição aos componentes reais da página (header, home, ...):
 *  - destaca/seleciona áreas, bloqueia navegação dos links e envio de formulários
 *  - edição de texto direto na página (contenteditable)
 *  - prévia ao vivo: o PHP renderiza o rascunho do componente alterado
 */
export function useEditing({ state, dispatch, api, path }) {
  const editing = state.mode === 'edit';
  const stateRef = useRef(state);
  stateRef.current = state;
  const snapshotRef = useRef({});
  const renderedRef = useRef({});
  const [domVersion, setDomVersion] = useState(0);

  // Liga/desliga o modo edição no DOM.
  useEffect(() => {
    if (!editing) return undefined;
    const html = document.documentElement;
    snapshotRef.current = Object.fromEntries(allRoots().map((r) => [r.dataset.edComponent, r.outerHTML]));
    renderedRef.current = {};
    html.classList.add('ed-editing');
    allRoots().forEach(enableInline);

    const onClick = (e) => {
      if (e.target.closest('#ed-root')) return;
      const component = componentOf(e.target);
      if (!component) {
        dispatch({ type: 'select', selected: null });
        return;
      }
      if (e.target.closest('a')) e.preventDefault();
      const region = e.target.closest('[data-ed-type]');
      if (region && componentOf(region) === component) {
        dispatch({ type: 'select', selected: selKey(component, region.dataset.edType) });
      }
    };
    const onInput = (e) => {
      const el = e.target.closest?.('[data-ed-text]');
      const component = el && componentOf(el);
      if (!component) return;
      dispatch({ type: 'update', component, path: el.dataset.edText, value: el.textContent, rerender: false, at: Date.now() });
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
        const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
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
    // No modo edição, formulários da página (ex.: busca) não são enviados.
    const onSubmit = (e) => {
      if (e.target.closest?.(ROOT_SELECTOR)) e.preventDefault();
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
      allRoots().forEach(disableInline);
      markSelected(null);
    };
  }, [editing, dispatch]);

  // Destaque da área selecionada (reaplicado após cada troca de HTML).
  useEffect(() => {
    if (editing) markSelected(state.selected);
  }, [editing, state.selected, domVersion]);

  // Prévia ao vivo: para cada componente com mudança estrutural, o PHP renderiza o rascunho.
  const timersRef = useRef({});
  useEffect(() => {
    if (!editing) return;
    Object.entries(state.renderVersions).forEach(([component, version]) => {
      if (renderedRef.current[component] === version) return;
      renderedRef.current[component] = version;
      const prev = timersRef.current[component];
      if (prev) {
        clearTimeout(prev.timer);
        prev.ctrl.abort();
      }
      const ctrl = new AbortController();
      const timer = setTimeout(async () => {
        const requested = stateRef.current.versions[component];
        try {
          const res = await api.preview(component, stateRef.current.draft[component], path, ctrl.signal);
          if (stateRef.current.versions[component] !== requested) {
            dispatch({ type: 'rerender', component }); // houve edição durante a requisição
            return;
          }
          applyHtml(component, res.html, true);
          dispatch({ type: 'preview:done', component, errors: res.errors });
        } catch (err) {
          if (err.name !== 'AbortError') dispatch({ type: 'notice', notice: { type: 'error', text: err.message } });
        }
      }, PREVIEW_DELAY);
      timersRef.current[component] = { timer, ctrl };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, state.renderVersions]);

  // Sai do modo edição: cancela prévias pendentes.
  useEffect(() => {
    if (editing) return;
    Object.values(timersRef.current).forEach(({ timer, ctrl }) => {
      clearTimeout(timer);
      ctrl.abort();
    });
    timersRef.current = {};
  }, [editing]);

  function applyHtml(component, html, keepEditing) {
    const result = replaceComponent(component, html);
    if (!result) return;
    if (keepEditing) {
      enableInline(result.el);
      if (result.focusedPath) {
        focusAtEnd(result.el.querySelector(`[data-ed-text="${CSS.escape(result.focusedPath)}"]`));
      }
    }
    setDomVersion((v) => v + 1);
  }

  /** Restaura os componentes como estavam antes de entrar no modo edição. */
  function restoreSnapshot() {
    Object.entries(snapshotRef.current).forEach(([component, html]) => {
      if (getRoot(component)) applyHtml(component, html, false);
    });
  }

  return { applyHtml, restoreSnapshot, domVersion };
}
