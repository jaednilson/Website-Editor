import CssPanel from '../CssPanel.jsx';
import BannerImagePanel, { BannerImagePositionPanel } from './BannerImagePanel.jsx';

/**
 * Componente "Imagem" (imagem SOLTA no bloco, posicionada pelas grades) — o mesmo para todo bloco
 * que tiver uma (hoje: Banner e Sobre). Toda mudança aqui vale para todos (regra do usuário, 2026-12-08).
 *
 *  Imagem   envio (+ retângulo "falta imagem"), texto alternativo, Personalizar tamanho, Aspecto
 *           — Desktop e Mobile independentes
 *  Exibir   pelo liga/desliga da Imagem em Elementos, conforme o dispositivo selecionado
 *           (Desktop = imageVisible, Mobile = imageMobile; independentes)
 *  Posição  grades 1x1 | 2x2 | 4 x 4 | 5 x 5 | 10 x 10 (Desktop e Mobile independentes)
 *  Estilo   CSS da imagem
 *
 * Campos no conteúdo do bloco (<block>.*): image, imageAlt, imageVisible, imageMobile, imageScale(+Mobile),
 * imageAspect(+Mobile), imagePosition(+Mobile) — normalizados por App\Content\HomeSchema::floatImage().
 */
export const FLOAT_IMAGE_FIELDS = [
  'image', 'imageAlt', 'imageVisible', 'imageMobile', 'imageScale', 'imageScaleMobile',
  'imageAspect', 'imageAspectMobile', 'imagePosition', 'imagePositionMobile',
];

const GRIDS = [['g1', '1x1', '1x1'], ['g2', '2x2', '2x2'], ['g4', '4 x 4', '4x4'], ['g5', '5 x 5', '5x5'], ['g10', '10 x 10', '10x10']];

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
        // Grades: o bloco dividido ao meio; cada uma com mais lugares que a anterior
        children: GRIDS.map(([id, label, grid]) => ({
          id, label, Component: BannerImagePositionPanel, props: { grid, block }, errorPrefixes: [f('imagePosition'), f('imagePositionMobile')],
        })),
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
