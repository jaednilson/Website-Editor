import { CssField, RangeField } from '../ui/index.js';

const DEVICES = {
  desktop: { height: 'displayHeight', min: 'logoHeightMin', max: 'logoHeightMax', css: 'logo', label: 'no logotipo, somente no desktop' },
  mobile: { height: 'displayHeightMobile', min: 'logoHeightMobileMin', max: 'logoHeightMobileMax', css: 'logoMobile', label: 'no logotipo, somente no celular' },
};

/** Estilo › Desktop | Mobile do logotipo: altura e CSS personalizado de cada tela. */
export default function LogoStylePanel({ draft, update, errors, limits, device }) {
  const d = DEVICES[device];
  return (
    <>
      <RangeField label="Altura" unit="px" min={limits[d.min]} max={limits[d.max]}
        value={draft.logo[d.height]} onChange={(v) => update(`logo.${d.height}`, v)} />
      {device === 'mobile' && (
        <p className="ed-field__hint">Vale quando o header mostra o menu ☰ (celular e telas estreitas).</p>
      )}

      <h3 className="ed-subtitle">CSS personalizado</h3>
      <CssField selector={d.label} value={draft.css[d.css]} error={errors[`css.${d.css}`]}
        onChange={(v) => update(`css.${d.css}`, v)} />
    </>
  );
}
