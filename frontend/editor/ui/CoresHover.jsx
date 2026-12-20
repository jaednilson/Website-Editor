import { CoresPaleta } from './CoresPaleta.jsx';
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
 * states: [{ key, label, value, error?, hint?, hintTone?, warning?, specials?, onChange }] (warning: .edweb_warning na paleta agrupada) (specials do estado troca o geral)
 * warnings: <p.edweb_warning> do componente inteiro, em .edweb_wrap_warning depois dos estados
 * hints:  [{ key, text, tone? }] — mensagens do componente inteiro (ex.: contraste que reprovou no Normal/Hover)
 * wrapInfo: "Paleta de Cores | Com hover | Com Warning" (doc_biblioteca_estilos.md): hints e warnings juntos em
 *           .edweb_wrap_info > .edweb_hint + .edweb_warning > strong (sem ele: hints soltos + .edweb_wrap_warning)
 */
export function CoresHover({ label, states, groupedPalette = false, headerPalette = false, groups = [], specials = [], labelBefore = null, hints = [], warnings, wrapInfo = false }) {
  const hintEls = hints.map((h) => (
    <p key={h.key} className={`edweb_hint${h.tone ? ` edweb_hint--${h.tone}` : ''}`}>{h.text}</p>
  ));
  return (
    <div className={`${warnings ? 'edweb_cores_hover_warning' : 'edweb_cores_hover'} edweb-control`} role="group" aria-label={label}>
      <ControlTitle><span className="edweb_rotulo">{labelBefore}{label}</span></ControlTitle>
      <div className="edweb_cores_estados">
        {states.map((s) => groupedPalette ? (
          <CoresPaleta key={s.key} hover label={s.label} groups={groups} specials={s.specials ?? specials}
            value={s.value} error={s.error} hint={s.hint} warning={s.warning} onChange={s.onChange} />
        ) : (
          <div key={s.key} className={`edweb_cores_estado${s.error ? ' edweb_cores_estado--invalid' : ''}`}>
            {!headerPalette && <span className="edweb_cores_estado_label">{s.label}</span>}
            <ColorField headerPalette={headerPalette} embedded={!headerPalette} component="edweb_cores_hover" label={headerPalette ? s.label : `${label} · ${s.label}`} value={s.value}
              groups={groups} specials={s.specials ?? specials} error={s.error} hint={s.hint} hintTone={s.hintTone} onChange={s.onChange} />
          </div>
        ))}
      </div>
      {wrapInfo ? (
        (hintEls.length > 0 || warnings?.length > 0) && <div className="edweb_wrap_info">{hintEls}{warnings}</div>
      ) : (
        <>
          {hintEls}
          {warnings?.length > 0 && <div className="edweb_wrap_warning">{warnings}</div>}
        </>
      )}
    </div>
  );
}
