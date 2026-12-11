import { useEffect, useId, useRef, useState } from 'react';
import { Button, ColorField, Icon } from '../../ui/index.js';
import { ImageUploadDetails, ImageUploadItem } from '../../ui/ImageUpload.jsx';
import { PreviewPadrao, PreviewUploadButton } from '../../ui/PreviewPadrao.jsx';
import { PosicaoTexto } from '../../ui/PosicaoTexto.jsx';
import { AlinhamentoTexto } from '../../ui/AlinhamentoTexto.jsx';
import { TipografiaCampos } from '../../ui/TipografiaCampos.jsx';
import { CoresHover } from '../../ui/CoresHover.jsx';
import { Status, statusHint } from '../../ui/Status.jsx';
import { Abas } from '../../ui/WindowEdit.jsx';
import { automaticInk, colorGroups, contrastStatus, defaultAccent, textColorGroups } from '../../lib/colorGroups.js';
import { ItemList } from '../about/AboutPagePanels.jsx';
import TextPanel from './TextPanel.jsx';

const NEW_SLIDE = { image: null, video: null, title: '', subtitle: '', text: '', button: { label: '', href: '' }, href: '' };
const TEXT_FIELDS = [
  { field: 'title', label: 'Título', maxKey: 'titleMax', rows: 2, component: 'edweb_tipografia' }, // docs/doc_estilos.md
  { field: 'subtitle', label: 'Subtítulo', maxKey: 'subtitleMax', rows: 2, component: 'edweb_tipografia' },
  { field: 'text', label: 'Texto', maxKey: 'sliderTextMax', rows: 3, component: 'edweb_tipografia' },
];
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

function SlideMediaFields({ row, slide, draft, site, update, api, limits, images, errors, active }) {
  const { sliderPreset, sliderUploadPreset, sliderVideo } = limits;
  const policy = images[sliderPreset];
  const maxMB = Math.round(policy.maxBytes / 1048576);
  const accept = ['image/png', 'image/jpeg', 'image/webp', ...Object.keys(sliderVideo.types)].join(',');
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const commitMedia = useRef(null);
  // A troca de aba mantém o envio em andamento. A troca de slide invalida a resposta.
  useEffect(() => {
    commitMedia.current = (field, media) => update(`${row}.${field}`, media);
    return () => { commitMedia.current = null; };
  }, [row, update]);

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
      <div className="ed-row">
        <PreviewPadrao title="Imagem ou capa do vídeo" policy={policy} button={
          <PreviewUploadButton accept={accept} busy={busy} onChange={onFile}
            title={`JPG, PNG, WebP, MP4 ou WebM, até ${maxMB} MB`}>
            {busy ? 'Enviando…' : 'Enviar imagem ou vídeo'}
          </PreviewUploadButton>
        }>
          <ImageUploadItem policy={policy} value={slide.image} classes={PREVIEW_ITEM_CLASSES} />
        </PreviewPadrao>
        {slide.image && <Button variant="ghost" disabled={busy} onClick={() => remove('image')}>Remover imagem</Button>}
        {slide.video && <Button variant="ghost" disabled={busy} onClick={() => remove('video')}>Remover vídeo</Button>}
      </div>
      <ImageUploadDetails value={slide.image} className="edweb_meta" />
      {active && slide.video && (
        <video className="ed-slide-video" src={slide.video.src} poster={slide.image?.variants.at(-1)?.src}
          aria-label="Prévia do vídeo" controls playsInline preload="metadata" />
      )}
      {uploadError && <p className="ed-field__error" role="alert">{uploadError}</p>}
      {['image', 'video'].map((field) => errors[`${row}.${field}`] && (
        <p key={field} className="ed-field__error" role="alert">{errors[`${row}.${field}`]}</p>
      ))}
      <ColorField component="edweb_cores_nohover" label="Cor de fundo" value={slide.background}
        automaticColor={draft.banner.background.color} specials={AUTOMATIC_TRANSPARENT}
        groups={colorGroups(site)} error={errors[`${row}.background`]}
        hint="No automático, usa a cor de fundo do Banner. Também é a cor da película sobre a imagem ou o vídeo."
        onChange={(color) => update(`${row}.background`, color)} />
    </div>
  );
}

function SlideButtonFields({ button, site, maxLength, change, error }) {
  const textColorError = error('button.textColor');
  // Contraste do texto com o fundo do botão (4,5:1, PageSpeed): só avisa
  const buttonBg = button?.color || defaultAccent(site);
  const buttonInk = contrastStatus(button?.textColor, buttonBg, automaticInk(buttonBg));
  return (
    <>
      {/* Texto do botão: a cor do texto entra dentro dele (mesma lógica do Texto), com o Automático */}
      <TipografiaCampos extraClass={textColorError ? 'edweb_tipografia--cor-invalid' : ''} fields={[
        { key: 'label', label: 'Texto do botão', value: button?.label, maxLength, counter: true,
          labelBefore: <Status tone={buttonInk.tone} title={buttonInk.hint} />,
          onChange: (label) => change('button.label', label) },
      ]} after={
        <ColorField embedded component="edweb_tipografia" label="Cor do texto do botão" value={button?.textColor}
          groups={textColorGroups(site, buttonBg)} specials={AUTOMATIC_COLOR} error={textColorError}
          hint={statusHint(buttonInk)} hintTone={buttonInk.tone}
          onChange={(color) => change('button.textColor', color)} />
      } />
      <TipografiaCampos fields={[
        { key: 'href', label: 'Link do Botão', value: button?.href, inputMode: 'url', maxLength: 300, error: error('button.href'),
          onChange: (href) => change('button.href', href) },
      ]} />
      <CoresHover label="Cor de fundo" groups={colorGroups(site)} specials={AUTOMATIC_TRANSPARENT}
        states={[['color', 'Normal'], ['hoverColor', 'Hover']].map(([field, state]) => ({
          key: field, label: state, value: button?.[field], error: error(`button.${field}`),
          onChange: (color) => change(`button.${field}`, color),
        }))} />
      <p className="ed-field__hint">O botão aparece no slider quando tem texto e link.</p>
    </>
  );
}

function SlideTexts({ row, slide, ...props }) {
  const { update, limits, errors, site, images } = props;
  const change = (field, value) => update(`${row}.${field}`, value);
  const error = (field) => errors[`${row}.${field}`];
  // Contraste dos textos com o fundo do slide (4,5:1, PageSpeed): só avisa. No Automático com imagem ou
  // vídeo a cor do texto não é calculada aqui (o PHP só define --slider-text-default sem mídia).
  const textBg = slide.background || props.draft?.banner?.background?.color;
  const autoInk = !slide.image && !slide.video ? automaticInk(textBg) : '';
  return (
    <>
      <PosicaoTexto value={slide.position ?? 'bottom-left'} onChange={(position) => change('position', position)}
        size={images?.[limits.sliderPreset]?.placeholder} />
      <AlinhamentoTexto value={slide.align ?? 'left'} onChange={(align) => change('align', align)} />
      {TEXT_FIELDS.map(({ field, ...config }) => {
        const colorLabel = `Cor de ${config.label.toLowerCase()}`;
        const colorError = error(`colors.${field}`);
        const setColor = (color) => change(`colors.${field}`, color);
        const ink = contrastStatus(slide.colors?.[field], textBg, autoInk);
        // O contraste vira a bolinha .edweb_status ao lado do rótulo (verde/vermelha);
        // a mensagem só aparece quando há problema.
        const status = <Status tone={ink.tone} title={ink.hint} />;
        // Componente .edweb_tipografia (Título): a cor entra dentro dele, com a paleta do Cor de fundo
        if (config.component) {
          return (
            <div className="ed-slide-field" key={field}>
              <TextPanel {...props} {...config} path={`${row}.${field}`} singleLine helpText=""
                extraClass={colorError ? `${config.component}--cor-invalid` : ''} labelBefore={status}
                after={<ColorField embedded component={config.component} label={colorLabel} value={slide.colors?.[field]}
                  groups={textColorGroups(site, textBg)} specials={AUTOMATIC_COLOR} error={colorError}
                  hint={statusHint(ink)} hintTone={ink.tone} onChange={setColor} />} />
            </div>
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
      <SlideButtonFields button={slide.button} site={site} maxLength={limits.labelMax} change={change} error={error} />
      <TipografiaCampos fields={[
        { key: 'href', label: 'Link (opcional)', value: slide.href, inputMode: 'url', maxLength: 300, error: error('href'),
          hint: 'O link abre ao clicar no fundo do slide. Use /pagina, #secao ou https://…', onChange: (href) => change('href', href) },
      ]} />
    </>
  );
}

function SlideFields({ row, slide, ...props }) {
  const id = useId();
  const [tab, setTab] = useState('slide');
  const mediaActive = tab === 'slide';
  const rowErrors = Object.keys(props.errors).filter((key) => key.startsWith(`${row}.`));
  const items = [
    { id: 'slide', label: 'Slide', hasError: SLIDE_FIELDS.some((field) => props.errors[`${row}.${field}`]) },
    { id: 'texts', label: 'Textos', hasError: rowErrors.some((key) => !SLIDE_FIELDS.includes(key.slice(row.length + 1))) },
  ];

  return (
    <div className="ed-slide-style">
      <Abas className="abas_filhos" label="Configurações do slide" items={items} active={tab}
        onSelect={setTab} controls={`${id}-panel`} idBase={id} />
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
  const { draft, update, errors, limits } = props;
  return (
    <ItemList draft={draft} update={update} errors={errors} path="banner.slider.slides"
      noun="slide" newItem={NEW_SLIDE} min={0} max={limits.sliderMax} initialOpen={-1}
      head={(slide, i) => ({
        title: slide.title || `Slide ${i + 1}`,
        thumb: <span className="ed-card-item__thumb">
          {slide.image ? <img src={slide.image.variants[0].src} alt="" /> : slide.video && <Icon name="video" />}
        </span>,
      })}>
      {(slide, _index, row) => <SlideFields {...props} row={row} slide={slide} />}
    </ItemList>
  );
}
