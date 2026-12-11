/**
 * Troca o CSS da página sem recarregar (Desfazer/Refazer do Inspector Classes): espera o npm run dev
 * recompilar (o manifest do Vite muda) e põe o CSS novo no lugar — o do site (<style id="site-css">)
 * e o do editor (<link> em /build/). A janela de edição, o Inspector e o rascunho continuam como estão.
 */
const MANIFEST = '/build/.vite/manifest.json';

async function readManifest() {
  const res = await fetch(`${MANIFEST}?t=${Date.now()}`, { cache: 'no-store', credentials: 'same-origin' });
  if (!res.ok) throw new Error('manifest');
  return res.text();
}

/** Texto atual do manifest (chamar antes de mudar o arquivo, para saber quando a recompilação terminou). */
export function manifestSnapshot() {
  return readManifest().catch(() => '');
}

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

let generation = 0; // só a troca mais recente vale (uma anterior ainda esperando desiste)

export async function reloadCss(before, { timeout = 10000 } = {}) {
  const mine = ++generation;
  let raw = '';
  const until = Date.now() + timeout;
  // espera a recompilação (o manifest muda); sem npm run dev rodando, usa o que houver no fim do prazo
  do {
    await wait(300); // eslint-disable-line no-await-in-loop
    if (mine !== generation) return false;
    raw = await readManifest().catch(() => ''); // eslint-disable-line no-await-in-loop
  } while ((!raw || raw === before) && Date.now() < until);
  if (!raw || mine !== generation) return false;
  const manifest = JSON.parse(raw);

  // CSS do site (inline no <head>)
  const site = manifest['frontend/site/site.css']?.file;
  const style = document.getElementById('site-css');
  if (site && style) {
    const res = await fetch(`/build/${site}`, { cache: 'no-store' });
    if (res.ok) style.textContent = await res.text();
  }

  // CSS do editor (<link>): carrega o novo antes de tirar o antigo (sem piscar)
  const files = new Set();
  const collect = (key, seen = new Set()) => {
    if (seen.has(key) || !manifest[key]) return;
    seen.add(key);
    (manifest[key].css ?? []).forEach((f) => files.add(`/build/${f}`));
    (manifest[key].imports ?? []).forEach((k) => collect(k, seen));
  };
  collect('frontend/editor/main.jsx');
  const old = [...document.querySelectorAll('link[rel="stylesheet"][href^="/build/"]')];
  const have = new Set(old.map((l) => l.getAttribute('href')));
  await Promise.all([...files].filter((href) => !have.has(href)).map((href) => new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
  })));
  old.filter((l) => !files.has(l.getAttribute('href'))).forEach((l) => l.remove());
  return true;
}
