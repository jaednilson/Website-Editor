/**
 * Janela destacada: a .window_edit sai do site e abre numa janela própria do navegador
 * (para levar a outro monitor). Continua ligada ao site: clicar num elemento troca o conteúdo dela.
 *
 *  - Preferência lembrada (localStorage): depois de destacada, as próximas edições abrem nela.
 *  - Posição e tamanho lembrados; com a permissão "Gerenciamento de janelas" do Chrome,
 *    ela volta direto para o 2º monitor.
 *  - Fechar a janela (ou "Encaixar no site") volta ao normal.
 *  - Ao trocar de página no site, a janela continua aberta e é reaproveitada no próximo clique.
 * A janela é um documento em branco do mesmo site: o React desenha nela por portal
 * (os eventos funcionam lá dentro), com os estilos do editor copiados.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { WindowTool } from './WindowTool.jsx';
import { WindowTitle } from '../ui/WindowTitle.jsx';

const PREF = 'ed-window-detached';
const POS = 'ed-window-pos';
const NAME = 'caseart-window-edit';

const DetachCtx = createContext({ detached: false, toggle: null });
export const useDetach = () => useContext(DetachCtx);

function savedPos() {
  try {
    const p = JSON.parse(localStorage.getItem(POS) || 'null');
    if (p && [p.x, p.y, p.w, p.h].every(Number.isFinite)) return p;
  } catch { /* sem posição salva */ }
  return null;
}

function features() {
  const p = savedPos() ?? {
    w: 600, h: Math.min(900, screen.availHeight - 60),
    x: (screen.availLeft ?? 0) + screen.availWidth - 640, y: (screen.availTop ?? 0) + 40,
  };
  return `popup=yes,width=${Math.round(p.w)},height=${Math.round(p.h)},left=${Math.round(p.x)},top=${Math.round(p.y)}`;
}

/** Monta um documento novo na janela (limpa o que uma página anterior deixou) e copia os estilos. */
function prepare(win) {
  const d = win.document;
  d.open();
  d.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"></head><body class="ed-popup"></body></html>');
  d.close();
  d.title = `Editar · ${document.title}`;
  // Estilos: CSS do editor (link do build ou <style> do Vite em desenvolvimento) e o CSS do site
  // (algumas prévias usam as classes e as cores do site).
  document.querySelectorAll('link[rel="stylesheet"], head style, .site-settings style').forEach((n) => {
    const copy = d.importNode(n, true);
    if (copy.tagName === 'LINK') copy.href = n.href; // endereço completo
    d.head.appendChild(copy);
  });
  const root = d.createElement('div');
  root.id = 'ed-root';
  root.className = 'ed-popup-root';
  d.body.appendChild(root);
  return root;
}

/** Leva a janela para a posição salva no outro monitor (se o Chrome permitir "Gerenciamento de janelas"). */
async function placeOnSavedScreen(win) {
  const p = savedPos();
  if (!p || !('getScreenDetails' in window)) return;
  try {
    const perm = await navigator.permissions.query({ name: 'window-management' });
    if (perm.state !== 'granted') return;
    await window.getScreenDetails();
    win.moveTo(p.x, p.y);
    win.resizeTo(p.w, p.h);
  } catch { /* navegador sem suporte: fica onde abriu */ }
}

export function DetachProvider({ onEscape, onUndo, onBlocked, children }) {
  const [detached, setDetached] = useState(() => localStorage.getItem(PREF) === '1');
  const [root, setRoot] = useState(null);
  const winRef = useRef(null);
  const handlers = useRef({});
  handlers.current = { onEscape, onUndo, onBlocked };

  const dock = useCallback(() => {
    localStorage.removeItem(PREF);
    setDetached(false);
    setRoot(null);
    const w = winRef.current;
    winRef.current = null;
    if (w && !w.closed) w.close();
  }, []);

  /** Abre (ou reaproveita) a janela. Precisa vir de um clique do usuário. */
  const open = useCallback(() => {
    const w = window.open('', NAME, features());
    if (!w) {
      handlers.current.onBlocked?.();
      dock();
      return;
    }
    winRef.current = w;
    const r = prepare(w);
    // No documento (não na window): ao reaproveitar a janela, document.open() limpa os ouvintes antigos.
    w.document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') handlers.current.onEscape?.();
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z'
        && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
        e.preventDefault();
        handlers.current.onUndo?.();
      }
    });
    placeOnSavedScreen(w);
    setRoot(r);
    w.focus();
  }, [dock]);

  // Vigia a janela: fechada pelo usuário → volta ao normal; guarda posição e tamanho.
  useEffect(() => {
    if (!root) return undefined;
    const t = setInterval(() => {
      const w = winRef.current;
      if (!w || w.closed) {
        dock();
        return;
      }
      try {
        localStorage.setItem(POS, JSON.stringify({ x: w.screenX, y: w.screenY, w: w.outerWidth, h: w.outerHeight }));
      } catch { /* armazenamento cheio */ }
    }, 700);
    return () => clearInterval(t);
  }, [root, dock]);

  // Site saindo (troca de página / recarregar): a janela fica aberta com um aviso e é reaproveitada.
  useEffect(() => {
    const leave = () => {
      const w = winRef.current;
      if (w && !w.closed) {
        try {
          w.document.body.innerHTML = '<p class="ed-popup-wait">Carregando o site… clique em um elemento do site para continuar editando aqui.</p>';
        } catch { /* janela já fechada */ }
      }
    };
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, []);

  const toggle = useCallback(() => {
    if (detached) {
      dock();
      return;
    }
    localStorage.setItem(PREF, '1');
    setDetached(true);
    open(); // no clique do botão: o navegador permite abrir
  }, [detached, dock, open]);

  const value = useMemo(() => ({ detached, toggle, root, open }), [detached, toggle, root, open]);
  return <DetachCtx.Provider value={value}>{children}</DetachCtx.Provider>;
}

/**
 * Onde as janelas de edição aparecem:
 *  - Modo edição, encaixada: coluna fixa à direita da página (o site encolhe para a esquerda e continua rolando).
 *    Sem nada selecionado, a coluna mostra um aviso. Em telas estreitas, a janela flutua como antes.
 *  - Destacada: na janela própria (outro monitor).
 * active: há uma janela de edição aberta (elemento selecionado, Subir projeto...). editing: modo edição.
 * overlay: a janela aberta é Configurações do site ou Subir projeto (engrenagem / Deploy da .window_tool).
 * underneath: há um bloco por baixo delas (para onde elas voltam ao fechar).
 * Regra (2026-12-15): só o usuário fecha a .window_edit, pelo X. Entrar no modo edição já abre a tela inicial
 * ("Editar site"); Esc, clique fora, engrenagem ou Deploy nunca fecham: sem bloco por baixo, voltam para ela.
 * onExit (2026-12-16): o X da tela inicial sai do modo edição (o rascunho fica; ver state.js edit:pause).
 */
export function WindowHost({ active, overlay = false, underneath = false, editing = false, onExit = null, children }) {
  const { detached, root, open, toggle } = useDetach();
  // Destacada, mas a janela ainda não existe nesta página: abre no clique que selecionou o elemento.
  useEffect(() => {
    if (detached && active && !root) open();
  }, [detached, active, root, open]);
  // Coluna lateral: abre junto com "Editar site" (com o aviso) e o site abre espaço à direita.
  // Só o X fecha: a coluna some e o site volta à largura toda, até o próximo clique num elemento.
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    if (!active) return;
    if (!overlay) setIntro(false); // bloco aberto: o X dele é que fecha a janela
    else if (!underneath) setIntro(true); // engrenagem / Deploy sem bloco por baixo: ao fechar, volta a tela inicial
  }, [active, overlay, underneath]);
  const sidebar = editing && !detached && (active || intro);
  useEffect(() => {
    document.documentElement.classList.toggle('ed-sidebar', sidebar);
    return () => document.documentElement.classList.remove('ed-sidebar');
  }, [sidebar]);

  if (detached && root) {
    return createPortal(
      active ? children : (
        <div className="ed-popup-empty">
          <strong>Janela de edição</strong>
          <p>Clique em qualquer parte do site para editar aqui.</p>
        </div>
      ),
      root,
    );
  }
  if (detached) return null; // abrindo
  if (!active && sidebar && intro) {
    return (
      <aside className="window_edit window_edit--empty" aria-label="Editar site">
        <div className="window_edit__head">
          <WindowTitle title="Editar site" />
          <div className="window_edit__actions">
            <button type="button" className="window_edit__btn window_edit__btn--detach" onClick={toggle} aria-pressed="false"
              title="Destacar janela (abre numa janela própria para levar a outro monitor)" aria-label="Destacar janela">
              <svg className="ed-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16v16H4zM14 4v16M8 9l3 3-3 3" /></svg>
            </button>
            <button type="button" className="window_edit__btn window_edit__btn--close" onClick={() => (onExit ? onExit() : setIntro(false))}
              title="Fechar e sair do modo edição" aria-label="Fechar e sair do modo edição">
              <svg className="ed-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="ed-popup-empty ed-sidebar-empty">
          <strong>Janela de edição</strong>
          <p>Clique em qualquer parte do site para editar aqui.</p>
        </div>
        <WindowTool />
      </aside>
    );
  }
  return children;
}
