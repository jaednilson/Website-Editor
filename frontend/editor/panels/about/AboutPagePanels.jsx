/** Painéis específicos da página About (componente "about"). */
import { useState } from 'react';
import { Button, Field, Icon, IconButton, ImageUpload, RangeField, Segmented, TextField } from '../../ui/index.js';
import { getIn } from '../../lib/path.js';
import { ICON_NAMES, ServiceIcon } from '../home/ServicesCardsPanel.jsx';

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
  const local = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(window.location.hostname);
  const domain = local ? 'advcgroup.com' : window.location.hostname.replace(/^www\./, '');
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

/** Nossa história › Estilo › Layout: lado da imagem. */
export function StoryLayoutPanel({ draft, update }) {
  return (
    <Field label="Lado da imagem (desktop)" hint="No celular a imagem fica abaixo do texto.">
      {() => (
        <Segmented label="Lado da imagem" value={draft.story.imageSide} onChange={(v) => update('story.imageSide', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'right', label: 'Direita' }]} />
      )}
    </Field>
  );
}

/** Nossa história › Chamada acima do título (opcional). */
export function EyebrowPanel({ draft, update, limits }) {
  return (
    <TextField label="Chamada acima do título" hint="Texto curto em destaque (ex.: Our story). Deixe vazio para não mostrar."
      value={draft.story.eyebrow} maxLength={limits.labelMax} onChange={(v) => update('story.eyebrow', v)} />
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

/** Nossa história › Imagem. */
export function StoryImagePanel({ draft, update, api, errors, limits, images }) {
  const s = draft.story;
  return (
    <>
      <ImageUpload api={api} preset="about-img" policy={images['about-img']} value={s.image} error={errors['story.image']}
        removeLabel="Remover imagem"
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem imagem: o texto ocupa o bloco</span>}
        onChange={(media) => update('story.image', media)} />
      {s.image && (
        <TextField label="Texto alternativo" hint="Descreva a imagem (ex.: Equipe da Advantage em uma obra). Leitores de tela e o Google usam este texto."
          value={s.imageAlt} maxLength={limits.imageAltMax} error={errors['story.imageAlt']}
          onChange={(v) => update('story.imageAlt', v)} />
      )}
      <p className="ed-field__hint">Fica abaixo da primeira tela: só é baixada quando o visitante se aproxima dela.</p>
    </>
  );
}

/** Estilo › Aparência: arredondamento (path = caminho do valor em px). */
export function RadiusPanel({ draft, update, limits, path, maxKey, label }) {
  return (
    <RangeField label={label} unit="px" min={0} max={limits[maxKey]}
      value={getIn(draft, path)} onChange={(v) => update(path, v)} />
  );
}

/** Cards com ícone (Missão/visão/valores, Por que nos escolher...). block = chave do bloco. */
export function ValuesItemsPanel(props) {
  const { update, errors, limits, block = 'values' } = props;
  return (
    <ItemList {...props} path={`${block}.items`} max={limits.itemsMax} noun="card"
      newItem={{ icon: 'home', title: 'New value', text: '' }}
      head={(it, i) => ({
        title: it.title || `Card ${i + 1}`,
        thumb: <span className="ed-card-item__thumb" aria-hidden="true"><ServiceIcon path={limits.icons[it.icon]} size={18} /></span>,
      })}>
      {(it, i, p) => (
        <>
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
          <TextField label="Título" value={it.title} maxLength={limits.itemTitleMax}
            error={errors[`${p}.title`]} onChange={(v) => update(`${p}.title`, v)} />
          <Textarea label="Texto" value={it.text} max={limits.itemTextMax} onChange={(v) => update(`${p}.text`, v)} />
        </>
      )}
    </ItemList>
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
