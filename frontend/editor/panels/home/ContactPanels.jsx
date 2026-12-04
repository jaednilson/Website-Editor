/** Painéis específicos do bloco 6 — Chamada final + contato. */
import { useState } from 'react';
import { Button, Field, IconButton, Segmented, TextField } from '../../ui/index.js';

/** Contato › Bloco › Layout: alinhamento do conteúdo. */
export function ContactLayoutPanel({ draft, update }) {
  return (
    <Field label="Alinhamento do conteúdo">
      {() => (
        <Segmented label="Alinhamento" value={draft.contact.align} onChange={(v) => update('contact.align', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }]} />
      )}
    </Field>
  );
}

const VALUE_FIELD = {
  phone: { label: 'Número para ligar', placeholder: '+17135550123', hint: 'Só números, com código do país (+1 nos EUA). É o que o celular disca ao tocar.' },
  email: { label: 'E-mail de destino', placeholder: 'contato@empresa.com', hint: 'Abre o aplicativo de e-mail do visitante.' },
};

/** Um contato ainda com dado de exemplo? */
const isExample = (it) => /example\.com|\(000\)/.test(`${it.label} ${it.value}`) || /^\+?1?0{7,}$/.test(it.value);

/** Contato › Contatos: telefone, e-mail, área e horário (até 4). */
export function ContactInfoPanel({ draft, update, errors, limits }) {
  const items = draft.contact.info;
  const [open, setOpen] = useState(0);
  const setItems = (next) => update('contact.info', next);
  const types = limits.infoTypes;
  const examples = items.filter(isExample).length;

  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    setOpen(i + dir);
  };
  const setType = (i, type) => {
    const next = items.slice();
    next[i] = { ...next[i], type, value: VALUE_FIELD[type] ? next[i].value : '' };
    setItems(next);
  };

  return (
    <>
      <p className={examples ? 'ed-warning' : 'ed-recommend'} role="status">
        {examples
          ? `${examples} contato(s) ainda com dados de exemplo. Troque pelo telefone e e-mail reais antes de divulgar o site.`
          : 'Telefone e e-mail viram links: no celular, um toque liga ou abre o e-mail.'}
      </p>
      {errors['contact.info'] && <p className="ed-field__error">{errors['contact.info']}</p>}
      <ol className="ed-list">
        {items.map((item, i) => {
          const hasError = Object.keys(errors).some((k) => k.startsWith(`contact.info.${i}.`));
          const vf = VALUE_FIELD[item.type];
          return (
            <li key={i} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
              <div className="ed-card-item__head">
                <button type="button" className="ed-card-item__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="ed-card-item__thumb" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={types[item.type]?.icon} /></svg>
                  </span>
                  <span className="ed-card-item__title">{item.label || types[item.type]?.name}{isExample(item) ? ' (exemplo)' : ''}</span>
                  {hasError && <span className="window_edit__error" title="Há erros aqui" />}
                </button>
                <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton icon="down" label="Mover para baixo" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton icon="trash" label="Remover contato" variant="danger" disabled={items.length <= 1}
                  onClick={() => { setItems(items.filter((_, j) => j !== i)); setOpen(-1); }} />
              </div>

              {open === i && (
                <div className="ed-card-item__body">
                  <Field label="Tipo">
                    {(a11y) => (
                      <select className="ed-select" value={item.type} onChange={(e) => setType(i, e.target.value)} {...a11y}>
                        {Object.entries(types).map(([id, t]) => <option key={id} value={id}>{t.name}</option>)}
                      </select>
                    )}
                  </Field>
                  <TextField label="Texto exibido" value={item.label} maxLength={limits.infoLabelMax}
                    error={errors[`contact.info.${i}.label`]} onChange={(v) => update(`contact.info.${i}.label`, v)} />
                  {vf && (
                    <TextField label={vf.label} placeholder={vf.placeholder} hint={vf.hint} value={item.value}
                      error={errors[`contact.info.${i}.value`]} onChange={(v) => update(`contact.info.${i}.value`, v.trim())} />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Button icon="plus" disabled={items.length >= limits.infoMax}
        onClick={() => { setItems([...items, { type: 'area', label: '', value: '' }]); setOpen(items.length); }}>
        Adicionar contato {items.length >= limits.infoMax && `(máx. ${limits.infoMax})`}
      </Button>
    </>
  );
}
