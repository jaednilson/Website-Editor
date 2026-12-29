import { useEffect, useRef, useState } from 'react';
import { itemFromClick, requestItem } from './lib/openItem.js';
import { handleCookieClick } from './lib/cookiePreview.js';
import { automaticThemeColor } from './lib/themeColor.js';
import { classesOf, mainClass } from './lib/mainClass.js';
import {

  ROOT_SELECTOR, allRoots, componentOf, disableInline, enableInline, focusAtEnd, makeEditable, getRoot, markSelected,
  replaceComponent, selKey,
} from './lib/headerDom.js';

const PREVIEW_DELAY = 180;

/**
 * Inspector Classes (.inspector_classes, canto inferior esquerdo): botão direito em qualquer parte do editor
 * (site, janelas, barras e o próprio Inspector) mostra 3 classes em botões: pai › própria › filho.
 * Sem pai, mostra a própria e os 2 de baixo; sem filho, os 2 de cima e a própria. Clicar num botão copia a
 * classe; Ctrl+C copia a própria. Elemento sem classe: a própria é a do pai mais próximo que tiver uma.
 */
const STRUCTURAL = ['site-header', 'site-banner-small', 'site-banner', 'site-block', 'site-footer'];
function classNameOf(el) {
  // Estrutura padrão de toda página: .site-header › .site-banner | .site-banner-small › .site-block › .site-footer;
  // fora dela, a classe que identifica o elemento (sem as genéricas, como .container)
  const name = mainClass(el, STRUCTURAL);
  return name ? `.${name}` : null;
}
const classedSelf = (el) => {
  for (let n = el; n && n.nodeType === Node.ELEMENT_NODE; n = n.parentElement) if (classesOf(n).length) return n;
  return null;
};
const classedParent = (el) => (el.parentElement ? classedSelf(el.parentElement) : null);
const classedChild = (el) => {
  for (const n of el.querySelectorAll('*')) if (classesOf(n).length) return n; // primeiro descendente com classe
  return null;
};
/** { name: classe própria, chain: [{ name, self }] (até 3: pai › própria › filho) } */
function inspectChain(start) {
  const self = classedSelf(start);
  if (!self) {
    const name = start.id ? `#${start.id}` : start.tagName.toLowerCase();
    return { name, chain: [{ name, self: true }] };
  }
  const up = [];
  for (let n = classedParent(self); n && up.length < 2; n = classedParent(n)) up.unshift(n);
  const down = [];
  for (let n = classedChild(self); n && down.length < 2; n = classedChild(n)) down.push(n);
  // 3 no total, com a própria no meio sempre que houver pai e filho
  const nUp = down.length ? Math.min(up.length, 1) : Math.min(up.length, 2); // sem filho: os 2 de cima
  const nDown = Math.min(down.length, 2 - nUp);                                // sem pai: os 2 de baixo
  const nodes = [...up.slice(up.length - nUp), self, ...down.slice(0, nDown)];
  return { name: classNameOf(self), chain: nodes.map((n) => ({ name: classNameOf(n), self: n === self })) };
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
export function useEditing({ state, renderDraft, dispatch, api, path, onInspectNode, onCssEdit = null }) {
  // Duplo clique com o botão direito: popup de CSS do elemento (só no npm run dev local)
  const cssEditRef = useRef(onCssEdit);
  cssEditRef.current = onCssEdit;
  const lastContextRef = useRef({ at: 0, el: null });
  const editing = state.mode === 'edit';
  const stateRef = useRef(state);
  stateRef.current = { ...state, draft: renderDraft };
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
    // Voltando com rascunho não salvo (X da .window_edit): a foto continua a do publicado (Cancelar restaura ela)
    if (!stateRef.current.dirty || !Object.keys(snapshotRef.current).length) {
      snapshotRef.current = Object.fromEntries(allRoots().map((r) => [r.dataset.edComponent, r.outerHTML]));
    }
    renderedRef.current = {};
    html.classList.add('ed-editing');
    allRoots().forEach(enableInline);

    // Onde o clique COMEÇOU (2026-12-18): se o elemento se mexe entre apertar e soltar (ex.: card Caseart, que sobe o
    // conteúdo com o texto em edição), o navegador entrega o click ao ancestral comum — vale o elemento apertado.
    let pressed = null;
    const onClick = (e) => {
      const target = pressed?.isConnected && e.target !== pressed && e.target.contains?.(pressed) ? pressed : e.target;
      pressed = null;
      // Cliques no próprio editor (janela, coluna, popup do celular, popups de confirmação fora do #ed-root) não desfazem a seleção
      if (e.target.closest('#ed-root, .ed-phone, .ed-uploading, [aria-modal="true"]')) return;
      // Botões do aviso de cookies (Accept all, Reject all, Salvar, Preferences): só a prévia do editor
      if (handleCookieClick(e, document)) return;
      const component = componentOf(target);
      // Fora dos componentes: nada muda (regra 2026-12-15: só o X fecha a .window_edit)
      if (!component) return;
      if (e.target.closest('a') || target.closest('a')) e.preventDefault();
      const region = target.closest('[data-ed-type]');
      if (region && componentOf(region) === component) {
        // Item de uma lista (2026-12-20, o editor todo): abre a janela na aba da lista, com o item clicado aberto.
        // Texto com janela própria (ex.: Título do card de serviço) continua abrindo a dele.
        const item = region.hasAttribute('data-ed-text') ? null : itemFromClick(target, region);
        dispatch({ type: 'select', selected: selKey(component, region.dataset.edType), list: item?.list });
        if (item) requestItem(item.list, item.index);
      }
    };
    const onInput = (e) => {
      const el = e.target.closest?.('[data-ed-text]');
      const component = el && componentOf(el);
      if (!component) return;
      dispatch({ type: 'update', component, path: el.dataset.edText, value: el.innerText.replace(/ /g, ' ').replace(/\n+$/, ''), rerender: false, at: Date.now() });
    };
    const onKeyDown = (e) => {
      // Ctrl+C sem texto selecionado: copia a classe mostrada no Inspector Classes e avisa "Copiado!"
      const copyShortcut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c';
      if (copyShortcut) copyValueRef.current = '';
      if (copyShortcut && !hasTextSelection(e.target)) {
        const el = inspectedElementRef.current?.isConnected ? inspectedElementRef.current : null;
        if (el) {
          const info = { ...inspectChain(el), copied: Date.now() };
          copyValueRef.current = info.name;
          onInspectNode?.(info);
        }
      }
      const inline = e.target.closest?.('[data-ed-text]');
      if (inline && e.key === 'Enter') {
        e.preventDefault();
        inline.blur();
      }
      if (e.key === 'Escape') dispatch({ type: 'back' }); // volta, nunca fecha (só o X fecha)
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
    // Botão direito em qualquer parte (site, janela de edição, barras, o próprio Inspector): mostra a classe
    const onContextMenu = (e) => {
      e.preventDefault();
      let el = e.target.nodeType === Node.ELEMENT_NODE ? e.target : e.target.parentElement;
      if (!el) return;
      // Espaço vazio de um .container (envoltório de layout, ex.: o que ocupa o header inteiro): vale o pai
      // (clicar no fundo do header mostra o header). Clique no conteúdo de dentro continua mostrando o conteúdo.
      while (el.classList?.contains('container') && el.parentElement && el.parentElement !== document.body) el = el.parentElement;
      inspectedElementRef.current = el;
      onInspectNode?.(inspectChain(el));
      // 2 cliques com o botão direito no mesmo elemento em até 450 ms: abre o popup de CSS (e o HTML do documento)
      const last = lastContextRef.current;
      const now = Date.now();
      lastContextRef.current = { at: now, el };
      if (cssEditRef.current && last.el === el && now - last.at < 450 && !el.closest('.cssview')) {
        lastContextRef.current = { at: 0, el: null };
        cssEditRef.current(classedSelf(el) ?? el);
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
      pressed = e.button === 0 && e.target.nodeType === Node.ELEMENT_NODE ? e.target : null;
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
  const selected = state.settingsReturn ? state.settingsReturn.selected : state.selected;
  useEffect(() => {
    if (editing) markSelected(selected);
  }, [editing, selected, state.device, domVersion]);

  // Prévia ao vivo: para cada componente com mudança estrutural, o PHP renderiza o rascunho.
  // Também no modo visualização (2026-12-16): o Desfazer do .ed-status redesenha a página com o rascunho.
  const timersRef = useRef({});
  useEffect(() => {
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
          if (ctrl.signal.aborted) return;
          if (stateRef.current.versions[component] !== requested) {
            dispatch({ type: 'rerender', component }); // houve edição durante a requisição
            return;
          }
          if (stateRef.current.mode === 'edit') applyHtml(component, res.html, true);
          else if (replaceComponent(component, res.html)) setDomVersion((v) => v + 1);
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
    if (!keepEditing) {
      // HTML publicado ou restaurado tem prioridade sobre uma prévia ainda pendente.
      const pending = timersRef.current[component];
      if (pending) {
        clearTimeout(pending.timer);
        pending.ctrl.abort();
        delete timersRef.current[component];
      }
      delete renderedRef.current[component];
    }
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
