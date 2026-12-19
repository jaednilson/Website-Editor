import LogoPanel from './LogoPanel.jsx';
import LogoMobilePanel from './LogoMobilePanel.jsx';
import LogoStylePanel from './LogoStylePanel.jsx';
import NavPanel from './NavPanel.jsx';
import NavButtonsPanel from './NavButtonsPanel.jsx';
import PhonePanel from './PhonePanel.jsx';
import CtaPanel from './CtaPanel.jsx';
import { BackgroundImagePanel } from './BackgroundPanel.jsx';
import ThemePanel from './ThemePanel.jsx';
import CssPanel from './CssPanel.jsx';
import ElementsPanel from './ElementsPanel.jsx';
import CtaStylePanel from './CtaStylePanel.jsx';
import PhoneModelsPanel from './PhoneModelsPanel.jsx';
import SearchPanel from './SearchPanel.jsx';
import { socialTabs } from './parts/SocialPanels.jsx';
import HeaderModelsPanel from './HeaderModelsPanel.jsx';
import HeaderMobileModelsPanel from './HeaderMobileModelsPanel.jsx';
import CtaModelsPanel from './CtaModelsPanel.jsx';
import NavModelsPanel from './NavModelsPanel.jsx';
import FaviconPanel from './FaviconPanel.jsx';
import HeaderHeightPanel from './HeaderHeightPanel.jsx';
import { HeaderSettingsPanel } from './HeaderScrollPanels.jsx';

/** Aba filha padrão de CSS personalizado de um componente (HeaderStyles::SCOPES no PHP). */
const cssTab = (scope, scopeLabel, extra = {}) => ({
  id: 'css',
  label: 'CSS',
  Component: CssPanel,
  props: { scope, scopeLabel, ...extra },
  errorPrefixes: [`css.${scope}`],
});

/** Janelas de edição do componente "header" (padrão descrito em panels/index.js). */
export const HEADER_PANELS = {
  background: {
    title: 'Header',
    defaultTab: 'elements',
    tabs: [
      {
        id: 'elements',
        label: 'Elementos',
        children: [
          // 2026-12-18 (modelo do usuário): Elementos de Página | Elementos Opcionais
          { id: 'list', label: 'Elementos de Página', Component: ElementsPanel, props: { group: 'theme' }, errorPrefixes: ['elements'] },
          { id: 'page', label: 'Elementos Opcionais', Component: ElementsPanel, props: { group: 'page' }, errorPrefixes: ['elements.social'] },
        ],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'image', label: 'Imagem de fundo', Component: BackgroundImagePanel,
            // a Cor de fundo fica no fim deste painel (2026-12-12)
            errorPrefixes: ['background.overlay'],
            errorPrefixesByDevice: { desktop: ['background.image', 'background.posY', 'background.color'], mobile: ['background.imageMobile', 'background.posYMobile', 'background.colorMobile'] },
          },
          cssTab('header', 'no header inteiro'),
        ],
      },
      {
        id: 'models',
        label: 'Modelos',
        children: [
          { id: 'desktop', label: 'Desktop', device: 'desktop', Component: HeaderModelsPanel, errorPrefixes: ['model'] },
          { id: 'mobile', label: 'Nav menu', device: 'mobile', Component: HeaderMobileModelsPanel, props: { part: 'bar' } },
          { id: 'site-nav', label: 'Site nav', device: 'mobile', Component: HeaderMobileModelsPanel, props: { part: 'nav' } },
        ],
      },
      // ⚙ (2026-12-18): Altura (antes em Estilo) e a rolagem (antes em Estilo › Imagem de fundo)
      {
        id: 'gear',
        label: 'Configurações do header',
        icon: 'gear',
        children: [
          {
            id: 'height', label: 'Altura', Component: HeaderHeightPanel,
            errorPrefixesByDevice: { desktop: ['height'], mobile: ['heightMobile'] },
          },
          { id: 'settings', label: 'Configuração', Component: HeaderSettingsPanel, errorPrefixes: ['overlayFixed', 'transparent', 'background.scrollTransparency'] },
        ],
      },
    ],
  },
  // Abertas pela lista de Elementos (o X volta para ela): não têm área própria no site.
  theme: {
    title: 'Theme',
    parent: 'background',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Theme', children: [{ id: 'color', label: 'Cor do tema', Component: ThemePanel, errorPrefixes: ['themeColor'] }] },
    ],
  },
  favicon: {
    title: 'Favicon',
    parent: 'background',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Favicon', children: [{ id: 'upload', label: 'Ícone da aba', Component: FaviconPanel, errorPrefixes: ['favicon'] }] },
    ],
  },
  logo: {
    title: 'Logotipo',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Logo image',
        children: [
          { id: 'desktop', label: 'Desktop', device: 'desktop', Component: LogoPanel, errorPrefixes: ['logo.image', 'logo.alt', 'logo.text', 'logo.displayHeight'] },
          { id: 'mobile', label: 'Mobile', device: 'mobile', Component: LogoMobilePanel, errorPrefixes: ['logo.imageMobile', 'logo.displayHeightMobile'] },
        ],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'desktop', label: 'Desktop', device: 'desktop', Component: LogoStylePanel, props: { device: 'desktop' },
            errorPrefixes: ['css.logo'],
          },
          {
            id: 'mobile', label: 'Mobile', device: 'mobile', Component: LogoStylePanel, props: { device: 'mobile' },
            errorPrefixes: ['css.logoMobile'],
          },
        ],
      },
    ],
  },
  nav: {
    title: 'Menu',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Navegação',
        children: [
          { id: 'items', label: 'Itens do menu', Component: NavPanel, errorPrefixes: ['nav'] },
        ],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'colors', label: 'Cores', Component: NavButtonsPanel, props: { section: 'colors' },
            errorPrefixes: ['navStyle.normal.bg', 'navStyle.normal.color', 'navStyle.hover.bg', 'navStyle.hover.color'],
          },
          {
            id: 'borders', label: 'Bordas', Component: NavButtonsPanel, props: { section: 'borders' },
            errorPrefixes: ['navStyle.normal.border', 'navStyle.hover.border', 'navStyle.radius', 'navCurrent'],
            errorPrefixesByDevice: {
              desktop: ['navStyle.normal.border', 'navStyle.radius', 'navCurrent'],
              mobile: ['navStyle.mobile', 'navCurrent.mobile'],
            },
          },
          {
            id: 'size', label: 'Largura e Texto', Component: NavButtonsPanel, props: { section: 'size' },
            errorPrefixes: ['navStyle.width', 'navStyle.fontSize', 'navStyle.transform'],
          },
          cssTab('nav', 'no menu', {
            placeholder: 'gap: 8px;\n\n& a {\n  letter-spacing: .03em;\n}\n\n& a:hover {\n  opacity: .85;\n}',
          }),
        ],
      },
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: NavModelsPanel, errorPrefixes: [] }],
      },
    ],
  },
  search: {
    title: 'Busca',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Busca',
        children: [{ id: 'text', label: 'Texto e destino', Component: SearchPanel, errorPrefixes: ['search'] }],
      },
      { id: 'style', label: 'Estilo', children: [cssTab('search', 'no campo de busca')] },
    ],
  },
  social: {
    title: 'Social',
    defaultTab: 'content',
    tabs: socialTabs('social', {
      extraStyleTabs: [cssTab('social', 'no Social (.social_icons)', {
        placeholder: 'border-radius: 8px;\n\n& .social_icons__link {\n  border: 1px solid currentColor;\n}',
      })],
    }),
  },
  phone: {
    title: 'Telefone',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Telefone',
        children: [{ id: 'number', label: 'Número e texto', Component: PhonePanel, errorPrefixes: ['phone.label', 'phone.number'] }],
      },
      { id: 'style', label: 'Estilo', children: [cssTab('phone', 'no telefone')] },
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: PhoneModelsPanel, errorPrefixes: ['phone.model', 'phone.caption'] }],
      },
    ],
  },
  cta: {
    title: 'Botão CTA',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Botão de ação',
        children: [{ id: 'link', label: 'Texto e link', Component: CtaPanel, errorPrefixes: ['cta'] }],
      },
      {
        id: 'style',
        label: 'Estilo',
        // Mesmos parâmetros dos botões do menu (componente ButtonStylePanel).
        children: [
          {
            id: 'colors', label: 'Cores', Component: CtaStylePanel, props: { section: 'colors' },
            errorPrefixes: ['ctaStyle.normal.bg', 'ctaStyle.normal.color', 'ctaStyle.hover.bg', 'ctaStyle.hover.color'],
          },
          {
            id: 'borders', label: 'Bordas', Component: CtaStylePanel, props: { section: 'borders' },
            errorPrefixes: ['ctaStyle.normal.border', 'ctaStyle.hover.border', 'ctaStyle.radius'],
          },
          {
            id: 'size', label: 'Largura e Texto', Component: CtaStylePanel, props: { section: 'size' },
            errorPrefixes: ['ctaStyle.width', 'ctaStyle.fontSize', 'ctaStyle.transform'],
          },
          cssTab('cta', 'no botão de ação'),
        ],
      },
      {
        id: 'models',
        label: 'Modelos',
        children: [{ id: 'pick', label: 'Escolher modelo', Component: CtaModelsPanel, errorPrefixes: [] }],
      },
    ],
  },
};

// Janela do Header (regras só do Header, por enquanto): abas mães na ordem definida aqui
// (sem ordem alfabética) e aba filha única mostrada como nome, sem botão.
// Cada elemento (Logotipo, Menu...) abre dentro da janela do Header: o X volta para a lista de Elementos.
for (const [type, def] of Object.entries(HEADER_PANELS)) {
  def.keepOrder = true;
  def.plainSingle = true;
  if (type !== 'background') def.parent = 'background';
}

/** Em qual elemento do header (janela) um campo/erro pertence. */
export function headerRegionOf(key) {
  const [head, scope] = key.split('.');
  if (head === 'navStyle') return 'nav';
  if (head === 'ctaStyle') return 'cta';
  if (head === 'navCurrent') return 'nav';
  if (head === 'elements') return 'background';
  if (head === 'overlayFixed' || head === 'transparent') return 'background'; // ⚙ (2026-12-18)
  if (head === 'model' || head === 'mobileModel' || head === 'mobilePageModels' || head === 'height' || head === 'heightMobile') return 'background';
  if (head === 'favicon') return 'favicon';
  if (head === 'themeColor') return 'theme';
  if (head === 'css') {
    if (scope === 'header') return 'background';
    if (scope.startsWith('logo')) return 'logo';
    return scope;
  }
  return head === 'layout' ? null : head;
}
