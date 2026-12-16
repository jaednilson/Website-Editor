import CssPanel from '../CssPanel.jsx';
import BannerImagePanel, { RelImageAlignPanel } from './BannerImagePanel.jsx';

/**
 * Elemento global "Imagem relativa" (2026-12-15): o clone da Imagem absoluta que segue o fluxo do bloco
 * (não sobrepõe o texto). Fica depois do Botão CTA e pode ser arrastada para o Container. A imagem fica dentro do
 * .img_container, que tem o tamanho dela. Igual em todo bloco (o ajuste nasceu no Topo da página).
 *
 *  Imagem   envio Desktop / Mobile (+ retângulo "falta imagem") e texto alternativo
 *  Posição  Alinhamento (dentro do img_container), Tamanho, Aspecto, Margens horizontal / vertical e Arredondamento
 *           (Mobile: próprios ou iguais ao Desktop; sem os botões "Voltar para …")
 *  Estilo   CSS da imagem
 * Sem Foco da imagem por enquanto (o salvo fica guardado; o site recorta no centro: BlockGlobals::relImage).
 *
 * Campos no conteúdo do bloco (<block>.*), normalizados por App\Content\BlockGlobals::relImageData().
 */
export const REL_IMAGE_FIELDS = [
  'relImage', 'relImageSrcMobile', 'relImageAlt', 'relImageVisible', 'relImageMobile', 'relImageScale', 'relImageScaleMobile',
  'relImageAspect', 'relImageAspectMobile', 'relImageAlign', 'relImageAlignMobile', 'relImageRadius',
  'relImageMarginX', 'relImageMarginY', 'relImageMarginXMobile', 'relImageMarginYMobile', 'relImageFocus', 'relImageFocusMobile',
];

export function relImageWindow({ block, preset }) {
  const f = (name) => `${block}.${name}`;
  return {
    title: 'Imagem relativa',
    defaultTab: 'image',
    tabs: [
      {
        id: 'image',
        label: 'Imagem',
        children: [{
          id: 'upload', label: 'Enviar imagem', Component: BannerImagePanel,
          props: { block, preset, field: 'relImage', mobileFile: true, scale: false, aspect: false },
          errorPrefixes: [f('relImage'), f('relImageSrcMobile'), f('relImageAlt')],
        }],
      },
      {
        id: 'position',
        label: 'Posição',
        children: [{
          id: 'align', label: 'Alinhamento', Component: RelImageAlignPanel, props: { block, preset },
          errorPrefixes: [f('relImageAlign'), f('relImageAlignMobile'), f('relImageScale'), f('relImageScaleMobile'), f('relImageAspect'), f('relImageAspectMobile'),
            f('relImageMarginX'), f('relImageMarginY'), f('relImageMarginXMobile'), f('relImageMarginYMobile'), f('relImageRadius'), f('relImageFocus'), f('relImageFocusMobile')],
        }],
      },
      {
        id: 'style',
        label: 'Estilo',
        children: [{
          id: 'css', label: 'CSS', Component: CssPanel,
          props: { scope: 'relImage', scopeLabel: 'na imagem relativa', cssPath: f('css') }, errorPrefixes: [f('css.relImage')],
        }],
      },
    ],
  };
}
