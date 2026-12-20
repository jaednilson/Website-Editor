import CssPanel from '../CssPanel.jsx';
import { BlockButtonPanel, BlockButtonStylePanel } from './parts.jsx';
import BannerCtaModelsPanel from './BannerCtaModelsPanel.jsx';

/**
 * Componente "Botão CTA" de bloco — o mesmo para todo bloco que tiver um (hoje: Banner e Sobre),
 * igual ao Botão CTA do header. Toda mudança aqui vale para todos (regra do usuário, 2026-12-08).
 *
 *  Botão de ação  Texto do botão e Link (o liga/desliga fica em Elementos)
 *  Estilo         Cores (fundo e fonte, Normal | Hover) | Bordas (Borda e Cantos) | Largura e Texto | CSS
 *  Modelos        os 10 modelos do Botão CTA (preenchem o Estilo com as cores da logo)
 *
 * Campos no conteúdo do bloco: <block>.button { visible, label, href } e <block>.buttonStyle (App\Content\ButtonStyle).
 */
// field: "button" (padrão) ou "cta" nos blocos em que "button" já é outro botão (App\Content\BlockAddons, 2026-12-15)
export function ctaElementWindow({ block, bgPath, where, field = 'button' }) {
  const s = `${block}.${field}Style`;
  // paletaNova + headerPalette (2026-12-20): as mesmas Cores do Botão CTA do header (doc_biblioteca_estilos.md)
  const style = { path: s, bgPath, previewKey: `${block}-${field}`, noun: `O botão ${where}`, pair: true, paletaNova: true, headerPalette: true };
  return {
    title: 'Botão CTA',
    // Árvore do doc_biblioteca_estilos.md em todas as abas: .edweb_title (como no Header) e dicas em .edweb_wrap_info
    docTree: true,
    defaultTab: 'content',
    tabs: [
      {
        id: 'content', label: 'Botão de ação',
        children: [{
          id: 'link', label: 'Texto e link', Component: BlockButtonPanel,
          props: { path: `${block}.${field}`, where, hideToggle: true }, errorPrefixes: [`${block}.${field}`],
        }],
      },
      {
        id: 'style', label: 'Estilo',
        children: [
          { id: 'colors', label: 'Cores', Component: BlockButtonStylePanel, props: { ...style, section: 'colors', backgroundCoresHover: block === 'banner' },
            errorPrefixes: [`${s}.normal.bg`, `${s}.normal.color`, `${s}.hover.bg`, `${s}.hover.color`] },
          { id: 'borders', label: 'Bordas', Component: BlockButtonStylePanel, props: { ...style, section: 'borders' },
            errorPrefixes: [`${s}.normal.border`, `${s}.hover.border`, `${s}.radius`] },
          { id: 'size', label: 'Largura e Texto', Component: BlockButtonStylePanel, props: { ...style, section: 'size' },
            errorPrefixes: [`${s}.width`, `${s}.fontSize`, `${s}.transform`] },
          { id: 'css', label: 'CSS', Component: CssPanel,
            props: { scope: field, scopeLabel: `no botão ${where}`, cssPath: `${block}.css` }, errorPrefixes: [`${block}.css.${field}`] },
        ],
      },
      { id: 'models', label: 'Modelos', children: [{ id: 'pick', label: 'Escolher modelo', Component: BannerCtaModelsPanel, props: { block, bgPath, field }, errorPrefixes: [] }] },
    ],
  };
}
