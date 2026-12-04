import CssPanel from '../CssPanel.jsx';
import TextPanel from './TextPanel.jsx';
import SizePanel from './SizePanel.jsx';
import { BlockButtonPanel, BlockButtonStylePanel, BlockColorPanel, BlockElementsPanel } from './parts.jsx';
import BannerBackgroundPanel from './BannerBackgroundPanel.jsx';
import BannerLayoutPanel from './BannerLayoutPanel.jsx';
import { ColumnsLayoutPanel } from './LayoutPanels.jsx';
import { ProjectsItemsPanel, ProjectsStylePanel } from './ProjectsPanels.jsx';
import { TestimonialsItemsPanel, TestimonialsStylePanel } from './TestimonialsPanels.jsx';
import ServicesCardsPanel from './ServicesCardsPanel.jsx';
import ServicesCardStylePanel from './ServicesCardStylePanel.jsx';
import { ContactInfoPanel, ContactLayoutPanel, ContactModelsPanel } from './ContactPanels.jsx';
import { AboutImagePanel, AboutImageStylePanel, AboutLayoutPanel, AboutStatsPanel } from './AboutPanels.jsx';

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

/** Janela "Elementos | Bloco | [Modelos] | Estilo" do fundo de um bloco (Estilo sempre por último). */
export function blockWindow({ title, block, elements, blockChildren, models, extraTabs = [] }) {
  return {
    title,
    defaultTab: 'elements',
    tabs: [
      {
        id: 'elements',
        label: 'Elementos',
        children: [{ id: 'list', label: 'Adicionar ou remover', Component: BlockElementsPanel, props: { items: elements }, errorPrefixes: [] }],
      },
      { id: 'block', label: 'Bloco', children: blockChildren },
      ...(models ? [{ id: 'models', label: 'Modelos', children: [models] }] : []),
      ...extraTabs,
      { id: 'style', label: 'Estilo', children: [blockCss(block, block, 'no bloco inteiro')] },
    ],
  };
}

/** Janela de um texto de bloco (título, subtítulo, parágrafo): conteúdo | Estilo (tamanho opcional + CSS). */
export function textWindow({ title, path, maxKey, hint, rows, size, block, cssScope, paragraphs = false }) {
  const styleChildren = [];
  if (size) {
    styleChildren.push({ id: 'size', label: 'Tamanho', Component: SizePanel, props: { path: size.path, minKey: size.minKey, maxKey: size.maxKey }, errorPrefixes: [size.path] });
  }
  styleChildren.push(blockCss(block, cssScope, `no ${title.toLowerCase()}`));
  return {
    title,
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: title,
        children: [{ id: 'text', label: 'Texto', Component: TextPanel, props: { path, maxKey, label: title, hint, rows, paragraphs }, errorPrefixes: [path] }],
      },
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
    title: 'Banner (bloco 1)',
    block: 'banner',
    elements: [
      { id: 'banner-title', name: 'Título', desc: 'Título principal da página (h1). Sempre visível.', fixed: true, icon: I.title },
      { id: 'banner-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'banner.subtitleVisible', icon: I.subtitle },
      { id: 'banner-button', name: 'Botão', desc: 'Botão de ação (ex.: Get a Free Estimate).', path: 'banner.button.visible', icon: I.button },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BannerBackgroundPanel, errorPrefixes: ['banner.background'] },
      { id: 'layout', label: 'Alinhamento', Component: BannerLayoutPanel, errorPrefixes: ['banner.align', 'banner.valign', 'banner.contentWidth'] },
    ],
  }),
  'banner-title': textWindow({
    title: 'Título', path: 'banner.title', maxKey: 'titleMax', rows: 2, block: 'banner', cssScope: 'title',
    hint: 'É o título principal da página (h1): o Google usa para entender do que o site trata.',
    size: { path: 'banner.titleSize', minKey: 'titleSizeMin', maxKey: 'titleSizeMax' },
  }),
  'banner-subtitle': textWindow({
    title: 'Subtítulo', path: 'banner.subtitle', maxKey: 'subtitleMax', rows: 3, block: 'banner', cssScope: 'subtitle',
    hint: 'Frase de apoio abaixo do título.',
    size: { path: 'banner.subtitleSize', minKey: 'subtitleSizeMin', maxKey: 'subtitleSizeMax' },
  }),
  'banner-button': buttonWindow({ title: 'Botão do banner', block: 'banner', where: 'do banner' }),

  // ---------- Bloco 2 — serviços ----------
  services: blockWindow({
    title: 'Serviços (bloco 2)',
    block: 'services',
    elements: [
      { id: 'services-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'services-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'services.subtitleVisible', icon: I.subtitle },
      { id: 'services-cards', name: 'Cards', desc: (d) => `${d.services.items.length} serviço(s) com ícone, nome, descrição e link.`, fixed: true, icon: I.cards },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'services.background' }, errorPrefixes: ['services.background'] },
      { id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block: 'services', itemsName: 'cards' }, errorPrefixes: ['services.columns', 'services.headAlign'] },
    ],
  }),
  'services-title': textWindow({
    title: 'Título', path: 'services.title', maxKey: 'servicesTitleMax', rows: 2, block: 'services', cssScope: 'title',
    hint: 'Título da seção (h2).',
    size: { path: 'services.titleSize', minKey: 'servicesTitleSizeMin', maxKey: 'servicesTitleSizeMax' },
  }),
  'services-subtitle': textWindow({
    title: 'Subtítulo', path: 'services.subtitle', maxKey: 'servicesSubtitleMax', rows: 3, block: 'services', cssScope: 'subtitle',
    hint: 'Frase de apoio abaixo do título da seção.',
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

  // ---------- Bloco 3 — sobre a empresa ----------
  about: blockWindow({
    title: 'Sobre (bloco 3)',
    block: 'about',
    elements: [
      { id: 'about-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'about-text', name: 'Texto', desc: 'Parágrafo sobre a empresa.', fixed: true, icon: I.text },
      { id: 'about-stats', name: 'Números', desc: (d) => `${d.about.stats.length} destaque(s) (ex.: 15+ anos).`, path: 'about.statsVisible', icon: I.stats },
      { id: 'about-button', name: 'Botão', desc: 'Botão para a página Sobre.', path: 'about.button.visible', icon: I.button },
      { id: 'about-image', name: 'Imagem', desc: (d) => (d.about.image ? 'Foto ao lado do texto.' : 'Nenhuma imagem enviada ainda.'), path: 'about.imageVisible', icon: I.image },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'about.background' }, errorPrefixes: ['about.background'] },
      { id: 'layout', label: 'Layout', Component: AboutLayoutPanel, errorPrefixes: ['about.imageSide'] },
    ],
  }),
  'about-title': textWindow({
    title: 'Título', path: 'about.title', maxKey: 'aboutTitleMax', rows: 2, block: 'about', cssScope: 'title',
    hint: 'Título da seção (h2).',
    size: { path: 'about.titleSize', minKey: 'aboutTitleSizeMin', maxKey: 'aboutTitleSizeMax' },
  }),
  'about-text': textWindow({
    title: 'Texto', path: 'about.text', maxKey: 'aboutTextMax', rows: 7, block: 'about', cssScope: 'text',
    hint: 'Apresente a empresa em poucas frases: experiência, diferenciais e compromisso.',
  }),
  'about-stats': {
    title: 'Números',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Números', children: [{ id: 'list', label: 'Lista', Component: AboutStatsPanel, errorPrefixes: ['about.stats'] }] },
      { id: 'style', label: 'Estilo', children: [blockCss('about', 'stats', 'nos números')] },
    ],
  },
  'about-button': buttonWindow({ title: 'Botão (Sobre)', block: 'about', where: 'do bloco Sobre' }),
  'about-image': {
    title: 'Imagem (Sobre)',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Imagem', children: [{ id: 'upload', label: 'Enviar e descrever', Component: AboutImagePanel, errorPrefixes: ['about.image', 'about.imageAlt'] }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'look', label: 'Aparência', Component: AboutImageStylePanel, errorPrefixes: ['about.imageRadius'] },
          blockCss('about', 'image', 'na imagem'),
        ],
      },
    ],
  },

  // ---------- Bloco 4 — projetos (portfólio) ----------
  projects: blockWindow({
    title: 'Projetos (bloco 4)',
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
  'projects-title': textWindow({
    title: 'Título', path: 'projects.title', maxKey: 'servicesTitleMax', rows: 2, block: 'projects', cssScope: 'title',
    hint: 'Título da seção (h2).',
    size: { path: 'projects.titleSize', minKey: 'servicesTitleSizeMin', maxKey: 'servicesTitleSizeMax' },
  }),
  'projects-subtitle': textWindow({
    title: 'Subtítulo', path: 'projects.subtitle', maxKey: 'servicesSubtitleMax', rows: 3, block: 'projects', cssScope: 'subtitle',
    hint: 'Frase de apoio abaixo do título da seção.',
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
    title: 'Depoimentos (bloco 5)',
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
  'testimonials-title': textWindow({
    title: 'Título', path: 'testimonials.title', maxKey: 'servicesTitleMax', rows: 2, block: 'testimonials', cssScope: 'title',
    hint: 'Título da seção (h2).',
    size: { path: 'testimonials.titleSize', minKey: 'servicesTitleSizeMin', maxKey: 'servicesTitleSizeMax' },
  }),
  'testimonials-subtitle': textWindow({
    title: 'Subtítulo', path: 'testimonials.subtitle', maxKey: 'servicesSubtitleMax', rows: 3, block: 'testimonials', cssScope: 'subtitle',
    hint: 'Frase de apoio abaixo do título da seção.',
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

  // ---------- Bloco 6 — chamada final + contato ----------
  contact: blockWindow({
    title: 'Contato (bloco 6)',
    block: 'contact',
    elements: [
      { id: 'contact-title', name: 'Título', desc: 'Chamada final (h2).', fixed: true, icon: I.title },
      { id: 'contact-text', name: 'Texto', desc: 'Frase curta abaixo do título.', path: 'contact.textVisible', icon: I.text },
      { id: 'contact-button', name: 'Botão', desc: 'Botão de ação (ex.: Get a Free Estimate).', path: 'contact.button.visible', icon: I.button },
      { id: 'contact-info', name: 'Contatos', desc: (d) => `${d.contact.info.length} contato(s): telefone, e-mail, área, horário.`, path: 'contact.infoVisible', icon: I.contact },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'contact.background' }, errorPrefixes: ['contact.background'] },
      { id: 'layout', label: 'Layout', Component: ContactLayoutPanel, errorPrefixes: ['contact.align'] },
    ],
    models: { id: 'pick', label: 'Escolher modelo', Component: ContactModelsPanel, errorPrefixes: ['contact.model'] },
  }),
  'contact-title': textWindow({
    title: 'Título', path: 'contact.title', maxKey: 'contactTitleMax', rows: 2, block: 'contact', cssScope: 'title',
    hint: 'Última chamada da página: convide o visitante a dar o próximo passo.',
    size: { path: 'contact.titleSize', minKey: 'contactTitleSizeMin', maxKey: 'contactTitleSizeMax' },
  }),
  'contact-text': textWindow({
    title: 'Texto', path: 'contact.text', maxKey: 'contactTextMax', rows: 3, block: 'contact', cssScope: 'text',
    hint: 'Uma frase curta reforçando a vantagem (ex.: orçamento grátis, sem compromisso).',
  }),
  'contact-button': buttonWindow({ title: 'Botão (Contato)', block: 'contact', where: 'da chamada final' }),
  'contact-info': {
    title: 'Contatos',
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Contatos', children: [{ id: 'list', label: 'Lista de contatos', Component: ContactInfoPanel, errorPrefixes: ['contact.info'] }] },
      { id: 'style', label: 'Estilo', children: [blockCss('contact', 'info', 'na faixa de contatos')] },
    ],
  },
};

/** Em qual elemento da home um campo/erro pertence. */
export function homeRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'banner') {
    if (field === 'css') return { title: 'banner-title', subtitle: 'banner-subtitle', button: 'banner-button' }[sub] ?? 'banner';
    if (field === 'title' || field === 'titleSize') return 'banner-title';
    if (field === 'subtitle' || field === 'subtitleSize') return 'banner-subtitle';
    if (field === 'button' || field === 'buttonStyle') return 'banner-button';
    return 'banner';
  }
  if (block === 'services') {
    if (field === 'css') return { title: 'services-title', subtitle: 'services-subtitle', card: 'services-cards' }[sub] ?? 'services';
    if (field === 'title' || field === 'titleSize') return 'services-title';
    if (field === 'subtitle') return 'services-subtitle';
    if (field === 'items' || field === 'card' || field === 'linkLabel') return 'services-cards';
    return 'services';
  }
  if (block === 'about') {
    if (field === 'css') return { title: 'about-title', text: 'about-text', stats: 'about-stats', button: 'about-button', image: 'about-image' }[sub] ?? 'about';
    if (field === 'title' || field === 'titleSize') return 'about-title';
    if (field === 'text') return 'about-text';
    if (field === 'stats') return 'about-stats';
    if (field === 'button' || field === 'buttonStyle') return 'about-button';
    if (field === 'image' || field === 'imageAlt' || field === 'imageRadius') return 'about-image';
    return 'about';
  }
  if (block === 'projects') {
    if (field === 'css') return { title: 'projects-title', subtitle: 'projects-subtitle', item: 'projects-items', button: 'projects-button' }[sub] ?? 'projects';
    if (field === 'title' || field === 'titleSize') return 'projects-title';
    if (field === 'subtitle') return 'projects-subtitle';
    if (field === 'items' || field === 'radius') return 'projects-items';
    if (field === 'button' || field === 'buttonStyle') return 'projects-button';
    return 'projects';
  }
  if (block === 'testimonials') {
    if (field === 'css') return { title: 'testimonials-title', subtitle: 'testimonials-subtitle', item: 'testimonials-items' }[sub] ?? 'testimonials';
    if (field === 'title' || field === 'titleSize') return 'testimonials-title';
    if (field === 'subtitle') return 'testimonials-subtitle';
    if (field === 'items' || field === 'radius') return 'testimonials-items';
    return 'testimonials';
  }
  if (block === 'contact') {
    if (field === 'css') return { title: 'contact-title', text: 'contact-text', button: 'contact-button', info: 'contact-info' }[sub] ?? 'contact';
    if (field === 'title' || field === 'titleSize') return 'contact-title';
    if (field === 'text') return 'contact-text';
    if (field === 'button' || field === 'buttonStyle') return 'contact-button';
    if (field === 'info') return 'contact-info';
    return 'contact';
  }
  return null;
}
