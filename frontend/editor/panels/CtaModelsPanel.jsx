import { useState } from 'react';
import { brandFromPalette } from '../lib/brandColors.js';
import { contrast, mix } from '../lib/color.js';

/**
 * Botão CTA › Modelos: cada modelo PREENCHE o Estilo (cores Normal e Hover, borda, cantos, maiúsculas)
 * com as cores do logotipo; depois tudo pode ser ajustado em Estilo. Tamanho da fonte e largura
 * continuam os escolhidos. O modelo ativo é reconhecido comparando o Estilo atual com cada modelo.
 * Mesmos campos de App\Content\ButtonStyle (PHP).
 */
const SIDES = ['top', 'right', 'bottom', 'left'];
const side = (width = 0, color = '', style = 'solid') => ({ width, style, color });
const border = (b = side(), only = null) => Object.fromEntries(SIDES.map((s) => [s, !only || only.includes(s) ? b : side()]));
const state = (bg = '', color = '', b = border()) => ({ bg, color, border: b });

const MODELS = [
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

/** Cores reais de um estado (automático = cor da logo; transparente = fundo do header). */
function resolve(style, st, brand, headerBg) {
  const n = style.normal;
  const s = style[st];
  const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? headerBg : c);
  const normalBg = solid(n.bg, brand.main);
  const bg = st === 'normal' ? normalBg : solid(s.bg, n.bg !== '' ? normalBg : brand.hover);
  const color = st === 'normal' ? (n.color || brand.on) : (s.color || n.color || brand.on);
  return { bg, color, shownBg: s.bg === 'transparent' || (st === 'hover' && s.bg === '' && n.bg === 'transparent') ? 'transparent' : bg };
}

function Sample({ style, st, brand, headerBg, label }) {
  const c = resolve(style, st, brand, headerBg);
  const b = style[st].border;
  const css = {
    background: c.shownBg, color: c.color, borderRadius: Math.min(style.radius, 40),
    textTransform: style.transform, ...Object.fromEntries(SIDES.map((sd) => [
      `border${sd[0].toUpperCase()}${sd.slice(1)}`,
      b[sd].width ? `${Math.min(b[sd].width, 4)}px ${b[sd].style} ${b[sd].color || c.color}` : '0',
    ])),
  };
  return <span className="ed-cta-sample" style={css}>{label}</span>;
}

const strip = (s) => JSON.stringify({ radius: s.radius, transform: s.transform, normal: s.normal, hover: s.hover });

export default function CtaModelsPanel({ draft, update }) {
  const brand = brandFromPalette(draft.logo.image?.palette);
  const headerBg = draft.background.color;
  const current = draft.ctaStyle;
  const label = draft.cta.label || 'Free Estimate';
  const now = strip(current);
  // "Não perca o atual": o estilo de quando a janela abriu, se não for um dos modelos, vira um cartão próprio.
  const [initial] = useState(current);
  const custom = MODELS.every((m) => strip({ ...m.make(brand) }) !== strip(initial));
  const cards = [
    ...(custom ? [{ id: 'custom', name: 'Atual (personalizado)', desc: 'O estilo que o botão tinha ao abrir esta janela.', make: () => initial }] : []),
    ...MODELS,
  ];

  return (
    <>
      <p className="ed-recommend" role="status">
        O modelo preenche o Estilo do botão (cores Normal e Hover, borda, cantos e maiúsculas) com as cores da logo.
        Depois, ajuste o que quiser em Estilo. Tamanho da fonte e largura continuam os escolhidos.
      </p>
      <div className="ed-models" role="radiogroup" aria-label="Modelo do botão CTA">
        {cards.map((m) => {
          const style = { ...m.make(brand), fontSize: current.fontSize, width: current.width };
          const active = strip(style) === now;
          const low = ['normal', 'hover'].some((st) => {
            const c = resolve(style, st, brand, headerBg);
            return contrast(c.bg, c.color) < 4.5;
          });
          return (
            <button key={m.id} type="button" role="radio" aria-checked={active}
              className={`ed-model${active ? ' is-active' : ''}`} onClick={() => update('ctaStyle', style)}>
              <span className="ed-model__preview ed-cta-preview" style={{ background: headerBg }}>
                <Sample style={style} st="normal" brand={brand} headerBg={headerBg} label={label} />
                <Sample style={style} st="hover" brand={brand} headerBg={headerBg} label={label} />
              </span>
              <span className="ed-model__name">{m.name}</span>
              <span className="ed-model__desc">{m.desc}</span>
              {low && <span className="ed-model__desc ed-model__warn">Pouco contraste com este header: o texto fica difícil de ler.</span>}
            </button>
          );
        })}
      </div>
      <p className="ed-field__hint">Em cada miniatura: à esquerda o botão normal, à direita com o mouse em cima (Hover).</p>
    </>
  );
}
