import { useState } from 'react';
import { Button, Field, IconButton, TextField } from '../../ui/index.js';

export const ICON_NAMES = {
  home: 'Casa', building: 'Prédio', tools: 'Ferramentas', roof: 'Telhado', paint: 'Pintura',
  hammer: 'Martelo', ruler: 'Régua', shield: 'Garantia', truck: 'Entrega', leaf: 'Sustentável',
};

export function ServiceIcon({ path, size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
  );
}

/** Serviços › Cards › Lista: adicionar, remover, reordenar e editar cada card. */
export default function ServicesCardsPanel({ draft, update, errors, limits }) {
  const s = draft.services;
  const items = s.items;
  const [open, setOpen] = useState(0);
  const setItems = (next) => update('services.items', next);

  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    setOpen(i + dir);
  };
  const add = () => {
    setItems([...items, { icon: 'hammer', title: 'New service', text: '', href: '' }]);
    setOpen(items.length);
  };

  return (
    <>
      <TextField label="Texto do link dos cards" hint="Aparece nos cards que têm link (ex.: Learn more)."
        value={s.linkLabel} maxLength={limits.linkLabelMax} error={errors['services.linkLabel']}
        onChange={(v) => update('services.linkLabel', v)} />
      {errors['services.items'] && <p className="ed-field__error">{errors['services.items']}</p>}

      <ol className="ed-list">
        {items.map((item, i) => {
          const hasError = Object.keys(errors).some((k) => k.startsWith(`services.items.${i}.`));
          return (
            <li key={i} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
              <div className="ed-card-item__head">
                <button type="button" className="ed-card-item__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="ed-card-item__icon"><ServiceIcon path={limits.icons[item.icon]} /></span>
                  <span className="ed-card-item__title">{item.title || `Card ${i + 1}`}</span>
                  {hasError && <span className="window_edit__error" title="Há erros aqui" />}
                </button>
                <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton icon="down" label="Mover para baixo" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton icon="trash" label="Remover card" variant="danger" disabled={items.length <= 1}
                  onClick={() => { setItems(items.filter((_, j) => j !== i)); setOpen(-1); }} />
              </div>

              {open === i && (
                <div className="ed-card-item__body">
                  <Field label="Ícone">
                    {() => (
                      <div className="ed-icon-grid" role="radiogroup" aria-label="Ícone do serviço">
                        {Object.entries(limits.icons).map(([key, path]) => (
                          <button key={key} type="button" role="radio" aria-checked={item.icon === key} title={ICON_NAMES[key] ?? key}
                            className={`ed-icon-grid__cell${item.icon === key ? ' is-active' : ''}`}
                            onClick={() => update(`services.items.${i}.icon`, key)}>
                            <ServiceIcon path={path} />
                          </button>
                        ))}
                      </div>
                    )}
                  </Field>
                  <TextField label="Nome do serviço" value={item.title} maxLength={limits.itemTitleMax}
                    error={errors[`services.items.${i}.title`]} onChange={(v) => update(`services.items.${i}.title`, v)} />
                  <Field label="Descrição" error={errors[`services.items.${i}.text`]}>
                    {(a11y) => (
                      <textarea className="ed-input" rows={3} maxLength={limits.itemTextMax} value={item.text}
                        onChange={(e) => update(`services.items.${i}.text`, e.target.value.replace(/\s*\n\s*/g, ' '))} {...a11y} />
                    )}
                  </Field>
                  <TextField label="Link (opcional)" placeholder="/pagina, #secao ou https://..." value={item.href}
                    error={errors[`services.items.${i}.href`]} onChange={(v) => update(`services.items.${i}.href`, v)} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Button icon="plus" disabled={items.length >= limits.itemsMax} onClick={add}>
        Adicionar card {items.length >= limits.itemsMax && `(máx. ${limits.itemsMax})`}
      </Button>
    </>
  );
}
