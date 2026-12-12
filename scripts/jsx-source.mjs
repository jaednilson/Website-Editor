// Origem das tags dos .jsx do editor (só no npm run dev local), para o .htmlview do Inspector Classes:
//  - plugin do Vite: cada tag HTML ganha data-ed-src="frontend/editor/....jsx:linha"
//  - node scripts/jsx-source.mjs <arquivo>: confere a sintaxe antes de gravar (como o php -l nos templates)
// O build do Deploy não liga o plugin (CASEART_SRC_MARKS só vem do scripts/dev.mjs): o editor publicado sai limpo.
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from 'rolldown/utils';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const n of node) walk(n, visit); return; }
  if (typeof node.type === 'string') visit(node);
  for (const key in node) if (key !== 'parent') walk(node[key], visit);
}

/** Linha (1…) de cada posição: busca binária nos inícios de linha. */
function lineAt(starts, offset) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= offset) lo = mid; else hi = mid - 1;
  }
  return lo + 1;
}

/** Plugin do Vite: marca as tags HTML (minúsculas) dos .jsx de frontend/editor. */
export function editorSourceMarks() {
  return {
    name: 'caseart-editor-source-marks',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0];
      if (!file.endsWith('.jsx')) return null;
      const rel = relative(ROOT, file).replaceAll('\\', '/');
      if (!rel.startsWith('frontend/editor/')) return null;
      const { program, errors } = parseSync(file, code, { lang: 'jsx' });
      if (errors?.length) return null; // o próprio build mostra o erro
      const starts = [0];
      for (let i = 0; i < code.length; i++) if (code[i] === '\n') starts.push(i + 1);
      const inserts = [];
      walk(program, (node) => {
        if (node.type !== 'JSXOpeningElement' || node.name?.type !== 'JSXIdentifier' || !/^[a-z]/.test(node.name.name)) return;
        if (node.attributes?.some((a) => a.name?.name === 'data-ed-src')) return;
        inserts.push([node.name.end, ` data-ed-src="${rel}:${lineAt(starts, node.start)}"`]);
      });
      if (!inserts.length) return null;
      inserts.sort((a, b) => b[0] - a[0]);
      let out = code;
      for (const [at, text] of inserts) out = out.slice(0, at) + text + out.slice(at);
      return { code: out, map: null };
    },
  };
}

// Linha de comando: confere a sintaxe de um .jsx (saída 1 com "linha:coluna mensagem").
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  const code = readFileSync(file, 'utf8');
  const { errors } = parseSync('check.jsx', code, { lang: 'jsx' });
  if (errors?.length) {
    const starts = [0];
    for (let i = 0; i < code.length; i++) if (code[i] === '\n') starts.push(i + 1);
    const lines = errors.slice(0, 3).map((e) => {
      const at = e.labels?.[0]?.start;
      return Number.isInteger(at) ? `linha ${lineAt(starts, at)}: ${e.message}` : e.message;
    });
    process.stderr.write(lines.join('\n'));
    process.exit(1);
  }
}
