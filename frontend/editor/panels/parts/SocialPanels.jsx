import { useEffect, useRef, useState } from 'react';
import { ColorField, Field, ImageUpload, RangeField, TextField } from '../../ui/index.js';
import { CoresHover } from '../../ui/CoresHover.jsx';
import { Status } from '../../ui/Status.jsx';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
import { colorGroups } from '../../lib/colorGroups.js';
import { contrast, isDark } from '../../lib/color.js';
import { getIn } from '../../lib/path.js';
import { ItemList } from '../about/AboutPagePanels.jsx';

const newNetwork = { network: 'custom', label: '', url: '', image: null, color: '' };
const networkName = (item, networks) => item.label || networks[item.network]?.label || networks.custom.label;

function SocialGlyph({ item, networks, tint = false, hoverTint = false }) {
  const image = item.image?.variants?.at(-1);
  if (image) {
    return (
      <>
        {!tint && <img className={`social_icons__glyph${hoverTint ? ' social_icons__glyph--normal-only' : ''}`} src={image.src} alt="" />}
        {(tint || hoverTint) && (
          <span className={`social_icons__glyph social_icons__glyph--mask${tint ? '' : ' social_icons__glyph--hover-only'}`}
            style={{ '--social-image': `url("${image.src}")` }} />
        )}
      </>
    );
  }
  const icon = networks[item.network] ?? networks.custom;
  return (
    <svg className="social_icons__glyph" viewBox={icon.viewBox ?? '0 0 24 24'} aria-hidden="true"
      width="20" height="20" fill={icon.fill ? 'currentColor' : 'none'}
      stroke={icon.fill ? undefined : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icon.path} />
    </svg>
  );
}

function SocialIconUpload({ item, networks, onChange, ...props }) {
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  return (
    <ImageUpload {...props} preset="social-icon" value={item.image}
      sendLabel="Enviar ícone" replaceLabel="Trocar ícone" removeLabel="Usar ícone padrão"
      emptyPreview={<SocialGlyph item={item} networks={networks} />}
      onChange={(image) => { if (active.current) onChange(image); }} />
  );
}

function SocialLinksPanel({ path, draft, update, errors, limits, api, images }) {
  const { networks, max, labelMax } = limits.social;
  return (
    <>
      <p className="ed-field__hint">Informe o link da rede para publicar o ícone no site.</p>
      <ItemList draft={draft} update={update} errors={errors} path={`${path}.items`} max={max}
        min={0} reorder={false} editLabel initialOpen={-1} noun="rede social" newItem={newNetwork}
        head={(item) => ({
          title: networkName(item, networks),
          thumb: <span className="ed-card-item__thumb ed-social-thumb"><SocialGlyph item={item} networks={networks} /></span>,
        })}>
        {(item, _i, row) => (
          <>
            <Field label="Rede social" classes={{ root: 'edweb_input_select', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' }}>
              {(a11y) => <select className="edweb_select" value={item.network} onChange={(e) => update(`${row}.network`, e.target.value)} {...a11y}>
                {Object.entries(networks).map(([id, network]) => <option key={id} value={id}>{network.label}</option>)}
              </select>}
            </Field>
            <TextField label="Endereço da rede" inputMode="url" maxLength={2048}
              placeholder="https://…" value={item.url} error={errors[`${row}.url`]}
              onChange={(value) => update(`${row}.url`, value)} />
            <TextField label="Nome do ícone (opcional)" value={item.label} maxLength={labelMax}
              hint="Usado no título do link e por leitores de tela."
              onChange={(value) => update(`${row}.label`, value)} />
            <SocialIconUpload item={item} networks={networks} api={api} policy={images['social-icon']}
              error={errors[`${row}.image`]} onChange={(value) => update(`${row}.image`, value)} />
          </>
        )}
      </ItemList>
    </>
  );
}

function SocialRange({ draft, update, limits, path, field, label }) {
  const [min, max] = limits.social.ranges[field];
  const key = `${path}.style.${field}`;
  return <RangeField
    classes={{ root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range' }}
    label={label} min={min} max={max} unit=" px" value={getIn(draft, key)} onChange={(v) => update(key, v)} />;
}

function SocialLivePreview({ social, networks, background, onReorder }) {
  const items = social.items.length ? social.items : [newNetwork];
  const canReorder = social.items.length > 1;
  const IconControl = canReorder ? 'button' : 'span';
  const dragging = useRef(null);
  const [announcement, setAnnouncement] = useState('');
  const style = social.style;
  const dark = isDark(background);

  function move(from, to) {
    if (from === null || from >= social.items.length || to < 0 || to >= social.items.length || to === from) return false;
    const next = social.items.slice();
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onReorder(next);
    setAnnouncement(`${networkName(item, networks)} na posição ${to + 1} de ${next.length}.`);
    return true;
  }

  return (
    <div className="ed-social-preview">
      <div className="ed-social-preview__surface" style={{ backgroundColor: background }}>
        <div className={`social_icons social_icons--${social.model}`} style={{
          '--social-count': items.length,
          '--social-gap': `${style.gap}px`,
          '--social-bg': style.background || undefined,
          '--social-button-bg': style.buttonBackground || undefined,
          '--social-button-hover-bg': style.buttonHoverBackground || undefined,
          '--social-color': style.color || undefined,
          '--social-hover-color': style.hoverColor || undefined,
          '--social-fg': dark ? 'var(--text-on-dark)' : 'var(--color-primary)',
          '--social-hover': dark ? 'color-mix(in srgb, var(--text-on-dark) 14%, transparent)' : 'var(--color-surface)',
        }}>
          <ul className="social_icons__list" aria-label="Prévia da ordem dos ícones">
            {items.map((item, i) => (
              <li key={i}>
                <IconControl className="social_icons__link ed-social-preview__icon"
                  style={{ '--social-icon-color': item.color || undefined }}
                  {...(canReorder && {
                    type: 'button',
                    draggable: true,
                    'aria-label': networkName(item, networks),
                    'aria-keyshortcuts': 'ArrowLeft ArrowRight',
                    title: `${networkName(item, networks)} · Arraste ou use as setas ← →`,
                    onDragStart: (event) => {
                      dragging.current = i;
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', String(i));
                    },
                    onDragEnd: () => { dragging.current = null; },
                    onDragOver: (event) => {
                      if (dragging.current === null) return;
                      event.preventDefault();
                      event.dataTransfer.dropEffect = 'move';
                    },
                    onDrop: (event) => {
                      if (dragging.current === null) return;
                      event.preventDefault();
                      move(dragging.current, i);
                      dragging.current = null;
                    },
                    onKeyDown: (event) => {
                      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
                      if (!direction) return;
                      event.preventDefault();
                      const destination = i + direction;
                      if (move(i, destination)) {
                        event.currentTarget.closest('ul').children[destination].firstElementChild.focus();
                      }
                    },
                  })}>
                  <SocialGlyph item={item} networks={networks} tint={!!(item.color || style.color)} hoverTint={!!style.hoverColor} />
                </IconControl>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <span className="sr-only" role="status">{announcement}</span>
    </div>
  );
}

function SocialIconsPanel(props) {
  const { draft, path, update, errors, site, limits, device, backgroundPath } = props;
  const social = getIn(draft, path);
  const style = social.style;
  const desktopBackground = getIn(draft, backgroundPath);
  const background = (device === 'mobile' && getIn(draft, `${backgroundPath}Mobile`)) || desktopBackground;
  const groups = colorGroups(site, { showContrast: false });
  // Aviso de contraste (2026-12-20): ícone x fundo dele (o botão; sem cor de botão, o fundo do header), por estado.
  // Só com as duas cores conhecidas (hex); Automático depende do modelo e não é conferido. Mínimo 3:1 (ícones, WCAG).
  const HEX = /^#[0-9a-f]{6}$/i;
  const iconRatio = (hover) => {
    const icon = hover ? style.hoverColor : style.color;
    const btn = hover ? style.buttonHoverBackground : style.buttonBackground;
    const under = HEX.test(btn || '') ? btn : background;
    if (!HEX.test(icon || '') || !HEX.test(under || '')) return null;
    return contrast(icon, under);
  };
  const ratioText = (ratio) => `${ratio.toFixed(1).replace('.', ',')}:1`;
  const ratios = ['Normal', 'Hover'].map((state) => ({ state, ratio: iconRatio(state === 'Hover') })).filter((r) => r.ratio !== null);
  // .edweb_wrap_info > .edweb_warning (Normal, Hover): aviso só em Cor do Ícone, mesmo quando é a cor do botão ou do fundo que muda o contraste
  const warnings = path === 'social' && ratios.filter((r) => r.ratio < 3).map(({ state, ratio }) => (
    <p key={state} className="edweb_warning" role="status"><strong>{state}</strong> — Pouco contraste entre o ícone e o fundo ({ratioText(ratio)}). O mínimo recomendado é 3:1.</p>
  ));
  // Sistema de alerta (como Banner › Slider rotativo › Media): bolinha .edweb_status antes do rótulo "Cor do Ícone"
  // (o ícone faz o papel do texto). Vermelha se o Normal ou o Hover reprovar; verde se os conferidos passarem; sem cor conferida, nada.
  const iconTone = path !== 'social' || !ratios.length ? '' : warnings.length ? 'low' : 'ok';
  const iconStatus = <Status tone={iconTone}
    title={ratios.map(({ state, ratio }) => `${state}: contraste ${ratioText(ratio)} (${ratio < 3 ? 'abaixo do' : 'atende o'} mínimo de 3:1)`).join('\n')} />;
  // component (opcional): árvore de componente do ColorField (ex.: "edweb_cores_nohover", docs/doc_estilos.md)
  const colorField = (field, label, automatic, transparent = false, component) => {
    const key = `${path}.style.${field}`;
    const specials = [{ value: '', name: automatic }];
    if (transparent) specials.push({ value: 'transparent', name: 'Transparente' });
    return <ColorField headerPalette={path === 'social'} component={component} label={label} value={style[field]} error={errors[key]} groups={groups}
      specials={specials} onChange={(value) => update(key, value)} />;
  };
  return (
    <>
      <div className="ed-field">
        <span className="ed-field__label">Preview de Ícones</span>
        <SocialLivePreview social={social} networks={limits.social.networks} background={background}
          onReorder={(items) => update(`${path}.items`, items)} />
      </div>
      <SocialRange {...props} field="size" label="Tamanho do Ícone" />
      <SocialRange {...props} field="gap" label="Gap" />
      <SocialRange {...props} field="padding" label="Padding" />
      {/* Cor do Ícone: .edweb_cores_hover, só "Automático" (sem "Do modelo"/"Mesmo do Normal") */}
      <CoresHover warnings={warnings} wrapInfo={path === 'social'} labelBefore={iconStatus} groupedPalette={path === 'social'} headerPalette={path === 'social'} label="Cor do Ícone" groups={groups} specials={[{ value: '', name: 'Automático' }]}
        states={[['color', 'Normal'], ['hoverColor', 'Hover']].map(([field, state]) => ({
          key: field, label: state, value: style[field], error: errors[`${path}.style.${field}`],
          onChange: (value) => update(`${path}.style.${field}`, value),
        }))} />
      {/* Cor dos botões (antes "Fundo Botões"): .edweb_cores_hover, "Auto" + "Transparente" (o CoresPaleta com hover e 2 botões troca "Automático" por "Auto") */}
      <CoresHover groupedPalette={path === 'social'} headerPalette={path === 'social'} label="Cor dos botões" groups={groups}
        specials={[{ value: '', name: 'Automático' }, { value: 'transparent', name: 'Transparente' }]}
        states={[['buttonBackground', 'Normal'], ['buttonHoverBackground', 'Hover']].map(([field, state]) => ({
          key: field, label: state, value: style[field], error: errors[`${path}.style.${field}`],
          onChange: (value) => update(`${path}.style.${field}`, value),
        }))} />
      {/* Cor de Fundo no Header: "Paleta de Cores | Sem hover | Sem Warning" (doc_biblioteca_estilos.md) = ui/CoresPaleta.jsx
          (.edweb_cores_nohover[data-edweb-paleta]); "Automático" + "Transparente" (sem hover é sempre "Automático") */}
      {path === 'social' ? (
        <CoresPaleta label="Cor de Fundo" value={style.background} groups={groups} error={errors[`${path}.style.background`]}
          specials={[{ value: '', name: 'Automático' }, { value: 'transparent', name: 'Transparente' }]}
          onChange={(value) => update(`${path}.style.background`, value)} />
      ) : colorField('background', 'Cor de Fundo', 'Automático', true, 'edweb_cores_nohover')}
    </>
  );
}

function SocialSample({ social, items, model, background, renderItem }) {
  const style = {
    '--social-size': '18px',
    '--social-count': items.length,
    '--social-bg': social.style.background || undefined,
    '--social-color': social.style.color || undefined,
    '--social-fg': isDark(background) ? 'var(--text-on-dark)' : 'var(--text-on-light)',
  };
  return (
    <span className={`social_icons social_icons--${model}`} style={style}>
      <span className="social_icons__list">{items.map(renderItem)}</span>
    </span>
  );
}

function SocialModelsPanel({ draft, path, limits, backgroundPath, socialModelPreview, previewSocialModel, saving }) {
  const social = getIn(draft, path);
  const { networks, preconfigured, models, defaultStyle } = limits.social;
  const sample = { ...social, style: defaultStyle };
  const selected = socialModelPreview ?? social.model;
  const items = social.items.length ? social.items.slice(0, 4) : preconfigured.map((network) => ({ network }));
  const background = getIn(draft, backgroundPath);
  return (
    <>
      {socialModelPreview && <p className="ed-field__hint" role="status">Modelo em prévia. Salve para aplicar ou feche a janela para voltar aos seus ajustes.</p>}
      <div className="ed-models" role="radiogroup" aria-label="Modelo do Social">
        {Object.entries(models).map(([id, name]) => (
          <button type="button" key={id} role="radio" aria-checked={selected === id} disabled={saving}
            className={`ed-model${selected === id ? ' is-active' : ''}`} onClick={() => previewSocialModel(id)}>
            <span className="ed-model__preview ed-social-model" style={{ background }} aria-hidden="true">
              <SocialSample social={sample} items={items} model={id} background={background}
                renderItem={(item, i) => (
                  <span key={i} className="social_icons__link">
                    <SocialGlyph item={item} networks={networks} />
                  </span>
                )} />
            </span>
            <span className="ed-model__name">{name}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Abas do Social para qualquer componente que use SocialIcons no servidor. */
export function socialTabs(path, { backgroundPath = 'background.color', extraStyleTabs = [] } = {}) {
  const props = { path, backgroundPath };
  const item = path.replaceAll('.', '\\.') + '\\.items';
  const links = new RegExp(`^${item}(?:$|\\.\\d+\\.(?:url|image)$)`);
  return [
    {
      id: 'content', label: 'Navegação',
      children: [{ id: 'links', label: 'Redes sociais', Component: SocialLinksPanel, props, errorPrefixes: [links] }],
    },
    {
      id: 'style', label: 'Estilo',
      children: [
        { id: 'size', label: 'Ícones', Component: SocialIconsPanel, props, errorPrefixes: [
          `${path}.style.background`, `${path}.style.buttonBackground`, `${path}.style.buttonHoverBackground`,
          `${path}.style.color`, `${path}.style.hoverColor`,
        ] },
        ...extraStyleTabs,
      ],
    },
    {
      id: 'models', label: 'Modelos',
      children: [{ id: 'pick', label: 'Escolher modelo', Component: SocialModelsPanel, props }],
    },
  ];
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
SocialIconsPanel.deviceAware = true;
