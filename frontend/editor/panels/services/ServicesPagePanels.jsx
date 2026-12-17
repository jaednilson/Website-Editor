/** Painéis específicos da página Services (componente "services"). */
import { useState } from 'react';
import { Button, Field, IconButton, ImageUpload, TextField } from '../../ui/index.js';
import { ICON_NAMES, ServiceIcon } from '../home/ServicesCardsPanel.jsx';
import { ItemList, Textarea, ValuesItemsPanel } from '../about/AboutPagePanels.jsx';

/** Por que nos escolher › Cards (mesmo painel dos valores da About). */
export const WhyItemsPanel = (props) => <ValuesItemsPanel {...props} block="why" />;

/** Serviços › Lista: ícone, nome, descrição, itens incluídos e foto de cada serviço.
 *  path: list.items — Serviços e Serviços 2 usam a mesma lista (2026-12-17). */
export function ServicesListPanel({ path = 'list.items', ...props }) {
  const { update, api, errors, limits, images } = props;
  return (
    <>
      <p className="ed-field__hint">
        Cada serviço ganha um endereço próprio (ex.: /services#kitchen-remodeling): use nos links dos cards da home.
      </p>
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
