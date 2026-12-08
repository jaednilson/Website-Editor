import { RangeField, Segmented } from '../../ui/index.js';
import TextPanel from './TextPanel.jsx';

// Mesmos valores de HomeSchema::WEIGHTS (as espessuras que o site baixa de cada fonte).
const WEIGHTS = [
  { value: 400, label: 'Normal' },
  { value: 600, label: 'Seminegrito' },
  { value: 700, label: 'Negrito' },
  { value: 800, label: 'Extra' },
];

/** Banner › Container › Título: texto + Espessura da letra (font-weight) + Tamanho da fonte + Personalização de div (largura). */
export default function BannerTitlePanel(props) {
  const { draft, update, limits } = props;
  const weight = draft.banner.titleWeight ?? 800;
  const width = draft.banner.titleWidth ?? 50;
  return (
    <>
      <TextPanel {...props} path="banner.title" maxKey="titleMax" label="Título" rows={2}
        hint="É o título principal da página (h1): o Google usa para entender do que o site trata." />
      <div className="ed-field">
        <span className="ed-field__label">Espessura da letra</span>
        <Segmented label="Espessura da letra" value={weight} onChange={(v) => update('banner.titleWeight', v)} options={WEIGHTS} />
        <p className="ed-field__hint">Do mais fino (Normal) ao mais grosso (Extra). São as espessuras que o site carrega de cada fonte.</p>
      </div>
      <RangeField label="Tamanho da fonte" unit="px" min={limits.titleSizeMin} max={limits.titleSizeMax}
        value={draft.banner.titleSize} onChange={(v) => update('banner.titleSize', v)} />
      <p className="ed-field__hint">Tamanho no computador. Em telas menores o título diminui sozinho, proporcional à largura.</p>

      <h3 className="ed-subtitle">Personalização de div</h3>
      <RangeField label="Largura da área do título" unit="%" min={10} max={100} value={width}
        onChange={(v) => update('banner.titleWidth', v)} />
      <p className="ed-field__hint">
        50% = largura atual. Mais = o título ocupa mais largura e quebra em menos linhas (o container cresce junto);
        menos = mais linhas. Só o título muda: subtítulo e botão continuam com a largura de sempre.
        {width !== 50 && <> <button type="button" className="ed-chip ed-chip--sm" onClick={() => update('banner.titleWidth', 50)}>Voltar para 50%</button></>}
      </p>
    </>
  );
}
