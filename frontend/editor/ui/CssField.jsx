import { ControlTitle } from './ControlTitle.jsx';
import { useId } from 'react';

/** Campo de CSS personalizado (aplicado só ao componente; validado no servidor). */
const DEFAULT_PLACEHOLDER = 'letter-spacing: .02em;\ntext-transform: uppercase;\n\n&:hover {\n  opacity: .85;\n}';

const cssHint = (selector) => `Aplicado somente ${selector}. Use &:hover { … } para estados e @media para telas. @import e endereços externos são bloqueados (deixam o site lento).`;

/**
 * Todos os campos de CSS do editor (docs/doc_estilos.md):
 * .edweb_css
 *     .edweb_title
 *         .edweb_rotulo  ("CSS")
 *         .edweb_counter ("0/3000")
 *     .edweb_input       (textarea, fonte de código; vermelha com erro)
 *     .edweb_error       (só quando o CSS é recusado ao salvar)
 *     .edweb_hint        ("Aplicado somente <selector>…")
 */
export function CssField({ label = 'CSS', error, selector, value, onChange, placeholder = DEFAULT_PLACEHOLDER, maxLength = 3000 }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const text = value ?? '';
  return (
    <div className="edweb_css edweb-control">
      <ControlTitle fallbackClass="edweb_wrap">
        <label className="edweb_rotulo" htmlFor={id}>{label}</label>
        <span className="edweb_counter">{text.length}/{maxLength}</span>
      </ControlTitle>
      <textarea className="edweb_input" id={id} rows={8} spellCheck={false} maxLength={maxLength}
        placeholder={placeholder} value={text} onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined} aria-describedby={error ? `${errorId} ${hintId}` : hintId} />
      {error && <p className="edweb_error" id={errorId}>{error}</p>}
      <p className="edweb_hint" id={hintId}>{cssHint(selector)}</p>
    </div>
  );
}

/** Nome antigo (Banner e Slider): hoje é o mesmo campo. */
export const CssPadrao = CssField;
