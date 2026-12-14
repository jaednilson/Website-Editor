/**
 * Janelas de edição do componente "footer" — global (todas as páginas), como o header:
 * chamada final + contatos, com 6 modelos. Os dados ficam em draft.contact.
 *
 * Padrão dos .site-block (2026-12-14): Elementos ("Elementos do bloco") | Estilo (Imagem de fundo, Layout, CSS) | Modelos,
 * na ordem própria. A aba Bloco saiu (Altura e Margem foram para Estilo › Layout, junto do Alinhamento) e o Fundo
 * (só cor) virou a Imagem de fundo (com a Cor de fundo e a Película). "Estilos prontos" agora é "Modelos".
 * Título e Subtítulo = os componentes do Banner (textElement.js); o Subtítulo continua salvo em contact.text.
 */
import { FooterLayoutPanel } from './BlockBoxPanel.jsx';
import { ContactInfoPanel, ContactModelsPanel } from './home/ContactPanels.jsx';
import { I, blockCss, blockWindow, buttonWindow } from './home/index.js';
import { blockStyleTab } from './home/blockStyle.js';
import { subtitleComponent, textElementFields, titleComponent } from './home/textElement.js';
import { listTextColorsTab } from './home/TextColorPanel.jsx';

/** Imagem de fundo do Footer: contact.bg (a cor continua em contact.background, como nos .site-block). */
const FOOTER_BG = {
  imgPath: 'contact.bg', colorPath: 'contact.background', overlayPath: 'contact.bg.overlay',
  area: '.site-footer', presets: ['block-bg', 'block-bg-mobile'], where: 'no footer', lcp: false,
};

export const FOOTER_PANELS = {
  contact: blockWindow({
    title: 'Footer',
    block: 'contact',
    box: 'footer',
    // Container (2026-12-14): o do Banner — Título, Subtítulo, Botão e Contatos podem entrar (ContainerElement no PHP)
    container: ['title', 'text', 'button', 'info'],
    elements: [
      { id: 'contact-title', name: 'Título', desc: 'Chamada final (h2).', path: 'contact.titleVisible', icon: I.title },
      { id: 'contact-text', name: 'Subtítulo', desc: 'Frase curta abaixo do título.', path: 'contact.textVisible', icon: I.subtitle },
      { id: 'contact-button', name: 'Botão', desc: 'Botão de ação (ex.: Get a Free Estimate).', path: 'contact.button.visible', icon: I.button },
      { id: 'contact-info', name: 'Contatos', desc: (d) => `${d.contact.info.length} contato(s): telefone, e-mail, área, horário.`, path: 'contact.infoVisible', icon: I.contact },
    ],
    blockChildren: [],
    models: { id: 'pick', label: 'Modelos', Component: ContactModelsPanel, errorPrefixes: ['contact.model'] },
  }),
  // Componentes "Título" e "Subtítulo": os mesmos do Banner (site: App\Content\BlockText::footerAttrs)
  'contact-title': titleComponent({
    block: 'contact', maxKey: 'contactTitleMax', sizeMin: 'contactTitleSizeMin', sizeMax: 'contactTitleSizeMax',
    hint: 'Última chamada da página: convide o visitante a dar o próximo passo.',
    others: 'subtítulo, botão e contatos', bgPath: 'contact.background',
  }),
  // Subtítulo (antes "Texto"): o conteúdo continua salvo em contact.text (field/cssScope 'text')
  'contact-text': subtitleComponent({
    block: 'contact', field: 'text', cssScope: 'text', maxKey: 'contactTextMax', sizeMin: 'contactTextSizeMin', sizeMax: 'contactTextSizeMax',
    hint: 'Uma frase curta reforçando a vantagem (ex.: orçamento grátis, sem compromisso).',
    others: 'título, botão e contatos', bgPath: 'contact.background',
  }),
  'contact-button': buttonWindow({ title: 'Botão (Contato)', block: 'contact', where: 'da chamada final' }),
  'contact-info': {
    title: 'Contatos',
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Contatos', children: [{ id: 'list', label: 'Lista de contatos', Component: ContactInfoPanel, errorPrefixes: ['contact.info'] }] },
      listTextColorsTab('contact.info', { label: 'Texto' }, 'contact.background'),
      { id: 'style', label: 'Estilo', children: [blockCss('contact', 'info', 'na faixa de contatos')] },
    ],
  },
};

// Janela do Footer no padrão dos .site-block: sem a aba Bloco; Estilo = Imagem de fundo, Layout e CSS
{
  const footer = FOOTER_PANELS.contact;
  footer.tabs = footer.tabs.filter((t) => t.id !== 'block').map((t) => (t.id !== 'style' ? t : blockStyleTab({
    block: 'contact', bg: FOOTER_BG, css: { scope: 'contact', label: 'no bloco inteiro' },
    extras: [{ id: 'layout', label: 'Layout', Component: FooterLayoutPanel, errorPrefixes: ['contact.box', 'contact.align'] }],
  })));
  const els = footer.tabs.find((t) => t.id === 'elements');
  els.children = els.children.map((c) => ({ ...c, label: 'Elementos do bloco' }));
  // Abas na ordem definida e aba filha única como nome (como no Banner e nos .site-block)
  for (const def of Object.values(FOOTER_PANELS)) {
    def.keepOrder = true;
    def.plainSingle = true;
  }
}

/** Em qual elemento do footer um campo/erro pertence. */
export function footerRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'contact') {
    if (field === 'css') return { title: 'contact-title', text: 'contact-text', button: 'contact-button', info: 'contact-info' }[sub] ?? 'contact';
    if (textElementFields('title').includes(field)) return 'contact-title';
    if (textElementFields('text').includes(field)) return 'contact-text';
    if (field === 'button' || field === 'buttonStyle') return 'contact-button';
    if (field === 'info') return 'contact-info';
    return 'contact';
  }
  return null;
}
