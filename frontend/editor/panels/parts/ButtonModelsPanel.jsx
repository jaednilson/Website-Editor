import { useState } from 'react';
import { contrast } from '../../lib/color.js';
import { getIn, setIn } from '../../lib/path.js';

/**
 * Painel padrão "Modelos" de botões (Botão CTA, Menu): cada modelo PREENCHE o Estilo
 * (cores Normal e Hover, borda, cantos, maiúsculas); depois tudo pode ser ajustado em Estilo.
 * Tamanho da fonte e largura continuam os escolhidos. O modelo ativo é reconhecido comparando
 * o Estilo atual com cada modelo. Mesmos campos de App\Content\ButtonStyle (PHP).
 *
 *  path       caminho do estilo no rascunho ('ctaStyle', 'navStyle', 'banner.buttonStyle')
 *  bgColor    cor do fundo atrás do botão (miniaturas); padrão: fundo do header
 *  models     [{ id, name, desc, make(brand) => { radius, transform, normal, hover } }]
 *  brand      cores da logo ({ main, hover, on })
 *  colorsFor  (draft) => { normal: {bg, color}, hover: {bg, color} } — cores reais (mesma função do Estilo)
 *  labels     textos de exemplo na miniatura
 */
export const SIDES = ['top', 'right', 'bottom', 'left'];
export const side = (width = 0, color = '', style = 'solid') => ({ width, style, color });
export const border = (b = side(), only = null) => Object.fromEntries(SIDES.map((s) => [s, !only || only.includes(s) ? b : side()]));
export const state = (bg = '', color = '', b = border()) => ({ bg, color, border: b });

function Sample({ style, colors, label }) {
  const b = style.border;
  const css = {
    background: colors.bg, color: colors.color, borderRadius: Math.min(style.radius, 40),
    textTransform: style.transform, ...Object.fromEntries(SIDES.map((sd) => [
      `border${sd[0].toUpperCase()}${sd.slice(1)}`,
      b[sd].width ? `${Math.min(b[sd].width, 4)}px ${b[sd].style} ${b[sd].color || colors.color}` : '0',
    ])),
  };
  return <span className="ed-cta-sample" style={css}>{label}</span>;
}

const strip = (s) => JSON.stringify({ radius: s.radius, transform: s.transform, normal: s.normal, hover: s.hover });

export default function ButtonModelsPanel({ draft, update, path, models, brand, colorsFor, labels, ariaLabel, what = 'o botão', bgColor = null }) {
  const headerBg = bgColor ?? draft.background.color;
  const current = getIn(draft, path);
  const now = strip(current);
  // "Não perca o atual": o estilo de quando a janela abriu, se não for um dos modelos, vira um cartão próprio.
  const [initial] = useState(current);
  const custom = models.every((m) => strip(m.make(brand)) !== strip(initial));
  const cards = [
    ...(custom ? [{ id: 'custom', name: 'Atual (personalizado)', desc: `O estilo que ${what} tinha ao abrir esta janela.`, make: () => initial }] : []),
    ...models,
  ];

  return (
    <>
      <p className="ed-recommend" role="status">
        O modelo preenche o Estilo (cores Normal e Hover, borda, cantos e maiúsculas) com as cores da logo.
        Depois, ajuste o que quiser em Estilo. Tamanho da fonte e largura continuam os escolhidos.
      </p>
      <div className="ed-models" role="radiogroup" aria-label={ariaLabel}>
        {cards.map((m) => {
          const style = { ...m.make(brand), fontSize: current.fontSize, width: current.width };
          const colors = colorsFor(setIn(draft, path, style));
          const active = strip(style) === now;
          const low = ['normal', 'hover'].some((st) => contrast(colors[st].bg, colors[st].color) < 4.5);
          return (
            <button key={m.id} type="button" role="radio" aria-checked={active}
              className={`ed-model${active ? ' is-active' : ''}`} onClick={() => update(path, style)}>
              <span className="ed-model__preview ed-cta-preview" style={{ background: headerBg }}>
                <Sample style={{ ...style.normal, radius: style.radius, transform: style.transform }} colors={colors.normal} label={labels[0]} />
                <Sample style={{ ...style.hover, radius: style.radius, transform: style.transform }} colors={colors.hover} label={labels[1] ?? labels[0]} />
              </span>
              <span className="ed-model__name">{m.name}</span>
              <span className="ed-model__desc">{m.desc}</span>
              {low && <span className="ed-model__desc ed-model__warn">Pouco contraste com o fundo: o texto fica difícil de ler.</span>}
            </button>
          );
        })}
      </div>
      <p className="ed-field__hint">Em cada miniatura: à esquerda normal, à direita com o mouse em cima (Hover).</p>
    </>
  );
}
