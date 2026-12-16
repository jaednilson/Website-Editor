import { getIn, setIn } from './path.js';

/**
 * Seletor All | Desktop | Mobile (2026-12-12): como cada configuração com versão Mobile reage a uma mudança.
 *
 *  - All:     a mudança vale para os dois (o Mobile volta a seguir o Desktop, ou recebe o mesmo valor).
 *  - Desktop: só o Desktop muda; se o Mobile seguia o Desktop naquele campo, ele fica com o valor de antes.
 *  - Mobile:  os painéis já gravam no campo Mobile (nada a fazer aqui).
 *  - Reset:   o Mobile do elemento da janela aberta volta a ficar igual ao Desktop.
 *
 * Tipos de par (desktop → mobile):
 *  - follow: Mobile vazio segue o Desktop ('' / null / ausente)        ex.: background.colorMobile
 *  - media:  como follow, mas é imagem (o corte é por dispositivo):
 *            não dá para copiar a imagem do Desktop para o Mobile        ex.: background.imageMobile
 *  - same:   campos independentes (o Mobile sempre tem valor próprio)    ex.: heightMobile
 *  - object: objeto de diferenças do Mobile (só o que mudou)             ex.: banner.down.mobile
 *  font:   fonte do Mobile 'desktop' = usa a do Desktop (com a família) ex.: fonts.mobile.heading
 *  auto:   Mobile vazio é automático (não é uma cópia do Desktop): no Desktop não congela
 *                                                                      ex.: banner.titleSizeMobile (diminui sozinho)
 *
 * Configurações sem par valem para os dois (o seletor mostra All fixo nas abas sem campo por dispositivo).
 */

const SLIDER_NAV_FIELDS = [
  'arrows', 'bullets', 'bulletsPosition', 'arrowModel', 'hoverArrowModel', 'normalAnimation', 'hoverAnimation',
  'size', 'bulletSize', 'bulletNormalAnimation', 'bulletHoverAnimation',
];

/** Slides do Banner › Slider rotativo › Media: campos com Mobile em banner.slider.slides.N.mobile (objeto de diferenças). */
const SLIDE_RE = /^(banner\.slider\.slides\.\d+)\.(.+)$/;
const SLIDE_MOBILE_FIELDS = [
  'visible', 'image', 'video', 'background', 'position', 'align',
  'colors.title', 'colors.subtitle', 'colors.text', 'button.textColor',
];

/** Componentes Título / Subtítulo / Texto: Tamanho (Mobile vazio = automático), Espessura e Largura. */
const textPairs = (list) => list.flatMap(([block, field]) => [
  { desktop: `${block}.${field}Size`, mobile: `${block}.${field}SizeMobile`, kind: 'auto', empty: null },
  { desktop: `${block}.${field}Weight`, mobile: `${block}.${field}WeightMobile`, kind: 'follow', empty: null },
  { desktop: `${block}.${field}Width`, mobile: `${block}.${field}WidthMobile`, kind: 'follow', empty: null },
]);
/** Topo da página › Navegação (2026-12-14): Tamanho e Espessura (Mobile vazio = segue o Desktop). */
const navPairs = [
  // Título e Subtítulo do Topo da página (componentes do Banner)
  ...textPairs([['hero', 'title'], ['hero', 'subtitle']]),
  { desktop: 'hero.navSize', mobile: 'hero.navSizeMobile', kind: 'follow', empty: null },
  { desktop: 'hero.navWeight', mobile: 'hero.navWeightMobile', kind: 'follow', empty: null },
];

/** Pares com caminho fixo, por componente. */
const FIXED = {
  header: [
    { desktop: 'background.color', mobile: 'background.colorMobile', kind: 'follow', empty: '' },
    { desktop: 'background.posY', mobile: 'background.posYMobile', kind: 'same' },
    { desktop: 'height', mobile: 'heightMobile', kind: 'same' },
    { desktop: 'logo.displayHeight', mobile: 'logo.displayHeightMobile', kind: 'same' },
    // Menu › Estilo › Bordas: cantos e borda (Normal) + página atual
    { desktop: 'navStyle', mobile: 'navStyle.mobile', kind: 'object', fields: ['radius', 'normal.border'] },
    { desktop: 'navCurrent', mobile: 'navCurrent.mobile', kind: 'object', fields: ['width', 'color'] },
  ],
  home: [
    { desktop: 'banner.down', mobile: 'banner.down.mobile', kind: 'object' },
    { desktop: 'banner.slider.nav', mobile: 'banner.slider.nav.mobile', kind: 'object', fields: SLIDER_NAV_FIELDS },
    // Componentes Título / Subtítulo / Texto (Banner e Sobre)
    ...textPairs([['banner', 'title'], ['banner', 'subtitle'], ['about', 'title'], ['about', 'text']]),
    // .site-block (2026-12-14; App\Content\BlockText)
    ...textPairs(['services', 'projects', 'testimonials'].flatMap((b) => [[b, 'title'], [b, 'subtitle']])),
  ],
  about: [...textPairs([['story', 'title'], ['story', 'text'], ...['values', 'process', 'team'].flatMap((b) => [[b, 'title'], [b, 'subtitle']])]), ...navPairs],
  services: [...textPairs(['list', 'why', 'areas', 'faq'].flatMap((b) => [[b, 'title'], [b, 'subtitle']])), ...navPairs],
  contact: [...textPairs([['form', 'title'], ['form', 'subtitle']]), ...navPairs],
  // Footer (2026-12-14): Título e Subtítulo (o subtítulo fica em contact.text)
  footer: textPairs([['contact', 'title'], ['contact', 'text']]),
  site: [
    { desktop: 'colors', mobile: 'colors.mobile', kind: 'object' },
    ...['heading', 'body', 'menu'].map((key) => ({ desktop: `fonts.${key}`, mobile: `fonts.mobile.${key}`, kind: 'font', key })),
  ],
};

const isEmpty = (v) => v === undefined || v === null || v === '';
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Visibilidade por dispositivo dos Elementos (path / mobilePath das listas de elementos dos blocos). */
let ITEM_PAIRS = null;
export function registerItemPairs(panels) {
  ITEM_PAIRS = {};
  for (const [component, windows] of Object.entries(panels)) {
    for (const win of Object.values(windows ?? {})) {
      for (const tab of win?.tabs ?? []) {
        for (const child of tab.children ?? []) {
          for (const item of child.props?.items ?? []) {
            if (item.path && item.mobilePath) {
              (ITEM_PAIRS[component] ??= []).push({ desktop: item.path, mobile: item.mobilePath, kind: 'same' });
            }
          }
        }
      }
    }
  }
}

/** Par Desktop → Mobile do caminho alterado (no rascunho do componente), ou null. */
export function pairFor(component, path, draft) {
  if (component === 'home') {
    const m = SLIDE_RE.exec(path);
    if (m && m[2] !== 'mobile' && !m[2].startsWith('mobile.')
      && SLIDE_MOBILE_FIELDS.some((f) => m[2] === f || m[2].startsWith(`${f}.`))) {
      return { kind: 'object', desktop: m[1], mobile: `${m[1]}.mobile`, rel: m[2], desktopPath: path, mobilePath: `${m[1]}.mobile.${m[2]}` };
    }
  }
  for (const rule of FIXED[component] ?? []) {
    if (rule.kind === 'object') {
      if (path === rule.mobile || path.startsWith(`${rule.mobile}.`) || !path.startsWith(`${rule.desktop}.`)) continue;
      const rel = path.slice(rule.desktop.length + 1);
      if (rule.fields && !rule.fields.some((f) => rel === f || rel.startsWith(`${f}.`))) continue;
      if (rel === 'mobile') continue;
      return { ...rule, rel, desktopPath: path, mobilePath: `${rule.mobile}.${rel}` };
    }
    if (rule.kind === 'font') {
      if (path === rule.desktop || path === `${rule.desktop}Family`) return { ...rule, desktopPath: path, mobilePath: rule.mobile };
      continue;
    }
    if (path === rule.desktop) return { ...rule, desktopPath: path, mobilePath: rule.mobile };
  }
  for (const rule of ITEM_PAIRS?.[component] ?? []) {
    if (path === rule.desktop) return { ...rule, desktopPath: path, mobilePath: rule.mobile };
  }
  // Pares pelo nome (blocos com o mesmo formato): xxx.desktop ↔ xxx.mobile (cores de texto),
  // imagem/foco de fundo (image ↔ imageMobile, focus ↔ focusMobile), imagem solta (imageScale ↔ imageScaleMobile…)
  let m = /^(.+)\.desktop$/.exec(path);
  if (m && getIn(draft, `${m[1]}.mobile`) !== undefined) return { kind: 'follow', empty: '', desktopPath: path, mobilePath: `${m[1]}.mobile` };
  m = /^(.+)\.(image|focus)$/.exec(path);
  if (m) {
    const parent = getIn(draft, m[1]);
    const mobileKey = `${m[2]}Mobile`;
    // banner.imageMobile (true/false) é "exibir no celular", não uma imagem Mobile
    if (isObj(parent) && mobileKey in parent && typeof parent[mobileKey] !== 'boolean') {
      return { kind: m[2] === 'image' ? 'media' : 'follow', empty: null, desktopPath: path, mobilePath: `${m[1]}.${mobileKey}` };
    }
  }
  m = /^(.+)\.(imageScale|imageAspect|imagePosition)$/.exec(path);
  if (m && getIn(draft, m[1])?.[`${m[2]}Mobile`] !== undefined) return { kind: 'same', desktopPath: path, mobilePath: `${path}Mobile` };
  return null;
}

/** Remove a chave do caminho (objeto de diferenças do Mobile), sem mexer no resto. */
function deleteIn(obj, path) {
  const [head, ...rest] = path.split('.');
  // listas também (ex.: banner.slider.slides.N.mobile)
  if (!(isObj(obj) || Array.isArray(obj)) || !(head in obj)) return obj;
  const copy = Array.isArray(obj) ? obj.slice() : { ...obj };
  if (rest.length) copy[head] = deleteIn(obj[head], rest.join('.'));
  else delete copy[head];
  return copy;
}

/**
 * Ajusta o Mobile depois de uma mudança no Desktop (modo All ou Desktop).
 * before/after: rascunho do componente antes e depois da mudança.
 * @return {{ draft: object, paths: string[] }} o rascunho final e os caminhos Mobile alterados
 */
export function syncMobile(component, path, before, after, mode) {
  if (mode !== 'all' && mode !== 'desktop') return { draft: after, paths: [] };
  const pair = pairFor(component, path, before);
  if (!pair) return { draft: after, paths: [] };
  const { kind, mobilePath } = pair;
  const mobileNow = getIn(before, mobilePath);

  if (kind === 'font') {
    const key = pair.key;
    const famPath = `${pair.mobile}Family`;
    if (mode === 'all') {
      return { draft: setIn(setIn(after, pair.mobile, 'desktop'), famPath, ''), paths: [pair.mobile, famPath] };
    }
    if (getIn(before, pair.mobile) !== 'desktop') return { draft: after, paths: [] };
    const fonts = getIn(before, 'fonts');
    return { draft: setIn(setIn(after, pair.mobile, fonts[key]), famPath, fonts[`${key}Family`] ?? ''), paths: [pair.mobile, famPath] };
  }

  if (mode === 'all') {
    if (kind === 'same') return { draft: setIn(after, mobilePath, getIn(after, path)), paths: [mobilePath] };
    if (kind === 'object') return { draft: deleteIn(after, mobilePath), paths: [mobilePath] };
    return { draft: setIn(after, mobilePath, pair.empty ?? null), paths: [mobilePath] }; // follow / media / auto
  }
  // Desktop: o Mobile que seguia o Desktop fica com o valor de antes (imagem não: o corte é por dispositivo)
  if (kind === 'same' || kind === 'media' || kind === 'auto' || !isEmpty(mobileNow)) return { draft: after, paths: [] };
  return { draft: setIn(after, mobilePath, getIn(before, path)), paths: [mobilePath] };
}

/** Campos Desktop do elemento da janela (os mesmos que marcam erro por dispositivo). */
export function desktopPrefixes(def) {
  const out = [];
  for (const tab of def?.tabs ?? []) {
    for (const child of tab.children ?? []) {
      out.push(...(child.errorPrefixesByDevice?.desktop ?? []));
      if (child.device === 'desktop') out.push(...(child.errorPrefixes ?? []));
      if (!child.device && !child.errorPrefixesByDevice) {
        const own = child.errorPrefixes ?? [];
        if (own.some((p) => /Mobile$/.test(p))) out.push(...own.filter((p) => !/Mobile$/.test(p)));
      }
      for (const item of child.props?.items ?? []) if (item.path && item.mobilePath) out.push(item.path);
    }
  }
  return [...new Set(out)];
}

/**
 * A aba filha tem algum campo por dispositivo? (senão o seletor mostra All fixo)
 * Component.deviceAware (2026-12-15): o painel lê a prop device (ex.: Container › Modelos, Cor do texto, Botão) mesmo
 * sem caminho "...Mobile" nos errorPrefixes — antes o seletor travava em All e o Mobile não ficava editável ali.
 */
export function childHasDevices(child) {
  return Boolean(child?.device || child?.Component?.deviceAware || child?.errorPrefixesByDevice
    || (child?.errorPrefixes ?? []).some((p) => /Mobile$/.test(p))
    || (child?.props?.items ?? []).some((item) => item.mobilePath));
}

/** Todos os pares Desktop → Mobile que existem no rascunho do componente. */
function allPairs(component, draft) {
  const out = [];
  const visit = (obj, base) => {
    if (!isObj(obj)) return;
    for (const [key, value] of Object.entries(obj)) {
      const path = base ? `${base}.${key}` : key;
      if (/Mobile$/.test(key) || key === 'mobile') continue;
      const pair = pairFor(component, path, draft);
      if (pair) out.push(pair);
      else if (isObj(value)) visit(value, path);
    }
  };
  visit(draft, '');
  return out;
}

/**
 * Reset: o Mobile do elemento da janela aberta volta a ficar igual ao Desktop.
 * @return {{ draft: object, paths: string[] }}
 */
export function resetMobile(component, draft, prefixes) {
  const inside = (p) => prefixes.some((pre) => p === pre || p.startsWith(`${pre}.`) || pre.startsWith(`${p}.`));
  let next = draft;
  const paths = [];
  const doneObjects = new Set();
  for (const pair of allPairs(component, draft)) {
    if (!inside(pair.desktopPath)) continue;
    if (pair.kind === 'object') {
      if (doneObjects.has(pair.mobile)) continue;
      doneObjects.add(pair.mobile);
      next = setIn(next, pair.mobile, {});
      paths.push(pair.mobile);
    } else if (pair.kind === 'font') {
      if (paths.includes(pair.mobile)) continue;
      next = setIn(setIn(next, pair.mobile, 'desktop'), `${pair.mobile}Family`, '');
      paths.push(pair.mobile, `${pair.mobile}Family`);
    } else if (pair.kind === 'same') {
      next = setIn(next, pair.mobilePath, getIn(draft, pair.desktopPath));
      paths.push(pair.mobilePath);
    } else {
      next = setIn(next, pair.mobilePath, pair.empty ?? null);
      paths.push(pair.mobilePath);
    }
  }
  // Slides do slider (lista): o Mobile de cada slide volta a ficar igual ao Desktop
  if (component === 'home' && inside('banner.slider.slides')) {
    (getIn(next, 'banner.slider.slides') ?? []).forEach((slide, i) => {
      if (!isObj(slide?.mobile) || !Object.keys(slide.mobile).length) return;
      next = setIn(next, `banner.slider.slides.${i}.mobile`, {});
      paths.push(`banner.slider.slides.${i}.mobile`);
    });
  }
  return { draft: next, paths };
}
