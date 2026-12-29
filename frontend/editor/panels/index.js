import { HEADER_PANELS, headerRegionOf } from './header.js';
import { HOME_PANELS, homeRegionOf } from './home/index.js';
import { ABOUT_PANELS, aboutRegionOf } from './about/index.js';
import { FOOTER_PANELS, footerRegionOf } from './footer.js';
import { SERVICES_PANELS, servicesRegionOf } from './services/index.js';
import { CONTACT_PANELS, contactRegionOf } from './contact/index.js';
import { SITE_PANELS, siteRegionOf } from './site.js';
import { COOKIES_PANELS, cookiesRegionOf } from './cookies.js';
import { parseSel } from '../lib/headerDom.js';
import { itemTextRegion } from './parts/ItemTextPanel.jsx';
import { ITEM_TEXTS } from './itemTexts.js';
import { CssPadrao } from '../ui/CssField.jsx';
import { BlockLayoutPanel } from './BlockBoxPanel.jsx';
import BlockConfigPanel from './BlockConfigPanel.jsx';
import { ABOUT_BG } from './home/BannerBgPanels.jsx';
import { BANNER_BG, blockStyleTab } from './home/blockStyle.js';
import { PAGE_BLOCKS, blockDisplayName } from '../lib/pageBlocks.js';
import { applyGlobals, globalRegionOf } from './globals.js';
import { GLOBAL_EXTRAS as ABOUT_EXTRAS } from './about/index.js';
import { ContainerAlignPanel, ContainerCssPanel, ContainerMobileAlignPanel, ContainerMobilePositionPanel, ContainerModelsPanel, ContainerPositionPanel } from './ContainerPanels.jsx';
import { BlockElementsPanel } from './home/parts.jsx';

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
  // Páginas novas do Gerenciamento de páginas (2026-12-18): só o Topo da página, o mesmo das outras páginas
  page: { hero: CONTACT_PANELS.hero, 'hero-nav': CONTACT_PANELS['hero-nav'] },
  site: SITE_PANELS,
  footer: FOOTER_PANELS,
  cookies: COOKIES_PANELS,
};

// Elementos GLOBAIS de cada bloco (2026-12-15; App\Content\BlockRegistry → globals.js): Título, Subtítulo, Botão CTA,
// Imagem absoluta, Imagem relativa e Epígrafe — linhas em Elementos, janelas, Container e "voltar". Os únicos ficam nos arquivos de cada componente.
applyGlobals(PANELS, undefined, ABOUT_EXTRAS);

/** Janela do .container-element de um bloco: Posição (grades) | Alinhamento | Estilo. */
const GRIDS = [['g1', '1x1', '1x1'], ['g2', '2x2', '2x2'], ['g4', '4 x 4', '4x4'], ['g5', '5 x 5', '5x5'], ['g8', '8 x 8', '8x8'], ['g10', '10 x 10', '10x10']];
const STD_BLOCKS = ['banner', 'about', 'hero', 'contact']; // contact = Footer (2026-12-14)
const AREA_HINT = 'Em cima, embaixo, à esquerda ou à direita: o container encosta na borda (0 px; em cima e embaixo, as do bloco; nos lados, a largura do conteúdo). No meio: centro do bloco. Use o ícone Mobile para outra posição no celular.';
const containerWindow = (block, blockTitle, comp) => {
  const err = [`blocks.container.${block}`];
  // Modelos (2026-12-15): à direita do Estilo, em todo Container
  const models = { id: 'models', label: 'Modelos', children: [{ id: 'pick', label: 'Escolher modelo', Component: ContainerModelsPanel, props: { block, comp }, errorPrefixes: [] }] };
  // Sobre (2026-12-12): Container idêntico ao do Banner (Posicionamento 5 × 3 + Mobile + Alinhamento)
  // Topo da página (2026-12-14): também o do Banner
  // Footer (2026-12-14): também o do Banner
  const banner = block === 'banner' || block === 'about' || block === 'hero' || block === 'contact';
  // Padrão novo (Banner e Sobre, 2026-12-07): título "Container", sem a grade 8 x 8, Alinhamento de Texto na Posição
  const std = STD_BLOCKS.includes(block);
  const positionTabs = banner ? [{
    id: 'position', label: 'Posicionamento', Component: ContainerPositionPanel, props: { block, withAlign: true }, device: 'desktop',
  }] : GRIDS.filter(([id]) => !(std && id === 'g8')).map(([id, label, grid]) => ({
    id, label, Component: ContainerPositionPanel, props: { block, grid, withAlign: std },
  }));
  if (banner) {
    positionTabs.push({
      id: 'mobile', label: 'Posicionamento', Component: ContainerMobilePositionPanel, props: { block, withAlign: banner, ...(block === 'about' ? { where: 'do bloco' } : block === 'hero' ? { where: 'do Topo da página' } : block === 'contact' ? { where: 'do Footer' } : {}) }, device: 'mobile',
    });
  }
  // Demais .site-block (2026-12-14): as mesmas opções do Sobre › Container (Posicionamento 5 × 3 + Alinhamento de Texto;
  // Mobile: Alinhamento de Texto Mobile). O comportamento no site não muda: linha acima/abaixo do conteúdo.
  if (!std) {
    // Nossa história (2026-12-15): área do bloco inteiro (App\Content\ContainerElement): a grade encosta em 0 px
    const storyArea = comp === 'about' && block === 'story';
    return {
      title: 'Container',
      defaultTab: 'position',
      keepOrder: true,
      plainSingle: true,
      tabs: [
        { id: 'position', label: 'Posição', children: [
          { id: 'position', label: 'Posicionamento', Component: ContainerPositionPanel, props: { block, withAlign: true, ...(storyArea ? { hint: AREA_HINT } : {}) }, device: 'desktop' },
          { id: 'mobile', label: 'Posicionamento', Component: ContainerMobileAlignPanel, props: { block, ...(storyArea ? { hint: AREA_HINT } : {}) }, device: 'mobile' },
        ] },
        { id: 'style', label: 'Estilo', children: [{ id: 'css', label: 'CSS', Component: ContainerCssPanel, props: { block }, errorPrefixes: err }] },
        models,
      ],
    };
  }
  return {
    title: std ? 'Container' : `Container (${blockTitle})`,
    defaultTab: 'position',
    tabs: [
      { id: 'position', label: 'Posição', children: positionTabs },
      // Banner (2026-12-07): o Alinhamento de Texto fica dentro da Posição, logo abaixo dela
      ...(std ? [] : [{ id: 'align', label: 'Alinhamento', children: [{ id: 'inner', label: 'Interno', Component: ContainerAlignPanel, props: { block }, errorPrefixes: [] }] }]),
      { id: 'style', label: 'Estilo', children: [{ id: 'css', label: std ? 'CSS' : 'CSS personalizado', Component: ContainerCssPanel, props: { block }, errorPrefixes: err }] },
      models,
    ],
  };
};
for (const comp of ['home', 'about', 'services', 'contact', 'page', 'footer']) {
  Object.entries(PANELS[comp]).forEach(([type, def]) => {
    if (def?.container) PANELS[comp][`${type}-container`] = containerWindow(type, def.title, comp);
  });
}
// Footer › Container (2026-12-14): como no Topo da página — ordem própria e Título / Subtítulo / Botão / Contatos
// voltando para o Container quando estão dentro dele
{
  const F = PANELS.footer;
  F['contact-container'].keepOrder = true;
  F['contact-container'].plainSingle = true;
  const inFooter = (member) => (draft) => ((draft?.blocks?.container?.contact?.members ?? []).includes(member) ? 'contact-container' : 'contact');
  for (const [type, member] of [['contact-title', 'title'], ['contact-text', 'text'], ['contact-button', 'button'], ['contact-info', 'info']]) {
    F[type].parent = inFooter(member);
  }
}

// Banner da home (2026-12-07): mesmas regras do Header — abas na ordem definida, aba filha única como nome,
// aba mãe única oculta; cada elemento abre dentro da janela do Banner e o X volta para a lista de Elementos.
{
  const banner = PANELS.home.banner;
  const elements = banner.tabs.find((t) => t.id === 'elements');
  // .abas_filhos como no Header (2026-12-20): "Elementos de Página" (todos os de antes) | "Elementos Opcionais" (Slider rotativo)
  const OPTIONAL = ['banner-slider'];
  elements.children = elements.children.flatMap((c) => {
    const items = c.props?.items ?? [];
    return [
      { ...c, label: 'Elementos de Página', props: { ...c.props, items: items.filter((el) => !OPTIONAL.includes(el.id)) } },
      { ...c, id: 'page', label: 'Elementos Opcionais', props: { ...c.props, items: items.filter((el) => OPTIONAL.includes(el.id)), cel: null }, errorPrefixes: ['banner.slider'] },
    ];
  });
  // Estilo: componente "Estilo" de bloco (o mesmo do Sobre)
  banner.tabs = banner.tabs.map((t) => (t.id !== 'style' ? t : blockStyleTab({
    block: 'banner', bg: BANNER_BG, css: { scope: 'banner', label: 'no bloco inteiro', FieldComponent: CssPadrao },
    // Layout (2026-12-15): a mesma Altura do bloco de todo bloco (padrão: tela cheia abaixo do header)
    extras: [{ id: 'layout', label: 'Layout', Component: BlockLayoutPanel, props: { block: 'banner', pxMargin: false, height: { startAt: 100, defaultLabel: 'Padrão (tela cheia)', defaultHint: 'O banner ocupa a tela inteira abaixo do header.' } }, errorPrefixes: ['blocks.box.banner'] }],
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
  if (PANELS.home['banner-rel-image']) PANELS.home['banner-rel-image'].parent = inContainer('relImage');
  if (PANELS.home['banner-eyebrow']) PANELS.home['banner-eyebrow'].parent = inContainer('eyebrow');

  // ---------- Sobre (2026-12-07): o mesmo padrão do Banner ----------
  // Elementos | Estilo: componente "Estilo" de bloco (blockStyle.js), com a Altura do bloco só do Sobre.
  // A aba Bloco e o Layout saíram do editor (os valores salvos continuam no site).
  const about = PANELS.home.about;
  about.tabs = about.tabs.filter((t) => t.id !== 'block').map((t) => (t.id !== 'style' ? t : blockStyleTab({
    block: 'about', bg: ABOUT_BG, css: { scope: 'about', label: 'no bloco inteiro' },
    // Layout (2026-12-12): Altura do bloco + Margem (a margem saiu de Container › Posição; padrão 30 px, até 30% da tela)
    extras: [{ id: 'layout', label: 'Layout', Component: BlockLayoutPanel, props: { block: 'about', margin: { max: 30, startAt: 2, defaultLabel: 'Padrão (30 px)' } }, errorPrefixes: ['blocks.box.about'] }],
  })));
  // Config do bloco (2026-12-12): aba de ícone ⚙ depois de Estilo — características únicas deste .site-block
  about.tabs = [...about.tabs, {
    id: 'config', label: 'Configurações do bloco', icon: 'gear',
    children: [{ id: 'name', label: 'Nome do bloco', Component: BlockConfigPanel, props: { block: 'about' }, errorPrefixes: ['about.blockName'] }],
  }];
  // Home › Serviços, Projetos e Depoimentos (2026-12-13): no padrão do Sobre — Elementos | Estilo (Imagem de fundo,
  // Layout, CSS) | ⚙ Nome do bloco. O que sobrava (Fundo, aba Bloco, Colunas e Alinhamento do título) saiu do
  // editor; os valores salvos continuam no site. Os elementos de cada bloco não mudam.
  const HOME_STD = { services: '.home-services', projects: '.home-projects', testimonials: '.home-testimonials' };
  for (const [block, area] of Object.entries(HOME_STD)) {
    const def = PANELS.home[block];
    if (!def) continue;
    const bg = { imgPath: `${block}.bg`, colorPath: `${block}.background`, overlayPath: `${block}.bg.overlay`, area, presets: ['block-bg', 'block-bg-mobile'], where: 'no bloco', lcp: false };
    const styleTab = blockStyleTab({
      block, bg, css: { scope: block, label: 'no bloco inteiro' },
      extras: [{ id: 'layout', label: 'Layout', Component: BlockLayoutPanel, props: { block }, errorPrefixes: [`blocks.box.${block}`] }],
    });
    def.tabs = [...def.tabs.filter((t) => t.id !== 'block' && t.id !== 'style'), styleTab, {
      id: 'config', label: 'Configurações do bloco', icon: 'gear',
      children: [{ id: 'name', label: 'Nome do bloco', Component: BlockConfigPanel, props: { block }, errorPrefixes: [`${block}.blockName`] }],
    }];
    const els = def.tabs.find((t) => t.id === 'elements');
    if (els) els.children = els.children.map((c) => ({ ...c, label: 'Elementos do bloco' }));
    def.keepOrder = true;
    def.plainSingle = true;
  }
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
  if (PANELS.home['about-rel-image']) PANELS.home['about-rel-image'].parent = inAbout('relImage');
  if (PANELS.home['about-eyebrow']) PANELS.home['about-eyebrow'].parent = inAbout('eyebrow');
}

// ---------- Todos os .site-block no padrão do Sobre (2026-12-12) ----------
// Configuração básica do bloco igual em todo o site: Elementos ("Elementos do bloco") | Estilo:
// Imagem de fundo (com Cor de Fundo e Película) | Altura do bloco | Margem do bloco | [Layout próprio do bloco] | CSS.
// A aba "Bloco" sai (Altura e Margem vão para o Estilo) e o "Fundo" (só cor) vira a Imagem de fundo.
// Elementos e janelas dos elementos não mudam. Fora: Header, Banner, Sobre, Footer e Topo da página.
{
  const STANDARD = {
    about: { story: '.page-story', values: '.page-values', process: '.page-process', team: '.page-team' },
    services: { list: '.page-services', why: '.page-why', areas: '.page-areas', faq: '.page-faq' },
    contact: { form: '.page-contact' },
  };
  for (const [comp, blocks] of Object.entries(STANDARD)) {
    for (const [block, area] of Object.entries(blocks)) {
      const def = PANELS[comp][block];
      if (!def) continue;
      // Imagem em <bloco>.bg; a cor continua em <bloco>.background (App\Content\BlockBg no PHP)
      const bg = { imgPath: `${block}.bg`, colorPath: `${block}.background`, overlayPath: `${block}.bg.overlay`, area, presets: ['block-bg', 'block-bg-mobile'], where: 'no bloco', lcp: false };
      // Padrão do Sobre (2026-12-13): Estilo = Imagem de fundo, Layout (Altura + Margem) e CSS; o que sobrava
      // (aba Bloco, Fundo e o Layout próprio: colunas, alinhamento...) saiu do editor — os valores salvos continuam no site.
      const extras = [{ id: 'layout', label: 'Layout', Component: BlockLayoutPanel, props: { block }, errorPrefixes: [`blocks.box.${block}`] }];
      const styleTab = blockStyleTab({ block, bg, extras, css: { scope: block, label: 'no bloco inteiro' } });
      // ⚙ Config: Nome do bloco + o que é único do bloco (Contato › Envio do formulário)
      const send = def.tabs.find((t) => t.id === 'send')?.children ?? [];
      const configTab = {
        id: 'config', label: 'Configurações do bloco', icon: 'gear',
        children: [{ id: 'name', label: 'Nome do bloco', Component: BlockConfigPanel, props: { block }, errorPrefixes: [`${block}.blockName`] }, ...send],
      };
      def.tabs = [...def.tabs.filter((t) => !['block', 'style', 'send'].includes(t.id)), styleTab, configTab];
      const els = def.tabs.find((t) => t.id === 'elements');
      if (els) els.children = els.children.map((c) => ({ ...c, label: 'Elementos do bloco' }));
      def.keepOrder = true;
      def.plainSingle = true;
    }
  }
}

// Topo da página (.site-banner-small, 2026-12-14): Container do Banner — a janela do Container na ordem própria e
// Navegação / Título / Subtítulo voltando para o Container quando estão dentro dele (como no Banner e no Sobre).
// Janela do Topo da página = a do Banner (2026-12-14): Elementos | Estilo (Imagem de fundo, CSS) | SEO, na ordem própria.
// Saem do editor o Fundo antigo (vira Imagem de fundo, com Cor de fundo e Película — os mesmos campos hero.background)
// e o Alinhamento (como o Layout do Banner: o valor salvo continua no site). Elementos não mudam.
{
  const HERO_BG = {
    imgPath: 'hero.background', colorPath: 'hero.background.color', overlayPath: 'hero.background.overlay',
    area: '.site-banner-small', presets: ['page-banner-bg', 'page-banner-bg-mobile'], where: 'no topo da página', lcp: true,
  };
  const hero = PANELS.about.hero; // o mesmo objeto em Services e Contact
  hero.tabs = hero.tabs.filter((t) => t.id !== 'block').map((t) => (t.id !== 'style' ? t : blockStyleTab({
    block: 'hero', bg: HERO_BG, css: { scope: 'hero', label: 'no bloco inteiro', FieldComponent: CssPadrao },
    // Layout (2026-12-15): a mesma Altura do bloco de todo bloco (padrão: cerca de meia tela, entre 320 e 560 px)
    extras: [{ id: 'layout', label: 'Layout', Component: BlockLayoutPanel, props: { block: 'hero', pxMargin: false, height: { startAt: 52, defaultLabel: 'Padrão (meia tela)', defaultHint: 'O topo da página tem cerca de meia tela (entre 320 e 560 px).' } }, errorPrefixes: ['blocks.box.hero'] }],
  })));
  // ⚙ Configurações do bloco (2026-12-14): Nome do bloco, como nos .site-block — opcional: vazio = "Topo da página"
  hero.tabs = [...hero.tabs, {
    id: 'config', label: 'Configurações do bloco', icon: 'gear',
    children: [{ id: 'name', label: 'Nome do bloco', Component: BlockConfigPanel, props: { block: 'hero' }, errorPrefixes: ['hero.blockName'] }],
  }];
  hero.keepOrder = true;
  hero.plainSingle = true;
}
for (const comp of ['about', 'services', 'contact', 'page']) {
  const P = PANELS[comp];
  if (P['hero-container']) {
    P['hero-container'].keepOrder = true;
    P['hero-container'].plainSingle = true;
  }
  const inHero = (member) => (draft) => ((draft?.blocks?.container?.hero?.members ?? []).includes(member) ? 'hero-container' : 'hero');
  for (const [type, member] of [['hero-nav', 'nav'], ['hero-title', 'title'], ['hero-subtitle', 'subtitle']]) {
    if (P[type]) P[type].parent = inHero(member);
  }
}

// Elementos de Página | Elementos Opcionais em todo bloco (2026-12-20; modelo: Banner e Serviços): .site-block,
// Topo da página (.site-banner-small) e Footer. Opcionais = os elementos únicos (só um ligado; antes "Elementos desta
// página"), direto na lista, sem a caixa .elements; o resto (globais e próprios do bloco) fica em Elementos de Página.
// Sem únicos, a aba Opcionais aparece vazia, com aviso. O Banner tem a regra dele (Slider rotativo), acima.
for (const comp of ['home', 'about', 'services', 'contact', 'page', 'footer']) {
  for (const [type, def] of Object.entries(PANELS[comp])) {
    if (comp === 'home' && type === 'banner') continue;
    const els = def?.tabs?.find((t) => t.id === 'elements');
    const list = els?.children?.[0];
    // só listas de bloco ainda não divididas (o Topo da página é o mesmo objeto em about/services/contact/page)
    if (!list || els.children.length !== 1 || list.Component !== BlockElementsPanel) continue;
    const items = list.props?.items ?? [];
    els.children = [
      { ...list, label: 'Elementos de Página', props: { ...list.props, items: items.filter((el) => !el.unique) } },
      { ...list, id: 'page', label: 'Elementos Opcionais', props: { ...list.props, noElementsHead: true, items: items.filter((el) => el.unique), cel: null }, errorPrefixes: [] },
    ];
  }
}

// Guias de navegação em todas as janelas (2026-12-08): como no Header, no Banner e no Sobre,
// cada elemento abre "dentro" do seu bloco (ex.: Equipe › Título; Footer › Botão): o caminho
// aparece no topo da .window_edit e o X volta para o bloco. Mãe = o tipo mais longo que prefixa o
// tipo do elemento ("values-items" → "values"). Quem já tem mãe (Header, Banner, Sobre, Cookies) fica como está.
for (const comp of ['home', 'about', 'services', 'contact', 'page', 'footer', 'site']) {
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
  page: contactRegionOf, // só o Topo da página: as mesmas regras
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
/**
 * Nome do bloco (Config ⚙) em todo o editor: para a janela (o bloco, um elemento dele ou o Container),
 * { from: nome fixo (ex.: "Sobre"), to: nome digitado } — ou null quando o bloco não tem nome próprio.
 */
export function blockRename(key, site = null) {
  for (let k = key, n = 0; k && n < 6; k = parentKeyOf(k, site), n++) {
    const def = panelOf(k);
    if (!def?.blockId) continue;
    const { component } = parseSel(k);
    const from = PAGE_BLOCKS[component]?.[def.blockId]?.name ?? def.title;
    const to = blockDisplayName(site, component, def.blockId, from);
    return to !== from ? { from, to } : null;
  }
  return null;
}

/** Troca o nome fixo do bloco pelo Nome do bloco num texto (só a palavra inteira: "Sobre", "Imagem do Sobre"). */
export function renameText(text, rename) {
  if (!rename || typeof text !== 'string') return text;
  return text.replace(new RegExp(`(^|[^\\p{L}])${rename.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'gu'), (m, pre) => pre + rename.to);
}

/** Textos das propriedades de um painel (ex.: where "do bloco Sobre", scopeLabel "na imagem do Sobre"), um nível dentro de objetos. */
export function renameProps(props, rename) {
  if (!rename || !props) return props;
  const out = {};
  for (const [k, v] of Object.entries(props)) {
    if (k === 'items') { out[k] = v; continue; } // lista de Elementos: descrições próprias (ex.: "página Sobre")
    out[k] = typeof v === 'string' ? renameText(v, rename)
      : v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([kk, vv]) => [kk, renameText(vv, rename)])) : v;
  }
  return out;
}

/**
 * Elementos desta página (2026-12-17): nome dado pelo usuário ao elemento (site[componente].elementNames[id]), ou ''.
 * Elemento renomeado → a janela usa o novo nome no título, na trilha e na aba que leva o nome do elemento.
 */
export function elementName(key, site = null) {
  const { component, type } = parseSel(key);
  const names = site?.[component]?.elementNames;
  return names && !Array.isArray(names) && typeof names[type] === 'string' ? names[type].trim() : '';
}

/** Título da janela, com o Nome do bloco (Config ⚙) no lugar do nome fixo (ex.: "Sobre" → "Olha"; "Imagem do Sobre" → "Imagem do Olha"). */
export function titleOf(key, site = null) {
  const def = panelOf(key);
  if (!def) return null;
  const custom = elementName(key, site);
  if (custom) return custom;
  const title = renameText(def.title, blockRename(key, site));
  return title ? title.charAt(0).toLocaleUpperCase('pt-BR') + title.slice(1) : title; // nome na .window_edit: primeira maiúscula
}
/** Caminho de navegação até a janela: [{ key, title }] (ex.: Banner, Container), ou null. */
export function parentTrail(key, site = null) {
  const trail = [];
  for (let k = parentKeyOf(key, site); k && trail.length < 5; k = parentKeyOf(k, site)) trail.unshift({ key: k, title: titleOf(k, site) });
  return trail.length ? trail : null;
}

/** Abas filhas compartilhadas ou próprias do dispositivo selecionado. */
export function childrenForDevice(tab, device) {
  return tab.children.filter((child) => !child.device || child.device === device);
}

/** Chave da última aba filha lembrada (state.lastChild): janela + aba mãe. */
export const childMemoryKey = (selected, tabId) => `${selected}|${tabId}`;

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
/** prefer: { tab, child } da janela anterior — se a nova tiver a mesma aba mãe (e filha), abre nela (2026-12-08).
 *  memory: a última aba filha escolhida em cada aba mãe de cada janela (state.lastChild, chave childMemoryKey) — ao
 *  voltar para a janela, a aba mãe abre nela (2026-12-20; ex.: Services › Elementos continua em "Elementos Opcionais"). */
export function initialView(selected, allErrors, device, prefer = null, memory = null) {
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
    return { selected, tab: same.id, child: child ? child.id : deviceChildId(same, device, memory?.[childMemoryKey(selected, same.id)]) };
  }
  const tab = def.tabs.find((t) => t.id === def.defaultTab) ?? def.tabs[0];
  return { selected, tab: tab.id, child: deviceChildId(tab, device, memory?.[childMemoryKey(selected, tab.id)]) };
}

/** Em qual elemento (data-ed-type) de um componente um campo/erro pertence. */
export function regionOfError(component, key) {
  const cel = /^blocks\.container\.([a-z]+)/.exec(key);
  if (cel) return `${cel[1]}-container`;
  const color = /^([^.]+)\.textColors\.([^.]+)\./.exec(key);
  return itemTextRegion(ITEM_TEXTS[component], key) ?? globalRegionOf(component, key) ?? REGION_OF[component]?.(color ? `${color[1]}.${color[2]}` : key) ?? null;
}
