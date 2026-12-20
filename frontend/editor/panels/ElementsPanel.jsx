import { Toggle } from '../ui/index.js';

/** Elementos que podem ser colocados no header (mesma lista de HeaderSchema::ITEMS no PHP). */
/** Configurações do header sem lugar próprio no site: só "Editar" (sem liga/desliga). */
const SETTINGS = [
  { id: 'theme', name: 'Tema', desc: 'Cor da barra do navegador no celular', icon: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.9-.7-1.2-.7-2 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.4-4-8-9-8zM7.5 12.5h.01M10 8h.01M15 8h.01' },
  { id: 'favicon', name: 'Favicon', desc: 'Ícone da aba do navegador', icon: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 9h18M6 7h.01' },
];

const ELEMENTS = [
  { id: 'logo', name: 'Logotipo', desc: 'Imagem ou nome da empresa', icon: 'M4 18l5-12 5 12M6 13h6M16 6h4v12h-4' },
  { id: 'nav', name: 'Menu', desc: 'Links para as páginas do site', icon: 'M4 7h16M4 12h16M4 17h16' },
  { id: 'search', name: 'Busca', desc: 'Campo de pesquisa (input search)', icon: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5' },
  { id: 'phone', name: 'Telefone', desc: 'Número com ligação direta no celular', icon: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6v4.4A17 17 0 0 1 3 4h4.4c0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z' },
  { id: 'cta', name: 'CTA Button', desc: 'Botão de ação (ex.: Free Estimate)', icon: 'M4 8h16v8H4zM8 12h8' },
];

/** Elementos Opcionais (2026-12-18). */
const PAGE_ELEMENTS = [
  { id: 'social', name: 'Social Icons', desc: 'Links para as redes sociais', icon: 'M18 8a3 3 0 1 0-2.8-4A3 3 0 0 0 18 8zM6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8.7 16.5l6.6-3M8.7 7.5l6.6 3' },
];

const Icon = ({ d }) => (
  <span className="ed-elements__icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  </span>
);

/**
 * Header › Elementos (2026-12-18): aba filha "Elementos de Página" (group='theme': Tema, Favicon, Logotipo, Menu, Busca,
 * Telefone, CTA Button) e "Elementos Opcionais" (group='page': Social Icons).
 */
export default function ElementsPanel({ draft, update, select, group = 'theme' }) {
  const on = draft.elements;
  const theme = group === 'theme';
  const settings = theme ? SETTINGS : [];
  const elements = theme ? ELEMENTS : PAGE_ELEMENTS;
  const count = Object.values(on).filter(Boolean).length;

  return (
    <>
      {/* .edweb_wrap_info: pai da dica e dos avisos (teste do usuário, 2026-12-20: por enquanto só em Header › Elementos) */}
      <div className="edweb_wrap_info">
        <p className="edweb_hint">
          Clique em Editar para configurar um elemento (o X volta para esta lista). Ligue os que devem aparecer no header; depois de ligar, arraste pela alça ↔ para posicionar.
        </p>
      </div>
      <ul className="ed-elements">
        {settings.map((el) => (
          <li key={el.id} className="ed-elements__item is-on">
            <Icon d={el.icon} />
            <span className="ed-elements__text">
              <strong>{el.name}</strong>
              <span>{el.desc}</span>
            </span>
            <button type="button" className="ed-chip ed-chip--sm" onClick={() => select(el.id)}
              aria-label={`Editar ${el.name}`}>Editar</button>
            <span className="ed-elements__slot" aria-hidden="true" />
          </li>
        ))}
        {elements.map((el) => (
          <li key={el.id} className={`ed-elements__item${on[el.id] ? ' is-on' : ''}`}>
            <Icon d={el.icon} />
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
      {theme && (!on.logo || count === 0) && (
        <div className="edweb_wrap_info">
          {!on.logo && (
            <p className="edweb_warning" role="status">
              {/* Como em Header › Estilo › Imagem de fundo: o problema em <strong>, a explicação depois */}
              <strong>Sem logotipo, o nome da empresa some do topo do site.</strong> Visitantes reconhecem a marca primeiro pelo logo.
            </p>
          )}
          {count === 0 && <p className="edweb_warning" role="status"><strong>Nenhum elemento ligado:</strong> o header ficará vazio.</p>}
        </div>
      )}
    </>
  );
}
