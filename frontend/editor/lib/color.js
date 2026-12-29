/** Utilitários de cor (contraste WCAG, misturas) usados nas sugestões do editor. */

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Contraste para mostrar (2026-12-20): CORTADO em 1 casa, nunca arredondado para cima — 4,46:1 aparecia "4,5:1" com
 * status vermelho (abaixo do mínimo). Vírgula decimal (pt-BR). Use em todo texto de contraste do editor.
 */
export const ratioText = (ratio) => `${(Math.floor(ratio * 10 + 1e-9) / 10).toFixed(1).replace('.', ',')}:1`;

export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Mistura a cor com outra (amount 0..1 em direção a "to"). */
export function mix(hex, to, amount) {
  const a = hexToRgb(hex);
  const b = hexToRgb(to);
  return rgbToHex(a.map((v, i) => v + (b[i] - v) * amount));
}

function saturation(hex) {
  const c = hexToRgb(hex);
  const max = Math.max(...c);
  return max === 0 ? 0 : (max - Math.min(...c)) / max;
}

/** Cor "de marca" do logo: a primeira cor viva da paleta (ignora branco/preto/cinza). */
export function mainColor(palette) {
  return palette.find((c) => saturation(c) >= 0.25) ?? palette[0];
}

/** Contraste mínimo para o logo se destacar do fundo (WCAG, elementos gráficos). */
export const LOGO_MIN_CONTRAST = 3;

/**
 * 3 variações de uma cor. A direção depende de quão clara a cor é:
 * muito clara => escurece; muito escura => clareia; média => bem claro, claro e escuro.
 */
export function variants(hex) {
  const l = luminance(hex);
  if (l > 0.8) {
    return [
      [mix(hex, '#000000', 0.05), 'Levemente mais escuro'],
      [mix(hex, '#000000', 0.12), 'Mais escuro'],
      [mix(hex, '#000000', 0.25), 'Bem mais escuro'],
    ];
  }
  if (l < 0.03) {
    return [
      [mix(hex, '#ffffff', 0.15), 'Levemente mais claro'],
      [mix(hex, '#ffffff', 0.3), 'Mais claro'],
      [mix(hex, '#ffffff', 0.5), 'Bem mais claro'],
    ];
  }
  return [
    [mix(hex, '#ffffff', 0.88), 'Bem claro'],
    [mix(hex, '#ffffff', 0.6), 'Claro'],
    [mix(hex, '#000000', 0.45), 'Escuro'],
  ];
}

/**
 * Sugestões a partir da paleta do logo: a cor original + 3 variações.
 * Ao escolher um fundo, o contraste ajuda a manter o logo visível.
 */
export function logoSuggestions(palette, { showContrast = true } = {}) {
  if (!palette?.length) return null;
  const main = mainColor(palette);
  const describe = (value, name) => {
    if (!showContrast) return { value, name };
    const ratio = contrast(value, main);
    return { value, name: `${name} · contraste com o logo ${ratioText(ratio)}`, low: ratio < LOGO_MIN_CONTRAST };
  };

  return palette.map((color, i) => ({
    label: `Cor ${i + 1} do logotipo · ${color}`,
    items: [
      { ...describe(color, 'Original'), original: true },
      ...variants(color).map(([v, name]) => describe(v, name)),
    ],
  }));
}

/** Fundo escuro? Mesma regra do PHP (color_is_dark): branco contrasta mais que o grafite. */
export function isDark(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return false;
  return contrast(hex, '#ffffff') > contrast(hex, '#1b1f24');
}
