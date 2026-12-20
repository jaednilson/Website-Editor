import { RangeField, Segmented } from '../../ui/index.js';

// Mesmos valores de HomeSchema::WEIGHTS e as mesmas tags edweb_ do componente de texto (TextElementPanel.jsx)
const WEIGHTS = [
  { value: 400, label: 'Normal' },
  { value: 600, label: 'Seminegrito' },
  { value: 700, label: 'Negrito' },
  { value: 800, label: 'Extra' },
];
const RANGE_CLASSES = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
const SEGMENTED_CLASSES = { root: 'edweb_botoes_segmentados', label: 'edweb_rotulo', bar: 'edweb_segmented', btn: 'edweb_segmented_btn', hint: 'edweb_hint' };
// Padrão = o visual de antes (App\Content\BlockText::NAV)
const DEF = { size: 14, weight: 600 };

/**
 * Topo da página › Navegação (2026-12-14): o caminho "Home › Página" (.site-banner-small__crumbs).
 * Espessura da letra e Tamanho da fonte; no Mobile grava em navWeightMobile / navSizeMobile (vazio = segue o Desktop).
 * O liga/desliga fica em Elementos (hero.breadcrumbVisible).
 */
export default function NavElementPanel({ draft, update, limits, device }) {
  const mobile = device === 'mobile';
  const sfx = mobile ? 'Mobile' : '';
  const h = draft.hero ?? {};
  const weight = (mobile ? h.navWeightMobile : null) ?? h.navWeight ?? DEF.weight;
  const size = (mobile ? h.navSizeMobile : null) ?? h.navSize ?? DEF.size;
  const follows = mobile && h.navSizeMobile == null;
  return (
    <>
      <div className="edweb_botoes_segmentados edweb-control">
        <span className="edweb_rotulo">Espessura da letra</span>
        <Segmented label="Espessura da letra" value={weight} onChange={(v) => update(`hero.navWeight${sfx}`, v)} options={WEIGHTS}
          classes={SEGMENTED_CLASSES} />
        <p className="edweb_hint">Do mais fino (Normal) ao mais grosso (Extra). Padrão: Seminegrito.</p>
      </div>
      <RangeField classes={RANGE_CLASSES} label="Tamanho da fonte" unit="px" min={limits.navSizeMin ?? 10} max={limits.navSizeMax ?? 24}
        value={size} onChange={(v) => update(`hero.navSize${sfx}`, v)}
        hint={mobile
          ? (follows ? 'Igual ao do computador. Ao mover, o celular usa exatamente o tamanho escolhido.' : 'Tamanho exato no celular.')
          : `Tamanho do caminho (ex.: Home › Página). Padrão: ${DEF.size} px.`} />
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
NavElementPanel.deviceAware = true;
