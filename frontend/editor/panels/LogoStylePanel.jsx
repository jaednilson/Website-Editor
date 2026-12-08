import { CssField } from '../ui/index.js';

const DEVICES = {
  desktop: { height: 'displayHeight', min: 'logoHeightMin', max: 'logoHeightMax', css: 'logo', label: 'no logotipo, somente no desktop' },
  mobile: { height: 'displayHeightMobile', min: 'logoHeightMobileMin', max: 'logoHeightMobileMax', css: 'logoMobile', label: 'no logotipo, somente no celular' },
};

/** Estilo › Desktop | Mobile do logotipo: CSS de cada tela (a Altura fica em Logo image). */
export default function LogoStylePanel({ draft, update, errors, device }) {
  const d = DEVICES[device];
  return (
    <>
      <CssField selector={d.label} value={draft.css[d.css]} error={errors[`css.${d.css}`]}
        onChange={(v) => update(`css.${d.css}`, v)} />
    </>
  );
}
