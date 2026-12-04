import { Toggle } from '../../ui/index.js';

/** Banner › Elementos: o que aparece no bloco (título é obrigatório: é o h1 da página). */
export default function BannerElementsPanel({ draft, update, select }) {
  const b = draft.banner;
  const items = [
    { id: 'banner-title', name: 'Título', desc: 'Título principal da página (h1). Sempre visível.', fixed: true },
    { id: 'banner-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', on: b.subtitleVisible, path: 'banner.subtitleVisible' },
    { id: 'banner-button', name: 'Botão', desc: 'Botão de ação (ex.: Get a Free Estimate).', on: b.button.visible, path: 'banner.button.visible' },
  ];

  return (
    <>
      <p className="ed-field__hint">Ligue os elementos que devem aparecer no banner. Os textos também podem ser editados direto na página.</p>
      <ul className="ed-elements">
        {items.map((el) => (
          <li key={el.id} className={`ed-elements__item${el.fixed || el.on ? ' is-on' : ''}`}>
            <span className="ed-elements__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d={el.id === 'banner-button' ? 'M4 8h16v8H4zM8 12h8' : el.id === 'banner-title' ? 'M5 6h14M12 6v13' : 'M5 9h14M5 14h10'} />
              </svg>
            </span>
            <span className="ed-elements__text">
              <strong>{el.name}</strong>
              <span>{el.desc}</span>
            </span>
            <button type="button" className="ed-chip ed-chip--sm" onClick={() => select(el.id)}
              disabled={!el.fixed && !el.on} aria-label={`Editar ${el.name}`}>Editar</button>
            {el.fixed ? (
              <span className="ed-elements__fixed" title="O título é o h1 da página: importante para o Google">Fixo</span>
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
