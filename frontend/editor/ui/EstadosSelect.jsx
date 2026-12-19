import { ControlTitle } from './ControlTitle.jsx';
import { useId } from 'react';

const STATES = ['normal', 'hover'];
const stateName = (st) => (st === 'hover' ? 'Hover' : 'Normal');

/**
 * Normal | Hover com um select cada (Scrow Down › Icone SVG, Slider rotativo › Navegação).
 * classes (opcional): { root, wrap, group, label } — troca .edweb_estados_campo / .edweb_estados /
 *   .edweb_estado / .edweb_estado_label (ex.: .edweb_input_select_with_hover > .edweb_wrap > .edweb_group > .edweb_label).
 */
export function EstadosSelect({ label, render, classes = {} }) {
  const id = useId();
  const root = classes.root ?? 'edweb_estados_campo';
  const wrap = classes.wrap ?? 'edweb_estados';
  const group = classes.group ?? 'edweb_estado';
  const stateLabel = classes.label ?? 'edweb_estado_label';
  return (
    <div className={root} role="group" aria-labelledby={`${id}-rotulo`}>
      <ControlTitle><span className="edweb_rotulo" id={`${id}-rotulo`}>{label}</span></ControlTitle>
      <div className={wrap}>
        {STATES.map((st) => (
          <div key={st} className={group}>
            <label className={stateLabel} htmlFor={`${id}-${st}`}>{stateName(st)}</label>
            {render(st, `${id}-${st}`)}
          </div>
        ))}
      </div>
    </div>
  );
}
