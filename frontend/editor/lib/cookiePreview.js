import { useEffect, useState } from 'react';

/**
 * Olho do Cookie Banner (Banner › Elementos › Cookie Banner, 2026-12-08): mostra ou esconde o aviso de cookies
 * SÓ NO EDITOR (página e popup do celular). Não muda o site: quando o aviso aparece para os visitantes
 * continua em Cookie Banner › Tags › Exibição. Fica lembrado neste navegador.
 * "Accept all" / "Reject all" / "Salvar" no editor fecham o aviso e apagam o olho (nada é gravado como consentimento).
 */
const KEY = 'ed-cc-preview';
const listeners = new Set();

export const isCookiePreviewOn = () => {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
};

export function applyCookiePreview() {
  document.documentElement.classList.toggle('ed-cc-hidden', !isCookiePreviewOn());
}

export function setCookiePreview(on) {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch { /* armazenamento indisponível */ }
  applyCookiePreview();
  listeners.forEach((fn) => fn(on));
}

/** Avisa quando o olho muda (ex.: o popup do celular se atualiza). Devolve a função para parar de ouvir. */
export function onCookiePreview(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useCookiePreview() {
  const [on, setOn] = useState(isCookiePreviewOn);
  useEffect(() => onCookiePreview(setOn), []);
  return [on, setCookiePreview];
}

/**
 * Clique nos botões do aviso (no editor ou no celular): fecha/abre só a prévia, sem gravar consentimento.
 * Devolve true se tratou o clique.
 */
export function handleCookieClick(e, root) {
  const el = e.target.closest?.('[data-cc], [data-cc-open]');
  if (!el) return false;
  e.preventDefault();
  e.stopPropagation();
  const kind = el.getAttribute('data-cc');
  if (kind === 'prefs') {
    const prefs = root.querySelector('#cc .cc__prefs');
    if (prefs) prefs.hidden = !prefs.hidden;
    el.setAttribute('aria-expanded', prefs && !prefs.hidden ? 'true' : 'false');
  } else if (kind === null) {
    setCookiePreview(true); // "Cookie Settings" no rodapé
  } else {
    setCookiePreview(false); // Accept all / Reject all / Salvar
  }
  return true;
}
