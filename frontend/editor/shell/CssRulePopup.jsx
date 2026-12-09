import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cssSuggestions, cssTokenAt } from '../lib/cssSuggest.js';

/**
 * Popup de CSS do Inspector Classes (.ed-css-popup): duplo clique com o botão direito num elemento.
 * Mostra as regras do elemento e das tags próximas na hierarquia do HTML.
 *  - ao digitar: a regra muda na hora na folha de estilo já carregada (como o inspecionar do navegador)
 *  - OK (Ctrl+Enter): grava no arquivo de origem (o npm run dev recompila)
 *  - Cancelar (Esc): desfaz tudo o que foi mudado desde que o popup abriu
 */

const classesOf = (el) => (el.getAttribute?.('class') ?? '').trim().split(/\s+/).filter(Boolean);
const tagLabel = (el) => `<${el.localName}>${classesOf(el)[0] ? ` .${classesOf(el)[0]}` : ''}`;
const SKIP = 'style, script, template, link, meta, noscript, .ed-css-popup';
const AROUND = 4; // linhas de HTML acima e abaixo da tag clicada

/**
 * Trecho do HTML em volta da tag clicada: 4 tags acima (os pais) e 4 abaixo (as próximas tags na
 * ordem do documento: filhos primeiro, depois as irmãs), com a profundidade de cada uma para recuar.
 */
function surroundingTags(target) {
  const parents = [];
  for (let el = target.parentElement; el && el !== document.documentElement && parents.length < AROUND; el = el.parentElement) parents.unshift(el);
  const below = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  walker.currentNode = target;
  for (let n = walker.nextNode(); n && below.length < AROUND; n = walker.nextNode()) below.push(n);
  const top = parents[0] ?? target;
  const depthOf = (el) => {
    let d = 0;
    for (let p = el; p && p !== top; p = p.parentElement) d++;
    return top.contains(el) ? d : 0;
  };
  const elements = [...parents, target, ...below];
  return { elements, depths: elements.map(depthOf), selected: parents.length };
}

/** Uma linha de HTML da tag (como no inspecionar do navegador), em partes para colorir. */
const LINE_ATTRS = ['id', 'class', 'href', 'src', 'type', 'name', 'for', 'role'];
const VOID = /^(img|input|br|hr|source|area|col|embed|wbr|track|param)$/;
const cut = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
function htmlLine(el) {
  const tag = el.localName;
  const attrs = LINE_ATTRS
    .map((name) => [name, el.getAttribute(name)])
    .filter(([, v]) => v !== null && v !== '')
    .map(([name, v]) => ({ name, value: cut(v, 70) }));
  const text = !el.firstElementChild && !VOID.test(tag) ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  return { tag, attrs, text: text && cut(text, 40), close: !VOID.test(tag) && (text || !el.firstElementChild) };
}
function HtmlLine({ el }) {
  const { tag, attrs, text, close } = useMemo(() => htmlLine(el), [el]);
  return (
    <>
      <span className="ed-css-tree__punct">&lt;</span><span className="ed-css-tree__name">{tag}</span>
      {attrs.map(({ name, value }) => (
        <span key={name}> <span className="ed-css-tree__attr">{name}</span><span className="ed-css-tree__punct">="</span><span className="ed-css-tree__value">{value}</span><span className="ed-css-tree__punct">"</span></span>
      ))}
      <span className="ed-css-tree__punct">&gt;</span>
      {text}
      {close && <><span className="ed-css-tree__punct">&lt;/</span><span className="ed-css-tree__name">{tag}</span><span className="ed-css-tree__punct">&gt;</span></>}
    </>
  );
}

/**
 * Escolha da regra (.ed-css-popup__rules): abre uma página branca com o trecho do HTML, a tag clicada
 * no meio (4 linhas acima, 4 abaixo) e, embaixo de cada tag, as regras de CSS dela.
 * Cada tag recolhe/expande (com as regras e os filhos); uma tag fechada carrega os filhos do HTML ao expandir.
 * Clicar dentro não fecha: só um clique fora ou o Esc.
 */
const childrenOf = (el) => Array.from(el.children).filter((child) => !child.matches(SKIP));

function RulePicker({ context, rules, bodies, selection, onPick, onLoad }) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState(null);
  const [lines, setLines] = useState(() => context.elements.map((el, g) => ({ el, depth: context.depths[g] })));
  const [collapsed, setCollapsed] = useState(() => new Set());
  const btnRef = useRef(null);
  const panelRef = useRef(null);
  const centerRef = useRef(null);
  const target = context.elements[context.selected];
  const current = rules[selection.index];
  const dirty = (i) => bodies[i] !== undefined && bodies[i] !== rules[i].body;
  const cache = useMemo(() => new Map(), [rules]);
  const indicesOf = (el) => {
    if (!cache.has(el)) cache.set(el, ruleIndices(el, rules));
    return cache.get(el);
  };
  const hasLineInside = (el) => lines.some((line) => line.el !== el && el.contains(line.el));
  const hidden = (el) => [...collapsed].some((c) => c !== el && c.contains(el));

  const toggleNode = (index) => {
    const { el, depth } = lines[index];
    const kids = childrenOf(el);
    if (collapsed.has(el)) {
      setCollapsed((s) => { const n = new Set(s); n.delete(el); return n; });
    } else if (kids.length && !hasLineInside(el)) {
      // fechada sem os filhos na lista: carrega os filhos do HTML
      setLines((ls) => [...ls.slice(0, index + 1), ...kids.map((k) => ({ el: k, depth: depth + 1 })), ...ls.slice(index + 1)]);
      onLoad(kids);
    } else {
      setCollapsed((s) => new Set(s).add(el));
    }
  };

  const toggle = () => {
    if (!open) {
      const r = btnRef.current.getBoundingClientRect();
      const below = window.innerHeight - r.bottom - 12;
      const above = r.top - 12;
      const width = Math.min(Math.max(r.width, 560), window.innerWidth - r.left - 12);
      const downward = below >= 320 || below >= above;
      setPlace({
        left: r.left,
        width,
        maxHeight: Math.min(460, downward ? below : above),
        ...(downward ? { top: r.bottom + 4 } : { bottom: window.innerHeight - r.top + 4 }),
      });
    }
    setOpen(!open);
  };

  // A tag clicada fica bem no meio da página branca
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const line = centerRef.current;
    if (!open || !panel || !line) return;
    panel.scrollTop = line.offsetTop - (panel.clientHeight - line.offsetHeight) / 2;
  }, [open]);

  // Fecha só com clique fora da página branca ou Esc (mesmo com o foco no campo de texto)
  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => {
      if (!panelRef.current?.contains(e.target) && !btnRef.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener('mousedown', outside, true);
    document.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('mousedown', outside, true);
      document.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  const pick = (el, i) => onPick({ el, index: i });

  return (
    <>
      <button ref={btnRef} type="button" className="ed-css-popup__rules" aria-haspopup="listbox" aria-expanded={open} onClick={toggle}>
        <span className="ed-css-popup__rules-text">
          {current ? `${dirty(selection.index) ? '● ' : ''}${current.selector}${current.media ? `  [${current.media}]` : ''}` : 'Escolher regra…'}
        </span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && place && (
        <div ref={panelRef} className="ed-css-tree" role="listbox" aria-label="Trecho do HTML e regras" style={place}>
          {lines.map(({ el, depth }, n) => {
            if (hidden(el)) return null;
            const indices = indicesOf(el);
            const isTarget = el === target;
            const closed = collapsed.has(el) || (childrenOf(el).length > 0 && !hasLineInside(el));
            const canToggle = childrenOf(el).length > 0 || indices.length > 0;
            const showRules = !collapsed.has(el);
            return (
              <div key={n} className={`ed-css-tree__node${isTarget ? ' is-target' : ''}`}>
                <div className="ed-css-tree__row" style={{ paddingLeft: depth * 14 }}>
                  {canToggle ? (
                    <button type="button" className="ed-css-tree__twisty" aria-expanded={!closed}
                      aria-label={closed ? 'Expandir' : 'Recolher'} onClick={() => toggleNode(n)}>
                      {closed ? '▸' : '▾'}
                    </button>
                  ) : <span className="ed-css-tree__twisty" aria-hidden="true" />}
                  <button type="button" ref={isTarget ? centerRef : null} className="ed-css-tree__tag"
                    disabled={!indices.length} title={indices.length ? 'Abrir a primeira regra desta tag' : 'Sem regras nos arquivos CSS'}
                    onClick={() => pick(el, indices[0])}>
                    <HtmlLine el={el} />
                  </button>
                </div>
                {showRules && indices.map((i) => {
                  const active = selection.el === el && selection.index === i;
                  return (
                    <button key={i} type="button" role="option" aria-selected={active}
                      className={`ed-css-tree__rule${active ? ' is-active' : ''}`}
                      style={{ paddingLeft: 8 + (depth + 1) * 14 + 16 }} onClick={() => pick(el, i)}>
                      {dirty(i) && '● '}{rules[i].selector}
                      {rules[i].media && <span className="ed-css-tree__media"> {rules[i].media}</span>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function ruleIndices(el, rules) {
  const matches = [];
  const references = [];
  const classes = classesOf(el);
  rules.forEach((rule, i) => {
    if (appliesTo(el, rule.selector)) {
      matches.push(i);
    } else if ([...rule.selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].some((match) => classes.includes(match[1]))) {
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

export default function CssRulePopup({ target, api, onClose, onSaved = null }) {
  const context = useMemo(() => surroundingTags(target), [target]);
  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [selection, setSelection] = useState({ el: target, index: -1 });
  const [bodies, setBodies] = useState({});  // texto editado por regra (índice)
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const touched = useRef(new Map());          // CSSStyleRule → cssText original
  const overrides = useRef(new Map());        // índice → CSS por cima (quando a regra compilada não é achada)
  const saved = useRef(false);
  const fieldRef = useRef(null);
  // Sugestões (como no inspecionar do navegador): { items, active, token, x, y } ou null
  const [suggest, setSuggest] = useState(null);
  const self = classesOf(target)[0] ?? target.tagName.toLowerCase();

  useEffect(() => {
    let alive = true;
    const classes = [...new Set(context.elements.flatMap(classesOf))];
    const tags = [...new Set(context.elements.map((el) => el.localName))];
    api.cssRules(classes, tags)
      .then(({ rules }) => {
        if (!alive) return;
        const indices = ruleIndices(target, rules);
        const main = indices.find((i) => !rules[i].media && rules[i].selector.startsWith(`.${self}`));
        setCatalog({ rules });
        setSelection({ el: target, index: main ?? indices[0] ?? -1 });
      })
      .catch((e) => alive && setLoadError(e.message));
    return () => { alive = false; };
  }, [api, context, self, target]);

  // Tags expandidas na página branca: busca as regras delas (sem repetir as que já estão na lista;
  // as novas entram no fim, então os índices já editados não mudam)
  const loadMore = (els) => {
    const classes = [...new Set(els.flatMap(classesOf))];
    const tags = [...new Set(els.map((el) => el.localName))];
    api.cssRules(classes, tags)
      .then(({ rules: more }) => setCatalog((c) => {
        const have = new Set(c.rules.map((r) => `${r.file}:${r.start}`));
        const add = more.filter((r) => !have.has(`${r.file}:${r.start}`));
        return add.length ? { rules: [...c.rules, ...add] } : c;
      }))
      .catch((e) => setMessage({ type: 'error', text: e.message }));
  };

  // Desfaz a prévia (Cancelar, Esc, ou outro elemento aberto antes do OK)
  const revert = () => {
    touched.current.forEach((cssText, r) => { r.style.cssText = cssText; });
    touched.current.clear();
    overrides.current.clear();
    document.getElementById(LIVE_STYLE_ID)?.remove();
  };
  useEffect(() => () => { if (!saved.current) revert(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const rules = catalog?.rules;
  const { index } = selection;
  const rule = rules?.[index] ?? null;
  const body = rule ? (bodies[index] ?? rule.body) : '';
  const live = useMemo(() => (rule ? findLiveRule(rule) : null), [rule]);

  const apply = (text) => {
    setBodies((b) => ({ ...b, [index]: text }));
    setMessage(null);
    if (live) {
      if (!touched.current.has(live)) touched.current.set(live, live.style.cssText);
      live.style.cssText = text;
      return;
    }
    // Regra não achada no CSS compilado: aplica por cima (mesmo seletor, no fim da página)
    const css = rule.media ? `${rule.media}{${rule.selector}{${text}}}` : `${rule.selector}{${text}}`;
    overrides.current.set(index, css);
    overrideStyle().textContent = [...overrides.current.values()].join('\n');
  };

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
  const onFieldKeyDown = (e) => {
    const field = e.currentTarget;
    // Número selecionado (ou cursor no fim do valor) + seta para cima/baixo: Ctrl soma/tira 100, Shift 10
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && (e.ctrlKey || e.metaKey || e.shiftKey) && !e.altKey) {
      const n = numberAt(field.value, field.selectionStart, field.selectionEnd);
      const written = n ? (/^(?:%|[a-z]+)/i.exec(field.value.slice(n.end))?.[0] ?? '') : '';
      const selected = n && field.selectionStart === n.start && field.selectionEnd === n.end;
      // cursor encostado no último caractere do valor (10|  ou  10px|)
      const touching = n && field.selectionStart === field.selectionEnd && field.selectionStart === n.end + written.length;
      if (selected || touching) {
        e.preventDefault();
        const raw = field.value.slice(n.start, n.end);
        const decimals = (raw.split('.')[1] ?? '').length;
        const step = e.ctrlKey || e.metaKey ? STEP_CTRL : STEP_SHIFT;
        const out = (parseFloat(raw) + (e.key === 'ArrowUp' ? step : -step)).toFixed(decimals).replace(/^-0(\.0*)?$/, '0$1');
        const unit = defaultUnit(field.value, n.start, n.end); // sem unidade: px por padrão
        const after = n.start + out.length + unit.length + written.length; // continua encostado no fim do valor
        placeCaret.current = selected ? { pos: n.start, end: n.start + out.length, then: null } : { pos: after, then: null };
        apply(field.value.slice(0, n.start) + out + unit + field.value.slice(n.end));
        setSuggest(null);
        return;
      }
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

  const cancel = () => { revert(); onClose(); };
  const ok = async () => {
    const changed = rules?.map((r, i) => ({ r, i })).filter(({ r, i }) => bodies[i] !== undefined && bodies[i] !== r.body) ?? [];
    if (!changed.length) { onClose(); return; }
    setBusy(true);
    const batch = `ok-${Date.now()}`; // um OK = um passo do Desfazer (mesmo gravando várias regras)
    try {
      for (const { r, i } of changed) {
        // eslint-disable-next-line no-await-in-loop
        const res = await api.cssSave({ file: r.file, start: r.start, end: r.end, hash: r.hash, body: bodies[i], selector: r.selector, batch });
        // regras seguintes do mesmo arquivo andam junto com o tamanho novo
        const delta = (res.end - res.start) - (r.end - r.start);
        rules.forEach((o) => { if (o !== r && o.file === r.file && o.start > r.start) { o.start += delta; o.end += delta; } });
        Object.assign(r, { start: res.start, end: res.end, hash: res.hash, body: bodies[i] });
      }
      saved.current = true; // a prévia fica: é o que foi gravado (o npm run dev recompila o CSS)
      onSaved?.();
      onClose();
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    e.stopPropagation(); // Esc, Ctrl+Z, Ctrl+C do editor não valem aqui dentro
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ok(); }
  };

  useEffect(() => { fieldRef.current?.focus(); }, [index, Boolean(rules)]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="ed-css-popup" role="dialog" aria-label={`CSS de .${self}`} onKeyDown={onKeyDown}>
      <div className="ed-css-popup__head">
        <strong className="ed-css-popup__title">.{self}</strong>
        <span className="ed-css-popup__hint">ao vivo · Ctrl+Espaço sugere · Ctrl+Enter grava · Esc cancela</span>
      </div>

      {loadError && <p className="ed-css-popup__msg is-error">{loadError}</p>}
      {!catalog && !loadError && <p className="ed-css-popup__msg">Procurando o CSS…</p>}
      {catalog && (
        <RulePicker context={context} rules={catalog.rules} bodies={bodies} selection={selection} onPick={setSelection} onLoad={loadMore} />
      )}
      {catalog && !rule && (
        <p className="ed-css-popup__msg">Nenhuma regra para <code>{tagLabel(selection.el)}</code> nos CSS do site e do editor.</p>
      )}

      {rule && (
        <>
          <code className="ed-css-popup__selector">
            {rule.media && <span className="ed-css-popup__media">{rule.media} {'{'}<br /></span>}
            {rule.selector} {'{'}
          </code>
          <textarea ref={fieldRef} className="ed-css-popup__field" spellCheck="false" value={body}
            rows={Math.min(16, Math.max(4, body.split('\n').length + 1))}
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
          {suggest && (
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
            {rule.file}:{rule.line}
            {!live && <span title="A regra não foi achada no CSS compilado: a prévia é aplicada por cima."> · prévia por cima</span>}
          </p>
        </>
      )}

      {message && <p className={`ed-css-popup__msg is-${message.type}`} role="alert">{message.text}</p>}

      <div className="ed-css-popup__actions">
        <button type="button" className="ed-css-popup__btn" onClick={cancel} disabled={busy}>Cancelar</button>
        <button type="button" className="ed-css-popup__btn ed-css-popup__btn--ok" onClick={ok} disabled={busy || !rule}>
          {busy ? 'Gravando…' : 'OK'}
        </button>
      </div>
    </div>
  );
}
