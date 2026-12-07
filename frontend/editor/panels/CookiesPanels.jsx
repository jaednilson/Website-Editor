/** Cookie Banner (componente "cookies"): painéis da .window_edit. */
import { useMemo } from 'react';
import { ColorField, CssField, Field, Segmented, TextField } from '../ui/index.js';
import { colorGroups } from '../lib/colorGroups.js';

/** Os 10 estilos prontos (só aparência; a posição é sempre a barra no rodapé). */
export const COOKIE_STYLES = [
  { id: 'classic', name: 'Clássico', desc: 'Barra inteira no fundo alternativo do site.' },
  { id: 'brand', name: 'Marca', desc: 'Barra inteira na cor principal, texto claro.' },
  { id: 'floating', name: 'Flutuante', desc: 'Cartão arredondado solto das bordas, com ícone.' },
  { id: 'accent', name: 'Destaque lateral', desc: 'Cartão com faixa na cor de destaque à esquerda.' },
  { id: 'pill', name: 'Cápsula', desc: 'Compacto e arredondado, sem título.' },
  { id: 'glass', name: 'Vidro', desc: 'Translúcido, desfoca o site por trás.' },
  { id: 'outline', name: 'Contorno', desc: 'Sem sombra, borda na cor principal.' },
  { id: 'centered', name: 'Centralizado', desc: 'Caixa estreita no centro, tudo empilhado.' },
  { id: 'topline', name: 'Linha de destaque', desc: 'Barra inteira com faixa colorida no topo.' },
  { id: 'sheet', name: 'Gaveta', desc: 'Sobe do rodapé, cantos de cima arredondados.' },
];

const textField = (draft, update, errors, limits, key, label, limitKey, extra = {}) => (
  <TextField key={key} label={label} value={draft.texts[key]} maxLength={limits[limitKey]}
    error={errors[`texts.${key}`]} onChange={(v) => update(`texts.${key}`, v)} {...extra} />
);

/** Textos › Banner. */
export function CookieBannerTextsPanel({ draft, update, errors, limits }) {
  return (
    <>
      {textField(draft, update, errors, limits, 'title', 'Título', 'titleMax')}
      <Field label="Mensagem" error={errors['texts.message']} hint="Dá para editar direto no banner também. Enter quebra a linha.">
        {(a11y) => (
          <textarea className="ed-input" rows={4} maxLength={limits.messageMax} value={draft.texts.message}
            onChange={(e) => update('texts.message', e.target.value)} {...a11y} />
        )}
      </Field>
      {textField(draft, update, errors, limits, 'acceptAll', 'Botão “Aceitar todos”', 'buttonMax')}
      {textField(draft, update, errors, limits, 'rejectAll', 'Botão “Recusar todos”', 'buttonMax')}
      {textField(draft, update, errors, limits, 'preferences', 'Botão “Preferências”', 'buttonMax')}
      <p className="ed-field__hint">“Recusar todos” tem o mesmo destaque que “Aceitar todos”: é o que as regras de privacidade pedem.</p>
    </>
  );
}

/** Textos › Preferências. */
export function CookiePrefsTextsPanel({ draft, update, errors, limits }) {
  return (
    <>
      {textField(draft, update, errors, limits, 'prefsTitle', 'Título do painel de preferências', 'titleMax')}
      {textField(draft, update, errors, limits, 'save', 'Botão “Salvar preferências”', 'buttonMax')}
    </>
  );
}

/** Textos › Links. */
export function CookieLinksPanel({ draft, update, errors, limits }) {
  return (
    <>
      {textField(draft, update, errors, limits, 'settingsLink', 'Link do rodapé (reabre as preferências)', 'linkMax')}
      {textField(draft, update, errors, limits, 'privacyLabel', 'Texto do link da Política de Privacidade', 'linkMax')}
      <TextField label="Endereço da Política de Privacidade" value={draft.privacyUrl} placeholder="/privacy-policy"
        hint="Em branco, o link não aparece. Ele fica no banner e no rodapé." error={errors.privacyUrl}
        onChange={(v) => update('privacyUrl', v)} />
    </>
  );
}

/** Categorias › Necessários | Estatística | Marketing. */
export function CookieCategoryPanel({ draft, update, errors, limits, cat }) {
  const c = draft.categories[cat];
  const notes = {
    necessary: 'Sempre ligado: o visitante não pode desligar (só guardam a escolha dele, nada de rastreio).',
    analytics: 'Libera as tags do Google com ID G-… (Google Analytics).',
    marketing: 'Libera as tags do Google com ID AW-… (Google Ads) e o Meta Pixel.',
  };
  return (
    <>
      <p className="ed-recommend">{notes[cat]}</p>
      <TextField label="Nome" value={c.name} maxLength={limits.catNameMax} error={errors[`categories.${cat}.name`]}
        onChange={(v) => update(`categories.${cat}.name`, v)} />
      <Field label="Descrição" error={errors[`categories.${cat}.desc`]}>
        {(a11y) => (
          <textarea className="ed-input" rows={3} maxLength={limits.catDescMax} value={c.desc}
            onChange={(e) => update(`categories.${cat}.desc`, e.target.value)} {...a11y} />
        )}
      </Field>
    </>
  );
}

/** Tags › Exibição. */
export function CookieModePanel({ draft, update }) {
  const hasTags = Boolean(draft.tags.google.trim() || draft.tags.meta.trim());
  const shown = draft.mode === 'always' || (draft.mode === 'auto' && hasTags);
  return (
    <>
      <Field label="Mostrar banner">
        {() => (
          <Segmented label="Mostrar banner" value={draft.mode} onChange={(v) => update('mode', v)}
            options={[{ value: 'auto', label: 'Automático' }, { value: 'always', label: 'Sempre' }, { value: 'never', label: 'Nunca' }]} />
        )}
      </Field>
      <p className="ed-field__hint">
        <strong>Automático</strong>: aparece só quando há alguma tag (Google ou Meta). Sem tags o site não usa cookies de visitante.
      </p>
      <p className={shown ? 'ed-ok' : 'ed-warning'} role="status">
        {shown ? 'Visitantes veem o banner e o link “Cookie Settings” no rodapé.' : 'Hoje os visitantes não veem o banner nem o link do rodapé.'}
      </p>
    </>
  );
}

/** Tags › Google. */
export function CookieGooglePanel({ draft, update, errors }) {
  return (
    <>
      <TextField label="ID do Google" value={draft.tags.google} placeholder="G-XXXXXXXXXX, AW-123456789"
        error={errors['tags.google']} onChange={(v) => update('tags.google', v)}
        hint="G-… = Google Analytics (categoria Estatística) · AW-… = Google Ads (categoria Marketing). Vários IDs: separe por vírgula." />
      <p className="ed-recommend">
        Carrega só depois do consentimento, com o <b>Consent Mode v2</b> do Google: tudo começa como “negado” e é atualizado com a escolha do visitante.
      </p>
    </>
  );
}

/** Tags › Meta. */
export function CookieMetaPanel({ draft, update, errors }) {
  return (
    <>
      <TextField label="ID do Meta Pixel" value={draft.tags.meta} placeholder="123456789012345" inputMode="numeric"
        error={errors['tags.meta']} onChange={(v) => update('tags.meta', v)}
        hint="No Meta: Gerenciador de Eventos › Fontes de dados › seu Pixel (só números)." />
      <p className="ed-recommend">Carrega só se o visitante aceitar <b>Marketing</b>.</p>
    </>
  );
}

/** Miniatura de um estilo (usa as cores atuais do site). */
function StyleWire({ id, colors }) {
  const { bg, surface, primary, accent, border, text } = colors;
  const base = { position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 4, padding: '6px 8px', background: surface };
  const s = {
    classic: { ...base, borderTop: `1px solid ${border}` },
    brand: { ...base, background: primary },
    floating: { ...base, left: 6, right: 6, bottom: 6, borderRadius: 7, background: bg, boxShadow: '0 4px 12px rgba(0,0,0,.25)' },
    accent: { ...base, left: 6, right: 6, bottom: 6, borderRadius: 4, background: bg, borderLeft: `4px solid ${accent}`, boxShadow: '0 3px 10px rgba(0,0,0,.2)' },
    pill: { ...base, left: 10, right: 10, bottom: 6, borderRadius: 99, background: bg, boxShadow: '0 4px 12px rgba(0,0,0,.22)' },
    glass: { ...base, background: 'rgba(255,255,255,.55)', backdropFilter: 'blur(3px)', borderTop: '1px solid rgba(255,255,255,.7)' },
    outline: { ...base, left: 6, right: 6, bottom: 6, borderRadius: 5, background: bg, border: `2px solid ${primary}` },
    centered: { ...base, left: '24%', right: '24%', bottom: 6, borderRadius: 8, background: bg, flexDirection: 'column', boxShadow: '0 4px 14px rgba(0,0,0,.28)' },
    topline: { ...base, background: bg, borderTop: `3px solid ${accent}` },
    sheet: { ...base, background: `color-mix(in srgb, ${primary} 8%, ${bg})`, borderRadius: '10px 10px 0 0', paddingTop: 10 },
  }[id];
  const line = id === 'brand' ? 'rgba(255,255,255,.7)' : text;
  return (
    <span className="ed-ccwire" style={{ background: `linear-gradient(135deg, ${surface}, ${bg})` }}>
      <span style={s}>
        <span style={{ flex: 1, display: 'grid', gap: 3, width: id === 'centered' ? '80%' : undefined }}>
          <i style={{ height: 3, width: '70%', background: line, opacity: 0.8, borderRadius: 2 }} />
          <i style={{ height: 3, width: '50%', background: line, opacity: 0.45, borderRadius: 2 }} />
        </span>
        <i style={{ width: 16, height: 8, borderRadius: id === 'pill' ? 9 : 2, border: `1px solid ${line}` }} />
        <i style={{ width: 16, height: 8, borderRadius: id === 'pill' ? 9 : 2, background: accent }} />
      </span>
    </span>
  );
}

/** Estilo › Estilos prontos (10). */
export function CookieStylesPanel({ draft, update }) {
  const colors = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const v = (n, f) => css.getPropertyValue(n).trim() || f;
    return {
      bg: v('--color-bg', '#fff'), surface: v('--color-surface', '#f3f5f8'), primary: v('--color-primary', '#0f2a44'),
      accent: v('--color-accent', '#c2410c'), border: v('--color-border', '#e3e7ec'), text: v('--color-text', '#1b1f24'),
    };
  }, []);
  return (
    <>
      <p className="ed-recommend" role="status">Só muda a aparência; as cores vêm do site (Configurações › Cores). Use um estilo diferente em cada cliente.</p>
      <div className="ed-models ed-models--grid" role="radiogroup" aria-label="Estilo do banner de cookies">
        {COOKIE_STYLES.map((m, i) => (
          <button key={m.id} type="button" role="radio" aria-checked={draft.style === m.id}
            className={`ed-model${draft.style === m.id ? ' is-active' : ''}`} onClick={() => update('style', m.id)}>
            <span className="ed-model__preview ed-model__preview--wire"><StyleWire id={m.id} colors={colors} /></span>
            <span className="ed-model__name">{i + 1}. {m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Estilo › Cores (vazio = cores do site). */
export function CookieColorsPanel({ draft, site, update, errors }) {
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const auto = [{ value: '', name: 'Do estilo (cores do site)' }];
  const field = (k, label, hint) => (
    <ColorField key={k} label={label} hint={hint} value={draft.colors[k]} groups={groups} specials={auto}
      error={errors[`colors.${k}`]} onChange={(v) => update(`colors.${k}`, v)} />
  );
  return (
    <>
      {field('bg', 'Fundo do banner', 'A cor do texto se ajusta sozinha para manter a leitura.')}
      {field('text', 'Texto')}
      {field('button', 'Botão “Aceitar todos” e chaves', 'O texto do botão (claro ou escuro) se ajusta sozinho.')}
    </>
  );
}

/** Estilo › CSS. */
export function CookieCssPanel({ draft, update, errors }) {
  return (
    <CssField selector=".cc .cc__box (caixa do banner)" value={draft.css} error={errors.css}
      onChange={(v) => update('css', v)} />
  );
}
