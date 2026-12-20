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
 * component (opcional): classe da raiz do componente edweb_ (ex.: "edweb_texto_input", docs/doc_estilos.md). Com ela
 *   as classes ed- trocam por: raiz (+ --invalid), .edweb_rotulo, .edweb_input, .edweb_counter, .edweb_error
 *   (CSS copiado das ed-: o visual não muda). Sem ela, nada muda.
 */
const EDWEB_TEXT = { label: 'edweb_rotulo', error: 'edweb_error', hint: 'edweb_hint', input: 'edweb_input', counter: 'edweb_counter' };
const ED_TEXT = { input: 'ed-input', counter: 'ed-counter' };

// after / extraClass / labelBefore: repassados ao Field (conteúdo embutido depois do erro, ex.: a cor do título; classe a mais na raiz)
export default function TextPanel({ draft, update, errors, limits, path, maxKey, label, hint, helpText, rows = 2, paragraphs = false, singleLine = false, component, after = null, extraClass = '', labelBefore = null, doc = false }) {
  const c = component ? EDWEB_TEXT : ED_TEXT;
  // doc: árvore de ## Input de texto (doc_biblioteca_estilos.md) — .edweb_title > .edweb_rotulo + .edweb_counter, .edweb_input, .edweb_wrap_info > .edweb_error + .edweb_hint
  const fieldClasses = component ? { root: component, label: c.label, error: c.error, hint: c.hint, ...(doc ? { title: 'edweb_title', info: 'edweb_wrap_info' } : {}) } : {};
  const value = getIn(draft, path) ?? '';
  const clean = (v) => {
    if (singleLine) return v.replace(/\s*\n\s*/g, ' ');
    return paragraphs ? v : v.replace(/\n\s*\n+/g, '\n');
  };
  const counter = <span className={c.counter}>{value.length}/{limits[maxKey]}</span>;
  const help = singleLine
    ? `${hint} A quebra de linha é automática, conforme a largura ajustada (Personalização de div). Também pode ser editado direto na página.`
    : paragraphs ? `${hint} Enter quebra a linha; uma linha em branco separa os parágrafos.` : `${hint} Enter quebra a linha no site. Também pode ser editado direto na página.`;
  return (
    <Field label={label} error={errors[path]}
      hint={helpText ?? help} classes={fieldClasses} after={after} extraClass={extraClass} labelBefore={labelBefore}
      titleAfter={doc && counter}>
      {(a11y) => (
        <>
          <textarea className={c.input} rows={rows} maxLength={limits[maxKey]} value={value}
            onChange={(e) => update(path, clean(e.target.value))}
            onKeyDown={singleLine ? (e) => { if (e.key === 'Enter') e.preventDefault(); } : undefined} {...a11y} />
          {!doc && counter}
        </>
      )}
    </Field>
  );
}
