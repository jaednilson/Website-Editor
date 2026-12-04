import { dropErrors, setIn } from './lib/path.js';
import { initialView, regionOfError } from './panels/index.js';

const UNDO_MAX = 50;
const COALESCE_MS = 1000; // digitação contínua no mesmo campo = uma alteração só

/**
 * Estado do editor.
 *  version:       muda a cada alteração do rascunho
 *  renderVersion: muda quando a alteração exige nova prévia do servidor
 *                 (edição inline de texto não exige: o DOM já mostra o texto)
 *  selected/tab/child: onde a janela de edição está (elemento, aba mãe, aba filha)
 *  undo:          alterações anteriores do rascunho (botão Desfazer / Ctrl+Z)
 */
export function initState(boot) {
  return {
    mode: 'view',
    saved: boot.header,
    draft: boot.header,
    selected: null,
    tab: null,
    child: null,
    undo: [],
    version: 0,
    renderVersion: 0,
    dirty: false,
    saving: false,
    errors: {},
    notice: null,
  };
}

const CLOSED = { selected: null, tab: null, child: null, undo: [] };

export function reducer(state, action) {
  switch (action.type) {
    case 'edit:start':
      return { ...state, ...CLOSED, mode: 'edit', draft: state.saved, dirty: false, errors: {}, notice: null, renderVersion: 0 };

    case 'edit:cancel':
      return { ...state, ...CLOSED, mode: 'view', draft: state.saved, dirty: false, errors: {}, renderVersion: 0 };

    case 'select':
      if (state.selected === action.selected) return state;
      return { ...state, ...(action.selected ? initialView(action.selected, state.errors) : { selected: null, tab: null, child: null }) };

    case 'tab':
      return { ...state, tab: action.tab, child: action.child };

    case 'child':
      return { ...state, child: action.child };

    case 'update': {
      const version = state.version + 1;
      const at = action.at ?? 0;
      const last = state.undo[state.undo.length - 1];
      // Continua a mesma alteração (ex.: digitando no mesmo campo): não cria novo passo.
      const sameEdit = last && last.path === action.path && at - last.at < COALESCE_MS;
      const undo = sameEdit
        ? [...state.undo.slice(0, -1), { ...last, at }]
        : [...state.undo, { draft: state.draft, path: action.path, at }].slice(-UNDO_MAX);
      return {
        ...state,
        draft: setIn(state.draft, action.path, action.value),
        undo,
        dirty: true,
        version,
        renderVersion: action.rerender === false ? state.renderVersion : version,
        errors: dropErrors(state.errors, action.path),
      };
    }

    case 'undo': {
      const last = state.undo[state.undo.length - 1];
      if (!last) return state;
      const undo = state.undo.slice(0, -1);
      const version = state.version + 1;
      const region = regionOfError(last.path);
      return {
        ...state,
        draft: last.draft,
        undo,
        dirty: undo.length > 0,
        version,
        renderVersion: version, // o servidor redesenha o header (inclusive textos editados na página)
        // Mostra o elemento que foi desfeito, se for outro.
        ...(region && region !== state.selected ? initialView(region, state.errors) : {}),
      };
    }

    case 'rerender':
      return { ...state, renderVersion: state.renderVersion + 1 };

    case 'preview:done':
      return { ...state, errors: action.errors || {} };

    case 'save:start':
      return { ...state, saving: true, notice: null };

    case 'save:ok':
      return {
        ...state,
        ...CLOSED,
        mode: 'view',
        saved: action.header,
        draft: action.header,
        dirty: false,
        saving: false,
        errors: {},
        renderVersion: 0,
        notice: { type: 'success', text: 'Alterações publicadas.' },
      };

    case 'save:error': {
      const errors = action.errors || {};
      const firstKey = Object.keys(errors)[0];
      const region = firstKey ? regionOfError(firstKey) : null;
      // Abre a janela do elemento com erro, já na aba do erro.
      return {
        ...state,
        saving: false,
        errors,
        notice: { type: 'error', text: action.message },
        ...(region ? initialView(region, errors) : {}),
      };
    }

    case 'notice':
      return { ...state, notice: action.notice };

    default:
      return state;
  }
}
