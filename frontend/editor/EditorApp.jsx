import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { applyCookiePreview } from './lib/cookiePreview.js';
import { createApi } from './lib/api.js';
import { WindowToolCtx } from './shell/WindowTool.jsx';
import { changedComponents, initState, reducer } from './state.js';
import { useEditing } from './useEditing.js';
import AdminBar from './shell/AdminBar.jsx';
import { DeployWindow } from './shell/DeployWindow.jsx';
import { DetachProvider, WindowHost, useDetach } from './shell/DetachedWindow.jsx';
import Toolbar from './shell/Toolbar.jsx';
import Inspector from './shell/Inspector.jsx';
import DragHandle from './shell/DragHandle.jsx';
import { FIXED_LAYOUT_MODELS, LOGO_ON_TOP } from './panels/HeaderModelsPanel.jsx';
import PageGuides from './shell/PageGuides.jsx';
import { changeLabel } from './lib/changeLabel.js';
import { parseSel, selKey } from './lib/headerDom.js';
import { APPLY_KEY, briefingUpdates } from './lib/briefingApply.js';

/** Janela das Configurações do site (engrenagem): componente global "site". */
const SETTINGS = selKey('site', 'settings');

const APPLY_NAMES = { site: 'Idioma do site', header: 'Header', footer: 'Footer', home: 'Home', services: 'Services', contact: 'Contact' };
const APPLY_PATHS = { home: '/', services: '/services', contact: '/contact' };

export default function EditorApp({ boot }) {
  const api = useMemo(() => createApi(boot), [boot]);
  const [state, dispatch] = useReducer(reducer, boot, initState);
  const [inspectedNode, setInspectedNode] = useState(null);
  const { applyHtml, restoreSnapshot, updateSnapshot } = useEditing({ state, dispatch, api, path: boot.path, onInspectNode: setInspectedNode });
  useEffect(() => {
    if (state.mode === 'view') setInspectedNode(null);
  }, [state.mode]);

  const { component, type } = parseSel(state.selected);
  useEffect(() => { applyCookiePreview(); }, []); // olho do Cookie Banner (prévia só do editor)

  // Subir projeto (botão ao lado da engrenagem): só no computador local (boot.deploy).
  const [deployOpen, setDeployOpen] = useState(false);
  // Abrir o Deploy não apaga a seleção: ao fechá-lo, a janela que estava aberta volta (2026-12-08)
  const toggleDeploy = boot.deploy ? () => setDeployOpen((o) => !o) : null;
  // Clicou num elemento (no modo edição) com o Deploy aberto: o Deploy fecha e a janela do elemento aparece
  useEffect(() => {
    if (state.selected) setDeployOpen(false);
  }, [state.selected, state.pick]);
  // Janela de edição aberta: trava a rolagem da página (a janela rola por dentro).
  const windowOpen = (state.mode === 'edit' && Boolean(state.selected)) || deployOpen;
  // (a trava fica em <ScrollLock>: com a janela destacada em outro monitor, o site continua rolando)
  const onDevice = (device) => dispatch({ type: 'device', device });
  const deployWindow = deployOpen && <DeployWindow api={api} companyName={state.draft.header?.logo?.text}
    device={state.device} onDevice={onDevice} onClose={() => setDeployOpen(false)} />;

  // Atualização no componente do elemento selecionado (painéis só veem o próprio componente).
  const updateIn = useCallback((comp) => (path, value) => dispatch({ type: 'update', component: comp, path, value, at: Date.now() }), []);
  const update = useMemo(() => (component ? updateIn(component) : null), [component, updateIn]);

  // "Aplicar no site" do questionário: aplica no RASCUNHO os componentes desta página;
  // os de outras páginas ficam pendentes (só na aba do navegador) até a página ser aberta.
  const applied = useRef(false);
  useEffect(() => {
    if (applied.current) return;
    applied.current = true;
    let data = null;
    try {
      data = JSON.parse(sessionStorage.getItem(APPLY_KEY) ?? 'null');
    } catch {
      sessionStorage.removeItem(APPLY_KEY);
    }
    if (!data?.answers || !Array.isArray(data.pending)) return;
    const here = data.pending.filter((c) => boot.components[c]);
    if (!here.length) return;
    const updates = briefingUpdates(data.answers, boot.components, here);
    const rest = data.pending.filter((c) => !here.includes(c));
    if (rest.length) sessionStorage.setItem(APPLY_KEY, JSON.stringify({ ...data, pending: rest }));
    else sessionStorage.removeItem(APPLY_KEY);
    dispatch({ type: 'edit:start' });
    // Um passo de Ctrl+Z por campo (tempos afastados: não se juntam).
    updates.forEach((u, i) => dispatch({ type: 'update', component: u.component, path: u.path, value: u.value, at: (i + 1) * 5000 }));
    const left = rest.filter((c) => APPLY_PATHS[c]).map((c) => `${APPLY_NAMES[c]} (${APPLY_PATHS[c]})`);
    dispatch({
      type: 'notice',
      notice: {
        type: 'info',
        text: `Questionário aplicado no rascunho (${here.map((c) => APPLY_NAMES[c] ?? c).join(', ')}): confira e clique em Salvar e publicar.`
          + (left.length ? ` Depois abra ${left.join(' e ')} para aplicar o restante.` : ''),
      },
    });
  }, [boot.components]);

  // Mensagem de sucesso some sozinha.
  useEffect(() => {
    if (state.notice?.type !== 'success') return undefined;
    const t = setTimeout(() => dispatch({ type: 'notice', notice: null }), 3500);
    return () => clearTimeout(t);
  }, [state.notice]);

  function cancel() {
    if (state.dirty && !window.confirm('Descartar as alterações não salvas?')) return;
    restoreSnapshot();
    dispatch({ type: 'edit:cancel' });
  }

  async function save() {
    const changed = changedComponents(state);
    if (!changed.length) return;
    dispatch({ type: 'save:start' });
    try {
      const res = await api.save(Object.fromEntries(changed.map((c) => [c, state.draft[c]])), boot.path);
      const saved = {};
      Object.entries(res.components).forEach(([name, { data, html }]) => {
        applyHtml(name, html, false);
        updateSnapshot(name, html);
        saved[name] = data;
      });
      dispatch({ type: 'save:ok', components: saved });
    } catch (err) {
      dispatch({ type: 'save:error', errors: err.errors, message: err.message });
    }
  }

  if (state.mode === 'view') {
    return (
      <>
      <ScrollLock on={windowOpen} />
      {deployWindow}
      <AdminBar user={boot.user} csrf={boot.csrf} logoutUrl={boot.endpoints.logout}
        notice={state.notice} onEdit={() => dispatch({ type: 'edit:start' })}
        onSettings={() => { setDeployOpen(false); dispatch({ type: 'edit:start' }); dispatch({ type: 'select', selected: SETTINGS }); }}
        onDeploy={toggleDeploy} deployOpen={deployOpen} />
      </>
    );
  }

  // Restaurar: o que a janela aberta alterou (nomes para a dica do botão).
  const restoreLabel = state.win?.paths.length
    ? [...new Set(state.win.paths.map((p) => changeLabel(p.component, p.path)))].join(', ')
    : null;

  return (
    <DetachProvider
      onEscape={() => dispatch({ type: 'close' })}
      onUndo={() => dispatch({ type: 'undo' })}
      onBlocked={() => dispatch({ type: 'notice', notice: { type: 'error', text: 'O navegador bloqueou a janela destacada. Permita pop-ups deste site (ícone na barra de endereço) e clique em Destacar de novo.' } })}
    >
      {/* .window_tool (rodapé da janela de edição): Configurações, Deploy e Salvar */}
      <WindowToolCtx.Provider value={{
        onSettings: () => { setDeployOpen(false); dispatch({ type: 'select', selected: state.selected === SETTINGS ? null : SETTINGS }); },
        settingsOpen: state.selected === SETTINGS,
        onDeploy: toggleDeploy, deployOpen,
        onSave: save, dirty: state.dirty, saving: state.saving,
      }}>
      <ScrollLock on={windowOpen} />
      {inspectedNode && <div className="inspector_code-wrap">
        <span className="inspector_code" title="Ctrl+C copia o seletor CSS">
          {inspectedNode.name ?? (inspectedNode.className.trim()
            ? `.${inspectedNode.className.trim().split(/\s+/)[0]}`
            : inspectedNode.id ? `#${inspectedNode.id}` : inspectedNode.tag)}
        </span>
      </div>}
      <PageGuides />
      {/* Posição livre por arraste: elementos do header. */}
      <DragHandle selected={component === 'header' && !FIXED_LAYOUT_MODELS.includes(state.draft.header.model) ? type : null} layout={state.draft.header.layout}
        fixed={state.draft.header.model === LOGO_ON_TOP ? ['logo'] : []}
        onLayout={(layout) => updateIn('header')('layout', layout)} />
      <WindowHost active={windowOpen} editing>
      {!deployOpen && <Inspector
        selected={state.selected}
        tab={state.tab}
        child={state.child}
        restoreLabel={restoreLabel}
        onRestore={() => dispatch({ type: 'restore' })}
        onTab={(tab) => dispatch({ type: 'tab', tab })}
        onChild={(child) => dispatch({ type: 'child', child })}
        device={state.device}
        onDevice={onDevice}
        onClose={() => dispatch({ type: 'close' })}
        draft={component ? state.draft[component] : null}
        site={state.draft}
        update={update}
        api={api}
        errors={(component && state.errors[component]) || {}}
        limits={component ? boot.limits[component] : {}}
        images={boot.images}
        select={(t) => dispatch({ type: 'select', selected: selKey(component, t) })}
        selectIn={(comp, t) => dispatch({ type: 'select', selected: selKey(comp, t) })}
        updateIn={updateIn}
        pagePath={boot.path}
      />}
      {deployWindow}
      </WindowHost>
      <Toolbar dirty={state.dirty} saving={state.saving} notice={state.notice} onCancel={cancel} onSave={save}
        settingsOpen={state.selected === SETTINGS}
        onSettings={() => { setDeployOpen(false); dispatch({ type: 'select', selected: state.selected === SETTINGS ? null : SETTINGS }); }}
        onDeploy={toggleDeploy} deployOpen={deployOpen} />
      </WindowToolCtx.Provider>
    </DetachProvider>
  );
}

/** Janela de edição aberta no site: trava a rolagem da página (a janela rola por dentro). Destacada: não trava. */
function ScrollLock({ on }) {
  const { detached } = useDetach();
  const lock = on && !detached;
  useEffect(() => {
    document.documentElement.classList.toggle('ed-scroll-lock', lock);
    return () => document.documentElement.classList.remove('ed-scroll-lock');
  }, [lock]);
  return null;
}
