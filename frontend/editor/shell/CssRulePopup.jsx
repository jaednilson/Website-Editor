import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cssSuggestions, cssTokenAt } from '../lib/cssSuggest.js';
import { classesOf, mainClass } from '../lib/mainClass.js';
import { restorePopupPosition, startPopupDrag } from '../lib/startPopupDrag.js';
import { Icon } from '../ui/Icon.jsx';

/**
 * Popup de CSS do Inspector Classes (.ed-css-popup): duplo clique com o botão direito num elemento.
 * Mostra as regras do elemento e das tags próximas na hierarquia do HTML.
 *  - ao digitar: a regra muda na hora na folha de estilo já carregada (como o inspecionar do navegador)
 *  - OK (Ctrl+Enter): grava no arquivo de origem (o npm run dev recompila)
 *  - Cancelar (Esc): desfaz tudo o que foi mudado desde que o popup abriu
 */

const tagLabel = (el) => `<${el.localName}>${mainClass(el) ? ` .${mainClass(el)}` : ''}`;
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

function RulePicker({ autoOpen, context, rules, bodies, selection, onPick, onLoad }) {
  const [open, setOpen] = useState(autoOpen);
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

  useLayoutEffect(() => {
    if (open) {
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
  }, [open]);

  // A tag clicada fica bem no meio da página branca
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const line = panel?.querySelector('[aria-selected="true"]') ?? centerRef.current;
    if (!open || !panel || !line) return;
    panel.scrollTop += line.getBoundingClientRect().top - panel.getBoundingClientRect().top - (panel.clientHeight - line.offsetHeight) / 2;
  }, [open, place]);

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
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  const pick = (el, i) => onPick({ el, index: i });

  return (
    <>
      <button ref={btnRef} type="button" className="ed-css-popup__rules" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="ed-css-popup__rules-text">
          {current ? (
            <>
              {dirty(selection.index) && '● '}
              <ShortSelector el={selection.el} selector={current.selector} />
              {current.media && `  [${current.media}]`}
            </>
          ) : 'Escolher regra…'}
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
                      {dirty(i) && '● '}<ShortSelector el={el} selector={rules[i].selector} />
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
const EDITOR_UI = '#ed-root, .ed-phone, .ed-css-popup, .inspector_classes';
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

export default function CssRulePopup({ target, api, onClose, onSaved = null }) {
  const [request, setRequest] = useState({ el: target, visit: 0 });
  const [view, setView] = useState(() => ({ context: surroundingTags(target), visit: 0 }));
  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [selection, setSelection] = useState({ el: target, index: -1 });
  const [bodies, setBodies] = useState({});  // texto editado por regra (índice)
  const [locked, setLocked] = useState(true);
  const [busy, setBusy] = useState(false);
  const canEdit = !locked && !busy;
  const [message, setMessage] = useState(null);
  const touched = useRef(new Map());          // CSSStyleRule → cssText original
  const overrides = useRef(new Map());        // índice → CSS por cima (quando a regra compilada não é achada)
  const saved = useRef(false);
  const fieldRef = useRef(null);
  // Sugestões (como no inspecionar do navegador): { items, active, token, x, y } ou null
  const [suggest, setSuggest] = useState(null);
  const shown = view.context.elements[view.context.selected];
  const self = mainClass(shown) ?? shown.localName; // sem as genéricas (.container)

  // Acompanha o clique no site sem consumir o evento usado pelo editor.
  useEffect(() => {
    if (busy) return;
    const followClick = (event) => {
      const clicked = event.target;
      if (event.button !== 0 || !(clicked instanceof Element) || clicked.closest('#ed-root, .ed-phone, .ed-css-popup, .inspector_classes')) return;
      let el = clicked;
      while (el.classList.contains('container') && el.parentElement && el.parentElement !== document.body) el = el.parentElement;
      el = el.closest('[class]:not([class=""])') ?? el;
      setSuggest(null);
      setRequest(previous => ({ el, visit: previous.visit + 1 }));
    };
    document.addEventListener('click', followClick, true);
    return () => document.removeEventListener('click', followClick, true);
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
    const { el, visit } = request;
    const context = surroundingTags(el);
    const classes = [...new Set(context.elements.flatMap(classesOf))];
    const tags = [...new Set(context.elements.map(node => node.localName))];
    setLoadError('');
    api.cssRules(classes, tags).then(({ rules: more }) => {
      if (!alive) return;
      const { rules } = mergeRules(more);
      const indices = ruleIndices(el, rules);
      const name = mainClass(el);
      const selector = name && '.' + CSS.escape(name);
      const exact = indices.find(i => !rules[i].media && rules[i].selector === selector)
        ?? indices.find(i => !rules[i].media && splitSelector(rules[i].selector).includes(selector));
      const related = name && indices.find(i => !rules[i].media && [...rules[i].selector.matchAll(/\.([-\w]+)/g)].some(m => m[1] === name));
      setView({ context, visit });
      setSelection({ el, index: exact ?? related ?? indices[0] ?? -1 });
    }).catch(e => { if (alive) setLoadError(e.message); });
    return () => { alive = false; };
  }, [api, request, mergeRules]);

  const loadMore = (els) => {
    const classes = [...new Set(els.flatMap(classesOf))];
    const tags = [...new Set(els.map(el => el.localName))];
    api.cssRules(classes, tags).then(({ rules }) => mergeRules(rules))
      .catch(e => setMessage({ type: 'error', text: e.message }));
  };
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
    if (!canEdit) return;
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
    if (!canEdit) return;
    const field = e.currentTarget;
    // Número selecionado (ou cursor no fim do valor) + seta para cima/baixo: sozinha soma/tira 1,
    // Shift 10, Ctrl 100 (com a lista de sugestões aberta, a seta sozinha anda na lista)
    const modified = e.ctrlKey || e.metaKey || e.shiftKey;
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.altKey && (modified || !suggest)) {
      const n = numberAt(field.value, field.selectionStart, field.selectionEnd);
      const written = n ? (/^(?:%|[a-z]+)/i.exec(field.value.slice(n.end))?.[0] ?? '') : '';
      const selected = n && field.selectionStart === n.start && field.selectionEnd === n.end;
      // cursor encostado no último caractere do valor (10|  ou  10px|)
      const touching = n && field.selectionStart === field.selectionEnd && field.selectionStart === n.end + written.length;
      if (selected || touching) {
        e.preventDefault();
        const raw = field.value.slice(n.start, n.end);
        const decimals = (raw.split('.')[1] ?? '').length;
        const step = e.ctrlKey || e.metaKey ? STEP_CTRL : e.shiftKey ? STEP_SHIFT : STEP;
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

  const toggleLock = () => {
    const field = fieldRef.current;
    if (!locked && field && field.selectionStart !== field.selectionEnd) {
      field.setSelectionRange(field.selectionEnd, field.selectionEnd);
      window.getSelection()?.removeAllRanges();
    }
    setSuggest(null);
    setLocked(!locked);
  };

  const cancel = () => { revert(); onClose(); };
  const ok = async () => {
    if (!canEdit) return;
    const changed = rules?.map((r, i) => ({ r, i })).filter(({ r, i }) => bodies[i] !== undefined && bodies[i] !== r.body) ?? [];
    if (!changed.length) { onClose(); return; }
    setBusy(true);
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
    if (e.key === 'Escape' && !busy) { e.preventDefault(); cancel(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ok(); }
  };

  useEffect(() => { if (document.activeElement?.closest('.ed-css-popup')) fieldRef.current?.focus(); }, [index, Boolean(rules)]); // eslint-disable-line react-hooks/exhaustive-deps

  // Abre onde foi deixado da última vez (arrastado pela barra do topo)
  const popupRef = useRef(null);
  useLayoutEffect(() => { restorePopupPosition(popupRef.current); }, []);

  return (
    <div ref={popupRef} className="ed-css-popup" data-drag-key="css" role="dialog" aria-label={`CSS de .${self}`} onKeyDown={onKeyDown}>
      <div className="ed-css-popup__head ed-css-popup__head--css" title="Arrastar janela" onPointerDown={(e) => {
        setSuggest(null);
        startPopupDrag(e);
      }}>
        <strong className="ed-css-popup__title">.{self}</strong>
        <span className="ed-css-popup__hint">
          {locked ? 'Somente leitura' : 'ao vivo · Ctrl+Espaço sugere · Ctrl+Enter grava · Esc cancela'}
        </span>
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
      {catalog && (
        <div className="ed-css-popup__pick">
          <RulePicker key={view.visit} autoOpen={view.visit > 0} context={view.context} rules={catalog.rules} bodies={bodies} selection={selection} onPick={setSelection} onLoad={loadMore} />
          <button type="button" className="ed-css-popup__new" disabled={!canEdit} aria-expanded={creating}
            title={canEdit ? 'Criar uma regra de CSS nova' : 'Desbloqueie (cadeado) para criar regras'}
            onClick={() => setCreating(!creating)}>+ Nova regra</button>
        </div>
      )}
      {catalog && creating && canEdit && (
        <NewRuleForm api={api} el={selection.el ?? shown} rule={rule} rules={catalog.rules}
          onCancel={() => setCreating(false)}
          onCreate={(spec) => { setSelection({ el: selection.el ?? shown, index: newRule(spec) }); setCreating(false); }} />
      )}
      {catalog && !rule && (
        <p className="ed-css-popup__msg">Nenhuma regra para <code>{tagLabel(selection.el)}</code> nos CSS do site e do editor.</p>
      )}

      {rule && (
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
        <button type="button" className="ed-css-popup__btn ed-css-popup__btn--ok" onClick={ok} disabled={!canEdit || !rule}>
          {busy ? 'Gravando…' : 'OK'}
        </button>
      </div>
    </div>
  );
}
