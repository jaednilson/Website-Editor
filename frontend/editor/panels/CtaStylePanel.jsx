import ButtonStylePanel from './parts/ButtonStylePanel.jsx';
import { brandFromPalette } from '../lib/brandColors.js';

/** Cores reais do botão de ação (automático = cor do logo, com texto de maior contraste). */
export function ctaColors(draft) {
  const brand = brandFromPalette(draft.logo.image?.palette);
  const headerBg = draft.background.color;
  const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? headerBg : c);
  const n = draft.ctaStyle.normal;
  const h = draft.ctaStyle.hover;
  const normalBg = solid(n.bg, brand.main);
  return {
    normal: { bg: normalBg, color: n.color || brand.on },
    hover: {
      bg: solid(h.bg, n.bg !== '' ? normalBg : brand.hover),
      color: h.color || n.color || brand.on,
    },
  };
}

/** Botão CTA › Estilo › Cores | Bordas | Largura e Texto (section; mesmos parâmetros dos botões do menu). */
export default function CtaStylePanel(props) {
  return <ButtonStylePanel {...props} path="ctaStyle" previewKey="cta" colorsFor={ctaColors} noun="O botão de ação" fitCheck pair headerPalette paletaNova />;
}
