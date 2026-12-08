import ButtonModelsPanel from '../parts/ButtonModelsPanel.jsx';
import { siteBrand } from '../../lib/brandColors.js';
import { getIn } from '../../lib/path.js';
import { CTA_MODELS } from '../CtaModelsPanel.jsx';

/** Banner › Botão CTA › Modelos: os mesmos 10 modelos do Botão CTA do header. */
export default function BannerCtaModelsPanel({ draft, site, update }) {
  const brand = siteBrand(site);
  const bg = getIn(draft, 'banner.background.color');
  const colorsFor = (d) => {
    const style = getIn(d, 'banner.buttonStyle');
    const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? bg : c);
    const normalBg = solid(style.normal.bg, brand.main);
    return {
      normal: { bg: normalBg, color: style.normal.color || brand.on },
      hover: {
        bg: solid(style.hover.bg, style.normal.bg !== '' ? normalBg : brand.hover),
        color: style.hover.color || style.normal.color || brand.on,
      },
    };
  };
  return (
    <ButtonModelsPanel draft={draft} update={update} path="banner.buttonStyle" models={CTA_MODELS} what="o botão"
      brand={brand} colorsFor={colorsFor} bgColor={bg}
      labels={[getIn(draft, 'banner.button.label') || 'Get a Free Estimate']} ariaLabel="Modelo do Botão CTA do banner" />
  );
}
