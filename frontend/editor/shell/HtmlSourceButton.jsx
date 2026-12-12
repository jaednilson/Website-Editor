import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const VOID_TAG = /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;
const escapeText = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const RESIZE_EDGES = ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se'];
const SIZE_KEY = 'ed-html-dialog-size';
// Fixar: a janela fica parada onde está e reabre ali (mesmo depois de fechar o navegador).
const PIN_KEY = 'ed-html-dialog-pin';

function readPin() {
  try {
    const pin = JSON.parse(localStorage.getItem(PIN_KEY));
    return pin && ['left', 'top', 'width', 'height'].every((k) => Number.isFinite(pin[k])) ? pin : null;
  } catch { return null; }
}

function setBounds(dialog, left, top, width, height) {
  dialog.style.setProperty('--ed-html-left', `${left}px`);
  dialog.style.setProperty('--ed-html-top', `${top}px`);
  dialog.style.setProperty('--ed-html-width', `${width}px`);
  dialog.style.setProperty('--ed-html-height', `${height}px`);
  dialog.dataset.positioned = '';
}

function startDialogDrag(event) {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('button')) return;
  const handle = event.currentTarget;
  const dialog = handle.closest('dialog');
  if (dialog.hasAttribute('data-pinned')) return; // fixada: não move nem redimensiona
  const edge = handle.dataset.edge;
  const rect = dialog.getBoundingClientRect();
  const { clientX, clientY, pointerId } = event;
  const minWidth = Math.min(240, rect.width);
  const minHeight = Math.min(112, rect.height);
  event.preventDefault();
  handle.setPointerCapture(pointerId);

  // A borda oposta fica parada, inclusive ao atingir o tamanho mínimo ou o limite da tela.
  const move = (e) => {
    if (e.pointerId !== pointerId) return;
    const dx = e.clientX - clientX;
    const dy = e.clientY - clientY;
    if (!edge) {
      const left = Math.max(0, Math.min(rect.left + dx, innerWidth - rect.width));
      const top = Math.max(0, Math.min(rect.top + dy, innerHeight - rect.height));
      setBounds(dialog, left, top, rect.width, rect.height);
      return;
    }
    const left = edge.includes('w') ? Math.max(0, Math.min(rect.left + dx, rect.right - minWidth)) : rect.left;
    const right = edge.includes('e') ? Math.min(innerWidth, Math.max(rect.right + dx, rect.left + minWidth)) : rect.right;
    const top = edge.includes('n') ? Math.max(0, Math.min(rect.top + dy, rect.bottom - minHeight)) : rect.top;
    const bottom = edge.includes('s') ? Math.min(innerHeight, Math.max(rect.bottom + dy, rect.top + minHeight)) : rect.bottom;
    setBounds(dialog, left, top, right - left, bottom - top);
  };
  const finish = (e) => {
    if (e.pointerId !== pointerId) return;
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('lostpointercapture', finish);
  };
  handle.addEventListener('pointermove', move);
  handle.addEventListener('lostpointercapture', finish);
}

// A captura acontece antes de abrir o diálogo, para ele não entrar na própria árvore.
function htmlSource(target) {
  const rows = [];
  const serializer = new XMLSerializer();
  let selected = 0;

  function visit(node, depth, parent, preserveSpace = false) {
    if (node.nodeType !== Node.ELEMENT_NODE) {
      // marcas de origem do PHP (só no npm run dev): não entram na árvore
      if (node.nodeType === Node.COMMENT_NODE && /^\/?ed-src/.test(node.data.trim())) return;
      if (node.nodeType === Node.TEXT_NODE && !preserveSpace && !node.data.trim() && node.data.includes('\n')) return;
      const content = node.nodeType === Node.TEXT_NODE ? escapeText(node.data) : serializer.serializeToString(node);
      rows.push({ depth, parent, content, text: node.nodeType === Node.TEXT_NODE ? node.data : content });
      return;
    }

    const id = rows.length;
    if (node === target) selected = id;
    const tag = node.localName;
    const children = node instanceof HTMLTemplateElement ? node.content : node;
    const opening = <>
      <span className="ed-css-tree__name">{`<${tag}`}</span>
      {Array.from(node.attributes, ({ name, value }) => name === 'data-ed-src' ? null : (
        <span key={name}> <span className="ed-css-tree__attr">{name}</span>="<span className="ed-css-tree__value">{escapeText(value).replaceAll('"', '&quot;')}</span>"</span>
      ))}
      <span className="ed-css-tree__name">{'>'}</span>
    </>;
    const attrs = Array.from(node.attributes, ({ name, value }) => (name === 'data-ed-src' ? '' : ` ${name}="${value}"`)).join('');
    const row = { id, depth, parent, opening, element: node, text: `<${tag}${attrs}>` };
    rows.push(row);
    if (node.namespaceURI === 'http://www.w3.org/1999/xhtml' && VOID_TAG.test(tag)) return;

    row.closing = <span className="ed-css-tree__name">{`</${tag}>`}</span>;
    if (!children.firstElementChild) {
      row.content = node.innerHTML;
      row.text += row.content;
      if (row.content) row.end = id;
      return;
    }

    for (const child of children.childNodes) visit(child, depth + 1, id, preserveSpace || tag === 'pre');
    row.end = rows.length;
    rows.push({ depth, parent: id, content: row.closing });
  }

  const root = target.getRootNode();
  if (root.nodeType === Node.ELEMENT_NODE) visit(root, 0, null);
  else for (const child of root.childNodes) visit(child, 0, null);
  return { rows, selected };
}

// editor: com o cadeado do .cssview aberto, o template PHP inteiro (TemplateEditor) no lugar da árvore
function HtmlSourceDialog({ id, source, anchor, target, onClose, onInspect, onRefresh, editor = null, initialQuery = '' }) {
  const dialogRef = useRef(null);
  const treeRef = useRef(null);
  const sizeRef = useRef(null);
  const [selected, setSelected] = useState(source.selected);
  const [focused, setFocused] = useState(source.selected);
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [reveal, setReveal] = useState({ index: source.selected, focus: true });
  const [pinned, setPinned] = useState(() => Boolean(readPin()));
  // Pesquisa: na árvore só ficam as linhas que combinam; no modo edição os resultados ficam destacados.
  // Enter = próximo, Shift+Enter = anterior; a linha do resultado atual fica no meio da janela.
  const [query, setQuery] = useState(initialQuery);
  const [active, setActive] = useState(0);
  const [editCount, setEditCount] = useState(0);
  const needle = query.toLowerCase();
  const matches = !editor && needle
    ? source.rows.flatMap((row, i) => (row.text && row.text.toLowerCase().includes(needle) ? [i] : []))
    : null;
  const count = editor ? (needle ? editCount : 0) : (matches?.length ?? 0);
  const current = count ? Math.min(active, count - 1) : 0;
  const step = (dir) => { if (count) setActive((current + dir + count) % count); };
  const togglePin = () => {
    const dialog = dialogRef.current;
    if (pinned) {
      try { localStorage.removeItem(PIN_KEY); } catch { /* armazenamento indisponível */ }
      setPinned(false);
      return;
    }
    const { left, top, width, height } = dialog.getBoundingClientRect();
    setBounds(dialog, left, top, width, height);
    try {
      localStorage.setItem(PIN_KEY, JSON.stringify({ left: Math.round(left), top: Math.round(top), width: Math.round(width), height: Math.round(height) }));
    } catch { /* armazenamento indisponível */ }
    setPinned(true);
  };
  const visible = [];
  const tags = [];
  if (matches) {
    for (const i of matches) {
      visible.push(i);
      if (source.rows[i].id !== undefined) tags.push(i);
    }
  } else for (let i = 0; i < source.rows.length; i++) {
    const row = source.rows[i];
    visible.push(i);
    if (row.id !== undefined) tags.push(i);
    if (collapsed.has(i)) i = row.end;
  }

  const focusTag = (index) => {
    treeRef.current.querySelector(`[data-tag="${index}"]`)?.focus();
  };
  const toggle = (index) => {
    setCollapsed(previous => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    try {
      const saved = JSON.parse(localStorage.getItem(SIZE_KEY));
      if (saved && Number.isFinite(saved.width) && saved.width > 0 && Number.isFinite(saved.height) && saved.height > 0) {
        dialog.style.setProperty('--ed-html-width', `${saved.width}px`);
        dialog.style.setProperty('--ed-html-height', `${saved.height}px`);
      }
    } catch { /* Usa o tamanho inicial quando a preferência está indisponível. */ }
    dialog.show();
    const pin = readPin();
    if (pin) {
      // Fixada: abre onde foi fixada (sempre dentro da tela).
      const width = Math.min(pin.width, innerWidth);
      const height = Math.min(pin.height, innerHeight);
      setBounds(dialog, Math.max(0, Math.min(pin.left, innerWidth - width)), Math.max(0, Math.min(pin.top, innerHeight - height)), width, height);
    } else {
      // Se houver espaço, deixa o campo de propriedades visível ao lado da árvore.
      const cssPopup = anchor.closest('.cssview').getBoundingClientRect();
      const { width, height } = dialog.getBoundingClientRect();
      const top = Math.max(0, Math.min(cssPopup.top, innerHeight - height));
      if (cssPopup.right + 8 + width <= innerWidth) setBounds(dialog, cssPopup.right + 8, top, width, height);
      else if (cssPopup.left >= width + 8) setBounds(dialog, cssPopup.left - width - 8, top, width, height);
    }

    const showSize = () => {
      const { width, height } = dialog.getBoundingClientRect();
      sizeRef.current.textContent = `${Math.round(width)} × ${Math.round(height)} px`;
    };
    showSize();
    const resize = new ResizeObserver(showSize);
    resize.observe(dialog, { box: 'border-box' });
    const saveSize = () => {
      const { width, height } = dialog.getBoundingClientRect();
      if (!width || !height) return;
      try { localStorage.setItem(SIZE_KEY, JSON.stringify({ width: Math.round(width), height: Math.round(height) })); } catch { /* armazenamento indisponível */ }
    };
    window.addEventListener('pagehide', saveSize);
    return () => {
      saveSize();
      window.removeEventListener('pagehide', saveSize);
      resize.disconnect();
      dialog.close();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- posição e tamanho só na abertura

  // Árvore nova (recarregada): volta ao estado inicial, com a tag atual em destaque.
  const firstSource = useRef(source);
  useEffect(() => {
    if (firstSource.current === source) return;
    setSelected(source.selected);
    setFocused(source.selected);
    setCollapsed(new Set());
    setReveal({ index: source.selected, focus: false });
  }, [source]);

  // Clique no site (ou busca de classe): a árvore acompanha a tag atual do popup de CSS.
  useEffect(() => {
    if (!target) return;
    const index = source.rows.findIndex((row) => row.element === target);
    if (index < 0) { onRefresh(); return; } // a página mudou: recarrega a árvore
    if (index === selected) return;
    setSelected(index);
    setFocused(index);
    setCollapsed((previous) => {
      const next = new Set(previous);
      for (let p = source.rows[index].parent; p !== null && p !== undefined; p = source.rows[p].parent) next.delete(p);
      return next;
    });
    setReveal({ index, focus: false });
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mostra a linha pedida no meio da árvore (e dá foco só na abertura).
  useLayoutEffect(() => {
    const tree = treeRef.current;
    const line = tree?.querySelector(`[data-tag="${reveal.index}"]`);
    if (!line) return;
    if (reveal.focus) line.focus({ preventScroll: true });
    const lineHeight = parseFloat(getComputedStyle(line).lineHeight);
    tree.scrollTop = line.offsetTop - (tree.clientHeight - lineHeight) / 2;
  }, [reveal]);

  const activeRow = matches?.[current];
  useLayoutEffect(() => {
    const tree = treeRef.current;
    const line = activeRow !== undefined && tree?.querySelector(`[data-row="${activeRow}"]`);
    if (!line) return;
    tree.scrollTop = line.offsetTop - (tree.clientHeight - line.offsetHeight) / 2;
  }, [activeRow, needle]);

  const navigate = (event) => {
    const row = source.rows[focused];
    const at = tags.indexOf(focused);
    switch (event.key) {
      case 'ArrowUp': focusTag(tags[Math.max(0, at - 1)]); break;
      case 'ArrowDown': focusTag(tags[Math.min(tags.length - 1, at + 1)]); break;
      case 'ArrowLeft':
        if (row.end !== undefined && !collapsed.has(focused)) toggle(focused);
        else if (row.parent !== null) focusTag(row.parent);
        break;
      case 'ArrowRight':
        if (collapsed.has(focused)) toggle(focused);
        else if (source.rows[tags[at + 1]]?.parent === focused) focusTag(tags[at + 1]);
        break;
      case 'Home': focusTag(tags[0]); break;
      case 'End': focusTag(tags[tags.length - 1]); break;
      default: return;
    }
    event.preventDefault();
  };

  return (
    <dialog ref={dialogRef} id={id} className="htmlview" aria-labelledby={`${id}-title`}
      data-pinned={pinned ? '' : undefined}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'Escape') { event.preventDefault(); onClose(); }
      }}>
      <header className="ed-html-dialog__head" title={pinned ? 'Janela fixada' : 'Arrastar janela'} onPointerDown={startDialogDrag}>
        <div className="ed-html-dialog__heading">
          <strong id={`${id}-title`}>{editor ? 'Arquivo de origem (edição)' : 'HTML do documento'}</strong>
          <span className="ed-html-dialog__size" ref={sizeRef} />
        </div>
        <div className="ed-html-dialog__actions">
          <button type="button" className="ed-css-popup__btn ed-html-dialog__pin" aria-pressed={pinned}
            aria-label={pinned ? 'Soltar janela' : 'Fixar janela'} title={pinned ? 'Soltar janela' : 'Fixar janela nesta posição'}
            onClick={togglePin}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 4h6l-1 6 3 3H7l3-3z" /><path d="M12 13v7" />
            </svg>
          </button>
          <button type="button" className="ed-css-popup__btn" onClick={onClose}>Fechar</button>
        </div>
      </header>
      <div className="ed-html-search" role="search">
        <input type="search" className="ed-html-search__input" value={query} placeholder="Pesquisar…"
          aria-label={editor ? 'Pesquisar no arquivo' : 'Pesquisar no HTML'}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); }
            if (e.key === 'Escape' && query) { e.preventDefault(); e.stopPropagation(); setQuery(''); }
          }} />
        <span className="ed-html-search__count" aria-live="polite">
          {needle ? (count ? `${current + 1} de ${count}` : 'Nada encontrado') : ''}
        </span>
        <button type="button" className="ed-css-popup__btn ed-html-search__btn" disabled={!count} onClick={() => step(-1)}
          aria-label="Resultado anterior" title="Anterior (Shift+Enter)">↑</button>
        <button type="button" className="ed-css-popup__btn ed-html-search__btn" disabled={!count} onClick={() => step(1)}
          aria-label="Próximo resultado" title="Próximo (Enter)">↓</button>
      </div>
      {editor ? cloneElement(editor, { query: needle ? query : '', active: current, onCount: setEditCount }) : <div ref={treeRef} className="ed-css-tree" role="tree" aria-labelledby={`${id}-title`} onKeyDown={navigate}>
        {visible.map(index => {
          const row = source.rows[index];
          const indent = { paddingInlineStart: `min(${8 + row.depth * 14}px, 35%)` };
          const owner = row.id ?? row.parent;
          const isTag = row.id !== undefined;
          const foldable = row.end !== undefined;
          const folded = collapsed.has(index);
          return (
            <div key={index} className={`ed-css-tree__line${index === activeRow ? ' is-search-active' : ''}`} role="presentation" style={indent} data-row={index}>
              {foldable && !matches ? (
                <button type="button" className="ed-css-tree__marker" tabIndex={-1} aria-expanded={!folded}
                  aria-label={`${folded ? 'Expandir' : 'Recolher'} <${row.element.localName}>`}
                  onClick={() => { focusTag(index); toggle(index); }}>{folded ? '▸' : '▾'}</button>
              ) : <span aria-hidden="true" />}
              {owner == null ? <span className="ed-css-tree__code">{row.content}</span> : (
                <button type="button" className="ed-css-tree__code" role={isTag ? 'treeitem' : undefined}
                  data-tag={row.id} aria-level={isTag ? row.depth + 1 : undefined}
                  aria-expanded={foldable ? !folded : undefined} aria-selected={isTag ? selected === index : undefined}
                  tabIndex={focused === index && isTag ? 0 : -1} onFocus={() => setFocused(owner)}
                  onClick={() => { setSelected(owner); onInspect(source.rows[owner].element); }}>
                  {row.opening}{folded && !matches ? '…' : row.content}{((folded && !matches) || row.end === index || !foldable) && row.closing}
                </button>
              )}
            </div>
          );
        })}
      </div>}
      {RESIZE_EDGES.map(edge => (
        <span key={edge} aria-hidden="true" className="ed-html-dialog__resize" data-edge={edge}
          style={{ cursor: `${edge}-resize` }} onPointerDown={startDialogDrag} />
      ))}
    </dialog>
  );
}

// autoOpen: abre a janela junto (duplo clique direito abre o popup de CSS e o HTML do documento).
export default function HtmlSourceButton({ target, children, onInspect, autoOpen = false, editor = null, initialQuery = '' }) {
  const [source, setSource] = useState(null);
  const buttonRef = useRef(null);
  const id = useId();
  useEffect(() => { if (autoOpen && target) setSource(htmlSource(target)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // A janela só fecha com Esc, com o botão Fechar ou quando o popup de CSS fecha (clique fora não fecha).

  return <>
    <button ref={buttonRef} type="button" className="ed-css-popup__rules" aria-haspopup="dialog"
      aria-expanded={Boolean(source)} aria-controls={source ? id : undefined}
      onClick={() => setSource(htmlSource(target))}>
      <span className="ed-css-popup__rules-text">{children}</span>
      <span aria-hidden="true">▾</span>
    </button>
    {source && createPortal(
      <HtmlSourceDialog id={id} source={source} anchor={buttonRef.current} target={target}
        onClose={() => setSource(null)} onInspect={onInspect} onRefresh={() => setSource(htmlSource(target))} editor={editor} initialQuery={initialQuery} />,
      document.getElementById('ed-root') ?? document.body,
    )}
  </>;
}
