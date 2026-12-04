import { Field } from '../../ui/index.js';
import { getIn } from '../../lib/path.js';

/**
 * Painel genérico de texto de um bloco (título, subtítulo...), também editável na página.
 *  path    caminho no conteúdo da home (ex.: 'banner.title', 'services.subtitle')
 *  maxKey  limite de caracteres em limits
 */
export default function TextPanel({ draft, update, errors, limits, path, maxKey, label, hint, rows = 2 }) {
  const value = getIn(draft, path) ?? '';
  return (
    <Field label={label} hint={`${hint} Também pode ser editado direto na página.`} error={errors[path]}>
      {(a11y) => (
        <>
          <textarea className="ed-input" rows={rows} maxLength={limits[maxKey]} value={value}
            onChange={(e) => update(path, e.target.value.replace(/\s*\n\s*/g, ' '))} {...a11y} />
          <span className="ed-counter">{value.length}/{limits[maxKey]}</span>
        </>
      )}
    </Field>
  );
}
