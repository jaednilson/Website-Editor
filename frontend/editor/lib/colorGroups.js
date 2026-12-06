import { logoSuggestions } from './color.js';

export const BRAND_COLORS = ['#ffffff', '#f3f5f8', '#0f2a44', '#1b1f24', '#c2410c'];

/**
 * Sugestões de cor para qualquer seletor de cor do editor:
 * cores do logotipo (+ 3 variações de cada) e cores da marca.
 * @param {object} site rascunho de todos os componentes ({ header, home, ... })
 */
export function colorGroups(site, options) {
  const logo = logoSuggestions(site?.header?.logo?.image?.palette, options);
  const brand = [{ label: 'Cores da marca', items: BRAND_COLORS.map((v) => ({ value: v, name: 'Cor da marca' })) }];
  return logo ? [...logo, ...brand] : brand;
}
