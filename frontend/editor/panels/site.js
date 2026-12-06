/** Janela das Configurações do site (engrenagem ao lado da barra do editor). Componente "site". */
import CssPanel from './CssPanel.jsx';
import BlocksListPanel from './BlocksListPanel.jsx';
import { SiteBgColorsPanel, SiteButtonColorsPanel, SiteFontsPanel, SiteLayoutPanel, SiteTextColorsPanel } from './SiteSettingsPanels.jsx';

export const SITE_PANELS = {
  settings: {
    title: 'Configurações do site',
    defaultTab: 'colors',
    tabs: [
      {
        id: 'colors',
        label: 'Cores',
        children: [
          { id: 'bg', label: 'Fundo', Component: SiteBgColorsPanel, errorPrefixes: ['colors.bg', 'colors.surface'] },
          { id: 'text', label: 'Textos', Component: SiteTextColorsPanel, errorPrefixes: ['colors.text'] },
          { id: 'buttons', label: 'Botões', Component: SiteButtonColorsPanel, errorPrefixes: ['colors.accent', 'colors.primary'] },
        ],
      },
      { id: 'fonts', label: 'Fontes', children: [
        { id: 'heading', label: 'Título', Component: SiteFontsPanel, props: { which: 'heading' }, errorPrefixes: ['fonts.heading'] },
        { id: 'body', label: 'Texto', Component: SiteFontsPanel, props: { which: 'body' }, errorPrefixes: ['fonts.body', 'fonts.baseSize'] },
        { id: 'menu', label: 'Menu', Component: SiteFontsPanel, props: { which: 'menu' }, errorPrefixes: ['fonts.menu'] },
      ] },
      { id: 'layout', label: 'Layout', children: [{ id: 'width', label: 'Largura', Component: SiteLayoutPanel, errorPrefixes: ['layout'] }] },
      { id: 'blocks', label: 'Blocos', children: [{ id: 'models', label: 'Modelos', Component: BlocksListPanel, errorPrefixes: [] }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [{
          id: 'css', label: 'CSS global', Component: CssPanel,
          props: { scope: 'site', scopeLabel: 'na página inteira (body)', cssPath: 'css' },
          errorPrefixes: ['css.site'],
        }],
      },
    ],
  },
};

/** Todo campo das configurações pertence à mesma janela. */
export const siteRegionOf = () => 'settings';
