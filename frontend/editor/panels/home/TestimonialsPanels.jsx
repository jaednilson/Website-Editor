/** Painéis específicos do bloco 5 — Depoimentos. */
import { useState } from 'react';
import { Button, Field, IconButton, RangeField, TextField } from '../../ui/index.js';
import { useRequestedItem } from '../../lib/openItem.js';

const STAR = 'M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z';

/** Seletor de nota (1 a 5 estrelas). */
function RatingPicker({ value, onChange }) {
  return (
    <div className="ed-rating" role="radiogroup" aria-label="Nota">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} de 5`}
          className={`ed-rating__star${n <= value ? ' is-on' : ''}`} onClick={() => onChange(n)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={STAR} /></svg>
        </button>
      ))}
    </div>
  );
}

/** Depoimentos › Lista: adicionar, remover, reordenar e editar (texto, nome, identificação, nota). */
export function TestimonialsItemsPanel({ draft, update, errors, limits }) {
  const items = draft.testimonials.items;
  // clique no item na tela abre este item (2026-12-20)
  const [open, setOpen] = useState(0);
  useRequestedItem('testimonials.items', setOpen);
  const setItems = (next) => update('testimonials.items', next);
  const placeholders = items.filter((it) => it.quote.startsWith(limits.testimonialPlaceholder)).length;

  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    setOpen(i + dir);
  };

  return (
    <>
      <p className={placeholders ? 'ed-warning' : 'ed-recommend'} role="status">
        {placeholders
          ? `${placeholders} depoimento(s) ainda com texto de modelo. Publique apenas depoimentos reais, com autorização do cliente — depoimentos inventados enganam o visitante.`
          : 'Use apenas depoimentos reais, com autorização do cliente.'}
      </p>
      {errors['testimonials.items'] && <p className="ed-field__error">{errors['testimonials.items']}</p>}
      <ol className="ed-list">
        {items.map((item, i) => {
          const hasError = Object.keys(errors).some((k) => k.startsWith(`testimonials.items.${i}.`));
          const isPlaceholder = item.quote.startsWith(limits.testimonialPlaceholder);
          return (
            <li key={i} data-ed-list-item={`testimonials.items:${i}`} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
              <div className="ed-card-item__head">
                <button type="button" className="ed-card-item__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="ed-card-item__avatar">{item.name ? item.name.trim().slice(0, 1).toUpperCase() : '?'}</span>
                  <span className="ed-card-item__title">{item.name || `Depoimento ${i + 1}`}{isPlaceholder ? ' (modelo)' : ''}</span>
                  {hasError && <span className="window_edit__error" title="Há erros aqui" />}
                </button>
                <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton icon="down" label="Mover para baixo" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton icon="trash" label="Remover depoimento" variant="danger" disabled={items.length <= 1}
                  onClick={() => { setItems(items.filter((_, j) => j !== i)); setOpen(-1); }} />
              </div>

              {open === i && (
                <div className="ed-card-item__body">
                  <Field label="Depoimento" error={errors[`testimonials.items.${i}.quote`]}>
                    {(a11y) => (
                      <textarea className="ed-input" rows={4} maxLength={limits.quoteMax} value={item.quote}
                        onChange={(e) => update(`testimonials.items.${i}.quote`, e.target.value.replace(/\s*\n\s*/g, ' '))} {...a11y} />
                    )}
                  </Field>
                  <TextField label="Nome do cliente" value={item.name} maxLength={limits.personMax}
                    error={errors[`testimonials.items.${i}.name`]} onChange={(v) => update(`testimonials.items.${i}.name`, v)} />
                  <TextField label="Identificação" placeholder="Homeowner · Houston, TX" value={item.role} maxLength={limits.personRoleMax}
                    onChange={(v) => update(`testimonials.items.${i}.role`, v)} />
                  <Field label="Nota">
                    {() => <RatingPicker value={item.rating} onChange={(n) => update(`testimonials.items.${i}.rating`, n)} />}
                  </Field>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Button icon="plus" disabled={items.length >= limits.testimonialsMax}
        onClick={() => { setItems([...items, { quote: '', name: '', role: '', rating: 5 }]); setOpen(items.length); }}>
        Adicionar depoimento {items.length >= limits.testimonialsMax && `(máx. ${limits.testimonialsMax})`}
      </Button>
    </>
  );
}

/** Depoimentos › Estilo › Aparência: cantos dos cards. */
export function TestimonialsStylePanel({ draft, update, limits }) {
  return (
    <RangeField label="Arredondamento dos cards (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
      value={draft.testimonials.radius} onChange={(v) => update('testimonials.radius', v)} />
  );
}
