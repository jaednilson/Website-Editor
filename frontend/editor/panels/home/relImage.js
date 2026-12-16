import CssPanel from '../CssPanel.jsx';
import { RadiusPanel } from '../about/AboutPagePanels.jsx';
import BannerImagePanel, { RelImageAlignPanel } from './BannerImagePanel.jsx';

/**
 * Elemento global "Imagem relativa" (2026-12-15): o clone da Imagem absoluta que segue o fluxo do bloco
 * (não sobrepõe o texto). Fica depois do Botão CTA e pode ser arrastada para o Container.
 *
 *  Imagem   envio (+ retângulo "falta imagem"), texto alternativo, Tamanho e Aspecto — Desktop e Mobile independentes
 *  Posição  alinhamento Esquerda / Centro / Direita e Margens horizontal / vertical (Mobile: próprios ou iguais ao Desktop)
 *  Estilo   arredondamento + CSS da imagem
 *
 * Campos no conteúdo do bloco (<block>.*), normalizados por App\Content\BlockGlobals::relImageData().
 */
export const REL_IMAGE_FIELDS = [
  'relImage', 'relImageSrcMobile', 'relImageAlt', 'relImageVisible', 'relImageMobile', 'relImageScale', 'relImageScaleMobile',
  'relImageAspect', 'relImageAspectMobile', 'relImageAlign', 'relImageAlignMobile', 'relImageRadius',
  'relImageMarginX', 'relImageMarginY', 'relImageMarginXMobile', 'relImageMarginYMobile', 'relImageFocus', 'relImageFocusMobile',
  // img_container (protótipo, 2026-12-15)
  'relImageSize', 'relImageSizeMobile', 'relImageBox', 'relImageBoxMobile',
  'relImageMt', 'relImageMr', 'relImageMb', 'relImageMl', 'relImageMtMobile', 'relImageMrMobile', 'relImageMbMobile', 'relImageMlMobile',
];

/**
 * proto (2026-12-15; App\Content\BlockRegistry::isProto): Imagem = só envio e texto alternativo (sem Tamanho e sem
 * Foco); Posição = Alinhamento (dentro do img_container), Aspecto, Tamanho da imagem, Largura do img_container e as
 * margens top/right/bottom/left do img_container dentro do Container.
 */
/**
 * sizeInPosition (Topo da página, 2026-12-15): Tamanho e Aspecto saem da aba Imagem e vão para a Posição; sem Foco
 * da imagem por enquanto (o site ignora o salvo: BlockGlobals::relImage).
 */
export function relImageWindow({ block, preset, proto = false, sizeInPosition = false }) {
  const f = (name) => `${block}.${name}`;
  const boxFields = ['relImageAspect', 'relImageAspectMobile', 'relImageSize', 'relImageSizeMobile', 'relImageBox', 'relImageBoxMobile',
    ...['Mt', 'Mr', 'Mb', 'Ml'].flatMap((s) => [`relImage${s}`, `relImage${s}Mobile`])];
  return {
    title: 'Imagem relativa',
    defaultTab: 'image',
    tabs: [
      {
        id: 'image',
        label: 'Imagem',
        children: [{
          id: 'upload', label: 'Enviar imagem', Component: BannerImagePanel,
          props: proto || sizeInPosition
            ? { block, preset, field: 'relImage', mobileFile: true, scale: false, aspect: false }
            : { block, preset, field: 'relImage', focus: true, mobileFile: true, edgeHint: 'A imagem nunca passa da largura da coluna: se não couber, diminui junto.' },
          errorPrefixes: [f('relImage'), f('relImageSrcMobile'), f('relImageAlt'), f('relImageScale'), f('relImageAspect'), f('relImageScaleMobile'), f('relImageAspectMobile'), f('relImageFocus'), f('relImageFocusMobile')],
        }],
      },
      {
        id: 'position',
        label: 'Posição',
        children: [proto ? {
          id: 'align', label: 'Alinhamento', Component: RelImageAlignPanel, props: { block, proto: true },
          errorPrefixes: [f('relImageAlign'), f('relImageAlignMobile'), ...boxFields.map(f)],
        } : {
          id: 'align', label: 'Alinhamento', Component: RelImageAlignPanel, props: { block, preset, sizeAspect: sizeInPosition },
          errorPrefixes: [f('relImageAlign'), f('relImageAlignMobile'), f('relImageMarginX'), f('relImageMarginY'), f('relImageMarginXMobile'), f('relImageMarginYMobile'),
            ...(sizeInPosition ? [f('relImageScale'), f('relImageScaleMobile'), f('relImageAspect'), f('relImageAspectMobile'), f('relImageRadius')] : [])],
        }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          // Topo da página (2026-12-15): o Arredondamento foi para a Posição (último ajuste)
          ...(sizeInPosition ? [] : [{
            id: 'look', label: 'Aparência', Component: RadiusPanel, errorPrefixes: [f('relImageRadius')],
            props: {
              path: f('relImageRadius'), maxKey: 'imageRadiusMax', label: 'Arredondamento (border-radius)',
              classes: { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' },
            },
          }]),
          {
            id: 'css', label: 'CSS', Component: CssPanel,
            props: { scope: 'relImage', scopeLabel: 'na imagem relativa', cssPath: f('css') }, errorPrefixes: [f('css.relImage')],
          },
        ],
      },
    ],
  };
}
