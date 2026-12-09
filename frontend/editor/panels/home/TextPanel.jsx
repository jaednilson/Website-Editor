import { Field } from '../../ui/index.js';
import { getIn } from '../../lib/path.js';

/**
 * Painel genérico de texto de um bloco (título, subtítulo...), também editável na página.
 *  path    caminho no conteúdo da home (ex.: 'banner.title', 'services.subtitle')
 *  maxKey  limite de caracteres em limits
 *  paragraphs  aceita parágrafos (linha em branco separa)
 *  singleLine  só o texto (componentes Título, Subtítulo e Texto, 2026-12-08): Enter não quebra e quebras coladas
 *              viram espaço — a quebra de linha no site é automática, pela largura ajustada na tela do editor
 * Sem singleLine, Enter quebra a linha: a quebra aparece no site (<br>). Linhas vazias seguidas viram uma só
 * (exceto em parágrafos, onde a linha em branco separa os parágrafos).
 */
export default function TextPanel({ draft, update, errors, limits, path, maxKey, label, hint, helpText, rows = 2, paragraphs = false, singleLine = false }) {
  const value = getIn(draft, path) ?? '';
  const clean = (v) => {
    if (singleLine) return v.replace(/\s*\n\s*/g, ' ');
    return paragraphs ? v : v.replace(/\n\s*\n+/g, '\n');
  };
  const help = singleLine
    ? `${hint} A quebra de linha é automática, conforme a largura ajustada (Personalização de div). Também pode ser editado direto na página.`
    : paragraphs ? `${hint} Enter quebra a linha; uma linha em branco separa os parágrafos.` : `${hint} Enter quebra a linha no site. Também pode ser editado direto na página.`;
  return (
    <Field label={label} error={errors[path]}
      hint={helpText ?? help}>
      {(a11y) => (
        <>
          <textarea className="ed-input" rows={rows} maxLength={limits[maxKey]} value={value}
            onChange={(e) => update(path, clean(e.target.value))}
            onKeyDown={singleLine ? (e) => { if (e.key === 'Enter') e.preventDefault(); } : undefined} {...a11y} />
          <span className="ed-counter">{value.length}/{limits[maxKey]}</span>
        </>
      )}
    </Field>
  );
}
