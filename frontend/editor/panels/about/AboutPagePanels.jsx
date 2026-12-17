/** Painéis específicos da página About (componente "about"). */
import { useState } from 'react';
import { Button, Field, Icon, IconButton, ImageUpload, RangeField, Segmented, TextField } from '../../ui/index.js';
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
export const Textarea = ({ label, value, max, error, rows = 3, onChange, oneLine = false }) => (
  <Field label={label} error={error}>
    {(a11y) => (
      <textarea className="ed-input" rows={rows} maxLength={max} value={value}
        onChange={(e) => onChange(oneLine ? e.target.value.replace(/\s*\n\s*/g, ' ') : e.target.value.replace(/\n\s*\n+/g, '\n'))} {...a11y} />
    )}
  </Field>
);

/** Topo › SEO: título e descrição que aparecem no Google (com prévia do resultado). */
export function SeoPanel({ draft, update, errors, limits, pagePath = '/' }) {
  const seo = draft.seo;
  // Endereço como o Google mostra: domínio do site (no computador local, o do projeto) + página aberta
  const domain = siteDomain();
  const url = pagePath === '/' ? domain : `${domain} › ${pagePath.replace(/^\/+|\/+$/g, '').split('/').join(' › ')}`;
  return (
    <>
      <TextField label="Título da página (Google e aba do navegador)" value={seo.title} maxLength={limits.seoTitleMax}
        error={errors['seo.title']} hint={`${seo.title.length}/${limits.seoTitleMax} — ideal até 60 caracteres.`}
        onChange={(v) => update('seo.title', v)} />
      <Textarea oneLine label="Descrição (aparece abaixo do título no Google)" value={seo.description} max={limits.seoDescriptionMax}
        error={errors['seo.description']} onChange={(v) => update('seo.description', v)} />
      <p className="ed-field__hint">{seo.description.length}/{limits.seoDescriptionMax} — ideal entre 120 e 160 caracteres.</p>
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
    <Field label="Alinhamento do conteúdo">
      {() => (
        <Segmented label="Alinhamento" value={draft.hero.align} onChange={(v) => update('hero.align', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }]} />
      )}
    </Field>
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
export function RadiusPanel({ draft, update, limits, path, maxKey, label, classes }) {
  return (
    <RangeField classes={classes} label={label} unit="px" min={0} max={limits[maxKey] ?? 40}
      value={getIn(draft, path)} onChange={(v) => update(path, v)} />
  );
}

/** Cards com ícone (Missão/visão/valores, Por que nos escolher...). block = chave do bloco. */
export function ValuesItemsPanel(props) {
  const { update, errors, limits, block = 'values', locks = false } = props;
  return (
    <ItemList {...props} path={`${block}.items`} max={limits.itemsMax} noun="card"
      newItem={{ icon: 'home', title: 'New value', text: '' }}
      head={(it, i) => ({
        title: it.title || `Card ${i + 1}`,
        thumb: <span className="ed-card-item__thumb" aria-hidden="true"><ServiceIcon path={limits.icons[it.icon]} size={18} /></span>,
      })}>
      {(it, i, p) => (
        <>
          {locks ? <LocksIconsField it={it} p={p} update={update} limits={limits} /> : (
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
function LocksIconsField({ it, p, update, limits }) {
  const max = limits.locksIconsMax ?? 5;
  const picked = Array.isArray(it.icons) ? it.icons : [];
  const toggle = (key) => {
    if (picked.includes(key)) update(`${p}.icons`, picked.filter((k) => k !== key));
    else if (picked.length < max) update(`${p}.icons`, [...picked, key]);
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
export function ValuesLocksStylePanel({ draft, update, limits }) {
  const lk = draft.values.locks;
  return (
    <>
      <div className="edweb_botoes_segmentados">
        <span className="edweb_rotulo">Troca dos ícones</span>
        <Segmented label="Troca dos ícones" value={lk.transition} options={LK_TRANSITIONS} classes={LK_SEGMENTED}
          onChange={(v) => update('values.locks.transition', v)} />
        <p className="edweb_hint">Mouse em cima do card pausa a troca. Quem pede menos movimento no sistema vê só o primeiro ícone.</p>
      </div>
      <RangeField classes={LK_RANGE} label="Tempo de cada ícone" unit="s" min={limits.locksIntervalMin ?? 2} max={limits.locksIntervalMax ?? 8}
        value={lk.interval} onChange={(v) => update('values.locks.interval', v)} />
    </>
  );
}

/** Como trabalhamos › Etapas (numeradas na ordem da lista). */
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
