/** Serviços › Elementos Opcionais: a lista única de serviços (ServicesItemsPanel) e a Aparência de cada elemento. */
import { useMemo, useState } from 'react';
import { Button, Field, IconButton, ImageUpload, RangeField, Segmented, TextField, SegmentedField } from '../../ui/index.js';
import { ICON_NAMES, ServiceIcon } from './ServicesCardsPanel.jsx';
import TextColorPanel from './TextColorPanel.jsx';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
import { HeaderControls } from '../../ui/ControlTitle.jsx';
import { colorGroups } from '../../lib/colorGroups.js';
import { isDark } from '../../lib/color.js';
import { getIn } from '../../lib/path.js';
import { useRequestedItem } from '../../lib/openItem.js';

const P = 'services.parallax';

/**
 * Serviços › Elementos Opcionais (2026-12-20): a MESMA lista nos três elementos (Cards/Advantage, Cards Parallax/Caseart
 * e Locks) — trocar o elemento muda só a aparência. Cada serviço: imagem, ícone (opcional: aparece sem imagem),
 * Nome do serviço, Descrição, Botão e Link (opcional). Nomes pensados para quem monta o site (inclusive a IA);
 * na edição direta pela tela continuam "Título" e "Subtítulo".
 * iconOnly (Advantage, 2026-12-20): o modelo não tem imagem — a escolha do ícone fica no lugar da imagem (sem o "sem ícone").
 */
export function ServicesItemsPanel({ draft, update, api, errors, limits, images, iconOnly = false }) {
  const items = draft.services.parallax.items;
  const [open, setOpen] = useState(0);
  const setItems = (next) => update(`${P}.items`, next);
  // Clique num card na tela (2026-12-20): abre este painel com aquele serviço aberto
  useRequestedItem(`${P}.items`, setOpen);

  const move = (i, dir) => {
    const next = items.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    setOpen(i + dir);
  };
  const add = () => {
    // Textos vazios: a prévia mostra "Novo Serviço", um Lorem ipsum e "Learn more" até a primeira letra (2026-12-20).
    // Ícone: o sistema escolhe o primeiro ainda não usado na lista (todos usados: segue a ordem).
    const names = Object.keys(limits.icons ?? {});
    const used = new Set(items.map((it) => it.icon));
    const icon = names.find((n) => !used.has(n)) ?? names[items.length % (names.length || 1)] ?? '';
    setItems([...items, { image: null, alt: '', icon, title: '', text: '', button: { label: '', href: '' } }]);
    setOpen(items.length);
  };

  return (
    <>
      <p className="ed-field__hint">A mesma lista vale para os três elementos opcionais; trocar o elemento muda só a aparência.</p>
      {errors[`${P}.items`] && <p className="ed-field__error">{errors[`${P}.items`]}</p>}
      <ol className="ed-list">
        {items.map((item, i) => {
          const key = `${P}.items.${i}`;
          const hasError = Object.keys(errors).some((k) => k.startsWith(`${key}.`));
          const thumb = iconOnly ? null : item.image?.variants?.[0]?.src;
          const iconPicker = (
            <Field label={iconOnly ? 'Ícone' : 'Ícone (opcional)'} hint={iconOnly ? undefined : 'Aparece quando o serviço não tem imagem.'}>
              {() => (
                <div className="ed-icon-grid" role="radiogroup" aria-label="Ícone do serviço">
                  {!iconOnly && (
                    <button type="button" role="radio" aria-checked={!item.icon} title="Sem ícone"
                      className={`ed-icon-grid__cell${!item.icon ? ' is-active' : ''}`} onClick={() => update(`${key}.icon`, '')}>
                      <span aria-hidden="true">—</span>
                    </button>
                  )}
                  {Object.entries(limits.icons).map(([name, path]) => (
                    <button key={name} type="button" role="radio" aria-checked={item.icon === name} title={ICON_NAMES[name] ?? name}
                      className={`ed-icon-grid__cell${item.icon === name ? ' is-active' : ''}`}
                      onClick={() => update(`${key}.icon`, name)}>
                      <ServiceIcon path={path} />
                    </button>
                  ))}
                </div>
              )}
            </Field>
          );
          return (
            <li key={i} data-ed-list-item={`${P}.items:${i}`} className={`ed-list__item ed-card-item${open === i ? ' is-open' : ''}`}>
              <div className="ed-card-item__head">
                <button type="button" className="ed-card-item__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="ed-card-item__thumb">{thumb ? <img src={thumb} alt="" /> : item.icon ? <ServiceIcon path={limits.icons[item.icon]} /> : null}</span>
                  <span className="ed-card-item__title">{item.title || 'Novo Serviço'}</span>
                  {hasError && <span className="window_edit__error" title="Há erros aqui" />}
                </button>
                <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton icon="down" label="Mover para baixo" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton icon="trash" label="Remover serviço" variant="danger" disabled={items.length <= 1}
                  onClick={() => { setItems(items.filter((_, j) => j !== i)); setOpen(-1); }} />
              </div>

              {open === i && (
                <div className="ed-card-item__body">
                  {iconOnly ? iconPicker : <>
                  <ImageUpload
                    api={api}
                    preset="parallax-img"
                    policy={images['parallax-img']}
                    value={item.image}
                    error={errors[`${key}.image`]}
                    removeLabel="Remover imagem"
                    placeholderScale={0.2}
                    onChange={(media) => update(`${key}.image`, media)}
                  />
                  {item.image && (
                    <TextField label="Texto alternativo" hint="Descreva a imagem (ex.: Cozinha reformada com bancada de granito)."
                      value={item.alt} maxLength={limits.imageAltMax} error={errors[`${key}.alt`]}
                      onChange={(v) => update(`${key}.alt`, v)} />
                  )}
                  {iconPicker}
                  </>}
                  <TextField label="Nome do serviço" value={item.title} maxLength={limits.parallaxTitleMax}
                    error={errors[`${key}.title`]} onChange={(v) => update(`${key}.title`, v)} />
                  <Field label="Descrição" error={errors[`${key}.text`]}>
                    {(a11y) => (
                      <textarea className="ed-input" rows={3} maxLength={limits.parallaxTextMax} value={item.text}
                        onChange={(e) => update(`${key}.text`, e.target.value.replace(/\s*\n\s*/g, ' '))} {...a11y} />
                    )}
                  </Field>
                  <TextField label="Botão" hint="Texto do botão. Vazio, usa o padrão." placeholder={draft.services.linkLabel || 'Learn more'}
                    value={item.button.label} maxLength={limits.parallaxLabelMax}
                    error={errors[`${key}.button.label`]} onChange={(v) => update(`${key}.button.label`, v)} />
                  <TextField label="Link (opcional)" hint="Sem link, o serviço fica sem botão." placeholder="/services, #secao ou https://..."
                    value={item.button.href} error={errors[`${key}.button.href`]} onChange={(v) => update(`${key}.button.href`, v)} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Button icon="plus" disabled={items.length >= limits.parallaxMax} onClick={add}>
        Adicionar serviço {items.length >= limits.parallaxMax && `(máx. ${limits.parallaxMax})`}
      </Button>
    </>
  );
}

/** Cards Parallax › Estilo › Aparência: colunas, altura e cantos. */
export function ServicesParallaxStylePanel(props) {
  const { draft, update, limits } = props;
  const px = draft.services.parallax;
  // Fundo real do texto: a cor escolhida; senão o escuro do card (a sombra/foto) — o texto automático é branco
  const bgReal = HEX.test(px.bg ?? '') ? px.bg : '#1b1f24';
  return (
    <HeaderControls.Provider value="doc">
      <PersonalizarCores props={props} base={P} bgReal={bgReal}
        bgHint="Aparece nos cards sem foto. Automático: degradê da cor de destaque. Com foto, a foto cobre o fundo." />
      <DocSegmented label="Colunas (desktop)" hint="No tablet são 2 colunas e no celular 1." value={String(px.columns)}
        onChange={(v) => update(`${P}.columns`, Number(v))} options={limits.columns.map((c) => ({ value: String(c), label: `${c} colunas` }))} />
      <RangeField classes={DOC_RANGE} label="Altura dos cards" unit="px" min={limits.parallaxHeightMin} max={limits.parallaxHeightMax}
        value={px.height} onChange={(v) => update(`${P}.height`, v)} />
      <RangeField classes={DOC_RANGE} label="Arredondamento (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
        value={px.radius} onChange={(v) => update(`${P}.radius`, v)} />
    </HeaderControls.Provider>
  );
}
ServicesParallaxStylePanel.deviceAware = true;

/** Locks › Estilo › Aparência (2026-12-17): colunas, proporção da foto e cantos. */
const LK_RATIOS = [
  { value: '16/9', label: '16:9' }, { value: '4/3', label: '4:3' }, { value: '1/1', label: '1:1' }, { value: '3/4', label: '3:4' },
];
// Biblioteca de estilos (docs/doc_biblioteca_estilos.md): ## Botoes Segmentados e ## Input Range
const LK_SEGMENTED = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };
const LK_RANGE = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
export function ServicesLocksStylePanel(props) {
  const { draft, update, limits } = props;
  const lk = draft.services.locks;
  const block = draft.services.background;
  // Fundo real (como o home.php): a cor escolhida; senão branco em bloco claro ou o fundo do bloco em bloco escuro
  const bgReal = HEX.test(lk.bg ?? '') ? lk.bg : (HEX.test(block ?? '') && isDark(block) ? block : '#ffffff');
  return (
    <HeaderControls.Provider value="doc">
      <PersonalizarCores props={props} base="services.locks" bgReal={bgReal}
        bgHint="Automático: branco em fundo claro, levemente translúcido em fundo escuro. O texto se ajusta sozinho." />
      <DocSegmented label="Colunas (desktop)" hint="No tablet são 2 colunas e no celular 1." value={String(lk.columns)}
        onChange={(v) => update('services.locks.columns', Number(v))} options={limits.columns.map((c) => ({ value: String(c), label: `${c} colunas` }))} />
      <DocSegmented label="Proporção da foto" hint="A foto é recortada no centro. 3:4 mostra a foto inteira (retrato)." value={lk.ratio}
        onChange={(v) => update('services.locks.ratio', v)} options={LK_RATIOS} />
      <RangeField classes={DOC_RANGE} label="Arredondamento (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
        value={lk.radius} onChange={(v) => update('services.locks.radius', v)} />
    </HeaderControls.Provider>
  );
}
ServicesLocksStylePanel.deviceAware = true;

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

/**
 * Personalizar (2026-12-20), como o Advantage: Cor de nome do serviço → Cor de descrição → Fundo dos cards (textos em
 * cima, fundo embaixo; status verde/vermelho com o fundo real), cores para TODOS os cards (sem cor por serviço),
 * depois as opções próprias do elemento. Classes do doc_biblioteca_estilos.md (HeaderControls 'doc').
 */
function PersonalizarCores({ props, base, bgReal, bgHint }) {
  const { draft, site, update, errors } = props;
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const value = getIn(draft, `${base}.bg`) ?? '';
  return (
    <>
      <TextColorPanel {...props} paletaNova path={`${base}.textColors.title`} label="Cor de nome do serviço" bgColor={bgReal} />
      <TextColorPanel {...props} paletaNova path={`${base}.textColors.text`} label="Cor de descrição" bgColor={bgReal} />
      <CoresPaleta wrapInfo label="Fundo dos cards" value={value} groups={groups} error={errors[`${base}.bg`]}
        specials={[{ value: '', name: 'Automático' }, { value: 'transparent', name: 'Transparente' }]} hint={bgHint}
        onChange={(v) => update(`${base}.bg`, v)} />
    </>
  );
}
const HEX = /^#[0-9a-f]{6}$/i;
const DOC_RANGE = { root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' };
/** ## Botoes Segmentados (doc): .edweb_botoes_segmentados > .edweb_title > .edweb_rotulo + .edweb_segmented + .edweb_wrap_info > .edweb_hint */
function DocSegmented({ label, value, options, onChange, hint }) {
  return (
    <div className="edweb_botoes_segmentados edweb-control">
      <div className="edweb_title"><span className="edweb_rotulo">{label}</span></div>
      <Segmented label={label} value={value} classes={LK_SEGMENTED} onChange={onChange} options={options} />
      {hint && <div className="edweb_wrap_info"><p className="edweb_hint">{hint}</p></div>}
    </div>
  );
}
