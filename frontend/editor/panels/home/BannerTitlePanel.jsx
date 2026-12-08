import { RangeField, Segmented } from '../../ui/index.js';
import TextPanel from './TextPanel.jsx';

// Mesmos valores de HomeSchema::WEIGHTS (as espessuras que o site baixa de cada fonte).
const WEIGHTS = [
  { value: 400, label: 'Normal' },
  { value: 600, label: 'Seminegrito' },
  { value: 700, label: 'Negrito' },
  { value: 800, label: 'Extra' },
];

const TEXTS = {
  title: {
    path: 'banner.title', maxKey: 'titleMax', label: 'Título', rows: 2, noun: 'título', others: 'subtítulo e botão',
    hint: 'É o título principal da página (h1): o Google usa para entender do que o site trata.',
    weight: 'banner.titleWeight', defWeight: 800, width: 'banner.titleWidth',
    size: 'banner.titleSize', sizeMin: 'titleSizeMin', sizeMax: 'titleSizeMax',
  },
  subtitle: {
    path: 'banner.subtitle', maxKey: 'subtitleMax', label: 'Subtítulo', rows: 3, noun: 'subtítulo', others: 'título e botão',
    hint: 'Frase de apoio abaixo do título.',
    weight: 'banner.subtitleWeight', defWeight: 400, width: 'banner.subtitleWidth',
    size: 'banner.subtitleSize', sizeMin: 'subtitleSizeMin', sizeMax: 'subtitleSizeMax',
  },
  // Sobre (2026-12-07): a mesma estrutura do Banner
  aboutTitle: {
    path: 'about.title', maxKey: 'aboutTitleMax', label: 'Título', rows: 2, noun: 'título', others: 'texto, números e botão',
    hint: 'Título da seção (h2).',
    weight: 'about.titleWeight', defWeight: 800, width: 'about.titleWidth',
    size: 'about.titleSize', sizeMin: 'aboutTitleSizeMin', sizeMax: 'aboutTitleSizeMax', column: true,
  },
  aboutText: {
    path: 'about.text', maxKey: 'aboutTextMax', label: 'Texto', rows: 7, noun: 'texto', others: 'título, números e botão',
    hint: 'Apresente a empresa em poucas frases: experiência, diferenciais e compromisso.',
    weight: 'about.textWeight', defWeight: 400, width: 'about.textWidth',
    size: 'about.textSize', sizeMin: 'aboutTextSizeMin', sizeMax: 'aboutTextSizeMax', column: true,
  },
};

const get = (draft, path) => path.split('.').reduce((o, k) => o?.[k], draft);

/**
 * Banner › Container › Título | Subtítulo:
 * texto → Personalização de div (largura) → Espessura da letra → Tamanho da fonte.
 */
export default function BannerTextPanel(props) {
  const { draft, update, limits, which = 'title' } = props;
  const t = TEXTS[which];
  const weight = get(draft, t.weight) ?? t.defWeight;
  const width = get(draft, t.width) ?? 50;
  return (
    <>
      <TextPanel {...props} path={t.path} maxKey={t.maxKey} label={t.label} rows={t.rows} hint={t.hint} />

      <h3 className="ed-subtitle">Personalização de div</h3>
      <RangeField label={`Largura da área do ${t.noun}`} unit="%" min={10} max={100} value={width}
        onChange={(v) => update(t.width, v)} />
      <p className="ed-field__hint">
        50% = largura atual. Mais = o {t.noun} ocupa mais largura e quebra em menos linhas (o container cresce junto);
        menos = mais linhas. Só o {t.noun} muda: {t.others} continuam com a largura de sempre.
        {t.column && ' Com imagem ao lado, o máximo é a largura da coluna: acima de 50% só funciona sem imagem ou dentro do Container.'}
        {width !== 50 && <> <button type="button" className="ed-chip ed-chip--sm" onClick={() => update(t.width, 50)}>Voltar para 50%</button></>}
      </p>

      <div className="ed-field">
        <span className="ed-field__label">Espessura da letra</span>
        <Segmented label="Espessura da letra" value={weight} onChange={(v) => update(t.weight, v)} options={WEIGHTS} />
        <p className="ed-field__hint">Do mais fino (Normal) ao mais grosso (Extra). São as espessuras que o site carrega de cada fonte.</p>
      </div>
      <RangeField label="Tamanho da fonte" unit="px" min={limits[t.sizeMin]} max={limits[t.sizeMax]}
        value={get(draft, t.size)} onChange={(v) => update(t.size, v)} />
      <p className="ed-field__hint">Tamanho no computador. Em telas menores o {t.noun} diminui sozinho, proporcional à largura.</p>
    </>
  );
}
