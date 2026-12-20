import { useId } from 'react';
import { TextField } from '../ui/index.js';
import { ControlTitle, HeaderToggleWrap } from '../ui/ControlTitle.jsx';

// ## Input de texto (2026-12-19): .edweb_texto_input > .edweb_title > .edweb_rotulo + .edweb_input
const INPUT = { root: 'edweb_texto_input', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' };

/**
 * Header › Busca › Busca: exibição, texto dentro do campo e página de resultados.
 * Chave no padrão .edweb_toggle_switch > .edweb_title > .edweb_rotulo + .edweb_wrap_toggle > .edweb_input_switch + .edweb_label.
 */
export default function SearchPanel({ draft, update, errors, limits }) {
  const search = draft.search;
  const id = useId();
  return (
    <>
      <div className="edweb_toggle_switch edweb-control">
        <ControlTitle><div className="edweb_rotulo">Exibição</div></ControlTitle>
        <HeaderToggleWrap>
          <input id={id} className="edweb_input_switch" type="checkbox" role="switch"
            checked={Boolean(draft.elements.search)} onChange={(e) => update('elements.search', e.target.checked)} />
          <label className="edweb_label" htmlFor={id}>Mostrar busca no header</label>
        </HeaderToggleWrap>
      </div>
      <TextField classes={INPUT} inputClass="edweb_input" label="Texto dentro do campo" hint="Também é lido por leitores de tela (acessibilidade)."
        value={search.placeholder} maxLength={limits.placeholderMax} error={errors['search.placeholder']}
        onChange={(v) => update('search.placeholder', v)} />
      <TextField classes={INPUT} inputClass="edweb_input" label="Página de resultados" hint="A pesquisa é enviada como ?q=… para esta página. Ex.: /search"
        value={search.action} error={errors['search.action']} onChange={(v) => update('search.action', v)} />
      <p className="ed-warning">
        A página de resultados ainda não existe no site. Até ela ser criada, quem pesquisar verá a página “não encontrada”.
      </p>
    </>
  );
}
