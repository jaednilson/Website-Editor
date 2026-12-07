import ButtonModelsPanel, { border, side, state } from './parts/ButtonModelsPanel.jsx';
import { brandFromPalette } from '../lib/brandColors.js';
import { mix } from '../lib/color.js';
import { navColors } from './NavButtonsPanel.jsx';

/**
 * Menu › Modelos (painel padrão em parts/ButtonModelsPanel.jsx): 10 modelos para os botões do menu.
 * "Automático" no menu = sem fundo e texto na cor do tema/logo; hover automático = fundo cinza suave.
 */
const MODELS = [
  {
    id: 'original', name: 'Clássico (original)', desc: 'Texto do tema; fundo cinza suave ao passar o mouse.',
    make: () => ({ radius: 6, transform: 'none', normal: state(), hover: state() }),
  },
  {
    id: 'underline', name: 'Sublinhado', desc: 'Só texto; ganha uma linha embaixo na cor da logo ao passar o mouse.',
    make: (b) => ({
      radius: 0, transform: 'none',
      normal: state('transparent'),
      hover: state('transparent', b.main, border(side(2, b.main), ['bottom'])),
    }),
  },
  {
    id: 'topline', name: 'Linha em cima', desc: 'Só texto; uma linha na cor da logo aparece em cima ao passar o mouse.',
    make: (b) => ({
      radius: 0, transform: 'uppercase',
      normal: state('transparent'),
      hover: state('transparent', b.main, border(side(3, b.main), ['top'])),
    }),
  },
  {
    id: 'soft', name: 'Fundo suave', desc: 'Fundo claro da cor da logo ao passar o mouse, cantos arredondados.',
    make: (b) => ({
      radius: 10, transform: 'none',
      normal: state('transparent'),
      hover: state(mix(b.main, '#ffffff', 0.88), b.main),
    }),
  },
  {
    id: 'pill', name: 'Pílula', desc: 'Ao passar o mouse, o botão vira uma pílula na cor da logo.',
    make: (b) => ({
      radius: 40, transform: 'none',
      normal: state('transparent'),
      hover: state(b.main, b.on),
    }),
  },
  {
    id: 'square', name: 'Quadrado', desc: 'Maiúsculas; bloco reto na cor da logo ao passar o mouse.',
    make: (b) => ({
      radius: 0, transform: 'uppercase',
      normal: state('transparent'),
      hover: state(b.main, b.on),
    }),
  },
  {
    id: 'outline', name: 'Contorno', desc: 'Ao passar o mouse, aparece uma borda arredondada na cor da logo.',
    make: (b) => ({
      radius: 8, transform: 'none',
      normal: state('transparent'),
      hover: state('transparent', b.main, border(side(2, b.main))),
    }),
  },
  {
    id: 'caps', name: 'Maiúsculas', desc: 'Texto em maiúsculas; muda para a cor da logo ao passar o mouse.',
    make: (b) => ({
      radius: 0, transform: 'uppercase',
      normal: state('transparent'),
      hover: state('transparent', b.main),
    }),
  },
  {
    id: 'dark', name: 'Escuro', desc: 'Fundo grafite com texto branco ao passar o mouse.',
    make: () => ({
      radius: 6, transform: 'none',
      normal: state('transparent'),
      hover: state('#1b1f24', '#ffffff'),
    }),
  },
  {
    id: 'solid', name: 'Botões cheios', desc: 'Todos os botões na cor da logo; escurecem ao passar o mouse.',
    make: (b) => ({
      radius: 6, transform: 'none',
      normal: state(b.main, b.on),
      hover: state(b.hover, b.on),
    }),
  },
];

export default function NavModelsPanel({ draft, update }) {
  const sample = draft.nav[1]?.label || draft.nav[0]?.label || 'About';
  return (
    <ButtonModelsPanel draft={draft} update={update} path="navStyle" models={MODELS} what="o menu"
      brand={brandFromPalette(draft.logo.image?.palette)} colorsFor={navColors}
      labels={[sample]} ariaLabel="Modelo dos botões do menu" />
  );
}
