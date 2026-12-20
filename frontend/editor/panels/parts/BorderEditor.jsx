import { ControlTitle, HeaderToggleWrap, InfoWrap } from '../../ui/ControlTitle.jsx';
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

/**
 * Uma linha de borda: largura, estilo e cor.
 * lineColor (Header › Botão CTA › Estilo › Bordas, 2026-12-19): estrutura do usuário
 *   .edweb_wrap_borda > .edweb_input + span(px) + .edweb_select(4 option) + .edweb_cores + .edweb_btn_automatico
 *   (lados separados: a mesma linha, com o nome do lado em span.edweb_border_side antes)
 */
function BorderRow({ label, value, onChange, max, lineColor, side }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  const width = (cls) => (
    <input className={cls} type="number" min="0" max={max} value={value.width}
      aria-label={`${label}: largura`} onChange={(e) => set('width', Math.max(0, Math.min(max, Number(e.target.value) || 0)))} />
  );
  const style = (cls) => (
    <select className={cls} value={value.style} aria-label={`${label}: estilo`} disabled={!value.width}
      onChange={(e) => set('style', e.target.value)}>
      {STYLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
  const color = (cls) => (
    <input type="color" className={cls} value={value.color || '#000000'} disabled={!value.width}
      aria-label={`${label}: cor`} title="Cor da borda" onChange={(e) => set('color', e.target.value)} />
  );
  const auto = (cls) => (
    <button type="button" className={cls} aria-pressed={value.color === ''} disabled={!value.width}
      title="Usa a cor do texto" onClick={() => set('color', '')}>Auto</button>
  );
  if (lineColor) {
    return (
      <div className="edweb_wrap_borda">
        {side && <span className="edweb_border_side">{label}</span>}
        {width('edweb_input')}
        <span>px</span>
        {style('edweb_select')}
        {color('edweb_cores')}
        {auto('edweb_btn_automatico')}
      </div>
    );
  }
  return (
    <div className="ed-border-row">
      <span className="ed-border-row__label">{label}</span>
      <label className="ed-border-row__w">{width('ed-input')}<span>px</span></label>
      {style('ed-select')}
      {color('ed-border-row__color')}
      {auto('ed-chip ed-chip--sm')}
    </div>
  );
}

/**
 * Editor das 4 bordas (superior, direita, inferior, esquerda), com opção de vincular os lados.
 * title: o título vai junto da chave, no padrão .edweb_toggle_switch (docs/doc_biblioteca_estilos):
 * .edweb_toggle_switch
 *     .edweb_title
 *         .edweb_rotulo
 *     .edweb_wrap_toggle
 *         .edweb_input_switch
 *         .edweb_label         ("Mesma borda nos 4 lados")
 */
export function BorderEditor({ value, onChange, max = 10, title = null, hint, lineColor = false }) {
  const SwitchWrap = lineColor ? Fragment : 'div';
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
          <HeaderToggleWrap>
            {linkSwitch}
            <label className="edweb_label" htmlFor={switchId}>Mesma borda nos 4 lados</label>
          </HeaderToggleWrap>
        </SwitchWrap>
      ) : (
        <Toggle label="Mesma borda nos 4 lados" checked={linked} onChange={setLinkedAll} />
      )}
      {linked ? (
        <BorderRow label="Todos" value={value.top} max={max} onChange={setAll} lineColor={lineColor} side={null} />
      ) : (
        <>
          {SIDES.map(([side, label]) => (
            <BorderRow key={side} label={label} value={value[side]} max={max}
              lineColor={lineColor} side={side}
              onChange={(b) => onChange({ ...value, [side]: b })} />
          ))}
        </>
      )}
      {hint && <InfoWrap><p className="edweb_hint">{hint}</p></InfoWrap>}
    </div>
  );
}
