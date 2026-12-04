import { useId } from 'react';

/** Estrutura padrão de campo: rótulo, controle, dica e erro (acessível). */
export function Field({ label, hint, error, children }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`ed-field${error ? ' ed-field--invalid' : ''}`}>
      <label className="ed-field__label" htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && <p className="ed-field__error" id={errorId}>{error}</p>}
      {hint && <p className="ed-field__hint" id={hintId}>{hint}</p>}
    </div>
  );
}

export function TextField({ label, hint, error, value, onChange, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(a11y) => (
        <input className="ed-input" type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...a11y} {...rest} />
      )}
    </Field>
  );
}

export function RangeField({ label, value, onChange, min, max, step = 1, unit = '' }) {
  return (
    <Field label={`${label}: ${value}${unit}`}>
      {(a11y) => (
        <input className="ed-range" type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))} {...a11y} />
      )}
    </Field>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="ed-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="ed-toggle__track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
