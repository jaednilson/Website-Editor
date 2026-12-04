import ButtonStylePanel from './parts/ButtonStylePanel.jsx';

/** Cores reais do botão de ação (automático = laranja da marca com texto branco). */
function ctaColors(draft) {
  const headerBg = draft.background.color;
  const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? headerBg : c);
  const n = draft.ctaStyle.normal;
  const h = draft.ctaStyle.hover;
  const normalBg = solid(n.bg, '#c2410c');
  return {
    normal: { bg: normalBg, color: n.color || '#ffffff' },
    hover: {
      bg: solid(h.bg, n.bg !== '' ? normalBg : '#9a3412'),
      color: h.color || n.color || '#ffffff',
    },
  };
}

/** Botão de ação › Estilo › Estilo do botão (mesmos parâmetros dos botões do menu). */
export default function CtaStylePanel(props) {
  return <ButtonStylePanel {...props} path="ctaStyle" previewKey="cta" colorsFor={ctaColors} noun="O botão de ação" fitCheck />;
}
