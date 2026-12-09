import { useEffect, useRef } from 'react';
import { ImageUpload, TextField } from '../../ui/index.js';
import { ItemList } from '../about/AboutPagePanels.jsx';
import TextPanel from './TextPanel.jsx';

const NEW_SLIDE = { image: null, title: '', subtitle: '', text: '', href: '' };
const TEXT_FIELDS = [
  { field: 'title', label: 'Título', maxKey: 'titleMax', rows: 2 },
  { field: 'subtitle', label: 'Subtítulo', maxKey: 'subtitleMax', rows: 2 },
  { field: 'text', label: 'Texto', maxKey: 'sliderTextMax', rows: 3 },
];

// Se a linha sair da tela durante o envio, a resposta não altera outro slide.
function SlideImageUpload({ onChange, ...props }) {
  const change = useRef(null);
  useEffect(() => {
    change.current = onChange;
    return () => { change.current = null; };
  }, [onChange]);
  return <ImageUpload {...props} onChange={(image) => change.current?.(image)} />;
}

export default function BannerSliderPanel(props) {
  const { draft, update, errors, limits, api, images } = props;
  const preset = limits.sliderPreset;
  return (
    <ItemList draft={draft} update={update} errors={errors} path="banner.slider.slides"
      noun="slide" newItem={NEW_SLIDE} min={0} max={limits.sliderMax} initialOpen={-1}
      head={(slide, i) => ({
        title: slide.title || `Slide ${i + 1}`,
        thumb: <span className="ed-card-item__thumb">{slide.image && <img src={slide.image.variants[0].src} alt="" />}</span>,
      })}>
      {(slide, _index, row) => (
        <>
          <SlideImageUpload api={api} preset={preset} policy={images[preset]} value={slide.image}
            error={errors[`${row}.image`]} onChange={(image) => update(`${row}.image`, image)} />
          {!slide.image && <p className="ed-field__hint">Sem imagem, o slide usa o placeholder.</p>}
          {TEXT_FIELDS.map(({ field, ...config }) => (
            <TextPanel {...props} {...config} key={field} path={`${row}.${field}`} singleLine
              helpText="Opcional. A quebra de linha se ajusta à largura do Banner." />
          ))}
          <TextField label="Link (opcional)" hint="O link abre ao clicar no fundo do slide. Use /pagina, #secao ou https://…"
            inputMode="url" maxLength={300} value={slide.href} error={errors[`${row}.href`]}
            onChange={(href) => update(`${row}.href`, href)} />
        </>
      )}
    </ItemList>
  );
}
