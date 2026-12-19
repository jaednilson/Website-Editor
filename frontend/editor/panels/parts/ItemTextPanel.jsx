/**
 * Título / Subtítulo dos itens dos "Elementos desta página" (2026-12-18): clicar direto no site no título (ou subtítulo,
 * pergunta, resposta...) de um item abre a .window_edit própria daquele texto, sempre no mesmo padrão:
 *   <Nome> (input do texto — 3 linhas no subtítulo — e depois as cores)  |  Estilo (CSS)
 * O painel vale para o item clicado (o texto clicado fica em foco: edição direta); clicar em outro item troca o item.
 * As linhas de cada componente estão em ../itemTexts.js. Biblioteca: ## Input de texto (.edweb_texto_input),
 * ## Cores de fundo sem hover (TextColorPanel).
 */
import { useEffect, useState } from 'react';
import { Field } from '../../ui/index.js';
import { getIn } from '../../lib/path.js';
import TextColorPanel from '../home/TextColorPanel.jsx';
import CssPanel from '../CssPanel.jsx';

const TXT = { root: 'edweb_texto_input', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' };
const esc = (s) => s.replaceAll('.', '\\.');

/** Caminho do texto do item i: lista de objetos (list + field), lista de textos (list) ou texto único (path). */
const textPath = (row, i) => row.path ?? (row.field ? `${row.list}.${i}.${row.field}` : `${row.list}.${i}`);
/** Cor: a do item (textColors do item) ou um caminho fixo (ex.: cor de todas as cidades). */
const colorPath = (row, i) => row.color ?? (row.path ? row.path.replace(/\.([^.]+)$/, '.textColors.$1') : `${row.list}.${i}.textColors.${row.field}`);
const textRe = (row) => new RegExp(`^${row.path ? esc(row.path) : `${esc(row.list)}\\.(\\d+)${row.field ? `\\.${row.field}` : ''}`}$`);
const clickedIndex = (row) => {
  const m = textRe(row).exec(document.activeElement?.dataset?.edText ?? '');
  return m && m[1] !== undefined ? Number(m[1]) : null;
};

export function ItemTextPanel(props) {
  const { draft, update, errors, limits, row } = props;
  const list = row.path ? null : getIn(draft, row.list) ?? [];
  const [index, setIndex] = useState(() => clickedIndex(row) ?? 0);
  // Outro texto do mesmo tipo clicado com a janela aberta: o painel passa para aquele item
  useEffect(() => {
    const onFocus = () => { const i = clickedIndex(row); if (i !== null) setIndex(i); };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, [row]);
  if (list && !list.length) return <p className="edweb_hint">Nenhum item.</p>;
  const i = list ? Math.min(index, list.length - 1) : 0;
  const path = textPath(row, i);
  const max = row.max ? limits?.[row.max] : undefined;
  return (
    <>
      <Field label={row.label} error={errors[path]} classes={TXT}>
        {(a11y) => (row.multi ? (
          <textarea className="edweb_input" rows={3} value={getIn(draft, path) ?? ''} maxLength={max} onChange={(e) => update(path, e.target.value)} {...a11y} />
        ) : (
          <input className="edweb_input" type="text" value={getIn(draft, path) ?? ''} maxLength={max} onChange={(e) => update(path, e.target.value)} {...a11y} />
        ))}
      </Field>
      <TextColorPanel {...props} path={colorPath(row, i)} label={row.colorLabel ?? `Cor ${/a$/.test(row.label) ? 'da' : 'do'} ${row.label.toLowerCase()}`} />
    </>
  );
}
ItemTextPanel.deviceAware = true;

const colorRe = (row, device) => new RegExp(`^${esc(colorPath(row, 0)).replace(`\\.0\\.`, '\\.\\d+\\.')}\\.${device}$`);

/** Janelas de uma lista de linhas: { type, block, label, multi?, list|path, field?, color?, scope, max?, colorLabel?, parent? }. */
export function itemTextWindows(rows) {
  return Object.fromEntries(rows.map((row) => [row.type, {
    title: row.label,
    ...(row.parent ? { parent: row.parent } : {}), // janela mãe fora do padrão do nome (ex.: sede › Locks)
    keepOrder: true,
    defaultTab: 'main',
    tabs: [
      { id: 'main', label: row.label, children: [{ id: 'main', label: row.label, Component: ItemTextPanel, props: { row },
        errorPrefixesByDevice: { desktop: [textRe(row), colorRe(row, 'desktop')], mobile: [colorRe(row, 'mobile')] } }] },
      { id: 'style', label: 'Estilo', children: [{
        id: 'css', label: 'CSS', Component: CssPanel,
        props: { scope: row.scope, scopeLabel: row.cssLabel ?? `em cada ${row.label.toLowerCase()} deste elemento`, cssPath: `${row.block}.css` },
        errorPrefixes: [`${row.block}.css.${row.scope}`],
      }] },
    ],
  }]));
}

/** Em qual dessas janelas um campo/erro pertence (CSS do escopo, texto ou cor do item); null = nenhuma. */
export function itemTextRegion(rows, key) {
  for (const row of rows ?? []) {
    if (key === `${row.block}.css.${row.scope}` || key.startsWith(`${row.block}.css.${row.scope}.`)) return row.type;
    if (textRe(row).test(key) || colorRe(row, 'desktop').test(key) || colorRe(row, 'mobile').test(key)) return row.type;
  }
  return null;
}
