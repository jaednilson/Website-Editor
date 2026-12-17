import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { closeMobilePreview, isMobilePreviewOpen, openMobilePreview } from './MobilePreview.js';

/**
 * Container arrastável do .ed-status (2026-12-16): pela alça (pontinhos), solta e encosta na borda mais próxima
 * (cima, baixo, esquerda ou direita), na posição onde foi solto ao longo dela. Guardado no navegador.
 * dock = { side: 'top' | 'bottom' | 'left' | 'right', at: 0..1 (posição ao longo da borda) }.
 */
const DOCK_KEY = 'edweb:status-dock';
const GAP = 16;
const loadDock = () => {
  try {
    const d = JSON.parse(localStorage.getItem(DOCK_KEY) ?? 'null');
    if (d && ['top', 'bottom', 'left', 'right'].includes(d.side) && d.at >= 0 && d.at <= 1) return d;
  } catch { /* padrão */ }
  return { side: 'top', at: 1 }; // canto superior direito
};
function dockPosition(dock, w, h) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const along = (size, total) => GAP + dock.at * Math.max(0, total - size - 2 * GAP);
  if (dock.side === 'top') return { left: along(w, vw), top: GAP };
  if (dock.side === 'bottom') return { left: along(w, vw), top: vh - h - GAP };
  // Borda esquerda: ao lado da coluna do editor (.ed-rail), sem cobri-la
  const rail = document.querySelector('.ed-rail')?.getBoundingClientRect();
  if (dock.side === 'left') return { left: rail?.width ? rail.right + 12 : GAP, top: along(h, vh) };
  return { left: vw - w - GAP, top: along(h, vh) };
}
/** Borda mais próxima do centro do container e a posição ao longo dela. */
function nearestDock(left, top, w, h) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const cx = left + w / 2;
  const cy = top + h / 2;
  const dist = { top: cy, bottom: vh - cy, left: cx, right: vw - cx };
  const side = Object.keys(dist).reduce((a, b) => (dist[b] < dist[a] ? b : a));
  const frac = (pos, size, total) => Math.min(1, Math.max(0, (pos - GAP) / Math.max(1, total - size - 2 * GAP)));
  return { side, at: side === 'top' || side === 'bottom' ? frac(left, w, vw) : frac(top, h, vh) };
}
import { RailInfo, RailItem, SideRail } from './SideRail.jsx';

/**
 * .ed-status (2026-12-16): canto superior direito do modo visualização.
 * Bolinha de status: verde = tudo salvo · laranja = alterações não salvas (clique salva) · girando = salvando.
 * Ao lado, "Editar" abre de novo o modo edição com a .window_edit (de onde parou, se houver rascunho).
 * À esquerda, Desfazer (e Ctrl+Z): volta a última alteração do rascunho, um passo por clique.
 * À direita, Configurações do site (engrenagem) e Subir projeto (Deploy; só onde o Deploy existe).
 * Simulador mobile (ícone do celular): abre/fecha o .ed-phone (no modo visualização, navegável como um app).
 * Em 3 colunas × 2 linhas, num container arrastável pela alça, encostado numa das 4 bordas da tela.
 */
function ViewStatus({ dirty, saving, onSave, onEdit, canUndo, onUndo, onSettings, onDeploy, deployOpen }) {
  // Rascunho não salvo fora do modo edição: o navegador avisa antes de sair da página
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  // Ctrl+Z também desfaz no modo visualização
  useEffect(() => {
    if (!canUndo) return undefined;
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !e.target.closest?.('input, textarea, [contenteditable="true"]')) {
        e.preventDefault();
        onUndo();
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [canUndo, onUndo]);
  // Posição: encostado numa das 4 bordas (arrastar pela alça)
  const ref = useRef(null);
  const [dock, setDock] = useState(loadDock);
  const [drag, setDrag] = useState(null); // { left, top } enquanto arrasta
  const place = useCallback(() => {
    const el = ref.current;
    if (!el || drag) return;
    const { left, top } = dockPosition(dock, el.offsetWidth, el.offsetHeight);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [dock, drag]);
  useLayoutEffect(() => {
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [place]);
  function startDrag(e) {
    if (e.button !== 0) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    const grip = e.currentTarget;
    grip.setPointerCapture(e.pointerId);
    setDrag({ left: r.left, top: r.top });
    const move = (ev) => {
      const left = Math.min(Math.max(0, ev.clientX - dx), document.documentElement.clientWidth - r.width);
      const top = Math.min(Math.max(0, ev.clientY - dy), window.innerHeight - r.height);
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    };
    const up = () => {
      grip.removeEventListener('pointermove', move);
      const b = el.getBoundingClientRect();
      const next = nearestDock(b.left, b.top, b.width, b.height);
      try { localStorage.setItem(DOCK_KEY, JSON.stringify(next)); } catch { /* sem armazenamento */ }
      setDrag(null);
      setDock(next);
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up, { once: true });
    grip.addEventListener('pointercancel', up, { once: true });
  }
  function keyMove(e) {
    // Teclado: setas levam o container para a borda daquele lado
    const side = { ArrowUp: 'top', ArrowDown: 'bottom', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    if (!side) return;
    e.preventDefault();
    const next = { side, at: dock.at };
    try { localStorage.setItem(DOCK_KEY, JSON.stringify(next)); } catch { /* sem armazenamento */ }
    setDock(next);
  }
  // Simulador mobile (o mesmo celular do botão Mobile da janela de edição): abre / fecha
  const [phone, setPhone] = useState(isMobilePreviewOpen);
  useEffect(() => {
    const sync = () => setPhone(isMobilePreviewOpen());
    const t = setInterval(sync, 500); // o X do próprio celular também fecha
    return () => clearInterval(t);
  }, []);
  const togglePhone = () => {
    if (isMobilePreviewOpen()) closeMobilePreview();
    else openMobilePreview();
    setPhone(isMobilePreviewOpen());
  };

  const state = saving ? 'saving' : dirty ? 'dirty' : 'saved';
  const label = { saving: 'Salvando…', dirty: 'Alterações não salvas: clique para salvar', saved: 'Tudo salvo: o site está atualizado' }[state];
  return (
    <div ref={ref} className={`ed-status ed-status--${dock.side}${drag ? ' is-dragging' : ''}`} role="group" aria-label="Status do site">
      <button type="button" className="ed-status__grip" onPointerDown={startDrag} onKeyDown={keyMove}
        title="Arrastar (solte perto de uma borda da tela; ou use as setas)" aria-label="Mover os botões para uma borda da tela (setas)">
        <svg viewBox="0 0 24 8" width="24" height="8" aria-hidden="true"><g fill="currentColor"><circle cx="4" cy="2" r="1.4" /><circle cx="12" cy="2" r="1.4" /><circle cx="20" cy="2" r="1.4" /><circle cx="4" cy="6" r="1.4" /><circle cx="12" cy="6" r="1.4" /><circle cx="20" cy="6" r="1.4" /></g></svg>
      </button>
      <button type="button" className="ed-status__btn ed-status__undo" onClick={onUndo} disabled={!canUndo || saving}
        title={canUndo ? 'Desfazer a última alteração (Ctrl+Z)' : 'Nada para desfazer'} aria-label="Desfazer a última alteração">
        <Icon name="undo" size={18} />
      </button>
      <button type="button" className={`ed-status__btn ed-status__dot is-${state}`} onClick={onSave}
        disabled={state !== 'dirty'} title={label} aria-label={label}>
        <Icon name={state === 'saved' ? 'check' : 'save'} size={18} />
      </button>
      <button type="button" className="ed-status__btn ed-status__edit" onClick={onEdit}
        title="Editar site (abre a janela de edição)" aria-label="Editar site">
        <Icon name="edit" size={18} />
      </button>
      <button type="button" className="ed-status__btn ed-status__tool" onClick={onSettings}
        title="Configurações do site (cores, fontes, layout)" aria-label="Configurações do site">
        <Icon name="gear" size={18} />
      </button>
      <button type="button" className={`ed-status__btn ed-status__tool${phone ? ' is-active' : ''}`} onClick={togglePhone}
        aria-pressed={phone} title={phone ? 'Fechar o simulador mobile' : 'Ver no celular (simulador mobile)'} aria-label="Simulador mobile">
        <Icon name="mobile" size={18} />
      </button>
      {onDeploy && (
        <button type="button" className={`ed-status__btn ed-status__tool${deployOpen ? ' is-active' : ''}`} onClick={onDeploy}
          aria-pressed={deployOpen} title="Subir projeto para o host (Deploy)" aria-label="Subir projeto (Deploy)">
          <Icon name="cloudUp" size={18} />
        </button>
      )}
      <span className="ed-status__sr" role="status" aria-live="polite">{label}</span>
    </div>
  );
}

/**
 * Modo visualização (usuário logado): coluna flutuante à esquerda, centralizada na altura —
 * Editar site, Configurações do site, Subir projeto, Briefing, usuário e Sair (ver SideRail).
 */
export default function AdminBar({ user, version, setupUrl, csrf, logoutUrl, notice, onEdit, onSettings, onDeploy, deployOpen, dirty = false, saving = false, onSave, canUndo = false, onUndo }) {
  return (
    <>
      <ViewStatus dirty={dirty} saving={saving} onSave={onSave} onEdit={onEdit} canUndo={canUndo} onUndo={onUndo}
        onSettings={onSettings} onDeploy={onDeploy} deployOpen={deployOpen} />
      <SideRail label="Editor do site">
        <RailItem icon="edit" label="Editar site" onClick={onEdit} primary />
        <RailItem icon="gear" label="Configurações do site" title="Configurações do site (cores, fontes, layout)"
          onClick={onSettings} className="ed-rail__item--gear" />
        {onDeploy && <RailItem icon="cloudUp" label="Subir projeto" title="Subir projeto para o host (cPanel)" onClick={onDeploy} active={deployOpen} />}
        {/* Configuração do projeto (nome, domínio, e-mails, cPanel): só no computador local */}
        {setupUrl && <RailItem icon="tree" label="Configuração do projeto" title="Configuração do projeto (nome, domínio, e-mails, cPanel)" href={setupUrl} />}
        {/* Questionário de briefing → prompt (tela própria) */}
        <RailItem icon="doc" label="Briefing" href="/briefing" />
        <span className="ed-rail__sep" aria-hidden="true" />
        <RailInfo icon="user" label={user} />
        {version && <RailInfo icon="gear" label={`Edweb ${version}`} className="ed-rail__version" />}
        <form method="post" action={logoutUrl} className="ed-rail__form">
          <input type="hidden" name="_csrf" value={csrf} />
          <RailItem icon="logout" label="Sair" type="submit" />
        </form>
      </SideRail>
      {notice && <div className="ed-rail-notice" role="status"><span className={`ed-notice ed-notice--${notice.type}`}>{notice.text}</span></div>}
    </>
  );
}
