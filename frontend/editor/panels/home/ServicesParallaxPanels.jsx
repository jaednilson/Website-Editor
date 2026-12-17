/** Serviços › Cards Parallax: lista de cards (foto, título, texto e botão) e Aparência. */
import { useState } from 'react';
import { Button, Field, IconButton, ImageUpload, RangeField, Segmented, TextField } from '../../ui/index.js';

const P = 'services.parallax';

/** Cards Parallax › Cards: adicionar, remover, reordenar e editar cada card. */
export function ServicesParallaxItemsPanel({ draft, update, api, errors, limits, images, locks = false }) {
  const items = draft.services.parallax.items;
  const [open, setOpen] = useState(0);
  const setItems = (next) => update(`${P}.items`, next);

  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    setOpen(i + dir);
  };
  const add = () => {
    setItems([...items, { image: null, alt: '', title: 'Novo card', text: '', button: { label: '', href: '' } }]);
    setOpen(items.length);
  };

  return (
    <>
      {/* locks (2026-12-17): a mesma lista mostrada pelo elemento Locks (card de projeto) */}
      <p className="ed-field__hint">{locks
        ? 'Os mesmos cards do Cards Parallax: foto, título, texto e link são compartilhados.'
        : 'Só o título aparece na foto. Ao passar o mouse, a foto sobe devagar e revela o texto e o botão. No celular, tudo já aparece aberto.'}</p>
      {errors[`${P}.items`] && <p className="ed-field__error">{errors[`${P}.items`]}</p>}
      <ol className="ed-list">
        {items.map((item, i) => {
          const key = `${P}.items.${i}`;
          const hasError = Object.keys(errors).some((k) => k.startsWith(`${key}.`));
          const thumb = item.image?.variants?.[0]?.src;
          return (
            <li key={i} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
              <div className="ed-card-item__head">
                <button type="button" className="ed-card-item__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="ed-card-item__thumb">{thumb ? <img src={thumb} alt="" /> : null}</span>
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
                  <ImageUpload
                    api={api}
                    preset="parallax-img"
                    policy={images['parallax-img']}
                    value={item.image}
                    error={errors[`${key}.image`]}
                    removeLabel="Remover foto"
                    placeholderScale={0.2}
                    onChange={(media) => update(`${key}.image`, media)}
                  />
                  {item.image && (
                    <TextField label="Texto alternativo" hint="Descreva a foto (ex.: Designer criando uma logomarca no computador)."
                      value={item.alt} maxLength={limits.imageAltMax} error={errors[`${key}.alt`]}
                      onChange={(v) => update(`${key}.alt`, v)} />
                  )}
                  <TextField label="Título" hint={locks ? 'Embaixo da foto.' : 'Sempre visível sobre a foto.'} value={item.title} maxLength={limits.parallaxTitleMax}
                    error={errors[`${key}.title`]} onChange={(v) => update(`${key}.title`, v)} />
                  <Field label="Texto" hint={locks ? 'Embaixo do título.' : 'Aparece ao passar o mouse.'} error={errors[`${key}.text`]}>
                    {(a11y) => (
                      <textarea className="ed-input" rows={3} maxLength={limits.parallaxTextMax} value={item.text}
                        onChange={(e) => update(`${key}.text`, e.target.value.replace(/\s*\n\s*/g, ' '))} {...a11y} />
                    )}
                  </Field>
                  <TextField label={locks ? 'Texto do link' : 'Texto do botão'} placeholder={locks ? draft.services.linkLabel : 'Saiba mais'} value={item.button.label} maxLength={limits.parallaxLabelMax}
                    error={errors[`${key}.button.label`]} onChange={(v) => update(`${key}.button.label`, v)} />
                  <TextField label={locks ? 'Link (opcional)' : 'Link do botão (opcional)'} hint={locks ? 'Sem link, o card fica sem o link com seta.' : 'Sem link, o card fica sem botão.'} placeholder="/services, #secao ou https://..."
                    value={item.button.href} error={errors[`${key}.button.href`]} onChange={(v) => update(`${key}.button.href`, v)} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Button icon="plus" disabled={items.length >= limits.parallaxMax} onClick={add}>
        Adicionar card {items.length >= limits.parallaxMax && `(máx. ${limits.parallaxMax})`}
      </Button>
    </>
  );
}

/** Cards Parallax › Estilo › Aparência: colunas, altura e cantos. */
export function ServicesParallaxStylePanel({ draft, update, limits }) {
  const px = draft.services.parallax;
  return (
    <>
      <Field label="Colunas (desktop)" hint="No tablet são 2 colunas e no celular 1.">
        {() => (
          <Segmented label="Colunas" value={String(px.columns)} onChange={(v) => update(`${P}.columns`, Number(v))}
            options={limits.columns.map((c) => ({ value: String(c), label: `${c} colunas` }))} />
        )}
      </Field>
      <RangeField label="Altura dos cards" unit="px" min={limits.parallaxHeightMin} max={limits.parallaxHeightMax}
        value={px.height} onChange={(v) => update(`${P}.height`, v)} />
      <RangeField label="Arredondamento (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
        value={px.radius} onChange={(v) => update(`${P}.radius`, v)} />
    </>
  );
}

/** Locks › Estilo › Aparência (2026-12-17): colunas, proporção da foto e cantos. */
const LK_RATIOS = [
  { value: '16/9', label: '16:9' }, { value: '4/3', label: '4:3' }, { value: '1/1', label: '1:1' }, { value: '3/4', label: '3:4' },
];
// Biblioteca de estilos (docs/doc_biblioteca_estilos.md): ## Botoes Segmentados e ## Input Range
const LK_SEGMENTED = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };
const LK_RANGE = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
export function ServicesLocksStylePanel({ draft, update, limits }) {
  const lk = draft.services.locks;
  return (
    <>
      <div className="edweb_botoes_segmentados">
        <span className="edweb_rotulo">Colunas (desktop)</span>
        <Segmented label="Colunas" value={String(lk.columns)} classes={LK_SEGMENTED} onChange={(v) => update('services.locks.columns', Number(v))}
          options={limits.columns.map((c) => ({ value: String(c), label: `${c} colunas` }))} />
        <p className="edweb_hint">No tablet são 2 colunas e no celular 1.</p>
      </div>
      <div className="edweb_botoes_segmentados">
        <span className="edweb_rotulo">Proporção da foto</span>
        <Segmented label="Proporção da foto" value={lk.ratio} classes={LK_SEGMENTED} onChange={(v) => update('services.locks.ratio', v)} options={LK_RATIOS} />
        <p className="edweb_hint">A foto é recortada no centro. 3:4 mostra a foto inteira (retrato).</p>
      </div>
      <RangeField classes={LK_RANGE} label="Arredondamento (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
        value={lk.radius} onChange={(v) => update('services.locks.radius', v)} />
    </>
  );
}

/** Modelos dos Cards Parallax (mesmos valores de HomeSchema::PARALLAX_MODELS no PHP). */
const PX_MODELS = [
  { id: 'rise', name: 'Revelar (original)', desc: 'Só o título aparece. Ao passar o mouse, a foto sobe devagar e o texto e o botão surgem.' },
  { id: 'open', name: 'Sempre aberto', desc: 'Título, texto e botão sempre visíveis embaixo; só a foto se move ao passar o mouse.' },
  { id: 'zoom', name: 'Zoom', desc: 'A foto aproxima devagar em vez de subir, enquanto o texto é revelado.' },
  { id: 'slide', name: 'Deslizar lateral', desc: 'Texto à esquerda. A foto anda para o lado e o texto entra pela esquerda.' },
  { id: 'frame', name: 'Moldura', desc: 'Uma moldura fina surge por dentro do card enquanto o texto é revelado.' },
  { id: 'lift', name: 'Elevar', desc: 'O card sobe com sombra maior e a foto desce: as direções opostas dão profundidade.' },
  { id: 'glass', name: 'Vidro', desc: 'O conteúdo fica num painel de vidro fosco que sobe e cresce sobre a foto.' },
  { id: 'accent', name: 'Cor de destaque', desc: 'Foto em preto e branco que ganha cor ao passar o mouse; sombra na cor de destaque.' },
];

/** Miniatura: o card já no estado "mouse em cima" (com uma seta indicando o movimento da foto). */
function PxMini({ model }) {
  return (
    <span className={`ed-px-mini ed-px-mini--${model}`} aria-hidden="true">
      {[0, 1].map((i) => (
        <span key={i} className={`ed-px-mini__card${i === 1 ? ' is-hover' : ''}`}>
          <span className="ed-px-mini__img" />
          <span className="ed-px-mini__shade" />
          <span className="ed-px-mini__content">
            <i className="ed-px-mini__title" />
            <i className="ed-px-mini__text" />
            <i className="ed-px-mini__btn" />
          </span>
        </span>
      ))}
    </span>
  );
}

/** Cards Parallax › Modelos › Escolher modelo. */
export function ServicesParallaxModelsPanel({ draft, update }) {
  const current = draft.services.parallax.model ?? 'rise';
  return (
    <>
      <p className="ed-field__hint">Em cada miniatura: à esquerda o card parado, à direita com o mouse em cima.</p>
      <div className="ed-models" role="radiogroup" aria-label="Modelo dos Cards Parallax">
        {PX_MODELS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={current === m.id}
            className={`ed-model${current === m.id ? ' is-active' : ''}`}
            onClick={() => update(`${P}.model`, m.id)}>
            <span className="ed-model__preview"><PxMini model={m.id} /></span>
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
      {!draft.services.parallaxVisible && (
        <p className="ed-warning" role="status">Os Cards Parallax estão desligados. Ligue em Serviços › Elementos.</p>
      )}
    </>
  );
}
