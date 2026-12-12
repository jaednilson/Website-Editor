import CssPanel from '../CssPanel.jsx';
import TextElementPanel from './TextElementPanel.jsx';
import { textColorChild } from './TextColorPanel.jsx';

/**
 * Componentes de texto de bloco: "Título", "Subtítulo" e "Texto" — cada um é o mesmo em todo bloco que o tiver
 * (hoje: Banner › Título e Subtítulo; Sobre › Título e Texto). Toda mudança aqui vale para todos
 * (regra do usuário, 2026-12-08). Os três usam a mesma base (textElementWindow):
 *  - o campo recebe SÓ o texto (sem quebras de linha); a quebra no site é automática, pela largura
 *    ajustada na tela do editor (Personalização de div) — o servidor também tira as quebras (clean_line)
 *
 *  <Título> Texto (campo), Personalização de div, Espessura da letra, Tamanho da fonte
 *  Cores    cor do texto (Desktop | Mobile), no padrão
 *  Estilo   CSS
 *
 * Campos no conteúdo do bloco (<block>.<field>*): <field>, <field>Size, <field>Weight, <field>Width
 * — normalizados por App\Content\HomeSchema::textElement().
 */
export const textElementFields = (field) => [field, `${field}Size`, `${field}Weight`, `${field}Width`, ...TEXT_MOBILE.map((f) => `${field}${f}`)];
/** Versão Mobile (2026-12-12): null = segue o Desktop. O texto é o mesmo nos dois (SEO). */
const TEXT_MOBILE = ['SizeMobile', 'WeightMobile', 'WidthMobile'];

const KINDS = {
  title:    { title: 'Título',    noun: 'título',    rows: 2, defWeight: 800 },
  subtitle: { title: 'Subtítulo', noun: 'subtítulo', rows: 3, defWeight: 400 },
  text:     { title: 'Texto',     noun: 'texto',     rows: 6, defWeight: 400 },
};

/** Componente "Título" de um bloco. opts: block, field?, maxKey, sizeMin, sizeMax, hint, others, bgPath, cssScope?, cssLabel? */
export const titleComponent = (opts) => kindWindow('title', opts);
/** Componente "Subtítulo" de um bloco. */
export const subtitleComponent = (opts) => kindWindow('subtitle', opts);
/** Componente "Texto" (parágrafo da seção) de um bloco. */
export const textComponent = (opts) => kindWindow('text', opts);

function kindWindow(kind, opts) {
  const k = KINDS[kind];
  return textElementWindow({
    ...k, field: kind, cssScope: kind, cssLabel: `no ${k.noun}`, ...opts,
  });
}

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
          errorPrefixesByDevice: {
            desktop: ['Size', 'Weight', 'Width'].map((f) => `${block}.${field}${f}`),
            mobile: TEXT_MOBILE.map((f) => `${block}.${field}${f}`),
          },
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
