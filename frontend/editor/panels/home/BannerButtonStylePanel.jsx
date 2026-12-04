import ButtonStylePanel from '../parts/ButtonStylePanel.jsx';

/** Cores reais do botão do banner (automático = laranja da marca com texto branco). */
function bannerButtonColors(draft) {
  const blockBg = draft.banner.background.color;
  const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? blockBg : c);
  const n = draft.banner.buttonStyle.normal;
  const h = draft.banner.buttonStyle.hover;
  const normalBg = solid(n.bg, '#c2410c');
  return {
    normal: { bg: normalBg, color: n.color || '#ffffff' },
    hover: { bg: solid(h.bg, n.bg !== '' ? normalBg : '#9a3412'), color: h.color || n.color || '#ffffff' },
  };
}

/** Botão do banner › Estilo › Estilo do botão (mesmo componente dos botões do header). */
export default function BannerButtonStylePanel(props) {
  return (
    <ButtonStylePanel {...props} path="banner.buttonStyle" previewKey="banner-button"
      colorsFor={bannerButtonColors} noun="O botão do banner" />
  );
}
