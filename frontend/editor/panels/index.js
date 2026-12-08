import { HEADER_PANELS, headerRegionOf } from './header.js';
import { HOME_PANELS, homeRegionOf } from './home/index.js';
import { ABOUT_PANELS, aboutRegionOf } from './about/index.js';
import { FOOTER_PANELS, footerRegionOf } from './footer.js';
import { SERVICES_PANELS, servicesRegionOf } from './services/index.js';
import { CONTACT_PANELS, contactRegionOf } from './contact/index.js';
import { SITE_PANELS, siteRegionOf } from './site.js';
import { COOKIES_PANELS, cookiesRegionOf } from './cookies.js';
import { parseSel } from '../lib/headerDom.js';
import BannerTitlePanel from './home/BannerTitlePanel.jsx';
import BlockBoxPanel from './BlockBoxPanel.jsx';
import { ABOUT_BG, BannerBgColorPanel, BannerBgImagePanel } from './home/BannerBgPanels.jsx';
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
  const positionTabs = GRIDS.filter(([id]) => !(std && id === 'g8')).map(([id, label, grid]) => ({
    id, label, Component: ContainerPositionPanel, props: { block, grid, withAlign: std },
    device: block === 'banner' ? 'desktop' : undefined,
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
  const style = banner.tabs.find((t) => t.id === 'style');
  style.children = style.children.map((c) => (c.id === 'css' ? { ...c, label: 'CSS' } : c));
  // Título (2026-12-07): Texto + Espessura da letra + Tamanho da fonte numa aba só; Cores no padrão;
  // Estilo só com CSS (o Tamanho saiu de lá: estava duplicado). Dentro do Container: Banner › Container › Título.
  // Subtítulo (2026-12-07): a mesma ideia do Título.
  const textTabs = (def, which, field, block = 'banner') => {
    def.tabs = def.tabs.map((t) => {
      if (t.id === 'content') {
        return { ...t, children: [{
          id: 'text', label: 'Texto', Component: BannerTitlePanel, props: { which },
          errorPrefixes: [`${block}.${field}`, `${block}.${field}Weight`, `${block}.${field}Size`, `${block}.${field}Width`],
        }] };
      }
      if (t.id === 'style') return { ...t, children: t.children.filter((c) => c.id !== 'size').map((c) => (c.id === 'css' ? { ...c, label: 'CSS' } : c)) };
      return t;
    });
  };
  const title = PANELS.home['banner-title'];
  const subtitle = PANELS.home['banner-subtitle'];
  textTabs(title, 'title', 'title');
  textTabs(subtitle, 'subtitle', 'subtitle');
  for (const [type, def] of Object.entries(PANELS.home)) {
    if (type !== 'banner' && !type.startsWith('banner-')) continue;
    def.keepOrder = true;
    def.plainSingle = true;
    if (type !== 'banner') def.parent = 'banner';
  }
  const inContainer = (member) => (home) => (home?.blocks?.container?.banner?.members ?? []).includes(member) ? 'banner-container' : 'banner';
  // Botão CTA do banner (2026-12-07): igual ao Botão CTA do header — Botão de ação | Estilo (Cores | Bordas |
  // Largura e Texto | CSS) | Modelos (os mesmos 10 modelos).
  const ctaWindow = (def, block, bgPath, where) => {
    const btnStyle = { path: `${block}.buttonStyle`, bgPath, previewKey: `${block}-button`, noun: `O botão ${where}`, pair: true };
    const css = def.tabs.find((t) => t.id === 'style').children.find((c) => c.id === 'css');
    const s = `${block}.buttonStyle`;
    def.title = 'Botão CTA';
    def.tabs = [
      {
        id: 'content', label: 'Botão de ação',
        children: [{ id: 'link', label: 'Texto e link', Component: BlockButtonPanel, props: { path: `${block}.button`, where, hideToggle: true }, errorPrefixes: [`${block}.button`] }],
      },
      {
        id: 'style', label: 'Estilo',
        children: [
          { id: 'colors', label: 'Cores', Component: BlockButtonStylePanel, props: { ...btnStyle, section: 'colors' },
            errorPrefixes: [`${s}.normal.bg`, `${s}.normal.color`, `${s}.hover.bg`, `${s}.hover.color`] },
          { id: 'borders', label: 'Bordas', Component: BlockButtonStylePanel, props: { ...btnStyle, section: 'borders' },
            errorPrefixes: [`${s}.normal.border`, `${s}.hover.border`, `${s}.radius`] },
          { id: 'size', label: 'Largura e Texto', Component: BlockButtonStylePanel, props: { ...btnStyle, section: 'size' },
            errorPrefixes: [`${s}.width`, `${s}.fontSize`, `${s}.transform`] },
          { ...css, label: 'CSS' },
        ],
      },
      { id: 'models', label: 'Modelos', children: [{ id: 'pick', label: 'Escolher modelo', Component: BannerCtaModelsPanel, props: { block, bgPath }, errorPrefixes: [] }] },
    ];
  };
  const btn = PANELS.home['banner-button'];
  ctaWindow(btn, 'banner', 'banner.background.color', 'do banner');
  btn.parent = inContainer('button');

  // Imagem do Banner (2026-12-07): sem a grade 8 x 8; Estilo › CSS (escopo image em HomeSchema::SCOPES)
  const img = PANELS.home['banner-image'];
  img.tabs = [
    ...img.tabs.map((t) => (t.id === 'position' ? { ...t, children: t.children.filter((c) => c.id !== 'g8') } : t)),
    { id: 'style', label: 'Estilo', children: [{ ...blockCss('banner', 'image', 'na imagem do banner'), label: 'CSS' }] },
  ];
  const imgUpload = img.tabs[0].children.find((c) => c.id === 'upload');
  imgUpload.errorPrefixes = [...imgUpload.errorPrefixes, 'banner.imageScale'];
  title.parent = inContainer('title');
  subtitle.parent = inContainer('subtitle');

  // ---------- Sobre (2026-12-07): o mesmo padrão do Banner ----------
  // Elementos | Estilo (2026-12-07): o Estilo é uma cópia do Banner — Imagem de fundo | Cor de fundo | CSS.
  // A aba Bloco e o Layout saíram do editor (os valores salvos continuam no site).
  const about = PANELS.home.about;
  const aboutCss = about.tabs.find((t) => t.id === 'style').children.find((c) => c.id === 'css');
  about.tabs = about.tabs.filter((t) => t.id !== 'block').map((t) => (t.id !== 'style' ? t : {
    ...t,
    children: [
      {
        id: 'image', label: 'Imagem de fundo', Component: BannerBgImagePanel, props: { cfg: ABOUT_BG },
        errorPrefixesByDevice: { desktop: ['about.bg.image', 'about.bg.focus'], mobile: ['about.bg.imageMobile', 'about.bg.focusMobile'] },
      },
      // Altura do bloco (2026-12-08): altura mínima em % da tela (vh); o conteúdo e a imagem acompanham
      { id: 'height', label: 'Altura do bloco', Component: BlockBoxPanel, props: { which: 'height', block: 'about' }, errorPrefixes: ['blocks.box.about'] },
      { id: 'color', label: 'Cor de fundo', Component: BannerBgColorPanel, props: { cfg: ABOUT_BG }, errorPrefixes: ['about.background', 'about.bg.overlay'] },
      { ...aboutCss, label: 'CSS' },
    ],
  }));
  const aboutEls = about.tabs.find((t) => t.id === 'elements');
  aboutEls.children = aboutEls.children.map((c) => ({ ...c, label: 'Elementos do bloco' }));
  for (const [type, def] of Object.entries(PANELS.home)) {
    if (type !== 'about' && !type.startsWith('about-')) continue;
    def.keepOrder = true;
    def.plainSingle = true;
    if (type !== 'about') def.parent = 'about';
  }
  const inAbout = (member) => (home) => (home?.blocks?.container?.about?.members ?? []).includes(member) ? 'about-container' : 'about';
  textTabs(PANELS.home['about-title'], 'aboutTitle', 'title', 'about');
  textTabs(PANELS.home['about-text'], 'aboutText', 'text', 'about');
  PANELS.home['about-title'].parent = inAbout('title');
  PANELS.home['about-text'].parent = inAbout('text');
  PANELS.home['about-stats'].parent = inAbout('stats');
  ctaWindow(PANELS.home['about-button'], 'about', 'about.background', 'do bloco Sobre');
  PANELS.home['about-button'].parent = inAbout('button');
  // Imagem (2026-12-08): clone da Imagem do Banner — Imagem | Posição | Estilo (imagem solta no bloco)
  const aImg = PANELS.home['about-image'];
  const aboutImgCss = aImg.tabs.find((t) => t.id === 'style').children.find((c) => c.id === 'css');
  const bannerImg = PANELS.home['banner-image'];
  const withAbout = (c) => ({ ...c, props: { ...(c.props ?? {}), block: 'about' } });
  aImg.tabs = [
    {
      id: 'image', label: 'Imagem',
      children: [
        { ...withAbout(bannerImg.tabs[0].children.find((c) => c.id === 'upload')), props: { block: 'about', preset: 'block-image' }, errorPrefixes: ['about.image', 'about.imageAlt', 'about.imageScale'] },
        { ...withAbout(bannerImg.tabs[0].children.find((c) => c.id === 'mobile')), errorPrefixes: ['about.imageMobile'] },
      ],
    },
    { id: 'position', label: 'Posição', children: bannerImg.tabs.find((t) => t.id === 'position').children.map(withAbout) },
    { id: 'style', label: 'Estilo', children: [{ ...aboutImgCss, label: 'CSS', props: { ...aboutImgCss.props, scopeLabel: 'na imagem do Sobre' } }] },
  ];
  aImg.defaultTab = 'image';
  aImg.title = 'Imagem do Sobre';
  const aStats = PANELS.home['about-stats'];
  aStats.tabs = aStats.tabs.map((t) => (t.id === 'style' ? { ...t, children: t.children.map((c) => (c.id === 'css' ? { ...c, label: 'CSS' } : c)) } : t));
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
  const parent = typeof def?.parent === 'function' ? def.parent(site?.[component] ?? null) : def?.parent;
  return parent ? `${component}:${parent}` : null;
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
export function initialView(selected, allErrors, device) {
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
