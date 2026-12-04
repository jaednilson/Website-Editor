import { Toggle } from '../ui/index.js';

/** Elementos que podem ser colocados no header (mesma lista de HeaderSchema::ITEMS no PHP). */
const ELEMENTS = [
  { id: 'logo', name: 'Logotipo', desc: 'Imagem ou nome da empresa', icon: 'M4 18l5-12 5 12M6 13h6M16 6h4v12h-4' },
  { id: 'nav', name: 'Menu', desc: 'Links para as páginas do site', icon: 'M4 7h16M4 12h16M4 17h16' },
  { id: 'search', name: 'Busca', desc: 'Campo de pesquisa (input search)', icon: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5' },
  { id: 'phone', name: 'Telefone', desc: 'Número com ligação direta no celular', icon: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6v4.4A17 17 0 0 1 3 4h4.4c0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z' },
  { id: 'cta', name: 'Botão', desc: 'Botão de ação (ex.: Free Estimate)', icon: 'M4 8h16v8H4zM8 12h8' },
];

export default function ElementsPanel({ draft, update, select }) {
  const on = draft.elements;
  const count = Object.values(on).filter(Boolean).length;

  return (
    <>
      <p className="ed-field__hint">
        Ligue os elementos que devem aparecer no header. Depois de ligar, arraste pela alça ↔ para posicionar.
      </p>
      <ul className="ed-elements">
        {ELEMENTS.map((el) => (
          <li key={el.id} className={`ed-elements__item${on[el.id] ? ' is-on' : ''}`}>
            <span className="ed-elements__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={el.icon} />
              </svg>
            </span>
            <span className="ed-elements__text">
              <strong>{el.name}</strong>
              <span>{el.desc}</span>
            </span>
            <button type="button" className="ed-chip ed-chip--sm" onClick={() => select(el.id)}
              aria-label={`Editar ${el.name}`}>Editar</button>
            <Toggle label={<span className="sr-only">{on[el.id] ? `Remover ${el.name}` : `Adicionar ${el.name}`}</span>}
              checked={on[el.id]} onChange={(v) => update(`elements.${el.id}`, v)} />
          </li>
        ))}
      </ul>
      {!on.logo && (
        <p className="ed-warning" role="status">
          Sem logotipo, o nome da empresa some do topo do site. Visitantes reconhecem a marca primeiro pelo logo.
        </p>
      )}
      {count === 0 && <p className="ed-warning" role="status">Nenhum elemento ligado: o header ficará vazio.</p>}
    </>
  );
}
