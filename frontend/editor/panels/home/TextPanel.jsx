import { Field } from '../../ui/index.js';
import { getIn } from '../../lib/path.js';

/**
 * Painel genérico de texto de um bloco (título, subtítulo...), também editável na página.
 *  path    caminho no conteúdo da home (ex.: 'banner.title', 'services.subtitle')
 *  maxKey  limite de caracteres em limits
 *  paragraphs  aceita parágrafos (linha em branco separa)
 * Enter quebra a linha: a quebra aparece no site (<br>). Linhas vazias seguidas viram uma só
 * (exceto em parágrafos, onde a linha em branco separa os parágrafos).
 */
export default function TextPanel({ draft, update, errors, limits, path, maxKey, label, hint, rows = 2, paragraphs = false }) {
  const value = getIn(draft, path) ?? '';
  return (
    <Field label={label} error={errors[path]}
      hint={paragraphs ? `${hint} Enter quebra a linha; uma linha em branco separa os parágrafos.` : `${hint} Enter quebra a linha no site. Também pode ser editado direto na página.`}>
      {(a11y) => (
        <>
          <textarea className="ed-input" rows={rows} maxLength={limits[maxKey]} value={value}
            onChange={(e) => update(path, paragraphs ? e.target.value : e.target.value.replace(/\n\s*\n+/g, '\n'))} {...a11y} />
          <span className="ed-counter">{value.length}/{limits[maxKey]}</span>
        </>
      )}
    </Field>
  );
}
