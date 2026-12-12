import { HEADER_PANELS, headerRegionOf } from './header.js';
import { HOME_PANELS, homeRegionOf } from './home/index.js';
import { ABOUT_PANELS, aboutRegionOf } from './about/index.js';
import { FOOTER_PANELS, footerRegionOf } from './footer.js';
import { SERVICES_PANELS, servicesRegionOf } from './services/index.js';
import { CONTACT_PANELS, contactRegionOf } from './contact/index.js';
import { SITE_PANELS, siteRegionOf } from './site.js';
import { COOKIES_PANELS, cookiesRegionOf } from './cookies.js';
import { parseSel } from '../lib/headerDom.js';
import { CssPadrao } from '../ui/CssField.jsx';
import BlockBoxPanel from './BlockBoxPanel.jsx';
import { ABOUT_BG } from './home/BannerBgPanels.jsx';
import { BANNER_BG, blockStyleTab } from './home/blockStyle.js';
import BannerCtaModelsPanel from './home/BannerCtaModelsPanel.jsx';
import { BlockButtonPanel, BlockButtonStylePanel } from './home/parts.jsx';
import { blockCss } from './home/index.js';
import { ContainerAlignPanel, ContainerCssPanel, ContainerMobilePositionPanel, ContainerPositionPanel } from './ContainerPanels.jsx';

/**
 * Registro das janelas de edição (.window_edit), por componente da página:
 *   PANELS[componente][data-ed-type] => janela
 * Padrão para todo elemento:
 *  - title:      nome do elemento (topo da janela)
 *  - tabs:       abas mãe (.abas_mae) — primeiro o conteúdo/"Elementos";
 *                "Estilo" é SEMPRE a última aba mãe, em qualquer janela
 *  - children:   abas filhas (.abas_filhos) da aba mãe; cada uma abre um painel
 *  - device:     quando a aba filha é exclusiva de 'desktop' ou 'mobile'
 *  - errorPrefixes: campos do servidor que pertencem à aba (marca a aba com erro)
 *  - errorPrefixesByDevice: campos próprios de um dispositivo numa aba compartilhada
 *  - defaultTab: aba mãe aberta ao selecionar o elemento
 * Para tornar uma nova área editável: marque o HTML (data-ed-type) e registre aqui.
 */
export const PANELS = {
  header: HEADER_PANELS,
  home: HOME_PANELS,
  about: ABOUT_PANELS,
  services: SERVICES_PANELS,
  contact: CONTACT_PANELS,
  site: SITE_PANELS,
  footer: FOOTER_PANELS,
  cookies: COOKIES_PANELS,
};

/** Janela do .container-element de um bloco: Posição (grades) | Alinhamento | Estilo. */
const GRIDS = [['g1', '1x1', '1x1'], ['g2', '2x2', '2x2'], ['g4', '4 x 4', '4x4'], ['g5', '5 x 5', '5x5'], ['g8', '8 x 8', '8x8'], ['g10', '10 x 10', '10x10']];
const STD_BLOCKS = ['banner', 'about'];
const containerWindow = (block, blockTitle) => {
  const err = [`blocks.container.${block}`];
  const banner = block === 'banner';
  // Padrão novo (Banner e Sobre, 2026-12-07): título "Container", sem a grade 8 x 8, Alinhamento de Texto na Posição
  const std = STD_BLOCKS.includes(block);
  const positionTabs = banner ? [{
    id: 'position', label: 'Posicionamento', Component: ContainerPositionPanel, props: { block, withAlign: true }, device: 'desktop',
  }] : GRIDS.filter(([id]) => !(std && id === 'g8')).map(([id, label, grid]) => ({
    id, label, Component: ContainerPositionPanel, props: { block, grid, withAlign: std },
  }));
  if (block === 'banner') {
    positionTabs.push({
      id: 'mobile', label: 'Posicionamento', Component: ContainerMobilePositionPanel, props: { block, withAlign: banner }, device: 'mobile',
    });
  }
  return {
    title: std ? 'Container' : `Container (${blockTitle})`,
    defaultTab: 'position',
    tabs: [
      { id: 'position', label: 'Posição', children: positionTabs },
      // Banner (2026-12-07): o Alinhamento de Texto fica dentro da Posição, logo abaixo dela
      ...(std ? [] : [{ id: 'align', label: 'Alinhamento', children: [{ id: 'inner', label: 'Interno', Component: ContainerAlignPanel, props: { block }, errorPrefixes: [] }] }]),
      { id: 'style', label: 'Estilo', children: [{ id: 'css', label: std ? 'CSS' : 'CSS personalizado', Component: ContainerCssPanel, props: { block }, errorPrefixes: err }] },
    ],
  };
};
for (const comp of ['home', 'about', 'services', 'contact']) {
  Object.entries(PANELS[comp]).forEach(([type, def]) => {
    if (def?.container) PANELS[comp][`${type}-container`] = containerWindow(type, def.title);
  });
}

// Banner da home (2026-12-07): mesmas regras do Header — abas na ordem definida, aba filha única como nome,
// aba mãe única oculta; cada elemento abre dentro da janela do Banner e o X volta para a lista de Elementos.
{
  const banner = PANELS.home.banner;
  const elements = banner.tabs.find((t) => t.id === 'elements');
  elements.children = elements.children.map((c) => ({ ...c, label: 'Elementos do banner' }));
  // Estilo: componente "Estilo" de bloco (o mesmo do Sobre)
  banner.tabs = banner.tabs.map((t) => (t.id !== 'style' ? t : blockStyleTab({
    block: 'banner', bg: BANNER_BG, css: { scope: 'banner', label: 'no bloco inteiro', FieldComponent: CssPadrao },
  })));
  const title = PANELS.home['banner-title'];
  const subtitle = PANELS.home['banner-subtitle'];
  for (const [type, def] of Object.entries(PANELS.home)) {
    if (type !== 'banner' && !type.startsWith('banner-')) continue;
    def.keepOrder = true;
    def.plainSingle = true;
    if (type !== 'banner') def.parent = 'banner';
  }
  const inContainer = (member) => (home) => (home?.blocks?.container?.banner?.members ?? []).includes(member) ? 'banner-container' : 'banner';
  const btn = PANELS.home['banner-button'];
  btn.parent = inContainer('button');

  title.parent = inContainer('title');
  subtitle.parent = inContainer('subtitle');

  // ---------- Sobre (2026-12-07): o mesmo padrão do Banner ----------
  // Elementos | Estilo: componente "Estilo" de bloco (blockStyle.js), com a Altura do bloco só do Sobre.
  // A aba Bloco e o Layout saíram do editor (os valores salvos continuam no site).
  const about = PANELS.home.about;
  about.tabs = about.tabs.filter((t) => t.id !== 'block').map((t) => (t.id !== 'style' ? t : blockStyleTab({
    block: 'about', bg: ABOUT_BG, css: { scope: 'about', label: 'no bloco inteiro' },
    // Altura do bloco (2026-12-08): altura mínima em % da tela (vh); o conteúdo e a imagem acompanham
    extras: [{ id: 'height', label: 'Altura do bloco', Component: BlockBoxPanel, props: { which: 'height', block: 'about' }, errorPrefixes: ['blocks.box.about'] }],
  })));
  const aboutEls = about.tabs.find((t) => t.id === 'elements');
  aboutEls.children = aboutEls.children.map((c) => ({ ...c, label: 'Elementos do bloco' }));
  for (const [type, def] of Object.entries(PANELS.home)) {
    if (type !== 'about' && !type.startsWith('about-')) continue;
    def.keepOrder = true;
    def.plainSingle = true;
    if (type !== 'about') def.parent = 'about';
  }
  const inAbout = (member) => (home) => (home?.blocks?.container?.about?.members ?? []).includes(member) ? 'about-container' : 'about';
  PANELS.home['about-title'].parent = inAbout('title');
  PANELS.home['about-text'].parent = inAbout('text');
  PANELS.home['about-stats'].parent = inAbout('stats');
  PANELS.home['about-button'].parent = inAbout('button');
  const aStats = PANELS.home['about-stats'];
  aStats.tabs = aStats.tabs.map((t) => (t.id === 'style' ? { ...t, children: t.children.map((c) => (c.id === 'css' ? { ...c, label: 'CSS' } : c)) } : t));
}

// Guias de navegação em todas as janelas (2026-12-08): como no Header, no Banner e no Sobre,
// cada elemento abre "dentro" do seu bloco (ex.: Equipe › Título; Footer › Botão): o caminho
// aparece no topo da .window_edit e o X volta para o bloco. Mãe = o tipo mais longo que prefixa o
// tipo do elemento ("values-items" → "values"). Quem já tem mãe (Header, Banner, Sobre, Cookies) fica como está.
for (const comp of ['home', 'about', 'services', 'contact', 'footer', 'site']) {
  const panels = PANELS[comp];
  for (const [type, def] of Object.entries(panels)) {
    if (!def || def.parent) continue;
    const parts = type.split('-');
    for (let n = parts.length - 1; n > 0; n--) {
      const parent = parts.slice(0, n).join('-');
      if (panels[parent]) { def.parent = parent; break; }
    }
  }
}

const REGION_OF = {
  header: headerRegionOf,
  home: homeRegionOf,
  about: aboutRegionOf,
  services: servicesRegionOf,
  contact: contactRegionOf,
  site: siteRegionOf,
  footer: footerRegionOf,
  cookies: cookiesRegionOf,
};

export const hasErrorIn = (errors, prefixes = []) =>
  Object.keys(errors).some((k) => prefixes.some((p) => p instanceof RegExp ? p.test(k) : k === p || k.startsWith(p + '.')));

export function errorDevicesFor(child, errors) {
  return Object.keys(child.errorPrefixesByDevice ?? {})
    .filter((device) => hasErrorIn(errors, child.errorPrefixesByDevice[device]));
}

/** Janela de uma seleção ("componente:tipo"). */
export function panelOf(key) {
  const { component, type } = parseSel(key);
  return PANELS[component]?.[type] ?? null;
}

/** Seleção da janela "mãe" (def.parent: ex. Header › Logotipo volta para o Header), ou null. */
// def.parent: tipo da janela mãe, ou (site) => tipo (ex.: Título dentro do Container volta para o Container).
export function parentKeyOf(key, site = null) {
  const def = panelOf(key);
  const { component } = parseSel(key);
  const parent = typeof def?.parent === 'function' ? def.parent(site?.[component] ?? null, site) : def?.parent;
  if (!parent) return null;
  return parent.includes(':') ? parent : `${component}:${parent}`; // "home:banner" = janela de outro componente
}
export const parentOf = (key, site = null) => { const p = parentKeyOf(key, site); return p ? panelOf(p) : null; };
/** Caminho de navegação até a janela: [{ key, title }] (ex.: Banner, Container), ou null. */
export function parentTrail(key, site = null) {
  const trail = [];
  for (let k = parentKeyOf(key, site); k && trail.length < 5; k = parentKeyOf(k, site)) trail.unshift({ key: k, title: panelOf(k)?.title });
  return trail.length ? trail : null;
}

/** Abas filhas compartilhadas ou próprias do dispositivo selecionado. */
export function childrenForDevice(tab, device) {
  return tab.children.filter((child) => !child.device || child.device === device);
}

export function deviceChildId(tab, device, currentId) {
  const children = childrenForDevice(tab, device);
  return (children.find((child) => child.device === device)
    ?? children.find((child) => child.id === currentId)
    ?? children[0])?.id ?? null;
}

/**
 * Onde a janela abre ao selecionar um elemento: na primeira aba com erro;
 * senão na aba padrão do elemento para o dispositivo atual.
 */
/** prefer: { tab, child } da janela anterior — se a nova tiver a mesma aba mãe (e filha), abre nela (2026-12-08). */
export function initialView(selected, allErrors, device, prefer = null) {
  const def = panelOf(selected);
  if (!def) return { selected, tab: null, child: null };
  const errors = allErrors[parseSel(selected).component] ?? {};
  for (const tab of def.tabs) {
    for (const child of tab.children) {
      const devices = errorDevicesFor(child, errors);
      if (devices.length || hasErrorIn(errors, child.errorPrefixes)) {
        const errorDevice = devices.includes(device) ? device : devices[0];
        return { selected, tab: tab.id, child: child.id, device: child.device ?? errorDevice ?? device };
      }
    }
  }
  // Mesma aba mãe da janela anterior (ex.: Estilo do Sobre → Estilo do Banner), e a mesma aba filha se existir
  const same = prefer?.tab ? def.tabs.find((t) => t.id === prefer.tab) : null;
  if (same) {
    const kids = childrenForDevice(same, device);
    const child = kids.find((c) => c.id === prefer.child) ?? null;
    return { selected, tab: same.id, child: child ? child.id : deviceChildId(same, device) };
  }
  const tab = def.tabs.find((t) => t.id === def.defaultTab) ?? def.tabs[0];
  return { selected, tab: tab.id, child: deviceChildId(tab, device) };
}

/** Em qual elemento (data-ed-type) de um componente um campo/erro pertence. */
export function regionOfError(component, key) {
  const cel = /^blocks\.container\.([a-z]+)/.exec(key);
  if (cel) return `${cel[1]}-container`;
  const color = /^([^.]+)\.textColors\.([^.]+)\./.exec(key);
  return REGION_OF[component]?.(color ? `${color[1]}.${color[2]}` : key) ?? null;
}
