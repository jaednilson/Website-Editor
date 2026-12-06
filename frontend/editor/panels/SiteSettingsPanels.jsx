/** Configurações do site (engrenagem): cores, fontes e layout globais. Componente "site". */
import { useMemo, useState } from 'react';
import { ColorField, Field, RangeField } from '../ui/index.js';
import { colorGroups } from '../lib/colorGroups.js';
import { contrast } from '../lib/color.js';
import { siteBrand } from '../lib/brandColors.js';

const MIN_TEXT = 4.5;

/** Campo de cor das Configurações (sugestões: cores do logo + da marca). */
function useColorField({ draft, site, update, errors }) {
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const c = draft.colors;
  return (key, label, hint, specials) => (
    <ColorField label={label} hint={hint} value={c[key]} groups={groups} error={errors[`colors.${key}`]}
      specials={specials} onChange={(v) => update(`colors.${key}`, v)} />
  );
}

const SITE_WIDE = 'Vale para o site inteiro. Blocos com cor própria continuam com a cor escolhida neles.';

/** Configurações › Cores › Fundo. */
export function SiteBgColorsPanel(props) {
  const field = useColorField(props);
  return (
    <>
      <p className="ed-field__hint">{SITE_WIDE}</p>
      {field('bg', 'Fundo das páginas')}
      {field('surface', 'Fundo alternativo', 'Seções e cartões cinza-claros.')}
    </>
  );
}

/** Configurações › Cores › Textos (com aviso de contraste sobre o fundo). */
export function SiteTextColorsPanel(props) {
  const field = useColorField(props);
  const c = props.draft.colors;
  const ratio = contrast(c.text, c.bg);
  return (
    <>
      <p className="ed-field__hint">{SITE_WIDE}</p>
      {field('text', 'Cor do texto')}
      <p className={ratio < MIN_TEXT ? 'ed-warning' : 'ed-ok'} role="status">
        Contraste texto/fundo: {ratio.toFixed(1)}:1{' '}
        {ratio < MIN_TEXT ? '— difícil de ler; o Google reduz a nota de Acessibilidade (mínimo 4.5:1).' : '— boa leitura.'}
      </p>
    </>
  );
}

/** Configurações › Cores › Botões (destaque = botões "Automático"; principal = botões secundários). */
export function SiteButtonColorsPanel(props) {
  const field = useColorField(props);
  const c = props.draft.colors;
  const brand = siteBrand(props.site);
  return (
    <>
      <p className="ed-field__hint">{SITE_WIDE}</p>
      {field('accent', 'Cor dos botões (destaque: botões "Automático", ícones, números)',
        c.accent ? 'Escolhida à mão: vale mais que a cor do logo.' : `Automático: segue a cor do logo (${brand.main}).`,
        [{ value: '', name: brand.fromLogo ? 'Automático (cor da logo)' : 'Automático' }])}
      {field('primary', 'Cor principal da marca', 'Botões secundários, telefone do header e detalhes.')}
    </>
  );
}

/** Configurações › Fontes: uma aba para títulos e outra para texto. */
export function SiteFontsPanel({ draft, update, errors, limits, which }) {
  const f = draft.fonts;
  const key = ['heading', 'menu'].includes(which) ? which : 'body';
  const label = { heading: 'Fonte dos títulos', body: 'Fonte do texto', menu: 'Fonte do menu' }[key];
  const sample = { heading: 'Título Aa', body: 'Texto do site Aa', menu: 'Home · Services' }[key];
  // Menu: primeira opção "Igual ao texto" (segue a fonte do texto, inclusive do Google)
  const options = key === 'menu'
    ? [['same', { name: 'Igual ao texto', stack: 'inherit' }], ...Object.entries(limits.fonts)]
    : Object.entries(limits.fonts);
  const pick = () => (
    <Field label={label}>
      {() => (
        <div className="ed-fonts" role="radiogroup" aria-label={label}>
          {options.map(([id, font]) => (
            <button key={id} type="button" role="radio" aria-checked={f[key] === id}
              className={`ed-fonts__item${f[key] === id ? ' is-active' : ''}`} onClick={() => update(`fonts.${key}`, id)}>
              <span className="ed-fonts__sample" style={{ fontFamily: font.stack }}>{sample}</span>
              <span className="ed-fonts__name">{font.name}</span>
            </button>
          ))}
        </div>
      )}
    </Field>
  );
  return (
    <>
      <p className="ed-recommend" role="status">
        Fontes do sistema: nada é baixado. Fonte do Google Fonts: o servidor baixa uma vez e o próprio site entrega (o visitante não acessa o Google), com o texto aparecendo na hora.
      </p>
      {pick()}
      <GoogleFont fonts={f} which={key} update={update} errors={errors} />
      {key === 'body' && <>
        <RangeField label="Tamanho base do texto" unit="px" min={limits.baseSizeMin} max={limits.baseSizeMax}
          value={f.baseSize} onChange={(v) => update('fonts.baseSize', v)} />
        <p className="ed-field__hint">Tudo no site acompanha este tamanho, de forma proporcional. Recomendado: 16 px.</p>
      </>}
    </>
  );
}

/** Fonte do Google Fonts (nome exato, ex.: Montserrat, Playfair Display) — aplicada ao clicar. */
function GoogleFont({ fonts, which, update, errors }) {
  const active = fonts[which] === 'google';
  const [name, setName] = useState(fonts[`${which}Family`] ?? '');
  const error = errors[`fonts.${which}Family`];
  const apply = () => {
    if (!name.trim()) return;
    update(`fonts.${which}Family`, name.trim());
    update(`fonts.${which}`, 'google');
  };
  return (
    <div className={`ed-gfont${active ? ' is-active' : ''}`}>
      <label className="ed-field__label" htmlFor={`gfont-${which}`}>Ou uma fonte do Google Fonts</label>
      <div className="ed-gfont__row">
        <input id={`gfont-${which}`} className="ed-input" placeholder="Ex.: Montserrat" value={name}
          onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply()} />
        <button type="button" className="ed-btn ed-btn--secondary" onClick={apply} disabled={!name.trim()}>Aplicar</button>
      </div>
      {error && <p className="ed-field__error">{error}</p>}
      {active && !error && (
        <p className="ed-ok" style={{ fontFamily: `"${fonts[`${which}Family`]}"` }}>
          Usando {fonts[`${which}Family`]} (Google Fonts, entregue pelo próprio site).
        </p>
      )}
      <p className="ed-field__hint">Nome exato como em fonts.google.com. Para voltar, escolha uma fonte do sistema acima.</p>
    </div>
  );
}

/** Configurações › Layout: largura máxima do conteúdo. */
export function SiteLayoutPanel({ draft, update, limits }) {
  return (
    <>
      <RangeField label="Largura máxima do conteúdo" unit="px" min={limits.containerMin} max={limits.containerMax} step={20}
        value={draft.layout.container} onChange={(v) => update('layout.container', v)} />
      <p className="ed-field__hint">
        Até onde textos e blocos se estendem em telas grandes (as linhas tracejadas do editor). Os fundos dos blocos continuam de ponta a ponta. Recomendado: 1200 px.
      </p>
    </>
  );
}
