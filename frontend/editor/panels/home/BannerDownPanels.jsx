import { ColorField, Field, RangeField, TextField } from '../../ui/index.js';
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

function DownPreview({ background, down, models, state, caption = null }) {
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
      {caption && <span>{caption}</span>}
    </div>
  );
}

export function BannerDownLinkPanel({ draft, device, update, errors }) {
  const { path, down } = downSettings(draft, device);
  return (
    <TextField label="Destino do Scrow Down" value={down.href} error={errors[`${path}.href`]}
      hint="Deixe em branco para ir ao próximo bloco visível. Para trocar o destino, use uma âncora (#services), um caminho (/contact) ou uma URL."
      placeholder="Automático: próximo bloco" maxLength={300}
      onChange={(href) => update(`${path}.href`, href)} />
  );
}

export function BannerDownModelsPanel({ draft, device, update, limits }) {
  const { path, down } = downSettings(draft, device);
  const selected = down.model;
  return (
    <div className="ed-models ed-down-models" role="group" aria-label="Modelos do Scrow Down">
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

/**
 * Scrow Down › Estilo › Fundo e ícone (2026-12-07): Preview de icone (Normal | Hover) → Modelo do ícone
 * → Tamanho de Scrow Down → Fundo e Cor do ícone com Normal e Hover na mesma linha (como no Menu).
 */
export function BannerDownStylePanel({ draft, device, site, update, errors, limits }) {
  const { path, down } = downSettings(draft, device);
  const background = draft.banner.background.color;
  const colors = getPreviewColors(background, down.style);
  const groups = colorGroups(site, { showContrast: false });
  const pair = (label, render) => (
    <div className="ed-field">
      <span className="ed-field__label">{label}</span>
      <div className="ed-color-pair">{STATES.map(({ value }) => <div key={value}>{render(value)}</div>)}</div>
    </div>
  );
  return (
    <>
      <div className="ed-field">
        <span className="ed-field__label">Preview de icone</span>
        <div className="ed-down-previews">
          <DownPreview background={background} down={down} models={limits.downModels} state="normal" caption="Normal" />
          <DownPreview background={background} down={down} models={limits.downModels} state="hover" caption="Hover" />
        </div>
      </div>
      {pair('Modelo do ícone', (st) => (
        <Field label={st === 'hover' ? 'Hover' : 'Normal'}>
          {(a11y) => (
            <select className="ed-select" value={down[st === 'hover' ? 'hoverModel' : 'model']} {...a11y}
              onChange={(e) => update(`${path}.${st === 'hover' ? 'hoverModel' : 'model'}`, e.target.value)}>
              {st === 'hover' && <option value="">Mesmo do Normal</option>}
              {Object.entries(limits.downModels).map(([id, model]) => <option key={id} value={id}>{model.label}</option>)}
            </select>
          )}
        </Field>
      ))}
      <h3 className="ed-subtitle">Tamanho de Scrow Down</h3>
      <RangeField label="Tamanho" unit=" px" min={limits.downSizeMin} max={limits.downSizeMax}
        value={down.size} onChange={(value) => update(`${path}.size`, value)} />
      {pair('Fundo', (st) => (
        <ColorField label={st === 'hover' ? 'Hover' : 'Normal'} value={down.style[st].bg} groups={groups}
          error={errors[`${path}.style.${st}.bg`]}
          automaticColor={colors[st].bg === 'transparent' ? undefined : colors[st].bg}
          specials={[{ value: '', name: st === 'hover' ? 'Mesmo do Normal' : 'Cor do Banner' }, { value: 'transparent', name: 'Transparente' }]}
          onChange={(bg) => update(`${path}.style.${st}.bg`, bg)} />
      ))}
      {pair('Cor do ícone', (st) => (
        <ColorField label={st === 'hover' ? 'Hover' : 'Normal'} value={down.style[st].color} groups={groups}
          error={errors[`${path}.style.${st}.color`]}
          automaticColor={colors[st].color} specials={[{ value: '', name: 'Automático' }]}
          onChange={(color) => update(`${path}.style.${st}.color`, color)} />
      ))}
      <p className="ed-field__hint">Para ver o Hover no site, passe o mouse sobre o Scrow Down.</p>
    </>
  );
}

/** Scrow Down › Estilo › Animação: Animação normal e, logo abaixo, Animação no hover (com prévia). */
export function BannerDownAnimationPanel({ draft, device, update, limits }) {
  const { path, down } = downSettings(draft, device);
  const background = draft.banner.background.color;
  return (
    <>
      {STATES.map(({ value: st }) => (
        <Field key={st} label={st === 'normal' ? 'Animação normal' : 'Animação no hover'}>
          {(a11y) => (
            <select className="ed-select" value={down[st]} {...a11y}
              onChange={(e) => update(`${path}.${st}`, e.target.value)}>
              {Object.entries(limits.downAnimations[st]).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          )}
        </Field>
      ))}
      <div className="ed-field">
        <span className="ed-field__label">Preview</span>
        <div className="ed-down-previews">
          <DownPreview key={`n-${down.normal}`} background={background} down={down} models={limits.downModels} state="normal" caption="Normal" />
          <DownPreview key={`h-${down.hover}`} background={background} down={down} models={limits.downModels} state="hover" caption="Hover" />
        </div>
      </div>
    </>
  );
}
