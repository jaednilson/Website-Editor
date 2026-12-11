import CssPanel from '../CssPanel.jsx';
import { BANNER_BG, BannerBgColorPanel, BannerBgImagePanel } from './BannerBgPanels.jsx';

/**
 * Componente "Estilo" de bloco — o mesmo para todo bloco que tiver um (hoje: Banner e Sobre).
 * Toda mudança aqui vale para todos (regra do usuário, 2026-12-08).
 *
 *   Imagem de fundo | [extras do bloco] | Cor de fundo | CSS
 *
 *  bg      onde ficam a imagem, a cor e a película do bloco (ver BANNER_BG / ABOUT_BG em BannerBgPanels.jsx)
 *  extras  abas filhas que só esse bloco tem, logo depois da Imagem de fundo (ex.: Sobre › Altura do bloco)
 *  css     escopo e rótulo do CSS do bloco inteiro; FieldComponent opcional escolhe a estrutura do campo
 */
export function blockStyleTab({ block, bg, extras = [], css }) {
  return {
    id: 'style',
    label: 'Estilo',
    children: [
      {
        id: 'image', label: 'Imagem de fundo', Component: BannerBgImagePanel, props: { cfg: bg },
        errorPrefixesByDevice: {
          desktop: [`${bg.imgPath}.image`, `${bg.imgPath}.focus`],
          mobile: [`${bg.imgPath}.imageMobile`, `${bg.imgPath}.focusMobile`],
        },
      },
      ...extras,
      { id: 'color', label: 'Cor de fundo', Component: BannerBgColorPanel, props: { cfg: bg }, errorPrefixes: [bg.colorPath, bg.overlayPath] },
      {
        id: 'css', label: 'CSS', Component: CssPanel,
        props: { scope: css.scope, scopeLabel: css.label, cssPath: `${block}.css`, FieldComponent: css.FieldComponent },
        errorPrefixes: [`${block}.css.${css.scope}`],
      },
    ],
  };
}

export { BANNER_BG };
