import { useEffect, useState } from 'react';
import { PANELS, subPanelsOf } from '../panels/index.js';
import { Icon, IconButton } from '../ui/index.js';

const hasErrorIn = (errors, prefixes = []) =>
  Object.keys(errors).some((k) => prefixes.some((p) => k === p || k.startsWith(p + '.')));

/** Painel lateral com os campos da área selecionada e seus subpainéis. */
export default function Inspector({ selected, onClose, ...panelProps }) {
  const [subId, setSubId] = useState(null);
  useEffect(() => setSubId(null), [selected]);

  const def = PANELS[selected];
  if (!def) return null;
  const subs = subPanelsOf(def);
  const sub = subs.find((s) => s.id === subId);
  const { Component } = sub ?? def;

  return (
    <aside className="ed-inspector" aria-label={`Editar ${sub ? `${def.title}: ${sub.title}` : def.title}`}>
      <div className="ed-inspector__head">
        {sub ? (
          <div className="ed-inspector__crumb">
            <IconButton icon="back" label={`Voltar para ${def.title}`} onClick={() => setSubId(null)} />
            <div>
              <span className="ed-inspector__parent">{def.title}</span>
              <h2 className="ed-inspector__title">{sub.title}</h2>
            </div>
          </div>
        ) : (
          <h2 className="ed-inspector__title">{def.title}</h2>
        )}
        <IconButton icon="close" label="Fechar painel" onClick={onClose} />
      </div>
      <div className="ed-inspector__body">
        <Component {...panelProps} {...(sub?.props ?? {})} />
        {!sub && subs.length > 0 && (
          <nav className="ed-subnav" aria-label="Mais opções">
            {subs.map((s) => (
              <button key={s.id} type="button" className="ed-subnav__item" onClick={() => setSubId(s.id)}>
                <span>{s.title}</span>
                {hasErrorIn(panelProps.errors, s.errorPrefixes) && <span className="ed-subnav__error" title="Há erros aqui" />}
                <Icon name="next" />
              </button>
            ))}
          </nav>
        )}
      </div>
    </aside>
  );
}
