import { useId, useRef } from 'react';
import { Icon } from './Icon.jsx';

/**
 * Padrão da janela de edição de qualquer elemento do site.
 *
 *  .window_edit   janela (título do elemento + desfazer última alteração + fechar)
 *  .abas_mae      abas principais (ex.: Estilo | Conteúdo), alternam entre si
 *  .abas_filhos   abas filhas da aba mãe ativa (ex.: Estilo dos botões | CSS personalizado)
 *  corpo          conteúdo da aba filha ativa
 *
 * tabs: [{ id, label, hasError?, children: [{ id, label, hasError? }] }]
 */
export function WindowEdit({ title, tabs, tabId, childId, onTab, onChild, undoLabel, onUndo, onClose, children }) {
  const id = useId();
  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];
  const child = tab.children.find((c) => c.id === childId) ?? tab.children[0];
  const panelId = `${id}-panel`;

  return (
    <aside className="window_edit" aria-label={`Editar ${title}`}>
      <div className="window_edit__head">
        <h2 className="window_edit__title">{title}</h2>
        <div className="window_edit__actions">
          <button type="button" className="window_edit__btn window_edit__btn--undo" onClick={onUndo} disabled={!undoLabel}
            title={undoLabel ? `Desfazer: ${undoLabel} (Ctrl+Z)` : 'Nada para desfazer'}
            aria-label={undoLabel ? `Desfazer: ${undoLabel}` : 'Desfazer (nada para desfazer)'}>
            <Icon name="undo" size={16} />
            <span>Desfazer</span>
          </button>
          <button type="button" className="window_edit__btn window_edit__btn--close" onClick={onClose}
            title="Fechar janela (Esc)" aria-label="Fechar janela">
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>

      <Abas className="abas_mae" label={`Seções de ${title}`} items={tabs} active={tab.id}
        onSelect={onTab} controls={panelId} idBase={`${id}-mae`} />

      <Abas className="abas_filhos" label={`Opções de ${tab.label}`} items={tab.children} active={child.id}
        onSelect={onChild} controls={panelId} idBase={`${id}-filho`} />

      <div className="window_edit__body" role="tabpanel" id={panelId} aria-labelledby={`${id}-filho-${child.id}`}>
        {children}
      </div>
    </aside>
  );
}

/** Fileira de abas acessível (setas ← → / Home / End). Usada por .abas_mae e .abas_filhos. */
function Abas({ className, label, items, active, onSelect, controls, idBase }) {
  const refs = useRef({});

  const onKeyDown = (e) => {
    const i = items.findIndex((t) => t.id === active);
    const next = {
      ArrowRight: (i + 1) % items.length,
      ArrowLeft: (i - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onSelect(items[next].id);
    refs.current[items[next].id]?.focus();
  };

  return (
    <div className={className} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {items.map((t) => (
        <button
          key={t.id}
          ref={(el) => { refs.current[t.id] = el; }}
          type="button"
          role="tab"
          id={`${idBase}-${t.id}`}
          className={`${className}__tab`}
          aria-selected={t.id === active}
          aria-controls={controls}
          tabIndex={t.id === active ? 0 : -1}
          onClick={() => onSelect(t.id)}
        >
          <span>{t.label}</span>
          {t.hasError && <span className="window_edit__error" title="Há erros aqui" aria-label="(com erro)" />}
        </button>
      ))}
    </div>
  );
}
