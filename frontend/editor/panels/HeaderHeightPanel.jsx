import { Field, RangeField, Segmented } from '../ui/index.js';

// Mesmos limites de HeaderSchema::HEIGHT_MIN / HEIGHT_MAX no PHP (px)
const MIN = 40;
const MAX = 200;

/**
 * Header › Estilo › Altura (Desktop | Mobile): altura da barra do header.
 * Automática = pelo logo (como sempre foi). Personalizada = range em px, nunca menor que o logo + 8 px.
 */
export default function HeaderHeightPanel({ draft, update, device }) {
  const mobile = device === 'mobile';
  const key = mobile ? 'heightMobile' : 'height';
  const logo = mobile ? draft.logo.displayHeightMobile : draft.logo.displayHeight;
  const auto = mobile ? Math.max(64, logo + 16) : Math.max(72, logo + 24); // a altura automática de hoje
  const value = draft[key];
  const custom = value !== null && value !== undefined;
  const floor = logo + 8;

  return (
    <>
      <Field label={`Altura do header (${mobile ? 'Mobile' : 'Desktop'})`}>
        {() => (
          <Segmented label="Altura do header" value={custom ? 'custom' : 'auto'}
            onChange={(v) => update(key, v === 'custom' ? auto : null)}
            options={[{ value: 'auto', label: `Automática (${auto} px)` }, { value: 'custom', label: 'Personalizada' }]} />
        )}
      </Field>
      {custom && (
        <RangeField label="Altura" unit=" px" min={MIN} max={MAX} value={value} onChange={(v) => update(key, v)} />
      )}
      <p className="ed-field__hint">
        {custom
          ? `Nunca fica menor que o logo + 8 px (${floor} px), para o logo não ser cortado.`
          : 'Automática: acompanha a altura do logo.'}
        {custom && value < floor && ` Agora: ${floor} px.`}
        {mobile && ' Para ver, use o popup do celular (ícone Mobile).'}
      </p>
    </>
  );
}
