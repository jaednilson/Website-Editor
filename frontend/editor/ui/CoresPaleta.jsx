import { useContext, useEffect, useId, useState } from 'react';
import { HeaderControls } from './ControlTitle.jsx';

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
 * labelBefore: dentro do .edweb_rotulo, antes do texto (ex.: a bolinha .edweb_status do ui/Status.jsx)
 * embedded (2026-12-20): só .edweb_buttons_colors + .edweb_wrap_colors + .edweb_wrap_info, sem a raiz e sem o
 *   .edweb_title, para entrar dentro de outro componente (ex.: a cor do Título no .edweb_texto_input do Slider);
 *   o rótulo vira aria-label. CSS: .edweb_texto_input:has(> .edweb_wrap_colors) (editor.css).
 */
export function CoresPaleta({ label, value, onChange, groups = [], specials: specialsIn = [], automaticColor, error, hint, warning, wrapInfo = false, hover = false, labelBefore = null, embedded = false }) {
  // Regra dos botões (2026-12-20): sem hover, sempre "Automático"; com hover, "Auto" se houver mais de 1 botão, senão "Automático"
  const autoName = hover && specialsIn.length > 1 ? 'Auto' : 'Automático';
  const specials = specialsIn.map((s) => (/^Auto(mático)?$/.test(s.name) ? { ...s, name: autoName } : s));
  const root = hover ? 'edweb_cores_hover' : 'edweb_cores_nohover';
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
  const errorMessage = error && <p className="edweb_error" id={errorId}>{error}</p>;
  const inInfoMode = Boolean(useContext(HeaderControls));
  const hintMessage = hint && <p className="edweb_hint" id={hintId}>{hint}</p>;
  const warningMessage = warning && <p className="edweb_warning" role="status">{warning}</p>;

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

  const body = (
    <>
      {!embedded && <div className="edweb_title">
        <label className="edweb_rotulo" htmlFor={id}>{labelBefore}{label}</label>
      </div>}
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
        {!hover && <div className="edweb_wrap_groups">{logo.map(group)}</div>}
        <div className="edweb_wrap_groups">
          {hover && logo.map(group)}
          {brand && group(brand)}
          <div className="edweb_cores_group">
            <span className="edweb_cores_group_label">Cor personalizada</span>
            <div className="edweb_cores">
              <input type="color" className="edweb_cores_selector" value={pickerColor} aria-label={`${label} (seletor livre)`}
                onChange={(e) => onChange(e.target.value.toLowerCase())} />
              <input id={id} className="edweb_input" type="text" aria-label={embedded ? label : undefined} value={text} maxLength={11} spellCheck={false}
                placeholder={specials.find((s) => s.value === (v === 'transparent' ? 'transparent' : ''))?.name ?? (v === 'transparent' ? 'Transparente' : 'Automático')}
                aria-invalid={error ? true : undefined} aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
                onChange={(e) => commitText(e.target.value.trim())} />
            </div>
          </div>
        </div>
      </div>
      {/* "Paleta de Cores | Sem hover | Com Warning" (doc_biblioteca_estilos.md):
          .edweb_wrap_info > .edweb_error (se houver) + .edweb_hint + .edweb_warning > strong */}
      {/* Header e janelas 'doc' (HeaderControls, 2026-12-20): sempre em .edweb_wrap_info */}
      {wrapInfo || inInfoMode
        ? (errorMessage || hintMessage || warningMessage) && <div className="edweb_wrap_info">{errorMessage}{hintMessage}{warningMessage}</div>
        : <>{errorMessage}{hintMessage}{warningMessage}</>}
    </>
  );
  if (embedded) return body;
  return <div className={`${root} edweb-control${error ? ` ${root}--invalid` : ''}`} data-edweb-paleta="">{body}</div>;
}
