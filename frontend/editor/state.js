import { dropErrors, setIn } from './lib/path.js';
import { regionOfError } from './panels/index.js';

/**
 * Estado do editor.
 *  version:       muda a cada alteração do rascunho
 *  renderVersion: muda quando a alteração exige nova prévia do servidor
 *                 (edição inline de texto não exige: o DOM já mostra o texto)
 */
export function initState(boot) {
  return {
    mode: 'view',
    saved: boot.header,
    draft: boot.header,
    selected: null,
    version: 0,
    renderVersion: 0,
    dirty: false,
    saving: false,
    errors: {},
    notice: null,
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'edit:start':
      return { ...state, mode: 'edit', draft: state.saved, selected: null, dirty: false, errors: {}, notice: null, renderVersion: 0 };

    case 'edit:cancel':
      return { ...state, mode: 'view', draft: state.saved, selected: null, dirty: false, errors: {}, renderVersion: 0 };

    case 'select':
      return state.selected === action.selected ? state : { ...state, selected: action.selected };

    case 'update': {
      const version = state.version + 1;
      return {
        ...state,
        draft: setIn(state.draft, action.path, action.value),
        dirty: true,
        version,
        renderVersion: action.rerender === false ? state.renderVersion : version,
        errors: dropErrors(state.errors, action.path),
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
        mode: 'view',
        saved: action.header,
        draft: action.header,
        selected: null,
        dirty: false,
        saving: false,
        errors: {},
        renderVersion: 0,
        notice: { type: 'success', text: 'Alterações publicadas.' },
      };

    case 'save:error': {
      const firstKey = Object.keys(action.errors || {})[0];
      return {
        ...state,
        saving: false,
        errors: action.errors || {},
        selected: (firstKey && regionOfError(firstKey)) || state.selected,
        notice: { type: 'error', text: action.message },
      };
    }

    case 'notice':
      return { ...state, notice: action.notice };

    default:
      return state;
  }
}
