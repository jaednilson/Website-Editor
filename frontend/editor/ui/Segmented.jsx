/** Alternador de opções (ex.: Normal | Hover). */
export function Segmented({ label, value, options, onChange }) {
  return (
    <div className="ed-segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value}
          className="ed-segmented__btn" onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
