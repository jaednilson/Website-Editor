import { itemsPositionTab } from '../ContainerPanels.jsx';
import CssPanel from '../CssPanel.jsx';
import { itemTextWindows } from '../parts/ItemTextPanel.jsx';
import { ITEM_TEXTS } from '../itemTexts.js';
import { CssPadrao } from '../../ui/CssField.jsx';
import BlockBoxPanel from '../BlockBoxPanel.jsx';
import { listTextColorsTab } from './TextColorPanel.jsx';
import { BlockButtonPanel, BlockButtonStylePanel, BlockColorPanel, BlockElementsPanel } from './parts.jsx';
import { BannerBgImagePanel } from './BannerBgPanels.jsx';
import {
  BannerDownColorsPanel, BannerDownIconPanel, BannerDownLinkPanel, BannerDownModelsPanel,
} from './BannerDownPanels.jsx';
import BannerSliderPanel from './BannerSliderPanel.jsx';
import { ColumnsLayoutPanel } from './LayoutPanels.jsx';
import { ProjectsItemsPanel, ProjectsStylePanel } from './ProjectsPanels.jsx';
import { TestimonialsItemsPanel, TestimonialsStylePanel } from './TestimonialsPanels.jsx';
import ServicesCardStylePanel from './ServicesCardStylePanel.jsx';
import ServicesCardModelsPanel from './ServicesCardModelsPanel.jsx';
import { ServicesItemsPanel, ServicesLocksStylePanel, ServicesParallaxModelsPanel, ServicesParallaxStylePanel } from './ServicesParallaxPanels.jsx';
import { AboutLayoutPanel } from './AboutPanels.jsx';
import { SeoPanel } from '../about/AboutPagePanels.jsx';
import { FLOAT_IMAGE_FIELDS } from './floatImage.js';
import { textElementFields } from './textElement.js';
import { SliderControlsPanel, SliderTransitionsPanel } from './SliderNavPanel.jsx';

// Ícones da lista de Elementos
export const I = {
  title: 'M5 6h14M12 6v13',
  subtitle: 'M5 9h14M5 14h10',
  text: 'M4 6h16M4 10h16M4 14h16M4 18h10',
  button: 'M4 8h16v8H4zM8 12h8',
  cards: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z',
  stats: 'M5 20V10M12 20V4M19 20v-7',
  image: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9h.01',
  quote: 'M7 17h3l2-4V7H6v6h3zM15 17h3l2-4V7h-6v6h3z',
  contact: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
};

/** CSS personalizado de um escopo de um bloco (SCOPES do bloco em HomeSchema no PHP). */
export const blockCss = (block, scope, scopeLabel) => ({
  id: 'css',
  label: 'CSS personalizado',
  Component: CssPanel,
  props: { scope, scopeLabel, cssPath: `${block}.css` },
  errorPrefixes: [`${block}.css.${scope}`],
});

/**
 * Janela de um bloco (padrão do footer): Elementos | Estilo (Fundo › Layout › CSS personalizado) | [abas extras: SEO, Envio...] | [Modelos] (antes "Estilos prontos", 2026-12-14).
 * Cada bloco mantém o seu Fundo e o seu Layout (blockChildren).
 * box: 'page' (.site-block: Bloco › Altura e Margem em blocks.box.<id>) | 'footer' (contact.box) | null (banners: sem aba Bloco).
 * A lista de blocos da página (Modelos: liga/desliga e ordem) fica só em Configurações do site › Blocos.
 * blockId: a janela tem o botão Ativo/Desativado ao lado de Restaurar.
 */
export function blockWindow({ title, block, elements, blockChildren, models, extraTabs = [], box = 'page', container }) {
  // .container-element: Título, Subtítulo e Botão do bloco (container: false desliga; ou a lista permitida)
  // Footer: só com a lista explícita (2026-12-14)
  const celMembers = container === false || (box === 'footer' && !container) ? []
    : (container ?? ['title', 'subtitle', 'button']).filter((m) => elements.some((e) => e.id === `${block}-${m}`));
  const cel = celMembers.length
    ? { block, eligible: celMembers, elementMember: Object.fromEntries(celMembers.map((m) => [`${block}-${m}`, m])) }
    : null;
  const boxChild = (which, label) => ({
    id: which, label, Component: BlockBoxPanel, props: { which, block, footer: box === 'footer' },
    errorPrefixes: [box === 'footer' ? 'contact.box' : `blocks.box.${block}`],
  });
  return {
    title,
    blockId: block,
    container: Boolean(cel), // tem .container-element (janela "<bloco>-container", ver panels/index.js)
    defaultTab: 'elements',
    tabs: [
      {
        id: 'elements',
        label: 'Elementos',
        children: [{ id: 'list', label: 'Adicionar ou remover', Component: BlockElementsPanel, props: { items: elements, cel }, errorPrefixes: [`blocks.container.${block}`] }],
      },
      ...(box ? [{ id: 'block', label: 'Bloco', children: [boxChild('height', 'Altura')] }] : []), // Margem: fora de todo bloco (2026-12-15)
      {
        id: 'style',
        label: 'Estilo',
        children: [
          ...blockChildren.map((c) => (c.id === 'layout' ? { ...c, label: 'Layout' } : c)),
          blockCss(block, block, 'no bloco inteiro'),
        ],
      },
      ...extraTabs,
      ...(models ? [{ id: 'models', label: 'Modelos', children: [models] }] : []),
    ],
  };
}


/** Janela de um botão de bloco: Botão | Estilo (mesmo estilo de botão do header + CSS). */
export function buttonWindow({ title, block, where }) {
  return {
    title,
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Botão',
        children: [{ id: 'link', label: 'Texto e link', Component: BlockButtonPanel, props: { path: `${block}.button`, where }, errorPrefixes: [`${block}.button`] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'button', label: 'Estilo do botão', Component: BlockButtonStylePanel,
            props: { path: `${block}.buttonStyle`, bgPath: block === 'banner' ? 'banner.background.color' : `${block}.background`, previewKey: `${block}-button`, noun: `O botão ${where}` },
            errorPrefixes: [`${block}.buttonStyle`],
          },
          blockCss(block, 'button', `no botão ${where}`),
        ],
      },
    ],
  };
}

/** Janelas de edição do componente "home" (padrão descrito em panels/index.js). */
/** Serviços › Elementos Opcionais (2026-12-20): a aba da lista única, igual nas três janelas. */
const servicesListTab = (props = {}) => ({
  id: 'cards', label: 'Serviços',
  children: [{ id: 'list', label: 'Lista de serviços', Component: ServicesItemsPanel, props, errorPrefixes: ['services.parallax.items', 'services.linkLabel'] }],
});
const SERVICES_LIST_TAB = servicesListTab();

export const HOME_PANELS = {
  // ---------- Bloco 1 — banner principal ----------
  banner: blockWindow({
    title: 'Banner',
    block: 'banner',
    box: null, // .site-banner: altura própria (tela cheia)
    elements: [
      { id: 'banner-slider', name: 'Slider rotativo', desc: 'Slides que se alternam no fundo do Banner.', path: 'banner.slider.visible', icon: 'M5 5h14v14H5zM2 8v8M22 8v8M7 15l3-3 2 2 2-3 3 4', editableWhenOff: true },
      { id: 'banner-down', name: 'Scrow Down', desc: 'Atalho para o próximo bloco ou outro destino.', path: 'banner.down.visible', mobilePath: 'banner.down.mobile.visible', icon: 'M5 8l7 7 7-7', editableWhenOff: true },
      // Cookie Banner (2026-12-08): a janela do aviso de cookies (global, todas as páginas), sempre por último, sem arrastar
      { id: 'cookies', name: 'Cookie Banner', desc: 'Aviso de consentimento de cookies (vale para todas as páginas).', icon: 'M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3zM8.5 11.5h.01M12 15.5h.01M15.5 13h.01', target: 'cookies:banner', eye: true },
    ],
    // Estilo: Imagem de fundo (com Cor de fundo e Película embaixo) | CSS (2026-12-07: o Layout saiu do editor; os valores salvos continuam)
    blockChildren: [
      {
        id: 'image', label: 'Imagem de fundo', Component: BannerBgImagePanel,
        errorPrefixes: ['banner.background.color', 'banner.background.overlay'],
        errorPrefixesByDevice: {
          desktop: ['banner.background.image', 'banner.background.focus'],
          mobile: ['banner.background.imageMobile', 'banner.background.focusMobile'],
        },
      },
    ],
    // SEO da Home, igual ao topo das outras páginas
    extraTabs: [{ id: 'seo', label: 'SEO', children: [{ id: 'google', label: 'Google (título e descrição)', Component: SeoPanel, errorPrefixes: ['seo'] }] }],
  }),
  'banner-slider': {
    title: 'Slider rotativo',
    defaultTab: 'slides',
    tabs: [
      {
        id: 'slides', label: 'Media',
        children: [{ id: 'items', label: 'Slides', Component: BannerSliderPanel, errorPrefixes: ['banner.slider'],
          errorPrefixesByDevice: { desktop: ['banner.slider.slides'], mobile: ['banner.slider.slides'] } }],
      },
      // Navegação (2026-12-11): setas anterior/próximo (4 modelos) e bolinhas; cor automática
      {
        id: 'navigation', label: 'Navegação',
        visible: (draft) => (draft.banner?.slider?.slides ?? []).filter((slide) => slide.visible !== false).length > 1,
        children: [
          { id: 'controls', label: 'Controles', Component: SliderControlsPanel, errorPrefixes: ['banner.slider.nav'],
            errorPrefixesByDevice: { desktop: ['banner.slider.nav'], mobile: ['banner.slider.nav.mobile'] } },
          { id: 'transitions', label: 'Transições', Component: SliderTransitionsPanel, errorPrefixes: ['banner.slider.nav'] },
        ],
      },
      {
        id: 'css', label: 'CSS',
        children: [{
          id: 'css', label: 'CSS', Component: CssPanel,
          props: { cssPath: 'banner.css', scope: 'slider', scopeLabel: 'no slider rotativo', FieldComponent: CssPadrao },
          errorPrefixes: ['banner.css.slider'],
        }],
      },
    ],
  },
  // Scrow Down (2026-12-07): Link | Estilo (Icone SVG | Cores | CSS) | Modelos
  'banner-down': {
    title: 'Scrow Down',
    defaultTab: 'link',
    tabs: [
      { id: 'link', label: 'Link', children: [{
        id: 'destination', label: 'Destino', Component: BannerDownLinkPanel,
        errorPrefixesByDevice: { desktop: ['banner.down.href'], mobile: ['banner.down.mobile.href'] },
      }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'icon', label: 'Icone SVG', Component: BannerDownIconPanel,
            errorPrefixesByDevice: { desktop: ['banner.down.size', 'banner.down.model'], mobile: ['banner.down.mobile.size', 'banner.down.mobile.model'] },
          },
          {
            id: 'colors', label: 'Cores', Component: BannerDownColorsPanel,
            errorPrefixesByDevice: { desktop: ['banner.down.style'], mobile: ['banner.down.mobile.style'] },
          },
          { ...blockCss('banner', 'down', 'no Scrow Down'), label: 'CSS' },
        ],
      },
      { id: 'models', label: 'Modelos', children: [{ id: 'icons', label: 'Modelos SVG', Component: BannerDownModelsPanel }] },
    ],
  },
  // ---------- Bloco 2 — serviços ----------
  services: blockWindow({
    title: 'Serviços',
    block: 'services',
    elements: [
      // Elementos desta página (2026-12-17), como Serviços | Serviços 2 em /services: caixa .elements, só um ligado,
      // sempre Desktop e Mobile, nome editável (clique no nome)
      { id: 'services-cards', name: 'Cards', desc: (d) => `${d.services.parallax.items.length} serviço(s) em cards com ícone, nome, descrição e botão.`, path: 'services.cardsVisible', unique: true, offWhenOn: ['services.parallaxVisible', 'services.locksVisible'], icon: I.cards },
      { id: 'services-parallax', name: 'Cards Parallax', desc: (d) => `${d.services.parallax.items.length} serviço(s) sobre a imagem; o texto aparece ao passar o mouse.`, path: 'services.parallaxVisible', unique: true, offWhenOn: ['services.cardsVisible', 'services.locksVisible'], icon: I.image },
      // Locks (2026-12-17): card de projeto — foto em cima com zoom, título, texto e link com seta; os mesmos cards do Parallax
      { id: 'services-locks', name: 'Locks', desc: (d) => `${d.services.parallax.items.length} serviço(s) com imagem em cima, texto e link com seta.`, path: 'services.locksVisible', unique: true, offWhenOn: ['services.cardsVisible', 'services.parallaxVisible'], icon: 'M4 4h16v9H4zM4 13v7h16v-7M8 17h5M15 8l2 2' },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'services.background' }, errorPrefixes: ['services.background'] },
      { id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block: 'services', itemsName: 'cards' }, errorPrefixes: ['services.columns', 'services.headAlign'] },
    ],
  }),
  // Elementos Opcionais de Serviços (2026-12-20): Serviços | Cores | Estilo | Modelos (quando disponível)
  'services-cards': {
    title: 'Cards de serviço',
    keepOrder: true,
    defaultTab: 'cards',
    tabs: [
      // Advantage (2026-12-20): o modelo não tem imagem — a lista mostra a escolha do ícone no lugar dela
      servicesListTab({ iconOnly: true }),
      itemsPositionTab('services'), // Posição (2026-12-21): entre Serviços e Estilo
      // Cores saiu (2026-12-20): as cores do Advantage ficam em Estilo › Personalizar, para todos os cards
      {
        id: 'style',
        label: 'Estilo',
        children: [
          // .abas_filhos (2026-12-20): Personalizar | CSS
          { id: 'look', label: 'Personalizar', Component: ServicesCardStylePanel, errorPrefixes: ['services.card'],
            errorPrefixesByDevice: { desktop: [/^services\.card\.textColors\.\w+\.desktop$/], mobile: [/^services\.card\.textColors\.\w+\.mobile$/] } },
          { ...blockCss('services', 'card', 'em cada card'), label: 'CSS' },
        ],
      },
      // Modelos (2026-12-08): 5 disposições do card (HomeSchema::CARD_MODELS)
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: ServicesCardModelsPanel, errorPrefixes: ['services.cardModel'] }],
      },
    ],
  },

  // Cards Parallax (2026-12-08): foto de fundo que sobe ao passar o mouse e revela texto e botão
  'services-parallax': {
    title: 'Cards Parallax',
    keepOrder: true,
    defaultTab: 'cards',
    tabs: [
      SERVICES_LIST_TAB,
      itemsPositionTab('services'), // Posição (2026-12-21): entre Serviços e Estilo
      {
        id: 'style',
        label: 'Estilo',
        children: [
          // .abas_filhos (2026-12-20): Personalizar | CSS, como o Advantage
          { id: 'look', label: 'Personalizar', Component: ServicesParallaxStylePanel,
            errorPrefixes: ['services.parallax.columns', 'services.parallax.height', 'services.parallax.radius', 'services.parallax.bg', 'services.parallax.textColors'],
            errorPrefixesByDevice: { desktop: [/^services\.parallax\.textColors\.\w+\.desktop$/], mobile: [/^services\.parallax\.textColors\.\w+\.mobile$/] } },
          { ...blockCss('services', 'parallax', 'em cada card parallax'), label: 'CSS' },
        ],
      },
      // Modelos (2026-12-09): 8 variações do efeito (HomeSchema::PARALLAX_MODELS)
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: ServicesParallaxModelsPanel, errorPrefixes: ['services.parallax.model'] }],
      },
    ],
  },

  // Locks (2026-12-17): card de projeto (conceito: foto com zoom + conteúdo + link de chamada), feito do zero
  'services-locks': {
    title: 'Locks',
    keepOrder: true,
    defaultTab: 'cards',
    tabs: [
      SERVICES_LIST_TAB,
      itemsPositionTab('services'), // Posição (2026-12-21): entre Serviços e Estilo
      {
        id: 'style',
        label: 'Estilo',
        children: [
          // .abas_filhos (2026-12-20): Personalizar | CSS, como o Advantage
          { id: 'look', label: 'Personalizar', Component: ServicesLocksStylePanel, errorPrefixes: ['services.locks'],
            errorPrefixesByDevice: { desktop: [/^services\.locks\.textColors\.\w+\.desktop$/], mobile: [/^services\.locks\.textColors\.\w+\.mobile$/] } },
          { ...blockCss('services', 'locks', 'em cada card Locks'), label: 'CSS' },
        ],
      },
    ],
  },


  // Título / Subtítulo dos itens (2026-12-18): janelas próprias geradas de ../itemTexts.js
  ...itemTextWindows(ITEM_TEXTS.home),

  // ---------- Bloco 3 — sobre a empresa ----------
  about: blockWindow({
    title: 'Sobre',
    block: 'about',
    // Container (2026-12-07): Título, Subtítulo, Números e Botão podem entrar
    container: ['title', 'text', 'stats', 'button'],
    elements: [
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'about.background' }, errorPrefixes: ['about.background'] },
      { id: 'layout', label: 'Layout', Component: AboutLayoutPanel, errorPrefixes: ['about.imageSide'] },
    ],
  }),
  // 'about-stats' (Números): elemento global (panels/home/statsElement.jsx, 2026-12-20)

  // ---------- Bloco 4 — projetos (portfólio) ----------
  projects: blockWindow({
    title: 'Projetos',
    block: 'projects',
    elements: [
      { id: 'projects-items', name: 'Projetos', desc: (d) => `${d.projects.items.length} projeto(s) com foto, nome e legenda.`, fixed: true, icon: I.image },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'projects.background' }, errorPrefixes: ['projects.background'] },
      { id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block: 'projects', itemsName: 'projetos' }, errorPrefixes: ['projects.columns', 'projects.headAlign'] },
    ],
  }),
  'projects-items': {
    title: 'Projetos',
    defaultTab: 'items',
    tabs: [
      {
        id: 'items',
        label: 'Projetos',
        children: [{ id: 'list', label: 'Lista de projetos', Component: ProjectsItemsPanel, errorPrefixes: ['projects.items'] }],
      },
      listTextColorsTab('projects.items', { title: 'Título', caption: 'Legenda' }),
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'look', label: 'Aparência', Component: ProjectsStylePanel, errorPrefixes: ['projects.radius'] },
          blockCss('projects', 'item', 'em cada projeto'),
        ],
      },
    ],
  },
  // Botão CTA (2026-12-15): o mesmo componente do Sobre (os campos continuam em projects.button / buttonStyle)

  // ---------- Bloco 5 — depoimentos ----------
  testimonials: blockWindow({
    title: 'Depoimentos',
    block: 'testimonials',
    elements: [
      { id: 'testimonials-items', name: 'Depoimentos', desc: (d) => `${d.testimonials.items.length} depoimento(s) de clientes.`, fixed: true, icon: I.quote },
      { id: 'testimonials-items', name: 'Estrelas', desc: 'Nota de 1 a 5 em cada depoimento.', path: 'testimonials.ratingsVisible', icon: I.star },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'testimonials.background' }, errorPrefixes: ['testimonials.background'] },
      { id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block: 'testimonials', itemsName: 'depoimentos' }, errorPrefixes: ['testimonials.columns', 'testimonials.headAlign'] },
    ],
  }),
  'testimonials-items': {
    title: 'Depoimentos',
    defaultTab: 'items',
    tabs: [
      {
        id: 'items',
        label: 'Depoimentos',
        children: [{ id: 'list', label: 'Lista de depoimentos', Component: TestimonialsItemsPanel, errorPrefixes: ['testimonials.items'] }],
      },
      listTextColorsTab('testimonials.items', { quote: 'Depoimento', name: 'Nome', role: 'Identificação' }),
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'look', label: 'Aparência', Component: TestimonialsStylePanel, errorPrefixes: ['testimonials.radius'] },
          blockCss('testimonials', 'item', 'em cada depoimento'),
        ],
      },
    ],
  },

};

/** Em qual elemento da home um campo/erro pertence. */
export function homeRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'seo') return 'banner';
  if (block === 'banner') {
    if (FLOAT_IMAGE_FIELDS.includes(field)) return 'banner-image';
    if (field === 'css' && sub === 'image') return 'banner-image';
    if (field === 'css' && sub === 'down') return 'banner-down';
    if (field === 'css' && sub === 'slider') return 'banner-slider';
    if (field === 'css') return { title: 'banner-title', subtitle: 'banner-subtitle', button: 'banner-button' }[sub] ?? 'banner';
    if (textElementFields('title').includes(field)) return 'banner-title';
    if (textElementFields('subtitle').includes(field)) return 'banner-subtitle';
    if (field === 'button' || field === 'buttonStyle') return 'banner-button';
    if (field === 'down') return 'banner-down';
    if (field === 'slider') return 'banner-slider';
    return 'banner';
  }
  if (block === 'services') {
    if (field === 'css') return { title: 'services-title', subtitle: 'services-subtitle', card: 'services-cards', parallax: 'services-parallax', locks: 'services-locks' }[sub] ?? 'services';
    if (field === 'locks' || field === 'locksVisible') return 'services-locks';
    if (field === 'parallax' || field === 'parallaxVisible') return 'services-parallax';
    if (textElementFields('title').includes(field)) return 'services-title';
    if (textElementFields('subtitle').includes(field)) return 'services-subtitle';
    if (field === 'items' || field === 'card' || field === 'linkLabel') return 'services-cards';
    return 'services';
  }
  if (block === 'about') {
    if (field === 'css') return { title: 'about-title', text: 'about-text', stats: 'about-stats', button: 'about-button', image: 'about-image' }[sub] ?? 'about';
    if (textElementFields('title').includes(field)) return 'about-title';
    if (textElementFields('text').includes(field)) return 'about-text';
    if (field === 'stats') return 'about-stats';
    if (field === 'button' || field === 'buttonStyle') return 'about-button';
    if (FLOAT_IMAGE_FIELDS.includes(field) || field === 'imageRadius') return 'about-image';
    if (field === 'bg') return 'about';
    return 'about';
  }
  if (block === 'projects') {
    if (field === 'css') return { title: 'projects-title', subtitle: 'projects-subtitle', item: 'projects-items', button: 'projects-button' }[sub] ?? 'projects';
    if (textElementFields('title').includes(field)) return 'projects-title';
    if (textElementFields('subtitle').includes(field)) return 'projects-subtitle';
    if (field === 'items' || field === 'radius') return 'projects-items';
    if (field === 'button' || field === 'buttonStyle') return 'projects-button';
    return 'projects';
  }
  if (block === 'testimonials') {
    if (field === 'css') return { title: 'testimonials-title', subtitle: 'testimonials-subtitle', item: 'testimonials-items' }[sub] ?? 'testimonials';
    if (textElementFields('title').includes(field)) return 'testimonials-title';
    if (textElementFields('subtitle').includes(field)) return 'testimonials-subtitle';
    if (field === 'items' || field === 'radius') return 'testimonials-items';
    return 'testimonials';
  }
  return null;
}
