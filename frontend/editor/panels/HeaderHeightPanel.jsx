import { Field, RangeField, Segmented } from '../ui/index.js';
import { headerPageModels, updatePageModels } from './headerPageModels.jsx';

// Mesmos limites de HeaderSchema::HEIGHT_MIN / HEIGHT_MAX no PHP (px)
const MIN = 40;
const MAX = 200;
const HEIGHT_SEGMENTED_CLASSES = {
  bar: 'edweb_segmented',
  btn: 'edweb_segmented_btn',
};
const HEIGHT_FIELD_CLASSES = {
  root: 'edweb_botoes_segmentados',
  label: 'edweb_rotulo',
  hint: 'edweb_hint',
};
const HEIGHT_RANGE_CLASSES = {
  root: 'edweb_input_range',
  label: 'edweb_rotulo',
  hint: 'edweb_hint',
  range: 'edweb_range',
};

/**
 * Header › ⚙ › Altura (Desktop | Mobile; antes em Estilo, 2026-12-18): altura da barra do header.
 * Automática = pelo logo (como sempre foi). Personalizada = range em px, nunca menor que o logo + 8 px.
 */
export default function HeaderHeightPanel({ draft, update, device, pagePath }) {
  const mobile = device === 'mobile';
  const key = mobile ? 'heightMobile' : 'height';
  const logo = mobile ? draft.logo.displayHeightMobile : draft.logo.displayHeight;
  const byLogo = mobile ? Math.max(64, logo + 16) : Math.max(72, logo + 24); // a altura automática de hoje
  const floor = logo + 8;
  const global = draft[key] ?? null;
  // Páginas fora da Home (2026-12-16): altura própria em mobilePageModels[página]; Automática = a altura global
  const page = headerPageModels(draft, pagePath);
  const isPage = page.path !== '/';
  const auto = global !== null ? Math.max(global, floor) : byLogo;
  const value = isPage ? (page.local[key] ?? null) : global;
  const custom = value !== null;
  const set = (v) => (isPage ? updatePageModels(page, update, { [key]: v }) : update(key, v));

  const hint = (
    <>
      {isPage && (custom ? 'Altura só desta página. ' : 'Automática: a mesma altura da Home (global). ')}
      {custom
        ? `Nunca fica menor que o logo + 8 px (${floor} px), para o logo não ser cortado.`
        : !isPage && 'Automática: acompanha a altura do logo.'}
      {custom && value < floor && ` Agora: ${floor} px.`}
      {mobile && ' Para ver, use o popup do celular (ícone Mobile).'}
    </>
  );

  return (
    <>
      <Field classes={HEIGHT_FIELD_CLASSES} hint={!custom && hint} label={`Altura do header (${mobile ? 'Mobile' : 'Desktop'})`}>
        {() => (
          <Segmented label="Altura do header" value={custom ? 'custom' : 'auto'}
            onChange={(v) => set(v === 'custom' ? (isPage ? auto : byLogo) : null)}
            classes={HEIGHT_SEGMENTED_CLASSES}
            options={[{ value: 'auto', label: `Automática (${isPage ? auto : byLogo} px)` }, { value: 'custom', label: 'Personalizada' }]} />
        )}
      </Field>
      {custom && (
        <RangeField classes={HEIGHT_RANGE_CLASSES} hint={hint} label="Altura" unit=" px" min={MIN} max={MAX} value={value} onChange={set} />
      )}
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
HeaderHeightPanel.deviceAware = true;
