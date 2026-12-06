import { useEffect, useState } from 'react';
import { Field } from './Field.jsx';

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Seletor de cor: opções especiais (ex.: Automático) + grupos de sugestões +
 * seletor livre + campo hexadecimal.
 * groups:   [{ label, items: [{ value, name, low? , original? }] }]
 * specials: [{ value: '' | 'transparent', name }]
 */
export function ColorField({ label, value, onChange, groups = [], specials = [], automaticColor, error, hint }) {
  const v = value ?? '';
  const pickerColor = v === '' || v === 'auto' ? automaticColor : v;
  const [text, setText] = useState(v);
  useEffect(() => setText(v), [v]);

  const commitText = (t) => {
    setText(t);
    if (HEX.test(t)) onChange(t.toLowerCase());
    else if (t === '' && specials.some((s) => s.value === '')) onChange('');
  };

  return (
    <Field label={label} error={error} hint={hint}>
      {(a11y) => (
        <div className="ed-color-wrap">
          {specials.length > 0 && (
            <div className="ed-swatches" role="group" aria-label="Opções">
              {specials.map((s) => (
                <button key={s.value || 'auto'} type="button" className="ed-chip" aria-pressed={v === s.value}
                  onClick={() => onChange(s.value)}>{s.name}</button>
              ))}
            </div>
          )}
          {groups.filter((g) => g.items.length).map((g) => (
            <div key={g.label} className="ed-swatch-group">
              <span className="ed-swatch-group__label">{g.label}</span>
              <div className="ed-swatches" role="group" aria-label={g.label}>
                {g.items.map((s) => (
                  <button key={s.value} type="button"
                    className={`ed-swatch${s.low ? ' ed-swatch--low' : ''}${s.original ? ' ed-swatch--original' : ''}`}
                    title={`${s.name}${s.low ? ' (pouco contraste)' : ''}\n${s.value}`} aria-label={`${s.name} ${s.value}`}
                    aria-pressed={v.toLowerCase() === s.value} style={{ background: s.value }}
                    onClick={() => onChange(s.value)} />
                ))}
              </div>
            </div>
          ))}
          <div className="ed-color">
            <input type="color" value={HEX.test(pickerColor) ? pickerColor : '#ffffff'} aria-label={`${label} (seletor livre)`}
              onChange={(e) => onChange(e.target.value.toLowerCase())} />
            <input className="ed-input" type="text" value={text} maxLength={11}
              placeholder={v === 'transparent' ? 'transparente' : automaticColor ?? (specials.length ? 'automático' : '')}
              spellCheck={false} onChange={(e) => commitText(e.target.value.trim())} {...a11y} />
          </div>
        </div>
      )}
    </Field>
  );
}
