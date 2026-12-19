import { ControlTitle } from '../../ui/ControlTitle.jsx';
import { Fragment, useId, useState } from 'react';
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
function BorderRow({ label, value, onChange, max, lineColor, showSide }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  const Row = lineColor ? Fragment : 'div';
  const ColorWrap = lineColor ? 'div' : Fragment;
  return (
    <Row {...(lineColor ? {} : { className: 'ed-border-row' })}>
      {(!lineColor || showSide) && <span className={lineColor ? 'edweb_border_side' : 'ed-border-row__label'}>{label}</span>}
      <label className={lineColor ? 'edweb_wrap' : 'ed-border-row__w'}>
        <input className={lineColor ? 'edweb_input' : 'ed-input'} type="number" min="0" max={max} value={value.width}
          aria-label={`${label}: largura`} onChange={(e) => set('width', Math.max(0, Math.min(max, Number(e.target.value) || 0)))} />
        <span>px</span>
      </label>
      <select className={lineColor ? 'edweb_select' : 'ed-select'} value={value.style} aria-label={`${label}: estilo`} disabled={!value.width}
        onChange={(e) => set('style', e.target.value)}>
        {STYLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <ColorWrap {...(lineColor ? { className: 'edweb_wrap' } : {})}>
        <input type="color" className={lineColor ? 'edweb_cores' : 'ed-border-row__color'} value={value.color || '#000000'} disabled={!value.width}
          aria-label={`${label}: cor`} title="Cor da borda" onChange={(e) => set('color', e.target.value)} />
        <button type="button" className={lineColor ? 'edweb_btn_automatico' : 'ed-chip ed-chip--sm'} aria-pressed={value.color === ''} disabled={!value.width}
          title="Usa a cor do texto" onClick={() => set('color', '')}>Auto</button>
      </ColorWrap>
    </Row>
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
export function BorderEditor({ value, onChange, max = 10, title = null, hint, lineColor = false }) {
  const SwitchWrap = lineColor ? Fragment : 'div';
  const ControlWrap = lineColor ? 'div' : Fragment;
  const allSame = SIDES.every(([s]) => same(value[s], value.top));
  const [linked, setLinked] = useState(allSame);
  const switchId = useId();
  const setLinkedAll = (on) => { setLinked(on); if (on) setAll(value.top); };

  const setAll = (b) => onChange(Object.fromEntries(SIDES.map(([s]) => [s, b])));
  const linkSwitch = (
    <input id={switchId} className="edweb_input_switch" type="checkbox" role="switch" checked={linked}
      onChange={(e) => setLinkedAll(e.target.checked)} />
  );

  return (
    <div className={lineColor ? 'edweb_toggle_switch edweb-control' : 'ed-border edweb-control'}>
      {title ? (
        <SwitchWrap {...(lineColor ? {} : { className: 'edweb_toggle_switch edweb-control' })}>
          <ControlTitle>
            <div className="edweb_rotulo">{title}</div>
          </ControlTitle>
          <ControlWrap {...(lineColor ? { className: 'edweb_wrap_toggle' } : {})}>
            {linkSwitch}
            <label className="edweb_label" htmlFor={switchId}>Mesma borda nos 4 lados</label>
          </ControlWrap>
        </SwitchWrap>
      ) : (
        <Toggle label="Mesma borda nos 4 lados" checked={linked} onChange={setLinkedAll} />
      )}
      {linked ? (
        <BorderRow label="Todos" value={value.top} max={max} onChange={setAll} lineColor={lineColor} />
      ) : (
        SIDES.map(([side, label]) => (
          <BorderRow key={side} label={label} value={value[side]} max={max}
            lineColor={lineColor} showSide
            onChange={(b) => onChange({ ...value, [side]: b })} />
        ))
      )}
      {hint && <p className="edweb_hint">{hint}</p>}
    </div>
  );
}
