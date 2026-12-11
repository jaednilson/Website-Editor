import { ColorField } from './ColorField.jsx';

/**
 * Cor com hover: Normal e Hover lado a lado, cada um com a mesma paleta edweb_ das outras (docs/doc_estilos.md).
 * .edweb_cores_hover                       (role="group")
 *     .edweb_rotulo
 *     .edweb_cores_estados                 (grade de 2 colunas: Normal | Hover)
 *         .edweb_cores_estado              (+ --invalid quando a cor é inválida)
 *             .edweb_cores_estado_label    ("Normal" / "Hover")
 *             .edweb_cores_wrap            (a mesma paleta das outras, igual por dentro)
 *             .edweb_error
 *             .edweb_hint
 * states: [{ key, label, value, error?, hint?, onChange }]
 */
export function CoresHover({ label, states, groups = [], specials = [] }) {
  return (
    <div className="edweb_cores_hover" role="group" aria-label={label}>
      <span className="edweb_rotulo">{label}</span>
      <div className="edweb_cores_estados">
        {states.map((s) => (
          <div key={s.key} className={`edweb_cores_estado${s.error ? ' edweb_cores_estado--invalid' : ''}`}>
            <span className="edweb_cores_estado_label">{s.label}</span>
            <ColorField embedded component="edweb_cores_hover" label={`${label} · ${s.label}`} value={s.value}
              groups={groups} specials={specials} error={s.error} hint={s.hint} onChange={s.onChange} />
          </div>
        ))}
      </div>
    </div>
  );
}
