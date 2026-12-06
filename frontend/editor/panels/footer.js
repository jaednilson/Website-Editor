/**
 * Janelas de edição do componente "footer" — global (todas as páginas), como o header:
 * chamada final + contatos, com 6 modelos. Os dados ficam em draft.contact.
 */
import { BlockColorPanel } from './home/parts.jsx';
import { ContactInfoPanel, ContactLayoutPanel, ContactModelsPanel } from './home/ContactPanels.jsx';
import { I, blockCss, blockWindow, buttonWindow, textWindow } from './home/index.js';

export const FOOTER_PANELS = {
  contact: blockWindow({
    title: 'Footer',
    block: 'contact',
    box: 'footer',
    elements: [
      { id: 'contact-title', name: 'Título', desc: 'Chamada final (h2).', fixed: true, icon: I.title },
      { id: 'contact-text', name: 'Texto', desc: 'Frase curta abaixo do título.', path: 'contact.textVisible', icon: I.text },
      { id: 'contact-button', name: 'Botão', desc: 'Botão de ação (ex.: Get a Free Estimate).', path: 'contact.button.visible', icon: I.button },
      { id: 'contact-info', name: 'Contatos', desc: (d) => `${d.contact.info.length} contato(s): telefone, e-mail, área, horário.`, path: 'contact.infoVisible', icon: I.contact },
    ],
    blockChildren: [
      { id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: 'contact.background' }, errorPrefixes: ['contact.background'] },
      { id: 'layout', label: 'Layout', Component: ContactLayoutPanel, errorPrefixes: ['contact.align'] },
    ],
    models: { id: 'pick', label: 'Escolher estilo', Component: ContactModelsPanel, errorPrefixes: ['contact.model'] },
  }),
  'contact-title': textWindow({
    title: 'Título', path: 'contact.title', maxKey: 'contactTitleMax', rows: 2, block: 'contact', cssScope: 'title',
    hint: 'Última chamada da página: convide o visitante a dar o próximo passo.',
    size: { path: 'contact.titleSize', minKey: 'contactTitleSizeMin', maxKey: 'contactTitleSizeMax' },
    color: { path: 'contact.titleColor', bgPath: 'contact.background', noun: 'o título' },
  }),
  'contact-text': textWindow({
    title: 'Texto', path: 'contact.text', maxKey: 'contactTextMax', rows: 3, block: 'contact', cssScope: 'text',
    hint: 'Uma frase curta reforçando a vantagem (ex.: orçamento grátis, sem compromisso).',
    size: { path: 'contact.textSize', minKey: 'contactTextSizeMin', maxKey: 'contactTextSizeMax' },
    color: { path: 'contact.textColor', bgPath: 'contact.background', noun: 'o texto' },
  }),
  'contact-button': buttonWindow({ title: 'Botão (Contato)', block: 'contact', where: 'da chamada final' }),
  'contact-info': {
    title: 'Contatos',
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Contatos', children: [{ id: 'list', label: 'Lista de contatos', Component: ContactInfoPanel, errorPrefixes: ['contact.info'] }] },
      { id: 'style', label: 'Estilo', children: [blockCss('contact', 'info', 'na faixa de contatos')] },
    ],
  },
};

/** Em qual elemento do footer um campo/erro pertence. */
export function footerRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'contact') {
    if (field === 'css') return { title: 'contact-title', text: 'contact-text', button: 'contact-button', info: 'contact-info' }[sub] ?? 'contact';
    if (field === 'title' || field === 'titleSize' || field === 'titleColor') return 'contact-title';
    if (field === 'text' || field === 'textSize' || field === 'textColor') return 'contact-text';
    if (field === 'button' || field === 'buttonStyle') return 'contact-button';
    if (field === 'info') return 'contact-info';
    return 'contact';
  }
  return null;
}
