import { ControlTitle } from './ControlTitle.jsx';
import { ColorField } from './ColorField.jsx';

/**
 * Cor com hover: Normal e Hover lado a lado, cada um com a mesma paleta edweb_ das outras (docs/doc_estilos.md).
 * .edweb_cores_hover                       (role="group")
 *     .edweb_rotulo                        (labelBefore: ex. a bolinha .edweb_status, antes do texto)
 *     .edweb_cores_estados                 (grade de 2 colunas: Normal | Hover)
 *         .edweb_cores_estado              (+ --invalid quando a cor é inválida)
 *             .edweb_cores_estado_label    ("Normal" / "Hover")
 *             .edweb_cores_wrap            (a mesma paleta das outras, igual por dentro)
 *             .edweb_error
 *             .edweb_hint
 *     .edweb_hint                          (hints: na largura toda, depois dos estados; + --low / --ok)
 * states: [{ key, label, value, error?, hint?, hintTone?, specials?, onChange }] (specials do estado troca o geral)
 * hints:  [{ key, text, tone? }] — mensagens do componente inteiro (ex.: contraste que reprovou no Normal/Hover)
 */
export function CoresHover({ label, states, headerPalette = false, groups = [], specials = [], labelBefore = null, hints = [] }) {
  return (
    <div className="edweb_cores_hover edweb-control" role="group" aria-label={label}>
      <ControlTitle><span className="edweb_rotulo">{labelBefore}{label}</span></ControlTitle>
      <div className="edweb_cores_estados">
        {states.map((s) => (
          <div key={s.key} className={`edweb_cores_estado${s.error ? ' edweb_cores_estado--invalid' : ''}`}>
            {!headerPalette && <span className="edweb_cores_estado_label">{s.label}</span>}
            <ColorField headerPalette={headerPalette} embedded={!headerPalette} component="edweb_cores_hover" label={headerPalette ? s.label : `${label} · ${s.label}`} value={s.value}
              groups={groups} specials={s.specials ?? specials} error={s.error} hint={s.hint} hintTone={s.hintTone} onChange={s.onChange} />
          </div>
        ))}
      </div>
      {hints.map((h) => (
        <p key={h.key} className={`edweb_hint${h.tone ? ` edweb_hint--${h.tone}` : ''}`}>{h.text}</p>
      ))}
    </div>
  );
}
