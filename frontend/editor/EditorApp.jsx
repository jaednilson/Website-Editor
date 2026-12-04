import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { createApi } from './lib/api.js';
import { initState, reducer } from './state.js';
import { useHeaderEditing } from './useHeaderEditing.js';
import AdminBar from './shell/AdminBar.jsx';
import Toolbar from './shell/Toolbar.jsx';
import Inspector from './shell/Inspector.jsx';
import DragHandle from './shell/DragHandle.jsx';
import PageGuides from './shell/PageGuides.jsx';
import { changeLabel } from './lib/changeLabel.js';

export default function EditorApp({ boot }) {
  const api = useMemo(() => createApi(boot), [boot]);
  const [state, dispatch] = useReducer(reducer, boot, initState);
  const { applyHtml, restoreSnapshot } = useHeaderEditing({ state, dispatch, api, path: boot.path });

  const update = useCallback((path, value) => dispatch({ type: 'update', path, value, at: Date.now() }), []);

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
    dispatch({ type: 'save:start' });
    try {
      const res = await api.saveHeader(state.draft, boot.path);
      applyHtml(res.html, false);
      dispatch({ type: 'save:ok', header: res.header });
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

  return (
    <>
      <PageGuides />
      <DragHandle selected={state.selected} layout={state.draft.layout} onLayout={(layout) => update('layout', layout)} />
      <Inspector
        selected={state.selected}
        tab={state.tab}
        child={state.child}
        undoLabel={state.undo.length ? changeLabel(state.undo[state.undo.length - 1].path) : null}
        onUndo={() => dispatch({ type: 'undo' })}
        onTab={(tab, child) => dispatch({ type: 'tab', tab, child })}
        onChild={(child) => dispatch({ type: 'child', child })}
        onClose={() => dispatch({ type: 'select', selected: null })}
        draft={state.draft}
        update={update}
        api={api}
        errors={state.errors}
        limits={boot.limits}
        images={boot.images}
        select={(type) => dispatch({ type: 'select', selected: type })}
      />
      <Toolbar dirty={state.dirty} saving={state.saving} notice={state.notice} onCancel={cancel} onSave={save} />
    </>
  );
}
