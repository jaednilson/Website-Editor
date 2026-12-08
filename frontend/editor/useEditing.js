import { useEffect, useRef, useState } from 'react';
import { handleCookieClick } from './lib/cookiePreview.js';
import { automaticThemeColor } from './lib/themeColor.js';
import {
  ROOT_SELECTOR, allRoots, componentOf, disableInline, enableInline, focusAtEnd, makeEditable, getRoot, markSelected,
  replaceComponent, selKey,
} from './lib/headerDom.js';

const PREVIEW_DELAY = 180;

function inspectionName(el) {
  const classes = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean) : [];
  // Estrutura padrão de toda página: .site-header › .site-banner | .site-banner-small › .site-block › .site-footer
  const structural = ['site-header', 'site-banner-small', 'site-banner', 'site-block', 'site-footer'].find((c) => classes.includes(c));
  if (structural) return `.${structural}`;
  if (classes.length) return `.${classes[0]}`;
  return el.id ? `#${el.id}` : el.tagName.toLowerCase();
}

function hasTextSelection(target) {
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed && selection.toString()) return true;
  const field = target?.closest?.('input, textarea') ?? document.activeElement?.closest?.('input, textarea');
  if (!field) return false;
  try {
    return field.selectionStart !== field.selectionEnd;
  } catch {
    return false;
  }
}

/**
 * Liga o modo edição aos componentes reais da página (header, home, ...):
 *  - destaca/seleciona áreas, bloqueia navegação dos links e envio de formulários
 *  - edição de texto direto na página (contenteditable)
 *  - prévia ao vivo: o PHP renderiza o rascunho do componente alterado
 */
export function useEditing({ state, dispatch, api, path, onInspectNode }) {
  const editing = state.mode === 'edit';
  const stateRef = useRef(state);
  stateRef.current = state;
  const inspectedElementRef = useRef(null);
  const copyValueRef = useRef('');
  const snapshotRef = useRef({});
  const renderedRef = useRef({});
  const [domVersion, setDomVersion] = useState(0);

  const header = state.draft.header;
  const themeColor = header?.themeColor || automaticThemeColor(header);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor);
  }, [themeColor]);

  // Liga/desliga o modo edição no DOM.
  useEffect(() => {
    if (!editing) return undefined;
    const html = document.documentElement;
    snapshotRef.current = Object.fromEntries(allRoots().map((r) => [r.dataset.edComponent, r.outerHTML]));
    renderedRef.current = {};
    html.classList.add('ed-editing');
    allRoots().forEach(enableInline);

    const onClick = (e) => {
      // Cliques no próprio editor (janela, coluna, popup do celular) não desfazem a seleção
      if (e.target.closest('#ed-root, .ed-phone')) return;
      // Botões do aviso de cookies (Accept all, Reject all, Salvar, Preferences): só a prévia do editor
      if (handleCookieClick(e, document)) return;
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
      dispatch({ type: 'update', component, path: el.dataset.edText, value: el.innerText.replace(/ /g, ' ').replace(/\n+$/, ''), rerender: false, at: Date.now() });
    };
    const onKeyDown = (e) => {
      const inEditWindow = Boolean(
        e.target.closest?.('.window_edit') || inspectedElementRef.current?.closest('.window_edit'),
      );
      const copyShortcut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c';
      if (copyShortcut) copyValueRef.current = '';
      if (copyShortcut && !hasTextSelection(e.target)
        && (inEditWindow || (!stateRef.current.selected && !e.target.closest?.('#ed-root')))) {
        const activeEl = e.target.nodeType === Node.ELEMENT_NODE ? e.target : e.target.parentElement;
        const el = inspectedElementRef.current?.isConnected ? inspectedElementRef.current : activeEl;
        if (el) {
          inspectedElementRef.current = el;
          const name = inspectionName(el);
          copyValueRef.current = name;
          onInspectNode?.({ tag: el.tagName.toLowerCase(), className: typeof el.className === 'string' ? el.className : '', id: el.id || '', name });
        }
      }
      const inline = e.target.closest?.('[data-ed-text]');
      if (inline && e.key === 'Enter') {
        e.preventDefault();
        inline.blur();
      }
      if (e.key === 'Escape') dispatch({ type: 'close' });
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
    const onContextMenu = (e) => {
      e.preventDefault();
      const inEditWindow = Boolean(e.target.closest?.('.window_edit'));
      if (!inEditWindow && (e.target.closest?.('#ed-root') || stateRef.current.selected)) return;
      const el = e.target.nodeType === Node.ELEMENT_NODE ? e.target : e.target.parentElement;
      if (el) {
        inspectedElementRef.current = el;
        onInspectNode?.({ tag: el.tagName.toLowerCase(), className: typeof el.className === 'string' ? el.className : '', id: el.id || '', name: inspectionName(el) });
      }
    };
    const onCopy = (e) => {
      if (!copyValueRef.current) return;
      e.clipboardData?.setData('text/plain', copyValueRef.current);
      e.preventDefault();
      copyValueRef.current = '';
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

    // Texto na página: editável só enquanto se digita (ver makeEditable)
    const onPointerDown = (e) => {
      if (e.button === 0) makeEditable(e.target.closest?.('[data-ed-text]'));
    };
    const onFocusOut = (e) => {
      const el = e.target.closest?.('[data-ed-text][contenteditable]');
      if (el) el.removeAttribute('contenteditable');
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('focusout', onFocusOut);
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('copy', onCopy, true);
    document.addEventListener('contextmenu', onContextMenu, true);
    document.addEventListener('paste', onPaste);
    document.addEventListener('submit', onSubmit, true);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('input', onInput);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('copy', onCopy, true);
      document.removeEventListener('contextmenu', onContextMenu, true);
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
  }, [editing, state.selected, state.device, domVersion]);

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

  /** Salvou sem sair do modo edição: o Cancelar passa a voltar para o que acabou de ser publicado. */
  function updateSnapshot(component, html) {
    snapshotRef.current[component] = html;
  }

  return { applyHtml, restoreSnapshot, updateSnapshot, domVersion };
}
