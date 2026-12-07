/** Janela das Configurações do site (engrenagem ao lado da barra do editor). Componente "site". */
import CssPanel from './CssPanel.jsx';
import BlocksListPanel from './BlocksListPanel.jsx';
import MailPanel from './MailPanel.jsx';
import { SiteBgColorsPanel, SiteButtonColorsPanel, SiteFontsPanel, SiteLayoutPanel, SiteTextColorsPanel } from './SiteSettingsPanels.jsx';

const colorOption = (id, label, Component, keys) => ({
  id, label, Component,
  errorPrefixesByDevice: {
    desktop: keys.map((key) => `colors.${key}`),
    mobile: keys.map((key) => `colors.mobile.${key}`),
  },
});

const fontOption = (which, label, errorPrefixes = []) => ({
  id: which, label, Component: SiteFontsPanel, props: { which }, errorPrefixes,
  errorPrefixesByDevice: {
    desktop: [`fonts.${which}`, `fonts.${which}Family`],
    mobile: [`fonts.mobile.${which}`, `fonts.mobile.${which}Family`],
  },
});

export const SITE_PANELS = {
  settings: {
    title: 'Configurações do site',
    defaultTab: 'colors',
    tabs: [
      {
        id: 'colors',
        label: 'Cores',
        children: [
          colorOption('bg', 'Fundo', SiteBgColorsPanel, ['bg', 'surface']),
          colorOption('text', 'Textos', SiteTextColorsPanel, ['text', 'textDark']),
          colorOption('buttons', 'Botões', SiteButtonColorsPanel, ['accent', 'primary']),
        ],
      },
      { id: 'fonts', label: 'Fontes', children: [
        fontOption('heading', 'Título'),
        fontOption('body', 'Texto', ['fonts.baseSize']),
        fontOption('menu', 'Menu'),
      ] },
      { id: 'layout', label: 'Layout', children: [{ id: 'width', label: 'Largura', Component: SiteLayoutPanel, errorPrefixes: ['layout'] }] },
      { id: 'blocks', label: 'Blocos', children: [{ id: 'models', label: 'Modelos', Component: BlocksListPanel, errorPrefixes: [] }] },
      { id: 'mail', label: 'E-mail', children: [{ id: 'smtp', label: 'SMTP', Component: MailPanel, errorPrefixes: [] }] },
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
