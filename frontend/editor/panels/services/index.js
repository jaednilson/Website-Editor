/** Janelas de edição do componente "services" (página /services), no mesmo padrão da About. */
import { I, blockCss, blockWindow, buttonWindow } from '../home/index.js';
import { itemTextWindows } from '../parts/ItemTextPanel.jsx';
import { ITEM_TEXTS } from '../itemTexts.js';
import { ABOUT_PANELS, ICON, colorChild, headLayout, valuesStdWindow } from '../about/index.js';
import { itemsPositionTab } from '../ContainerPanels.jsx';
import { ServicesStylePanel } from '../about/AboutPagePanels.jsx';
import { FaqLookPanel, FaqStylePanel, textColorChild } from '../home/TextColorPanel.jsx';
import { AreasHqPanel, AreasPanel, AreasStatesLookPanel, AreasStatesPanel, FaqPanel, ServicesList2Panel, ServicesListPanel } from './ServicesPagePanels.jsx';

const PIN = 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z';
const FAQ = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01';

/** Janela de Serviços / Serviços 2: lista | Estilo › Aparência (seletor de item, cores, alinhamento) + CSS. */
const servicesWindow = (title, Component, look, cssScope) => ({
  title,
  keepOrder: true,
  defaultTab: 'items',
  tabs: [
    { id: 'items', label: 'Blocos', children: [{ id: 'list', label: 'Lista', Component, errorPrefixes: ['list.items'] }] },
    {
      id: 'style',
      label: 'Estilo',
      children: [
        // Personalizar (2026-12-21): o mesmo painel no Advantage (look) e no Locks (look2), para todos os serviços
        { id: 'look', label: 'Personalizar', Component: ServicesStylePanel, props: { look },
          errorPrefixes: [look === 'look' ? 'list.itemsGap' : 'list.items2Gap', new RegExp(`^list\\.items\\.\\d+\\.(${look}|textColors)\\.`)] },
        { ...blockCss('list', cssScope, 'em cada serviço'), label: 'CSS' },
      ],
    },
  ],
});

export const SERVICES_PANELS = {
  // Título / Subtítulo dos itens (2026-12-18): janelas próprias geradas de ../itemTexts.js
  ...itemTextWindows(ITEM_TEXTS.services),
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
  // Serviços e Serviços 2 (2026-12-17): mesma estrutura do About › Values › Locks — lista | Estilo (Aparência, CSS).
  // Comportamento não se aplica (sem ícones alternando). Aparência de cada um: list.items[].look / look2.
  'list-items': servicesWindow('Serviços', ServicesListPanel, 'look', 'item'),
  'list-items2': servicesWindow('Serviços 2', ServicesList2Panel, 'look2', 'item2'),
  'list-button': buttonWindow({ title: 'Botão dos serviços', block: 'list', where: 'dos serviços' }),

  // ---------- Por que nos escolher ----------
  why: blockWindow({
    title: 'Por que nos escolher',
    block: 'why',
    elements: [
      // Why (2026-12-21): Cards e Locks removidos; um só elemento = clone do Values › Advantage
      { id: 'why-items', name: 'Cards', desc: (d) => `${d.why.items.length} card(s) com ícone, título e texto.`, path: 'why.itemsVisible', unique: true, icon: ICON.values },
    ],
    blockChildren: [colorChild('why'), headLayout('why', 'cards')],
  }),
  'why-items': valuesStdWindow(true, 'why'), // Why (2026-12-21) = Values › Advantage

  // ---------- Áreas atendidas ----------
  areas: blockWindow({
    title: 'Áreas atendidas',
    block: 'areas',
    elements: [
      // Elementos desta página (2026-12-17): Cidades (liga/desliga, nome editável)
      { id: 'areas-items', name: 'Cidades', desc: (d) => `${d.areas.items.length} cidade(s) atendida(s).`, path: 'areas.itemsVisible', unique: true, offWhenOn: ['areas.statesVisible'], icon: PIN },
      // States (2026-12-17): card da sede + cards dos estados
      { id: 'areas-states', name: 'States', desc: (d) => `Sede e ${d.areas.states.items.length} estado(s) em cards.`, path: 'areas.statesVisible', unique: true, offWhenOn: ['areas.itemsVisible'], icon: PIN },
    ],
    blockChildren: [colorChild('areas'), headLayout('areas', 'cidades', false)],
  }),
  // Areas › Advantage / Locks (2026-12-21): menus padronizados Local | Posição | Estilo (Personalizar, CSS).
  // Local mantém o conteúdo de cada um (Locks: Estados + Sede; Advantage: lista de cidades).
  'areas-states': {
    title: 'States',
    keepOrder: true,
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Local', children: [ // aba de conteúdo fixa: não segue o nome do elemento
        { id: 'list', label: 'Estados', Component: AreasStatesPanel, errorPrefixes: ['areas.states.items'] },
        { id: 'hq', label: 'Sede', Component: AreasHqPanel, errorPrefixes: ['areas.states.hq'] },
      ] },
      itemsPositionTab('areas'),
      { id: 'style', label: 'Estilo', children: [
        { id: 'look', label: 'Personalizar', Component: AreasStatesLookPanel, errorPrefixes: ['areas.states.look'],
          errorPrefixesByDevice: { desktop: [/^areas\.states\.(hq|items\.\d+)\.textColors\.\w+\.desktop$/], mobile: [/^areas\.states\.(hq|items\.\d+)\.textColors\.\w+\.mobile$/] } },
        { ...blockCss('areas', 'states', 'no States'), label: 'CSS' },
      ] },
    ],
  },
  'areas-items': {
    title: 'Cidades',
    keepOrder: true,
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Local', children: [{ id: 'list', label: 'Lista', Component: AreasPanel, errorPrefixes: ['areas.items'] }] },
      itemsPositionTab('areas'),
      { id: 'style', label: 'Estilo', children: [
        // Personalizar = a antiga aba Cores (cor das cidades) até ganhar os controles padrão
        { ...textColorChild('areas.items', 'Cidades', 'areas.background'), id: 'look', label: 'Personalizar' },
        { ...blockCss('areas', 'item', 'em cada cidade'), label: 'CSS' },
      ] },
    ],
  },

  // ---------- Perguntas frequentes ----------
  faq: blockWindow({
    title: 'Perguntas frequentes',
    block: 'faq',
    elements: [
      // Elementos desta página (2026-12-17): Perguntas (liga/desliga, nome editável)
      { id: 'faq-items', name: 'Perguntas', desc: (d) => `${d.faq.items.length} pergunta(s) com resposta.`, path: 'faq.itemsVisible', unique: true, offWhenOn: ['faq.locksVisible'], icon: FAQ },
      // Locks (2026-12-17): as mesmas perguntas num quadro de 2 colunas (título à esquerda, perguntas com seta à direita)
      { id: 'faq-locks', name: 'Locks', desc: (d) => `${d.faq.items.length} pergunta(s); título ao lado, perguntas com seta.`, path: 'faq.locksVisible', unique: true, offWhenOn: ['faq.itemsVisible'], icon: 'M3 4h18v16H3zM12 4v16M15 9l1.5 1.5L18 9M15 14l1.5 1.5L18 14' },
    ],
    blockChildren: [colorChild('faq'), headLayout('faq', 'perguntas', false)],
  }),
  // Faq › Advantage (2026-12-21): Questions | Posição | Estilo (Personalização para todas as perguntas, CSS)
  'faq-items': {
    title: 'Perguntas',
    keepOrder: true,
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Questions', children: [{ id: 'list', label: 'Lista', Component: FaqPanel, errorPrefixes: ['faq.items'] }] },
      itemsPositionTab('faq'),
      { id: 'style', label: 'Estilo', children: [
        { id: 'look', label: 'Personalização', Component: FaqStylePanel,
          errorPrefixesByDevice: { desktop: [/^faq\.items\.\d+\.textColors\.(q|a)\.desktop$/], mobile: [/^faq\.items\.\d+\.textColors\.(q|a)\.mobile$/] } },
        { ...blockCss('faq', 'item', 'em cada pergunta'), label: 'CSS' },
      ] },
    ],
  },
  // Locks (2026-12-17): mesmos menus de Perguntas (Perguntas | Estilo › Aparência + CSS); CSS no quadro Locks
  'faq-locks': {
    title: 'Locks',
    keepOrder: true,
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Perguntas', children: [{ id: 'list', label: 'Lista', Component: FaqPanel, errorPrefixes: ['faq.items'] }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          {
            id: 'look', label: 'Aparência', Component: FaqLookPanel,
            errorPrefixesByDevice: {
              desktop: [/^faq\.items\.\d+\.textColors\.(q|a)\.desktop$/],
              mobile: [/^faq\.items\.\d+\.textColors\.(q|a)\.mobile$/],
            },
          },
          { ...blockCss('faq', 'locks', 'no quadro Locks'), label: 'CSS' },
        ],
      },
    ],
  },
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
  if (block === 'faq' && field === 'itemsVisible') return 'faq-items';
  if (block === 'faq' && (field === 'locksVisible' || (field === 'css' && sub === 'locks'))) return 'faq-locks';
  if (block === 'areas') {
    if (['states', 'statesVisible'].includes(field) || (field === 'css' && sub === 'states')) return 'areas-states';
    if (field === 'itemsVisible') return 'areas-items';
  }
  if (block === 'why') {
    if (['items', 'itemsVisible', 'advantage', 'radius'].includes(field)) return 'why-items'; // Why (2026-12-21): só o Advantage
  }
  if (field === 'css') {
    if (sub === block) return block;
    if (sub === 'item') return `${block}-items`;
    if (sub === 'item2') return 'list-items2'; // CSS de cada serviço do Serviços 2
    if (sub === 'button') return 'list-button';
    return { title: `${block}-title`, subtitle: `${block}-subtitle` }[sub] ?? block;
  }
  if (field === 'title' || field === 'titleSize') return `${block}-title`;
  if (field === 'subtitle') return `${block}-subtitle`;
  if (block === 'list' && (field === 'button' || field === 'buttonStyle')) return 'list-button';
  if (block === 'list' && field === 'items2') return 'list-items2';
  // Aparência do Serviços 2 (list.items.N.look2) abre a janela do Serviços 2
  if (block === 'list' && field === 'items' && key.split('.')[3] === 'look2') return 'list-items2';
  if (field === 'items' || field === 'radius' || field === 'imageRadius') return `${block}-items`;
  return block;
}
