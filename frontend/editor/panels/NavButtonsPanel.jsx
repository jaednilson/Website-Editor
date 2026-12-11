import ButtonStylePanel from './parts/ButtonStylePanel.jsx';
import { ColorField, RangeField, Toggle } from '../ui/index.js';
import { contrast, mix } from '../lib/color.js';
import { brandFromPalette } from '../lib/brandColors.js';

/** Cores reais dos botões do menu (considerando "automático" e o tema do header). */
export function navColors(draft) {
  const headerBg = draft.background.color;
  const dark = contrast(headerBg, '#ffffff') > contrast(headerBg, '#1b1f24');
  // Cor do logo no texto do menu quando tem contraste com o fundo (mesma regra de BrandColors::css).
  const logo = brandFromPalette(draft.logo.image?.palette);
  const navBrand = logo.fromLogo && contrast(logo.main, headerBg) >= 4.5 ? logo.main : null;
  const theme = {
    text: navBrand ?? (dark ? '#ffffff' : '#1b1f24'),
    brand: navBrand ?? (dark ? '#ffffff' : '#0f2a44'),
    hoverBg: dark ? mix(headerBg, '#ffffff', 0.14) : '#f3f5f8',
  };
  const solid = (c, fallback) => (c === '' ? fallback : c === 'transparent' ? headerBg : c);
  const n = draft.navStyle.normal;
  const h = draft.navStyle.hover;
  return {
    normal: { bg: solid(n.bg, headerBg), color: n.color || theme.text },
    hover: {
      bg: solid(h.bg, n.bg !== '' ? solid(n.bg, headerBg) : theme.hoverBg),
      color: h.color || n.color || theme.brand,
    },
  };
}

/** Destaque (sublinhado) do botão da página em que o visitante está. */
function CurrentPage({ draft, update, errors, limits, groups }) {
  const cur = draft.navCurrent;
  const on = cur.width > 0;
  return (
    <>
      <h3 className="ed-subtitle">Página atual</h3>
      <p className="ed-field__hint">
        O botão da página aberta recebe um sublinhado (no editor, o “Home”). Não é borda: é ajustado aqui.
      </p>
      <Toggle label="Destacar o botão da página atual" checked={on}
        onChange={(v) => update('navCurrent.width', v ? 2 : 0)} />
      {on ? (
        <>
          <RangeField label="Espessura do sublinhado" unit="px" min={1} max={limits.currentMax}
            value={cur.width} onChange={(v) => update('navCurrent.width', v)} />
          <ColorField label="Cor do sublinhado" value={cur.color} groups={groups} error={errors['navCurrent.color']}
            specials={[{ value: '', name: 'Automático (cor da logo)' }]}
            onChange={(v) => update('navCurrent.color', v)} />
        </>
      ) : (
        <p className="ed-field__hint">Sem destaque visual. Leitores de tela continuam informando a página atual.</p>
      )}
    </>
  );
}

/** Menu › Estilo › Cores | Bordas (com Página atual) | Largura e Texto (section). */
export default function NavButtonsPanel(props) {
  return (
    <ButtonStylePanel {...props} path="navStyle" previewKey="nav" colorsFor={navColors}
      noun="Os botões do menu" fitCheck pair coresHover
      extra={({ groups }) => <CurrentPage {...props} groups={groups} />} />
  );
}
