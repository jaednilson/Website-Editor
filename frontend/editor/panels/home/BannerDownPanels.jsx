import { useState } from 'react';
import { ColorField, Field, RangeField, Segmented, TextField, Toggle } from '../../ui/index.js';
import { contrast } from '../../lib/color.js';
import { colorGroups } from '../../lib/colorGroups.js';

const STATES = [{ value: 'normal', label: 'Normal' }, { value: 'hover', label: 'Hover' }];

function withOverrides(desktop, mobile) {
  return { ...desktop, ...Object.fromEntries(Object.entries(mobile ?? {}).filter(([, value]) => value != null)) };
}

function downSettings(draft, device) {
  const desktop = draft.banner.down;
  if (device !== 'mobile') return { path: 'banner.down', down: desktop };
  const mobile = desktop.mobile;
  return {
    path: 'banner.down.mobile',
    down: {
      ...withOverrides(desktop, mobile),
      shadow: withOverrides(desktop.shadow, mobile?.shadow),
      style: {
        normal: withOverrides(desktop.style.normal, mobile?.style?.normal),
        hover: withOverrides(desktop.style.hover, mobile?.style?.hover),
      },
    },
  };
}

function DownIcon({ model }) {
  return (
    <svg className="site-banner__down-icon" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={model.path} />
    </svg>
  );
}

function getPreviewColors(background, { normal, hover }) {
  const automaticIcon = (bg) => {
    const solid = bg === 'transparent' ? background : bg;
    return contrast(solid, '#ffffff') > contrast(solid, '#1b1f24') ? '#ffffff' : '#1b1f24';
  };
  const normalBg = normal.bg || background;
  const normalColor = normal.color || automaticIcon(normalBg);
  return {
    normal: { bg: normalBg, color: normalColor },
    hover: { bg: hover.bg || normalBg, color: hover.color || (hover.bg ? automaticIcon(hover.bg) : normalColor) },
  };
}

function DownPreview({ background, down, models, state }) {
  const colors = getPreviewColors(background, down.style);
  const model = (state === 'hover' && down.hoverModel) || down.model;
  return (
    <div className="ed-down-preview">
      <span className="ed-down-preview__surface"
        style={{ backgroundColor: background, '--banner-down-size': `${down.size}px` }} aria-hidden="true">
        <span className="site-banner__down" data-down-normal={down.normal} data-down-hover={down.hover}
          data-down-preview-hover={state === 'hover' ? '' : undefined}
          data-down-shadow-off={down.shadow.visible ? undefined : ''}
          style={{
            '--down-bg': colors.normal.bg, '--down-color': colors.normal.color,
            '--down-hover-bg': colors.hover.bg, '--down-hover-color': colors.hover.color,
            '--down-shadow-opacity': `${down.shadow.intensity}%`,
          }}>
          <DownIcon key={`${state}-${down[state]}-${model}`} model={models[model]} />
        </span>
      </span>
      <span>{state === 'hover' ? 'Prévia no hover' : 'Prévia no estado normal'}</span>
    </div>
  );
}

export function BannerDownLinkPanel({ draft, device, update, errors }) {
  const { path, down } = downSettings(draft, device);
  return (
    <TextField label="Destino do Down" value={down.href} error={errors[`${path}.href`]}
      hint="Deixe em branco para ir ao próximo bloco visível. Para trocar o destino, use uma âncora (#services), um caminho (/contact) ou uma URL."
      placeholder="Automático: próximo bloco" maxLength={300}
      onChange={(href) => update(`${path}.href`, href)} />
  );
}

export function BannerDownModelsPanel({ draft, device, update, limits }) {
  const { path, down } = downSettings(draft, device);
  const selected = down.model;
  return (
    <div className="ed-models ed-down-models" role="group" aria-label="Modelos do Down">
      {Object.entries(limits.downModels).map(([id, model]) => (
        <button key={id} type="button" className={`ed-model${selected === id ? ' is-active' : ''}`}
          aria-pressed={selected === id} onClick={() => update(`${path}.model`, id)}>
          <span className="ed-model__preview"><DownIcon model={model} /></span>
          <span className="ed-model__name">{model.label}</span>
        </button>
      ))}
    </div>
  );
}

export function BannerDownStylePanel({ draft, device, site, update, errors, limits }) {
  const [state, setState] = useState('normal');
  const { path, down } = downSettings(draft, device);
  const background = draft.banner.background.color;
  const hover = state === 'hover';
  const modelField = hover ? 'hoverModel' : 'model';
  const style = down.style[state];
  const stylePath = `${path}.style.${state}`;
  const colors = getPreviewColors(background, down.style)[state];
  const groups = colorGroups(site, { showContrast: false });
  return (
    <>
      <Segmented label="Estado do estilo" value={state} options={STATES} onChange={setState} />
      <DownPreview background={background} down={down} models={limits.downModels} state={state} />
      <Field label="Modelo do ícone">
        {(a11y) => (
          <select className="ed-select" value={down[modelField]} {...a11y}
            onChange={(e) => update(`${path}.${modelField}`, e.target.value)}>
            {hover && <option value="">Mesmo do Normal</option>}
            {Object.entries(limits.downModels).map(([id, model]) => <option key={id} value={id}>{model.label}</option>)}
          </select>
        )}
      </Field>
      <ColorField key={`${stylePath}.bg`} label="Fundo" value={style.bg} groups={groups} error={errors[`${stylePath}.bg`]}
        automaticColor={colors.bg === 'transparent' ? undefined : colors.bg}
        specials={[{ value: '', name: hover ? 'Mesmo do Normal' : 'Cor do Banner' }, { value: 'transparent', name: 'Transparente' }]}
        onChange={(bg) => update(`${stylePath}.bg`, bg)} />
      <ColorField key={`${stylePath}.color`} label="Cor do ícone" value={style.color} groups={groups} error={errors[`${stylePath}.color`]}
        automaticColor={colors.color} specials={[{ value: '', name: 'Automático' }]}
        onChange={(color) => update(`${stylePath}.color`, color)} />
    </>
  );
}

export function BannerDownAnimationPanel({ draft, device, update, limits }) {
  const [state, setState] = useState('normal');
  const { path, down } = downSettings(draft, device);
  const label = state === 'normal' ? 'Animação normal' : 'Animação no hover';
  return (
    <>
      <Segmented label="Estado da animação" value={state} options={STATES} onChange={setState} />
      <Field label={label}>
        {(a11y) => (
          <select className="ed-select" value={down[state]} {...a11y}
            onChange={(e) => update(`${path}.${state}`, e.target.value)}>
            {Object.entries(limits.downAnimations[state]).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        )}
      </Field>
      <DownPreview background={draft.banner.background.color} down={down} models={limits.downModels} state={state} />
    </>
  );
}

export function BannerDownSizePanel({ draft, device, update, limits }) {
  const { path, down: { size, shadow } } = downSettings(draft, device);
  return (
    <>
      <RangeField label="Tamanho do Down" unit=" px" min={limits.downSizeMin} max={limits.downSizeMax}
        value={size} onChange={(value) => update(`${path}.size`, value)} />
      <Toggle label="Mostrar sombra da borda" checked={shadow.visible}
        onChange={(visible) => update(`${path}.shadow.visible`, visible)} />
      {shadow.visible && (
        <RangeField label="Intensidade da sombra" unit="%" min={0} max={100} value={shadow.intensity}
          onChange={(intensity) => update(`${path}.shadow.intensity`, intensity)} />
      )}
      <p className="ed-field__hint">O tamanho e a sombra valem para Normal e Hover.</p>
    </>
  );
}
