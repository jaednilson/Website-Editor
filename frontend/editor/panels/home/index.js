import CssPanel from '../CssPanel.jsx';
import { CssPadrao } from '../../ui/CssField.jsx';
import BlockBoxPanel from '../BlockBoxPanel.jsx';
import TextPanel from './TextPanel.jsx';
import SizePanel from './SizePanel.jsx';
import { listTextColorsTab, textColorChild } from './TextColorPanel.jsx';
import { BlockButtonPanel, BlockButtonStylePanel, BlockColorPanel, BlockElementsPanel } from './parts.jsx';
import { BannerBgImagePanel } from './BannerBgPanels.jsx';
import {
  BannerDownColorsPanel, BannerDownIconPanel, BannerDownLinkPanel, BannerDownModelsPanel,
} from './BannerDownPanels.jsx';
import BannerImagePanel, { BannerImageMobilePanel, BannerImagePositionPanel } from './BannerImagePanel.jsx';
import BannerSliderPanel from './BannerSliderPanel.jsx';
import { ColumnsLayoutPanel } from './LayoutPanels.jsx';
import { ProjectsItemsPanel, ProjectsStylePanel } from './ProjectsPanels.jsx';
import { TestimonialsItemsPanel, TestimonialsStylePanel } from './TestimonialsPanels.jsx';
import ServicesCardsPanel from './ServicesCardsPanel.jsx';
import ServicesCardStylePanel from './ServicesCardStylePanel.jsx';
import ServicesCardModelsPanel from './ServicesCardModelsPanel.jsx';
import { ServicesParallaxItemsPanel, ServicesParallaxModelsPanel, ServicesParallaxStylePanel } from './ServicesParallaxPanels.jsx';
import { AboutImagePanel, AboutImageStylePanel, AboutLayoutPanel, AboutStatsPanel } from './AboutPanels.jsx';
import { SeoPanel } from '../about/AboutPagePanels.jsx';
import { FLOAT_IMAGE_FIELDS, floatImageWindow } from './floatImage.js';
import { subtitleComponent, textElementFields, titleComponent } from './textElement.js';
import { ctaElementWindow } from './ctaElement.js';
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
      ...(box ? [{ id: 'block', label: 'Bloco', children: [boxChild('height', 'Altura'), boxChild('margin', 'Margem')] }] : []),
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

/** Janela de um texto de bloco (título, subtítulo, parágrafo). */
export function textWindow({ title, path, maxKey, hint, rows, size, block, cssScope, paragraphs = false, extraContent = [], extraColors = [] }) {
  const styleChildren = [];
  if (size) {
    styleChildren.push({ id: 'size', label: 'Tamanho', Component: SizePanel, props: { path: size.path, minKey: size.minKey, maxKey: size.maxKey }, errorPrefixes: [size.path] });
  }
  styleChildren.push(blockCss(block, cssScope, `no ${title.toLowerCase()}`));
  const bgPath = ['hero', 'banner'].includes(block) ? `${block}.background.color` : `${block}.background`;
  return {
    title,
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: title,
        children: [{ id: 'text', label: 'Texto', Component: TextPanel, props: { path, maxKey, label: title, hint, rows, paragraphs }, errorPrefixes: [path] }, ...extraContent],
      },
      { id: 'colors', label: 'Cores', children: [textColorChild(path, title, bgPath), ...extraColors] },
      { id: 'style', label: 'Estilo', children: styleChildren },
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
export const HOME_PANELS = {
  // ---------- Bloco 1 — banner principal ----------
  banner: blockWindow({
    title: 'Banner',
    block: 'banner',
    box: null, // .site-banner: altura própria (tela cheia)
    elements: [
      { id: 'banner-title', name: 'Título', desc: 'Título principal da página (h1). Sempre visível.', fixed: true, icon: I.title },
      { id: 'banner-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'banner.subtitleVisible', icon: I.subtitle },
      { id: 'banner-button', name: 'Botão CTA', desc: 'Botão de ação (ex.: Get a Free Estimate).', path: 'banner.button.visible', icon: I.button },
      { id: 'banner-image', name: 'Imagem', desc: (d) => d.banner.image ? 'Imagem independente, posicionável no Banner.' : 'Envie uma imagem para adicionar ao Banner.', path: 'banner.imageVisible', mobilePath: 'banner.imageMobile', icon: I.image, editableWhenOff: true },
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
  // Componente "Imagem" (imagem solta): o mesmo em todo bloco — ver floatImage.js
  'banner-image': floatImageWindow({ block: 'banner', title: 'Imagem do Banner', preset: 'banner-image', cssLabel: 'na imagem do banner' }),
  // Componentes "Título", "Subtítulo", "Texto" e "Botão CTA": os mesmos em todo bloco (textElement.js, ctaElement.js)
  'banner-title': titleComponent({
    block: 'banner', maxKey: 'titleMax', sizeMin: 'titleSizeMin', sizeMax: 'titleSizeMax',
    hint: 'É o título principal da página (h1): o Google usa para entender do que o site trata.',
    others: 'subtítulo e botão', bgPath: 'banner.background.color',
  }),
  'banner-subtitle': subtitleComponent({
    block: 'banner', maxKey: 'subtitleMax', sizeMin: 'subtitleSizeMin', sizeMax: 'subtitleSizeMax',
    hint: 'Frase de apoio abaixo do título.',
    others: 'título e botão', bgPath: 'banner.background.color',
  }),
  'banner-button': ctaElementWindow({ block: 'banner', bgPath: 'banner.background.color', where: 'do banner' }),
  // ---------- Bloco 2 — serviços ----------
  services: blockWindow({
    title: 'Serviços',
    block: 'services',
    elements: [
      { id: 'services-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'services-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'services.subtitleVisible', icon: I.subtitle },
      { id: 'services-cards', name: 'Cards', desc: (d) => `${d.services.items.length} serviço(s) com ícone, nome, descrição e link.`, path: 'services.cardsVisible', icon: I.cards },
      { id: 'services-parallax', name: 'Cards Parallax', desc: (d) => `${d.services.parallax.items.length} card(s) com foto; o texto aparece ao passar o mouse.`, path: 'services.parallaxVisible', icon: I.image },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'services.background' }, errorPrefixes: ['services.background'] },
      { id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block: 'services', itemsName: 'cards' }, errorPrefixes: ['services.columns', 'services.headAlign'] },
    ],
  }),
  // Componentes "Título" e "Subtítulo": os mesmos do Banner (textElement.js; site: App\Content\BlockText)
  'services-title': titleComponent({
    block: 'services', maxKey: 'servicesTitleMax', sizeMin: 'servicesTitleSizeMin', sizeMax: 'servicesTitleSizeMax',
    hint: 'Título da seção (h2).',
    others: 'subtítulo e cards', bgPath: 'services.background',
  }),
  'services-subtitle': subtitleComponent({
    block: 'services', maxKey: 'servicesSubtitleMax', sizeMin: 'subtitleSizeMin', sizeMax: 'subtitleSizeMax',
    hint: 'Frase de apoio abaixo do título da seção.',
    others: 'título e cards', bgPath: 'services.background',
  }),
  'services-cards': {
    title: 'Cards de serviço',
    defaultTab: 'cards',
    tabs: [
      {
        id: 'cards',
        label: 'Cards',
        children: [{ id: 'list', label: 'Lista de serviços', Component: ServicesCardsPanel, errorPrefixes: ['services.items', 'services.linkLabel'] }],
      },
      listTextColorsTab('services.items', { title: 'Título', text: 'Texto' }, 'services.card.bg'),
      // Modelos (2026-12-08): 5 disposições do card (HomeSchema::CARD_MODELS)
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: ServicesCardModelsPanel, errorPrefixes: ['services.cardModel'] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'look', label: 'Aparência', Component: ServicesCardStylePanel, errorPrefixes: ['services.card'] },
          blockCss('services', 'card', 'em cada card'),
        ],
      },
    ],
  },

  // Cards Parallax (2026-12-08): foto de fundo que sobe ao passar o mouse e revela texto e botão
  'services-parallax': {
    title: 'Cards Parallax',
    defaultTab: 'cards',
    tabs: [
      {
        id: 'cards',
        label: 'Cards',
        children: [{ id: 'list', label: 'Lista de cards', Component: ServicesParallaxItemsPanel, errorPrefixes: ['services.parallax.items'] }],
      },
      // Modelos (2026-12-09): 8 variações do efeito (HomeSchema::PARALLAX_MODELS)
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: ServicesParallaxModelsPanel, errorPrefixes: ['services.parallax.model'] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'look', label: 'Aparência', Component: ServicesParallaxStylePanel, errorPrefixes: ['services.parallax.columns', 'services.parallax.height', 'services.parallax.radius'] },
          blockCss('services', 'parallax', 'em cada card parallax'),
        ],
      },
    ],
  },

  // ---------- Bloco 3 — sobre a empresa ----------
  about: blockWindow({
    title: 'Sobre',
    block: 'about',
    // Container (2026-12-07): Título, Subtítulo, Números e Botão podem entrar
    container: ['title', 'text', 'stats', 'button'],
    elements: [
      { id: 'about-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'about-text', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'about.textVisible', icon: I.subtitle },
      { id: 'about-stats', name: 'Números', desc: (d) => `${d.about.stats.length} destaque(s) (ex.: 15+ anos).`, path: 'about.statsVisible', icon: I.stats },
      { id: 'about-button', name: 'Botão CTA', desc: 'Botão para a página Sobre.', path: 'about.button.visible', icon: I.button },
      { id: 'about-image', name: 'Imagem', desc: (d) => (d.about.image ? 'Imagem independente, posicionável no bloco.' : 'Envie uma imagem para adicionar ao bloco.'), path: 'about.imageVisible', mobilePath: 'about.imageMobile', icon: I.image, editableWhenOff: true },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'about.background' }, errorPrefixes: ['about.background'] },
      { id: 'layout', label: 'Layout', Component: AboutLayoutPanel, errorPrefixes: ['about.imageSide'] },
    ],
  }),
  'about-title': titleComponent({
    block: 'about', maxKey: 'aboutTitleMax', sizeMin: 'aboutTitleSizeMin', sizeMax: 'aboutTitleSizeMax',
    hint: 'Título da seção (h2).',
    others: 'subtítulo, números e botão', bgPath: 'about.background',
  }),
  // Componente "Subtítulo" (2026-12-14; antes "Texto"): o conteúdo continua salvo em about.text (field/cssScope 'text')
  'about-text': subtitleComponent({
    block: 'about', field: 'text', cssScope: 'text', maxKey: 'aboutTextMax', sizeMin: 'aboutTextSizeMin', sizeMax: 'aboutTextSizeMax',
    hint: 'Apresente a empresa em poucas frases: experiência, diferenciais e compromisso.',
    others: 'título, números e botão', bgPath: 'about.background',
  }),
  'about-stats': {
    title: 'Números',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Números', children: [{ id: 'list', label: 'Lista', Component: AboutStatsPanel, errorPrefixes: ['about.stats'] }] },
      listTextColorsTab('about.stats', { value: 'Número', label: 'Descrição' }, 'about.background'),
      { id: 'style', label: 'Estilo', children: [blockCss('about', 'stats', 'nos números')] },
    ],
  },
  'about-button': ctaElementWindow({ block: 'about', bgPath: 'about.background', where: 'do bloco Sobre' }),
  'about-image': floatImageWindow({ block: 'about', title: 'Imagem do Sobre', preset: 'block-image', cssLabel: 'na imagem do Sobre' }),

  // ---------- Bloco 4 — projetos (portfólio) ----------
  projects: blockWindow({
    title: 'Projetos',
    block: 'projects',
    elements: [
      { id: 'projects-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'projects-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'projects.subtitleVisible', icon: I.subtitle },
      { id: 'projects-items', name: 'Projetos', desc: (d) => `${d.projects.items.length} projeto(s) com foto, nome e legenda.`, fixed: true, icon: I.image },
      { id: 'projects-button', name: 'Botão', desc: 'Botão para a página de projetos.', path: 'projects.button.visible', icon: I.button },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'projects.background' }, errorPrefixes: ['projects.background'] },
      { id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block: 'projects', itemsName: 'projetos' }, errorPrefixes: ['projects.columns', 'projects.headAlign'] },
    ],
  }),
  // Componentes "Título" e "Subtítulo": os mesmos do Banner (textElement.js; site: App\Content\BlockText)
  'projects-title': titleComponent({
    block: 'projects', maxKey: 'servicesTitleMax', sizeMin: 'servicesTitleSizeMin', sizeMax: 'servicesTitleSizeMax',
    hint: 'Título da seção (h2).',
    others: 'subtítulo e projetos', bgPath: 'projects.background',
  }),
  'projects-subtitle': subtitleComponent({
    block: 'projects', maxKey: 'servicesSubtitleMax', sizeMin: 'subtitleSizeMin', sizeMax: 'subtitleSizeMax',
    hint: 'Frase de apoio abaixo do título da seção.',
    others: 'título e projetos', bgPath: 'projects.background',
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
  'projects-button': buttonWindow({ title: 'Botão (Projetos)', block: 'projects', where: 'de projetos' }),

  // ---------- Bloco 5 — depoimentos ----------
  testimonials: blockWindow({
    title: 'Depoimentos',
    block: 'testimonials',
    elements: [
      { id: 'testimonials-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'testimonials-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'testimonials.subtitleVisible', icon: I.subtitle },
      { id: 'testimonials-items', name: 'Depoimentos', desc: (d) => `${d.testimonials.items.length} depoimento(s) de clientes.`, fixed: true, icon: I.quote },
      { id: 'testimonials-items', name: 'Estrelas', desc: 'Nota de 1 a 5 em cada depoimento.', path: 'testimonials.ratingsVisible', icon: I.star },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'testimonials.background' }, errorPrefixes: ['testimonials.background'] },
      { id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block: 'testimonials', itemsName: 'depoimentos' }, errorPrefixes: ['testimonials.columns', 'testimonials.headAlign'] },
    ],
  }),
  // Componentes "Título" e "Subtítulo": os mesmos do Banner (textElement.js; site: App\Content\BlockText)
  'testimonials-title': titleComponent({
    block: 'testimonials', maxKey: 'servicesTitleMax', sizeMin: 'servicesTitleSizeMin', sizeMax: 'servicesTitleSizeMax',
    hint: 'Título da seção (h2).',
    others: 'subtítulo e depoimentos', bgPath: 'testimonials.background',
  }),
  'testimonials-subtitle': subtitleComponent({
    block: 'testimonials', maxKey: 'servicesSubtitleMax', sizeMin: 'subtitleSizeMin', sizeMax: 'subtitleSizeMax',
    hint: 'Frase de apoio abaixo do título da seção.',
    others: 'título e depoimentos', bgPath: 'testimonials.background',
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
    if (field === 'css') return { title: 'services-title', subtitle: 'services-subtitle', card: 'services-cards', parallax: 'services-parallax' }[sub] ?? 'services';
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
