import { useId } from 'react';

/**
 * Vários campos de texto de uma linha num só .edweb_tipografia (docs/doc_estilos.md), ex.: Texto e Link do botão.
 * .edweb_tipografia
 *     .edweb_rotulo
 *     .edweb_input           (a caixa com erro fica vermelha: aria-invalid="true")
 *     .edweb_counter         (só com counter: true, ex.: "12/80")
 *     .edweb_error           (só quando aquele campo tem erro, logo abaixo da caixa dele)
 *     … (um par rótulo + caixa por campo)
 *     after                  (opcional: conteúdo embutido no fim, ex.: a paleta da cor do texto do botão)
 * fields: [{ key, label, value, onChange, maxLength?, counter?, inputMode?, error? }]
 * extraClass (opcional): classe a mais na raiz (ex.: edweb_tipografia--cor-invalid).
 */
export function TipografiaCampos({ fields, after = null, extraClass = '' }) {
  const id = useId();
  return (
    <div className={`edweb_tipografia${extraClass ? ` ${extraClass}` : ''}`}>
      {fields.map(({ key, label, value, onChange, error, counter = false, ...input }) => {
        const inputId = `${id}-${key}`;
        const errorId = error ? `${inputId}-error` : undefined;
        return [
          <label key={`${key}-label`} className="edweb_rotulo" htmlFor={inputId}>{label}</label>,
          <input key={`${key}-input`} id={inputId} className="edweb_input" type="text" value={value ?? ''}
            aria-invalid={error ? true : undefined} aria-describedby={errorId}
            onChange={(e) => onChange(e.target.value)} {...input} />,
          counter && input.maxLength && (
            <span key={`${key}-counter`} className="edweb_counter">{(value ?? '').length}/{input.maxLength}</span>
          ),
          error && <p key={`${key}-error`} className="edweb_error" id={errorId}>{error}</p>,
        ];
      })}
      {after}
    </div>
  );
}
