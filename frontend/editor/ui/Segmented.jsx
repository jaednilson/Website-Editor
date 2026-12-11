/**
 * Alternador de opções (ex.: Normal | Hover).
 * classes (opcional): { bar, btn } — classes de componente edweb_ (docs/doc_estilos.md) que trocam
 * ed-segmented / ed-segmented__btn. Sem elas, nada muda. A opção escolhida é marcada por aria-selected="true".
 */
export function Segmented({ label, value, options, onChange, classes = {} }) {
  return (
    <div className={classes.bar ?? 'ed-segmented'} role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value}
          className={classes.btn ?? 'ed-segmented__btn'} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
