import CssPanel from '../CssPanel.jsx';
import TextPanel from './TextPanel.jsx';
import SizePanel from './SizePanel.jsx';
import BannerElementsPanel from './BannerElementsPanel.jsx';
import BannerBackgroundPanel from './BannerBackgroundPanel.jsx';
import BannerLayoutPanel from './BannerLayoutPanel.jsx';
import BannerButtonPanel from './BannerButtonPanel.jsx';
import BannerButtonStylePanel from './BannerButtonStylePanel.jsx';
import ServicesElementsPanel from './ServicesElementsPanel.jsx';
import { ServicesBackgroundPanel, ServicesLayoutPanel } from './ServicesBlockPanels.jsx';
import ServicesCardsPanel from './ServicesCardsPanel.jsx';
import ServicesCardStylePanel from './ServicesCardStylePanel.jsx';

/** CSS personalizado de um escopo de um bloco (HomeSchema::SCOPES / SERVICES_SCOPES no PHP). */
const blockCss = (block, scope, scopeLabel) => ({
  id: 'css',
  label: 'CSS personalizado',
  Component: CssPanel,
  props: { scope, scopeLabel, cssPath: `${block}.css` },
  errorPrefixes: [`${block}.css.${scope}`],
});

/** Janela de um texto de bloco (título, subtítulo): conteúdo | Estilo (tamanho opcional + CSS). */
function textWindow({ title, path, maxKey, hint, rows, size, block, cssScope }) {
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
        children: [{ id: 'text', label: 'Texto', Component: TextPanel, props: { path, maxKey, label: title, hint, rows }, errorPrefixes: [path] }],
      },
      { id: 'style', label: 'Estilo', children: styleChildren },
    ],
  };
}

/** Janelas de edição do componente "home" (padrão descrito em panels/index.js). */
export const HOME_PANELS = {
  // ---------- Bloco 1 — banner principal ----------
  banner: {
    title: 'Banner (bloco 1)',
    defaultTab: 'elements',
    tabs: [
      {
        id: 'elements',
        label: 'Elementos',
        children: [{ id: 'list', label: 'Adicionar ou remover', Component: BannerElementsPanel, errorPrefixes: ['banner.subtitleVisible'] }],
      },
      {
        id: 'block',
        label: 'Bloco',
        children: [
          { id: 'background', label: 'Fundo', Component: BannerBackgroundPanel, errorPrefixes: ['banner.background'] },
          { id: 'layout', label: 'Alinhamento', Component: BannerLayoutPanel, errorPrefixes: ['banner.align', 'banner.valign', 'banner.contentWidth'] },
        ],
      },
      { id: 'style', label: 'Estilo', children: [blockCss('banner', 'banner', 'no bloco inteiro')] },
    ],
  },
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
  'banner-button': {
    title: 'Botão do banner',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Botão',
        children: [{ id: 'link', label: 'Texto e link', Component: BannerButtonPanel, errorPrefixes: ['banner.button'] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        // Mesmo componente de estilo dos botões do header.
        children: [
          { id: 'button', label: 'Estilo do botão', Component: BannerButtonStylePanel, errorPrefixes: ['banner.buttonStyle'] },
          blockCss('banner', 'button', 'no botão do banner'),
        ],
      },
    ],
  },

  // ---------- Bloco 2 — serviços ----------
  services: {
    title: 'Serviços (bloco 2)',
    defaultTab: 'elements',
    tabs: [
      {
        id: 'elements',
        label: 'Elementos',
        children: [{ id: 'list', label: 'Adicionar ou remover', Component: ServicesElementsPanel, errorPrefixes: ['services.subtitleVisible'] }],
      },
      {
        id: 'block',
        label: 'Bloco',
        children: [
          { id: 'background', label: 'Fundo', Component: ServicesBackgroundPanel, errorPrefixes: ['services.background'] },
          { id: 'layout', label: 'Layout', Component: ServicesLayoutPanel, errorPrefixes: ['services.columns', 'services.headAlign'] },
        ],
      },
      { id: 'style', label: 'Estilo', children: [blockCss('services', 'services', 'no bloco inteiro')] },
    ],
  },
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
  return null;
}
