import { useId } from 'react';
import { Field } from './Field.jsx';

/** Campo de CSS personalizado (aplicado só ao componente; validado no servidor). */
const DEFAULT_PLACEHOLDER = 'letter-spacing: .02em;\ntext-transform: uppercase;\n\n&:hover {\n  opacity: .85;\n}';

const cssHint = (selector) => `Aplicado somente ${selector}. Use &:hover { … } para estados e @media para telas. @import e endereços externos são bloqueados (deixam o site lento).`;

function CssInput({ value, onChange, placeholder = DEFAULT_PLACEHOLDER, maxLength = 3000, padrao = false, ...a11y }) {
  const text = value ?? '';
  return (
    <>
      <textarea className={padrao ? 'edweb_css_area ed-input ed-code' : 'ed-input ed-code'} rows={8}
        spellCheck={false} maxLength={maxLength} placeholder={placeholder}
        value={text} onChange={(e) => onChange(e.target.value)} {...a11y} />
      <span className={padrao ? 'edweb_counter ed-counter' : 'ed-counter'}>{text.length}/{maxLength}</span>
    </>
  );
}

export function CssField({ label = 'CSS', error, selector, ...input }) {
  return (
    <Field label={label} error={error} hint={cssHint(selector)}>
      {(a11y) => <CssInput {...input} {...a11y} />}
    </Field>
  );
}

export function CssPadrao({ label = 'CSS', error, selector, ...input }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <div className={`ed-field${error ? ' ed-field--invalid' : ''}`}>
      <div className="edweb_css">
        <label className="edweb_rotulo" htmlFor={id}>{label}</label>
        <CssInput {...input} padrao id={id} aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${errorId} ${hintId}` : hintId} />
        <p className="edweb_css_hint ed-field__hint" id={hintId}>{cssHint(selector)}</p>
      </div>
      {error && <p className="ed-field__error" id={errorId}>{error}</p>}
    </div>
  );
}
