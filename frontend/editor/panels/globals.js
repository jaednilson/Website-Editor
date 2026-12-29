import { I } from './home/index.js';
import { ctaElementWindow } from './home/ctaElement.js';
import { FLOAT_IMAGE_FIELDS, floatImageWindow } from './home/floatImage.js';
import { REL_IMAGE_FIELDS, relImageWindow } from './home/relImage.js';
import { STATS_FIELDS, statsWindow } from './home/statsElement.jsx';
import { RadiusPanel } from './about/AboutPagePanels.jsx';
import { eyebrowComponent, subtitleComponent, textElementFields, titleComponent } from './home/textElement.js';

/**
 * Elementos GLOBAIS dos blocos (2026-12-15; docs/PLANO-COMPONENTES.md, Fase 1).
 * O registro vem do servidor (App\Content\BlockRegistry, em #ed-boot › blocks). Para cada bloco ele diz quais
 * globais o bloco tem (Epígrafe, Título, Subtítulo, Números, Botão CTA, Imagem absoluta, Imagem relativa), com os campos e limites de cada um.
 * Daqui saem, iguais em todo bloco:
 *  - as linhas dos globais em Elementos (sempre primeiro, nesta ordem; os elementos únicos vêm depois);
 *  - as janelas de cada global (textElement.js, ctaElement.js, floatImage.js, relImage.js);
 *  - o arrastar para o Container (Epígrafe, Título, Subtítulo, Botão CTA e Imagem relativa) e o "voltar" (Container ou bloco);
 *  - em qual janela cai cada campo/erro dos globais (globalRegionOf).
 * Os elementos únicos continuam nos arquivos de cada componente (panels/home, about, services, contact, footer.js).
 */
let REGISTRY = {};

/** Registro do #ed-boot (no editor ele já está na página quando este módulo carrega: script type=module). */
export function bootRegistry() {
  try {
    return JSON.parse(globalThis.document?.getElementById('ed-boot')?.textContent || '{}').blocks ?? {};
  } catch {
    return {};
  }
}

const bgPathOf = (block) => (block === 'banner' || block === 'hero' ? `${block}.background.color` : `${block}.background`);
/** data-ed-type de cada global no bloco. */
export const globalTypes = (block, g) => ({
  eyebrow: g.eyebrow ? `${block}-eyebrow` : null,
  title: `${block}-title`,
  subtitle: g.subtitle ? `${block}-${g.subtitle.field}` : null,
  button: g.button ? `${block}-${g.button.field}` : null,
  image: `${block}-image`,
  relImage: g.relImage ? `${block}-rel-image` : null,
  stats: g.stats ? `${block}-stats` : null, // Números (2026-12-20)
});
/** Globais de um bloco no registro (ou null): ex. Container › Modelos. */
export const blockGlobals = (comp, block) => REGISTRY[comp]?.[block]?.globals ?? null;/** Membro do Container (data-cel) de cada global. */
const memberOf = (name, g) => (name === 'subtitle' ? (g.subtitle.field === 'text' ? 'text' : 'subtitle') : name);
const listText = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0] ?? '');

/**
 * Monta os globais em PANELS a partir do registro.
 * extras: opções a mais de uma janela global, por "componente:tipo" (ex.: a Epígrafe dentro do Título da Nossa história).
 */
export function applyGlobals(PANELS, registry = bootRegistry(), extras = {}) {
  REGISTRY = registry ?? {};
  for (const [comp, blocks] of Object.entries(REGISTRY)) {
    const P = PANELS[comp];
    if (!P) continue;
    for (const [block, def] of Object.entries(blocks)) {
      const win = P[block];
      const list = win?.tabs?.find((t) => t.id === 'elements')?.children?.[0];
      if (!list) continue;
      const g = def.globals;
      const types = globalTypes(block, g);
      const bgPath = bgPathOf(block);
      const inContainer = (member) => (draft) => ((draft?.blocks?.container?.[block]?.members ?? []).includes(member) ? `${block}-container` : block);

      // Linhas de Elementos: globais primeiro, depois os únicos do bloco (o Topo da página é o mesmo objeto nas 3 páginas)
      const rows = [];
      if (g.eyebrow) rows.push({ id: types.eyebrow, name: 'Epígrafe', desc: 'Frase curta acima do título (ex.: Our story).', path: `${block}.eyebrowVisible`, icon: I.subtitle, global: true });
      if (g.title) {
        rows.push(g.title.tag === 'h1'
          ? { id: types.title, name: 'Título', desc: 'Título principal da página (h1). Sempre visível.', fixed: true, icon: I.title, global: true }
          : { id: types.title, name: 'Título', desc: 'Título da seção (h2).', path: `${block}.titleVisible`, icon: I.title, global: true });
      }
      if (g.subtitle) rows.push({ id: types.subtitle, name: 'Subtítulo', desc: 'Frase de apoio abaixo do título.', path: `${block}.${g.subtitle.field}Visible`, icon: I.subtitle, global: true });
      // Números (2026-12-20): todo bloco menos o Footer; desligado, com 3 exemplos, até ser ligado
      if (g.stats) rows.push({ id: types.stats, name: 'Números', desc: (d) => `${d[block]?.stats?.length ?? 0} destaque(s) (ex.: 15+ anos).`, path: `${block}.statsVisible`, icon: I.stats, global: true });
      if (g.button) rows.push({ id: types.button, name: 'Botão CTA', desc: 'Botão de ação (ex.: Get a Free Estimate).', path: `${block}.${g.button.field}.visible`, icon: I.button, global: true });
      if (g.image) {
        rows.push({
          id: types.image, name: 'Imagem absoluta',
          desc: (d) => (d[block]?.image ? 'Imagem solta, posicionável no bloco.' : 'Envie uma imagem para adicionar ao bloco.'),
          path: `${block}.imageVisible`, mobilePath: `${block}.imageMobile`, icon: I.image, editableWhenOff: true, global: true,
        });
      }
      if (g.relImage) {
        rows.push({
          id: types.relImage, name: 'Imagem relativa',
          desc: (d) => (d[block]?.relImage ? 'Imagem no fluxo do bloco (não sobrepõe o texto).' : 'Envie uma imagem para adicionar ao bloco.'),
          path: `${block}.relImageVisible`, mobilePath: `${block}.relImageMobile`, icon: I.image, editableWhenOff: true, global: true,
        });
      }
      const ids = new Set(rows.map((r) => r.id));
      const items = list.props.items;
      const uniques = items.filter((el) => !ids.has(el.id));
      items.splice(0, items.length, ...rows, ...uniques);

      // Container: Epígrafe, Título, Subtítulo, Botão CTA e Imagem relativa podem ser arrastados para dentro
      const cel = list.props.cel ?? (list.props.cel = { block, eligible: [], elementMember: {} });
      for (const name of ['eyebrow', 'title', 'subtitle', 'stats', 'button', 'relImage']) {
        if (!g[name]) continue;
        const m = memberOf(name, g);
        if (!cel.eligible.includes(m)) cel.eligible.push(m);
        cel.elementMember[types[name]] = m;
      }
      win.container = true;

      // Janelas dos globais
      const others = (self) => listText(items.filter((el) => el.id !== self && !el.target).map((el) => el.name.toLowerCase()));
      // paragraphs (Nossa história): o Subtítulo aceita parágrafos, numa caixa maior
      const textOpts = (o) => ({ block, maxKey: o.max, sizeMin: o.sizeMin, sizeMax: o.sizeMax, hint: o.hint, bgPath, ...(o.paragraphs ? { paragraphs: true, rows: 10 } : {}) });
      if (g.eyebrow) {
        P[types.eyebrow] = {
          ...eyebrowComponent({ ...textOpts(g.eyebrow), hint: 'Texto curto em destaque acima do título (ex.: Our story).', others: others(types.eyebrow), ...extras[`${comp}:${types.eyebrow}`], solo: { block, member: 'eyebrow' } }),
          parent: inContainer('eyebrow'),
        };
      }
      if (g.title) {
        P[types.title] = { ...titleComponent({ ...textOpts(g.title), others: others(types.title), ...extras[`${comp}:${types.title}`], solo: { block, member: 'title' } }), parent: inContainer('title') };
      }
      if (g.subtitle) {
        const f = g.subtitle.field;
        P[types.subtitle] = {
          ...subtitleComponent({ ...textOpts(g.subtitle), field: f, cssScope: f, others: others(types.subtitle), ...extras[`${comp}:${types.subtitle}`], solo: { block, member: memberOf('subtitle', g) } }),
          parent: inContainer(memberOf('subtitle', g)),
        };
      }
      if (g.button) {
        P[types.button] = { ...ctaElementWindow({ block, field: g.button.field, bgPath, where: 'do bloco', solo: { block, member: 'button' } }), keepOrder: true, plainSingle: true, parent: inContainer('button') };
      }
      if (g.image) {
        const w = floatImageWindow({ block, title: 'Imagem absoluta', preset: g.image.preset, cssLabel: 'na imagem absoluta' });
        if (g.image.radius !== false) {
          // Estilo › Aparência: arredondamento (imageRadius; limite imageRadiusMax do componente)
          w.tabs.find((t) => t.id === 'style').children.unshift({
            id: 'look', label: 'Aparência', Component: RadiusPanel, errorPrefixes: [`${block}.imageRadius`],
            props: { path: `${block}.imageRadius`, maxKey: 'imageRadiusMax', label: 'Arredondamento (border-radius)' },
          });
        }
        P[types.image] = { ...w, keepOrder: true, plainSingle: true, parent: block };
      }
      if (g.stats) {
        // area: Container por cima do bloco (Banner, Sobre, Nossa história, Topo) — "No meio" antigo vira Embaixo na conversão (ContainerElement)
        const area = def.container === 'area' || (comp === 'about' && block === 'story');
        P[types.stats] = { ...statsWindow({ block, bgPath, g: g.stats, area }), plainSingle: true, parent: inContainer('stats') };
      }
      if (g.relImage) {
        P[types.relImage] = { ...relImageWindow({ block, preset: g.relImage.preset }), keepOrder: true, plainSingle: true, parent: inContainer('relImage') };
      }
    }
  }
}

/** Em qual janela fica um campo/erro de um global (ou null: o componente decide). */
export function globalRegionOf(comp, key) {
  const [block, field, sub] = key.split('.');
  const def = REGISTRY[comp]?.[block];
  if (!def) return null;
  const g = def.globals;
  const t = globalTypes(block, g);
  const textKey = field === 'css' || field === 'textColors';
  if (g.eyebrow && (textElementFields('eyebrow').includes(field) || (textKey && sub === 'eyebrow'))) return t.eyebrow;
  if (field === 'eyebrowVisible') return block;
  if (g.title && (textElementFields('title').includes(field) || (textKey && sub === 'title'))) return t.title;
  if (field === 'titleVisible') return block;
  if (g.subtitle) {
    const f = g.subtitle.field;
    if (textElementFields(f).includes(field) || (textKey && sub === f)) return t.subtitle;
    if (field === `${f}Visible`) return block;
  }
  if (g.button) {
    const f = g.button.field;
    if (field === f || field === `${f}Style` || (field === 'css' && sub === f)) return t.button;
  }
  if (g.image && (FLOAT_IMAGE_FIELDS.includes(field) || (field === 'imageRadius' && g.image.radius !== false) || (field === 'css' && sub === 'image'))) return t.image;
  if (g.stats) {
    if (field === 'statsVisible') return block;
    if (STATS_FIELDS.includes(field) || (textKey && /^stats(Value|Label)$/.test(sub ?? '')) || (field === 'css' && sub === 'stats')) return t.stats;
  }
  if (g.relImage && (REL_IMAGE_FIELDS.includes(field) || (field === 'css' && sub === 'relImage'))) {
    return field === 'relImageVisible' || field === 'relImageMobile' ? block : t.relImage;
  }
  return null;
}
