import { dropErrors, getIn, setIn } from './lib/path.js';
import { PANELS, childMemoryKey, childrenForDevice, deviceChildId, initialView, panelOf, parentKeyOf, regionOfError } from './panels/index.js';
import { desktopPrefixes, pairFor, registerItemPairs, resetMobile, syncMobile } from './lib/deviceSync.js';
import { MOBILE_KEY, applyMobile, changedLeaves, desktopSync, hasMobileLayer, isDirect, resetLayer, unsetIn } from './lib/mobileLayer.js';
import { selKey } from './lib/headerDom.js';
import { changeLabel } from './lib/changeLabel.js';

/**
 * Camada Mobile (2026-12-15, lib/mobileLayer.js): header, home, about, services, contact, footer e site têm versão
 * Mobile de todo ajuste (<componente>._mobile). Cookies não: lá, no Mobile, uma mudança num campo sem versão Mobile
 * vale também para o Desktop e o editor avisa (sharedNotice).
 */
function sharedOnMobile(component, path, before, after) {
  return changedLeaves(before, after, path).filter((p) => !isDirect(p));
}

const UNDO_MAX = 50;
registerItemPairs(PANELS); // visibilidade por dispositivo dos Elementos (path / mobilePath)
const COALESCE_MS = 1000; // digitação contínua no mesmo campo = uma alteração só
const SOCIAL_SELECTION = selKey('header', 'social');
const SETTINGS = selKey('site', 'settings');

/**
 * Estado do editor (vários componentes por página: header, home, ...).
 *  draft/saved:    { header: {...}, home: {...} }
 *  errors:         { componente: { campo: mensagem } }
 *  versions:       muda a cada alteração do rascunho de um componente
 *  renderVersions: muda quando a alteração exige nova prévia do servidor
 *                  (texto editado direto na página não exige: o DOM já mostra o texto)
 *  selected/tab/child: onde a janela de edição está ("componente:tipo", aba mãe, aba filha)
 *  device:         dispositivo da prévia e dos painéis ('desktop' | 'mobile')
 *  deviceMode:     seletor All | Desktop | Mobile: onde a mudança vale (lib/deviceSync.js). All mostra o Desktop.
 *  undo:           alterações anteriores (Ctrl+Z)
 *  win:            o que a janela aberta alterou (botão Restaurar): { snap: { componente: rascunho ao abrir }, paths: [{ component, path }] }
 *  settingsReturn: janela preservada enquanto as Configurações do site estão abertas
 */
/** Saiu do modo edição (X da .window_edit, 2026-12-16): fica no modo visualização até clicar em "Editar site". */
export const VIEW_KEY = 'edweb:view-mode';
const startsInView = () => { try { return localStorage.getItem(VIEW_KEY) === '1'; } catch { return false; } };

export function initState(boot) {
  return {
    // Logado: a página já abre em "Editar site" (2026-12-15), com a .window_edit aberta na tela inicial.
    // Exceto depois de sair pelo X (2026-12-16): fica no modo visualização, em todas as páginas e ao recarregar,
    // até o clique em "Editar site" (lápis do .ed-status ou da coluna) — ver VIEW_KEY.
    mode: startsInView() ? 'view' : 'edit',
    saved: boot.components,
    draft: boot.components,
    selected: null,
    tab: null,
    child: null,
    device: 'desktop',
    deviceMode: 'all',
    undo: [],
    win: null,
    settingsReturn: null,
    deployOpen: false,
    socialModelPreview: null,
    versions: {},
    renderVersions: {},
    dirty: false,
    saving: false,
    errors: {},
    notice: null,
  };
}

const CLOSED = { selected: null, tab: null, child: null, undo: [], win: null, settingsReturn: null, socialModelPreview: null };
const bump = (map, key) => ({ ...map, [key]: (map[key] ?? 0) + 1 });

/** Componentes cujo rascunho difere do publicado. */
export const changedComponents = (state, draft = state.draft) => Object.keys(draft).filter((c) => draft[c] !== state.saved[c]);

/** A prévia e o Salvar veem o modelo escolhido. O rascunho manual continua disponível para retomar. */
export function withSocialModel(draft, preview) {
  if (!preview) return draft;
  const { header } = draft;
  const { social } = header;
  return {
    ...draft,
    header: {
      ...header,
      social: {
        ...social,
        model: preview.model,
        style: preview.style,
        items: social.items.map((item) => item.color ? { ...item, color: '' } : item),
      },
      css: { ...header.css, social: '' },
    },
  };
}

function setSocialModelPreview(state, socialModelPreview) {
  return {
    ...state,
    socialModelPreview,
    versions: bump(state.versions, 'header'),
    renderVersions: bump(state.renderVersions, 'header'),
  };
}

const dismissSocialModelPreview = (state) => state.socialModelPreview ? setSocialModelPreview(state, null) : state;

/** No Mobile: aviso quando a mudança atinge um campo sem versão Mobile (vale para Desktop e Mobile). */
function sharedNotice(state, component, path, value) {
  const shared = sharedOnMobile(component, path, getIn(state.draft[component], path), value);
  if (!shared.length) return {};
  let label = '';
  try { label = changeLabel(component, shared[0], state.draft) || ''; } catch { label = ''; }
  if (label === 'Última alteração') label = '';
  return { notice: { type: 'warning', text: `${label ? `"${label}"` : 'Este ajuste'} não tem versão Mobile: a mudança vale para Desktop e Mobile.` } };
}

function closeSettings(state) {
  if (!state.settingsReturn) return state;
  const { device, ...view } = state.settingsReturn;
  if (device !== state.device) {
    const tab = panelOf(view.selected)?.tabs.find((t) => t.id === view.tab);
    if (tab) view.child = deviceChildId(tab, state.device, view.child);
  }
  return { ...state, ...view, settingsReturn: null };
}

/**
 * Clique num item de lista na tela (2026-12-20): a janela vai para a aba/filha cujo painel cuida da lista
 * (errorPrefixes com o caminho dela). Sem essa aba, fica como abriu.
 */
function withList(state, list) {
  if (!list) return state;
  const def = panelOf(state.selected);
  for (const tab of def?.tabs ?? []) {
    const child = childrenForDevice(tab, state.device).find((c) => (c.errorPrefixes ?? []).some((p) => typeof p === 'string' && (p === list || list.startsWith(`${p}.`))));
    if (child) return { ...state, tab: tab.id, child: child.id };
  }
  return state;
}

function showView(state, view) {
  if (view.selected === SETTINGS) {
    const { selected, tab, child, win, device } = state;
    return {
      ...state, ...view, deployOpen: false,
      settingsReturn: state.settingsReturn ?? { selected, tab, child, win, device },
      win: selected === SETTINGS ? win : null,
    };
  }
  state = closeSettings(state);
  return { ...state, ...view, deployOpen: false, win: view.selected === state.selected ? state.win : null };
}

/**
 * Dispositivo × seletor sempre juntos (2026-12-15): device 'mobile' ⇔ deviceMode 'mobile'. Algumas ações mudam só o
 * device (janela aberta na aba de erro do Mobile, onDevice da janela do Deploy...) e o seletor ficava em All/Desktop
 * com a prévia/painéis no Mobile (ou o contrário).
 */
export function reducer(state, action) {
  let next = baseReducer(state, action);
  if (next === state || !next) return next;
  // Lembra a aba filha de cada aba mãe (2026-12-20, o site todo): voltar à janela/aba reabre na última escolhida
  if (next.selected && next.tab && next.child) {
    const k = childMemoryKey(next.selected, next.tab);
    if (next.lastChild?.[k] !== next.child) next = { ...next, lastChild: { ...next.lastChild, [k]: next.child } };
  }
  if (next.device === 'mobile' && next.deviceMode !== 'mobile') return { ...next, deviceMode: 'mobile' };
  if (next.device !== 'mobile' && next.deviceMode === 'mobile') return { ...next, deviceMode: 'desktop' };
  return next;
}

function baseReducer(state, action) {
  switch (action.type) {
    case 'edit:start':
      // Voltando com rascunho não salvo (X da .window_edit, 2026-12-16): continua dele, com o Ctrl+Z
      if (state.dirty) return { ...state, ...CLOSED, undo: state.undo, mode: 'edit', notice: null };
      return { ...state, ...CLOSED, mode: 'edit', draft: state.saved, dirty: false, errors: {}, notice: null, renderVersions: {} };

    case 'edit:pause':
      // X da .window_edit (2026-12-16): sai do modo edição mantendo o rascunho (a página continua mostrando-o);
      // o status no canto superior direito avisa e salva; "Editar" volta (edit:start) de onde parou.
      return { ...state, ...CLOSED, undo: state.undo, mode: 'view', deployOpen: false };

    case 'edit:cancel':
      return { ...state, ...CLOSED, mode: 'view', draft: state.saved, dirty: false, errors: {}, renderVersions: {} };

    case 'social:previewModel':
      if (state.selected !== SOCIAL_SELECTION || state.saving) return state;
      return setSocialModelPreview(state, { model: action.model, style: action.style });

    case 'settings:toggle':
      if (state.settingsReturn) return closeSettings(state);
      return showView(dismissSocialModelPreview(state), initialView(SETTINGS, state.errors, state.device));

    case 'deploy:toggle':
      return { ...closeSettings(dismissSocialModelPreview(state)), deployOpen: !state.deployOpen };

    case 'select': {
      const { selected, list } = action;
      if (!selected && (state.settingsReturn || state.deployOpen)) return state;
      state = closeSettings(dismissSocialModelPreview(state));
      if (state.selected === selected) return withList(state.deployOpen ? { ...state, deployOpen: false } : state, list);
      // A janela nova abre na mesma aba mãe/filha da anterior, quando existir (ex.: Estilo › Cor de fundo)
      const view = selected ? initialView(selected, state.errors, state.device, state, state.lastChild) : { selected: null, tab: null, child: null };
      return withList(showView(state, view), list);
    }

    case 'close': {
      if (state.deployOpen) return { ...state, deployOpen: false };
      if (state.settingsReturn) return closeSettings(state);
      if (!state.selected) return state;
      state = dismissSocialModelPreview(state);
      // X / Esc: janela aberta dentro de outra (Header › Logotipo) volta para a mãe; senão, fecha.
      const parent = parentKeyOf(state.selected, state.draft);
      if (parent) return { ...state, win: null, ...initialView(parent, state.errors, state.device, null, state.lastChild) };
      // X de uma janela principal (2026-12-16): sai do modo edição (o rascunho fica)
      return { ...state, ...CLOSED, undo: state.undo, mode: 'view', deployOpen: false };
    }

    // Esc (regra 2026-12-15: só o X fecha a .window_edit): volta (Deploy/Configurações → janela anterior,
    // filha → mãe), mas nunca fecha a janela.
    case 'back': {
      if (state.deployOpen) return { ...state, deployOpen: false };
      if (state.settingsReturn) return closeSettings(state);
      const parent = state.selected && parentKeyOf(state.selected, state.draft);
      if (!parent) return state;
      return { ...dismissSocialModelPreview(state), win: null, ...initialView(parent, state.errors, state.device, null, state.lastChild) };
    }

    case 'tab': {
      const tab = panelOf(state.selected)?.tabs.find((t) => t.id === action.tab);
      return tab ? { ...state, tab: tab.id, child: deviceChildId(tab, state.device, state.lastChild?.[childMemoryKey(state.selected, tab.id)]) } : state;
    }

    case 'child':
      return { ...state, child: action.child };

    // All | Desktop | Mobile: All e Desktop mostram o Desktop (a prévia e os painéis)
    case 'deviceMode': {
      const mode = ['all', 'desktop', 'mobile'].includes(action.mode) ? action.mode : 'all';
      const next = reducer(state, { type: 'device', device: mode === 'mobile' ? 'mobile' : 'desktop' });
      return { ...next, deviceMode: mode };
    }

    // Reset: o Mobile do elemento da janela aberta volta a ficar igual ao Desktop (um passo do Ctrl+Z)
    case 'device:reset': {
      const selected = state.selected;
      if (!selected) return state;
      const component = selected.split(':')[0];
      if (!state.draft[component]) return state;
      const reset = resetMobile(component, state.draft[component], desktopPrefixes(panelOf(selected)));
      let compDraft = reset.draft;
      const paths = [...reset.paths];
      if (hasMobileLayer(component)) {
        const prefixes = [...new Set((panelOf(selected)?.tabs ?? []).flatMap((t) => t.children ?? [])
          .flatMap((c) => [...(c.errorPrefixes ?? []), ...(c.errorPrefixesByDevice?.desktop ?? [])]))];
        const cleared = resetLayer(compDraft, prefixes);
        if (cleared !== compDraft) { compDraft = cleared; paths.push('_mobile'); }
      }
      if (!paths.length || compDraft === state.draft[component]) {
        return { ...state, notice: { type: 'warning', text: 'Nada para resetar: este elemento não tem configurações de Mobile.' } };
      }
      let win = state.win ?? { snap: {}, paths: [] };
      win = {
        snap: win.snap[component] ? win.snap : { ...win.snap, [component]: state.draft[component] },
        paths: [...win.paths, ...paths.filter((p) => !win.paths.some((w) => w.component === component && w.path === p)).map((path) => ({ component, path }))],
      };
      return {
        ...state,
        draft: { ...state.draft, [component]: compDraft },
        undo: [...state.undo, { draft: state.draft, component, path: paths[0], at: 0 }].slice(-UNDO_MAX),
        win,
        dirty: true,
        versions: bump(state.versions, component),
        renderVersions: bump(state.renderVersions, component),
        notice: { type: 'success', text: 'Mobile igual ao Desktop neste elemento.' },
      };
    }

    case 'device': {
      const { device } = action;
      if (device === state.device) return state;
      const tab = panelOf(state.selected)?.tabs.find((t) => t.id === state.tab);
      return { ...state, device, child: tab ? deviceChildId(tab, device, state.child) : state.child };
    }

    case 'update': {
      const { component, path, value, rerender } = action;
      if (component === 'header' && (path.startsWith('social.style.') || /^social\.items\.\d+\.color$/.test(path) || path === 'css.social')) {
        state = dismissSocialModelPreview(state);
      }
      const at = action.at ?? 0;
      const last = state.undo[state.undo.length - 1];
      // Continua a mesma alteração (ex.: digitando no mesmo campo): não cria novo passo.
      const sameEdit = last && last.component === component && last.path === path && at - last.at < COALESCE_MS;
      const undo = sameEdit
        ? [...state.undo.slice(0, -1), { ...last, at }]
        : [...state.undo, { draft: state.draft, component, path, at }].slice(-UNDO_MAX);
      // All / Desktop: o Mobile acompanha (All) ou fica como estava (Desktop) — lib/deviceSync.js
      // Camada Mobile: no Mobile, grava no _mobile; no Desktop, All/Desktop também valem para o _mobile (lib/mobileLayer.js)
      // allDevices (2026-12-16): vale para Desktop e Mobile qualquer que seja o seletor (ex.: liga/desliga da caixa
      // .elements): grava no Desktop e o Mobile volta a seguir (como em All)
      const layer = hasMobileLayer(component);
      const before = state.draft[component];
      const deviceMode = action.allDevices ? 'all' : state.deviceMode;
      let synced;
      if (layer && state.device === 'mobile' && !action.allDevices) {
        synced = applyMobile(before, path, value);
      } else {
        synced = syncMobile(component, path, before, setIn(before, path, value), deviceMode);
        if (layer) {
          // campos com par Mobile próprio (xMobile / deviceSync) já seguem a regra deles
          const own = (leaf) => pairFor(component, leaf, synced.draft) || getIn(synced.draft, `${leaf}Mobile`) !== undefined;
          synced = { ...synced, draft: desktopSync(before, synced.draft, path, deviceMode, own) };
          // allDevices: o valor só do celular deste campo some mesmo quando o Desktop já tinha o valor novo
          if (action.allDevices && getIn(synced.draft, `${MOBILE_KEY}.${path}`) !== undefined) {
            synced = { ...synced, draft: unsetIn(synced.draft, `${MOBILE_KEY}.${path}`) };
          }
        }
      }
      // Restaurar: guarda como cada componente estava antes da 1ª alteração feita nesta janela.
      let win = state.win;
      if (state.selected) {
        win = win ?? { snap: {}, paths: [] };
        const add = [path, ...synced.paths].filter((p) => !win.paths.some((w) => w.component === component && w.path === p));
        win = {
          snap: win.snap[component] ? win.snap : { ...win.snap, [component]: state.draft[component] },
          paths: [...win.paths, ...add.map((p) => ({ component, path: p }))],
        };
      }
      return {
        ...state,
        draft: { ...state.draft, [component]: synced.draft },
        undo,
        win,
        dirty: true,
        versions: bump(state.versions, component),
        renderVersions: rerender === false ? state.renderVersions : bump(state.renderVersions, component),
        errors: { ...state.errors, [component]: dropErrors(state.errors[component] ?? {}, path) },
        ...(state.device === 'mobile' && !layer ? sharedNotice(state, component, path, value) : {}),
      };
    }

    case 'undo': {
      if (state.socialModelPreview) return dismissSocialModelPreview(state);
      const last = state.undo[state.undo.length - 1];
      if (!last) return state;
      const undo = state.undo.slice(0, -1);
      const next = { ...state, draft: last.draft, undo };
      const type = regionOfError(last.component, last.path);
      const key = type ? selKey(last.component, type) : null;
      const undone = {
        ...next,
        dirty: changedComponents(next).length > 0,
        versions: bump(state.versions, last.component),
        // o servidor redesenha o componente (inclusive textos editados na página)
        renderVersions: bump(state.renderVersions, last.component),
      };
      // Mostra o elemento que foi desfeito, se for outro (no modo visualização, só a página muda: .ed-status Desfazer)
      if (state.mode === 'view') return undone;
      return key && key !== state.selected ? showView(undone, initialView(key, state.errors, state.device, null, state.lastChild)) : undone;
    }

    case 'restore': {
      if (state.socialModelPreview) return dismissSocialModelPreview(state);
      // Volta só as configurações alteradas nesta janela para como estavam quando ela abriu.
      const { win } = state;
      if (!win?.paths.length) return state;
      const draft = { ...state.draft };
      for (const { component, path } of win.paths) {
        draft[component] = setIn(draft[component], path, getIn(win.snap[component], path));
      }
      const touched = Object.keys(win.snap);
      const first = win.paths[0];
      const next = { ...state, draft, win: null, undo: [...state.undo, { draft: state.draft, component: first.component, path: first.path, at: 0 }].slice(-UNDO_MAX) };
      return {
        ...next,
        dirty: changedComponents(next).length > 0,
        versions: touched.reduce((m, c) => bump(m, c), state.versions),
        renderVersions: touched.reduce((m, c) => bump(m, c), state.renderVersions),
      };
    }

    case 'rerender':
      return { ...state, renderVersions: bump(state.renderVersions, action.component) };

    case 'preview:done':
      return { ...state, errors: { ...state.errors, [action.component]: action.errors || {} } };

    case 'save:start':
      return { ...state, saving: true, notice: null };

    case 'save:ok': {
      const saved = { ...state.saved, ...action.components };
      // Salvar não sai do modo edição (2026-12-08): a janela e a aba abertas continuam, para seguir editando
      return {
        ...state,
        undo: [],
        win: null,
        settingsReturn: state.settingsReturn ? { ...state.settingsReturn, win: null } : null,
        socialModelPreview: null,
        saved,
        draft: saved,
        dirty: false,
        saving: false,
        errors: {},
        renderVersions: {},
        notice: { type: 'success', text: 'Alterações publicadas.' },
      };
    }

    case 'save:error': {
      const errors = action.errors || {};
      const component = Object.keys(errors)[0];
      const field = component ? Object.keys(errors[component] ?? {})[0] : null;
      const type = field ? regionOfError(component, field) : null;
      const view = type ? initialView(selKey(component, type), errors, state.device, null, state.lastChild) : null;
      if (view && view.selected !== SOCIAL_SELECTION) state = dismissSocialModelPreview(state);
      // Abre a janela do elemento com erro, já na aba do erro.
      const next = {
        ...state,
        saving: false,
        errors,
        notice: { type: 'error', text: action.message },
      };
      return view ? showView(next, view) : next;
    }

    case 'notice':
      return { ...state, notice: action.notice };

    default:
      return state;
  }
}
