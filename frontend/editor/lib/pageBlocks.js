/**
 * Blocos de cada página (mesma lista de HomeSchema::BLOCKS / AboutPageSchema::BLOCKS no PHP):
 * ordem e liga/desliga ficam em draft[página].blocks = { order, hidden }.
 * O footer é global (um conteúdo só), mas cada página decide se o mostra: draft.footer.hiddenOn.
 *  h1: o bloco tem o título principal da página (aviso de SEO se for desativado)
 */
export const PAGE_BLOCKS = {
  home: {
    banner: { name: 'Banner', h1: true },
    services: { name: 'Serviços' },
    about: { name: 'Sobre' },
    projects: { name: 'Projetos' },
    testimonials: { name: 'Depoimentos' },
  },
  about: {
    hero: { name: 'Topo da página', h1: true },
    story: { name: 'Nossa história' },
    values: { name: 'Missão, visão e valores' },
    process: { name: 'Como trabalhamos' },
    team: { name: 'Equipe' },
  },
  services: {
    hero: { name: 'Topo da página', h1: true },
    list: { name: 'Serviços em detalhe' },
    why: { name: 'Por que nos escolher' },
    areas: { name: 'Áreas atendidas' },
    faq: { name: 'Perguntas frequentes' },
  },
  contact: {
    hero: { name: 'Topo da página', h1: true },
    form: { name: 'Formulário de contato' },
  },
  // Páginas novas do Gerenciamento de páginas (CustomPageSchema)
  page: {
    hero: { name: 'Topo da página', h1: true },
  },
};

/**
 * Nome de exibição de um .site-block (2026-12-14): sempre o Nome do bloco (Config ⚙), sem o "#" e com a primeira
 * letra maiúscula; sem nome salvo, o id do bloco (story → "Story"). Os nomes fixos ("Nossa história"...) não aparecem.
 * Banner, Topo da página e Footer não são .site-block (não têm blockName): ficam com o nome fixo (fallback).
 */
// Blocos de nome opcional (Topo da página, 2026-12-14): sem nome (ou vazio), fica o nome fixo
const OPTIONAL_NAME = ['hero'];

export function blockDisplayName(site, page, id, fallback) {
  const raw = site?.[page]?.[id]?.blockName;
  if (raw === undefined) return fallback;
  const typed = typeof raw === 'string' ? raw.trim().replace(/^[#/]+/, '') : '';
  if (!typed && OPTIONAL_NAME.includes(id)) return fallback;
  const name = typed || id;
  return name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1);
}

/** Componente da página aberta (home, about...). */
export const pageOf = (site) => Object.keys(site ?? {}).find((k) => PAGE_BLOCKS[k]);

/** O bloco (ou 'footer') está ativo nesta página? */
export function isBlockOn(site, page, id, path) {
  if (id === 'footer') return !(site.footer?.hiddenOn ?? []).includes(path);
  return !(site[page]?.blocks?.hidden ?? []).includes(id);
}

/** Liga/desliga um bloco (ou o footer, só nesta página). */
export function setBlockOn(site, updateIn, page, id, on, path) {
  if (id === 'footer') {
    const list = site.footer.hiddenOn ?? [];
    updateIn('footer')('hiddenOn', on ? list.filter((p) => p !== path) : [...list, path]);
    return;
  }
  const hidden = site[page].blocks.hidden;
  updateIn(page)('blocks.hidden', on ? hidden.filter((b) => b !== id) : [...hidden, id]);
}

/** A página ficou sem o bloco do título principal (h1)? */
export function missingH1(site, page) {
  const h1 = Object.entries(PAGE_BLOCKS[page] ?? {}).find(([, b]) => b.h1)?.[0];
  return Boolean(h1) && !isBlockOn(site, page, h1);
}
