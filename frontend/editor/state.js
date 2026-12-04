import { dropErrors, setIn } from './lib/path.js';
import { initialView, regionOfError } from './panels/index.js';
import { selKey } from './lib/headerDom.js';

const UNDO_MAX = 50;
const COALESCE_MS = 1000; // digitação contínua no mesmo campo = uma alteração só

/**
 * Estado do editor (vários componentes por página: header, home, ...).
 *  draft/saved:    { header: {...}, home: {...} }
 *  errors:         { componente: { campo: mensagem } }
 *  versions:       muda a cada alteração do rascunho de um componente
 *  renderVersions: muda quando a alteração exige nova prévia do servidor
 *                  (texto editado direto na página não exige: o DOM já mostra o texto)
 *  selected/tab/child: onde a janela de edição está ("componente:tipo", aba mãe, aba filha)
 *  undo:           alterações anteriores (botão Desfazer / Ctrl+Z)
 */
export function initState(boot) {
  return {
    mode: 'view',
    saved: boot.components,
    draft: boot.components,
    selected: null,
    tab: null,
    child: null,
    undo: [],
    versions: {},
    renderVersions: {},
    dirty: false,
    saving: false,
    errors: {},
    notice: null,
  };
}

const CLOSED = { selected: null, tab: null, child: null, undo: [] };
const bump = (map, key) => ({ ...map, [key]: (map[key] ?? 0) + 1 });

/** Componentes cujo rascunho difere do publicado. */
export const changedComponents = (state) => Object.keys(state.draft).filter((c) => state.draft[c] !== state.saved[c]);

export function reducer(state, action) {
  switch (action.type) {
    case 'edit:start':
      return { ...state, ...CLOSED, mode: 'edit', draft: state.saved, dirty: false, errors: {}, notice: null, renderVersions: {} };

    case 'edit:cancel':
      return { ...state, ...CLOSED, mode: 'view', draft: state.saved, dirty: false, errors: {}, renderVersions: {} };

    case 'select':
      if (state.selected === action.selected) return state;
      return { ...state, ...(action.selected ? initialView(action.selected, state.errors) : { selected: null, tab: null, child: null }) };

    case 'tab':
      return { ...state, tab: action.tab, child: action.child };

    case 'child':
      return { ...state, child: action.child };

    case 'update': {
      const { component, path, value, rerender } = action;
      const at = action.at ?? 0;
      const last = state.undo[state.undo.length - 1];
      // Continua a mesma alteração (ex.: digitando no mesmo campo): não cria novo passo.
      const sameEdit = last && last.component === component && last.path === path && at - last.at < COALESCE_MS;
      const undo = sameEdit
        ? [...state.undo.slice(0, -1), { ...last, at }]
        : [...state.undo, { draft: state.draft, component, path, at }].slice(-UNDO_MAX);
      return {
        ...state,
        draft: { ...state.draft, [component]: setIn(state.draft[component], path, value) },
        undo,
        dirty: true,
        versions: bump(state.versions, component),
        renderVersions: rerender === false ? state.renderVersions : bump(state.renderVersions, component),
        errors: { ...state.errors, [component]: dropErrors(state.errors[component] ?? {}, path) },
      };
    }

    case 'undo': {
      const last = state.undo[state.undo.length - 1];
      if (!last) return state;
      const undo = state.undo.slice(0, -1);
      const next = { ...state, draft: last.draft, undo };
      const type = regionOfError(last.component, last.path);
      const key = type ? selKey(last.component, type) : null;
      return {
        ...next,
        dirty: changedComponents(next).length > 0,
        versions: bump(state.versions, last.component),
        // o servidor redesenha o componente (inclusive textos editados na página)
        renderVersions: bump(state.renderVersions, last.component),
        // Mostra o elemento que foi desfeito, se for outro.
        ...(key && key !== state.selected ? initialView(key, state.errors) : {}),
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
      return {
        ...state,
        ...CLOSED,
        mode: 'view',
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
      // Abre a janela do elemento com erro, já na aba do erro.
      return {
        ...state,
        saving: false,
        errors,
        notice: { type: 'error', text: action.message },
        ...(type ? initialView(selKey(component, type), errors) : {}),
      };
    }

    case 'notice':
      return { ...state, notice: action.notice };

    default:
      return state;
  }
}
