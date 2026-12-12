import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';

/**
 * Edição do arquivo de origem no .htmlview (cadeado do .cssview aberto, só no npm run dev local):
 *  - site: o PHP marca a saída de cada template com <!--ed-src:templates/....php--> … <!--/ed-src-->
 *    (app/Core/View.php): a tag pertence ao template marcado mais de dentro;
 *  - editor (React): cada tag dos .jsx leva data-ed-src="frontend/editor/....jsx:linha"
 *    (plugin do Vite em scripts/jsx-source.mjs, ligado só pelo npm run dev).
 */
const EDITOR_UI = '#ed-root, .ed-phone, .cssview, .ed-css-popup, .htmlview, .inspector_classes';
const BASE_LAYOUT = 'templates/layouts/base.php';

/** Origem de uma tag do editor: { file, line } pelo data-ed-src (a tag ou a mais próxima acima dela). */
function jsxMark(el) {
  const value = el.closest('[data-ed-src]')?.getAttribute('data-ed-src') ?? '';
  const m = /^(frontend\/editor\/.+\.jsx):(\d+)$/.exec(value);
  return m ? { file: m[1], line: Number(m[2]) } : null;
}

/**
 * Arquivo de origem da tag: template PHP do site ou .jsx do editor; null quando a tag do editor não tem
 * marca (npm run dev iniciado antes do plugin, ou HTML montado fora do React).
 * A tag pode estar no iframe do celular (prévia Mobile): lá "instanceof Element" é de outra janela,
 * por isso o teste é pelo nodeType e a busca é no documento da própria tag (a prévia copia as marcas).
 */
export function templateOf(el) {
  if (el?.nodeType !== 1) return null;
  if (el.closest(EDITOR_UI)) return jsxMark(el)?.file ?? null;
  const doc = el.ownerDocument;
  const walker = doc.createTreeWalker(doc.documentElement, 128 /* NodeFilter.SHOW_COMMENT */);
  const stack = [];
  for (let c = walker.nextNode(); c; c = walker.nextNode()) {
    // só os comentários antes da tag (os de dentro dela ou depois não contam)
    if (!(c.compareDocumentPosition(el) & 4 /* DOCUMENT_POSITION_FOLLOWING */) || el.contains(c)) break;
    const data = c.data.trim();
    if (data.startsWith('ed-src:')) stack.push(data.slice(7));
    else if (data === '/ed-src') stack.pop();
  }
  return stack.at(-1) ?? BASE_LAYOUT; // fora de qualquer template: o layout do documento
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Posição (caractere) da tag no arquivo: no .jsx pela linha marcada; no PHP pela classe mais específica, id ou tag. */
export function offsetFor(text, el) {
  const mark = el?.nodeType === 1 && el.closest(EDITOR_UI) ? jsxMark(el) : null;
  if (mark) {
    const lines = text.split('\n');
    const start = lines.slice(0, mark.line - 1).reduce((sum, l) => sum + l.length + 1, 0);
    const own = el.getAttribute('data-ed-src') ? lines[mark.line - 1]?.indexOf(`<${el.localName}`) ?? -1 : -1;
    return Math.min(text.length, start + Math.max(0, own));
  }
  const classes = Array.from(el?.classList ?? [])
    .filter((c) => !c.startsWith('ed-') && c !== 'container')
    .sort((a, b) => Number(/__|_|--/.test(b)) - Number(/__|_|--/.test(a)) || b.length - a.length);
  for (const name of classes) {
    const m = new RegExp(`(^|[^-\\w])${escapeRe(name)}(?![-\\w])`).exec(text);
    if (m) return m.index + m[1].length;
  }
  if (el?.id) {
    const at = text.indexOf(`id="${el.id}"`);
    if (at >= 0) return at;
  }
  const tag = el?.localName && text.search(new RegExp(`<${escapeRe(el.localName)}[\\s>]`));
  return tag > 0 ? tag : 0;
}

/**
 * Campo de texto com o arquivo inteiro: cursor livre (como num editor de texto), Tab recua 2 espaços,
 * Ctrl+S / Ctrl+Enter salvam (o mesmo Salvar do .cssview).
 * focus: { offset, n } — a cada n novo, o cursor vai para offset e a linha fica no meio.
 * query / active / onCount: pesquisa do .htmlview — todos os resultados destacados (camada .ed-html-edit__marks
 * atrás do campo, rolando junto) e o resultado "active" no meio da janela, sem tirar o foco da pesquisa.
 */
export default function TemplateEditor({ file, text, changed, focus, message, onChange, onSave, query = '', active = 0, onCount }) {
  const fieldRef = useRef(null);
  const marksRef = useRef(null);

  // Posições dos resultados (sem diferenciar maiúsculas)
  const found = useMemo(() => {
    if (!query || !text) return [];
    const hay = text.toLowerCase();
    const needle = query.toLowerCase();
    const out = [];
    for (let at = hay.indexOf(needle); at >= 0 && out.length < 5000; at = hay.indexOf(needle, at + needle.length)) out.push(at);
    return out;
  }, [text, query]);
  useEffect(() => { onCount?.(found.length); }, [found.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const syncMarks = () => {
    const field = fieldRef.current;
    const marks = marksRef.current;
    if (!field || !marks) return;
    marks.scrollTop = field.scrollTop;
    marks.scrollLeft = field.scrollLeft;
  };

  // Resultado atual: cursor nele e linha no meio (vertical e horizontal), sem focar o campo
  const target = found[Math.min(active, found.length - 1)];
  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field || target === undefined) return;
    field.setSelectionRange(target, target + query.length);
    const before = field.value.slice(0, target);
    const line = before.split('\n').length - 1;
    const col = target - (before.lastIndexOf('\n') + 1);
    const style = getComputedStyle(field);
    const lineHeight = parseFloat(style.lineHeight) || 18;
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${style.fontSize} ${style.fontFamily}`;
    const charWidth = ctx.measureText('0').width || 7;
    field.scrollTop = Math.max(0, line * lineHeight - (field.clientHeight - lineHeight) / 2);
    field.scrollLeft = Math.max(0, col * charWidth - field.clientWidth / 2);
    syncMarks();
  }, [target, query]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field || !focus) return;
    const offset = Math.min(focus.offset ?? 0, field.value.length);
    field.focus({ preventScroll: true });
    field.setSelectionRange(offset, offset);
    const line = field.value.slice(0, offset).split('\n').length - 1;
    const lineHeight = parseFloat(getComputedStyle(field).lineHeight) || 18;
    field.scrollTop = Number.isFinite(focus.scrollTop) ? focus.scrollTop // volta do recarregamento: rolagem de antes
      : Math.max(0, line * lineHeight - (field.clientHeight - lineHeight) / 2);
    field.scrollLeft = 0;
    syncMarks();
  }, [focus?.n, file, text === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  // Arquivo trocado (outro template): sem seleção antiga
  useEffect(() => () => window.getSelection()?.removeAllRanges(), [file]);

  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'Enter')) {
      e.preventDefault();
      onSave?.();
      return;
    }
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      // insertText mantém o Ctrl+Z do próprio campo
      if (!e.shiftKey) document.execCommand('insertText', false, '  ');
    }
  };

  if (!file || text === undefined) {
    return <p className="ed-css-popup__msg ed-html-edit__msg">{message ?? 'Abrindo o template…'}</p>;
  }
  return (
    <div className="ed-html-edit">
      <p className="ed-html-edit__file">{changed ? '● ' : ''}{file}</p>
      <div className="ed-html-edit__box">
        {/* o mesmo texto, invisível, só com os resultados marcados por trás do campo */}
        <pre ref={marksRef} className="ed-html-edit__marks" aria-hidden="true">
          {found.length ? found.reduce((parts, at, i) => {
            const from = i ? found[i - 1] + query.length : 0;
            parts.push(text.slice(from, at));
            parts.push(<mark key={at} className={target === at ? 'is-active' : undefined}>{text.slice(at, at + query.length)}</mark>);
            if (i === found.length - 1) parts.push(text.slice(at + query.length));
            return parts;
          }, []) : text}
          {'\n'}
        </pre>
        <textarea ref={fieldRef} className="ed-html-edit__field" data-file={file} spellCheck="false" wrap="off" value={text}
          aria-label={`Código de ${file}`} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown} onScroll={syncMarks} />
      </div>
      {message && <p className="ed-css-popup__msg ed-html-edit__msg">{message}</p>}
    </div>
  );
}
