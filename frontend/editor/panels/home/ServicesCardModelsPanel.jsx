/**
 * Serviços › Cards de serviço › Modelos: 5 modelos de card (mesmos valores de HomeSchema::CARD_MODELS no PHP).
 * O modelo muda só a disposição; fundo, cantos, sombra e cores continuam na aba Estilo / Cores.
 */
const MODELS = [
  { id: 'classic', name: 'Clássico', desc: 'Ícone num quadrado colorido em cima, depois o nome, o texto e o link.' },
  { id: 'side', name: 'Ícone ao lado', desc: 'Ícone redondo à esquerda e o texto à direita. Mais compacto, bom para muitos serviços.' },
  { id: 'centered', name: 'Centralizado', desc: 'Ícone redondo e textos no centro do card. Visual simétrico e leve.' },
  { id: 'topline', name: 'Faixa de destaque', desc: 'Faixa na cor de destaque no topo e ícone sem fundo. O card sobe ao passar o mouse.' },
  { id: 'outline', name: 'Contorno', desc: 'Card sem fundo, só com borda fina, que ganha a cor de destaque ao passar o mouse.' },
];

/** Miniatura do card: ícone + linhas (nome e texto). */
function Mini({ model }) {
  return (
    <span className={`ed-card-mini ed-card-mini--${model}`} aria-hidden="true">
      {[0, 1].map((i) => (
        <span key={i} className="ed-card-mini__card">
          <span className="ed-card-mini__icon" />
          <span className="ed-card-mini__lines"><i /><i /><i /></span>
        </span>
      ))}
    </span>
  );
}

export default function ServicesCardModelsPanel({ draft, update }) {
  const s = draft.services;
  const current = s.cardModel ?? 'classic';
  return (
    <>
      <div className="ed-models" role="radiogroup" aria-label="Modelo dos cards de serviço">
        {MODELS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={current === m.id}
            className={`ed-model${current === m.id ? ' is-active' : ''}`}
            onClick={() => update('services.cardModel', m.id)}>
            <span className="ed-model__preview"><Mini model={m.id} /></span>
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
      {s.cardsVisible === false && (
        <p className="ed-warning" role="status">Os cards estão desligados. Ligue em Serviços › Elementos.</p>
      )}
    </>
  );
}
