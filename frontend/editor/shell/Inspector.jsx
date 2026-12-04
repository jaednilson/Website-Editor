import { hasErrorIn, panelOf } from '../panels/index.js';
import { WindowEdit } from '../ui/index.js';

/**
 * Janela de edição (.window_edit) do elemento selecionado ("componente:tipo").
 * Os painéis recebem o conteúdo só do componente deles (draft/update/errors/limits)
 * e o rascunho de todos os componentes em `site` (ex.: cores do logotipo).
 */
export default function Inspector({ selected, tab: tabId, child: childId, undoLabel, onUndo, onTab, onChild, onClose, ...panelProps }) {
  const def = panelOf(selected);
  if (!def) return null;

  const tab = def.tabs.find((t) => t.id === tabId) ?? def.tabs[0];
  const child = tab.children.find((c) => c.id === childId) ?? tab.children[0];
  const { Component } = child;

  // Abas com indicação de erro.
  const tabs = def.tabs.map((t) => ({
    ...t,
    hasError: t.children.some((c) => hasErrorIn(panelProps.errors, c.errorPrefixes)),
    children: t.children.map((c) => ({ ...c, hasError: hasErrorIn(panelProps.errors, c.errorPrefixes) })),
  }));

  return (
    <WindowEdit
      title={def.title}
      tabs={tabs}
      tabId={tab.id}
      childId={child.id}
      onTab={(id) => onTab(id, def.tabs.find((t) => t.id === id).children[0].id)}
      onChild={onChild}
      undoLabel={undoLabel}
      onUndo={onUndo}
      onClose={onClose}
    >
      <Component key={`${selected}-${tab.id}-${child.id}`} {...panelProps} {...(child.props ?? {})} />
    </WindowEdit>
  );
}
