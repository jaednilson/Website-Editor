import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cssSuggestions, cssTokenAt } from '../lib/cssSuggest.js';
import { manifestSnapshot } from '../lib/cssReload.js';
import { classesOf, mainClass } from '../lib/mainClass.js';
import { restorePopupPosition, startPopupDrag } from '../lib/startPopupDrag.js';
import { Icon } from '../ui/Icon.jsx';
import HtmlSourceButton from './HtmlSourceButton.jsx';
import TemplateEditor, { offsetFor, templateOf } from './TemplateEditor.jsx';

/**
 * Popup de CSS do Inspector Classes (.cssview): duplo clique com o botão direito num elemento.
 * Mostra o CSS do elemento. O botão da regra abre o HTML do documento.
 *  - ao digitar: a regra muda na hora na folha de estilo já carregada (como o inspecionar do navegador)
 *  - OK (Ctrl+Enter): grava no arquivo de origem (o npm run dev recompila)
 *  - Cancelar (Esc): desfaz tudo o que foi mudado desde que o popup abriu
 */

const tagLabel = (el) => `<${el.localName}>${mainClass(el) ? ` .${mainClass(el)}` : ''}`;
const SKIP = 'style, script, template, link, meta, noscript, .cssview, .ed-css-popup';

/**
 * Busca de classe (acima da escolha da regra): varre todas as classes dos CSS do site e do editor e
 * filtra a cada letra digitada (começo do nome primeiro, depois começo de um pedaço "-"/"_", depois
 * qualquer parte). Escolher a classe abre a regra dela; com várias regras, a lista mostra as regras.
 * Setas escolhem, Enter abre, Esc limpa a busca (com a busca vazia, o Esc cancela o popup).
 */
const SEARCH_MAX = 40;
const onPage = (name) => {
  for (const el of document.getElementsByClassName(name)) if (!el.closest(SKIP)) return el;
  return null;
};
function searchClasses(list, query) {
  const q = query.trim().replace(/^\./, '').toLowerCase();
  if (!q) return [];
  const scored = [];
  for (const c of list) {
    const name = c.name.toLowerCase();
    const at = name.indexOf(q);
    if (at < 0) continue;
    const rank = at === 0 ? 0 : name.includes(`-${q}`) || name.includes(`_${q}`) ? 1 : 2;
    scored.push({ ...c, at, rank });
  }
  scored.sort((a, b) => a.rank - b.rank || a.name.length - b.name.length || a.name.localeCompare(b.name));
  return scored.slice(0, SEARCH_MAX);
}

function ClassSearch({ api, onOpen, onCreate, onPick }) {
  const [list, setList] = useState(null);     // todas as classes (carrega ao focar)
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [found, setFound] = useState(null);   // { name, el, rules, indices }: regras da classe escolhida
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState(null); // lista fixa na tela (o popup rola e cortaria a lista)
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const loading = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    const r = inputRef.current.getBoundingClientRect();
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const downward = below >= 200 || below >= above;
    setPlace({
      left: r.left,
      width: r.width,
      maxHeight: Math.min(320, downward ? below : above),
      ...(downward ? { top: r.bottom + 3 } : { bottom: window.innerHeight - r.top + 3 }),
    });
  }, [open, query, found]);

  const load = () => {
    if (list || loading.current) return;
    loading.current = true;
    api.cssClasses()
      .then(({ classes }) => setList(classes))
      .catch((e) => setError(e.message))
      .finally(() => { loading.current = false; });
  };
  const results = useMemo(() => (list ? searchClasses(list, query) : []), [list, query]);
  // Lista da classe escolhida: as regras dela e, se não houver ".classe { }" sozinha, "+ Nova regra"
  const items = found ? [...found.indices, ...(onCreate && !found.plain ? ['new'] : [])] : results;

  const choose = async (c) => {
    try {
      const { rules, indices } = await onOpen(c.name);
      const el = onPage(c.name);
      const plain = indices.some((i) => !rules[i].media && rules[i].selector === `.${c.name}`);
      if (indices.length === 1 && plain) { onPick(el, indices[0]); setOpen(false); return; }
      const outside = indices.filter((i) => !rules[i].media);
      const file = rules[outside[outside.length - 1] ?? indices[0]]?.file ?? 'frontend/editor/editor.css';
      setFound({ name: c.name, el, rules, indices, plain, file });
      setActive(0);
    } catch (e) {
      setError(e.message);
    }
  };
  const pickRule = (item) => {
    onPick(found.el, item === 'new' ? onCreate(found.name, found.file) : item);
    setOpen(false);
  };

  useEffect(() => { // fecha a lista com clique fora
    if (!open) return undefined;
    const outside = (e) => { if (!boxRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [open]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (a + step + items.length) % items.length);
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      if (!open || !items.length) return;
      e.preventDefault();
      e.stopPropagation();
      if (found) pickRule(items[active] ?? items[0]);
      else choose(results[active]);
    } else if (e.key === 'Escape') {
      if (!query && !found) return; // vazio: o Esc segue e cancela o popup
      e.preventDefault();
      e.stopPropagation();
      if (found) { setFound(null); setActive(0); } else { setQuery(''); setOpen(false); }
    } else if (e.key === 'Backspace' && found && !query) {
      setFound(null);
    }
  };

  const mark = (name, at) => {
    const len = query.trim().replace(/^\./, '').length;
    return <>{name.slice(0, at)}<mark>{name.slice(at, at + len)}</mark>{name.slice(at + len)}</>;
  };

  return (
    <div ref={boxRef} className="ed-css-search">
      <input ref={inputRef} type="search" className="ed-css-search__input" placeholder="Buscar classe…" spellCheck="false"
        value={query} aria-label="Buscar classe nos CSS" role="combobox" aria-expanded={open && items.length > 0}
        aria-controls="ed-css-search-list" aria-activedescendant={open && items.length ? `ed-css-search-${active}` : undefined}
        onFocus={() => { load(); if (query) setOpen(true); }}
        onChange={(e) => { setQuery(e.target.value); setFound(null); setActive(0); setError(''); setOpen(true); load(); }}
        onKeyDown={onKeyDown} />
      {open && place && query.trim() && (
        <ul className="ed-css-search__list" id="ed-css-search-list" role="listbox" aria-label="Classes encontradas" style={place}>
          {!list && !error && <li className="ed-css-search__empty">Varrendo os CSS…</li>}
          {error && <li className="ed-css-search__empty is-error">{error}</li>}
          {list && !found && !results.length && <li className="ed-css-search__empty">Nenhuma classe com “{query.trim()}”</li>}
          {found && (
            <li className="ed-css-search__back">
              <button type="button" onClick={() => setFound(null)}>← .{found.name} · {found.indices.length} {found.indices.length === 1 ? 'regra' : 'regras'}</button>
            </li>
          )}
          {found
            ? items.map((i, n) => (
              <li key={i} id={`ed-css-search-${n}`} role="option" aria-selected={n === active}
                className={`ed-css-search__item${n === active ? ' is-active' : ''}${i === 'new' ? ' is-new' : ''}`}
                onMouseEnter={() => setActive(n)} onMouseDown={(e) => { e.preventDefault(); pickRule(i); }}>
                {i === 'new' ? (
                  <>
                    <span className="ed-css-search__name">+ Nova regra .{found.name} {'{ }'}</span>
                    <span className="ed-css-search__meta">{found.file.split('/').pop()}</span>
                  </>
                ) : (
                  <>
                    <span className="ed-css-search__name"><ShortSelector el={found.el} selector={found.rules[i].selector} /></span>
                    {found.rules[i].media && <span className="ed-css-tree__media"> {found.rules[i].media}</span>}
                    <span className="ed-css-search__meta">{found.rules[i].file.split('/').pop()}:{found.rules[i].line}</span>
                  </>
                )}
              </li>
            ))
            : results.map((c, n) => (
              <li key={c.name} id={`ed-css-search-${n}`} role="option" aria-selected={n === active}
                className={`ed-css-search__item${n === active ? ' is-active' : ''}`}
                onMouseEnter={() => setActive(n)} onMouseDown={(e) => { e.preventDefault(); choose(c); }}>
                <span className="ed-css-search__name">.{mark(c.name, c.at)}</span>
                {onPage(c.name) && <span className="ed-css-search__dot" title="Existe nesta página">●</span>}
                <span className="ed-css-search__meta">{c.rules} {c.rules === 1 ? 'regra' : 'regras'}</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

/**
 * "+ Nova regra": seletor (já vem com a classe do elemento), @media opcional e o arquivo.
 * Criar só abre a regra no campo (prévia ao vivo); o arquivo é gravado no OK.
 * Enter cria, Esc fecha o formulário.
 */
const EDITOR_UI = '#ed-root, .ed-phone, .cssview, .ed-css-popup, .inspector_classes';
function validSelector(sel) {
  try { new CSSStyleSheet().insertRule(`${sel}{}`); return true; } catch { return false; }
}
function NewRuleForm({ api, el, rule, rules, onCreate, onCancel }) {
  const name = el ? mainClass(el) : null;
  const [selector, setSelector] = useState(name ? `.${name}` : (el?.localName ?? ''));
  const [media, setMedia] = useState('');
  const [files, setFiles] = useState(null);
  const [file, setFile] = useState(() => {
    if (rule) return rule.file;
    if (el?.closest?.(EDITOR_UI)) return 'frontend/editor/editor.css';
    const cites = name && rules.find((r) => !r.media && splitSelector(r.selector).some((p) => p.includes(`.${name}`)));
    return cites?.file ?? 'frontend/site/base.css';
  });
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    let alive = true;
    api.cssClasses().then(({ files: list }) => alive && setFiles(list ?? [])).catch((e) => alive && setError(e.message));
    inputRef.current?.focus();
    inputRef.current?.select();
    return () => { alive = false; };
  }, [api]);

  const create = () => {
    const sel = selector.trim().replace(/\s+/g, ' ');
    if (!sel || !validSelector(sel)) { setError('Seletor inválido.'); return; }
    const query = media.trim().replace(/^@media\s*/i, '');
    onCreate({ selector: sel, media: query ? `@media ${query}` : null, file });
  };
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopPropagation(); create(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); }
  };

  return (
    <div className="ed-css-new" onKeyDown={onKeyDown}>
      <label className="ed-css-new__field">
        <span>Seletor</span>
        <input ref={inputRef} type="text" spellCheck="false" value={selector} placeholder=".minha-classe"
          onChange={(e) => { setSelector(e.target.value); setError(''); }} />
      </label>
      <label className="ed-css-new__field">
        <span>@media <em>(opcional)</em></span>
        <input type="text" spellCheck="false" value={media} placeholder="(max-width: 768px)"
          onChange={(e) => setMedia(e.target.value)} />
      </label>
      <label className="ed-css-new__field">
        <span>Arquivo</span>
        <select value={file} onChange={(e) => setFile(e.target.value)}>
          {[...new Set([file, ...(files ?? [])])].map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </label>
      {error && <p className="ed-css-popup__msg is-error" role="alert">{error}</p>}
      <div className="ed-css-new__actions">
        <button type="button" className="ed-css-popup__btn" onClick={onCancel}>Fechar</button>
        <button type="button" className="ed-css-popup__btn ed-css-popup__btn--ok" onClick={create}>Criar</button>
      </div>
    </div>
  );
}

function ruleIndices(el, rules, matchingOnly = false) {
  const matches = [];
  const references = [];
  const classes = classesOf(el);
  rules.forEach((rule, i) => {
    if (appliesTo(el, rule.selector)) {
      matches.push(i);
    } else if (!matchingOnly && [...rule.selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].some((match) => classes.includes(match[1]))) {
      references.push(i);
    }
  });
  return matches.length ? matches : references;
}

/** Partes de um seletor separadas por vírgula (fora de parênteses e colchetes). */
function splitSelector(sel) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const c of sel) {
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    if (c === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Seletor resumido para o elemento: só as partes (separadas por vírgula) que valem para ele;
 * as outras viram "+N" (a regra continua uma só: o corpo vale para todas as partes).
 * Sem parte que case (regra que só cita a classe), mostra as partes que citam uma classe dele.
 */
function selectorFor(el, selector) {
  const parts = splitSelector(selector);
  if (parts.length < 2 || !el) return { shown: parts, others: [] };
  let shown = parts.filter((p) => appliesTo(el, p));
  if (!shown.length) {
    const classes = classesOf(el);
    shown = parts.filter((p) => [...p.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].some((m) => classes.includes(m[1])));
  }
  if (!shown.length) shown = [parts[0]];
  return { shown, others: parts.filter((p) => !shown.includes(p)) };
}
function ShortSelector({ el, selector }) {
  const { shown, others } = useMemo(() => selectorFor(el, selector), [el, selector]);
  return (
    <>
      {shown.join(', ')}
      {others.length > 0 && (
        <span className="ed-css-popup__more" title={`A mesma regra também vale para:\n${others.join(',\n')}`}> +{others.length}</span>
      )}
    </>
  );
}

// Estados e pseudo-elementos não impedem a regra de ser "deste elemento" (como no navegador com :hov)
const STATE = /::?(?:hover|focus-within|focus-visible|focus|active|visited|checked|disabled|placeholder-shown|before|after|placeholder|marker|selection|first-line|first-letter|backdrop|-webkit-[\w-]+|-moz-[\w-]+)(?![\w-])/g;
function appliesTo(el, selector) {
  return splitSelector(selector).some((part) => {
    const plain = part.replace(STATE, '').trim() || '*';
    try { return el.matches(plain); } catch { return false; }
  });
}

/** Seletor comparável entre o arquivo de origem e o CSS compilado (sem espaços extras, aspas iguais). */
const norm = (s) => s.replace(/::/g, ':').replace(/'/g, '"').replace(/\s*([>+~,(])\s*/g, '$1').replace(/\s*\)/g, ')').replace(/\s+/g, ' ').trim();
const normMedia = (s) => (s ?? '').replace(/^@(media|supports)\s*/i, '').replace(/\s+/g, '').toLowerCase();

/** Regra correspondente nas folhas carregadas (CSSStyleRule), ou null. */
function findLiveRule(rule) {
  const want = norm(rule.selector);
  const found = [];
  const walk = (list, media) => {
    for (const r of list) {
      if (r instanceof CSSStyleRule) {
        if (norm(r.selectorText) === want) found.push({ r, media });
      } else if (r.cssRules && (r instanceof CSSMediaRule || r instanceof CSSSupportsRule)) {
        walk(r.cssRules, r.conditionText ?? r.media?.mediaText ?? '');
      }
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules, null); } catch { /* folha de outro domínio */ }
  }
  if (!found.length) return null;
  if (!rule.media) return (found.find((f) => f.media === null) ?? null)?.r ?? null;
  const exact = found.find((f) => f.media !== null && normMedia(f.media) === normMedia(rule.media));
  return (exact ?? found.find((f) => f.media !== null) ?? null)?.r ?? null;
}

/** Posição do cursor dentro do campo (px, relativa à tela): "espelho" com o mesmo texto e estilo. */
const MIRROR_PROPS = ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth',
  'borderLeftWidth', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'tabSize', 'textIndent'];
function caretPoint(field, pos) {
  const cs = getComputedStyle(field);
  const mirror = document.createElement('div');
  MIRROR_PROPS.forEach((p) => { mirror.style[p] = cs[p]; });
  Object.assign(mirror.style, { position: 'fixed', visibility: 'hidden', top: '0', left: '0', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', borderStyle: 'solid', borderColor: 'transparent' });
  mirror.textContent = field.value.slice(0, pos);
  const mark = document.createElement('span');
  mark.textContent = '​'; // marca de largura zero no lugar do cursor
  mirror.appendChild(mark);
  document.body.appendChild(mirror);
  const rect = field.getBoundingClientRect();
  const point = {
    x: rect.left + mark.offsetLeft - field.scrollLeft,
    y: rect.top + mark.offsetTop - field.scrollTop, // topo da linha do cursor
  };
  mirror.remove();
  return point;
}

/**
 * Número de um valor (padding: 10px → "10") no trecho from..to do texto: { start, end } só do número
 * (sem a unidade), ou null. Ignora dígitos de nomes e cores (#1a2b3c, rotate3d).
 */
const NUM = /-?(?:\d+\.?\d*|\.\d+)/g;
const STEP_CTRL = 100; // Ctrl + seta: soma ou tira 100 (px, vh, %, …)
const STEP_SHIFT = 10; // Shift + seta: soma ou tira 10
const STEP = 1; // seta sozinha: soma ou tira 1
function numberAt(text, from, to = from) {
  const lineStart = text.lastIndexOf('\n', from - 1) + 1;
  const nl = text.indexOf('\n', from);
  const line = text.slice(lineStart, nl === -1 ? text.length : nl);
  for (const m of line.matchAll(NUM)) {
    const start = lineStart + m.index;
    const end = start + m[0].length;
    if (/[\w#.-]/.test(text[start - 1] ?? '')) continue;
    const unit = /^(?:%|[a-z]+)/i.exec(text.slice(end))?.[0] ?? '';
    if (from >= start && to <= end + unit.length) return { start, end };
  }
  return null;
}

/**
 * Número sem unidade ao somar/tirar: ganha "px" por padrão. Não ganha onde o CSS não aceita unidade
 * (opacity, z-index, line-height, rgb(), scale()…). Unidade escrita pelo usuário fica como está.
 */
const UNITLESS_PROPS = /^(?:opacity|z-index|line-height|font-weight|flex|flex-grow|flex-shrink|order|zoom|scale|aspect-ratio|orphans|widows|column-count|tab-size|fill-opacity|stroke-opacity|stroke-miterlimit|animation-iteration-count|-webkit-line-clamp|line-clamp|counter-increment|counter-reset|grid-row|grid-column|grid-row-start|grid-row-end|grid-column-start|grid-column-end|grid-area|initial-letter)$/i;
const LENGTH_FUNCS = /^(?:calc|min|max|clamp|translate|translatex|translatey|translatez|translate3d|minmax|inset|circle|ellipse|polygon|repeat|fit-content|blur|drop-shadow)$/i;
function defaultUnit(text, start, end) {
  if (/^(?:%|[a-z]+)/i.test(text.slice(end))) return ''; // já tem unidade
  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  const before = text.slice(lineStart, start);
  const prop = /^\s*([-\w]+)\s*:/.exec(before)?.[1] ?? '';
  if (!prop || prop.startsWith('--') || UNITLESS_PROPS.test(prop)) return '';
  // função em volta do número (a última "(" ainda aberta antes dele)
  let depth = 0;
  for (let i = before.length - 1; i >= 0; i--) {
    if (before[i] === ')') depth++;
    else if (before[i] === '(') {
      if (depth === 0) {
        const fn = /([-\w]+)\s*$/.exec(before.slice(0, i))?.[1] ?? '';
        return LENGTH_FUNCS.test(fn) ? 'px' : '';
      }
      depth--;
    }
  }
  return 'px';
}

const LIVE_STYLE_ID = 'ed-css-live';
function overrideStyle() {
  let el = document.getElementById(LIVE_STYLE_ID);
  if (!el) {
    el = document.createElement('style');
    el.id = LIVE_STYLE_ID;
    document.head.appendChild(el);
  }
  return el;
}

/** Tag atual do .cssview (o recarregamento automático depois de salvar um .jsx reabre nela). */
// el: a tag mostrada; state(): onde o .cssview está (regra, cursor, rolagem, árvore), para voltar igual depois de recarregar
export const cssLive = { el: null, state: null };

// resume: volta do recarregamento automático { unlocked, file, cursor, scrollTop, query }
// onReload({ before }): OK depois de gravar recarrega a página e reabre aqui (before = manifest antes do último
// Salvar que precisa do build — CSS ou .jsx —, ou null). Promise: o popup mostra "Recarregando…" enquanto espera.
export default function CssRulePopup({ target, api, onClose, onSaved = null, onTemplatesSaved = null, onReload = null, resume = null }) {
  const [request, setRequest] = useState({ el: target });
  const [shown, setShown] = useState(target);
  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [selection, setSelection] = useState({ el: target, index: -1 });
  const [bodies, setBodies] = useState({});  // texto editado por regra (índice)
  const [locked, setLocked] = useState(() => !resume?.unlocked);
  const resumeRef = useRef(resume);
  const [busy, setBusy] = useState(false);
  const canEdit = !locked && !busy;
  const [message, setMessage] = useState(null);
  const [treeOn, setTreeOn] = useState(() => Boolean(resume?.tree)); // ícone Árvore: a árvore de classes no lugar do CSS (só visualização)
  // Volta do recarregamento: a regra que estava aberta e o cursor/rolagem do campo de CSS (usados uma vez)
  const resumeRuleRef = useRef(resume?.rule ?? null);
  const resumeFieldRef = useRef(resume?.rule ? { cursor: resume.cssCursor, scrollTop: resume.cssScroll } : null);
  // Gravou algo nesta abertura? { before }: o OK seguinte recarrega a página (undefined = nada gravado)
  const pendingReload = useRef(undefined);
  const touched = useRef(new Map());          // CSSStyleRule → cssText original
  const overrides = useRef(new Map());        // índice → CSS por cima (quando a regra compilada não é achada)
  const saved = useRef(false);
  const fieldRef = useRef(null);
  // Sugestões (como no inspecionar do navegador): { items, active, token, x, y } ou null
  const [suggest, setSuggest] = useState(null);
  const self = mainClass(shown) ?? shown.localName; // sem as genéricas (.container)
  // .htmlview com o cadeado aberto: templates PHP editados (arquivo → { original, text, hash })
  const [templates, setTemplates] = useState({});
  const templatesRef = useRef(templates);
  templatesRef.current = templates;
  const [tplView, setTplView] = useState(null); // { file, offset, n } ou { file: null, message }

  // Acompanha o clique no site (esquerdo ou direito) sem consumir o evento usado pelo editor:
  // o .cssview mostra o CSS da tag e o .htmlview rola até ela.
  // No próprio editor (.window_edit, barras…) só o clique direito: o esquerdo é para usar os campos.
  useEffect(() => {
    if (busy) return;
    const followClick = (event) => {
      const clicked = event.target;
      if (event.type === 'click' && event.button !== 0) return;
      if (!(clicked instanceof Element) || clicked.closest('.htmlview, .ed-phone, .cssview, .ed-css-popup, .inspector_classes')) return;
      if (event.type === 'click' && clicked.closest('#ed-root')) return;
      let el = clicked;
      while (el.classList.contains('container') && el.parentElement && el.parentElement !== document.body) el = el.parentElement;
      el = el.closest('[class]:not([class=""])') ?? el;
      setSuggest(null);
      setRequest({ el });
    };
    document.addEventListener('click', followClick, true);
    document.addEventListener('contextmenu', followClick, true);
    return () => {
      document.removeEventListener('click', followClick, true);
      document.removeEventListener('contextmenu', followClick, true);
    };
  }, [busy]);

  // Acrescenta regras no fim para preservar os índices dos rascunhos.
  const catalogRef = useRef(null);
  const mergeRules = useCallback((more) => {
    const c = catalogRef.current ?? { rules: [] };
    const key = (r) => `${r.file}:${r.start}`;
    const at = new Map(c.rules.map((r, i) => [key(r), i]));
    const all = [...c.rules];
    const indices = more.map((r) => {
      if (!at.has(key(r))) { at.set(key(r), all.length); all.push(r); }
      return at.get(key(r));
    });
    if (!catalogRef.current || all.length !== c.rules.length) {
      catalogRef.current = { rules: all };
      setCatalog(catalogRef.current);
    }
    return { rules: all, indices };
  }, []);

  useEffect(() => {
    let alive = true;
    const { el } = request;
    setLoadError('');
    api.cssRules(classesOf(el), [el.localName]).then(({ rules: more }) => {
      if (!alive) return;
      const { rules } = mergeRules(more);
      // Tag com .edweb-control (2026-12-20): o CSS da classe-base fica no bloco de cima; aqui embaixo, só o da própria tag
      const name0 = mainClass(el);
      const withBase = classesOf(el).includes('edweb-control') && name0 !== 'edweb-control';
      // fora: a própria .edweb-control e as listas :where(...) (base de peso zero de vários componentes)
      const isBase = (i) => { const s = rules[i].selector.trim(); return /^(?::where\()?\.edweb-control\)?$/.test(s) || /^:where\([^()]*\)$/.test(s); };
      const indices = ruleIndices(el, rules, request.matchingOnly).filter((i) => !withBase || !isBase(i));
      // Sem regra própria: abre o "+ Nova regra" já preenchido com a classe da tag
      if (withBase && !request.fromTree && !indices.length) {
        setCreating(true);
        setFormKey((k) => k + 1);
      }
      // Clique na árvore HTML sem regra própria da tag: abre o "+ Nova regra" já preenchido
      // (as regras que citam a classe continuam aparecendo acima).
      if (request.fromTree) {
        setCreating(!ruleIndices(el, rules, true).length);
        setFormKey((k) => k + 1);
      }
      const name = mainClass(el);
      const selector = name && '.' + CSS.escape(name);
      const exact = indices.find(i => !rules[i].media && rules[i].selector === selector)
        ?? indices.find(i => !rules[i].media && splitSelector(rules[i].selector).includes(selector));
      const related = name && indices.find(i => !rules[i].media && [...rules[i].selector.matchAll(/\.([-\w]+)/g)].some(m => m[1] === name));
      // Volta do recarregamento: a mesma regra de antes (arquivo + seletor + media), se ela ainda existir
      const back = resumeRuleRef.current;
      resumeRuleRef.current = null;
      const again = back ? rules.findIndex((r) => r.file === back.file && r.selector === back.selector && (r.media ?? null) === (back.media ?? null)) : -1;
      setShown(el);
      setSelection({ el, index: again >= 0 ? again : exact ?? related ?? indices[0] ?? -1 });
    }).catch(e => { if (alive) setLoadError(e.message); });
    return () => { alive = false; };
  }, [api, request, mergeRules]);

  const openClass = async (name) => mergeRules((await api.cssRules([name], [])).rules);
  // Regra nova (ainda não existe no arquivo: é criada no OK, perto das regras da mesma classe)
  const newRule = ({ selector, media = null, file }) => {
    const c = catalogRef.current ?? { rules: [] };
    const have = c.rules.findIndex((r) => r.create && r.selector === selector && r.media === media && r.file === file);
    if (have >= 0) return have;
    const rule = { file, start: -1, end: -1, hash: '', body: '', selector, media, line: 0, create: true };
    catalogRef.current = { rules: [...c.rules, rule] };
    setCatalog(catalogRef.current);
    return c.rules.length;
  };
  const [creating, setCreating] = useState(false);
  const [formKey, setFormKey] = useState(0); // novo formulário (seletor da tag nova) a cada clique na árvore

  // Desfaz a prévia (Cancelar, Esc, ou outro elemento aberto antes do OK)
  const revert = () => {
    touched.current.forEach((cssText, r) => { r.style.cssText = cssText; });
    touched.current.clear();
    overrides.current.clear();
    document.getElementById(LIVE_STYLE_ID)?.remove();
  };
  useEffect(() => { cssLive.el = selection.el ?? shown; }, [selection.el, shown]);
  useEffect(() => () => { cssLive.el = null; }, []);
  useEffect(() => () => { if (!saved.current) revert(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const rules = catalog?.rules;
  const { index } = selection;
  const rule = rules?.[index] ?? null;
  const body = rule ? (bodies[index] ?? rule.body) : '';
  const live = useMemo(() => (rule ? findLiveRule(rule) : null), [rule]);
  // Onde o .cssview está agora (lido na hora de recarregar)
  cssLive.state = () => ({
    rule: rule && !rule.create && !rule.deleted ? { file: rule.file, selector: rule.selector, media: rule.media ?? null } : null,
    cssCursor: fieldRef.current?.selectionStart ?? null,
    cssScroll: fieldRef.current?.scrollTop ?? null,
    tree: treeOn,
  });
  useEffect(() => () => { cssLive.state = null; }, []);
  // Volta do recarregamento: cursor e rolagem do campo de CSS, quando a regra de antes aparece
  useEffect(() => {
    const back = resumeFieldRef.current;
    const f = fieldRef.current;
    if (!back || !rule || !f) return;
    resumeFieldRef.current = null;
    if (back.cursor != null) f.setSelectionRange(back.cursor, back.cursor);
    if (back.scrollTop != null) f.scrollTop = back.scrollTop;
  }, [rule]);

  // Prévia ao vivo de uma regra do catálogo (a escolhida ou a da classe-base)
  const applyAt = (at, target, liveRule, text) => {
    if (!canEdit || !target) return;
    setBodies((b) => ({ ...b, [at]: text }));
    setMessage(null);
    if (liveRule) {
      if (!touched.current.has(liveRule)) touched.current.set(liveRule, liveRule.style.cssText);
      liveRule.style.cssText = text;
      return;
    }
    // Regra não achada no CSS compilado: aplica por cima (mesmo seletor, no fim da página)
    const css = target.media ? `${target.media}{${target.selector}{${text}}}` : `${target.selector}{${text}}`;
    overrides.current.set(at, css);
    overrideStyle().textContent = [...overrides.current.values()].join('\n');
  };
  const apply = (text) => applyAt(index, rule, live, text);

  // Classe-base (2026-12-20): elemento com .edweb-control mostra também o CSS dela, acima da escolha da regra,
  // editável como o campo de baixo (cadeado aberto); grava no mesmo Salvar
  const BASE = 'edweb-control';
  const focusEl = selection.el ?? shown;
  const hasBase = classesOf(focusEl).includes(BASE);
  const baseIndex = hasBase && rules ? rules.findIndex((r) => !r.media && !r.deleted && r.selector === `.${BASE}`) : -1;
  const baseRule = baseIndex >= 0 && baseIndex !== index ? rules[baseIndex] : null;
  const baseBody = baseRule ? (bodies[baseIndex] ?? baseRule.body) : '';
  const baseLive = useMemo(() => (baseRule ? findLiveRule(baseRule) : null), [baseRule]);
  // Achado pela busca (só as regras da classe procurada): carrega as da classe-base
  const baseAsked = useRef(false);
  useEffect(() => {
    if (!hasBase || !rules || baseIndex >= 0 || baseAsked.current) return;
    baseAsked.current = true;
    api.cssRules([BASE], []).then(({ rules: more }) => mergeRules(more)).catch(() => {});
  }, [hasBase, rules, baseIndex, api, mergeRules]);

  // Sugestões no jeito do VS Code: abrem ao digitar uma letra (ou Ctrl+Espaço), busca aproximada
  // (bgc → background-color), Tab/Enter aceitam, Esc fecha a lista. Propriedade aceita vira "prop: |;".
  const refreshSuggest = (field = fieldRef.current, manual = false) => {
    if (!field || field.selectionStart !== field.selectionEnd) { setSuggest(null); return; }
    const token = cssTokenAt(field.value, field.selectionStart);
    const items = cssSuggestions(token, { manual });
    if (!items.length) { setSuggest(null); return; }
    // Ao lado do cursor (10 px à direita, na mesma linha): não cobre o que está sendo digitado
    const { x, y } = caretPoint(field, field.selectionStart);
    setSuggest((old) => ({ items, token, x, y, active: old && old.token.from === token.from ? Math.min(old.active, items.length - 1) : 0 }));
  };
  const placeCaret = useRef(null); // { pos, then: 'values' | null } depois de aceitar
  const accept = (item) => {
    const field = fieldRef.current;
    const { token } = suggest;
    const caret = field.selectionStart;
    // o resto da palavra depois do cursor também é trocado (como no VS Code)
    const tail = /^[-\w]*/.exec(body.slice(caret))[0];
    const after = body.slice(caret + tail.length);
    let insert = item;
    let pos;
    if (token.mode === 'prop' && !/^\s*:/.test(after)) {
      const semi = /^[ \t]*(\n|$)/.test(after) ? ';' : ''; // fim da linha: já põe o ";" (se já houver, não)
      insert = item + ': ' + semi;
      pos = token.from + item.length + 2; // cursor entre ": " e ";"
    } else {
      pos = token.from + insert.length;
    }
    placeCaret.current = { pos, then: token.mode === 'prop' ? 'values' : null };
    apply(body.slice(0, token.from) + insert + after);
    setSuggest(null);
  };
  useEffect(() => { // cursor no lugar certo depois de aceitar; propriedade aceita já mostra os valores
    const next = placeCaret.current;
    if (!next || !fieldRef.current) return;
    placeCaret.current = null;
    fieldRef.current.setSelectionRange(next.pos, next.end ?? next.pos);
    if (next.then === 'values') refreshSuggest(fieldRef.current, true);
  }, [body]); // eslint-disable-line react-hooks/exhaustive-deps
  // Número selecionado (ou cursor no fim do valor) + seta para cima/baixo: sozinha soma/tira 1, Shift 10, Ctrl 100.
  // A mesma nos dois campos (o da tag e o do .edweb-control). true = a tecla foi usada.
  const stepNumber = (e, field, write, caretRef) => {
    if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.altKey) return false;
    const n = numberAt(field.value, field.selectionStart, field.selectionEnd);
    const written = n ? (/^(?:%|[a-z]+)/i.exec(field.value.slice(n.end))?.[0] ?? '') : '';
    const selected = n && field.selectionStart === n.start && field.selectionEnd === n.end;
    // cursor encostado no último caractere do valor (10|  ou  10px|)
    const touching = n && field.selectionStart === field.selectionEnd && field.selectionStart === n.end + written.length;
    if (!selected && !touching) return false;
    e.preventDefault();
    const raw = field.value.slice(n.start, n.end);
    const decimals = (raw.split('.')[1] ?? '').length;
    const step = e.ctrlKey || e.metaKey ? STEP_CTRL : e.shiftKey ? STEP_SHIFT : STEP;
    const out = (parseFloat(raw) + (e.key === 'ArrowUp' ? step : -step)).toFixed(decimals).replace(/^-0(\.0*)?$/, '0$1');
    const unit = defaultUnit(field.value, n.start, n.end); // sem unidade: px por padrão
    const after = n.start + out.length + unit.length + written.length; // continua encostado no fim do valor
    caretRef.current = selected ? { pos: n.start, end: n.start + out.length, then: null } : { pos: after, then: null };
    write(field.value.slice(0, n.start) + out + unit + field.value.slice(n.end));
    return true;
  };
  // Clique num valor: seleciona só o número (10 de 10px)
  const selectNumber = (e) => {
    const f = e.currentTarget;
    if (f.selectionStart !== f.selectionEnd) return;
    const n = numberAt(f.value, f.selectionStart);
    if (n) f.setSelectionRange(n.start, n.end);
  };
  // Campo do .edweb-control: as mesmas setas
  const baseFieldRef = useRef(null);
  const baseCaret = useRef(null);
  useEffect(() => {
    const next = baseCaret.current;
    if (!next || !baseFieldRef.current) return;
    baseCaret.current = null;
    baseFieldRef.current.setSelectionRange(next.pos, next.end ?? next.pos);
  }, [baseBody]);
  const onBaseKeyDown = (e) => {
    if (!canEdit) return;
    stepNumber(e, e.currentTarget, (text) => applyAt(baseIndex, baseRule, baseLive, text), baseCaret);
  };

  const onFieldKeyDown = (e) => {
    if (!canEdit) return;
    const field = e.currentTarget;
    // Setas no número (stepNumber); com a lista de sugestões aberta, a seta sozinha anda na lista
    const modified = e.ctrlKey || e.metaKey || e.shiftKey;
    if ((modified || !suggest) && stepNumber(e, field, apply, placeCaret)) {
      setSuggest(null);
      return;
    }
    if (e.key === ' ' && (e.ctrlKey || e.metaKey)) { // Ctrl+Espaço: abre a lista mesmo sem nada digitado
      e.preventDefault();
      refreshSuggest(field, true);
      return;
    }
    // ";" com um ";" logo à frente: só passa por cima dele (não duplica)
    if (e.key === ';' && field.selectionStart === field.selectionEnd && field.value[field.selectionStart] === ';') {
      e.preventDefault();
      field.setSelectionRange(field.selectionStart + 1, field.selectionStart + 1);
      setSuggest(null);
      return;
    }
    if (!suggest) return;
    const n = suggest.items.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setSuggest((sg) => ({ ...sg, active: (sg.active + step + n) % n }));
    } else if ((e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey) || e.key === 'Tab') {
      e.preventDefault();
      accept(suggest.items[suggest.active]);
    } else if (e.key === 'Escape') { // fecha só a lista (o popup continua)
      e.preventDefault();
      e.stopPropagation();
      setSuggest(null);
    } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
      setSuggest(null); // mover o cursor fecha a lista (como no VS Code)
    }
  };

  // Ícone Árvore: mostra a árvore de classes da tag (e das de dentro) no campo e já copia
  const toggleTree = () => {
    setSuggest(null);
    if (treeOn) { setTreeOn(false); setMessage(null); return; }
    const text = classTree(selection.el ?? shown);
    setTreeOn(true);
    navigator.clipboard?.writeText(text).then(
      () => setMessage({ type: 'ok', text: 'Árvore copiada.' }),
      () => setMessage({ type: 'error', text: 'Não foi possível copiar: selecione o texto e use Ctrl+C.' }),
    );
  };

  const toggleLock = () => {
    const field = fieldRef.current;
    if (!locked && field && field.selectionStart !== field.selectionEnd) {
      field.setSelectionRange(field.selectionEnd, field.selectionEnd);
      window.getSelection()?.removeAllRanges();
    }
    setSuggest(null);
    setLocked(!locked);
  };

  // Cadeado aberto: o .htmlview mostra o template PHP da tag atual, com o cursor nela
  const tplEl = selection.el ?? shown;
  useEffect(() => {
    if (locked) return undefined;
    const file = templateOf(tplEl);
    if (!file) {
      const name = tplEl?.localName ? `<${tplEl.localName}${mainClass(tplEl) ? ` class="${mainClass(tplEl)}"` : ''}>` : 'Esta tag';
      setTplView({ file: null, message: `${name} é do editor, mas está sem a marca de origem. Reinicie o npm run dev (a marca dos .jsx entra no build) e recarregue a página.` });
      return undefined;
    }
    let alive = true;
    const go = (text) => {
      const back = resumeRef.current?.file === file ? resumeRef.current : null; // volta do recarregamento: mesmo cursor e rolagem
      resumeRef.current = null;
      setTplView((v) => ({ file, offset: back?.cursor ?? offsetFor(text, tplEl), scrollTop: back?.scrollTop, n: (v?.n ?? 0) + 1 }));
    };
    const have = templatesRef.current[file];
    if (have) go(have.text);
    else {
      setTplView((v) => ({ file, n: v?.n ?? 0 }));
      api.templateRead(file).then((r) => {
        if (!alive) return;
        setTemplates((t) => (t[file] ? t : { ...t, [file]: { original: r.content, text: r.content, hash: r.hash } }));
        go(templatesRef.current[file]?.text ?? r.content);
      }).catch((e) => { if (alive) setTplView({ file: null, message: e.message }); });
    }
    return () => { alive = false; };
  }, [locked, tplEl, api]);

  const cssChanged = rules?.map((r, i) => ({ r, i })).filter(({ r, i }) => bodies[i] !== undefined && bodies[i] !== r.body) ?? [];
  const tplChanged = Object.entries(templates).filter(([, t]) => t.text !== t.original);
  const dirty = cssChanged.length > 0 || tplChanged.length > 0;

  const cancel = () => { revert(); onClose(); };
  // Sem alteração: OK fecha (ou recarrega, se já gravou nesta abertura). Com alteração: Salvar (verde) grava o CSS e os templates e o popup continua aberto.
  // Depois de gravar, o OK recarrega a página e reabre o .cssview/.htmlview como estavam (2026-12-20)
  const ok = async () => {
    if (busy) return;
    if (!dirty) {
      if (pendingReload.current !== undefined && onReload) {
        setBusy(true);
        setMessage({ type: 'ok', text: pendingReload.current.before !== null
          ? 'Esperando o npm run dev gerar a versão nova… a página recarrega e volta aqui.'
          : 'Recarregando a página… ela volta aqui.' });
        const result = await onReload({ before: pendingReload.current.before });
        if (result?.message) { setMessage({ type: 'error', text: result.message }); setBusy(false); }
        return;
      }
      if (canEdit) onClose();
      return;
    }
    const changed = cssChanged;
    setBusy(true);
    setMessage(null);
    // .jsx: o build do editor de antes de gravar (para saber quando o npm run dev terminar o novo)
    const buildBefore = tplChanged.some(([file]) => file.endsWith('.jsx')) ? await api.templateBuild().catch(() => null) : null;
    // CSS ou .jsx passam pelo build: o manifest de antes diz quando a versão nova ficou pronta (para o OK recarregar)
    const needsBuild = changed.length > 0 || tplChanged.some(([file]) => file.endsWith('.jsx'));
    const manifestBefore = needsBuild ? await manifestSnapshot() : null;
    const batch = `ok-${Date.now()}`; // um OK = um passo do Desfazer (mesmo gravando várias regras)
    try {
      for (const { r, i } of changed) {
        const blank = !bodies[i].trim();
        if (blank && r.create) continue; // regra nova em branco: não cria
        if (blank) { // regra em branco: exclui a regra do arquivo
          // eslint-disable-next-line no-await-in-loop
          const res = await api.cssDelete({ file: r.file, start: r.start, end: r.end, hash: r.hash, selector: r.selector, batch });
          rules.forEach((o) => { if (o !== r && !o.create && o.file === r.file && o.start > res.at) { o.start -= res.length; o.end -= res.length; } });
          Object.assign(r, { deleted: true, body: '' });
          continue;
        }
        if (r.create) { // regra nova: cria no arquivo
          // eslint-disable-next-line no-await-in-loop
          const res = await api.cssCreate({ file: r.file, selector: r.selector, media: r.media ?? '', body: bodies[i], batch });
          // regras do mesmo arquivo depois do trecho que entrou andam junto
          rules.forEach((o) => { if (o !== r && !o.create && o.file === r.file && o.start >= res.at) { o.start += res.length; o.end += res.length; } });
          Object.assign(r, { start: res.start, end: res.end, hash: res.hash, line: res.line, body: bodies[i], create: undefined });
          continue;
        }
        // eslint-disable-next-line no-await-in-loop
        const res = await api.cssSave({ file: r.file, start: r.start, end: r.end, hash: r.hash, body: bodies[i], selector: r.selector, batch });
        // regras seguintes do mesmo arquivo andam junto com o tamanho novo
        const delta = (res.end - res.start) - (r.end - r.start);
        rules.forEach((o) => { if (o !== r && o.file === r.file && o.start > r.start) { o.start += delta; o.end += delta; } });
        Object.assign(r, { start: res.start, end: res.end, hash: res.hash, body: bodies[i] });
      }
      // Templates do .htmlview (o servidor confere o php -l antes; com erro, nada daquele arquivo é gravado)
      const savedFiles = [];
      for (const [file, t] of tplChanged) {
        // eslint-disable-next-line no-await-in-loop
        const res = await api.templateSave({ file, hash: t.hash, content: t.text, batch });
        setTemplates((all) => ({ ...all, [file]: { ...all[file], original: t.text, hash: res.hash } }));
        savedFiles.push(file);
      }
      // a prévia fica (é o que foi gravado; o npm run dev recompila o CSS): Cancelar depois não volta o que já foi gravado
      touched.current.clear();
      onSaved?.();
      // O próximo OK recarrega; vale o manifest do Salvar mais recente que precisa do build
      pendingReload.current = { before: needsBuild ? manifestBefore : (pendingReload.current?.before ?? null) };
      const okReloads = onReload ? ' Clique em OK para recarregar a página (o .cssview e o .htmlview voltam como estão).' : '';
      if (savedFiles.length) {
        onTemplatesSaved?.(savedFiles, buildBefore);
        const jsx = savedFiles.filter((f) => f.endsWith('.jsx'));
        const reload = savedFiles.filter((f) => !f.endsWith('.jsx') && !f.startsWith('templates/components/'));
        setMessage({ type: 'ok', text: jsx.length
          ? 'Gravado. Gerando o editor de novo… a página recarrega sozinha quando ficar pronto.'
          : reload.length
            ? `Gravado (${reload.join(', ')} fica fora dos componentes do editor).${okReloads || ' Recarregue a página para ver.'}`
            : `Gravado. A página foi atualizada com o template novo.${okReloads}` });
      } else {
        setMessage({ type: 'ok', text: `Gravado.${okReloads}` });
      }
      setBusy(false);
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    e.stopPropagation(); // Esc, Ctrl+Z, Ctrl+C do editor não valem aqui dentro
    if (e.key === 'Escape' && !busy) { e.preventDefault(); cancel(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ok(); }
  };

  useEffect(() => { if (document.activeElement?.closest('.cssview')) fieldRef.current?.focus(); }, [index, Boolean(rules)]); // eslint-disable-line react-hooks/exhaustive-deps

  // Abre onde foi deixado da última vez (arrastado pela barra do topo)
  const popupRef = useRef(null);
  useLayoutEffect(() => { restorePopupPosition(popupRef.current); }, []);

  return (
    <div ref={popupRef} className="cssview" data-drag-key="css" role="dialog" aria-label={`CSS de .${self}`} onKeyDown={onKeyDown}>
      <div className="ed-css-popup__head ed-css-popup__head--css" title="Arrastar janela" onPointerDown={(e) => {
        setSuggest(null);
        startPopupDrag(e);
      }}>
        <strong className="ed-css-popup__title">.{self}</strong>
        <span className="ed-css-popup__hint">
          {locked ? 'Somente leitura' : 'ao vivo · Ctrl+Espaço sugere · Ctrl+Enter grava · Esc cancela'}
        </span>
        <button type="button" className="ed-css-popup__btn ed-css-popup__tree" aria-pressed={treeOn}
          title={treeOn ? 'Voltar ao CSS' : 'Árvore de classes (copia)'} aria-label="Árvore de classes"
          onClick={toggleTree}>
          <Icon name="tree" />
        </button>
        <button type="button" className="ed-css-popup__btn ed-css-popup__lock" autoFocus disabled={busy}
          aria-label="Bloqueio de edição" aria-pressed={locked}
          title={locked ? 'Desbloquear edição' : 'Bloquear edição'}
          onClick={toggleLock}>
          <Icon name={locked ? 'lock' : 'unlock'} />
        </button>
      </div>

      {loadError && <p className="ed-css-popup__msg is-error">{loadError}</p>}
      {!catalog && !loadError && <p className="ed-css-popup__msg">Procurando o CSS…</p>}
      {catalog && (
        <ClassSearch api={api} onOpen={openClass} onCreate={canEdit ? (name, file) => newRule({ selector: `.${name}`, file }) : null}
          onPick={(el, i) => setSelection({ el, index: i })} />
      )}
      {baseRule && !treeOn && (
        <div className="ed-css-popup__base">
          <code className="ed-css-popup__selector">{baseBody !== baseRule.body && '● '}.{BASE} {'{'}</code>
          <textarea ref={baseFieldRef} className="ed-css-popup__field" spellCheck="false" value={baseBody} disabled={!canEdit}
            onKeyDown={onBaseKeyDown} onClick={selectNumber}
            rows={Math.min(8, Math.max(2, baseBody.split('\n').length + 1))}
            onPointerDown={canEdit ? undefined : (e) => e.preventDefault()}
            onChange={(e) => applyAt(baseIndex, baseRule, baseLive, e.target.value)}
            aria-label={`Propriedades de .${BASE}`} />
          <code className="ed-css-popup__selector">{'}'}</code>
          <p className="ed-css-popup__file">{baseRule.file}:{baseRule.line}</p>
        </div>
      )}
      {catalog && (
        <div className="ed-css-popup__pick">
          <HtmlSourceButton autoOpen initialQuery={resume?.query ?? ''} target={selection.el ?? shown} editor={locked ? null : (
            <TemplateEditor file={tplView?.file} text={tplView?.file ? templates[tplView.file]?.text : undefined}
              changed={Boolean(tplView?.file && templates[tplView.file] && templates[tplView.file].text !== templates[tplView.file].original)}
              focus={tplView} message={tplView?.message}
              onChange={(text) => setTemplates((t) => ({ ...t, [tplView.file]: { ...t[tplView.file], text } }))}
              onSave={ok} />
          )} onInspect={el => {
            setSuggest(null);
            // Sem regra própria, mostra as que citam a classe (como no clique no site)
            setRequest({ el, fromTree: true });
          }}>
            {rule ? <>
              {body !== rule.body && '● '}
              <ShortSelector el={selection.el} selector={rule.selector} />
              {rule.media && `  [${rule.media}]`}
            </> : 'Escolher regra…'}
          </HtmlSourceButton>
          <button type="button" className="ed-css-popup__new" disabled={!canEdit} aria-expanded={creating}
            title={canEdit ? 'Criar uma regra de CSS nova' : 'Desbloqueie (cadeado) para criar regras'}
            onClick={() => setCreating(!creating)}>+ Nova regra</button>
        </div>
      )}
      {catalog && creating && canEdit && (
        <NewRuleForm key={formKey} api={api} el={selection.el ?? shown} rule={rule} rules={catalog.rules}
          onCancel={() => setCreating(false)}
          onCreate={(spec) => { setSelection({ el: selection.el ?? shown, index: newRule(spec) }); setCreating(false); }} />
      )}
      {catalog && !rule && (
        <p className="ed-css-popup__msg">Nenhuma regra para <code>{tagLabel(selection.el)}</code> nos CSS do site e do editor.</p>
      )}

      {treeOn && (
        <textarea className="ed-css-popup__field" spellCheck="false" readOnly value={classTree(selection.el ?? shown)}
          rows={Math.min(16, Math.max(4, classTree(selection.el ?? shown).split('\n').length + 1))}
          aria-label="Árvore de classes" />
      )}
      {rule && !treeOn && (
        <>
          <code className="ed-css-popup__selector">
            {rule.media && <span className="ed-css-popup__media">{rule.media} {'{'}<br /></span>}
            <ShortSelector el={selection.el} selector={rule.selector} /> {'{'}
          </code>
          <textarea ref={fieldRef} className="ed-css-popup__field" spellCheck="false" value={body} disabled={!canEdit}
            rows={Math.min(16, Math.max(4, body.split('\n').length + 1))}
            onPointerDown={canEdit ? undefined : (e) => e.preventDefault()}
            onChange={(e) => { apply(e.target.value); refreshSuggest(e.target); }}
            onKeyDown={onFieldKeyDown}
            onClick={(e) => { // clique num valor: seleciona só o número (10 de 10px)
              setSuggest(null);
              const f = e.currentTarget;
              if (f.selectionStart !== f.selectionEnd) return;
              const n = numberAt(f.value, f.selectionStart);
              if (n) f.setSelectionRange(n.start, n.end);
            }}
            onBlur={() => setTimeout(() => setSuggest(null), 120)}
            role="combobox" aria-expanded={Boolean(suggest)} aria-autocomplete="list" aria-controls="ed-css-suggest"
            aria-activedescendant={suggest ? `ed-css-suggest-${suggest.active}` : undefined}
            aria-label={`Propriedades de ${rule.selector}`} />
          {canEdit && suggest && (
            <ul className="ed-css-suggest" id="ed-css-suggest" role="listbox" aria-label="Sugestões de CSS"
              style={{ left: Math.min(suggest.x + 10, window.innerWidth - 264), top: Math.max(4, Math.min(suggest.y - 3, window.innerHeight - 204)) }}>
              {suggest.items.map((item, i) => (
                <li key={item} id={`ed-css-suggest-${i}`} role="option" aria-selected={i === suggest.active}
                  className={`ed-css-suggest__item${i === suggest.active ? ' is-active' : ''}${item.startsWith('--') || item.startsWith('var(') ? ' is-var' : ''}`}
                  onMouseDown={(e) => { e.preventDefault(); accept(item); }}>
                  <span className="ed-css-suggest__typed">{item.slice(0, suggest.token.prefix.length)}</span>{item.slice(suggest.token.prefix.length)}
                </li>
              ))}
            </ul>
          )}
          <code className="ed-css-popup__selector">{'}'}{rule.media && ' }'}</code>
          <p className="ed-css-popup__file">
            {rule.create ? `${rule.file} · regra nova (é criada no OK, se tiver alguma propriedade)` : `${rule.file}:${rule.line}`}
            {!rule.create && !body.trim() && rule.body.trim() && <strong className="ed-css-popup__delete"> · em branco: a regra é excluída no OK</strong>}
            {!live && !rule.create && <span title="A regra não foi achada no CSS compilado: a prévia é aplicada por cima."> · prévia por cima</span>}
          </p>
        </>
      )}

      {message && <p className={`ed-css-popup__msg is-${message.type}`} role="alert">{message.text}</p>}

      <div className="ed-css-popup__actions">
        <button type="button" className="ed-css-popup__btn" onClick={cancel} disabled={busy}>Cancelar</button>
        <button type="button" className={`ed-css-popup__btn ${dirty ? 'ed-css-popup__btn--save' : 'ed-css-popup__btn--ok'}`}
          onClick={ok} disabled={busy || (!dirty && pendingReload.current === undefined && (!canEdit || !rule))}>
          {busy ? (dirty ? 'Gravando…' : 'Recarregando…') : dirty ? 'Salvar' : 'OK'}
        </button>
      </div>
    </div>
  );
}

/**
 * Árvore de classes da tag e das de dentro (ícone Árvore do .cssview), recuo de 4 espaços:
 * a classe principal de cada tag (a primeira, sem modificadores -- e is-); sem classe, o nome da tag.
 * Textos ficam de fora; o conteúdo de <svg> também.
 */
function classTree(root) {
  if (!root || root.nodeType !== 1) return '';
  const lines = [];
  const name = (el) => {
    const main = [...el.classList].find((c) => !c.includes('--') && !c.startsWith('is-'));
    return main ? `.${main}` : el.localName;
  };
  const visit = (el, depth) => {
    lines.push(`${'    '.repeat(depth)}${name(el)}`);
    if (el.localName === 'svg') return;
    for (const child of el.children) visit(child, depth + 1);
  };
  visit(root, 0);
  return lines.join('\n');
}
