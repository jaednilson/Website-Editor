import { ControlTitle, HeaderControls, InfoWrap } from './ControlTitle.jsx';
import { useContext, useId } from 'react';

/**
 * Vários campos de texto de uma linha num só .edweb_texto_input (docs/doc_estilos.md), ex.: Texto e Link do botão.
 * .edweb_texto_input
 *     .edweb_rotulo
 *     .edweb_input           (a caixa com erro fica vermelha: aria-invalid="true")
 *     .edweb_counter         (só com counter: true, ex.: "12/80")
 *     .edweb_error           (só quando aquele campo tem erro, logo abaixo da caixa dele)
 *     .edweb_hint            (só com hint: a dica do campo)
 *     … (um par rótulo + caixa por campo)
 *     after                  (opcional: conteúdo embutido no fim, ex.: a paleta da cor do texto do botão)
 * fields: [{ key, label, value, onChange, maxLength?, counter?, inputMode?, error?, hint?, labelBefore? }]
 *   labelBefore: conteúdo dentro do rótulo, antes do texto (ex.: o marcador .edweb_status).
 * extraClass (opcional): classe a mais na raiz (ex.: edweb_texto_input--cor-invalid).
 */
export function TipografiaCampos({ fields, after = null, extraClass = '' }) {
  const inHeader = useContext(HeaderControls);
  const id = useId();
  return (
    <div className={`edweb_texto_input edweb-control${extraClass ? ` ${extraClass}` : ''}`}>
      {fields.map(({ key, label, value, onChange, error, counter = false, labelBefore = null, hint = '', ...input }) => {
        const inputId = `${id}-${key}`;
        const errorId = error ? `${inputId}-error` : undefined;
        const hintId = hint ? `${inputId}-hint` : undefined;
        const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
        const count = counter && input.maxLength ? (
            <span key={`${key}-counter`} className="edweb_counter">{(value ?? '').length}/{input.maxLength}</span>
        ) : null;
        return [
          <ControlTitle key={`${key}-label`}>
            <label className="edweb_rotulo" htmlFor={inputId}>{labelBefore}{label}</label>
            {inHeader && count}
          </ControlTitle>,
          <input key={`${key}-input`} id={inputId} className="edweb_input" type="text" value={value ?? ''}
            aria-invalid={error ? true : undefined} aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)} {...input} />,
          !inHeader && count,
          // Header e janelas 'doc' (2026-12-20): erro e dica em .edweb_wrap_info (InfoWrap; fora deles, soltos como antes)
          (error || hint) && <InfoWrap key={`${key}-info`}>
            {error && <p className="edweb_error" id={errorId}>{error}</p>}
            {hint && <p className="edweb_hint" id={hintId}>{hint}</p>}
          </InfoWrap>,
        ];
      })}
      {after}
    </div>
  );
}
