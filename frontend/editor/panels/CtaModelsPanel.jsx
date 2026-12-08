import ButtonModelsPanel, { border, side, state } from './parts/ButtonModelsPanel.jsx';
import { brandFromPalette } from '../lib/brandColors.js';
import { mix } from '../lib/color.js';
import { ctaColors } from './CtaStylePanel.jsx';

/** Botão CTA › Modelos (painel padrão em parts/ButtonModelsPanel.jsx). */
export const CTA_MODELS = [
  {
    id: 'original', name: 'Clássico (original)', desc: 'Cor da logo, cantos levemente arredondados.',
    make: () => ({ radius: 8, transform: 'none', normal: state(), hover: state() }),
  },
  {
    id: 'square', name: 'Quadrado', desc: 'Cantos retos e texto em maiúsculas: visual firme.',
    make: () => ({ radius: 0, transform: 'uppercase', normal: state(), hover: state() }),
  },
  {
    id: 'pill', name: 'Pílula', desc: 'Totalmente redondo: suave e moderno.',
    make: () => ({ radius: 40, transform: 'none', normal: state(), hover: state() }),
  },
  {
    id: 'outline', name: 'Contorno', desc: 'Só a borda na cor da logo; enche ao passar o mouse.',
    make: (b) => ({
      radius: 8, transform: 'none',
      normal: state('transparent', b.main, border(side(2))),
      hover: state(b.main, b.on, border(side(2, b.main))),
    }),
  },
  {
    id: 'outline-pill', name: 'Contorno redondo', desc: 'Borda em pílula; enche ao passar o mouse.',
    make: (b) => ({
      radius: 40, transform: 'none',
      normal: state('transparent', b.main, border(side(2))),
      hover: state(b.main, b.on, border(side(2, b.main))),
    }),
  },
  {
    id: 'outline-square', name: 'Contorno quadrado', desc: 'Borda reta e maiúsculas; enche ao passar o mouse.',
    make: (b) => ({
      radius: 0, transform: 'uppercase',
      normal: state('transparent', b.main, border(side(2))),
      hover: state(b.main, b.on, border(side(2, b.main))),
    }),
  },
  {
    id: 'underline', name: 'Sublinhado', desc: 'Sem caixa: texto na cor da logo com uma linha embaixo.',
    make: (b) => ({
      radius: 0, transform: 'uppercase',
      normal: state('transparent', b.main, border(side(2), ['bottom'])),
      hover: state('transparent', b.hover, border(side(4), ['bottom'])),
    }),
  },
  {
    id: 'double', name: 'Moldura dupla', desc: 'Cor da logo com moldura dupla interna, cantos suaves.',
    make: (b) => ({
      radius: 4, transform: 'none',
      normal: state('', '', border(side(4, b.on, 'double'))),
      hover: state('', '', border(side(4, b.on, 'double'))),
    }),
  },
  {
    id: 'dark', name: 'Escuro', desc: 'Grafite com texto branco; ganha a cor da logo ao passar o mouse.',
    make: (b) => ({
      radius: 6, transform: 'none',
      normal: state('#1b1f24', '#ffffff'),
      hover: state(b.main, b.on),
    }),
  },
  {
    id: 'soft', name: 'Suave', desc: 'Fundo claro da cor da logo, bem arredondado; fica forte ao passar o mouse.',
    make: (b) => ({
      radius: 14, transform: 'none',
      normal: state(mix(b.main, '#ffffff', 0.86), b.main),
      hover: state(b.main, b.on),
    }),
  },
];

export default function CtaModelsPanel({ draft, update }) {
  return (
    <ButtonModelsPanel draft={draft} update={update} path="ctaStyle" models={CTA_MODELS} what="o botão"
      brand={brandFromPalette(draft.logo.image?.palette)} colorsFor={ctaColors}
      labels={[draft.cta.label || 'Free Estimate']} ariaLabel="Modelo do botão CTA" />
  );
}
