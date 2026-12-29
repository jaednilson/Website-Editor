import { useMemo } from 'react';
import { RangeField, SegmentedField, TextField } from '../../ui/index.js';
import { ItemList } from '../about/AboutPagePanels.jsx';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
import { HeaderControls } from '../../ui/ControlTitle.jsx';
import { colorGroups, defaultAccent } from '../../lib/colorGroups.js';
import { isDark } from '../../lib/color.js';
import { getIn } from '../../lib/path.js';
import TextColorPanel from './TextColorPanel.jsx';
import CssPanel from '../CssPanel.jsx';
import { BANNER_CEL, SoloGrid, SoloGridMobile, soloInContainer, useSolo } from '../ContainerPanels.jsx';

/**
 * Elemento global "Números" (2026-12-20): destaques curtos (valor + descrição) em todo bloco menos o Header e o Footer
 * (Banners e .site-block). Fica entre o Subtítulo e o Botão CTA e pode ir para o Container.
 *  Números  a lista (até 4)
 *  Posição  Posição de Números: a mesma grade 5 × 3 dos outros elementos (blocks.container.<bloco>.solo.stats) +
 *           Largura, Alinhamento do texto e Espessura da letra. Mobile próprio (vazio = o do Desktop).
 *  Estilo   Personalizar (Cor de número, Cor de descrição, Cor de fundo — para todos os números; status de contraste) | CSS
 * Campos no conteúdo do bloco: stats, statsVisible, statsBg, textColors.statsValue / statsLabel
 * (App\Content\BlockGlobals::statsData). Limites no registro (globals.stats: max, valueMax, labelMax).
 */
export const STATS_FIELDS = ['stats', 'statsBg', 'statsPosition', 'statsPositionMobile', 'statsWidth', 'statsWidthMobile', 'statsAlign', 'statsAlignMobile', 'statsWeight', 'statsWeightMobile'];
const HEX = /^#[0-9a-f]{6}$/i;
const SAMPLE = { value: '10+', label: 'New highlight' };

function StatsListPanel(props) {
  const { update, errors, block, g } = props;
  return (
    <>
      <p className="ed-field__hint">Números curtos chamam atenção: anos de experiência, obras entregues, garantias…</p>
      <ItemList {...props} path={`${block}.stats`} max={g.max} noun="número" newItem={SAMPLE}
        head={(st, i) => ({ title: `${st.value || '—'} · ${st.label || `Número ${i + 1}`}` })}>
        {(st, i, p) => (
          <>
            <TextField label="Número" placeholder="15+" value={st.value} maxLength={g.valueMax}
              error={errors[p]} onChange={(v) => update(`${p}.value`, v)} />
            <TextField label="Descrição" placeholder="Years of experience" value={st.label} maxLength={g.labelMax}
              onChange={(v) => update(`${p}.label`, v)} />
          </>
        )}
      </ItemList>
    </>
  );
}

const DOC_RANGE = { root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' };
const ALIGNS = [{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }];
const WEIGHTS = [{ value: 400, label: 'Normal' }, { value: 600, label: 'Seminegrito' }, { value: 700, label: 'Negrito' }, { value: 800, label: 'Extra' }];

/**
 * Posição antiga (statsPosition / statsPositionMobile) → ponto da grade, enquanto não existe a entrada salva em
 * blocks.container.<bloco>.solo.stats (a mesma conversão de App\Content\ContainerElement): Em cima / Embaixo = no
 * centro; No meio = no fluxo do bloco, e nas áreas (onde não havia meio) Embaixo.
 */
const LEGACY = { top: { x: 50, y: 0, ax: 'center', ay: 'start' }, bottom: { x: 50, y: 100, ax: 'center', ay: 'end' } };
const statsLegacy = (block, area) => (draft) => {
  const conv = (p) => LEGACY[p === 'middle' && area ? 'bottom' : p] ?? null;
  const rawD = getIn(draft, `${block}.statsPosition`) ?? 'middle';
  const rawM = getIn(draft, `${block}.statsPositionMobile`) ?? null;
  const position = conv(rawD);
  let positionMobile = null;
  if (position && rawM && rawM !== rawD) {
    const g = conv(rawM);
    positionMobile = g && (BANNER_CEL.includes(block) ? { x: 'center', y: g.ay === 'start' ? 'top' : 'bottom' } : g);
  }
  return { position, positionMobile, align: null, alignMobile: null };
};

const MOBILE_FIELDS = ['statsWidthMobile', 'statsAlignMobile', 'statsWeightMobile'];

/**
 * Posição de Números (2026-12-20): a mesma grade 5 × 3 dos outros elementos (ponto exato, "No fluxo do bloco"; no
 * mesmo ponto um em cima do outro, na mesma linha dividem a largura) + Largura (## Input Range, % da largura; a faixa
 * encosta no lado do ponto), Alinhamento do texto e Espessura da letra do número (## Botoes Segmentados).
 * Mobile: valores próprios; vazio = o do Desktop. Dentro do Container a grade some (vale a do Container).
 */
function StatsPositionPanel({ draft, update, device, block, g, area }) {
  const mobile = device === 'mobile';
  const get = (f) => getIn(draft, `${block}.${f}`) ?? null;
  const val = (f, def) => (mobile ? get(`${f}Mobile`) : null) ?? get(f) ?? def;
  const set = (f, v) => update(`${block}.${f}${mobile ? 'Mobile' : ''}`, v);
  const inCel = soloInContainer(draft, block, 'stats');
  const [cur, save] = useSolo(draft, update, block, 'stats', statsLegacy(block, area));
  const sameAsDesktop = MOBILE_FIELDS.every((f) => get(f) === null);
  const align = val('statsAlign', null);
  return (
    <HeaderControls.Provider value="doc">
      {inCel
        ? <div className="edweb_wrap_info"><p className="edweb_hint">Os Números estão dentro do Container: a posição é a do Container. Largura, alinhamento e espessura continuam valendo.</p></div>
        : mobile
          ? <SoloGridMobile cur={cur} save={save} block={block} noun="de Números" />
          : <SoloGrid cur={cur} save={save} noun="de Números" />}
      <RangeField classes={DOC_RANGE} label="Largura" unit="%" min={g.widthMin ?? 10} max={100} value={val('statsWidth', 100)}
        hint="Da largura disponível. Menor que 100%, a faixa encosta no lado do ponto escolhido (no fluxo, fica no centro)." onChange={(v) => set('statsWidth', v)} />
      <SegmentedField label="Alinhamento do texto" value={align} options={ALIGNS}
        hint={align === null ? 'Sem escolha: segue o alinhamento do bloco.' : undefined} onChange={(v) => set('statsAlign', v)} />
      <SegmentedField label="Espessura da letra" value={val('statsWeight', 800)} options={WEIGHTS}
        hint="Do número. Do mais fino (Normal) ao mais grosso (Extra). Padrão: Extra." onChange={(v) => set('statsWeight', v)} />
      {mobile && (
        <div className="edweb_buttons">
          <button type="button" className={`edweb_btn${sameAsDesktop ? ' is-active' : ''}`} aria-pressed={sameAsDesktop}
            onClick={() => MOBILE_FIELDS.forEach((f) => { if (get(f) !== null) update(`${block}.${f}`, null); })}>
            <span className="edweb_texto">Largura, alinhamento e espessura iguais ao Desktop</span>
          </button>
        </div>
      )}
    </HeaderControls.Provider>
  );
}
StatsPositionPanel.deviceAware = true;

/**
 * Estilo › Personalizar (classes do doc_biblioteca_estilos.md; HeaderControls 'doc'). Ordem: textos em cima (número,
 * depois descrição), fundo embaixo. O status de contraste mede no fundo real: o da faixa, se escolhido; senão o do bloco.
 * Automático do número: a cor de destaque em fundo claro, a do texto em fundo escuro (como o site).
 */
function StatsStylePanel(props) {
  const { draft, site, update, errors, block, bgPath } = props;
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  const bg = getIn(draft, `${block}.statsBg`) ?? '';
  const own = HEX.test(bg);
  const textProps = own ? { bgColor: bg } : { bgPath };
  const valueInk = (b, s) => (isDark(b) ? (s?.site?.colors?.textDark || '#ffffff') : defaultAccent(s));
  return (
    <HeaderControls.Provider value="doc">
      <TextColorPanel {...props} {...textProps} paletaNova path={`${block}.textColors.statsValue`} label="Cor de número" autoInkOf={valueInk} />
      <TextColorPanel {...props} {...textProps} paletaNova path={`${block}.textColors.statsLabel`} label="Cor de descrição" />
      <CoresPaleta wrapInfo label="Cor de fundo" value={bg} groups={groups} error={errors[`${block}.statsBg`]}
        specials={[{ value: '', name: 'Automático' }]}
        hint="Fundo da faixa inteira dos números. Automático: sem fundo (o do bloco)."
        onChange={(v) => update(`${block}.statsBg`, v)} />
    </HeaderControls.Provider>
  );
}
StatsStylePanel.deviceAware = true;

export function statsWindow({ block, bgPath, g, area = false }) {
  return {
    title: 'Números',
    defaultTab: 'content',
    keepOrder: true,
    tabs: [
      { id: 'content', label: 'Números', children: [{ id: 'list', label: 'Lista', Component: StatsListPanel, props: { block, g }, errorPrefixes: [`${block}.stats`] }] },
      {
        id: 'position', label: 'Posição',
        children: [{ id: 'pos', label: 'Posição de Números', Component: StatsPositionPanel, props: { block, g, area }, errorPrefixes: [`${block}.statsPosition`, `${block}.statsWidth`, `${block}.statsAlign`, `${block}.statsWeight`] }],
      },
      {
        id: 'style', label: 'Estilo',
        children: [
          {
            id: 'look', label: 'Personalizar', Component: StatsStylePanel, props: { block, bgPath },
            errorPrefixes: [`${block}.statsBg`, `${block}.textColors.statsValue`, `${block}.textColors.statsLabel`],
            errorPrefixesByDevice: {
              desktop: [new RegExp(`^${block}\\.textColors\\.stats(Value|Label)\\.desktop$`)],
              mobile: [new RegExp(`^${block}\\.textColors\\.stats(Value|Label)\\.mobile$`)],
            },
          },
          { id: 'css', label: 'CSS', Component: CssPanel, props: { scope: 'stats', scopeLabel: 'nos números', cssPath: `${block}.css` }, errorPrefixes: [`${block}.css.stats`] },
        ],
      },
    ],
  };
}
