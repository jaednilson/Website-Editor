import CssPanel from '../CssPanel.jsx';
import BannerImagePanel, { ImagePositionPanel } from './BannerImagePanel.jsx';

/**
 * Componente "Imagem" (imagem SOLTA no bloco, posicionada pelas grades) — o mesmo para todo bloco
 * que tiver uma (hoje: Banner e Sobre). Toda mudança aqui vale para todos (regra do usuário, 2026-12-08).
 *
 *  Imagem   envio (+ retângulo "falta imagem"), texto alternativo, Personalizar tamanho, Aspecto
 *           — Desktop e Mobile independentes
 *  Exibir   pelo liga/desliga da Imagem em Elementos, conforme o dispositivo selecionado
 *           (Desktop = imageVisible, Mobile = imageMobile; independentes)
 *  Posição  .edweb_preview_position, grade 5 × 3 (Desktop e Mobile independentes; 2026-12-12, no lugar das grades 1x1…10x10)
 *  Estilo   CSS da imagem
 *
 * Campos no conteúdo do bloco (<block>.*): image, imageAlt, imageVisible, imageMobile, imageScale(+Mobile),
 * imageAspect(+Mobile), imagePosition(+Mobile) — normalizados por App\Content\HomeSchema::floatImage().
 */
export const FLOAT_IMAGE_FIELDS = [
  'image', 'imageAlt', 'imageVisible', 'imageMobile', 'imageScale', 'imageScaleMobile',
  'imageAspect', 'imageAspectMobile', 'imagePosition', 'imagePositionMobile',
];

export function floatImageWindow({ block, title, preset, cssLabel }) {
  const f = (name) => `${block}.${name}`;
  return {
    title,
    defaultTab: 'image',
    tabs: [
      {
        id: 'image',
        label: 'Imagem',
        children: [
          {
            id: 'upload', label: 'Enviar imagem', Component: BannerImagePanel, props: { block, preset },
            errorPrefixes: [f('image'), f('imageAlt'), f('imageScale'), f('imageAspect'), f('imageScaleMobile'), f('imageAspectMobile')],
          },
        ],
      },
      {
        id: 'position',
        label: 'Posição',
        children: [{
          id: 'grid', label: 'Posição', Component: ImagePositionPanel, props: { block }, errorPrefixes: [f('imagePosition'), f('imagePositionMobile')],
        }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [{
          id: 'css', label: 'CSS', Component: CssPanel,
          props: { scope: 'image', scopeLabel: cssLabel, cssPath: `${block}.css` }, errorPrefixes: [`${block}.css.image`],
        }],
      },
    ],
  };
}
