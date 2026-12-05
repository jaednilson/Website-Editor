/** Janela das Configurações do site (engrenagem ao lado da barra do editor). Componente "site". */
import CssPanel from './CssPanel.jsx';
import { SiteColorsPanel, SiteFontsPanel, SiteLayoutPanel } from './SiteSettingsPanels.jsx';

export const SITE_PANELS = {
  settings: {
    title: 'Configurações do site',
    defaultTab: 'colors',
    tabs: [
      { id: 'colors', label: 'Cores', children: [{ id: 'palette', label: 'Cores do site', Component: SiteColorsPanel, errorPrefixes: ['colors'] }] },
      { id: 'fonts', label: 'Fontes', children: [{ id: 'type', label: 'Títulos e texto', Component: SiteFontsPanel, errorPrefixes: ['fonts'] }] },
      { id: 'layout', label: 'Layout', children: [{ id: 'width', label: 'Largura', Component: SiteLayoutPanel, errorPrefixes: ['layout'] }] },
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
