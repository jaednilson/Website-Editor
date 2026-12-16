import ButtonModelsPanel from '../parts/ButtonModelsPanel.jsx';
import { siteBrand } from '../../lib/brandColors.js';
import { getIn } from '../../lib/path.js';
import { CTA_MODELS } from '../CtaModelsPanel.jsx';

/** Banner / Sobre › Botão CTA › Modelos: os mesmos 10 modelos do Botão CTA do header. */
export default function BannerCtaModelsPanel({ draft, site, update, block = 'banner', bgPath = 'banner.background.color', field = 'button' }) {
  const brand = siteBrand(site);
  const bg = getIn(draft, bgPath);
  const colorsFor = (d) => {
    const style = getIn(d, `${block}.${field}Style`);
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
    <ButtonModelsPanel draft={draft} update={update} path={`${block}.${field}Style`} models={CTA_MODELS} what="o botão"
      brand={brand} colorsFor={colorsFor} bgColor={bg}
      labels={[getIn(draft, `${block}.${field}.label`) || 'Botão']} ariaLabel="Modelo do Botão CTA" />
  );
}
