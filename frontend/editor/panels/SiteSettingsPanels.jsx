/** Configurações do site (engrenagem): cores, fontes e layout globais. Componente "site". */
import { useEffect, useId, useMemo, useState } from 'react';
import { ColorField, RangeField } from '../ui/index.js';
import { colorGroups } from '../lib/colorGroups.js';
import { contrast, isDark } from '../lib/color.js';
import { siteBrand } from '../lib/brandColors.js';
import { FONT_SAMPLE_CSS, GOOGLE_FONT_PRESETS } from '../lib/googleFontPresets.js';

const MIN_TEXT = 4.5;

/** Campo de cor das Configurações (sugestões: cores do logo + da marca). */
function useSiteColors({ draft, site, update, errors, device }) {
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const desktop = draft.colors;
  const mobile = device === 'mobile';
  const overrides = mobile ? desktop.mobile : null;
  const prefix = mobile ? 'colors.mobile' : 'colors';
  const color = (key) => overrides?.[key] || desktop[key];
  const field = (key, label, hint, specials = [], automatic) => (
    <ColorField key={`${prefix}.${key}`} label={label} hint={hint}
      value={mobile ? overrides?.[key] ?? '' : desktop[key]} groups={groups} error={errors[`${prefix}.${key}`]}
      automaticColor={mobile && !overrides?.[key] ? desktop[key] || automatic : automatic}
      specials={mobile ? [{ value: '', name: 'Usar cor do Desktop' }, ...specials] : specials}
      onChange={(value) => update(`${prefix}.${key}`, value)} />
  );
  return { color, field, mobile };
}

const SITE_WIDE = 'Vale para o dispositivo selecionado. Blocos com cor própria usam a cor definida neles.';

/** Configurações › Cores › Fundo. */
export function SiteBgColorsPanel(props) {
  const { field } = useSiteColors(props);
  return (
    <>
      <p className="ed-field__hint">{SITE_WIDE}</p>
      {field('bg', 'Fundo das páginas')}
      {field('surface', 'Fundo alternativo', 'Seções e cartões cinza-claros.')}
    </>
  );
}

/** Configurações › Cores › Textos (com aviso de contraste sobre o fundo). */
/** Mostra o contraste de uma cor de texto sobre um fundo de exemplo. */
function ContrastNote({ text, bg, label }) {
  const ratio = contrast(text, bg);
  return (
    <p className={ratio < MIN_TEXT ? 'ed-warning' : 'ed-ok'} role="status">
      <span className="ed-text-sample" style={{ color: text, background: bg }}>Aa</span>
      {label}: {ratio.toFixed(1)}:1{' '}
      {ratio < MIN_TEXT ? '— difícil de ler (mínimo 4.5:1).' : '— boa leitura.'}
    </p>
  );
}

/**
 * Configurações › Cores › Textos: duas cores. Cada área do site (blocos, banner, header, footer, cartões,
 * modelos prontos) usa sozinha a cor certa para o seu fundo: escuro → texto claro; claro → texto escuro.
 */
export function SiteTextColorsPanel(props) {
  const { field, color } = useSiteColors(props);
  const darkSample = isDark(color('primary')) ? color('primary') : '#1b1f24';
  return (
    <>
      <p className="ed-recommend">
        Cada bloco, modelo pronto, header e footer escolhe sozinho: <b>fundo claro → texto escuro</b>,
        <b> fundo escuro → texto claro</b>. Não precisa ajustar cor de texto ao trocar de modelo ou de fundo.
      </p>
      {field('text', 'Texto sobre fundo claro', 'Use uma cor escura (ex.: quase preto, azul-marinho, marrom).')}
      <ContrastNote text={color('text')} bg={isDark(color('bg')) ? '#ffffff' : color('bg')} label="Sobre fundo claro" />
      {field('textDark', 'Texto sobre fundo escuro', 'Use uma cor clara (ex.: branco, creme, cinza-claro).')}
      <ContrastNote text={color('textDark')} bg={darkSample} label={isDark(color('primary')) ? 'Sobre a cor principal' : 'Sobre fundo escuro'} />
      <p className="ed-field__hint">
        {SITE_WIDE} Se o fundo das páginas (Cores › Fundo) for escuro, o site inteiro usa o texto sobre fundo escuro.
      </p>
    </>
  );
}

/** Configurações › Cores › Botões (destaque = botões "Automático"; principal = botões secundários). */
export function SiteButtonColorsPanel(props) {
  const { field, color, mobile } = useSiteColors(props);
  const brand = siteBrand(props.site);
  const accent = color('accent');
  const auto = accent === '' || accent === 'auto';
  return (
    <>
      <p className="ed-field__hint">{SITE_WIDE}</p>
      {field('accent', 'Cor dos botões (destaque: botões "Automático", ícones, números)',
        auto ? `Automático: segue a cor do logo (${brand.main}).` : 'Usando a cor escolhida no seletor.',
        [{ value: mobile ? 'auto' : '', name: brand.fromLogo ? 'Automático (cor da logo)' : 'Automático' }], brand.main)}
      {field('primary', 'Cor principal da marca', 'Botões secundários, telefone do header e detalhes.')}
    </>
  );
}

/** Configurações › Fontes: títulos, texto e menu, com prévia do dispositivo selecionado. */
export function SiteFontsPanel({ draft, update, errors, limits, which, device }) {
  const mobile = device === 'mobile';
  const desktop = draft.fonts;
  const fonts = mobile ? desktop.mobile : desktop;
  const path = mobile ? 'fonts.mobile' : 'fonts';
  const key = ['heading', 'menu'].includes(which) ? which : 'body';
  const label = { heading: 'Fonte dos títulos', body: 'Fonte do texto', menu: 'Fonte do menu' }[key];
  const sample = { heading: 'Título Aa', body: 'Texto do site Aa', menu: 'Home · Services' }[key];
  const familyKey = `${key}Family`;
  const family = fonts[key] === 'google' ? fonts[familyKey] : '';
  const desktopName = desktop[key] === 'google' ? desktop[familyKey]
    : desktop[key] === 'same' ? 'Igual ao texto' : limits.fonts[desktop[key]]?.name;
  const desktopSame = mobile && desktop[key] === 'same';

  function selectFamily(name) {
    update(`${path}.${familyKey}`, name);
    if (fonts[key] !== 'google') update(`${path}.${key}`, 'google');
  }

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.edFontDevice = mobile ? 'mobile' : 'desktop';
    return () => { delete html.dataset.edFontDevice; };
  }, [mobile]);

  return (
    <>
      <p className="ed-field__hint">
        {mobile ? 'Prévia Mobile. Laranja claro indica a fonte selecionada no Desktop.' : 'Prévia Desktop.'}
      </p>
      <div className="ed-field">
        <span className="ed-field__label">{label}</span>
        <style>{FONT_SAMPLE_CSS}</style>
        <div className="ed-fonts" role="radiogroup" aria-label={label}>
          {mobile && (
            <button type="button" role="radio" aria-checked={fonts[key] === 'desktop'}
              className={`ed-fonts__item ed-fonts__inherit${fonts[key] === 'desktop' ? ' is-active' : ''}`}
              onClick={() => update(`${path}.${key}`, 'desktop')}>
              <span className="ed-fonts__sample">Usar fonte do Desktop</span>
              <span className="ed-fonts__desktop">Desktop: {desktopName}</span>
            </button>
          )}
          {key === 'menu' && (
            <button type="button" role="radio" aria-checked={fonts[key] === 'same'}
              className={`ed-fonts__item${desktopSame ? ' is-desktop' : ''}${fonts[key] === 'same' ? ' is-active' : ''}`}
              onClick={() => update(`${path}.${key}`, 'same')}>
              <span className="ed-fonts__sample" style={{ fontFamily: 'var(--font-sans)' }}>{sample}</span>
              <span className="ed-fonts__name">Igual ao texto</span>
              {desktopSame && <span className="ed-fonts__desktop">Desktop</span>}
            </button>
          )}
          {GOOGLE_FONT_PRESETS.map((font) => {
            const isDesktop = mobile && desktop[key] === 'google' && desktopName === font.name;
            const active = family === font.name;
            return (
              <button key={font.name} type="button" role="radio" aria-checked={active}
                className={`ed-fonts__item${isDesktop ? ' is-desktop' : ''}${active ? ' is-active' : ''}`}
                onClick={() => selectFamily(font.name)}>
                <span className="ed-fonts__sample" style={{ fontFamily: font.sampleFamily, fontWeight: font.weight }}>{sample}</span>
                <span className="ed-fonts__name">{font.name}</span>
                {isDesktop && <span className="ed-fonts__desktop">Desktop</span>}
              </button>
            );
          })}
        </div>
      </div>
      <GoogleFont key={`${path}.${key}.${family}`} family={family}
        error={errors[`${path}.${familyKey}`]} onSelect={selectFamily} />
      {key === 'body' && <>
        <RangeField label="Tamanho base do texto" unit="px" min={limits.baseSizeMin} max={limits.baseSizeMax}
          value={desktop.baseSize} onChange={(v) => update('fonts.baseSize', v)} />
        <p className="ed-field__hint">O tamanho base vale para Desktop e Mobile. Recomendado: 16 px.</p>
      </>}
    </>
  );
}

/** Outra fonte do Google Fonts, informada pelo nome exato. */
function GoogleFont({ family, error, onSelect }) {
  const id = useId();
  const [typedName, setTypedName] = useState(null);
  const name = typedName ?? family;
  const apply = () => {
    if (!name.trim()) return;
    onSelect(name.trim());
    setTypedName(null);
  };

  return (
    <div className={`ed-gfont${family ? ' is-active' : ''}`}>
      <label className="ed-field__label" htmlFor={id}>Ou uma fonte do Google Fonts</label>
      <div className="ed-gfont__row">
        <input id={id} className="ed-input" placeholder="Ex.: Montserrat" value={name}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => setTypedName(e.target.value)} onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            apply();
          }} />
        <button type="button" className="ed-btn ed-btn--secondary" onClick={apply} disabled={!name.trim()}>Aplicar</button>
      </div>
      {error && <p id={`${id}-error`} className="ed-field__error" role="alert">{error}</p>}
      {family && !error && (
        <p className="ed-ok" style={{ fontFamily: `"${family}"` }}>
          Usando {family} (Google Fonts, entregue pelo próprio site).
        </p>
      )}
      <p className="ed-field__hint">Nome exato como em fonts.google.com.</p>
    </div>
  );
}

/** Configurações › Layout: largura máxima do conteúdo. */
// Transição do hover (## Input Select): chaves de SiteSchema::HOVER_TIMES
const HOVER_OPTIONS = [['none', 'Sem transição (instantânea)'], ['fast', 'Rápida (0,15 s)'], ['smooth', 'Suave (0,3 s)'], ['slow', 'Lenta (0,5 s)'], ['silk', 'Extra suave (0,8 s)']];
// Efeitos de hover (## Input Select): chaves de SiteSchema::HOVER_EFFECTS
const HOVER_FX = [['none', 'Nenhum'], ['fade', 'Esmaecimento'], ['lift', 'Elevar'], ['grow', 'Aumentar'], ['shrink', 'Encolher'], ['glow', 'Brilho'],
  ['ring', 'Contorno'], ['tilt', 'Inclinar'], ['slide', 'Deslizar'], ['pulse', 'Pulsar'], ['wobble', 'Balançar']];

/** Ícone Engrenagem › Site Config (2026-12-18): largura máxima do conteúdo + transição do hover. */
export function SiteLayoutPanel({ draft, update, limits }) {
  const hoverId = useId();
  const fxId = useId();
  return (
    <>
      <RangeField label="Largura máxima do conteúdo" unit="px" min={limits.containerMin} max={limits.containerMax} step={20}
        value={draft.layout.container} onChange={(v) => update('layout.container', v)} />
      <p className="ed-field__hint">
        Até onde textos e blocos se estendem em telas grandes (as linhas tracejadas do editor). Os fundos dos blocos continuam de ponta a ponta. Recomendado: 1200 px.
      </p>
      <div className="edweb_input_select">
        <label className="edweb_rotulo" htmlFor={hoverId}>Transição do hover</label>
        <select className="edweb_select" id={hoverId} value={draft.layout.hover ?? 'fast'} onChange={(e) => update('layout.hover', e.target.value)}>
          {HOVER_OPTIONS.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
        </select>
        <p className="edweb_hint">Velocidade da troca de cor (e do efeito) ao passar o mouse nos botões, no menu e nos itens do rodapé.</p>
      </div>
      <div className="edweb_input_select">
        <label className="edweb_rotulo" htmlFor={fxId}>Efeitos de hover</label>
        <select className="edweb_select" id={fxId} value={draft.layout.hoverFx ?? 'none'} onChange={(e) => update('layout.hoverFx', e.target.value)}>
          {HOVER_FX.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
        </select>
        <p className="edweb_hint">Animação dos botões e dos links do menu ao passar o mouse, no site inteiro. Passe o mouse num botão para ver.</p>
      </div>
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
SiteFontsPanel.deviceAware = true;

/**
 * Estilo › Fontes / Cores (2026-12-18): as opções de antes (Título | Texto | Menu; Fundo | Textos | Botões) num
 * ## Input Select no topo; abre na primeira opção com erro.
 */
function GroupPanel({ options, label, ...props }) {
  const id = useId();
  const withError = options.find((o) => Object.keys(props.errors ?? {}).some((k) => o.errors.some((p) => k.startsWith(p))));
  const [key, setKey] = useState((withError ?? options[0]).id);
  const opt = options.find((o) => o.id === key) ?? options[0];
  const { Component } = opt;
  return (
    <>
      <div className="edweb_input_select">
        <label className="edweb_rotulo" htmlFor={id}>{label}</label>
        <select className="edweb_select" id={id} value={opt.id} onChange={(e) => setKey(e.target.value)}>
          {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </div>
      <Component key={opt.id} {...props} {...(opt.props ?? {})} />
    </>
  );
}
const FONT_OPTIONS = [['heading', 'Título'], ['body', 'Texto'], ['menu', 'Menu']].map(([which, label]) => ({
  id: which, label, Component: SiteFontsPanel, props: { which }, errors: [`fonts.${which}`, `fonts.mobile.${which}`, ...(which === 'body' ? ['fonts.baseSize'] : [])],
}));
const COLOR_OPTIONS = [
  { id: 'bg', label: 'Fundo', Component: SiteBgColorsPanel, errors: ['colors.bg', 'colors.surface', 'colors.mobile.bg', 'colors.mobile.surface'] },
  { id: 'text', label: 'Textos', Component: SiteTextColorsPanel, errors: ['colors.text', 'colors.textDark', 'colors.mobile.text', 'colors.mobile.textDark'] },
  { id: 'buttons', label: 'Botões', Component: SiteButtonColorsPanel, errors: ['colors.accent', 'colors.primary', 'colors.mobile.accent', 'colors.mobile.primary'] },
];
export function SiteFontsGroupPanel(props) { return <GroupPanel {...props} label="Fonte de" options={FONT_OPTIONS} />; }
export function SiteColorsGroupPanel(props) { return <GroupPanel {...props} label="Cores de" options={COLOR_OPTIONS} />; }
SiteFontsGroupPanel.deviceAware = true;
SiteColorsGroupPanel.deviceAware = true;

