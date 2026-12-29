/** Painéis específicos da página Services (componente "services"). */
import { useId, useMemo, useState } from 'react';
import { Button, ColorField, Field, IconButton, ImageUpload, RangeField, SegmentedField, TextField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { ICON_NAMES, ServiceIcon } from '../home/ServicesCardsPanel.jsx';
import { ItemList, Textarea, ValuesItemsPanel } from '../about/AboutPagePanels.jsx';
import TextColorPanel from '../home/TextColorPanel.jsx';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
import { HeaderControls } from '../../ui/ControlTitle.jsx';

/** Por que nos escolher › Cards (mesmo painel dos valores da About). */
export const WhyItemsPanel = (props) => <ValuesItemsPanel {...props} block="why" />;

/** Serviços › Lista: ícone, nome, descrição, itens incluídos e foto de cada serviço.
 *  path: list.items — Serviços e Serviços 2 usam a mesma lista (2026-12-17). */
export function ServicesListPanel({ path = 'list.items', ...props }) {
  const { update, api, errors, limits, images } = props;
  return (
    <>
      <ItemList {...props} path={path} max={limits.servicesMax} noun="serviço"
        newItem={{ icon: 'tools', title: 'New service', text: '', features: [], image: null, alt: '' }}
        head={(it, i) => ({
          title: it.title || `Serviço ${i + 1}`,
          thumb: <span className="ed-card-item__thumb" aria-hidden="true"><ServiceIcon path={limits.icons[it.icon]} size={18} /></span>,
        })}>
        {(it, i, p) => (
          <>
            <Field label="Ícone">
              {() => (
                <div className="ed-icon-grid" role="radiogroup" aria-label="Ícone do serviço">
                  {Object.entries(limits.icons).map(([key, d]) => (
                    <button key={key} type="button" role="radio" aria-checked={it.icon === key} title={ICON_NAMES[key] ?? key}
                      className={`ed-icon-grid__cell${it.icon === key ? ' is-active' : ''}`} onClick={() => update(`${p}.icon`, key)}>
                      <ServiceIcon path={d} />
                    </button>
                  ))}
                </div>
              )}
            </Field>
            <TextField label="Nome do serviço" value={it.title} maxLength={limits.serviceTitleMax}
              error={errors[`${p}.title`]} onChange={(v) => update(`${p}.title`, v)} />
            <Textarea label="Descrição" rows={4} value={it.text} max={limits.serviceTextMax} onChange={(v) => update(`${p}.text`, v)} />
            <Features value={it.features} max={limits.featuresMax} maxLength={limits.featureMax} onChange={(v) => update(`${p}.features`, v)} />
            <h3 className="ed-subtitle">Foto (opcional)</h3>
            <ImageUpload api={api} preset="about-img" policy={images['about-img']} value={it.image} error={errors[`${p}.image`]}
              removeLabel="Remover foto" previewClass="ed-project-preview"
              emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Sem foto: aparece o ícone grande</span>}
              onChange={(media) => update(`${p}.image`, media)} />
            {it.image && (
              <TextField label="Texto alternativo" hint="Descreva a foto (ex.: Cozinha reformada com ilha central)."
                value={it.alt} maxLength={limits.imageAltMax} error={errors[`${p}.alt`]} onChange={(v) => update(`${p}.alt`, v)} />
            )}
          </>
        )}
      </ItemList>
    </>
  );
}

/** Serviços 2 › Lista: a mesma lista do Serviços (list.items) — mexer num muda o outro (2026-12-17). */
export const ServicesList2Panel = (props) => <ServicesListPanel {...props} path="list.items" />;

/** Itens incluídos de um serviço (lista curta com ✓). */
function Features({ value, max, maxLength, onChange }) {
  const set = (i, v) => onChange(value.map((f, j) => (j === i ? v : f)));
  return (
    <Field label="O que está incluído" hint="Aparece com ✓ ao lado. Itens vazios não são publicados.">
      {() => (
        <div className="ed-features">
          {value.map((f, i) => (
            <div className="ed-features__row" key={i}>
              <input className="ed-input" value={f} maxLength={maxLength} aria-label={`Item ${i + 1}`} onChange={(e) => set(i, e.target.value)} />
              <IconButton icon="trash" label={`Remover item ${i + 1}`} variant="danger" onClick={() => onChange(value.filter((_, j) => j !== i))} />
            </div>
          ))}
          <Button icon="plus" disabled={value.length >= max} onClick={() => onChange([...value, ''])}>
            Adicionar item {value.length >= max && `(máx. ${max})`}
          </Button>
        </div>
      )}
    </Field>
  );
}

/** Áreas atendidas › Cidades: uma por linha (bom para o Google local). */
export function AreasPanel({ draft, update, errors, limits }) {
  const [text, setText] = useState(() => draft.areas.items.join('\n'));
  const onChange = (v) => {
    setText(v);
    update('areas.items', v.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, limits.areasMax));
  };
  return (
    <>
      <Field label="Cidades e bairros (um por linha)" error={errors['areas.items']}
        hint={`Até ${limits.areasMax}. Citar as cidades ajuda o Google a mostrar a empresa em buscas locais (ex.: "contractor in Katy").`}>
        {(a11y) => <textarea className="ed-input" rows={10} value={text} onChange={(e) => onChange(e.target.value)} {...a11y} />}
      </Field>
      <p className="ed-field__hint">{draft.areas.items.length} cidade(s) na página.</p>
    </>
  );
}

/* ---------- Areas › States (2026-12-17): sede e estados atendidos ---------- */
// Biblioteca (docs/doc_biblioteca_estilos.md): ## Input de texto, ## Input Select, ## Cores de fundo sem hover
const TXT = { root: 'edweb_texto_input', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' };
const txt = (label, value, onChange, opts = {}) => (
  <TextField classes={TXT} inputClass="edweb_input" label={label} value={value} onChange={onChange} {...opts} />
);

function LibSelect({ label, value, options, onChange, hint, error }) {
  const id = useId();
  return (
    <div className="edweb_input_select">
      <label className="edweb_rotulo" htmlFor={id}>{label}</label>
      <select className="edweb_select" id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([v, name]) => <option key={v} value={v}>{name}</option>)}
      </select>
      {error && <p className="edweb_error">{error}</p>}
      {hint && <p className="edweb_hint">{hint}</p>}
    </div>
  );
}

/** States › Sede: card da sede (título, texto, selo com link) e o marcador no mapa. */
export function AreasHqPanel({ draft, update, errors, limits }) {
  const hq = draft.areas.states.hq;
  const set = (k) => (v) => update(`areas.states.hq.${k}`, v);
  return (
    <>
      {txt('Nome da sede', hq.title, set('title'), { maxLength: limits.hqTitleMax, hint: 'Ex.: Marietta, GA (Headquarters). Vazio = sem o card da sede.' })}
      {txt('Texto da sede', hq.text, set('text'), { maxLength: limits.hqTextMax })}
      {txt('Texto do botão', hq.badge, set('badge'), { maxLength: limits.labelMax, hint: 'Botão com telefone à direita do card (ex.: Contact). Vazio = sem botão. Mostrar ou não: Estilo › Aparência.' })}
      {txt('Link do botão', hq.href, set('href'), { error: errors['areas.states.hq.href'], hint: 'Ex.: /contact ou tel:+14045551234. Vazio = botão sem link.' })}
    </>
  );
}

/** States › Estados: cada estado atendido (estado, nome, texto, cor da silhueta). */
export function AreasStatesPanel(props) {
  const { draft, update, errors, limits, site } = props;
  const list = limits.statesList ?? {};
  const palette = limits.statePalette ?? ['#2f6fd6'];
  const items = draft.areas.states.items;
  const free = Object.keys(list).find((c) => !items.some((it) => it.code === c)) ?? 'GA';
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {errors['areas.states.items'] && <p className="edweb_error">{errors['areas.states.items']}</p>}
      <ItemList {...props} path="areas.states.items" max={limits.statesMax} noun="estado"
        newItem={{ code: free, title: list[free] ?? '', text: '', color: palette[items.length % palette.length] }}
        head={(it) => ({ title: it.title || list[it.code] || 'Estado' })}>
        {(it, i, p) => (
          <>
            <LibSelect label="Estado" value={it.code} options={list} error={errors[`${p}.code`]}
              onChange={(v) => { update(`${p}.code`, v); if (!it.title || it.title === list[it.code]) update(`${p}.title`, list[v]); }} />
            {txt('Nome no card', it.title, (v) => update(`${p}.title`, v), { maxLength: limits.stateTitleMax })}
            <Textarea label="Texto" value={it.text} max={limits.stateTextMax} onChange={(v) => update(`${p}.text`, v)} />
            <ColorField component="edweb_cores_nohover" label="Cor do estado" value={it.color} groups={groups}
              error={errors[`${p}.color`]} hint="Cor da silhueta do estado no card." onChange={(v) => update(`${p}.color`, v)} />
          </>
        )}
      </ItemList>
    </>
  );
}

/**
 * States › Estilo › Personalizar (2026-12-17; ordem e status 2026-12-21). Biblioteca: ## Paleta de Cores (CoresPaleta / TextColorPanel
 * paletaNova, status verde/vermelho 4,5:1), ## Toggle Switch em linha (.edweb_toggle_switch), ## Botoes Segmentados (SegmentedField).
 * Cores de texto = textColors (Desktop | Mobile) de cada texto: títulos e subtítulos valem para todos os estados; os da sede, só para ela.
 */
const ST_RANGE = { root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' };
export function AreasStatesLookPanel(props) {
  const { draft, update, errors, site, limits } = props;
  const st = draft.areas.states;
  const look = { bg: '', badge: true, align: 'left', hqAlign: 'left', lines: true, gap: 16, vgap: 24, radius: 14, pin: '', ...(st.look ?? {}) };
  const set = (k) => (v) => update(`areas.states.look.${k}`, v);
  const switchId = useId();
  const linesId = useId();
  const ALIGN = [{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }];
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  // Fundo onde o texto fica: a cor dos cards; Automático / Transparente = o fundo do bloco (com o fundo Mobile dele)
  const ownBg = /^#[0-9a-f]{6}$/i.test(look.bg ?? '');
  const bgProps = ownBg ? { bgColor: look.bg } : { bgPath: 'areas.background' };
  // Títulos e subtítulos dos estados: caminho virtual "_all" aplicado em todos os estados
  const items = st.items ?? [];
  const vDraft = { ...draft, _all: { textColors: items[0]?.textColors ?? {} } };
  const vUpdate = (path, v) => {
    if (!path.startsWith('_all.')) return update(path, v);
    const [, , field, dev] = path.split('.'); // _all.textColors.<field>.<device>
    update('areas.states.items', items.map((it) => ({ ...it, textColors: { ...(it.textColors ?? {}), [field]: { ...(it.textColors?.[field] ?? {}), [dev]: v } } })));
  };
  const mixed = ['title', 'text'].some((f) => items.some((it) => JSON.stringify(it.textColors?.[f] ?? {}) !== JSON.stringify(items[0]?.textColors?.[f] ?? {})));
  return (
    <HeaderControls.Provider value="doc">
      {mixed && <p className="ed-warning" role="status">Os estados estavam com cores diferentes entre si. O que mudar aqui vale para todos.</p>}
      {items.length > 0 && <TextColorPanel {...props} {...bgProps} draft={vDraft} update={vUpdate} paletaNova path="_all.textColors.title" label="Cor dos títulos" />}
      {items.length > 0 && <TextColorPanel {...props} {...bgProps} draft={vDraft} update={vUpdate} paletaNova path="_all.textColors.text" label="Cor dos subtítulos" />}
      <TextColorPanel {...props} {...bgProps} paletaNova path="areas.states.hq.textColors.title" label="Cor do título da sede" />
      <TextColorPanel {...props} {...bgProps} paletaNova path="areas.states.hq.textColors.text" label="Cor do subtítulo da sede" />
      <CoresPaleta wrapInfo label="Cor do ícone (maps)" value={look.pin ?? ''} groups={groups} error={errors['areas.states.look.pin']}
        specials={[{ value: '', name: 'Automático' }]} hint="O alfinete do card da sede. Automático: a cor do texto do bloco."
        onChange={set('pin')} />
      {/* Cor de fundo logo após as cores (ordem pedida 2026-12-21) */}
      <CoresPaleta wrapInfo label="Cor de fundo" value={look.bg ?? ''} groups={groups} error={errors['areas.states.look.bg']}
        specials={[{ value: '', name: 'Automático' }, { value: 'transparent', name: 'Transparente' }]}
        hint="Fundo do card da sede e dos cards dos estados. Automático = o tom dos cards do bloco; Transparente = sem fundo. Fundo escuro deixa o texto claro."
        onChange={set('bg')} />
      {/* ## Toggle Switch em linha: .edweb_title > .edweb_rotulo + .edweb_wrap_toggle > input + label */}
      <div className="edweb_toggle_switch edweb-control">
        <div className="edweb_title"><span className="edweb_rotulo">Botão Contato</span></div>
        <div className="edweb_wrap_toggle">
          <input id={switchId} className="edweb_input_switch" type="checkbox" role="switch"
            checked={look.badge !== false} onChange={(e) => set('badge')(e.target.checked)} />
          <label className="edweb_label" htmlFor={switchId}>Exibir o botão no card da sede</label>
        </div>
        <div className="edweb_wrap_info"><p className="edweb_hint">Texto e link do botão ficam em Local › Sede.</p></div>
      </div>
      <SegmentedField label="Alinhamento do subtítulo da Sede" value={look.hqAlign ?? 'left'} options={ALIGN} onChange={set('hqAlign')}
        hint="O nome e o texto da sede (ex.: Marietta, GA (Headquarters))." />
      <SegmentedField label="Alinhamento do subtítulo dos estados" value={look.align ?? 'left'} options={ALIGN} onChange={set('align')}
        hint="Silhueta, nome e texto de cada estado." />
      {/* ## Input Range: .edweb_input_range > .edweb_title > .edweb_rotulo + .edweb_range (+ .edweb_wrap_info) */}
      <RangeField classes={ST_RANGE} label="Espaço entre os cards (horizontal)" unit="px" min={0} max={limits.statesGapMax ?? 64} value={look.gap ?? 16}
        onChange={set('gap')} hint="Distância lado a lado entre os cards dos estados." />
      <RangeField classes={ST_RANGE} label="Espaço entre os cards (vertical)" unit="px" min={0} max={limits.statesGapMax ?? 64} value={look.vgap ?? 24}
        onChange={set('vgap')} hint="Distância entre o card da sede e os cards dos estados (e entre linhas de cards, no celular)." />
      <RangeField classes={ST_RANGE} label="Arredondamento de cantos" unit="px" min={0} max={limits.cardRadiusMax ?? 32} value={look.radius ?? 14}
        onChange={set('radius')} hint="Cantos do card da sede e dos cards dos estados." />
      <div className="edweb_toggle_switch edweb-control">
        <div className="edweb_title"><span className="edweb_rotulo">Linhas</span></div>
        <div className="edweb_wrap_toggle">
          <input id={linesId} className="edweb_input_switch" type="checkbox" role="switch"
            checked={look.lines !== false} onChange={(e) => set('lines')(e.target.checked)} />
          <label className="edweb_label" htmlFor={linesId}>Contorno fino nos cards</label>
        </div>
      </div>
    </HeaderControls.Provider>
  );
}
// Cores de texto com Desktop e Mobile: o seletor All | Desktop | Mobile fica liberado
AreasStatesLookPanel.deviceAware = true;

/** Perguntas frequentes › Lista: pergunta e resposta. */
export function FaqPanel(props) {
  const { update, errors, limits } = props;
  return (
    <>
      <p className="ed-recommend" role="status">
        As perguntas também vão para o Google como dados estruturados: elas podem aparecer direto no resultado da busca.
      </p>
      <ItemList {...props} path="faq.items" max={limits.faqMax} noun="pergunta" newItem={{ q: '', a: '' }}
        head={(qa, i) => ({ title: qa.q || `Pergunta ${i + 1}` })}>
        {(qa, i, p) => (
          <>
            <TextField label="Pergunta" value={qa.q} maxLength={limits.questionMax} error={errors[p]} onChange={(v) => update(`${p}.q`, v)} />
            <Textarea label="Resposta" rows={5} value={qa.a} max={limits.answerMax} onChange={(v) => update(`${p}.a`, v)} />
          </>
        )}
      </ItemList>
    </>
  );
}
