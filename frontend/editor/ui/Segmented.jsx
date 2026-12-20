import { ControlTitle, InfoWrap } from './ControlTitle.jsx';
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

/**
 * ## Botoes Segmentados da biblioteca (docs/doc_biblioteca_estilos.md, 2026-12-17):
 * .edweb_botoes_segmentados > .edweb_rotulo + .edweb_segmented > .edweb_segmented_btn (+ .edweb_hint / .edweb_error).
 * label = rótulo visível (e nome do grupo para leitores de tela, salvo groupLabel).
 */
const SEGMENTED_CLASSES = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };
export function SegmentedField({ label, groupLabel, hint, error, value, options, onChange }) {
  return (
    <div className="edweb_botoes_segmentados edweb-control">
      <ControlTitle><span className="edweb_rotulo">{label}</span></ControlTitle>
      <Segmented label={groupLabel ?? label} value={value} options={options} onChange={onChange} classes={SEGMENTED_CLASSES} />
      {(error || hint) && (
        <InfoWrap>
          {error && <p className="edweb_error">{error}</p>}
          {hint && <p className="edweb_hint">{hint}</p>}
        </InfoWrap>
      )}
    </div>
  );
}
