import { Field } from './Field.jsx';

/** Campo de CSS personalizado (aplicado só ao componente; validado no servidor). */
export function CssField({ label = 'CSS', value, onChange, error, selector, maxLength = 3000 }) {
  return (
    <Field label={label} error={error}
      hint={`Aplicado somente em ${selector}. Use &:hover { … } para estados e @media para telas. @import e endereços externos são bloqueados (deixam o site lento).`}>
      {(a11y) => (
        <>
          <textarea className="ed-input ed-code" rows={8} spellCheck={false} maxLength={maxLength}
            placeholder={'letter-spacing: .02em;\ntext-transform: uppercase;\n\n&:hover {\n  opacity: .85;\n}'}
            value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...a11y} />
          <span className="ed-counter">{(value ?? '').length}/{maxLength}</span>
        </>
      )}
    </Field>
  );
}
