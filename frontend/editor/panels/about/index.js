/** Janelas de edição do componente "about" (página /about), no mesmo padrão da home. */
import TextPanel from '../home/TextPanel.jsx';
import BannerBackgroundPanel from '../home/BannerBackgroundPanel.jsx';
import { BlockColorPanel } from '../home/parts.jsx';
import { ColumnsLayoutPanel } from '../home/LayoutPanels.jsx';
import { I, blockCss, blockWindow, buttonWindow, textWindow } from '../home/index.js';
import {
  EyebrowPanel, HeroLayoutPanel, ProcessStepsPanel, RadiusPanel, SeoPanel, StatsPanel, StoryImagePanel,
  StoryLayoutPanel, TeamMembersPanel, ValuesItemsPanel,
} from './AboutPagePanels.jsx';

const ICON = {
  crumbs: 'M4 12h4l2-3 2 6 2-3h6',
  seo: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  values: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  steps: 'M5 6h2M5 12h2M5 18h2M10 6h9M10 12h9M10 18h9',
  team: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-5-5.9',
};

const colorChild = (block) => ({ id: 'background', label: 'Fundo', Component: BlockColorPanel, props: { path: `${block}.background` }, errorPrefixes: [`${block}.background`] });
const headLayout = (block, itemsName, columns = true) => ({
  id: 'layout', label: 'Layout', Component: ColumnsLayoutPanel, props: { block, itemsName, columns },
  errorPrefixes: [`${block}.columns`, `${block}.headAlign`],
});
const headTexts = (block) => ({
  [`${block}-title`]: textWindow({
    title: 'Título', path: `${block}.title`, maxKey: 'titleMax', rows: 2, block, cssScope: 'title',
    hint: 'Título da seção (h2).', size: { path: `${block}.titleSize`, minKey: 'titleSizeMin', maxKey: 'titleSizeMax' },
  }),
  [`${block}-subtitle`]: textWindow({
    title: 'Subtítulo', path: `${block}.subtitle`, maxKey: 'subtitleMax', rows: 3, block, cssScope: 'subtitle',
    hint: 'Frase de apoio abaixo do título da seção.',
  }),
});
/** Janela de uma lista (cards, etapas, pessoas): conteúdo | Estilo (aparência + CSS). */
const listWindow = ({ title, block, Component, errorPrefix, look, cssLabel }) => ({
  title,
  defaultTab: 'items',
  tabs: [
    { id: 'items', label: title, children: [{ id: 'list', label: 'Lista', Component, errorPrefixes: [errorPrefix] }] },
    { id: 'style', label: 'Estilo', children: [...(look ? [look] : []), blockCss(block, 'item', cssLabel)] },
  ],
});

export const ABOUT_PANELS = {
  // ---------- Topo da página ----------
  hero: {
    ...blockWindow({
      title: 'Topo da página',
      block: 'hero',
      elements: [
        { id: 'hero-title', name: 'Título', desc: 'Título principal da página (h1). Sempre visível.', fixed: true, icon: I.title },
        { id: 'hero-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'hero.subtitleVisible', icon: I.subtitle },
        { id: 'hero', name: 'Trilha (Home › About)', desc: 'Mostra onde o visitante está e ajuda o Google a entender o site.', path: 'hero.breadcrumbVisible', icon: ICON.crumbs },
      ],
      blockChildren: [
        { id: 'background', label: 'Fundo', Component: BannerBackgroundPanel, props: { path: 'hero.background' }, errorPrefixes: ['hero.background'] },
        { id: 'layout', label: 'Alinhamento', Component: HeroLayoutPanel, errorPrefixes: ['hero.align'] },
      ],
      // SEO antes de Estilo (Estilo é sempre a última aba)
      extraTabs: [{ id: 'seo', label: 'SEO', children: [{ id: 'google', label: 'Google (título e descrição)', Component: SeoPanel, errorPrefixes: ['seo'] }] }],
    }),
  },
  'hero-title': textWindow({
    title: 'Título', path: 'hero.title', maxKey: 'titleMax', rows: 2, block: 'hero', cssScope: 'title',
    hint: 'É o título principal da página (h1): o Google usa para entender do que a página trata.',
    size: { path: 'hero.titleSize', minKey: 'heroTitleSizeMin', maxKey: 'heroTitleSizeMax' },
  }),
  'hero-subtitle': textWindow({
    title: 'Subtítulo', path: 'hero.subtitle', maxKey: 'subtitleMax', rows: 3, block: 'hero', cssScope: 'subtitle',
    hint: 'Frase de apoio abaixo do título.',
  }),

  // ---------- Nossa história ----------
  story: blockWindow({
    title: 'Nossa história',
    block: 'story',
    elements: [
      { id: 'story-title', name: 'Título', desc: 'Título da seção (h2) e chamada acima dele.', fixed: true, icon: I.title },
      { id: 'story-text', name: 'Texto', desc: 'A história da empresa, em parágrafos.', fixed: true, icon: I.text },
      { id: 'story-stats', name: 'Números', desc: (d) => `${d.story.stats.length} destaque(s) (ex.: 15+ anos).`, path: 'story.statsVisible', icon: I.stats },
      { id: 'story-image', name: 'Imagem', desc: (d) => (d.story.image ? 'Foto ao lado do texto.' : 'Nenhuma imagem enviada ainda.'), path: 'story.imageVisible', icon: I.image, editableWhenOff: true },
    ],
    blockChildren: [colorChild('story'), { id: 'layout', label: 'Layout', Component: StoryLayoutPanel, errorPrefixes: ['story.imageSide'] }],
  }),
  'story-title': {
    title: 'Título',
    defaultTab: 'content',
    tabs: [
      {
        id: 'content',
        label: 'Título',
        children: [
          { id: 'text', label: 'Texto', Component: TextPanel, props: { path: 'story.title', maxKey: 'titleMax', label: 'Título', hint: 'Título da seção (h2).', rows: 2 }, errorPrefixes: ['story.title'] },
          { id: 'eyebrow', label: 'Chamada', Component: EyebrowPanel, errorPrefixes: ['story.eyebrow'] },
        ],
      },
      textWindow({ title: 'Título', path: 'story.title', maxKey: 'titleMax', block: 'story', cssScope: 'title', hint: '', size: { path: 'story.titleSize', minKey: 'titleSizeMin', maxKey: 'titleSizeMax' } }).tabs[1],
    ],
  },
  'story-text': textWindow({
    title: 'Texto', path: 'story.text', maxKey: 'storyTextMax', rows: 10, block: 'story', cssScope: 'text', paragraphs: true,
    hint: 'Conte como a empresa começou, o que faz hoje e o que a diferencia.',
  }),
  'story-stats': {
    title: 'Números',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Números', children: [{ id: 'list', label: 'Lista', Component: StatsPanel, errorPrefixes: ['story.stats'] }] },
      { id: 'style', label: 'Estilo', children: [blockCss('story', 'stats', 'nos números')] },
    ],
  },
  'story-image': {
    title: 'Imagem',
    defaultTab: 'content',
    tabs: [
      { id: 'content', label: 'Imagem', children: [{ id: 'upload', label: 'Enviar e descrever', Component: StoryImagePanel, errorPrefixes: ['story.image', 'story.imageAlt'] }] },
      {
        id: 'style',
        label: 'Estilo',
        children: [
          { id: 'look', label: 'Aparência', Component: RadiusPanel, props: { path: 'story.imageRadius', maxKey: 'imageRadiusMax', label: 'Arredondamento (border-radius)' }, errorPrefixes: ['story.imageRadius'] },
          blockCss('story', 'image', 'na imagem'),
        ],
      },
    ],
  },

  // ---------- Missão, visão e valores ----------
  values: blockWindow({
    title: 'Missão, visão e valores',
    block: 'values',
    elements: [
      { id: 'values-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'values-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'values.subtitleVisible', icon: I.subtitle },
      { id: 'values-items', name: 'Cards', desc: (d) => `${d.values.items.length} card(s) com ícone, título e texto.`, fixed: true, icon: ICON.values },
    ],
    blockChildren: [colorChild('values'), headLayout('values', 'cards')],
  }),
  ...headTexts('values'),
  'values-items': listWindow({
    title: 'Cards', block: 'values', Component: ValuesItemsPanel, errorPrefix: 'values.items', cssLabel: 'em cada card',
    look: { id: 'look', label: 'Aparência', Component: RadiusPanel, props: { path: 'values.radius', maxKey: 'cardRadiusMax', label: 'Arredondamento dos cards' }, errorPrefixes: ['values.radius'] },
  }),

  // ---------- Como trabalhamos ----------
  process: blockWindow({
    title: 'Como trabalhamos',
    block: 'process',
    elements: [
      { id: 'process-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'process-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'process.subtitleVisible', icon: I.subtitle },
      { id: 'process-steps', name: 'Etapas', desc: (d) => `${d.process.steps.length} etapa(s) numeradas.`, fixed: true, icon: ICON.steps },
    ],
    blockChildren: [colorChild('process'), headLayout('process', 'etapas', false)],
  }),
  ...headTexts('process'),
  'process-steps': listWindow({ title: 'Etapas', block: 'process', Component: ProcessStepsPanel, errorPrefix: 'process.steps', cssLabel: 'em cada etapa' }),

  // ---------- Equipe ----------
  team: blockWindow({
    title: 'Equipe',
    block: 'team',
    elements: [
      { id: 'team-title', name: 'Título', desc: 'Título da seção (h2).', fixed: true, icon: I.title },
      { id: 'team-subtitle', name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: 'team.subtitleVisible', icon: I.subtitle },
      { id: 'team-members', name: 'Pessoas', desc: (d) => `${d.team.members.length} pessoa(s) com foto, nome e cargo.`, fixed: true, icon: ICON.team },
    ],
    blockChildren: [colorChild('team'), headLayout('team', 'pessoas')],
  }),
  ...headTexts('team'),
  'team-members': listWindow({
    title: 'Pessoas', block: 'team', Component: TeamMembersPanel, errorPrefix: 'team.members', cssLabel: 'em cada pessoa',
    look: { id: 'look', label: 'Aparência', Component: RadiusPanel, props: { path: 'team.radius', maxKey: 'cardRadiusMax', label: 'Arredondamento das fotos' }, errorPrefixes: ['team.radius'] },
  }),

  // ---------- Chamada final ----------
  cta: blockWindow({
    title: 'Chamada final',
    block: 'cta',
    elements: [
      { id: 'cta-title', name: 'Título', desc: 'Convite final (h2).', fixed: true, icon: I.title },
      { id: 'cta-text', name: 'Texto', desc: 'Frase curta abaixo do título.', path: 'cta.textVisible', icon: I.text },
      { id: 'cta-button', name: 'Botão', desc: 'Botão de ação (ex.: Get a Free Estimate).', path: 'cta.button.visible', icon: I.button },
    ],
    blockChildren: [colorChild('cta')],
  }),
  'cta-title': textWindow({
    title: 'Título', path: 'cta.title', maxKey: 'titleMax', rows: 2, block: 'cta', cssScope: 'title',
    hint: 'Convide o visitante a dar o próximo passo.', size: { path: 'cta.titleSize', minKey: 'titleSizeMin', maxKey: 'titleSizeMax' },
  }),
  'cta-text': textWindow({ title: 'Texto', path: 'cta.text', maxKey: 'subtitleMax', rows: 3, block: 'cta', cssScope: 'text', hint: 'Uma frase curta reforçando a vantagem.' }),
  'cta-button': buttonWindow({ title: 'Botão (Chamada final)', block: 'cta', where: 'da chamada final' }),
};

/** Em qual elemento da página About um campo/erro pertence. */
export function aboutRegionOf(key) {
  const [block, field, sub] = key.split('.');
  if (block === 'seo') return 'hero';
  if (field === 'css') {
    if (sub === block) return block;
    const map = { title: `${block}-title`, subtitle: `${block}-subtitle`, text: `${block}-text`, button: 'cta-button', stats: 'story-stats', image: 'story-image' };
    if (sub === 'item') return { values: 'values-items', process: 'process-steps', team: 'team-members' }[block];
    return map[sub] ?? block;
  }
  if (field === 'title' || field === 'titleSize' || (block === 'story' && field === 'eyebrow')) return `${block}-title`;
  if (field === 'subtitle') return `${block}-subtitle`;
  if (field === 'text') return `${block}-text`;
  if (block === 'cta' && (field === 'button' || field === 'buttonStyle')) return 'cta-button';
  if (block === 'story' && field === 'stats') return 'story-stats';
  if (block === 'story' && ['image', 'imageAlt', 'imageRadius'].includes(field)) return 'story-image';
  if (block === 'values' && (field === 'items' || field === 'radius')) return 'values-items';
  if (block === 'process' && field === 'steps') return 'process-steps';
  if (block === 'team' && (field === 'members' || field === 'radius')) return 'team-members';
  return block;
}
