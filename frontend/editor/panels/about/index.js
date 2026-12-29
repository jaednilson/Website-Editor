/** Janelas de edição do componente "about" (página /about), no mesmo padrão da home. */
import { itemsPositionTab } from '../ContainerPanels.jsx';
import { listTextColorsTab, textColorChild } from '../home/TextColorPanel.jsx';
import { itemTextWindows } from '../parts/ItemTextPanel.jsx';
import { ITEM_TEXTS } from '../itemTexts.js';
import BannerBackgroundPanel from '../home/BannerBackgroundPanel.jsx';
import { BlockColorPanel } from '../home/parts.jsx';
import { ColumnsLayoutPanel } from '../home/LayoutPanels.jsx';
import { I, blockCss, blockWindow } from '../home/index.js';
import NavElementPanel from './NavElementPanel.jsx';
import {
  CaseartTransitionPanel,
  HeroLayoutPanel, ProcessStepsPanel, ProcessStepsStylePanel, RadiusPanel, SeoPanel, TeamMembersPanel, ValuesCardStylePanel, ValuesItemsPanel, ValuesLocksLookPanel, ValuesLocksStylePanel,
} from './AboutPagePanels.jsx';

export const ICON = {
  crumbs: 'M4 12h4l2-3 2 6 2-3h6',
  seo: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  values: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  steps: 'M5 6h2M5 12h2M5 18h2M10 6h9M10 12h9M10 18h9',
  team: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-5-5.9',
};

export const colorChild = (block) => ({ id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: `${block}.background` }, errorPrefixes: [`${block}.background`] });
export const headLayout = (block, itemsName, columns = true) => ({
  id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block, itemsName, columns },
  errorPrefixes: [`${block}.columns`, `${block}.headAlign`],
});
/**
 * Opções a mais das janelas GLOBAIS deste componente (panels/globals.js), por "componente:tipo".
 * (A Epígrafe da Nossa história abria no Título; desde 2026-12-15 é um elemento global com janela própria.)
 */
export const GLOBAL_EXTRAS = {};
/** Janela de uma lista (cards, etapas, pessoas): conteúdo | Estilo (aparência + CSS). */
export const listWindow = ({ title, block, Component, errorPrefix, look, cssLabel, colors }) => ({
  title,
  defaultTab: 'items',
  tabs: [
    { id: 'items', label: title, children: [{ id: 'list', label: 'Lista', Component, errorPrefixes: [errorPrefix] }] },
    colors,
    { id: 'style', label: 'Estilo', children: [...(look ? [look] : []), blockCss(block, 'item', cssLabel)] },
  ].filter(Boolean), // sem colors (ex.: Faq › Perguntas, cores na Aparência): só lista | Estilo
});

/**
 * Values › Advantage / Locks (2026-12-21): padrão dos Elementos Opcionais de Serviços — Cards (1 ícone por card) |
 * Estilo (Personalizar para todos os cards | CSS); sem Comportamento. O Why de /services usa a janela antiga (abaixo).
 */
export const valuesStdWindow = (advantage, block = 'values') => { // block: values | why (Services, clone 2026-12-21)
  const variant = advantage ? 'advantage' : 'locks';
  const colors = (device) => new RegExp('^' + block + '\\.' + variant + '\\.card\\.textColors\\.\\w+\\.' + device + '$');
  return {
    title: advantage ? 'Cards' : 'Locks',
    keepOrder: true,
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: advantage ? 'Serviços' : 'Cards', children: [{ id: 'list', label: 'Lista', Component: ValuesItemsPanel, props: { advantage, block }, errorPrefixes: [`${block}.items`] }] },
      itemsPositionTab(block), // Posição (2026-12-21): entre Serviços e Estilo
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'look', label: 'Personalizar', Component: ValuesCardStylePanel, props: { variant, block },
            errorPrefixes: [`${block}.${variant}.card`, `${block}.radius`, `${block}.${variant}.gapX`, `${block}.${variant}.gapY`],
            errorPrefixesByDevice: { desktop: [colors('desktop')], mobile: [colors('mobile')] } },
          { ...blockCss(block, advantage ? 'item' : 'locks', 'em cada card'), label: 'CSS' },
        ],
      },
    ],
  };
};

export const valuesWindow = (advantage, block = 'values') => (block === 'values' ? valuesStdWindow(advantage) : {
    title: advantage ? (block === 'why' ? 'Advantage' : 'Cards') : 'Locks',
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: 'Cards', children: [{ id: 'list', label: 'Lista', Component: ValuesItemsPanel, props: { advantage, block, rotating: true }, errorPrefixes: [`${block}.items`] }] },
      // Comportamento (2026-12-17): como os ícones se alternam
      { id: 'behavior', label: 'Comportamento', children: [{ id: 'motion', label: 'Ícones', Component: ValuesLocksStylePanel, props: { advantage, block, rotating: true }, errorPrefixes: [`${block}.${advantage ? 'advantage' : 'locks'}`] }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          // Aparência (2026-12-17): seletor de item + fundo, ícones, título, texto, alinhamento (e arredondamento)
          { id: 'look', label: 'Aparência', Component: ValuesLocksLookPanel, props: { advantage, block, rotating: true }, errorPrefixes: [`${block}.radius`, new RegExp(`^${block}\\.items\\.\\d+\\.(lk|advantage|textColors)\\.`)] },
          { ...blockCss(block, advantage ? (block === 'why' ? 'advantage' : 'item') : 'locks', 'em cada card'), label: 'CSS' },
        ],
      },
    ],
  });

const stepsWindow = (title, images = false, transitions = false) => ({
    title,
    keepOrder: true,
    defaultTab: 'items',
    tabs: [
      { id: 'items', label: images ? 'Etapas' : 'Steps', children: [{ id: 'list', label: 'Lista', Component: ProcessStepsPanel, props: { locks: images }, errorPrefixes: ['process.steps'] }] },
      // Etapas (Steps): Posição entre a lista e o Estilo (2026-12-21; membro solto "items" do ContainerElement)
      ...(images ? [] : [itemsPositionTab('process', 'Posição de Steps')]),
      { id: 'style', label: 'Estilo', children: [
        // Steps (2026-12-21): Personalização sem seletor de item, para todas as etapas; Locks/Caseart seguem com a Aparência
        images
          ? { id: 'look', label: 'Aparência', Component: ValuesLocksLookPanel, props: { steps: true }, errorPrefixes: ['process.radius', /^process\.steps\.\d+\.(appearance|textColors)\./] }
          : { id: 'look', label: 'Personalização', Component: ProcessStepsStylePanel, errorPrefixes: ['process.radius', /^process\.steps\.\d+\.(appearance|textColors)\./] },
        ...(transitions ? [{ id: 'transition', label: 'Transição', Component: CaseartTransitionPanel, errorPrefixes: ['process.caseartTransition'] }] : []),
        { ...blockCss('process', 'item', 'em cada etapa'), label: 'CSS' },
      ] },
    ],
  });

export const ABOUT_PANELS = {
  // Título / Subtítulo dos itens (2026-12-18): janelas próprias geradas de ../itemTexts.js
  ...itemTextWindows(ITEM_TEXTS.about),
  // ---------- Topo da página ----------
  hero: {
    ...blockWindow({
      title: 'Topo da página',
      block: 'hero',
      box: null, // .site-banner-small: altura própria
      // Container (2026-12-14): o mesmo do Banner — Navegação, Título e Subtítulo podem entrar (arrastar em Elementos)
      container: ['nav', 'title', 'subtitle'],
      elements: [
        // Navegação (2026-12-14; antes "Trilha"): o caminho Home › Página, com janela própria (Tamanho, Espessura, Cores, CSS)
        { id: 'hero-nav', name: 'Navegação', desc: 'O caminho até a página (ex.: Home › About): mostra onde o visitante está e ajuda o Google.', path: 'hero.breadcrumbVisible', icon: ICON.crumbs },
      ],
      blockChildren: [
        { id: 'background', label: 'Fundo', Component: BannerBackgroundPanel, props: { path: 'hero.background', preset: 'page-banner-bg' }, errorPrefixes: ['hero.background'] },
        { id: 'layout', label: 'Alinhamento', Component: HeroLayoutPanel, errorPrefixes: ['hero.align'] },
      ],
      // SEO antes de Estilo (Estilo é sempre a última aba)
      extraTabs: [{ id: 'seo', label: 'SEO', children: [{ id: 'google', label: 'Google (título e descrição)', Component: SeoPanel, errorPrefixes: ['seo'] }] }],
    }),
  },
  // Topo da página › Navegação (2026-12-14): Navegação | Cores | Estilo
  'hero-nav': {
    title: 'Navegação',
    defaultTab: 'content',
    keepOrder: true,
    plainSingle: true,
    tabs: [
      {
        id: 'content', label: 'Navegação',
        children: [{
          id: 'nav', label: 'Navegação', Component: NavElementPanel,
          errorPrefixes: ['hero.navSize', 'hero.navWeight'],
          errorPrefixesByDevice: { desktop: ['hero.navSize', 'hero.navWeight'], mobile: ['hero.navSizeMobile', 'hero.navWeightMobile'] },
        }],
      },
      { id: 'colors', label: 'Cores', children: [textColorChild('hero.nav', 'Navegação', 'hero.background.color')] },
      { id: 'style', label: 'Estilo', children: [{ ...blockCss('hero', 'nav', 'na navegação'), label: 'CSS' }] },
    ],
  },

  // ---------- Nossa história ----------
  story: blockWindow({
    title: 'Nossa história',
    block: 'story',
    elements: [
    ],
    // Título, Subtítulo (o texto em parágrafos), Botão CTA e Imagem absoluta: globais (panels/globals.js)
    blockChildren: [colorChild('story')],
  }),
  // 'story-stats' (Números): elemento global (panels/home/statsElement.jsx, 2026-12-20)
  // ---------- Missão, visão e valores ----------
  values: blockWindow({
    title: 'Missão, visão e valores',
    block: 'values',
    elements: [
      // Elementos desta página (2026-12-17), como em /services: caixa .elements, liga/desliga (Desktop e Mobile) e nome editável
      { id: 'values-items', name: 'Cards', desc: (d) => `${d.values.items.length} card(s) com ícone, título e texto.`, path: 'values.itemsVisible', unique: true, icon: ICON.values },
      // Locks saiu (2026-12-21, a pedido): Values fica só com o Advantage (os dados com Locks ligado passam para ele)
    ],
    blockChildren: [colorChild('values'), headLayout('values', 'cards')],
  }),
  'values-items': valuesWindow(true),

  // ---------- Como trabalhamos ----------
  process: blockWindow({
    title: 'Como trabalhamos',
    block: 'process',
    elements: [
      { id: 'process-steps', name: 'Etapas', desc: (d) => `${d.process.steps.length} etapa(s) numeradas.`, path: 'process.stepsVisible', unique: true, offWhenOn: ['process.locksVisible', 'process.caseartVisible'], icon: ICON.steps },
      { id: 'process-locks', name: 'Etapas Locks', desc: 'Etapas animadas com uma imagem por passo.', path: 'process.locksVisible', unique: true, offWhenOn: ['process.stepsVisible', 'process.caseartVisible'], icon: ICON.steps },
      { id: 'process-caseart', name: 'Caseart', desc: 'Painel fotográfico com índice de etapas.', path: 'process.caseartVisible', unique: true, offWhenOn: ['process.stepsVisible', 'process.locksVisible'], icon: ICON.steps },
    ],
    blockChildren: [colorChild('process'), headLayout('process', 'etapas', false)],
  }),
  'process-steps': stepsWindow('Etapas'),
  'process-locks': stepsWindow('Etapas Locks', true),
  'process-caseart': stepsWindow('Caseart', true, true),

  // ---------- Equipe ----------
  team: blockWindow({
    title: 'Equipe',
    block: 'team',
    elements: [
      { id: 'team-members', name: 'Pessoas', desc: (d) => `${d.team.members.length} pessoa(s) com foto, nome e cargo.`, fixed: true, icon: ICON.team },
    ],
    blockChildren: [colorChild('team'), headLayout('team', 'pessoas')],
  }),
  'team-members': listWindow({
    title: 'Pessoas', block: 'team', Component: TeamMembersPanel, errorPrefix: 'team.members', cssLabel: 'em cada pessoa',
    colors: listTextColorsTab('team.members', { name: 'Nome', role: 'Cargo' }),
    look: { id: 'look', label: 'Aparência', Component: RadiusPanel, props: { path: 'team.radius', maxKey: 'cardRadiusMax', label: 'Arredondamento das fotos' }, errorPrefixes: ['team.radius'] },
  }),
};

/** Em qual elemento da página About um campo/erro pertence. */
export function aboutRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'seo') return 'hero';
  // Topo da página › Navegação (2026-12-14)
  if (block === 'hero' && (/^nav(Size|Weight)(Mobile)?$/.test(field ?? '') || field === 'breadcrumbVisible' || (field === 'css' && sub === 'nav') || (field === 'textColors' && sub === 'nav'))) return 'hero-nav';
  // Componentes Título / Subtítulo / Texto (App\\Content\\BlockText): <campo>Size/Weight/Width[Mobile]
  const el = /^(title|subtitle|text)(Size|Weight|Width)(Mobile)?$/.exec(field ?? '');
  if (el) return `${block}-${el[1]}`;
  if (field === 'css') {
    if (sub === block) return block;
    const map = { title: `${block}-title`, subtitle: `${block}-subtitle`, text: `${block}-text`, stats: 'story-stats', image: `${block}-image` };
    if (sub === 'item') return { values: 'values-items', process: 'process-steps', team: 'team-members' }[block];
    return map[sub] ?? block;
  }
  if (field === 'title' || field === 'titleSize') return `${block}-title`;
  if (field === 'subtitle') return `${block}-subtitle`;
  if (field === 'text') return `${block}-text`;
  if (block === 'story' && field === 'stats') return 'story-stats';
  if (block === 'values' && (field === 'advantage' || field === 'items' || field === 'radius')) return 'values-items';
  if (block === 'process' && (field === 'caseartVisible' || field === 'caseartTransition')) return 'process-caseart';
  if (block === 'process' && field === 'locksVisible') return 'process-locks';
  if (block === 'process' && (field === 'steps' || field === 'stepsVisible' || field === 'radius')) return 'process-steps';
  if (block === 'team' && (field === 'members' || field === 'radius')) return 'team-members';
  return block;
}
