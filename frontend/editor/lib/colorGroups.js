import { contrast, isDark, logoSuggestions, mainColor } from './color.js';

export const BRAND_COLORS = ['#ffffff', '#f3f5f8', '#0f2a44', '#1b1f24', '#c2410c'];

/** Contraste mínimo de texto (WCAG AA, o que o Google PageSpeed › Acessibilidade verifica): 4,5:1 em todo texto. */
export const TEXT_MIN_CONTRAST = 4.5;

const HEX = /^#[0-9a-f]{6}$/i;
const ratioText = (ratio) => `${ratio.toFixed(1).replace('.', ',')}:1`;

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

/**
 * As mesmas sugestões, para cor de TEXTO: cada amostra mostra o contraste com o fundo (background)
 * e fica --low quando fica abaixo de 4,5:1. Sem fundo válido, volta às sugestões normais.
 */
export function textColorGroups(site, background) {
  if (!HEX.test(background || '')) return colorGroups(site);
  return colorGroups(site, { showContrast: false }).map((g) => ({
    ...g,
    items: g.items.map((s) => {
      const ratio = contrast(s.value, background);
      return { ...s, name: `${s.name} · contraste com o fundo ${ratioText(ratio)}`, low: ratio < TEXT_MIN_CONTRAST };
    }),
  }));
}

/** Cor do texto no "Automático" (mesma regra do PHP: branco ou grafite, o de maior contraste). */
export function automaticInk(background) {
  return HEX.test(background || '') ? (isDark(background) ? '#ffffff' : '#1b1f24') : '';
}

/** Cor de fundo padrão do botão (--brand-accent): a cor principal do logo, ou a da marca. */
export function defaultAccent(site) {
  const palette = site?.header?.logo?.image?.palette;
  return palette?.length ? mainColor(palette) : '#c2410c';
}

/**
 * Contraste da cor do texto com o fundo (só informa, não impede salvar): { hint, tone }.
 * tone "low" (vermelho) abaixo de 4,5:1; "ok" (verde) quando atende.
 * color vazio = Automático: usa automaticColor (se não houver, não mostra nada).
 */
export function contrastStatus(color, background, automaticColor = '') {
  const ink = color || automaticColor;
  if (!HEX.test(ink) || !HEX.test(background || '')) return { hint: '', tone: '' };
  const ratio = contrast(ink, background);
  return ratio < TEXT_MIN_CONTRAST
    ? { tone: 'low', hint: `Contraste com o fundo ${ratioText(ratio)}, abaixo de 4,5:1: o Google PageSpeed (Acessibilidade) pode apontar como texto difícil de ler.` }
    : { tone: 'ok', hint: `Contraste com o fundo ${ratioText(ratio)}: atende o mínimo de 4,5:1 (Google PageSpeed).` };
}
