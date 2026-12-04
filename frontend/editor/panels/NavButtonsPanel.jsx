import { useEffect, useMemo, useState } from 'react';
import { ColorField, CssField, RangeField, Segmented } from '../ui/index.js';
import { BorderEditor } from './parts/BorderEditor.jsx';
import { contrast, logoSuggestions, mix } from '../lib/color.js';

const MIN_TEXT_CONTRAST = 4.5; // WCAG AA (Acessibilidade no PageSpeed)

/** Cores que os botões realmente terão (considerando "automático" e o tema do header). */
function effectiveColors(draft) {
  const headerBg = draft.background.color;
  const dark = contrast(headerBg, '#ffffff') > contrast(headerBg, '#1b1f24');
  const theme = {
    text: dark ? '#ffffff' : '#1b1f24',
    brand: dark ? '#ffffff' : '#0f2a44',
    hoverBg: dark ? mix(headerBg, '#ffffff', 0.14) : '#f3f5f8',
  };
  const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? headerBg : c);
  const n = draft.navStyle.normal;
  const h = draft.navStyle.hover;
  const normal = { bg: solid(n.bg, headerBg), color: n.color || theme.text };
  const hover = {
    bg: solid(h.bg, n.bg !== '' ? solid(n.bg, headerBg) : theme.hoverBg),
    color: h.color || n.color || theme.brand,
  };
  return { normal, hover };
}

export default function NavButtonsPanel({ draft, update, errors }) {
  const [state, setState] = useState('normal');
  const style = draft.navStyle;
  const s = style[state];
  const path = `navStyle.${state}`;

  // Mostra o estado hover nos botões reais enquanto ele é editado.
  useEffect(() => {
    document.documentElement.classList.toggle('ed-preview-hover', state === 'hover');
    return () => document.documentElement.classList.remove('ed-preview-hover');
  }, [state]);

  const groups = useMemo(() => {
    const logo = logoSuggestions(draft.logo.image?.palette);
    const brand = [
      { label: 'Cores da marca', items: ['#ffffff', '#f3f5f8', '#0f2a44', '#1b1f24', '#c2410c'].map((v) => ({ value: v, name: 'Cor da marca' })) },
    ];
    return logo ? [...logo, ...brand] : brand;
  }, [draft.logo.image]);

  const eff = effectiveColors(draft)[state];
  const ratio = contrast(eff.bg, eff.color);

  return (
    <>
      <Segmented label="Estado do botão" value={state} onChange={setState}
        options={[{ value: 'normal', label: 'Normal' }, { value: 'hover', label: 'Hover (mouse em cima)' }]} />
      {state === 'hover' && (
        <p className="ed-field__hint">Os botões do header estão mostrando o estado hover para você ver o resultado.</p>
      )}

      <ColorField label="Fundo" value={s.bg} groups={groups} error={errors[`${path}.bg`]}
        specials={[{ value: '', name: state === 'hover' ? 'Padrão' : 'Automático' }, { value: 'transparent', name: 'Transparente' }]}
        onChange={(v) => update(`${path}.bg`, v)} />

      <ColorField label="Cor da fonte" value={s.color} groups={groups} error={errors[`${path}.color`]}
        specials={[{ value: '', name: state === 'hover' ? 'Padrão' : 'Automático' }]}
        onChange={(v) => update(`${path}.color`, v)} />

      <p className={ratio < MIN_TEXT_CONTRAST ? 'ed-warning' : 'ed-ok'} role="status">
        Contraste texto/fundo: {ratio.toFixed(1)}:1{' '}
        {ratio < MIN_TEXT_CONTRAST ? '— difícil de ler; o Google reduz a nota de Acessibilidade (mínimo 4.5:1).' : '— boa leitura.'}
      </p>

      <h3 className="ed-subtitle">Bordas ({state === 'hover' ? 'hover' : 'normal'})</h3>
      <BorderEditor key={state} value={s.border} onChange={(b) => update(`${path}.border`, b)} />
      <p className="ed-field__hint">Se a borda do hover for diferente, o espaçamento interno compensa e o botão não muda de tamanho.</p>

      <h3 className="ed-subtitle">Cantos</h3>
      <RangeField label="Arredondamento (border-radius)" unit="px" min={0} max={40}
        value={style.radius} onChange={(v) => update('navStyle.radius', v)} />

      <h3 className="ed-subtitle">CSS dos botões</h3>
      <CssField selector="cada botão do menu" value={draft.css.navLink} error={errors['css.navLink']}
        onChange={(v) => update('css.navLink', v)} />
    </>
  );
}
