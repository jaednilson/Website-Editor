import { useState } from 'react';
import { ColorField, RangeField, TextField } from '../../ui/index.js';
import { contrast } from '../../lib/color.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { EstadosSelect } from '../../ui/EstadosSelect.jsx';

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

const PREVIEW_SIZE = 60; // a prévia é sempre do mesmo tamanho (o range muda só o site)
const sideBySide = (label, render) => (
  <div className="ed-field">
    <span className="ed-field__label">{label}</span>
    <div className="ed-color-pair">{STATES.map(({ value }) => <div key={value}>{render(value)}</div>)}</div>
  </div>
);
const stateName = (st) => (st === 'hover' ? 'Hover' : 'Normal');

/**
 * Prévia interativa: passando o mouse, mostra o Hover (cores, ícone e animação do hover).
 * edweb: árvore do Preview Padrão (.edweb_viewer > .edweb_viewer_wrap > .edweb_viewer_loaded + .edweb_hint);
 *   o botão e o svg mantêm .site-banner__down / .site-banner__down-icon (as animações vêm do CSS do site).
 */
function LivePreview({ background, down, models, edweb = false }) {
  const [hover, setHover] = useState(false);
  const colors = getPreviewColors(background, down.style);
  const model = (hover && down.hoverModel) || down.model;
  const button = (className) => (
    <span className={className} data-down-normal={down.normal} data-down-hover={down.hover}
      data-down-preview-hover={hover ? '' : undefined}
      data-down-shadow-off={down.shadow.visible ? undefined : ''}
      style={{
        '--down-bg': colors.normal.bg, '--down-color': colors.normal.color,
        '--down-hover-bg': colors.hover.bg, '--down-hover-color': colors.hover.color,
        '--down-shadow-opacity': `${down.shadow.intensity}%`,
      }}>
      <DownIcon key={`${hover}-${down.normal}-${down.hover}-${model}`} model={models[model]} />
    </span>
  );
  const legend = hover ? 'Hover' : 'Normal — passe o mouse para ver o Hover';
  if (edweb) {
    return (
      <div className="edweb_viewer">
        <span className="edweb_viewer_wrap" style={{ backgroundColor: background, '--banner-down-size': `${PREVIEW_SIZE}px` }}
          onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-hidden="true">
          {button('edweb_viewer_loaded site-banner__down')}
        </span>
        <p className="edweb_hint">{legend}</p>
      </div>
    );
  }
  return (
    <div className="ed-down-preview ed-down-preview--live">
      <span className="ed-down-preview__surface" style={{ backgroundColor: background, '--banner-down-size': `${PREVIEW_SIZE}px` }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-hidden="true">
        <span className="site-banner__down" data-down-normal={down.normal} data-down-hover={down.hover}
          data-down-preview-hover={hover ? '' : undefined}
          data-down-shadow-off={down.shadow.visible ? undefined : ''}
          style={{
            '--down-bg': colors.normal.bg, '--down-color': colors.normal.color,
            '--down-hover-bg': colors.hover.bg, '--down-hover-color': colors.hover.color,
            '--down-shadow-opacity': `${down.shadow.intensity}%`,
          }}>
          <DownIcon key={`${hover}-${down.normal}-${down.hover}-${model}`} model={models[model]} />
        </span>
      </span>
      <span>{hover ? 'Hover' : 'Normal — passe o mouse para ver o Hover'}</span>
    </div>
  );
}

const TAMANHO_CLASSES = { root: 'edweb_tamanho', label: 'edweb_rotulo', range: 'edweb_range' };

/**
 * Scrow Down › Estilo › Icone SVG: Preview de icone (interativa) → Modelo do ícone → Animação
 * (Normal | Hover na mesma linha) → Tamanho. Tudo dentro do Preview Padrão (.edweb_preview_90px).
 */
export function BannerDownIconPanel({ draft, device, update, limits }) {
  const { path, down } = downSettings(draft, device);
  return (
    <div className="edweb_preview_90px">
      <span className="edweb_rotulo">Preview de icone</span>
      <LivePreview edweb background={draft.banner.background.color} down={down} models={limits.downModels} />
      <EstadosSelect label="Modelo do ícone" render={(st, id) => (
        <select className="edweb_select" id={id} value={down[st === 'hover' ? 'hoverModel' : 'model']}
          onChange={(e) => update(`${path}.${st === 'hover' ? 'hoverModel' : 'model'}`, e.target.value)}>
          {st === 'hover' && <option value="">Mesmo do Normal</option>}
          {Object.entries(limits.downModels).map(([key, model]) => <option key={key} value={key}>{model.label}</option>)}
        </select>
      )} />
      <EstadosSelect label="Animação" render={(st, id) => (
        <select className="edweb_select" id={id} value={down[st]} onChange={(e) => update(`${path}.${st}`, e.target.value)}>
          {Object.entries(limits.downAnimations[st]).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      )} />
      <RangeField classes={TAMANHO_CLASSES} label="Tamanho" unit=" px" min={limits.downSizeMin} max={limits.downSizeMax}
        value={down.size} onChange={(value) => update(`${path}.size`, value)} />
      <p className="edweb_hint">O tamanho vale para o site; a prévia fica sempre em {PREVIEW_SIZE} px.</p>
    </div>
  );
}

/** Scrow Down › Estilo › Cores: Preview (interativa) → Fundo e Cor do ícone, com Normal e Hover na mesma linha. */
export function BannerDownColorsPanel({ draft, device, site, update, errors, limits }) {
  const { path, down } = downSettings(draft, device);
  const colors = getPreviewColors(draft.banner.background.color, down.style);
  const groups = colorGroups(site, { showContrast: false });
  return (
    <>
      <div className="ed-field">
        <span className="ed-field__label">Preview de icone</span>
        <LivePreview background={draft.banner.background.color} down={down} models={limits.downModels} />
      </div>
      {sideBySide('Fundo', (st) => (
        <ColorField label={stateName(st)} value={down.style[st].bg} groups={groups}
          error={errors[`${path}.style.${st}.bg`]}
          automaticColor={colors[st].bg === 'transparent' ? undefined : colors[st].bg}
          specials={[{ value: '', name: st === 'hover' ? 'Mesmo do Normal' : 'Cor do Banner' }, { value: 'transparent', name: 'Transparente' }]}
          onChange={(bg) => update(`${path}.style.${st}.bg`, bg)} />
      ))}
      {sideBySide('Cor do ícone', (st) => (
        <ColorField label={stateName(st)} value={down.style[st].color} groups={groups}
          error={errors[`${path}.style.${st}.color`]}
          automaticColor={colors[st].color} specials={[{ value: '', name: 'Automático' }]}
          onChange={(color) => update(`${path}.style.${st}.color`, color)} />
      ))}
      <p className="ed-field__hint">Para ver o Hover no site, passe o mouse sobre o Scrow Down.</p>
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
BannerDownLinkPanel.deviceAware = true;
BannerDownModelsPanel.deviceAware = true;
BannerDownIconPanel.deviceAware = true;
BannerDownColorsPanel.deviceAware = true;
