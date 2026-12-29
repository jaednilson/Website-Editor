import { useEffect, useId, useState } from 'react';
import { Field } from './Field.jsx';
import { InfoWrap } from './ControlTitle.jsx';

const HEX = /^#[0-9a-f]{6}$/i;

// Classes de cada parte: as atuais (ed-) e as do componente "Cor" (docs/doc_estilos.md §4)
const ED = {
  label: 'ed-field__label', error: 'ed-field__error', hint: 'ed-field__hint',
  wrap: 'ed-color-wrap', group: 'ed-swatch-group', groupLabel: 'ed-swatch-group__label', swatches: 'ed-swatches',
  swatch: 'ed-swatch', color: 'ed-color', selector: '', input: 'ed-input', chip: 'ed-chip',
};
const EDWEB = {
  label: 'edweb_rotulo', error: 'edweb_error', hint: 'edweb_hint',
  wrap: 'edweb_cores_wrap', group: 'edweb_cores_group', groupLabel: 'edweb_cores_group_label', swatches: 'edweb_cores_amostras',
  swatch: 'edweb_cores_swatch', color: 'edweb_cores', selector: 'edweb_cores_selector', input: 'edweb_input',
  chip: 'edweb_btn_automatico',
};

/**
 * Seletor de cor: opções especiais (ex.: Automático) + grupos de sugestões +
 * seletor livre + campo hexadecimal.
 * groups:   [{ label, items: [{ value, name, low? , original? }] }]
 * specials: [{ value: '' | 'transparent', name }]
 * component (opcional): classe da raiz do componente (ex.: "edweb_cores_nohover", §4 Cor de fundo Sem Hover).
 *   Com ela, TODAS as partes trocam as classes ed- pelas edweb_cores_* (o CSS delas é uma cópia do das ed-:
 *   o visual não muda). Sem ela, nada muda.
 * embedded (opcional, com component): sem raiz nem rótulo próprios — só .edweb_cores_wrap, .edweb_error e
 *   .edweb_hint, para entrar dentro de outro componente (ex.: a cor do título no .edweb_texto_input).
 *   O rótulo (label) fica só para leitores de tela, no código da cor.
 * hintTone (opcional, com embedded): "low" | "ok" → .edweb_hint--low (vermelho) / --ok (verde).
 */
export function ColorField({ label, value, onChange, groups = [], specials: options = [], headerPalette = false, automaticOption, automaticValue = '', automaticColor, error, hint, hintTone = '', component, embedded = false }) {
  const defaultOption = headerPalette ? options.find((option) => option.value === '') : undefined;
  const specials = defaultOption ? options.filter((option) => option !== defaultOption) : options;
  if (headerPalette) component = 'edweb_cores_nohover';
  automaticOption ??= defaultOption?.name;
  const ownId = useId();
  const v = value ?? '';
  const c = component ? EDWEB : ED;
  const fieldClasses = component ? { root: component, label: c.label, hint: c.hint, error: c.error } : {};
  const pickerColor = v === '' || v === 'auto' ? automaticColor : v;
  const [text, setText] = useState(v);
  useEffect(() => setText(v), [v]);

  const commitText = (t) => {
    setText(t);
    if (HEX.test(t)) onChange(t.toLowerCase());
    else if (t === '' && automaticOption) onChange(automaticValue);
    else if (t === '' && specials.some((s) => s.value === '')) onChange('');
  };

  const body = (a11y) => (
    <>
      {automaticOption && (
        <div className="edweb_wrap">
          <button type="button" className={c.chip} aria-pressed={v === automaticValue} onClick={() => onChange(automaticValue)}>
            {automaticOption}
          </button>
        </div>
      )}
      <div className={c.wrap}>
        {automaticOption && !specials.length && <div className={c.swatches} aria-hidden="true" />}
        {specials.length > 0 && (
          <div className={c.swatches} role="group" aria-label="Opções">
            {specials.map((s) => (
              <button key={s.value || 'auto'} type="button" className={c.chip} aria-pressed={v === s.value}
                onClick={() => onChange(s.value)}>{s.name}</button>
            ))}
          </div>
        )}
        {groups.filter((g) => g.items.length).map((g) => (
          <div key={g.label} className={c.group}>
            <span className={c.groupLabel}>{g.label}</span>
            <div className={c.swatches} role="group" aria-label={g.label}>
              {g.items.map((s) => (
                <button key={s.value} type="button"
                  className={`${c.swatch}${s.low ? ` ${c.swatch}--low` : ''}${s.original ? ` ${c.swatch}--original` : ''}`}
                  title={`${s.name}${s.low ? ' (pouco contraste)' : ''}\n${s.value}`} aria-label={`${s.name} ${s.value}`}
                  aria-pressed={v.toLowerCase() === s.value} style={{ background: s.value }}
                  onClick={() => onChange(s.value)} />
              ))}
            </div>
          </div>
        ))}
        {(() => {
          const custom = (
            <div className={c.color}>
              <input type="color" className={c.selector || undefined} value={HEX.test(pickerColor) ? pickerColor : '#ffffff'} aria-label={`${label} (seletor livre)`}
                onChange={(e) => onChange(e.target.value.toLowerCase())} />
              <input className={c.input} type="text" value={text} maxLength={11}
                placeholder={v === 'transparent' ? 'transparente' : automaticColor ?? (options.length ? 'automático' : '')}
                spellCheck={false} onChange={(e) => commitText(e.target.value.trim())} {...a11y} />
            </div>
          );
          // Componente edweb_: o seletor + código vira o grupo "Cor personalizada" (ao lado de "Cores da marca")
          return component
            ? <div className={c.group}><span className={c.groupLabel}>Cor personalizada</span>{custom}</div>
            : custom;
        })()}
      </div>
    </>
  );

  if (component && embedded) {
    const errorId = error ? `${ownId}-error` : undefined;
    const hintId = hint ? `${ownId}-hint` : undefined;
    return (
      <>
        {body({
          'aria-label': label, 'aria-invalid': error ? true : undefined,
          'aria-describedby': [errorId, hintId].filter(Boolean).join(' ') || undefined,
        })}
        {(error || hint) && <InfoWrap>
          {error && <p className={c.error} id={errorId}>{error}</p>}
          {hint && <p className={`${c.hint}${hintTone ? ` ${c.hint}--${hintTone}` : ''}`} id={hintId}>{hint}</p>}
        </InfoWrap>}
      </>
    );
  }
  return (
    <Field label={label} error={error} hint={hint} classes={fieldClasses}>
      {body}
    </Field>
  );
}
