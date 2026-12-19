import { useId, useState } from 'react';
import { Toggle } from '../../ui/index.js';

export const SIDES = [
  ['top', 'Superior'],
  ['right', 'Direita'],
  ['bottom', 'Inferior'],
  ['left', 'Esquerda'],
];
const STYLES = [
  ['solid', 'Contínua'],
  ['dashed', 'Tracejada'],
  ['dotted', 'Pontilhada'],
  ['double', 'Dupla'],
];

const same = (a, b) => a.width === b.width && a.style === b.style && a.color === b.color;

/** Uma linha de borda: largura, estilo e cor. */
function BorderRow({ label, value, onChange, max }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  return (
    <div className="ed-border-row">
      <span className="ed-border-row__label">{label}</span>
      <label className="ed-border-row__w">
        <input className="ed-input" type="number" min="0" max={max} value={value.width}
          aria-label={`${label}: largura`} onChange={(e) => set('width', Math.max(0, Math.min(max, Number(e.target.value) || 0)))} />
        <span>px</span>
      </label>
      <select className="ed-select" value={value.style} aria-label={`${label}: estilo`} disabled={!value.width}
        onChange={(e) => set('style', e.target.value)}>
        {STYLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <input type="color" className="ed-border-row__color" value={value.color || '#000000'} disabled={!value.width}
        aria-label={`${label}: cor`} title="Cor da borda" onChange={(e) => set('color', e.target.value)} />
      <button type="button" className="ed-chip ed-chip--sm" aria-pressed={value.color === ''} disabled={!value.width}
        title="Usa a cor do texto" onClick={() => set('color', '')}>Auto</button>
    </div>
  );
}

/**
 * Editor das 4 bordas (superior, direita, inferior, esquerda), com opção de vincular os lados.
 * title: o título vai junto da chave, no padrão .edweb_toggle_switch (docs/doc_biblioteca_estilos):
 * .edweb_toggle_switch
 *     .edweb_rotulo            (title, ex.: "Borda")
 *     .edweb_input_switch
 *     .edweb_label         ("Mesma borda nos 4 lados")
 */
export function BorderEditor({ value, onChange, max = 10, title = null, hint }) {
  const allSame = SIDES.every(([s]) => same(value[s], value.top));
  const [linked, setLinked] = useState(allSame);
  const switchId = useId();
  const setLinkedAll = (on) => { setLinked(on); if (on) setAll(value.top); };

  const setAll = (b) => onChange(Object.fromEntries(SIDES.map(([s]) => [s, b])));

  return (
    <div className="ed-border edweb-control">
      {title ? (
        <div className="edweb_toggle_switch edweb-control">
          <div className="edweb_rotulo">{title}</div>
          <input id={switchId} className="edweb_input_switch" type="checkbox" role="switch" checked={linked}
            onChange={(e) => setLinkedAll(e.target.checked)} />
          <label className="edweb_label" htmlFor={switchId}>Mesma borda nos 4 lados</label>
        </div>
      ) : (
        <Toggle label="Mesma borda nos 4 lados" checked={linked} onChange={setLinkedAll} />
      )}
      {linked ? (
        <BorderRow label="Todos" value={value.top} max={max} onChange={setAll} />
      ) : (
        SIDES.map(([side, label]) => (
          <BorderRow key={side} label={label} value={value[side]} max={max}
            onChange={(b) => onChange({ ...value, [side]: b })} />
        ))
      )}
      {hint && <p className="edweb_hint">{hint}</p>}
    </div>
  );
}
