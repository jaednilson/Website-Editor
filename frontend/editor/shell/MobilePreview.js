import { handleCookieClick, isCookiePreviewOn, onCookiePreview } from '../lib/cookiePreview.js';
import { startPopupDrag } from '../lib/startPopupDrag.js';

/**
 * Prévia Mobile (2026-12-08): o ícone "Mobile" da janela de edição abre um POPUP dentro da própria página —
 * um celular flutuante (390 px de largura) com a página no formato mobile. Ele fica por cima do site:
 * dá para clicar e editar a página sem ele sumir. Arrastável pela barra de cima; X fecha.
 * A página aberta no navegador não muda (continua no formato do computador).
 *
 * O celular é um iframe espelho da página do editor (inclusive o que ainda não foi salvo): os estilos e o
 * HTML do site são copiados para ele e atualizados a cada mudança. Como o iframe tem 390 px de largura, o CSS
 * do site entra no layout de celular sozinho (media queries). Nada do editor é copiado.
 */
const WIDTH = 390;
const HEIGHT = 844;
// Partes do editor que não vão para a prévia
const EDITOR_ONLY = '#ed-root, .ed-phone, .ed-rail, .ed-rail-notice, .window_edit, .ed-guides, .ed-center-guide, .ed-drag, .inspector_classes, .ed-dock, .ed-uploading, .cssview, .ed-css-popup, script[type="application/json"]';

let box = null;
let frame = null;
let observer = null;
let timer = 0;
let scriptsRan = false;
let stopCookies = null;
let realignTimer = 0;
let selectHandler = null;

/**
 * Clique no celular seleciona o elemento no editor (2026-12-15): a .window_edit já abre com as propriedades.
 * O EditorApp registra aqui quem recebe a seleção ("componente:tipo").
 */
export function setPhoneSelectHandler(fn) {
  selectHandler = fn;
}

/** Área editável tocada no celular: mesma marcação do editor (data-ed-component / data-ed-type). */
function selectFromPhone(target) {
  const region = target?.closest?.('[data-ed-type]');
  const root = target?.closest?.('[data-ed-component]');
  if (!selectHandler || !region || !root || region.closest('[data-ed-component]') !== root) return;
  // O celular não pula para o topo do bloco: o toque já está nele
  const block = region.closest(BLOCKS);
  if (block) lastBlock = [...doc().querySelectorAll(BLOCKS)].indexOf(block);
  selectHandler(`${root.dataset.edComponent}:${region.dataset.edType}`);
}

/**
 * Estado de interação do celular (menu ☰ aberto, botões expandidos, <details> abertos): o celular é redesenhado
 * a cada mudança da página do editor (inclusive o slider do banner, a cada 3 s); sem isto o menu fechava sozinho.
 * Guarda a posição de cada elemento aberto e reaplica no mesmo elemento depois da atualização.
 */
const OPEN_STATE = '.is-open, [aria-expanded="true"], details[open]';
function saveOpenState(d) {
  const all = [...d.body.querySelectorAll('*')];
  return [...d.body.querySelectorAll(OPEN_STATE)].map((el) => ({
    i: all.indexOf(el), tag: el.tagName, cls: el.classList[0] ?? '',
    open: el.classList.contains('is-open'), expanded: el.getAttribute('aria-expanded') === 'true', details: el.hasAttribute('open'),
  }));
}
function restoreOpenState(d, saved) {
  if (!saved.length) return;
  const all = d.body.querySelectorAll('*');
  for (const s of saved) {
    const el = all[s.i];
    if (!el || el.tagName !== s.tag || (el.classList[0] ?? '') !== s.cls) continue;
    if (s.open) el.classList.add('is-open');
    if (s.expanded) el.setAttribute('aria-expanded', 'true');
    if (s.details) el.setAttribute('open', '');
  }
}

/**
 * Qualquer interação no editor (clique num controle da janela, mudança de propriedade, clique num bloco):
 * o celular se realinha ao bloco do elemento selecionado (logo abaixo do header), mesmo que seja o mesmo bloco.
 * Toques dentro do próprio celular não contam (você pode rolar e navegar nele à vontade).
 */
function onInteract(e) {
  if (e.target?.closest?.('.ed-phone')) return;
  clearTimeout(realignTimer);
  realignTimer = setTimeout(() => {
    const block = selectedBlock();
    if (block !== -1) scrollToBlock(block);
  }, 450); // depois da atualização do celular (250 ms)
}
let lastBlock = -1; // bloco selecionado da última atualização (para rolar o celular até ele)

// Blocos da página, na ordem (mesma estrutura no editor e no celular)
const BLOCKS = '.site-header, .site-banner, .site-banner-small, .site-block, .site-footer';

/** Índice do bloco do elemento selecionado no editor (-1 = nenhum). */
function selectedBlock() {
  const sel = document.querySelector('.ed-is-selected');
  const block = sel?.closest(BLOCKS);
  return block ? [...document.querySelectorAll(BLOCKS)].indexOf(block) : -1;
}

/** Altura do header fixo no celular (o bloco fica logo abaixo dele). */
function headerOffset(d) {
  const h = d.querySelector('.site-header');
  return h && getComputedStyle(h).position !== 'static' ? h.getBoundingClientRect().height : 0;
}

/** Rola o celular até o bloco (topo alinhado logo abaixo do header), de forma suave. */
function scrollToBlock(index) {
  const d = doc();
  const el = d?.querySelectorAll(BLOCKS)[index];
  if (!el) return;
  const w = frame.contentWindow;
  const top = el.matches('.site-header') ? 0 : el.getBoundingClientRect().top + w.scrollY - headerOffset(d);
  w.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

/**
 * Links no celular: a prévia mostra só esta página. Âncora da própria página (#bloco) rola até o destino;
 * qualquer outro link (outra página, quebrado, tel:, mailto:) volta para o início da página.
 */
function onPhoneClick(e) {
  // Botões do aviso de cookies: os mesmos do editor (fecham a prévia e apagam o olho)
  if (handleCookieClick(e, doc())) return;
  selectFromPhone(e.target);
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  e.preventDefault();
  const d = doc();
  const w = frame.contentWindow;
  // Tocou num link: o menu ☰ fecha, como no celular
  d.querySelectorAll('.site-header.is-open').forEach((hdr) => {
    hdr.classList.remove('is-open');
    hdr.querySelector('.site-header__toggle')?.setAttribute('aria-expanded', 'false');
  });
  const href = a.getAttribute('href') ?? '';
  const target = href.startsWith('#') && href.length > 1 ? d.getElementById(decodeURIComponent(href.slice(1))) : null;
  if (target) {
    w.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + w.scrollY - headerOffset(d)), behavior: 'smooth' });
  } else {
    w.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function siteMarkup() {
  const body = document.body.cloneNode(true);
  body.querySelectorAll(EDITOR_ONLY).forEach((n) => n.remove());
  // Aviso de cookies desligado (o editor mostra uma prévia; os visitantes não veem): fora do celular
  body.querySelector('#cc .cc__off')?.closest('#cc')?.remove();
  if (!isCookiePreviewOn()) body.querySelector('#cc')?.remove(); // olho do Cookie Banner apagado
  body.querySelectorAll('[contenteditable]').forEach((n) => n.removeAttribute('contenteditable'));
  body.querySelectorAll('.ed-is-selected').forEach((n) => n.classList.remove('ed-is-selected'));
  // Scripts do site (ex.: menu ☰) voltam a rodar na prévia; os do editor (módulos) não.
  // Só JavaScript comum: dados (application/ld+json do Google, application/json) e módulos do editor ficam de fora.
  // (2026-12-16: o JSON-LD das Perguntas frequentes em /services rodava como script, dava erro e o menu ☰ não ligava.)
  const scripts = [...body.querySelectorAll('script')]
    .filter((s) => !s.src && (!s.type || /^(text|application)\/(javascript|ecmascript)$/i.test(s.type)))
    .map((s) => s.textContent);
  body.querySelectorAll('script').forEach((s) => s.remove());
  return { html: body.innerHTML, scripts, className: document.body.className };
}

function doc() {
  return frame?.contentDocument ?? null;
}

function render() {
  const d = doc();
  if (!d?.body) return;
  const w = frame.contentWindow;
  const scrollY = w.scrollY;
  const { html, scripts, className } = siteMarkup();
  const open = saveOpenState(d);
  d.body.className = className;
  d.body.innerHTML = html;
  restoreOpenState(d, open);
  // Camada Mobile (2026-12-15, App\Content\MobileLayer): classes só do celular (o script do site roda uma vez só)
  d.querySelectorAll('[data-ml-add],[data-ml-rm]').forEach((e) => {
    (e.getAttribute('data-ml-add') ?? '').split(' ').filter(Boolean).forEach((c) => e.classList.add(c));
    (e.getAttribute('data-ml-rm') ?? '').split(' ').filter(Boolean).forEach((c) => e.classList.remove(c));
  });
  // Scripts do site (menu ☰...) rodam UMA vez por documento: eles escutam o documento inteiro e continuam
  // valendo depois de cada atualização; rodar de novo dobraria os cliques (o menu abriria e fecharia).
  if (!scriptsRan) {
    scriptsRan = true;
    for (const code of scripts) {
      const el = d.createElement('script');
      el.textContent = code;
      try { d.head.appendChild(el); } catch { /* um script com erro não impede os outros (menu ☰...) */ }
    }
  }
  w.scrollTo(0, scrollY);
  // Selecionou outro bloco no editor: o celular rola até ele
  const block = selectedBlock();
  if (block !== -1 && block !== lastBlock) scrollToBlock(block);
  lastBlock = block;
}

function prepare() {
  const d = doc();
  d.open();
  d.write(`<!doctype html><html lang="${document.documentElement.lang || 'en'}"><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width, initial-scale=1"><base href="${location.origin}/"></head><body></body></html>`);
  d.close();
  // Estilos do site (CSS do build, fontes e cores das Configurações do site); os do editor ficam de fora
  document.querySelectorAll('link[rel="stylesheet"], head style').forEach((n) => {
    if (n.tagName === 'LINK' && /editor/i.test(n.getAttribute('href') ?? '')) return;
    const copy = d.importNode(n, true);
    if (copy.tagName === 'LINK') copy.href = n.href;
    d.head.appendChild(copy);
  });
  // Retângulo "falta imagem" (o estilo dele fica no CSS do editor, que não vem para cá)
  const ph = d.createElement('style');
  ph.textContent = '.ed-ph{display:grid;place-items:center;width:100%;container-type:inline-size;background:#ccc;color:#969696}'
    + '.ed-ph>span{font:600 clamp(11px,9cqw,72px)/1 Arial,sans-serif;white-space:nowrap}';
  d.head.appendChild(ph);
  d.addEventListener('click', onPhoneClick, true); // o documento continua o mesmo entre as atualizações
  lastBlock = -1;
  scriptsRan = false;
  render();
}

export function closeMobilePreview() {
  ['click', 'input', 'change'].forEach((t) => document.removeEventListener(t, onInteract, true));
  clearTimeout(realignTimer);
  stopCookies?.();
  stopCookies = null;
  observer?.disconnect();
  observer = null;
  box?.remove();
  box = null;
  frame = null;
}

/** Abre o popup do celular (ou o atualiza, se já estiver aberto). */
export function openMobilePreview() {
  if (box) {
    render();
    return;
  }
  box = document.createElement('div');
  box.className = 'ed-phone';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Prévia no celular');
  box.style.setProperty('--ed-phone-w', `${WIDTH}px`);
  box.style.setProperty('--ed-phone-h', `${HEIGHT}px`);
  box.innerHTML = '<div class="ed-phone__bar"><span class="ed-phone__title">Mobile · 390 px</span>'
    + '<span class="ed-phone__actions">'
    + '<button type="button" class="ed-phone__btn ed-phone__close" title="Fechar a prévia do celular" aria-label="Fechar a prévia do celular">'
    + '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    + '</button></span></div><div class="ed-phone__screen"><iframe class="ed-phone__frame" title="Página no celular"></iframe></div>';
  document.body.appendChild(box);
  frame = box.querySelector('iframe');
  box.querySelector('.ed-phone__close').addEventListener('click', closeMobilePreview);
  box.querySelector('.ed-phone__bar').addEventListener('pointerdown', startPopupDrag);
  prepare();
  stopCookies = onCookiePreview(() => render()); // olho do Cookie Banner mudou
  ['click', 'input', 'change'].forEach((t) => document.addEventListener(t, onInteract, true));
  observer = new MutationObserver((records) => {
    // mudanças dentro do próprio popup não contam
    // nem a troca automática de slide do banner (só classes/estilo dentro do <banner-slider>)
    if (records.every((r) => box?.contains(r.target) || (r.type === 'attributes' && r.target.closest?.('banner-slider')))) return;
    clearTimeout(timer);
    timer = setTimeout(render, 250); // junta várias mudanças seguidas numa atualização só
  });
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
}
