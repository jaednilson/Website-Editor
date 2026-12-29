/** Painéis do footer (global): chamada final + contatos, layout e modelos. */
import { useState } from 'react';
import { Button, Field, IconButton, Segmented, TextField, SegmentedField } from '../../ui/index.js';
import { useRequestedItem } from '../../lib/openItem.js';

/** Contato › Estilo › Layout: alinhamento do conteúdo. */
export function ContactLayoutPanel({ draft, update }) {
  return (
    <SegmentedField label="Alinhamento do conteúdo" groupLabel="Alinhamento" hint={['split', 'band'].includes(draft.contact.model) ? 'O modelo atual (Dividido/Faixa) já tem arrumação própria, sempre à esquerda.' : undefined} value={draft.contact.align} onChange={(v) => update('contact.align', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }]} />
  );
}

const VALUE_FIELD = {
  phone: { label: 'Número para ligar', placeholder: '+17135550123', hint: 'Só números, com código do país (+1 nos EUA). É o que o celular disca ao tocar.' },
  email: { label: 'E-mail de destino', placeholder: 'contato@empresa.com', hint: 'Abre o aplicativo de e-mail do visitante.' },
};

/** Um contato ainda com dado de exemplo? */
const isExample = (it) => /example\.com|\(000\)/.test(`${it.label} ${it.value}`) || /^\+?1?0{7,}$/.test(it.value);

/** Contato › Contatos: telefone, e-mail, área e horário (até 4). */
export function ContactInfoPanel({ draft, update, errors, limits, path = 'contact.info', min = 1 }) {
  // path: lista de contatos (footer: contact.info · página Contact: form.info)
  const items = path.split('.').reduce((o, k) => o?.[k], draft) ?? [];
  // clique no item na tela abre este item (2026-12-20)
  const [open, setOpen] = useState(0);
  useRequestedItem(`${path}`, setOpen);
  const setItems = (next) => update(path, next);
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
      {errors[path] && <p className="ed-field__error">{errors[path]}</p>}
      <ol className="ed-list">
        {items.map((item, i) => {
          const hasError = Object.keys(errors).some((k) => k.startsWith(`${path}.${i}.`));
          const vf = VALUE_FIELD[item.type];
          return (
            <li key={i} data-ed-list-item={`${path}:${i}`} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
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
                <IconButton icon="trash" label="Remover contato" variant="danger" disabled={items.length <= min}
                  onClick={() => { setItems(items.filter((_, j) => j !== i)); setOpen(-1); }} />
              </div>

              {open === i && (
                <div className="ed-card-item__body">
                  <Field label="Tipo" classes={{ root: 'edweb_input_select', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' }}>
                    {(a11y) => (
                      <select className="edweb_select" value={item.type} onChange={(e) => setType(i, e.target.value)} {...a11y}>
                        {Object.entries(types).map(([id, t]) => <option key={id} value={id}>{t.name}</option>)}
                      </select>
                    )}
                  </Field>
                  <TextField label="Texto exibido" value={item.label} maxLength={limits.infoLabelMax}
                    error={errors[`${path}.${i}.label`]} onChange={(v) => update(`${path}.${i}.label`, v)} />
                  {vf && (
                    <TextField label={vf.label} placeholder={vf.placeholder} hint={vf.hint} value={item.value}
                      error={errors[`${path}.${i}.value`]} onChange={(v) => update(`${path}.${i}.value`, v.trim())} />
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

/* ---------- Modelos (mesmos valores de FooterSchema::CONTACT_MODELS no PHP) ---------- */

export const ACCENT = '#c2410c';
const isDarkHex = (hex) => {
  const n = parseInt(String(hex).slice(1), 16);
  if (Number.isNaN(n)) return true;
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 150;
};

/** Miniatura de um modelo (wireframe 240×100 com a cor de fundo atual). */
export function Wire({ bg, children }) {
  const fg = isDarkHex(bg) ? '#ffffff' : '#1b1f24';
  return (
    <svg className="ed-wire" viewBox="0 0 240 100" aria-hidden="true">
      <rect width="240" height="100" fill={bg} />
      {children(fg)}
    </svg>
  );
}
export const Bar = ({ x, y, w, h = 4, c, o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} opacity={o} />;
export const Btn = ({ x, y, w = 40, h = 10 }) => <rect x={x} y={y} width={w} height={h} rx="2" fill={ACCENT} />;
export const Info = ({ x, y, c, w = 30, r = 2.5 }) => (<><circle cx={x + r} cy={y + 2} r={r} fill={c} opacity=".8" /><Bar x={x + r * 2 + 4} y={y} w={w} c={c} o=".75" /></>);

export const CONTACT_MODELS = [
  {
    id: 'classic', name: 'Clássico (original)',
    desc: 'Título, texto e botão empilhados; contatos numa faixa abaixo de uma linha.',
    wire: (bg) => <Wire bg={bg}>{(c) => (<>
      <Bar x={70} y={14} w={100} h={8} c={c} /><Bar x={58} y={28} w={124} c={c} o=".6" /><Btn x={100} y={38} />
      <rect x="20" y="60" width="200" height="1" fill={c} opacity=".3" />
      <Info x={22} y={72} c={c} /><Info x={72} y={72} c={c} /><Info x={122} y={72} c={c} /><Info x={172} y={72} c={c} />
    </>)}</Wire>,
  },
  {
    id: 'split', name: 'Dividido',
    desc: 'Chamada à esquerda e contatos em lista à direita, com rótulos (Call, Email...).',
    wire: (bg) => <Wire bg={bg}>{(c) => (<>
      <Bar x={16} y={24} w={96} h={8} c={c} /><Bar x={16} y={38} w={104} c={c} o=".6" /><Btn x={16} y={50} />
      <rect x="138" y="14" width="1" height="72" fill={c} opacity=".3" />
      {[18, 34, 50, 66].map((y) => <Info key={y} x={150} y={y} c={c} r={4} w={56} />)}
    </>)}</Wire>,
  },
  {
    id: 'band', name: 'Faixa',
    desc: 'Título e botão na mesma linha; contatos espalhados por toda a largura.',
    wire: (bg) => <Wire bg={bg}>{(c) => (<>
      <Bar x={16} y={20} w={112} h={8} c={c} /><Bar x={16} y={34} w={124} c={c} o=".6" /><Btn x={180} y={24} w={44} h={12} />
      <rect x="16" y="56" width="208" height="1" fill={c} opacity=".3" />
      <Info x={16} y={70} c={c} /><Info x={74} y={70} c={c} /><Info x={132} y={70} c={c} /><Info x={186} y={70} c={c} />
    </>)}</Wire>,
  },
  {
    id: 'card', name: 'Cartão',
    desc: 'Tudo dentro de um cartão claro sobre a cor do bloco. Destaca bem em fundos escuros.',
    wire: (bg) => <Wire bg={bg}>{() => (<>
      <rect x="30" y="8" width="180" height="84" rx="6" fill="#ffffff" />
      <Bar x={46} y={20} w={92} h={8} c="#1b1f24" /><Bar x={46} y={33} w={110} c="#1b1f24" o=".5" /><Btn x={46} y={43} w={36} />
      <rect x="46" y="60" width="148" height="1" fill="#1b1f24" opacity=".15" />
      <Info x={46} y={68} c={ACCENT} r={3.5} /><Info x={122} y={68} c={ACCENT} r={3.5} /><Info x={46} y={80} c={ACCENT} r={3.5} /><Info x={122} y={80} c={ACCENT} r={3.5} />
    </>)}</Wire>,
  },
  {
    id: 'tiles', name: 'Blocos',
    desc: 'Cada contato num quadro com ícone em destaque. Bom com os 4 contatos preenchidos.',
    wire: (bg) => <Wire bg={bg}>{(c) => (<>
      <Bar x={74} y={10} w={92} h={8} c={c} /><Bar x={62} y={23} w={116} c={c} o=".6" /><Btn x={100} y={32} w={40} h={9} />
      {[16, 70, 124, 178].map((x) => (
        <g key={x}>
          <rect x={x} y="52" width="46" height="38" rx="4" fill={c} fillOpacity=".06" stroke={c} strokeOpacity=".3" />
          <circle cx={x + 23} cy="64" r="6" fill={c} opacity=".35" /><Bar x={x + 9} y={76} w={28} c={c} o=".75" />
        </g>
      ))}
    </>)}</Wire>,
  },
  {
    id: 'phone', name: 'Destaque no telefone',
    desc: 'O primeiro telefone da lista vira um número grande, para quem prefere ligar.',
    wire: (bg) => <Wire bg={bg}>{(c) => (<>
      <Bar x={74} y={10} w={92} h={8} c={c} /><Bar x={62} y={23} w={116} c={c} o=".6" />
      <circle cx="78" cy="45" r="8" fill={ACCENT} /><Bar x={92} y={40} w={74} h={10} c={c} />
      <Btn x={100} y={62} w={40} h={9} />
      <Info x={44} y={84} c={c} w={24} /><Info x={100} y={84} c={c} w={24} /><Info x={156} y={84} c={c} w={24} />
    </>)}</Wire>,
  },
];

/** Contato › Modelos › Escolher modelo. */
export function ContactModelsPanel({ draft, update }) {
  const c = draft.contact;
  const hasPhone = c.info.some((it) => it.type === 'phone');
  return (
    <>
      <p className="ed-recommend" role="status">O modelo muda só a arrumação. Título, texto, botão, contatos e cores continuam os mesmos.</p>
      <div className="ed-models" role="radiogroup" aria-label="Modelo do bloco de contato">
        {CONTACT_MODELS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={c.model === m.id}
            className={`ed-model${c.model === m.id ? ' is-active' : ''}`}
            onClick={() => update('contact.model', m.id)}>
            <span className="ed-model__preview ed-model__preview--wire">{m.wire(c.background)}</span>
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
      {c.model === 'phone' && (!c.infoVisible || !hasPhone) && (
        <p className="ed-warning" role="status">Este modelo destaca o primeiro telefone, mas {c.infoVisible ? 'não há telefone na lista de contatos' : 'os contatos estão desligados em Elementos'}.</p>
      )}
    </>
  );
}
