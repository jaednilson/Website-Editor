import CssPanel from '../CssPanel.jsx';
import TextElementPanel from './TextElementPanel.jsx';
import { textColorChild } from './TextColorPanel.jsx';
import { soloPositionTab } from '../ContainerPanels.jsx';

/**
 * Componentes de texto de bloco: "Título", "Subtítulo" e "Texto" — cada um é o mesmo em todo bloco que o tiver
 * (Banner › Título e Subtítulo; Sobre › Título e Subtítulo; e, desde 2026-12-14, Título, Subtítulo e Texto dos .site-block). Toda mudança aqui vale para todos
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
/** 'título' → 'do título'; 'epígrafe' → 'da epígrafe'. */
const kindNoun = (noun) => (/a$/.test(noun ?? '') ? `da ${noun}` : `do ${noun ?? 'elemento'}`);
export const textElementFields = (field) => [field, `${field}Size`, `${field}Weight`, `${field}Width`, ...TEXT_MOBILE.map((f) => `${field}${f}`)];
/** Versão Mobile (2026-12-12): null = segue o Desktop. O texto é o mesmo nos dois (SEO). */
const TEXT_MOBILE = ['SizeMobile', 'WeightMobile', 'WidthMobile'];

const KINDS = {
  title:    { title: 'Título',    noun: 'título',    rows: 2, defWeight: 800 },
  subtitle: { title: 'Subtítulo', noun: 'subtítulo', rows: 3, defWeight: 400 },
  // Epígrafe (2026-12-15): frase curta acima do título; sem Largura e com tamanho exato (App\Content\BlockGlobals::EYEBROW)
  eyebrow:  { title: 'Epígrafe',  noun: 'epígrafe',  rows: 1, defWeight: 700, noWidth: true, fixedSize: true },
};

/** Componente "Título" de um bloco. opts: block, field?, maxKey, sizeMin, sizeMax, hint, others, bgPath, cssScope?, cssLabel? */
export const titleComponent = (opts) => kindWindow('title', opts);
/** Componente "Subtítulo" de um bloco. */
export const subtitleComponent = (opts) => kindWindow('subtitle', opts);
/** Componente "Epígrafe" de um bloco (global, 2026-12-15). */
export const eyebrowComponent = (opts) => kindWindow('eyebrow', opts);

function kindWindow(kind, opts) {
  const k = KINDS[kind];
  return textElementWindow({
    ...k, field: kind, cssScope: kind, cssLabel: kind === 'eyebrow' ? 'na epígrafe' : `no ${k.noun}`, ...opts,
  });
}

/**
 * paragraphs: o texto aceita parágrafos (Nossa história › Texto) em vez de só uma linha.
 * extraContent / extraColors: filhos a mais nas abas do conteúdo e Cores (ex.: a Chamada de Nossa história › Título).
 */
export function textElementWindow({ block, field, title, hint, rows, maxKey, sizeMin, sizeMax, defWeight, noun, others, bgPath, cssScope, cssLabel, paragraphs = false, noWidth = false, fixedSize = false, extraContent = [], extraColors = [], solo = null }) {
  const cfg = { block, field, label: title, noun, others, hint, rows, maxKey, sizeMin, sizeMax, defWeight, paragraphs, noWidth, fixedSize };
  const path = `${block}.${field}`;
  return {
    title,
    defaultTab: 'content',
    // Abas na ordem <Título> | Posição | Estilo (senão a janela ordena por nome) e aba filha única sem botão — como no Banner
    keepOrder: true,
    plainSingle: true,
    tabs: [
      {
        id: 'content',
        label: title,
        children: [{
          id: 'text', label: title, Component: TextElementPanel, props: { cfg },
          errorPrefixes: textElementFields(field).map((f) => `${block}.${f}`),
          errorPrefixesByDevice: {
            desktop: ['Size', 'Weight', 'Width'].map((f) => `${block}.${field}${f}`),
            mobile: TEXT_MOBILE.map((f) => `${block}.${field}${f}`),
          },
        }, ...extraContent],
      },
      // Posição (2026-12-20): a do Container, para o elemento fora dele (some quando ele está no Container)
      ...(solo ? [soloPositionTab({ ...solo, noun: kindNoun(noun) })] : []),
      // Estilo (2026-12-20): .abas_filhos Cores | CSS (a antiga aba Cores entrou aqui)
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { ...textColorChild(path, title, bgPath), id: 'colors', label: 'Cores' },
          ...extraColors,
          {
            id: 'css', label: 'CSS', Component: CssPanel,
            props: { scope: cssScope, scopeLabel: cssLabel, cssPath: `${block}.css` }, errorPrefixes: [`${block}.css.${cssScope}`],
          },
        ],
      },
    ],
  };
}
