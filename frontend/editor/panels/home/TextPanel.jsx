import { Field } from '../../ui/index.js';
import { getIn } from '../../lib/path.js';

/**
 * Painel genérico de texto de um bloco (título, subtítulo...), também editável na página.
 *  path    caminho no conteúdo da home (ex.: 'banner.title', 'services.subtitle')
 *  maxKey  limite de caracteres em limits
 *  paragraphs  aceita parágrafos (linha em branco separa); senão, uma linha só
 */
export default function TextPanel({ draft, update, errors, limits, path, maxKey, label, hint, rows = 2, paragraphs = false }) {
  const value = getIn(draft, path) ?? '';
  return (
    <Field label={label} hint={paragraphs ? `${hint} Deixe uma linha em branco entre os parágrafos.` : `${hint} Também pode ser editado direto na página.`} error={errors[path]}>
      {(a11y) => (
        <>
          <textarea className="ed-input" rows={rows} maxLength={limits[maxKey]} value={value}
            onChange={(e) => update(path, paragraphs ? e.target.value : e.target.value.replace(/\s*\n\s*/g, ' '))} {...a11y} />
          <span className="ed-counter">{value.length}/{limits[maxKey]}</span>
        </>
      )}
    </Field>
  );
}
