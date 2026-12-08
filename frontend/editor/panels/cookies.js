/**
 * Janela do componente "cookies" — Cookie Consent Banner (global, todas as páginas).
 * Textos | Categorias | Tags | Estilo (sempre a última).
 */
import {
  CookieBannerTextsPanel, CookieCategoryPanel, CookieColorsPanel, CookieCssPanel, CookieGooglePanel,
  CookieLinksPanel, CookieMetaPanel, CookieModePanel, CookiePrefsTextsPanel, CookieStylesPanel,
} from './CookiesPanels.jsx';

const texts = (keys) => keys.map((k) => `texts.${k}`);

export const COOKIES_PANELS = {
  banner: {
    title: 'Cookie Banner',
    // Banner › Elementos › Cookie Banner (2026-12-08): na Home, a janela abre dentro do Banner (X volta para ele)
    parent: (_cookies, site) => (site?.home ? 'home:banner' : null),
    keepOrder: true,
    plainSingle: true,
    defaultTab: 'texts',
    tabs: [
      {
        id: 'texts',
        label: 'Textos',
        children: [
          { id: 'banner', label: 'Banner', Component: CookieBannerTextsPanel, errorPrefixes: texts(['title', 'message', 'acceptAll', 'rejectAll', 'preferences']) },
          { id: 'prefs', label: 'Preferências', Component: CookiePrefsTextsPanel, errorPrefixes: texts(['prefsTitle', 'save']) },
          { id: 'links', label: 'Links', Component: CookieLinksPanel, errorPrefixes: [...texts(['settingsLink', 'privacyLabel']), 'privacyUrl'] },
        ],
      },
      {
        id: 'categories',
        label: 'Categorias',
        children: [
          { id: 'necessary', label: 'Necessários', Component: CookieCategoryPanel, props: { cat: 'necessary' }, errorPrefixes: ['categories.necessary'] },
          { id: 'analytics', label: 'Estatística', Component: CookieCategoryPanel, props: { cat: 'analytics' }, errorPrefixes: ['categories.analytics'] },
          { id: 'marketing', label: 'Marketing', Component: CookieCategoryPanel, props: { cat: 'marketing' }, errorPrefixes: ['categories.marketing'] },
        ],
      },
      {
        id: 'tags',
        label: 'Tags',
        children: [
          { id: 'mode', label: 'Exibição', Component: CookieModePanel, errorPrefixes: ['mode'] },
          { id: 'google', label: 'Google', Component: CookieGooglePanel, errorPrefixes: ['tags.google'] },
          { id: 'meta', label: 'Meta', Component: CookieMetaPanel, errorPrefixes: ['tags.meta'] },
        ],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'models', label: 'Estilos prontos', Component: CookieStylesPanel, errorPrefixes: ['style'] },
          { id: 'colors', label: 'Cores', Component: CookieColorsPanel, errorPrefixes: ['colors'] },
          { id: 'css', label: 'CSS', Component: CookieCssPanel, errorPrefixes: ['css'] },
        ],
      },
    ],
  },
};

/** Todo campo do banner pertence à mesma janela. */
export const cookiesRegionOf = () => 'banner';
