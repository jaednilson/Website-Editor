import { getIn, setIn } from './path.js';

/**
 * Camada Mobile geral (2026-12-15, etapa 1; no PHP: App\Content\MobileLayer).
 * Todo ajuste sem campo Mobile próprio ganha um valor só do celular em <componente>._mobile (o mesmo formato do
 * conteúdo, só com o que muda no celular). No Mobile, os painéis veem o conteúdo com o _mobile por cima
 * (mobileView) e gravam nele (applyMobile); campos Mobile próprios (…Mobile, .mobile.) e o conteúdo (textos,
 * links, imagens, listas) continuam gravando direto. No Desktop: All = o celular volta a seguir; Desktop = o
 * celular fica como estava (desktopSync).
 * Header incluído em 2026-12-15 (os campos Mobile próprios continuam gravando direto). Fora: cookies.
 */
export const MOBILE_KEY = '_mobile';
export const MOBILE_LAYER = ['header', 'home', 'about', 'services', 'contact', 'page', 'footer', 'site'];
export const hasMobileLayer = (component) => MOBILE_LAYER.includes(component);

/** Campo com versão Mobile própria. */
export const MOBILE_PATH = /Mobile(\.|$)|(^|\.)mobile(\.|$)/;
/** Conteúdo (o mesmo nos dois por natureza): textos, links, imagens, listas, nomes. */
export const CONTENT_KEY = /(^|\.)(text|title|subtitle|eyebrow|label|labels|href|url|alt|\w*Alt|\w*Text|\w*Label|name|blockName|role|quote|author|question|answer|bio|items|cards|steps|members|stats|features|links|slides|order|hidden|image|src|video|photo|phone|email|address|hours|recipient|seo)(\.|$)/;
/** Vale para os dois mesmo no Mobile: campo Mobile próprio, conteúdo ou a própria camada. */
export const isDirect = (path) => MOBILE_PATH.test(path) || CONTENT_KEY.test(path) || path === MOBILE_KEY || path.startsWith(`${MOBILE_KEY}.`);

const isObj = (v) => v !== null && typeof v === 'object';

function deepMerge(base, over) {
  if (!isObj(over) || !isObj(base)) return over;
  const out = Array.isArray(base) ? base.slice() : { ...base };
  for (const [k, v] of Object.entries(over)) {
    const key = Array.isArray(out) && /^\d+$/.test(k) ? Number(k) : k;
    out[key] = deepMerge(out[key], v);
  }
  return out;
}

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** Folhas alteradas entre dois valores (objetos comparados chave a chave; listas são uma folha). */
export function changedLeaves(before, after, base, out = []) {
  if (before === after) return out;
  const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  if (obj(before) && obj(after)) {
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) changedLeaves(before[k], after[k], base ? `${base}.${k}` : k, out);
    return out;
  }
  if (!same(before, after)) out.push(base);
  return out;
}

/** Remove o caminho (e limpa os objetos que ficarem vazios). */
export function unsetIn(obj, path) {
  if (!isObj(obj)) return obj;
  const [head, ...rest] = path.split('.');
  if (!(head in obj)) return obj;
  const copy = Array.isArray(obj) ? obj.slice() : { ...obj };
  if (!rest.length) {
    delete copy[head];
  } else {
    const child = unsetIn(copy[head], rest.join('.'));
    if (isObj(child) && !Object.keys(child).length) delete copy[head];
    else copy[head] = child;
  }
  return copy;
}

/** O que os painéis veem no Mobile: o conteúdo com o _mobile por cima. */
export function mobileView(draft) {
  const over = draft?.[MOBILE_KEY];
  if (!isObj(over) || !Object.keys(over).length) return draft;
  return deepMerge(draft, over);
}

/**
 * Mudança feita no Mobile: cada folha alterada vai para o _mobile (ou direto, se for campo Mobile/conteúdo).
 * Valor igual ao do Desktop = o celular volta a seguir o Desktop naquele campo.
 * @return {{ draft: object, paths: string[] }}
 */
export function applyMobile(draft, path, value) {
  const view = mobileView(draft);
  const nextView = setIn(view, path, value);
  const leaves = changedLeaves(getIn(view, path), value, path);
  let next = draft;
  const paths = [];
  for (const leaf of leaves) {
    const v = getIn(nextView, leaf);
    if (isDirect(leaf)) {
      next = setIn(next, leaf, v);
      paths.push(leaf);
    } else if (same(v, getIn(next, leaf))) {
      next = unsetIn(next, `${MOBILE_KEY}.${leaf}`);
      paths.push(`${MOBILE_KEY}.${leaf}`);
    } else {
      next = setIn(next, `${MOBILE_KEY}.${leaf}`, v);
      paths.push(`${MOBILE_KEY}.${leaf}`);
    }
  }
  if (isObj(next?.[MOBILE_KEY]) && !Object.keys(next[MOBILE_KEY]).length) next = unsetIn(next, MOBILE_KEY);
  return { draft: next, paths };
}

/**
 * Mudança feita no Desktop (depois de gravada): All = o celular volta a seguir nos campos alterados;
 * Desktop = o celular fica com o valor de antes (ganha o valor antigo no _mobile, se ainda não tinha).
 */
export function desktopSync(before, after, path, mode, own = () => false) {
  if (mode !== 'all' && mode !== 'desktop') return after;
  const leaves = changedLeaves(getIn(before, path), getIn(after, path), path).filter((l) => !isDirect(l) && !own(l));
  let next = after;
  for (const leaf of leaves) {
    const own = getIn(next, `${MOBILE_KEY}.${leaf}`);
    if (mode === 'all') {
      if (own !== undefined) next = unsetIn(next, `${MOBILE_KEY}.${leaf}`);
    } else if (own === undefined) {
      const old = getIn(before, leaf);
      if (old !== undefined) next = setIn(next, `${MOBILE_KEY}.${leaf}`, old);
    }
  }
  if (isObj(next?.[MOBILE_KEY]) && !Object.keys(next[MOBILE_KEY]).length) next = unsetIn(next, MOBILE_KEY);
  return next;
}

/** Reset (⟲) da janela: tira do _mobile tudo o que está sob os campos do elemento. */
export function resetLayer(draft, prefixes) {
  let next = draft;
  for (const p of prefixes) next = unsetIn(next, `${MOBILE_KEY}.${p}`);
  return next;
}
