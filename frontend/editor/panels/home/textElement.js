import CssPanel from '../CssPanel.jsx';
import TextElementPanel from './TextElementPanel.jsx';
import { textColorChild } from './TextColorPanel.jsx';

/**
 * Componente "Título" / "Subtítulo" (texto de bloco) — o mesmo para todo bloco que tiver um
 * (hoje: Banner › Título e Subtítulo; Sobre › Título e Texto). Toda mudança aqui vale para todos
 * (regra do usuário, 2026-12-08).
 *
 *  <Título> Texto (campo), Personalização de div, Espessura da letra, Tamanho da fonte
 *  Cores    cor do texto (Desktop | Mobile), no padrão
 *  Estilo   CSS
 *
 * Campos no conteúdo do bloco (<block>.<field>*): <field>, <field>Size, <field>Weight, <field>Width
 * — normalizados por App\Content\HomeSchema::textElement().
 */
export const textElementFields = (field) => [field, `${field}Size`, `${field}Weight`, `${field}Width`];

export function textElementWindow({ block, field, title, hint, rows, maxKey, sizeMin, sizeMax, defWeight, noun, others, bgPath, cssScope, cssLabel }) {
  const cfg = { block, field, label: title, noun, others, hint, rows, maxKey, sizeMin, sizeMax, defWeight };
  const path = `${block}.${field}`;
  return {
    title,
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: title,
        children: [{
          id: 'text', label: 'Texto', Component: TextElementPanel, props: { cfg },
          errorPrefixes: textElementFields(field).map((f) => `${block}.${f}`),
        }],
      },
      { id: 'colors', label: 'Cores', children: [textColorChild(path, title, bgPath)] },
      {
        id: 'style',
        label: 'Estilo',
        children: [{
          id: 'css', label: 'CSS', Component: CssPanel,
          props: { scope: cssScope, scopeLabel: cssLabel, cssPath: `${block}.css` }, errorPrefixes: [`${block}.css.${cssScope}`],
        }],
      },
    ],
  };
}
