/** Janelas de edição do componente "services" (página /services), no mesmo padrão da About. */
import { I, blockCss, blockWindow, buttonWindow } from '../home/index.js';
import { ABOUT_PANELS, ICON, colorChild, headLayout, listWindow } from '../about/index.js';
import { RadiusPanel } from '../about/AboutPagePanels.jsx';
import { listTextColorsTab, textColorChild } from '../home/TextColorPanel.jsx';
import { AreasPanel, FaqPanel, ServicesList2Panel, ServicesListPanel, WhyItemsPanel } from './ServicesPagePanels.jsx';

const PIN = 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z';
const FAQ = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01';

export const SERVICES_PANELS = {
  // Topo da página: igual ao da About (h1, subtítulo, trilha, fundo, SEO)
  hero: ABOUT_PANELS.hero,
  'hero-nav': ABOUT_PANELS['hero-nav'],

  // ---------- Serviços em detalhe ----------
  list: blockWindow({
    title: 'Serviços em detalhe',
    block: 'list',
    container: ['title', 'subtitle'], // o botão é de cada serviço (não entra no container)
    elements: [
      // unique: elemento só desta página (caixa .elements, abaixo dos elementos globais dos blocos)
      { id: 'list-items', name: 'Serviços', desc: (d) => `${d.list.items.length} serviço(s) com ícone, texto, itens incluídos e foto.`, path: 'list.itemsVisible', unique: true, offWhenOn: ['list.items2Visible'], icon: I.cards },
      // Serviços 2 (2026-12-16): outro visual (foto larga | cartão com borda e ícone); ligar um desliga o outro.
      // Mesma lista do Serviços (2026-12-17): fotos, textos, itens e ícones iguais nos dois
      { id: 'list-items2', name: 'Serviços 2', desc: (d) => `${d.list.items.length} serviço(s), os mesmos do Serviços: foto larga e cartão com nome, texto, itens e ícone.`, path: 'list.items2Visible', unique: true, offWhenOn: ['list.itemsVisible'], icon: I.cards },
      { id: 'list-button', name: 'Botão de cada serviço', desc: 'Botão em cada serviço (ex.: Get a free estimate).', path: 'list.button.visible', icon: I.button },
    ],
    blockChildren: [colorChild('list'), headLayout('list', 'serviços', false)],
  }),
  'list-items': listWindow({
    title: 'Serviços', block: 'list', Component: ServicesListPanel, errorPrefix: 'list.items', cssLabel: 'em cada serviço',
    colors: listTextColorsTab('list.items', { title: 'Título', text: 'Texto', features: 'Itens incluídos' }, 'list.background'),
    look: { id: 'look', label: 'Aparência', Component: RadiusPanel, props: { path: 'list.imageRadius', maxKey: 'imageRadiusMax', label: 'Arredondamento das fotos' }, errorPrefixes: ['list.imageRadius'] },
  }),
  'list-items2': (() => {
    const w = listWindow({
      title: 'Serviços 2', block: 'list', Component: ServicesList2Panel, errorPrefix: 'list.items', cssLabel: 'em cada serviço',
      colors: listTextColorsTab('list.items', { title: 'Título', text: 'Texto', features: 'Itens incluídos' }, 'list.background'),
    });
    // CSS de cada serviço do Serviços 2 (escopo item2 = .page-services2__item)
    return { ...w, tabs: w.tabs.map((t) => (t?.id === 'style' ? { ...t, children: [blockCss('list', 'item2', 'em cada serviço')] } : t)) };
  })(),
  'list-button': buttonWindow({ title: 'Botão dos serviços', block: 'list', where: 'dos serviços' }),

  // ---------- Por que nos escolher ----------
  why: blockWindow({
    title: 'Por que nos escolher',
    block: 'why',
    elements: [
      { id: 'why-items', name: 'Cards', desc: (d) => `${d.why.items.length} diferencial(is) com ícone.`, fixed: true, icon: ICON.values },
    ],
    blockChildren: [colorChild('why'), headLayout('why', 'cards')],
  }),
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
      { id: 'areas-items', name: 'Cidades', desc: (d) => `${d.areas.items.length} cidade(s) atendida(s).`, fixed: true, icon: PIN },
    ],
    blockChildren: [colorChild('areas'), headLayout('areas', 'cidades', false)],
  }),
  'areas-items': listWindow({
    title: 'Cidades', block: 'areas', Component: AreasPanel, errorPrefix: 'areas.items', cssLabel: 'em cada cidade',
    colors: { id: 'colors', label: 'Cores', children: [textColorChild('areas.items', 'Cidades')] },
  }),

  // ---------- Perguntas frequentes ----------
  faq: blockWindow({
    title: 'Perguntas frequentes',
    block: 'faq',
    elements: [
      { id: 'faq-items', name: 'Perguntas', desc: (d) => `${d.faq.items.length} pergunta(s) com resposta.`, fixed: true, icon: FAQ },
    ],
    blockChildren: [colorChild('faq'), headLayout('faq', 'perguntas', false)],
  }),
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
  if (block === 'list' && field === 'items2') return 'list-items2';
  if (field === 'items' || field === 'radius' || field === 'imageRadius') return `${block}-items`;
  return block;
}
