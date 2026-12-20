import { useEffect, useId, useState } from 'react';

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Paleta de cores nova (2026-12-20; por enquanto só em Home › Services › Advantage › Estilo › Aparência).
 * Estrutura pedida pelo usuário (classes de docs/doc_biblioteca_estilos.md; o .md ainda não foi atualizado):
 * .edweb_cores_nohover
 *     .edweb_title > .edweb_rotulo
 *     .edweb_buttons_colors > .edweb_btn > .edweb_texto   (Automático | Transparente)
 *     .edweb_wrap_colors
 *         .edweb_wrap_groups   cores do logotipo: .edweb_cores_group > .edweb_cores_group_label + .edweb_cores_amostras > .edweb_cores_swatch
 *         .edweb_wrap_groups   Cores da marca (amostras) + Cor personalizada (.edweb_cores > .edweb_cores_selector + .edweb_input)
 *     .edweb_hint
 *     .edweb_warning
 * groups: os de colorGroups(site) — o último é "Cores da marca"; os anteriores, as cores do logotipo.
 * specials: [{ value: '' | 'transparent', name }]
 */
export function CoresPaleta({ label, value, onChange, groups = [], specials = [], automaticColor, error, hint, warning }) {
  const id = useId();
  const v = value ?? '';
  const [text, setText] = useState(v);
  useEffect(() => setText(v), [v]);
  const commitText = (t) => {
    setText(t);
    if (HEX.test(t)) onChange(t.toLowerCase());
    else if (t === '' && specials.some((s) => s.value === '')) onChange('');
  };
  const logo = groups.slice(0, -1).filter((g) => g.items.length);
  const brand = groups.at(-1);
  const pickerColor = HEX.test(v) ? v : HEX.test(automaticColor ?? '') ? automaticColor : '#ffffff';
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  const group = (g) => (
    <div key={g.label} className="edweb_cores_group">
      <span className="edweb_cores_group_label">{g.label}</span>
      <div className="edweb_cores_amostras" role="group" aria-label={g.label}>
        {g.items.map((s) => (
          <button key={s.value} type="button"
            className={`edweb_cores_swatch${s.low ? ' edweb_cores_swatch--low' : ''}${s.original ? ' edweb_cores_swatch--original' : ''}`}
            title={`${s.name}${s.low ? ' (pouco contraste)' : ''}\n${s.value}`} aria-label={`${s.name} ${s.value}`}
            aria-pressed={v.toLowerCase() === s.value} style={{ background: s.value }}
            onClick={() => onChange(s.value)} />
        ))}
      </div>
    </div>
  );

  return (
    <div className={`edweb_cores_nohover edweb-control${error ? ' edweb_cores_nohover--invalid' : ''}`} data-edweb-paleta="">
      <div className="edweb_title">
        <label className="edweb_rotulo" htmlFor={id}>{label}</label>
      </div>
      {specials.length > 0 && (
        <div className="edweb_buttons_colors" role="group" aria-label="Opções">
          {specials.map((s) => (
            <button key={s.value || 'auto'} type="button" className={`edweb_btn${v === s.value ? ' is-active' : ''}`} aria-pressed={v === s.value}
              onClick={() => onChange(s.value)}>
              <span className="edweb_texto">{s.name}</span>
            </button>
          ))}
        </div>
      )}
      <div className="edweb_wrap_colors">
        <div className="edweb_wrap_groups">{logo.map(group)}</div>
        <div className="edweb_wrap_groups">
          {brand && group(brand)}
          <div className="edweb_cores_group">
            <span className="edweb_cores_group_label">Cor personalizada</span>
            <div className="edweb_cores">
              <input type="color" className="edweb_cores_selector" value={pickerColor} aria-label={`${label} (seletor livre)`}
                onChange={(e) => onChange(e.target.value.toLowerCase())} />
              <input id={id} className="edweb_input" type="text" value={text} maxLength={11} spellCheck={false}
                placeholder={v === 'transparent' ? 'Transparente' : 'Automático'}
                aria-invalid={error ? true : undefined} aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
                onChange={(e) => commitText(e.target.value.trim())} />
            </div>
          </div>
        </div>
      </div>
      {error && <p className="edweb_error" id={errorId}>{error}</p>}
      {hint && <p className="edweb_hint" id={hintId}>{hint}</p>}
      {warning && <p className="edweb_warning" role="status">{warning}</p>}
    </div>
  );
}
