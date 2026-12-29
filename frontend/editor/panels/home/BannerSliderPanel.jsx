import { useEffect, useId, useRef, useState } from 'react';
import { ColorField, Icon, RangeField, Toggle } from '../../ui/index.js';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
import { HeaderControls, InfoWrap } from '../../ui/ControlTitle.jsx';
import { ImageUploadDetails, ImageUploadItem } from '../../ui/ImageUpload.jsx';
import { PreviewPadrao } from '../../ui/PreviewPadrao.jsx';
import { PosicaoTexto } from '../../ui/PosicaoTexto.jsx';
import { AlinhamentoTexto } from '../../ui/AlinhamentoTexto.jsx';
import { TipografiaCampos } from '../../ui/TipografiaCampos.jsx';
import { CoresHover } from '../../ui/CoresHover.jsx';
import { Status, statusHint } from '../../ui/Status.jsx';
import { Abas } from '../../ui/WindowEdit.jsx';
import { ConfirmDialog } from '../../ui/ConfirmDialog.jsx';
import { automaticInk, colorGroups, contrastStatus, defaultAccent, textColorGroups } from '../../lib/colorGroups.js';
import TextPanel from './TextPanel.jsx';
import { useRequestedItem } from '../../lib/openItem.js';

const NEW_SLIDE = { image: null, video: null, title: '', subtitle: '', text: '', button: { label: '', href: '' }, href: '' };
const TEXT_FIELDS = [
  { field: 'title', label: 'Título', maxKey: 'titleMax', rows: 2, component: 'edweb_texto_input' }, // docs/doc_estilos.md
  { field: 'subtitle', label: 'Subtítulo', maxKey: 'subtitleMax', rows: 2, component: 'edweb_texto_input' },
  { field: 'text', label: 'Texto', maxKey: 'sliderTextMax', rows: 3, component: 'edweb_texto_input' },
];
const SLIDE_RANGE_CLASSES = { root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' };
const PREVIEW_ITEM_CLASSES = { img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }; // docs/doc_estilos.md §2
const COLORS = [
  ['#ffffff', 'Branco'],
  ['#1b1f24', 'Grafite'],
  ['#174d7d', 'Azul'],
  ['#ffbc42', 'Âmbar'],
];
const TEXT_COLOR_GROUPS = [
  { label: 'Cores sugeridas', items: COLORS.map(([value, name]) => ({ value, name })) },
];
const AUTOMATIC_COLOR = [{ value: '', name: 'Automático' }];
const AUTOMATIC_TRANSPARENT = [...AUTOMATIC_COLOR, { value: 'transparent', name: 'Transparente' }];
const SLIDE_FIELDS = ['image', 'video', 'background'];
const MOBILE_SAME = [{ value: '', name: 'Mesma do Desktop' }];

/**
 * Versão Mobile do slide (2026-12-12): slide.mobile guarda só o que o Mobile mudou (mesma regra de
 * BannerSlider::slideForMobile). Mobile próprio: exibir, imagem/vídeo, cor de fundo, posição, alinhamento,
 * cores dos textos e do texto do botão. Textos, links e cores de fundo do botão: os mesmos nos dois.
 */
function slideFor(slide, mobile) {
  if (!mobile) return slide;
  const m = slide.mobile ?? {};
  const out = { ...slide };
  for (const key of ['visible', 'image', 'video', 'background', 'position', 'align']) {
    if (m[key] !== undefined && m[key] !== null && m[key] !== '') out[key] = m[key];
  }
  out.colors = { ...slide.colors, ...Object.fromEntries(Object.entries(m.colors ?? {}).filter(([, v]) => v)) };
  out.button = { ...slide.button, ...(m.button?.textColor ? { textColor: m.button.textColor } : {}) };
  return out;
}

/** .edweb_btn > .edweb_texto (botões de remover/voltar ao Desktop da mídia do slide) */
/** ## Botões (doc_biblioteca_estilos.md): .edweb_buttons > .edweb_btn > .edweb_icon + .edweb_texto (Adicionar / Remover slide) */
function ListButton({ icon, onClick, disabled, children }) {
  return (
    <div className="edweb_buttons">
      <button type="button" className="edweb_btn" disabled={disabled} onClick={onClick}>
        <span className="edweb_icon"><Icon name={icon} /></span>
        <span className="edweb_texto">{children}</span>
      </button>
    </div>
  );
}

function SlideMediaButton({ busy, onClick, children }) {
  return <button type="button" className="edweb_btn" disabled={busy} onClick={onClick}><span className="edweb_texto">{children}</span></button>;
}

function SlideMediaFields({ row, slide, draft, site, update, api, limits, images, errors, active, device }) {
  // Mobile: mostra a mídia efetiva (a do Mobile ou, sem ela, a do Desktop) e grava em <slide>.mobile
  const mobile = device === 'mobile';
  const base = mobile ? `${row}.mobile` : row;
  const eff = slideFor(slide, mobile);
  const { sliderPreset, sliderUploadPreset, sliderVideo } = limits;
  const policy = images[sliderPreset];
  const maxMB = Math.round(policy.maxBytes / 1048576);
  const accept = ['image/png', 'image/jpeg', 'image/webp', ...Object.keys(sliderVideo.types)].join(',');
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const commitMedia = useRef(null);
  // A troca de aba mantém o envio em andamento. A troca de slide invalida a resposta.
  useEffect(() => {
    commitMedia.current = (field, media) => update(`${base}.${field}`, media);
    return () => { commitMedia.current = null; };
  }, [base, update]);

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > policy.maxBytes) {
      setUploadError(`Arquivo muito grande (máx. ${maxMB} MB).`);
      return;
    }
    setUploadError('');
    setBusy(true);
    try {
      const media = await api.upload(file, sliderUploadPreset);
      const field = media.preset === sliderVideo.preset ? 'video' : 'image';
      commitMedia.current?.(field, media);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const remove = (field) => {
    setUploadError('');
    commitMedia.current?.(field, null);
  };

  return (
    <div className="ed-upload">
      {/* Mesma lógica do Estilo › Imagem de fundo: .edweb_preview_16x9 + .edweb_meta + .edweb_buttons + .edweb_recommend + .edweb_cores_nohover */}
      {/* Vídeo (2026-12-12): só o player; sem vídeo, a prévia da imagem */}
      {eff.video ? (active && (
        <video className="ed-slide-video" src={eff.video.src} poster={eff.image?.variants.at(-1)?.src}
          aria-label="Prévia do vídeo" controls playsInline preload="metadata" />
      )) : (
        <PreviewPadrao className="edweb_preview_16x9" title="Imagem ou capa do vídeo">
          {/* com imagem .edweb_viewer_loaded; sem imagem .edweb_placeholder cinza com a resolução */}
          <ImageUploadItem policy={policy} value={eff.image} classes={PREVIEW_ITEM_CLASSES} />
        </PreviewPadrao>
      )}
      {/* ## Texto ajuda / ## Texto informativo: .edweb_wrap_info > .edweb_hint / .edweb_meta */}
      {mobile && !slide.mobile?.image && !slide.mobile?.video && (
        <div className="edweb_wrap_info"><p className="edweb_hint">Sem imagem ou vídeo próprio, o celular usa o do Desktop. Envie um para usar só no celular (ex.: imagem vertical).</p></div>
      )}
      {!eff.video && eff.image && <div className="edweb_wrap_info"><ImageUploadDetails value={eff.image} className="edweb_meta" /></div>}
      <div className="edweb_buttons">
        <label className={`edweb_btn${busy ? ' is-busy' : ''}`} title={`JPG, PNG, WebP, MP4 ou WebM, até ${maxMB} MB`}>
          <span className="edweb_icon"><Icon name="upload" /></span>
          <span className="edweb_texto">{busy ? 'Enviando…' : 'Imagem ou video'}</span>
          <input type="file" accept={accept} disabled={busy} onChange={onFile} />
        </label>
        {!mobile && slide.image && <SlideMediaButton busy={busy} onClick={() => remove('image')}>Remover imagem</SlideMediaButton>}
        {!mobile && slide.video && <SlideMediaButton busy={busy} onClick={() => remove('video')}>Remover vídeo</SlideMediaButton>}
        {/* Mobile: tirar a mídia própria = volta a usar a do Desktop */}
        {mobile && slide.mobile?.image && <SlideMediaButton busy={busy} onClick={() => remove('image')}>Usar a imagem do Desktop</SlideMediaButton>}
        {mobile && slide.mobile?.video && <SlideMediaButton busy={busy} onClick={() => remove('video')}>Usar o vídeo do Desktop</SlideMediaButton>}
      </div>
      {uploadError && <p className="edweb_error" role="alert">{uploadError}</p>}
      {['image', 'video'].map((field) => errors[`${base}.${field}`] && (
        <p key={field} className="edweb_error" role="alert">{errors[`${base}.${field}`]}</p>
      ))}
      {policy?.recommend && (
        <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{policy.recommend}</p>
      )}
      {/* ## Paleta de Cores | Sem hover (CoresPaleta, como Banner › Estilo › Cor de Fundo) */}
      <CoresPaleta wrapInfo label="Cor de Fundo" value={mobile ? (slide.mobile?.background ?? '') : slide.background}
        automaticColor={mobile ? (slide.background || draft.banner.background.color) : draft.banner.background.color}
        specials={mobile ? [...MOBILE_SAME, AUTOMATIC_TRANSPARENT.find((s) => s.value === 'transparent')].filter(Boolean) : AUTOMATIC_TRANSPARENT}
        groups={colorGroups(site)} error={errors[`${base}.background`]}
        hint={mobile
          ? 'Em “Mesma do Desktop”, o celular usa a cor do Desktop. Também é a cor da película sobre a imagem ou o vídeo.'
          : 'No automático, usa a cor de fundo do Banner. Também é a cor da película sobre a imagem ou o vídeo.'}
        onChange={(color) => update(`${base}.background`, color)} />
      {/* Película de cor do slide (um valor para Desktop e Mobile); sem valor próprio, segue a do Banner */}
      <RangeField classes={SLIDE_RANGE_CLASSES} label="Película de cor (Desktop e Mobile)" unit="%"
        min={limits.overlayMin} max={limits.overlayMax}
        value={slide.overlay ?? draft.banner.background.overlay}
        onChange={(v) => update(`${row}.overlay`, v)}
        hint={slide.overlay == null
          ? 'Segue a película do Banner (Estilo › Imagem de fundo). 0% = imagem pura · 100% = só a cor.'
          : '0% = imagem pura · 100% = só a cor. Abaixo de 30%, confira se o texto continua fácil de ler sobre a imagem ou o vídeo.'} />
    </div>
  );
}

function SlideButtonFields({ button, site, maxLength, change, error, mobile = false, ownTextColor = '', slideBg = '' }) {
  // Mobile: só a cor do texto do botão é própria (<slide>.mobile.button.textColor); o resto vale para os dois
  const textColorPath = mobile ? 'mobile.button.textColor' : 'button.textColor';
  const textColorError = error(textColorPath);
  // Contraste do texto com o fundo do botão (4,5:1, PageSpeed): só avisa
  // Transparente (2026-12-20): o botão fica sobre o fundo do slide (a mesma base dos textos do slide) e o texto
  // automático é o do botão padrão (--color-on-accent no site), então mede contra o fundo do slide
  const transparent = button?.color === 'transparent';
  const buttonBg = transparent ? slideBg : (button?.color || defaultAccent(site));
  const buttonInk = contrastStatus(button?.textColor, buttonBg, automaticInk(transparent ? defaultAccent(site) : buttonBg));
  // 2026-12-20: paletas e Link do Botão só com pelo menos 1 caractere no Texto do botão (ou com erro a mostrar)
  const hasLabel = (button?.label ?? '').length > 0;
  const bgErrors = ['color', 'hoverColor'].some((field) => error(`button.${field}`));
  return (
    <>
      {/* Texto do botão: a cor do texto entra dentro dele (mesma lógica do Texto), com o Automático */}
      <TipografiaCampos extraClass={textColorError ? 'edweb_texto_input--cor-invalid' : ''} fields={[
        { key: 'label', label: 'Texto do botão', value: button?.label, maxLength, counter: true,
          labelBefore: hasLabel && <Status tone={buttonInk.tone} title={buttonInk.hint} />,
          onChange: (label) => change('button.label', label) },
      ]} after={(hasLabel || textColorError) &&
        <CoresPaleta embedded label="Cor do texto do botão" value={mobile ? ownTextColor : button?.textColor}
          groups={textColorGroups(site, buttonBg)} specials={mobile ? MOBILE_SAME : AUTOMATIC_COLOR} error={textColorError}
          warning={statusHint(buttonInk) && <strong>{statusHint(buttonInk)}</strong>}
          onChange={(color) => change(textColorPath, color)} />
      } />
      {/* Ordem (2026-12-20): Texto do botão → Cor de fundo do botão → Link do Botão.
          ## Paleta de Cores | Com hover | Sem Warning (groupedPalette, como Banner › Botão CTA) */}
      {(hasLabel || bgErrors) && <CoresHover groupedPalette wrapInfo label="Cor de fundo do botão" groups={colorGroups(site)} specials={AUTOMATIC_TRANSPARENT}
        states={[['color', 'Normal'], ['hoverColor', 'Hover']].map(([field, state]) => ({
          key: field, label: state, value: button?.[field], error: error(`button.${field}`),
          onChange: (color) => change(`button.${field}`, color),
        }))} />}
      {(hasLabel || error('button.href')) && <TipografiaCampos fields={[
        { key: 'href', label: 'Link do Botão', value: button?.href, inputMode: 'url', maxLength: 300, error: error('button.href'),
          onChange: (href) => change('button.href', href) },
      ]} />}
      <div className="edweb_wrap_info"><p className="edweb_hint">No editor, o botão aparece assim que tem texto; no site publicado, só com texto e link.</p></div>
    </>
  );
}

function SlideTexts({ row, slide, ...props }) {
  const { update, limits, errors, site, device } = props;
  const change = (field, value) => update(`${row}.${field}`, value);
  const error = (field) => errors[`${row}.${field}`];
  // Mobile: posição, alinhamento e cores próprias em <slide>.mobile; textos e links valem para os dois
  const mobile = device === 'mobile';
  const own = mobile ? 'mobile.' : '';
  const eff = slideFor(slide, mobile);
  // Contraste dos textos com o fundo do slide (4,5:1, PageSpeed): só avisa. No Automático com imagem ou
  // vídeo a cor do texto não é calculada aqui (o PHP só define --slider-text-default sem mídia).
  const textBg = eff.background || props.draft?.banner?.background?.color;
  const autoInk = !eff.image && !eff.video ? automaticInk(textBg) : '';
  return (
    <>
      <PosicaoTexto value={eff.position ?? 'bottom-left'} onChange={(position) => change(`${own}position`, position)}
        largePoints exactPoints size={[1600, 900]} titled component="edweb_preview_position" />
      <AlinhamentoTexto value={eff.align ?? 'left'} onChange={(align) => change(`${own}align`, align)} />
      {TEXT_FIELDS.map(({ field, ...config }) => {
        const colorLabel = `Cor de ${config.label.toLowerCase()}`;
        const colorError = error(`${own}colors.${field}`);
        const setColor = (color) => change(`${own}colors.${field}`, color);
        const colorValue = mobile ? (slide.mobile?.colors?.[field] ?? '') : slide.colors?.[field];
        const ink = contrastStatus(eff.colors?.[field], textBg, autoInk);
        // O contraste vira a bolinha .edweb_status ao lado do rótulo (verde/vermelha);
        // a mensagem só aparece quando há problema.
        // 2026-12-20: a paleta (e a bolinha) só com pelo menos 1 caractere no campo (ou com erro a mostrar)
        const hasText = (slide[field] ?? '').length > 0;
        const status = hasText && <Status tone={ink.tone} title={ink.hint} />;
        // Componente .edweb_texto_input (Título): a cor entra dentro dele, com a paleta do Cor de fundo
        if (config.component) {
          // .ed-slide-texts > .edweb_texto_input direto (sem .ed-slide-field), como o Texto do botão
          return (
            <TextPanel key={field} {...props} {...config} path={`${row}.${field}`} singleLine helpText="" doc
              extraClass={colorError ? `${config.component}--cor-invalid` : ''} labelBefore={status}
              after={(hasText || colorError) && <CoresPaleta embedded label={colorLabel} value={colorValue}
                groups={textColorGroups(site, textBg)} specials={mobile ? MOBILE_SAME : AUTOMATIC_COLOR} error={colorError}
                warning={statusHint(ink) && <strong>{statusHint(ink)}</strong>} onChange={setColor} />} />
          );
        }
        return (
          <div className="ed-slide-field" key={field}>
            <TextPanel {...props} {...config} path={`${row}.${field}`} singleLine helpText="" />
            <ColorField label={colorLabel} value={slide.colors?.[field]}
              groups={TEXT_COLOR_GROUPS} error={colorError} onChange={setColor} />
          </div>
        );
      })}
      <SlideButtonFields button={eff.button} site={site} maxLength={limits.labelMax} change={change} error={error} slideBg={textBg}
        mobile={mobile} ownTextColor={slide.mobile?.button?.textColor ?? ''} />
      <TipografiaCampos fields={[
        { key: 'href', label: 'Link do slider (opcional)', value: slide.href, inputMode: 'url', maxLength: 300, error: error('href'),
          hint: 'O link abre ao clicar no fundo do slide. Use /pagina, #secao ou https://…', onChange: (href) => change('href', href) },
      ]} />
    </>
  );
}

function SlideFields({ row, slide, lead = null, ...props }) {
  const id = useId();
  const [tab, setTab] = useState('slide');
  const mediaActive = tab === 'slide';
  const rowErrors = Object.keys(props.errors).filter((key) => key.startsWith(`${row}.`));
  const items = [
    { id: 'slide', label: 'Slide', hasError: SLIDE_FIELDS.some((field) => props.errors[`${row}.${field}`]) },
    { id: 'texts', label: 'Textos', hasError: rowErrors.some((key) => !SLIDE_FIELDS.includes(key.slice(row.length + 1))) },
  ];

  return (
    <div>
      {/* Slide em edição: .abas_filhos fixa no topo, com o .ed-elements__item dentro (lead) */}
      <Abas className={`abas_filhos${lead ? ' abas_filhos--fixa' : ''}`} label="Configurações do slide" items={items} active={tab}
        onSelect={setTab} controls={`${id}-panel`} idBase={id} lead={lead} />
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`}>
        <div hidden={!mediaActive}>
          <SlideMediaFields {...props} row={row} slide={slide} active={mediaActive} />
        </div>
        <div hidden={mediaActive} className="ed-slide-texts">
          <SlideTexts {...props} row={row} slide={slide} />
        </div>
      </div>
    </div>
  );
}

export default function BannerSliderPanel(props) {
  const { draft, update, errors, limits, device } = props;
  const mobile = device === 'mobile';
  const path = 'banner.slider.slides';
  const slides = draft.banner.slider.slides;
  // clique no item na tela abre este item (2026-12-20)
  const [open, setOpen] = useState(-1);
  useRequestedItem('banner.slider.slides', setOpen);
  const [removing, setRemoving] = useState(null); // slide a remover (popup de confirmação)
  const drag = useRef(null);
  const [over, setOver] = useState(null);
  const move = (from, to) => {
    if (to === from || to < 0 || to >= slides.length) return;
    const next = slides.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    update(path, next);
    setOpen(next.indexOf(slides[open]));
  };
  const endDrag = () => { drag.current = null; setOver(null); };
  // Slide aberto: a página mostra esse slide e o slider para de girar (2026-12-12), também depois de cada
  // redesenho do Banner — senão a página volta ao 1º slide e a mudança do slide aberto parece não funcionar.
  useEffect(() => {
    const root = document.documentElement;
    if (open >= 0) root.dataset.edSlide = String(open);
    else delete root.dataset.edSlide;
    document.querySelectorAll('banner-slider').forEach((s) => s.edRefresh?.());
  }, [open, mobile]);
  useEffect(() => () => {
    delete document.documentElement.dataset.edSlide;
    document.querySelectorAll('banner-slider').forEach((s) => s.edRefresh?.());
  }, []);
  // Media (2026-12-20): árvore do doc_biblioteca_estilos.md só nesta aba — HeaderControls 'doc' (.edweb_title nos rótulos,
  // dicas/erros em .edweb_wrap_info); Navegação e CSS do slider não mudam
  return (
    <HeaderControls.Provider value="doc">
      {/* Com um slide aberto, some o que não está em questão (dica e "Adicionar slide") */}
      {open === -1 && <div className="edweb_wrap_info"><p className="edweb_hint">Arraste os slides (pela linha ou pela alça ⠿) para definir a ordem de exibição. Clique num slide para abrir; use a chave para mostrar ou ocultar cada slide.</p></div>}
      {errors[path] && <p className="edweb_error">{errors[path]}</p>}
      <ol className="ed-elements">
        {slides.map((slide, i) => {
          const row = `${path}.${i}`;
          // Nome do slide (2026-12-14): sem título, um nome que acompanha o slide ao mudar a ordem (antes "Slide <posição>",
          // que continuava 1, 2, 3 depois do arraste e parecia que a ordem não mudava). A miniatura diferencia as mídias.
          const title = slide.title || slide.subtitle || slide.text
            || (slide.video ? 'Vídeo sem título' : slide.image ? 'Imagem sem título' : 'Slide vazio');
          // Mobile: a chave e a miniatura mostram o slide no celular (a chave grava em <slide>.mobile.visible)
          const eff = slideFor(slide, mobile);
          const visible = eff.visible !== false;
          // Clique no item abre o slide; de novo, recolhe (a alça ⠿ e a chave não abrem)
          const toggleOpen = () => setOpen(open === i ? -1 : i);
          const side = (e) => e.clientY < e.currentTarget.getBoundingClientRect().top + e.currentTarget.offsetHeight / 2 ? 'top' : 'bottom';
          // Com um slide aberto, os outros slides ficam escondidos
          // Arrastar (2026-12-14): a linha inteira do slide arrasta (não só a alça ⠿) — antes, segurar pelo nome ou pela
          // miniatura não arrastava e o clique abria o slide, escondendo os outros. A chave Exibir não arrasta.
          const startDrag = (e) => {
            if (e.target.closest('label, input, button:not(.ed-elements__drag)')) { e.preventDefault(); return; }
            drag.current = i;
            e.dataTransfer.setData('text/plain', String(i));
            e.dataTransfer.effectAllowed = 'move';
          };
          const item = (
            <div className={`ed-elements__item ed-elements__item--child ed-elements__item--open-toggle${open === i ? ' is-open' : ''}${visible ? ' is-on' : ''}${over?.index === i ? ' is-drop-' + over.side : ''}`}
              draggable={open !== i} onDragStart={open !== i ? startDrag : undefined} onDragEnd={endDrag}
              onClick={(e) => { if (!e.target.closest('.ed-elements__drag, label, input, button')) toggleOpen(); }}
              onDragOver={(e) => {
                if (drag.current === null) return;
                e.preventDefault();
                setOver({ index: i, side: side(e) });
              }}
              onDrop={(e) => {
                if (drag.current === null) return;
                e.preventDefault();
                const from = drag.current;
                const insertion = side(e) === 'bottom' ? i + 1 : i;
                move(from, insertion > from ? insertion - 1 : insertion);
                endDrag();
              }}>
              <span className="ed-elements__drag" role="button" tabIndex={0}
                aria-label={`Mover ${title}. Use as setas para cima ou para baixo.`}
                onKeyDown={(e) => {
                  if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
                  e.preventDefault();
                  const to = i + (e.key === 'ArrowUp' ? -1 : 1);
                  const handles = e.currentTarget.closest('ol').querySelectorAll('.ed-elements__drag');
                  move(i, to);
                  handles[to]?.focus();
                }}>⠿</span>
              <span className="ed-elements__icon" aria-hidden="true">
                {eff.image ? <img width="22" height="22" src={eff.image.variants[0].src} alt="" /> : <Icon name={eff.video ? 'video' : 'image'} />}
              </span>
              <span className="ed-elements__text" role="button" tabIndex={0} aria-expanded={open === i}
                aria-label={`${open === i ? 'Recolher' : 'Abrir'} ${title}`}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleOpen(); } }}><strong>{title}</strong>
                {Object.keys(errors).some((key) => key === row || key.startsWith(row + '.')) && <span className="edweb_error">Há erros neste slide</span>}
              </span>
              <Toggle label={<span className="sr-only">Exibir {title}</span>} checked={visible} onChange={(v) => update(`${row}${mobile ? '.mobile' : ''}.visible`, v)} />
            </div>
          );
          // Com um slide aberto, os outros slides ficam escondidos; o item dele vai para dentro do .abas_filhos (fixo)
          return <li key={i} data-ed-list-item={`banner.slider.slides:${i}`} hidden={open !== -1 && open !== i}>
            {open !== i && item}
            {open === i && <div className="ed-card-item__body ed-card-item__body--fixa">
              <SlideFields {...props} row={row} slide={slide} lead={item} />
              <ListButton icon="trash" onClick={() => setRemoving({ index: i, title })}>Remover slide</ListButton>
            </div>}
          </li>;
        })}
      </ol>
      {open === -1 && <ListButton icon="plus" disabled={slides.length >= limits.sliderMax}
        onClick={() => { update(path, [...slides, { ...NEW_SLIDE }]); setOpen(slides.length); }}>Adicionar slide</ListButton>}
      {/* Confirmação de segurança antes de remover (popup no padrão do Deploy) */}
      {removing && (
        <ConfirmDialog title={`Remover "${removing.title}"?`} confirmLabel="Remover slide"
          text="A imagem, os textos e o botão deste slide saem do slider."
          onCancel={() => setRemoving(null)}
          onConfirm={() => { update(path, slides.filter((_, index) => index !== removing.index)); setOpen(-1); setRemoving(null); }} />
      )}
    </HeaderControls.Provider>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
BannerSliderPanel.deviceAware = true;
