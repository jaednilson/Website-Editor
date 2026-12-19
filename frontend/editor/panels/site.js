/** Janela das Configurações do site (engrenagem ao lado da barra do editor). Componente "site". */
import BlocksListPanel from './BlocksListPanel.jsx';
import MailPanel from './MailPanel.jsx';
import { SiteColorsGroupPanel, SiteFontsGroupPanel, SiteLayoutPanel } from './SiteSettingsPanels.jsx';
import PagesPanel from './PagesPanel.jsx';

/**
 * Configurações do site (2026-12-18, conforme o modelo): Blocos | Estilo (Fontes, Cores) | Paginas | ⚙ (Site Config, Email).
 * Fontes e Cores guardam as opções de antes num Input Select (SiteFontsGroupPanel / SiteColorsGroupPanel).
 */
export const SITE_PANELS = {
  settings: {
    title: 'Configurações do site',
    keepOrder: true,
    defaultTab: 'blocks',
    tabs: [
      { id: 'blocks', label: 'Blocos', children: [{ id: 'models', label: 'Blocos', Component: BlocksListPanel, errorPrefixes: [] }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'fonts', label: 'Fontes', Component: SiteFontsGroupPanel,
            errorPrefixesByDevice: { desktop: ['fonts.heading', 'fonts.body', 'fonts.menu', 'fonts.baseSize'], mobile: ['fonts.mobile'] } },
          { id: 'colors', label: 'Cores', Component: SiteColorsGroupPanel,
            errorPrefixesByDevice: { desktop: ['colors.bg', 'colors.surface', 'colors.text', 'colors.accent', 'colors.primary'], mobile: ['colors.mobile'] } },
        ],
      },
      { id: 'pages', label: 'Paginas', children: [{ id: 'list', label: 'Gerenciamento de páginas', Component: PagesPanel, errorPrefixes: [] }] },
      {
        id: 'gear',
        label: 'Configurações',
        icon: 'gear',
        children: [
          { id: 'config', label: 'Site Config', Component: SiteLayoutPanel, errorPrefixes: ['layout'] },
          { id: 'mail', label: 'Email', Component: MailPanel, errorPrefixes: [] },
        ],
      },
    ],
  },
};

/** Todo campo das configurações pertence à mesma janela. */
export const siteRegionOf = () => 'settings';
