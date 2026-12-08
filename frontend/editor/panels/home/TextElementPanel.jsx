import { RangeField, Segmented } from '../../ui/index.js';
import TextPanel from './TextPanel.jsx';

// Mesmos valores de HomeSchema::WEIGHTS (as espessuras que o site baixa de cada fonte).
const WEIGHTS = [
  { value: 400, label: 'Normal' },
  { value: 600, label: 'Seminegrito' },
  { value: 700, label: 'Negrito' },
  { value: 800, label: 'Extra' },
];

const get = (draft, path) => path.split('.').reduce((o, k) => o?.[k], draft);

/**
 * Componente de texto (Título, Subtítulo, Texto) — o mesmo em todo bloco (ver textElement.js):
 * texto → Personalização de div (largura) → Espessura da letra → Tamanho da fonte.
 * cfg: { block, field, label, noun, others, hint, rows, maxKey, sizeMin, sizeMax, defWeight }
 */
export default function TextElementPanel(props) {
  const { draft, update, limits, cfg } = props;
  const base = `${cfg.block}.${cfg.field}`;
  const weightPath = `${base}Weight`;
  const widthPath = `${base}Width`;
  const sizePath = `${base}Size`;
  const weight = get(draft, weightPath) ?? cfg.defWeight;
  const width = get(draft, widthPath) ?? 50;
  return (
    <>
      <TextPanel {...props} path={base} maxKey={cfg.maxKey} label={cfg.label} rows={cfg.rows} hint={cfg.hint} singleLine />

      <h3 className="ed-subtitle">Personalização de div</h3>
      <RangeField label={`Largura da área do ${cfg.noun}`} unit="%" min={10} max={100} value={width}
        onChange={(v) => update(widthPath, v)} />
      <p className="ed-field__hint">
        50% = largura atual. Mais = o {cfg.noun} ocupa mais largura e quebra em menos linhas (o container cresce junto);
        menos = mais linhas. Só o {cfg.noun} muda: {cfg.others} continuam com a largura de sempre.
        {width !== 50 && <> <button type="button" className="ed-chip ed-chip--sm" onClick={() => update(widthPath, 50)}>Voltar para 50%</button></>}
      </p>

      <div className="ed-field">
        <span className="ed-field__label">Espessura da letra</span>
        <Segmented label="Espessura da letra" value={weight} onChange={(v) => update(weightPath, v)} options={WEIGHTS} />
        <p className="ed-field__hint">Do mais fino (Normal) ao mais grosso (Extra). São as espessuras que o site carrega de cada fonte.</p>
      </div>
      <RangeField label="Tamanho da fonte" unit="px" min={limits[cfg.sizeMin]} max={limits[cfg.sizeMax]}
        value={get(draft, sizePath)} onChange={(v) => update(sizePath, v)} />
      <p className="ed-field__hint">Tamanho no computador. Em telas menores o {cfg.noun} diminui sozinho, proporcional à largura.</p>
    </>
  );
}
