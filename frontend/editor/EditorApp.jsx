import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { createApi } from './lib/api.js';
import { changedComponents, initState, reducer } from './state.js';
import { useEditing } from './useEditing.js';
import AdminBar from './shell/AdminBar.jsx';
import Toolbar from './shell/Toolbar.jsx';
import Inspector from './shell/Inspector.jsx';
import DragHandle from './shell/DragHandle.jsx';
import { FIXED_LAYOUT_MODELS } from './panels/HeaderModelsPanel.jsx';
import PageGuides from './shell/PageGuides.jsx';
import { changeLabel } from './lib/changeLabel.js';
import { parseSel, selKey } from './lib/headerDom.js';

export default function EditorApp({ boot }) {
  const api = useMemo(() => createApi(boot), [boot]);
  const [state, dispatch] = useReducer(reducer, boot, initState);
  const { applyHtml, restoreSnapshot } = useEditing({ state, dispatch, api, path: boot.path });

  const { component, type } = parseSel(state.selected);

  // Atualização no componente do elemento selecionado (painéis só veem o próprio componente).
  const updateIn = useCallback((comp) => (path, value) => dispatch({ type: 'update', component: comp, path, value, at: Date.now() }), []);
  const update = useMemo(() => (component ? updateIn(component) : null), [component, updateIn]);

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
        saved[name] = data;
      });
      dispatch({ type: 'save:ok', components: saved });
    } catch (err) {
      dispatch({ type: 'save:error', errors: err.errors, message: err.message });
    }
  }

  if (state.mode === 'view') {
    return (
      <AdminBar user={boot.user} csrf={boot.csrf} logoutUrl={boot.endpoints.logout}
        notice={state.notice} onEdit={() => dispatch({ type: 'edit:start' })} />
    );
  }

  const lastUndo = state.undo[state.undo.length - 1];

  return (
    <>
      <PageGuides />
      {/* Posição livre por arraste: elementos do header. */}
      <DragHandle selected={component === 'header' && !FIXED_LAYOUT_MODELS.includes(state.draft.header.model) ? type : null} layout={state.draft.header.layout}
        onLayout={(layout) => updateIn('header')('layout', layout)} />
      <Inspector
        selected={state.selected}
        tab={state.tab}
        child={state.child}
        undoLabel={lastUndo ? changeLabel(lastUndo.component, lastUndo.path) : null}
        onUndo={() => dispatch({ type: 'undo' })}
        onTab={(tab, child) => dispatch({ type: 'tab', tab, child })}
        onChild={(child) => dispatch({ type: 'child', child })}
        onClose={() => dispatch({ type: 'select', selected: null })}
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
      />
      <Toolbar dirty={state.dirty} saving={state.saving} notice={state.notice} onCancel={cancel} onSave={save} />
    </>
  );
}
