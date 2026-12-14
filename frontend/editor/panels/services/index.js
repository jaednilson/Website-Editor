/** Janelas de edição do componente "services" (página /services), no mesmo padrão da About. */
import { I, blockCss, blockWindow, buttonWindow } from '../home/index.js';
import { ABOUT_PANELS, ICON, colorChild, headLayout, headTexts, listWindow } from '../about/index.js';
import { RadiusPanel } from '../about/AboutPagePanels.jsx';
import { listTextColorsTab, textColorChild } from '../home/TextColorPanel.jsx';
import { AreasPanel, FaqPanel, ServicesListPanel, WhyItemsPanel } from './ServicesPagePanels.jsx';

const PIN = 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z';
const FAQ = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01';

export const SERVICES_PANELS = {
  // Topo da página: igual ao da About (h1, subtítulo, trilha, fundo, SEO)
  hero: ABOUT_PANELS.hero,
  'hero-nav': ABOUT_PANELS['hero-nav'],
  'hero-title': ABOUT_PANELS['hero-title'],
  'hero-subtitle': ABOUT_PANELS['hero-subtitle'],

  // ---------- Serviços em detalhe ----------
  list: blockWindow({
    title: 'Serviços em detalhe',
    block: 'list',
    container: ['title', 'subtitle'], // o botão é de cada serviço (não entra no container)
    elements: [
      { id: 'list-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'list-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'list.subtitleVisible', icon: I.subtitle },
      { id: 'list-items', name: 'Serviços', desc: (d) => `${d.list.items.length} serviço(s) com ícone, texto, itens incluídos e foto.`, fixed: true, icon: I.cards },
      { id: 'list-button', name: 'Botão', desc: 'Botão em cada serviço (ex.: Get a free estimate).', path: 'list.button.visible', icon: I.button },
    ],
    blockChildren: [colorChild('list'), headLayout('list', 'serviços', false)],
  }),
  ...headTexts('list'),
  'list-items': listWindow({
    title: 'Serviços', block: 'list', Component: ServicesListPanel, errorPrefix: 'list.items', cssLabel: 'em cada serviço',
    colors: listTextColorsTab('list.items', { title: 'Título', text: 'Texto', features: 'Itens incluídos' }, 'list.background'),
    look: { id: 'look', label: 'Aparência', Component: RadiusPanel, props: { path: 'list.imageRadius', maxKey: 'imageRadiusMax', label: 'Arredondamento das fotos' }, errorPrefixes: ['list.imageRadius'] },
  }),
  'list-button': buttonWindow({ title: 'Botão dos serviços', block: 'list', where: 'dos serviços' }),

  // ---------- Por que nos escolher ----------
  why: blockWindow({
    title: 'Por que nos escolher',
    block: 'why',
    elements: [
      { id: 'why-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'why-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'why.subtitleVisible', icon: I.subtitle },
      { id: 'why-items', name: 'Cards', desc: (d) => `${d.why.items.length} diferencial(is) com ícone.`, fixed: true, icon: ICON.values },
    ],
    blockChildren: [colorChild('why'), headLayout('why', 'cards')],
  }),
  ...headTexts('why'),
  'why-items': listWindow({
    title: 'Cards', block: 'why', Component: WhyItemsPanel, errorPrefix: 'why.items', cssLabel: 'em cada card',
    colors: listTextColorsTab('why.items', { title: 'Título', text: 'Texto' }),
    look: { id: 'look', label: 'Aparência', Component: RadiusPanel, props: { path: 'why.radius', maxKey: 'cardRadiusMax', label: 'Arredondamento dos cards' }, errorPrefixes: ['why.radius'] },
  }),

  // ---------- Áreas atendidas ----------
  areas: blockWindow({
    title: 'Áreas atendidas',
    block: 'areas',
    elements: [
      { id: 'areas-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'areas-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'areas.subtitleVisible', icon: I.subtitle },
      { id: 'areas-items', name: 'Cidades', desc: (d) => `${d.areas.items.length} cidade(s) atendida(s).`, fixed: true, icon: PIN },
    ],
    blockChildren: [colorChild('areas'), headLayout('areas', 'cidades', false)],
  }),
  ...headTexts('areas'),
  'areas-items': listWindow({
    title: 'Cidades', block: 'areas', Component: AreasPanel, errorPrefix: 'areas.items', cssLabel: 'em cada cidade',
    colors: { id: 'colors', label: 'Cores', children: [textColorChild('areas.items', 'Cidades')] },
  }),

  // ---------- Perguntas frequentes ----------
  faq: blockWindow({
    title: 'Perguntas frequentes',
    block: 'faq',
    elements: [
      { id: 'faq-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'faq-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'faq.subtitleVisible', icon: I.subtitle },
      { id: 'faq-items', name: 'Perguntas', desc: (d) => `${d.faq.items.length} pergunta(s) com resposta.`, fixed: true, icon: FAQ },
    ],
    blockChildren: [colorChild('faq'), headLayout('faq', 'perguntas', false)],
  }),
  ...headTexts('faq'),
  'faq-items': listWindow({
    title: 'Perguntas', block: 'faq', Component: FaqPanel, errorPrefix: 'faq.items', cssLabel: 'em cada pergunta',
    colors: listTextColorsTab('faq.items', { q: 'Pergunta', a: 'Resposta' }),
  }),
};

/** Em qual elemento da página Services um campo/erro pertence. */
export function servicesRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'seo') return 'hero';
  // Topo da página › Navegação (2026-12-14)
  if (block === 'hero' && (/^nav(Size|Weight)(Mobile)?$/.test(field ?? '') || field === 'breadcrumbVisible' || (field === 'css' && sub === 'nav') || (field === 'textColors' && sub === 'nav'))) return 'hero-nav';
  // Componentes Título / Subtítulo / Texto (App\\Content\\BlockText): <campo>Size/Weight/Width[Mobile]
  const el = /^(title|subtitle|text)(Size|Weight|Width)(Mobile)?$/.exec(field ?? '');
  if (el) return `${block}-${el[1]}`;
  if (field === 'css') {
    if (sub === block) return block;
    if (sub === 'item') return `${block}-items`;
    if (sub === 'button') return 'list-button';
    return { title: `${block}-title`, subtitle: `${block}-subtitle` }[sub] ?? block;
  }
  if (field === 'title' || field === 'titleSize') return `${block}-title`;
  if (field === 'subtitle') return `${block}-subtitle`;
  if (block === 'list' && (field === 'button' || field === 'buttonStyle')) return 'list-button';
  if (field === 'items' || field === 'radius' || field === 'imageRadius') return `${block}-items`;
  return block;
}
