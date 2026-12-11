import { useId } from 'react';

/**
 * Vários campos de texto de uma linha num só .edweb_tipografia (docs/doc_estilos.md), ex.: Texto e Link do botão.
 * .edweb_tipografia
 *     .edweb_rotulo
 *     .edweb_input           (a caixa com erro fica vermelha: aria-invalid="true")
 *     .edweb_error           (só quando aquele campo tem erro, logo abaixo da caixa dele)
 *     … (um par rótulo + caixa por campo)
 * fields: [{ key, label, value, onChange, maxLength?, inputMode?, error? }]
 */
export function TipografiaCampos({ fields }) {
  const id = useId();
  return (
    <div className="edweb_tipografia">
      {fields.map(({ key, label, value, onChange, error, ...input }) => {
        const inputId = `${id}-${key}`;
        const errorId = error ? `${inputId}-error` : undefined;
        return [
          <label key={`${key}-label`} className="edweb_rotulo" htmlFor={inputId}>{label}</label>,
          <input key={`${key}-input`} id={inputId} className="edweb_input" type="text" value={value ?? ''}
            aria-invalid={error ? true : undefined} aria-describedby={errorId}
            onChange={(e) => onChange(e.target.value)} {...input} />,
          error && <p key={`${key}-error`} className="edweb_error" id={errorId}>{error}</p>,
        ];
      })}
    </div>
  );
}
