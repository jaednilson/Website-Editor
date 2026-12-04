/**
 * Sistema de cores da marca — espelho de App\Content\BrandColors (PHP).
 * Botões com cor "Automático" usam a cor principal do logotipo; sem logo colorido,
 * a cor de destaque padrão do site.
 */
import { contrast, hexToRgb, luminance, mix } from './color.js';

export const DEFAULT_ACCENT = { main: '#c2410c', hover: '#9a3412', on: '#ffffff', fromLogo: false };
const DARK_TEXT = '#1b1f24';

const saturation = (hex) => {
  const c = hexToRgb(hex);
  const max = Math.max(...c);
  return max === 0 ? 0 : (max - Math.min(...c)) / max;
};

/** { main, hover, on, fromLogo } a partir da paleta do logo (mesma regra do PHP). */
export function brandFromPalette(palette) {
  const colors = (palette ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  if (!colors.length) return DEFAULT_ACCENT;
  let main = colors.find((c) => saturation(c) >= 0.25)?.toLowerCase();
  if (!main) {
    main = [...colors].sort((a, b) => luminance(a) - luminance(b))[0].toLowerCase();
    if (luminance(main) > 0.6) return DEFAULT_ACCENT;
  }
  const on = contrast(main, '#ffffff') >= contrast(main, DARK_TEXT) ? '#ffffff' : DARK_TEXT;
  // Nenhum texto chega a 4.5:1: escurece (ou clareia) o tom do botão até chegar.
  for (let step = 1; step <= 10 && contrast(main, on) < 4.5; step++) {
    main = mix(main, on === '#ffffff' ? '#000000' : '#ffffff', 0.06);
  }
  const hover = luminance(main) < 0.05 ? mix(main, '#ffffff', 0.18) : mix(main, '#000000', 0.18);
  return { main, hover, on, fromLogo: true };
}

/** Cores da marca do site (o logo fica no header). */
export const siteBrand = (site) => brandFromPalette(site?.header?.logo?.image?.palette);

/** Texto do "Automático" nos seletores de cor dos botões. */
export const autoName = (brand, hover = false) =>
  brand.fromLogo ? `${hover ? 'Padrão' : 'Automático'} (cor da logo)` : (hover ? 'Padrão' : 'Automático');
