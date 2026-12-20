import { ControlTitle, HeaderToggleWrap, InfoWrap } from '../ui/ControlTitle.jsx';
import ButtonStylePanel from './parts/ButtonStylePanel.jsx';
import { RangeField } from '../ui/index.js';
import { CoresPaleta } from '../ui/CoresPaleta.jsx';
import { useId } from 'react';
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
function CurrentPage({ draft, update, errors, limits, groups, device }) {
  // Mobile: valor efetivo (Mobile ou, se não mudou, o Desktop); grava em navCurrent.mobile.
  const mobile = device === 'mobile';
  const base = mobile ? 'navCurrent.mobile' : 'navCurrent';
  const cur = mobile ? { ...draft.navCurrent, ...(draft.navCurrent.mobile ?? {}) } : draft.navCurrent;
  const on = cur.width > 0;
  const id = useId();
  return (
    <>
      <div className="edweb_toggle_switch edweb-control">
        <ControlTitle><div className="edweb_rotulo">Borda da Pagina Atual</div></ControlTitle>
        <HeaderToggleWrap>
          <input id={id} className="edweb_input_switch" type="checkbox" role="switch" checked={on}
            onChange={(e) => update(`${base}.width`, e.target.checked ? 2 : 0)} />
          <label className="edweb_label" htmlFor={id}>Página atual</label>
        </HeaderToggleWrap>
        <InfoWrap>
        <p className="edweb_hint">
          O botão da página aberta recebe um sublinhado (no editor, o “Home”). Não é borda: é ajustado aqui.
        </p>
        {!on && <p className="edweb_hint">Sem destaque visual. Leitores de tela continuam informando a página atual.</p>}
        </InfoWrap>
      </div>
      {on && (
        <>
          <RangeField classes={{ root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' }} label="Espessura do sublinhado" unit="px" min={1} max={limits.currentMax}
            value={cur.width} onChange={(v) => update(`${base}.width`, v)} />
          <CoresPaleta label="Cor do sublinhado" value={cur.color} groups={groups} error={errors[`${base}.color`]}
            specials={[{ value: '', name: 'Automático' }]}
            onChange={(v) => update(`${base}.color`, v)} />
        </>
      )}
    </>
  );
}

/** Menu › Estilo › Cores | Bordas (com Página atual) | Largura e Texto (section). */
export default function NavButtonsPanel(props) {
  return (
    <ButtonStylePanel {...props} path="navStyle" previewKey="nav" colorsFor={navColors}
      noun="Os botões do menu" weight fitCheck pair headerPalette coresHover deviceBorders
      extra={({ groups }) => <CurrentPage {...props} groups={groups} />} />
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
NavButtonsPanel.deviceAware = true;
