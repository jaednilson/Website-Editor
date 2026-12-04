import { RangeField } from '../../ui/index.js';
import { getIn } from '../../lib/path.js';

/** Painel genérico de tamanho de fonte de um texto de bloco (path/minKey/maxKey em limits). */
export default function SizePanel({ draft, update, limits, path, minKey, maxKey }) {
  return (
    <>
      <RangeField label="Tamanho da fonte (desktop)" unit="px" min={limits[minKey]} max={limits[maxKey]}
        value={getIn(draft, path)} onChange={(v) => update(path, v)} />
      <p className="ed-field__hint">
        Em telas menores o texto diminui sozinho, proporcional à largura, para não quebrar em muitas linhas.
      </p>
    </>
  );
}
