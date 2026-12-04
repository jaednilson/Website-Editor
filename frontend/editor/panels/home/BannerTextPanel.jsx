import { Field } from '../../ui/index.js';

const FIELDS = {
  title: { path: 'banner.title', max: 'titleMax', label: 'Título', hint: 'É o título principal da página (h1): o Google usa para entender do que o site trata.', rows: 2 },
  subtitle: { path: 'banner.subtitle', max: 'subtitleMax', label: 'Subtítulo', hint: 'Frase de apoio abaixo do título.', rows: 3 },
};

/** Título / Subtítulo › Texto (também editável direto na página). */
export default function BannerTextPanel({ draft, update, errors, limits, field }) {
  const f = FIELDS[field];
  const value = draft.banner[field];
  return (
    <Field label={f.label} hint={`${f.hint} Também pode ser editado direto na página.`} error={errors[f.path]}>
      {(a11y) => (
        <>
          <textarea className="ed-input" rows={f.rows} maxLength={limits[f.max]} value={value}
            onChange={(e) => update(f.path, e.target.value.replace(/\s*\n\s*/g, ' '))} {...a11y} />
          <span className="ed-counter">{value.length}/{limits[f.max]}</span>
        </>
      )}
    </Field>
  );
}
