import { ControlTitle, InfoWrap } from './ControlTitle.jsx';
import { Fragment, useId } from 'react';

/**
 * Estrutura padrão de campo: rótulo, controle, dica e erro (acessível).
 * classes (opcional): { root, label, hint, error } — classes de componente (docs/doc_estilos.md) que TROCAM
 *   as ed- (ed-field, ed-field__label, ed-field__hint, ed-field__error); o erro da raiz vira "<root>--invalid".
 *   Sem classes, nada muda.
 * extraClass (opcional): classe a mais na raiz (ex.: estado de uma parte embutida).
 * after (opcional): conteúdo embutido depois do erro e da dica (ex.: a cor dentro do .edweb_texto_input).
 * labelBefore (opcional): conteúdo dentro do rótulo, antes do texto (ex.: o marcador .edweb_status).
 * classes.title / classes.info (opcional, árvore do doc_biblioteca_estilos.md): sempre envolve o rótulo em <div class={title}>
 *   (com titleAfter dentro, ex.: o .edweb_counter) e o erro + a dica em <div class={info}> (ex.: .edweb_wrap_info).
 */
export function Field({ label, hint, error, children, classes = {}, extraClass = '', after = null, labelBefore = null, titleAfter = null }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  const root = classes.root ?? 'ed-field';

  const Title = classes.label === 'edweb_rotulo' ? ControlTitle : Fragment;
  const messages = (
    <>
      {error && <p className={classes.error ?? 'ed-field__error'} id={errorId}>{error}</p>}
      {hint && <p className={classes.hint ?? 'ed-field__hint'} id={hintId}>{hint}</p>}
    </>
  );
  return (
    <div className={`${root} edweb-control${error ? ` ${root}--invalid` : ''}${extraClass ? ` ${extraClass}` : ''}`}>
      {classes.title
        ? <div className={classes.title}><label className={classes.label ?? 'ed-field__label'} htmlFor={id}>{labelBefore}{label}</label>{titleAfter}</div>
        : <Title><label className={classes.label ?? 'ed-field__label'} htmlFor={id}>{labelBefore}{label}</label></Title>}
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {classes.info ? (error || hint) && <div className={classes.info}>{messages}</div> : (error || hint) ? <InfoWrap>{messages}</InfoWrap> : null}
      {after}
    </div>
  );
}

export function TextField({ label, hint, error, value, onChange, classes = {}, inputClass = 'ed-input', ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} classes={classes}>
      {(a11y) => (
        <input className={inputClass} type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...a11y} {...rest} />
      )}
    </Field>
  );
}

/**
 * classes (opcional): { root, label, range, hint } — classes de componente (ex.: .edweb_input_range > .edweb_rotulo + .edweb_range + .edweb_hint).
 *   Sem classes, usa a da biblioteca: .edweb_input_range > .edweb_rotulo + .edweb_range (+ .edweb_hint).
 */
// ## Input Range da biblioteca (docs/doc_biblioteca_estilos.md): padrão de todo RangeField desde 2026-12-17
const RANGE_CLASSES = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
export function RangeField({ label, hint, value, onChange, min, max, step = 1, unit = '', classes = RANGE_CLASSES, after = null }) {
  return (
    <Field label={`${label}: ${value}${unit}`} hint={hint} classes={classes} after={after}>
      {(a11y) => (
        <input className={classes.range ?? 'ed-range'} type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))} {...a11y} />
      )}
    </Field>
  );
}

/**
 * classes (opcional): { input, label } — exibe <label className="edweb-control"> com input.edweb_input_switch + span.edweb_rotulo_line na mesma linha.
 *   Sem classes, mantém .ed-toggle > input + .ed-toggle__track + span.
 */
export function Toggle({ label, checked, onChange, classes = {} }) {
  if (classes.input) {
    const toggle = (
      <label className={classes.wrap}>
        <input className={classes.input} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className={classes.label}>{label}</span>
      </label>
    );
    return classes.root ? <div className={classes.root}>{toggle}</div> : toggle;
  }
  return (
    <label className="ed-toggle edweb-control">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="ed-toggle__track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
