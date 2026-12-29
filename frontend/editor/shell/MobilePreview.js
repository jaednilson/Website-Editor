import { handleCookieClick, isCookiePreviewOn, onCookiePreview } from '../lib/cookiePreview.js';
import { startPopupDrag } from '../lib/startPopupDrag.js';
import { itemFromClick, requestItem } from '../lib/openItem.js';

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
 * Modo app (2026-12-16): FORA do modo edição o celular vira um "app" navegável —
 *  - links de outras páginas abrem a página de verdade no celular (?ed-visitor=1: o PHP entrega a página sem
 *    o editor, como um visitante vê); voltar para a página aberta no editor volta para o espelho (com o rascunho);
 *  - o mouse age como um dedo: cursor redondo, toque com onda, arrastar rola (com inércia), sem barra de rolagem;
 *  - em cima, barra de status do Android (hora, sinal, Wi-Fi, bateria) na cor do tema do site;
 *  - embaixo, botões do Android: ◁ voltar · ○ página inicial · □ página aberta no editor.
 * No modo edição tudo volta como antes (espelho da página; tocar seleciona para editar).
 */
const VISITOR = 'ed-visitor';
let appMode = false;
let current = null;  // null = espelho da página do editor; senão, URL da página de verdade aberta no celular
let navStack = [];    // páginas anteriores (null = espelho), para o ◁
let pending = null;  // 'mirror' | 'page': o que o próximo load do iframe deve preparar
let clock = 0;

const samePage = (url) => url.origin === location.origin && url.pathname.replace(/\/+$/, '') === location.pathname.replace(/\/+$/, '');

/** Abre um endereço no celular (modo app). */
function phoneGo(href, push = true) {
  const url = new URL(href, location.href);
  if (url.origin !== location.origin) return; // fora do site: o celular não sai dele
  if (push) navStack.push(current);
  if (samePage(url)) {
    showMirror(url.hash);
    return;
  }
  url.searchParams.set(VISITOR, '1');
  current = url.href;
  pending = 'page';
  frame.src = url.href;
}

/** Volta para o espelho da página aberta no editor (com o que ainda não foi salvo). */
function showMirror(hash = '') {
  if (current === null) {
    if (hash) scrollToHash(doc(), frame.contentWindow, hash);
    else frame.contentWindow.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  current = null;
  pending = 'mirror';
  mirrorHash = hash;
  frame.src = 'about:blank';
}
let mirrorHash = '';

function onFrameLoad() {
  const what = pending;
  pending = null;
  if (what === 'mirror') {
    prepare();
    if (mirrorHash) scrollToHash(doc(), frame.contentWindow, mirrorHash);
    mirrorHash = '';
  } else if (what === 'page') {
    const d = doc();
    if (!d) return;
    appify(d, frame.contentWindow);
    d.addEventListener('click', onPageClick, true);
    // Formulários continuam no modo visitante
    d.querySelectorAll('form').forEach((f) => {
      const action = new URL(f.getAttribute('action') || frame.contentWindow.location.href, frame.contentWindow.location.href);
      action.searchParams.set(VISITOR, '1');
      f.setAttribute('action', action.href);
    });
  }
  paintStatus();
}

function scrollToHash(d, w, hash) {
  const target = hash.length > 1 ? d?.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (target) w.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + w.scrollY - headerOffset(d)), behavior: 'smooth' });
}

/** Toque num link de uma página de verdade (modo app). */
function onPageClick(e) {
  if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; return; }
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const href = a.getAttribute('href') ?? '';
  if (href.startsWith('#')) return; // âncora: a própria página rola
  e.preventDefault();
  if (/^(tel|mailto|sms|whatsapp):/i.test(href)) return;
  phoneGo(a.href);
}

/** Liga/desliga o modo app (EditorApp: fora do modo edição = ligado). */
export function setPhoneAppMode(on) {
  appMode = on;
  if (!box) return;
  box.classList.toggle('ed-phone--app', on);
  doc()?.documentElement.classList.toggle('ed-app', on);
  if (!on) {
    navStack = [];
    if (current !== null) showMirror();
  }
}

// ---------- o mouse como um dedo
const FINGER = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><circle cx="14" cy="14" r="11" fill="rgba(15,23,42,.28)" stroke="white" stroke-width="2"/></svg>')}") 14 14, pointer`;
const APP_CSS = `html.ed-app, html.ed-app * { cursor: ${FINGER} !important; }
html.ed-app { scrollbar-width: none; scroll-behavior: auto !important; overscroll-behavior: none; }
html.ed-app::-webkit-scrollbar { display: none; }
html.ed-app body { -webkit-user-select: none; user-select: none; }
html.ed-app input, html.ed-app textarea, html.ed-app [contenteditable] { -webkit-user-select: text; user-select: text; }
html.ed-app img, html.ed-app a { -webkit-user-drag: none; }`;
let suppressClick = false;

/** Prepara um documento do celular para o modo app (cursor de dedo, arrastar rola, onda no toque). */
function appify(d, w) {
  if (d.documentElement.dataset.edApp) return;
  d.documentElement.dataset.edApp = '1';
  const style = d.createElement('style');
  style.textContent = APP_CSS;
  d.head.appendChild(style);
  d.documentElement.classList.toggle('ed-app', appMode);
  // Arrastar rola como no celular (2026-12-16, melhorado): sem a rolagem suave do site durante o arraste
  // (scroll-behavior: auto), o arraste segue mesmo com o mouse fora do celular (pointer capture) e, ao soltar,
  // a página continua com o embalo do gesto e vai parando (atrito por tempo, como no Android).
  let start = null;
  let dragging = false;
  let samples = [];
  let inertia = 0;
  const jump = (y) => w.scrollTo({ top: y, behavior: 'instant' });
  const stop = () => { cancelAnimationFrame(inertia); inertia = 0; };
  d.addEventListener('pointerdown', (e) => {
    if (!appMode || e.pointerType !== 'mouse' || e.button !== 0) return;
    stop();
    tapRipple(e.clientX, e.clientY);
    if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    start = { y: e.clientY, scroll: w.scrollY };
    dragging = false;
    samples = [{ y: e.clientY, t: e.timeStamp }];
  }, true);
  d.addEventListener('pointermove', (e) => {
    if (!start) return;
    if (!(e.buttons & 1)) { end(e); return; } // soltou fora do celular
    const dy = e.clientY - start.y;
    if (!dragging && Math.abs(dy) > 6) {
      dragging = true;
      start.y = e.clientY; // começa sem pulo
      start.scroll = w.scrollY;
      try { d.documentElement.setPointerCapture(e.pointerId); } catch { /* sem captura: segue dentro do celular */ }
      d.getSelection?.()?.removeAllRanges();
    }
    if (!dragging) return;
    e.preventDefault();
    jump(start.scroll - (e.clientY - start.y));
    samples.push({ y: e.clientY, t: e.timeStamp });
    while (samples.length > 2 && e.timeStamp - samples[0].t > 100) samples.shift(); // só os últimos 100 ms
  }, true);
  const end = (e) => {
    if (!start) return;
    start = null;
    if (!dragging) return;
    suppressClick = true; // arrastou: não é um toque
    setTimeout(() => { suppressClick = false; }, 0);
    try { d.documentElement.releasePointerCapture(e.pointerId); } catch { /* já solta */ }
    const a = samples[0];
    const b = samples[samples.length - 1];
    let v = b && a && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0; // px/ms (positivo = dedo descendo)
    if (e.timeStamp - (b?.t ?? 0) > 60) v = 0; // parou antes de soltar: sem embalo
    v = Math.max(-6, Math.min(6, v));
    let y = w.scrollY;
    let last = performance.now();
    const max = () => d.documentElement.scrollHeight - w.innerHeight;
    const step = (now) => {
      const dt = Math.min(32, now - last);
      last = now;
      y = Math.max(0, Math.min(max(), y - v * dt));
      jump(y);
      v *= Math.pow(0.996, dt); // atrito
      if (Math.abs(v) > 0.02 && y > 0 && y < max()) inertia = requestAnimationFrame(step);
    };
    if (Math.abs(v) > 0.1) inertia = requestAnimationFrame(step);
  };
  d.addEventListener('pointerup', end, true);
  d.addEventListener('pointercancel', end, true);
  d.addEventListener('dragstart', (e) => { if (appMode) e.preventDefault(); }, true);
  d.addEventListener('wheel', stop, { passive: true });
}

/** Onda do toque (fica no popup, por cima do iframe). */
function tapRipple(x, y) {
  const screen = box?.querySelector('.ed-phone__screen');
  if (!screen) return;
  const f = frame.getBoundingClientRect();
  const s = screen.getBoundingClientRect();
  const dot = document.createElement('span');
  dot.className = 'ed-phone__tap';
  dot.style.left = `${f.left - s.left + x}px`;
  dot.style.top = `${f.top - s.top + y}px`;
  screen.appendChild(dot);
  setTimeout(() => dot.remove(), 500);
}

// ---------- barra de status do Android
const isDark = (hex) => {
  const m = /^#?([\da-f]{6})$/i.exec(hex ?? '');
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 150;
};
function paintStatus() {
  const bar = box?.querySelector('.ed-phone__status');
  if (!bar) return;
  const color = doc()?.querySelector('meta[name="theme-color"]')?.content
    || document.querySelector('meta[name="theme-color"]')?.content || '#ffffff';
  bar.style.background = color;
  bar.classList.toggle('is-light', isDark(color));
  bar.querySelector('.ed-phone__time').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
const STATUS_HTML = '<div class="ed-phone__status" aria-hidden="true"><span class="ed-phone__time"></span><span class="ed-phone__sys">'
  // sinal
  + '<svg viewBox="0 0 16 16" width="15" height="15"><path fill="currentColor" d="M14 2v12h-2.5V2zM10 5.5V14H7.5V5.5zM6 9v5H3.5V9zM2 11.5V14H0v-2.5z"/></svg>'
  // Wi-Fi
  + '<svg viewBox="0 0 16 16" width="15" height="15"><path fill="currentColor" d="M8 13.5 0 4.2A12.3 12.3 0 0 1 8 1.5a12.3 12.3 0 0 1 8 2.7z"/></svg>'
  // bateria
  + '<span class="ed-phone__battery"><svg viewBox="0 0 26 13" width="24" height="12"><rect x=".75" y=".75" width="21.5" height="11.5" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="2.5" y="2.5" width="15" height="8" rx="1.5" fill="currentColor"/><path fill="currentColor" d="M23.5 4.5h1a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-1z"/></svg>78%</span>'
  + '</span></div>';
const NAV_HTML = '<div class="ed-phone__nav">'
  + '<button type="button" class="ed-phone__navbtn" data-nav="back" title="Voltar" aria-label="Voltar"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M17 4v16L5 12z"/></svg></button>'
  + '<button type="button" class="ed-phone__navbtn" data-nav="home" title="Página inicial do site" aria-label="Página inicial do site"><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>'
  + '<button type="button" class="ed-phone__navbtn" data-nav="editor" title="Página aberta no editor" aria-label="Página aberta no editor"><svg viewBox="0 0 24 24" width="18" height="18"><rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>'
  + '</div>';
function onNav(e) {
  const btn = e.target.closest('[data-nav]');
  if (!btn || !frame) return;
  const what = btn.dataset.nav;
  if (what === 'back') {
    if (!navStack.length) return;
    const prev = navStack.pop();
    if (prev === null) showMirror();
    else phoneGo(prev, false);
  } else if (what === 'home') {
    phoneGo('/');
  } else if (current !== null) {
    navStack.push(current);
    showMirror();
  } else {
    frame.contentWindow.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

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
  // Item de uma lista (2026-12-20): como no Desktop, abre a aba da lista com o item tocado aberto
  const item = region.hasAttribute('data-ed-text') ? null : itemFromClick(target, region);
  selectHandler(`${root.dataset.edComponent}:${region.dataset.edType}`, item?.list);
  if (item) requestItem(item.list, item.index);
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
  if (appMode && suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; return; }
  if (!appMode) selectFromPhone(e.target);
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  e.preventDefault();
  // Modo app: outra página abre de verdade no celular (âncoras e tel:/mailto: seguem a regra de baixo)
  const raw = a.getAttribute('href') ?? '';
  if (appMode && !raw.startsWith('#') && !/^(tel|mailto|sms|whatsapp):/i.test(raw) && new URL(a.href).origin === location.origin
    && !samePage(new URL(a.href))) {
    d0CloseMenu();
    phoneGo(a.href);
    return;
  }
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

/** Fecha o menu ☰ do espelho (tocou num link). */
function d0CloseMenu() {
  doc()?.querySelectorAll('.site-header.is-open').forEach((hdr) => {
    hdr.classList.remove('is-open');
    hdr.querySelector('.site-header__toggle')?.setAttribute('aria-expanded', 'false');
  });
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
  if (current !== null || pending) return; // modo app numa página de verdade (ou carregando): nada a espelhar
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
  appify(d, frame.contentWindow);
  lastBlock = -1;
  scriptsRan = false;
  render();
  paintStatus();
}

/** O simulador está aberto? (.ed-status: o ícone do celular abre/fecha) */
export const isMobilePreviewOpen = () => Boolean(box);

export function closeMobilePreview() {
  ['click', 'input', 'change'].forEach((t) => document.removeEventListener(t, onInteract, true));
  clearTimeout(realignTimer);
  stopCookies?.();
  stopCookies = null;
  observer?.disconnect();
  observer = null;
  clearInterval(clock);
  current = null;
  navStack = [];
  pending = null;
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
    + '</button></span></div><div class="ed-phone__screen">' + STATUS_HTML
    + '<iframe class="ed-phone__frame" title="Página no celular"></iframe>' + NAV_HTML + '</div>';
  box.classList.toggle('ed-phone--app', appMode);
  document.body.appendChild(box);
  frame = box.querySelector('iframe');
  frame.addEventListener('load', onFrameLoad);
  box.querySelector('.ed-phone__nav').addEventListener('click', onNav);
  clock = setInterval(paintStatus, 30000);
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
