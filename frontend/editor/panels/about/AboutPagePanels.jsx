/** Painéis específicos da página About (componente "about"). */
import { useId, useMemo, useState } from 'react';
import { Button, ColorField, Field, Icon, IconButton, ImageUpload, RangeField, Segmented, TextField, SegmentedField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { contrast } from '../../lib/color.js';
import { getIn } from '../../lib/path.js';
import { ICON_NAMES, ServiceIcon } from '../home/ServicesCardsPanel.jsx';
import siteDomain from '../../lib/siteDomain.js';

/**
 * Lista editável genérica: abrir/fechar, reordenar, remover e adicionar.
 *  path      caminho da lista no rascunho
 *  noun      "card", "etapa"... (rótulos dos botões)
 *  newItem   item adicionado
 *  head      (item, i) => { title, thumb? }
 *  children  (item, i, p) => campos do item aberto (p = caminho do item)
 */
export function ItemList({ draft, update, errors, path, max, noun, newItem, head, children, min = 1, reorder = true, editLabel = false, initialOpen = 0 }) {
  const items = getIn(draft, path);
  const [open, setOpen] = useState(initialOpen);
  const setItems = (next) => update(path, next);
  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    setOpen(i + dir);
  };
  return (
    <>
      {errors[path] && <p className="ed-field__error">{errors[path]}</p>}
      <ol className="ed-list">
        {items.map((item, i) => {
          const h = head(item, i);
          const hasError = Object.keys(errors).some((k) => k.startsWith(`${path}.${i}.`) || k === `${path}.${i}`);
          return (
            <li key={i} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
              <div className="ed-card-item__head">
                <button type="button" className="ed-card-item__toggle" aria-expanded={open === i}
                  aria-label={editLabel ? `${open === i ? 'Fechar edição de' : 'Editar'} ${h.title}` : undefined}
                  onClick={() => setOpen(open === i ? -1 : i)}>
                  {h.thumb}
                  <span className="ed-card-item__title">{h.title}</span>
                  {editLabel && <Icon name="edit" />}
                  {hasError && <span className="window_edit__error" title="Há erros aqui" />}
                </button>
                {reorder && <>
                  <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="down" label="Mover para baixo" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                </>}
                <IconButton icon="trash" label={`Remover ${editLabel ? h.title : noun}`} variant="danger" disabled={items.length <= min}
                  onClick={() => { setItems(items.filter((_, j) => j !== i)); setOpen(-1); }} />
              </div>
              {open === i && <div className="ed-card-item__body">{children(item, i, `${path}.${i}`)}</div>}
            </li>
          );
        })}
      </ol>
      <Button icon="plus" disabled={items.length >= max}
        onClick={() => { setItems([...items, newItem]); setOpen(items.length); }}>
        Adicionar {noun} {items.length >= max && `(máx. ${max})`}
      </Button>
    </>
  );
}

/** Texto de várias linhas: Enter quebra a linha no site (oneLine: o Enter vira espaço, ex.: descrição do Google). */
// classes / inputClass / hint (opcionais, 2026-12-20): estrutura do doc (ex.: SEO como .edweb_texto_input); sem eles, nada muda
export const Textarea = ({ label, value, max, error, rows = 3, onChange, oneLine = false, classes, inputClass = 'ed-input', hint }) => (
  <Field label={label} error={error} classes={classes} hint={hint}>
    {(a11y) => (
      <textarea className={inputClass} rows={rows} maxLength={max} value={value}
        onChange={(e) => onChange(oneLine ? e.target.value.replace(/\s*\n\s*/g, ' ') : e.target.value.replace(/\n\s*\n+/g, '\n'))} {...a11y} />
    )}
  </Field>
);

const SEO_TEXT = { root: 'edweb_texto_input', title: 'edweb_title', label: 'edweb_rotulo', info: 'edweb_wrap_info', hint: 'edweb_hint', error: 'edweb_error' };
/** Topo › SEO: título e descrição que aparecem no Google (com prévia do resultado). */
export function SeoPanel({ draft, update, errors, limits, pagePath = '/' }) {
  const seo = draft.seo;
  // Endereço como o Google mostra: domínio do site (no computador local, o do projeto) + página aberta
  const domain = siteDomain();
  const url = pagePath === '/' ? domain : `${domain} › ${pagePath.replace(/^\/+|\/+$/g, '').split('/').join(' › ')}`;
  return (
    <>
      {/* ## Input de texto (doc_biblioteca_estilos.md): .edweb_texto_input > .edweb_title > .edweb_rotulo, .edweb_input, .edweb_wrap_info > .edweb_hint */}
      <TextField classes={SEO_TEXT} inputClass="edweb_input" label="Título da página (Google e aba do navegador)" value={seo.title} maxLength={limits.seoTitleMax}
        error={errors['seo.title']} hint={`${seo.title.length}/${limits.seoTitleMax} — ideal até 60 caracteres.`}
        onChange={(v) => update('seo.title', v)} />
      <Textarea classes={SEO_TEXT} inputClass="edweb_input" oneLine label="Descrição (aparece abaixo do título no Google)" value={seo.description} max={limits.seoDescriptionMax}
        error={errors['seo.description']} onChange={(v) => update('seo.description', v)}
        hint={`${seo.description.length}/${limits.seoDescriptionMax} — ideal entre 120 e 160 caracteres.`} />
      <div className="ed-serp" aria-label="Prévia no Google">
        <span className="ed-serp__url">{url}</span>
        <span className="ed-serp__title">{seo.title || 'Título da página'}</span>
        <span className="ed-serp__desc">{seo.description || 'Descrição da página.'}</span>
      </div>
    </>
  );
}

/** Topo › Estilo › Alinhamento. */
export function HeroLayoutPanel({ draft, update }) {
  return (
    <SegmentedField label="Alinhamento do conteúdo" groupLabel="Alinhamento" value={draft.hero.align} onChange={(v) => update('hero.align', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }]} />
  );
}

/** Nossa história › Números. */
export function StatsPanel(props) {
  const { update, errors, limits } = props;
  return (
    <>
      <p className="ed-field__hint">Números curtos chamam atenção: anos de experiência, obras entregues, garantias…</p>
      <ItemList {...props} path="story.stats" max={limits.statsMax} noun="número" newItem={{ value: '10+', label: 'New highlight' }}
        head={(st, i) => ({ title: `${st.value || '—'} · ${st.label || `Número ${i + 1}`}` })}>
        {(st, i, p) => (
          <>
            <TextField label="Número" placeholder="15+" value={st.value} maxLength={limits.statValueMax}
              error={errors[p]} onChange={(v) => update(`${p}.value`, v)} />
            <TextField label="Descrição" placeholder="Years of experience" value={st.label} maxLength={limits.statLabelMax}
              onChange={(v) => update(`${p}.label`, v)} />
          </>
        )}
      </ItemList>
    </>
  );
}

/** Estilo › Aparência: arredondamento (path = caminho do valor em px). */
// classes: as do Input Range de docs/doc_biblioteca_estilos.md (ex.: Imagem relativa › Estilo › Aparência)
// ## Input Range da biblioteca (docs/doc_biblioteca_estilos.md) — padrão de todo "Arredondamento" (2026-12-17)
const RADIUS_RANGE = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
export function RadiusPanel({ draft, update, limits, path, maxKey, label, classes = RADIUS_RANGE }) {
  return (
    <RangeField classes={classes} label={label} unit="px" min={0} max={limits[maxKey] ?? 40}
      value={getIn(draft, path)} onChange={(v) => update(path, v)} />
  );
}

/** Cards com ícone (Missão/visão/valores, Por que nos escolher...). block = chave do bloco. */
export function ValuesItemsPanel(props) {
  const { update, errors, limits, block = 'values', advantage = false } = props;
  return (
    <ItemList {...props} path={`${block}.items`} max={limits.itemsMax} noun="card"
      newItem={{ icon: 'home', title: 'New value', text: '' }}
      head={(it, i) => ({
        title: it.title || `Card ${i + 1}`,
        thumb: <span className="ed-card-item__thumb" aria-hidden="true"><ServiceIcon path={limits.icons[it.icon]} size={18} /></span>,
      })}>
      {(it, i, p) => (
        <>
          {props.rotating ? <LocksIconsField it={it} p={p} field={advantage ? 'advantageIcons' : 'icons'} update={update} limits={limits} /> : (
          <Field label="Ícone">
            {() => (
              <div className="ed-icon-grid" role="radiogroup" aria-label="Ícone do card">
                {Object.entries(limits.icons).map(([key, d]) => (
                  <button key={key} type="button" role="radio" aria-checked={it.icon === key} title={ICON_NAMES[key] ?? key}
                    className={`ed-icon-grid__cell${it.icon === key ? ' is-active' : ''}`}
                    onClick={() => update(`${p}.icon`, key)}>
                    <ServiceIcon path={d} />
                  </button>
                ))}
              </div>
            )}
          </Field>
          )}
          <TextField label="Título" value={it.title} maxLength={limits.itemTitleMax}
            error={errors[`${p}.title`]} onChange={(v) => update(`${p}.title`, v)} />
          <Textarea label="Texto" value={it.text} max={limits.itemTextMax} onChange={(v) => update(`${p}.text`, v)} />
        </>
      )}
    </ItemList>
  );
}

/**
 * Values › Locks › Ícones (2026-12-17): até limits.locksIconsMax ícones que se alternam no topo do card.
 * Clique liga/desliga; o número mostra a ordem da troca. Nenhum escolhido = só o ícone do card (o dos Cards).
 */
function LocksIconsField({ it, p, update, limits, field = 'icons' }) {
  const max = limits.locksIconsMax ?? 5;
  const picked = Array.isArray(it[field]) ? it[field] : [];
  const toggle = (key) => {
    if (picked.includes(key)) update(`${p}.${field}`, picked.filter((k) => k !== key));
    else if (picked.length < max) update(`${p}.${field}`, [...picked, key]);
  };
  return (
    <Field classes={{ root: 'edweb_icones_multiplos', label: 'edweb_rotulo', hint: 'edweb_hint' }} label={`Ícones que se alternam (${picked.length}/${max})`}
      hint={picked.length ? 'A ordem dos números é a ordem da troca. Clique de novo para tirar.' : `Nenhum escolhido: fica só o ícone do card. Escolha até ${max}.`}>
      {() => (
        <div className="edweb_icones_grid" role="group" aria-label="Ícones que se alternam no card">
          {Object.entries(limits.icons).map(([key, d]) => {
            const n = picked.indexOf(key);
            const full = n < 0 && picked.length >= max;
            return (
              <button key={key} type="button" aria-pressed={n >= 0} disabled={full}
                title={full ? `Máximo de ${max} ícones` : (ICON_NAMES[key] ?? key)}
                className={`edweb_icone_btn${n >= 0 ? ' is-active' : ''}`}
                onClick={() => toggle(key)}>
                <ServiceIcon path={d} />
                {n >= 0 && <span className="edweb_icone_ordem" aria-hidden="true">{n + 1}</span>}
              </button>
            );
          })}
        </div>
      )}
    </Field>
  );
}

/** Values › Locks › Estilo › Aparência (2026-12-17): tipo de troca e tempo de cada ícone. */
const LK_TRANSITIONS = [
  { value: 'slide', label: 'Subir' }, { value: 'fade', label: 'Esmaecer' }, { value: 'flip', label: 'Girar' }, { value: 'zoom', label: 'Zoom' },
];
// Biblioteca de estilos (docs/doc_biblioteca_estilos.md): ## Botoes Segmentados e ## Input Range
const LK_SEGMENTED = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };
const LK_RANGE = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
export function ValuesLocksStylePanel({ draft, update, limits, advantage = false, block = 'values' }) {
  const field = advantage ? 'advantage' : 'locks';
  const lk = draft[block][field] ?? { transition: 'slide', interval: 3 };
  return (
    <>
      <div className="edweb_botoes_segmentados edweb-control">
        <span className="edweb_rotulo">Troca dos ícones</span>
        <Segmented label="Troca dos ícones" value={lk.transition} options={LK_TRANSITIONS} classes={LK_SEGMENTED}
          onChange={(v) => update(`${block}.${field}.transition`, v)} />
        <p className="edweb_hint">Mouse em cima do card pausa a troca. Quem pede menos movimento no sistema vê só o primeiro ícone.</p>
      </div>
      <RangeField classes={LK_RANGE} label="Tempo de cada ícone" unit="s" min={limits.locksIntervalMin ?? 2} max={limits.locksIntervalMax ?? 8}
        value={lk.interval} onChange={(v) => update(`${block}.${field}.interval`, v)} />
    </>
  );
}

/**
 * Values › Locks › Estilo › Aparência (2026-12-17): seletor de item (Todos os cards ou um card) e, para ele:
 * Cor de fundo, Cor dos ícones, Cor de título, Cor de texto e Alinhamento do texto. Em "Todos", a mudança grava em
 * todos os cards de uma vez (o valor mostrado é o comum; se diferem, aparece vazio). Título e texto usam as cores do
 * próprio card (textColors.*.desktop), as mesmas dos Cards. Arredondamento vale para o bloco inteiro.
 */
const LK_ALIGN = [{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }];
const LK_FIELDS = {
  bg: 'lk.bg', icon: 'lk.icon', align: 'lk.align', title: 'textColors.title.desktop', text: 'textColors.text.desktop',
};
const setDeep = (obj, path, value) => {
  const [k, ...rest] = path.split('.');
  const base = obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
  return { ...base, [k]: rest.length ? setDeep(base[k], rest.join('.'), value) : value };
};
/**
 * Estilo › Aparência (Values › Locks/Advantage, Process e, desde 2026-12-17, Services › List):
 * seletor de item + fundo, ícones, título, texto, alinhamento e arredondamento.
 * services: { look: 'look' | 'look2', radius: bool } → serviços de list.items (+ cor dos Itens incluídos).
 */
export function ValuesLocksLookPanel({ draft, site, update, errors, limits, advantage = false, steps = false, services = null, block = 'values' }) {
  const path = services ? 'list.items' : steps ? 'process.steps' : `${block}.items`;
  const radiusPath = services ? (services.radius ? 'list.imageRadius' : null) : steps ? 'process.radius' : `${block}.radius`;
  const serviceLocks = services?.look === 'look2';
  const fields = services ? { ...LK_FIELDS, bg: `${services.look}.bg`, icon: `${services.look}.icon`, align: `${services.look}.align`, features: 'textColors.features.desktop',
    ...(serviceLocks ? { border: 'look2.border', marker: 'look2.marker' } : {}) }
    : steps ? { ...LK_FIELDS, bg: 'appearance.bg', icon: 'appearance.number', align: 'appearance.align' } : advantage ? { ...LK_FIELDS, bg: 'advantage.bg', icon: 'advantage.icon', align: 'advantage.align' } : LK_FIELDS;
  const items = getIn(draft, path) ?? [];
  const [selected, setSelected] = useState('all');
  const selectId = useId();
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!items.length) return <p className="edweb_hint">{services ? 'Adicione um serviço na lista.' : steps ? 'Adicione uma etapa na aba Etapas.' : 'Adicione um card na aba Cards.'}</p>;
  const index = selected === 'all' ? 'all' : Math.min(selected, items.length - 1);
  const fallback = (key) => (key === 'align' ? 'left' : '');
  const valueOf = (key) => {
    if (index !== 'all') return getIn(items[index], fields[key]) ?? fallback(key);
    const vals = items.map((it) => getIn(it, fields[key]) ?? fallback(key));
    return vals.every((v) => v === vals[0]) ? vals[0] : (key === 'align' ? null : '');
  };
  const set = (key, v) => {
    if (serviceLocks && key === 'bg') {
      const withBackground = (it) => ({ ...it.look2, bg: v, border: v });
      if (index === 'all') update(path, items.map((it) => ({ ...it, look2: withBackground(it) })));
      else update(`${path}.${index}.look2`, withBackground(items[index]));
      return;
    }
    if (index !== 'all') update(`${path}.${index}.${fields[key]}`, v);
    else update(path, items.map((it) => setDeep(it, fields[key], v)));
  };
  const err = (key) => (index === 'all' ? undefined : errors[`${path}.${index}.${fields[key]}`]);
  const color = (key, label, auto, hint) => (
    <ColorField key={`${key}-${index}`} component="edweb_cores_nohover" label={label} value={valueOf(key)} groups={groups}
      specials={[{ value: '', name: auto }]} error={err(key)} hint={hint} onChange={(v) => set(key, v)} />
  );
  // Pouco contraste entre a cor escolhida e o fundo escolhido (só quando os dois são cores definidas)
  const lowContrast = (key) => {
    const fg = valueOf(key);
    const bg = valueOf('bg');
    if (!/^#[0-9a-f]{6}$/i.test(fg ?? '') || !/^#[0-9a-f]{6}$/i.test(bg ?? '')) return null;
    const r = contrast(fg, bg);
    return r < 4.5 ? <p className="ed-warning" role="status">Pouco contraste com o fundo do item ({r.toFixed(1)}:1). O ideal é 4.5:1 ou mais.</p> : null;
  };
  const mixed = index === 'all' && Object.keys(fields).some((k) => { const vals = items.map((it) => getIn(it, fields[k]) ?? fallback(k)); return vals.some((v) => v !== vals[0]); });
  return (
    <>
      {/* ## Input Select da biblioteca */}
      <div className="edweb_input_select">
        <label className="edweb_rotulo" htmlFor={selectId}>Item</label>
        <select className="edweb_select" id={selectId} value={index} onChange={(e) => setSelected(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
          <option value="all">{services ? 'Todos os serviços' : steps ? 'Todas as etapas' : 'Todos os cards'} ({items.length})</option>
          {items.map((it, i) => <option key={i} value={i}>{it.title || `${services ? 'Serviço' : steps ? 'Etapa' : 'Card'} ${i + 1}`}</option>)}
        </select>
        <p className="edweb_hint">{index === 'all' ? 'O que mudar aqui vale para todos os itens.' : 'O que mudar aqui vale só para este item.'}</p>
      </div>
      {mixed && <p className="ed-warning" role="status">Os itens estão diferentes entre si. Escolher aqui aplica o mesmo valor em todos.</p>}
      {color('bg', 'Cor de fundo', 'Automático', services ? (services.radius ? 'Fundo do texto do serviço. Automático = sem fundo. Fundo escuro deixa o texto claro.' : 'Fundo do cartão do serviço. Automático = sem fundo. Fundo escuro deixa o texto claro.')
        : steps ? 'Automático usa o fundo do bloco.' : 'Fundo do card. Automático = um tom suave do bloco. Fundo escuro deixa o texto claro.')}
      {serviceLocks && color('border', 'Cor da borda', 'Automático', 'Alterar o fundo também atualiza a borda. Você pode escolher outra cor aqui.')}
      {color('icon', steps ? 'Cor do número' : 'Cor dos ícones', 'Automático', steps ? 'Cor do número da etapa.' : 'Automático = cor de destaque do site.')}
      {color('title', 'Cor de título', 'Automático', 'Cor do título do item.')}
      {lowContrast('title')}
      {color('text', 'Cor de texto', 'Automático', 'Cor da descrição do item.')}
      {lowContrast('text')}
      {services && color('features', 'Cor dos itens incluídos', 'Automático', 'Cor da lista "O que está incluído".')}
      {services && lowContrast('features')}
      {serviceLocks && color('marker', 'Cor dos marcadores', 'Automático', 'Cor do ✓ à frente dos itens incluídos.')}
      <SegmentedField label="Alinhamento do texto" value={valueOf('align')} options={LK_ALIGN} onChange={(v) => set('align', v)} />
      {radiusPath && <RangeField label={services ? 'Arredondamento das fotos' : steps ? 'Arredondamento das etapas' : 'Arredondamento dos cards'} unit="px" min={0}
        max={(services ? limits.imageRadiusMax : limits.cardRadiusMax) ?? 40}
        value={getIn(draft, radiusPath) ?? 0} onChange={(v) => update(radiusPath, v)} hint="Vale para todos os itens." />}
      {/* List › Serviços 2 (2026-12-17): espaço entre os blocos (foto ↔ cartão e entre as linhas) — ## Input Range */}
      {serviceLocks && <>
        <RangeField label="Espaço entre os blocos (horizontal)" unit="px" min={0} max={limits.items2GapMax ?? 80}
          value={draft.list?.items2Gap?.x ?? 24} onChange={(v) => update('list.items2Gap.x', v)}
          hint="Entre a foto e o cartão de cada serviço (no computador). Até mexer: automático (12–24 px conforme a tela)." />
        <RangeField label="Espaço entre os blocos (vertical)" unit="px" min={0} max={limits.items2GapMax ?? 80}
          value={draft.list?.items2Gap?.y ?? 24} onChange={(v) => update('list.items2Gap.y', v)}
          hint="Entre um serviço e o próximo. Até mexer: automático (12–24 px conforme a tela)." />
      </>}
      {/* Locks / Advantage (Values e Why, 2026-12-17): espaços — ## Input Range (RangeField usa .edweb_input_range por padrão) */}
      {!steps && !services && <>
        <RangeField label="Espaço dentro do card (vertical)" unit="px" min={0} max={limits.cardGapMax ?? 64}
          value={getIn(draft, `${block}.${advantage ? 'advantage' : 'locks'}.gapY`) ?? 12} onChange={(v) => update(`${block}.${advantage ? 'advantage' : 'locks'}.gapY`, v)}
          hint="Entre os ícones, o título e o texto de cada card. Vale para todos." />
        <RangeField label="Espaço entre os cards (horizontal)" unit="px" min={0} max={limits.cardGapMax ?? 64}
          value={getIn(draft, `${block}.${advantage ? 'advantage' : 'locks'}.gapX`) ?? 24} onChange={(v) => update(`${block}.${advantage ? 'advantage' : 'locks'}.gapX`, v)}
          hint="Distância lado a lado entre os cards." />
      </>}
    </>
  );
}

/** Como trabalhamos › Etapas (numeradas na ordem da lista). */
export function CaseartTransitionPanel({ draft, update, limits }) {
  const id = useId();
  return <div className="edweb_input_select">
    <label className="edweb_rotulo edweb_label" htmlFor={id}>Transição entre imagens</label>
    <select id={id} className="edweb_select" value={draft.process.caseartTransition ?? 'right'}
      onChange={(event) => update('process.caseartTransition', event.target.value)}>
      {Object.entries(limits.caseartTransitions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  </div>;
}

export function ProcessStepsPanel(props) {
  const { update, errors, limits } = props;
  return (
    <>
      <p className="ed-field__hint">A numeração acompanha a ordem: use as setas para reorganizar.</p>
      <ItemList {...props} path="process.steps" max={limits.stepsMax} noun="etapa" newItem={{ title: 'New step', text: '' }}
        head={(st, i) => ({ title: `${i + 1}. ${st.title || 'Etapa'}`, thumb: null })}>
        {(st, i, p) => (
          <>
            <TextField label="Título da etapa" value={st.title} maxLength={limits.itemTitleMax}
              error={errors[`${p}.title`]} onChange={(v) => update(`${p}.title`, v)} />
            {props.locks && <>
              <ImageUpload api={props.api} preset="about-img" policy={props.images['about-img']} value={st.image} error={errors[`${p}.image`]}
                removeLabel="Remover imagem" onChange={(media) => update(`${p}.image`, media)} />
              {st.image && <TextField label="Texto alternativo" value={st.alt ?? ''} maxLength={limits.imageAltMax} onChange={(v) => update(`${p}.alt`, v)} />}
            </>}
            <Textarea label="Descrição" value={st.text} max={limits.itemTextMax} onChange={(v) => update(`${p}.text`, v)} />
          </>
        )}
      </ItemList>
    </>
  );
}

/** Equipe › Pessoas: foto (quadrada, otimizada), nome e cargo. */
export function TeamMembersPanel(props) {
  const { draft, update, api, errors, limits, images } = props;
  const examples = draft.team.members.filter((m) => m.name === limits.memberPlaceholder).length;
  return (
    <>
      <p className={examples ? 'ed-warning' : 'ed-recommend'} role="status">
        {examples
          ? `${examples} pessoa(s) ainda com nome de exemplo. Troque por pessoas reais da equipe (com autorização para usar a foto).`
          : 'Use fotos reais e com autorização. Sem foto, aparecem as iniciais do nome.'}
      </p>
      <ItemList {...props} path="team.members" max={limits.membersMax} noun="pessoa"
        newItem={{ photo: null, alt: '', name: '', role: '' }}
        head={(m, i) => ({
          title: `${m.name || `Pessoa ${i + 1}`}${m.name === limits.memberPlaceholder ? ' (exemplo)' : ''}`,
          thumb: <span className="ed-card-item__avatar">{(m.name || '?').trim().slice(0, 1).toUpperCase()}</span>,
        })}>
        {(m, i, p) => (
          <>
            <ImageUpload api={api} preset="team-img" policy={images['team-img']} value={m.photo} error={errors[`${p}.photo`]}
              removeLabel="Remover foto" previewClass="ed-team-preview"
              emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem foto: aparecem as iniciais</span>}
              onChange={(media) => update(`${p}.photo`, media)} />
            {m.photo && (
              <TextField label="Texto alternativo" hint="Ex.: Retrato de Maria Silva, gerente de projetos. Vazio = usa o nome."
                value={m.alt} maxLength={limits.imageAltMax} onChange={(v) => update(`${p}.alt`, v)} />
            )}
            <TextField label="Nome" value={m.name} maxLength={limits.personMax}
              error={errors[`${p}.name`]} onChange={(v) => update(`${p}.name`, v)} />
            <TextField label="Cargo" placeholder="Project Manager" value={m.role} maxLength={limits.personRoleMax}
              onChange={(v) => update(`${p}.role`, v)} />
          </>
        )}
      </ItemList>
    </>
  );
}
