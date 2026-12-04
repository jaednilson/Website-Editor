import { RangeField } from '../../ui/index.js';

const SIZES = {
  title: { path: 'banner.titleSize', min: 'titleSizeMin', max: 'titleSizeMax' },
  subtitle: { path: 'banner.subtitleSize', min: 'subtitleSizeMin', max: 'subtitleSizeMax' },
};

/** Título / Subtítulo › Estilo › Tamanho. */
export default function BannerTextStylePanel({ draft, update, limits, field }) {
  const s = SIZES[field];
  return (
    <>
      <RangeField label="Tamanho da fonte (desktop)" unit="px" min={limits[s.min]} max={limits[s.max]}
        value={draft.banner[`${field}Size`]} onChange={(v) => update(s.path, v)} />
      <p className="ed-field__hint">
        Em telas menores o texto diminui sozinho, proporcional à largura, para não quebrar em muitas linhas.
      </p>
    </>
  );
}
