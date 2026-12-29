/** Ícones dos serviços (Serviços › lista única, Sobre, Services). O painel da lista antiga saiu em 2026-12-20 (ServicesItemsPanel). */
export const ICON_NAMES = {
  home: 'Casa', building: 'Prédio', tools: 'Ferramentas', roof: 'Telhado', paint: 'Pintura',
  hammer: 'Martelo', ruler: 'Régua', shield: 'Garantia', truck: 'Entrega', leaf: 'Sustentável',
};

export function ServiceIcon({ path, size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
  );
}

