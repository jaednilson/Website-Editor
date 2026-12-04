import { Toggle } from '../../ui/index.js';

/** Serviços › Elementos: o que aparece no bloco. */
export default function ServicesElementsPanel({ draft, update, select }) {
  const s = draft.services;
  const items = [
    { id: 'services-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: 'M5 6h14M12 6v13' },
    { id: 'services-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', on: s.subtitleVisible, path: 'services.subtitleVisible', icon: 'M5 9h14M5 14h10' },
    { id: 'services-cards', name: 'Cards', desc: `${s.items.length} serviço(s) com ícone, nome, descrição e link.`, fixed: true, icon: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z' },
  ];

  return (
    <>
      <p className="ed-field__hint">Ligue os elementos do bloco. Os textos também podem ser editados direto na página.</p>
      <ul className="ed-elements">
        {items.map((el) => (
          <li key={el.id} className={`ed-elements__item${el.fixed || el.on ? ' is-on' : ''}`}>
            <span className="ed-elements__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={el.icon} /></svg>
            </span>
            <span className="ed-elements__text"><strong>{el.name}</strong><span>{el.desc}</span></span>
            <button type="button" className="ed-chip ed-chip--sm" onClick={() => select(el.id)}
              disabled={!el.fixed && !el.on} aria-label={`Editar ${el.name}`}>Editar</button>
            {el.fixed ? (
              <span className="ed-elements__fixed">Fixo</span>
            ) : (
              <Toggle label={<span className="sr-only">{el.on ? `Remover ${el.name}` : `Adicionar ${el.name}`}</span>}
                checked={el.on} onChange={(v) => update(el.path, v)} />
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
