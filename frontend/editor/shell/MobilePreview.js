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
const EDITOR_ONLY = '#ed-root, .ed-phone, .ed-rail, .ed-rail-notice, .window_edit, .ed-guides, .ed-center-guide, .ed-drag, .inspector_code-wrap, .ed-dock, .ed-uploading, script[type="application/json"]';

let box = null;
let frame = null;
let observer = null;
let timer = 0;

function siteMarkup() {
  const body = document.body.cloneNode(true);
  body.querySelectorAll(EDITOR_ONLY).forEach((n) => n.remove());
  // Aviso de cookies desligado (o editor mostra uma prévia; os visitantes não veem): fora do celular
  body.querySelector('#cc .cc__off')?.closest('#cc')?.remove();
  body.querySelectorAll('[contenteditable]').forEach((n) => n.removeAttribute('contenteditable'));
  body.querySelectorAll('.ed-is-selected').forEach((n) => n.classList.remove('ed-is-selected'));
  // Scripts do site (ex.: menu ☰) voltam a rodar na prévia; os do editor (módulos) não.
  const scripts = [...body.querySelectorAll('script')].filter((s) => !s.src && s.type !== 'module').map((s) => s.textContent);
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
  d.body.className = className;
  d.body.innerHTML = html;
  for (const code of scripts) {
    const s = d.createElement('script');
    s.textContent = code;
    d.body.appendChild(s);
  }
  w.scrollTo(0, scrollY);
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
  render();
}

/** Arrastar o popup pela barra de cima. */
function draggable(handle) {
  handle.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    e.preventDefault();
    const r = box.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    handle.setPointerCapture(e.pointerId);
    box.classList.add('is-dragging');
    const move = (ev) => {
      const x = Math.max(0, Math.min(innerWidth - r.width, ev.clientX - dx));
      const y = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy));
      Object.assign(box.style, { left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto' });
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      box.classList.remove('is-dragging');
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up, { once: true });
  });
}

export function closeMobilePreview() {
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
    + '<button type="button" class="ed-phone__close" title="Fechar a prévia do celular" aria-label="Fechar a prévia do celular">'
    + '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    + '</button></div><div class="ed-phone__screen"><iframe class="ed-phone__frame" title="Página no celular"></iframe></div>';
  document.body.appendChild(box);
  frame = box.querySelector('iframe');
  box.querySelector('.ed-phone__close').addEventListener('click', closeMobilePreview);
  draggable(box.querySelector('.ed-phone__bar'));
  prepare();
  observer = new MutationObserver((records) => {
    // mudanças dentro do próprio popup não contam
    if (records.every((r) => box?.contains(r.target))) return;
    clearTimeout(timer);
    timer = setTimeout(render, 250); // junta várias mudanças seguidas numa atualização só
  });
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
}
