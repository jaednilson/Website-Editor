/**
 * Sugestões do campo de CSS do popup do Inspector Classes (como o inspecionar do navegador):
 *  - propriedades: a lista vem do próprio navegador (só nomes que ele entende), mais as variáveis "--"
 *  - valores: palavras-chave testadas com CSS.supports para a propriedade digitada, mais var(--...)
 */

let propsCache = null;
let varsCache = null;

const kebab = (k) => k.replace(/^webkit/, '-webkit-').replace(/^moz/, '-moz-').replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Todas as propriedades CSS que este navegador entende (com as abreviadas: margin, border, flex...). */
export function cssProperties() {
  if (propsCache) return propsCache;
  const names = new Set();
  const style = document.documentElement.style;
  for (const key in style) { // eslint-disable-line guard-for-in
    if (typeof style[key] !== 'string' || /^\d/.test(key) || key === 'cssText' || key === 'cssFloat') continue;
    const name = kebab(key);
    if (CSS.supports(name, 'inherit')) names.add(name);
  }
  for (const name of Array.from(getComputedStyle(document.documentElement))) {
    if (!name.startsWith('--')) names.add(name);
  }
  propsCache = [...names].sort((a, b) => (a.startsWith('-') - b.startsWith('-')) || a.localeCompare(b));
  return propsCache;
}

/** Variáveis CSS (--nome) declaradas nas folhas carregadas (site e editor). */
export function cssVariables() {
  if (varsCache) return varsCache;
  const names = new Set();
  const walk = (rules) => {
    for (const r of rules) {
      if (r.style) for (let i = 0; i < r.style.length; i++) if (r.style[i].startsWith('--')) names.add(r.style[i]);
      if (r.cssRules) walk(r.cssRules);
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules); } catch { /* folha de outro domínio */ }
  }
  varsCache = [...names].sort();
  return varsCache;
}

// Valores comuns: só aparecem os que valem para a propriedade digitada (CSS.supports)
const KEYWORDS = [
  'auto', 'none', 'inherit', 'initial', 'unset', 'revert', 'normal',
  'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid', 'inline-grid', 'contents', 'flow-root',
  'static', 'relative', 'absolute', 'fixed', 'sticky',
  'visible', 'hidden', 'scroll', 'clip',
  'center', 'start', 'end', 'flex-start', 'flex-end', 'self-start', 'self-end', 'stretch', 'baseline',
  'space-between', 'space-around', 'space-evenly', 'left', 'right', 'top', 'bottom', 'middle',
  'row', 'row-reverse', 'column', 'column-reverse', 'wrap', 'nowrap', 'wrap-reverse', 'dense',
  'solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset',
  'bold', 'bolder', 'lighter', 'italic', 'oblique', 'small-caps',
  'uppercase', 'lowercase', 'capitalize', 'underline', 'overline', 'line-through',
  'pre', 'pre-wrap', 'pre-line', 'break-spaces', 'break-word', 'anywhere', 'ellipsis', 'balance', 'pretty',
  'transparent', 'currentColor', 'white', 'black',
  'cover', 'contain', 'fill', 'scale-down', 'no-repeat', 'repeat', 'repeat-x', 'repeat-y', 'round', 'space',
  'border-box', 'content-box', 'padding-box', 'text',
  'ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'step-start', 'step-end',
  'min-content', 'max-content', 'fit-content',
  'pointer', 'default', 'not-allowed', 'grab', 'grabbing', 'move', 'help', 'wait', 'crosshair', 'copy',
  'both', 'horizontal', 'vertical', 'smooth', 'mandatory', 'proximity', 'isolate', 'multiply', 'screen', 'overlay',
  'forwards', 'backwards', 'alternate', 'infinite', 'paused', 'running',
  '0', '1', '100%', '1fr', 'all', 'contents', 'manual', 'antialiased', 'optimizeLegibility',
];

/** Valores válidos para a propriedade (palavras-chave + variáveis). */
export function cssValues(prop) {
  if (!prop || prop.startsWith('--')) return cssVariables().map((v) => `var(${v})`);
  const ok = KEYWORDS.filter((k) => { try { return CSS.supports(prop, k); } catch { return false; } });
  return [...new Set(ok), ...cssVariables().map((v) => `var(${v})`)];
}

/**
 * O que está sendo digitado no cursor: propriedade (antes de ":") ou valor (depois de ":").
 * @returns {{ mode: 'prop'|'value', prop?: string, prefix: string, from: number } | null}
 */
export function cssTokenAt(text, caret) {
  const lineStart = text.lastIndexOf('\n', caret - 1) + 1;
  const decl = text.slice(lineStart, caret);
  const semi = decl.lastIndexOf(';');
  const part = decl.slice(semi + 1);
  const partStart = lineStart + semi + 1;
  const colon = part.indexOf(':');
  if (colon === -1) {
    const m = /^(\s*)(-{0,2}[a-zA-Z-]*)$/.exec(part);
    if (!m) return null;
    return { mode: 'prop', prefix: m[2], from: partStart + m[1].length };
  }
  const prop = part.slice(0, colon).trim().toLowerCase();
  const value = part.slice(colon + 1);
  const m = /(-{0,2}[\w-]*\(?-{0,2}[\w-]*)$/.exec(value);
  const prefix = m ? m[1] : '';
  return { mode: 'value', prop, prefix, from: caret - prefix.length };
}

/**
 * Pontuação aproximada como a do VS Code: as letras digitadas precisam aparecer na ordem; ganha mais
 * quem começa igual e quem acerta o início das partes (b-g-c → background-color). null = não serve.
 */
function fuzzyScore(item, q) {
  const low = item.toLowerCase();
  if (low.startsWith(q)) return 1000 - low.length; // começa igual: primeiro, os mais curtos antes
  let score = 0;
  let pos = 0;
  const isStart = (k) => k === 0 || '-(_'.includes(low[k - 1]);
  for (const ch of q) {
    // continua a palavra se der; senão prefere o início de uma parte (b-r → border-radius)
    let at = low[pos] === ch ? pos : -1;
    if (at === -1) for (let k = low.indexOf(ch, pos); k !== -1; k = low.indexOf(ch, k + 1)) if (isStart(k)) { at = k; break; }
    if (at === -1) at = low.indexOf(ch, pos);
    if (at === -1) return null;
    const boundary = isStart(at);
    score += boundary ? 30 : at === pos ? 10 : 1;
    pos = at + 1;
  }
  return score - low.length / 100;
}

const valuesCache = new Map();

/** Sugestões para o token (só com algo digitado; manual = Ctrl+Espaço mostra mesmo sem nada). */
export function cssSuggestions(token, { max = 10, manual = false } = {}) {
  if (!token) return [];
  const q = token.prefix.toLowerCase();
  if (!q && !manual) return [];
  let pool;
  if (token.mode === 'prop') pool = [...cssProperties(), ...cssVariables()];
  else {
    if (!valuesCache.has(token.prop)) valuesCache.set(token.prop, cssValues(token.prop));
    pool = valuesCache.get(token.prop);
  }
  if (!q) return pool.slice(0, max);
  const scored = [];
  for (const item of pool) {
    const low = item.toLowerCase();
    if (low === q) continue; // já digitado por inteiro
    // "--cor" ou "cor" também acham "var(--cor)"
    const key = low.startsWith('var(') && !q.startsWith('v') ? low.slice(4) : low;
    const s = fuzzyScore(key, q);
    if (s !== null) scored.push([s, item]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, max).map(([, item]) => item);
}
