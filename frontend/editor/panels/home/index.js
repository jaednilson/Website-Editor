import CssPanel from '../CssPanel.jsx';
import BannerElementsPanel from './BannerElementsPanel.jsx';
import BannerBackgroundPanel from './BannerBackgroundPanel.jsx';
import BannerLayoutPanel from './BannerLayoutPanel.jsx';
import BannerTextPanel from './BannerTextPanel.jsx';
import BannerTextStylePanel from './BannerTextStylePanel.jsx';
import BannerButtonPanel from './BannerButtonPanel.jsx';
import BannerButtonStylePanel from './BannerButtonStylePanel.jsx';

/** CSS personalizado de um escopo do banner (HomeSchema::SCOPES no PHP). */
const bannerCss = (scope, scopeLabel) => ({
  id: 'css',
  label: 'CSS personalizado',
  Component: CssPanel,
  props: { scope, scopeLabel, cssPath: 'banner.css' },
  errorPrefixes: [`banner.css.${scope}`],
});

/** Janelas de edição do componente "home" (padrão descrito em panels/index.js). */
export const HOME_PANELS = {
  // Bloco 1 — banner principal (clique no fundo do bloco)
  banner: {
    title: 'Banner (bloco 1)',
    defaultTab: 'elements',
    tabs: [
      {
        id: 'elements',
        label: 'Elementos',
        children: [
          { id: 'list', label: 'Adicionar ou remover', Component: BannerElementsPanel, errorPrefixes: ['banner.subtitleVisible'] },
        ],
      },
      {
        id: 'block',
        label: 'Bloco',
        children: [
          { id: 'background', label: 'Fundo', Component: BannerBackgroundPanel, errorPrefixes: ['banner.background'] },
          { id: 'layout', label: 'Alinhamento', Component: BannerLayoutPanel, errorPrefixes: ['banner.align', 'banner.valign', 'banner.contentWidth'] },
        ],
      },
      { id: 'style', label: 'Estilo', children: [bannerCss('banner', 'no bloco inteiro')] },
    ],
  },
  'banner-title': {
    title: 'Título',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Título',
        children: [{ id: 'text', label: 'Texto', Component: BannerTextPanel, props: { field: 'title' }, errorPrefixes: ['banner.title'] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'size', label: 'Tamanho', Component: BannerTextStylePanel, props: { field: 'title' }, errorPrefixes: ['banner.titleSize'] },
          bannerCss('title', 'no título'),
        ],
      },
    ],
  },
  'banner-subtitle': {
    title: 'Subtítulo',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Subtítulo',
        children: [{ id: 'text', label: 'Texto', Component: BannerTextPanel, props: { field: 'subtitle' }, errorPrefixes: ['banner.subtitle'] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'size', label: 'Tamanho', Component: BannerTextStylePanel, props: { field: 'subtitle' }, errorPrefixes: ['banner.subtitleSize'] },
          bannerCss('subtitle', 'no subtítulo'),
        ],
      },
    ],
  },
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
          bannerCss('button', 'no botão do banner'),
        ],
      },
    ],
  },
};

/** Em qual elemento da home um campo/erro pertence. */
export function homeRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block !== 'banner') return null;
  if (field === 'css') return { title: 'banner-title', subtitle: 'banner-subtitle', button: 'banner-button' }[sub] ?? 'banner';
  if (field === 'title' || field === 'titleSize') return 'banner-title';
  if (field === 'subtitle' || field === 'subtitleSize') return 'banner-subtitle';
  if (field === 'button' || field === 'buttonStyle') return 'banner-button';
  return 'banner';
}
