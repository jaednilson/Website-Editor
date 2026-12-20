import { Field, RangeField, Segmented, SegmentedField } from '../ui/index.js';
import { getIn } from '../lib/path.js';

/** Mesmos limites de App\Content\BlockBox::LIMITS no PHP (% da tela). */
const LIMITS = { heightMin: 20, heightMax: 100, marginMax: 40, marginPxMax: 200 };
const EMPTY = { height: null, heightMobile: null, margin: null, marginMobile: null, top: null, bottom: null };
const MARGIN_DEFAULT = 20; // px: o espaço padrão em cima e embaixo de todo .site-block e do Footer (CSS)

/**
 * Bloco › Altura e Bloco › Margem (em cima/embaixo), em % da altura da tela.
 * Padrão = medida original do bloco (nada salvo). Blocos de página guardam em
 * blocks.box.<id>; o footer em contact.box.
 *  which: 'height' | 'margin' · block: id do bloco · footer: é o .site-footer
 */
/** maxMargin / defaultLabel / startAt: Sobre › Container (margem até 30% da tela; padrão 20 px). */
export default function BlockBoxPanel({ draft, update, which, block, footer = false, maxMargin = LIMITS.marginMax, defaultLabel = null, startAt = null, minNote = null }) {
  const path = footer ? 'contact.box' : 'blocks.box';
  const raw = getIn(draft, path);
  const all = raw && !Array.isArray(raw) ? raw : {};
  const box = { ...EMPTY, ...(footer ? all : all[block] ?? {}) };
  const set = (patch) => {
    const next = { ...box, ...patch };
    if (footer) update(path, next);
    else update(path, { ...all, [block]: next });
  };

  if (which === 'height') {
    const custom = box.height !== null;
    return (
      <>
        <SegmentedField label="Altura do bloco" value={custom ? 'custom' : 'default'}
              onChange={(v) => set({ height: v === 'custom' ? (footer ? 100 : 60) : null })}
              options={[
                { value: 'default', label: footer ? 'Padrão (tela cheia)' : 'Padrão (conteúdo)' },
                { value: 'custom', label: 'Personalizada' },
              ]} />
        {custom && (
          <RangeField label="Altura mínima" unit="% da tela" min={LIMITS.heightMin} max={LIMITS.heightMax}
            value={box.height} onChange={(v) => set({ height: v })} />
        )}
        <p className="ed-field__hint">
          {custom
            ? 'O bloco ocupa pelo menos essa parte da tela; o conteúdo fica centralizado. Se o conteúdo for maior, o bloco cresce junto.'
            : footer ? 'O footer ocupa a tela inteira abaixo do header.' : 'O bloco tem a altura do próprio conteúdo, mais a margem.'}
        </p>
      </>
    );
  }

  const custom = box.top !== null || box.bottom !== null;
  const base = startAt ?? (footer ? 5 : 20); // ponto de partida ao personalizar (footer: 48 px ≈ 5% da tela)
  return (
    <>
      <SegmentedField label="Margem (espaço em cima e embaixo)" groupLabel="Margem" value={custom ? 'custom' : 'default'}
            onChange={(v) => set(v === 'custom' ? { top: base, bottom: base } : { top: null, bottom: null })}
            options={[
              { value: 'default', label: defaultLabel ?? (footer ? 'Padrão (48 px)' : 'Padrão (20% da tela)') },
              { value: 'custom', label: 'Personalizada' },
            ]} />
      {custom && (
        <>
          <RangeField label="Em cima" unit="% da tela" min={0} max={Math.min(maxMargin, LIMITS.marginMax)}
            value={box.top ?? base} onChange={(v) => set({ top: v, bottom: box.bottom ?? base })} />
          <RangeField label="Embaixo" unit="% da tela" min={0} max={Math.min(maxMargin, LIMITS.marginMax)}
            value={box.bottom ?? base} onChange={(v) => set({ bottom: v, top: box.top ?? base })} />
        </>
      )}
      <p className="ed-field__hint">
        Espaço interno do bloco: o fundo continua de ponta a ponta, sem faixas entre os blocos.{minNote && ` ${minNote}`}
      </p>
    </>
  );
}

// ## Input Range (doc_biblioteca_estilos.md, 2026-12-20): .edweb_title > .edweb_rotulo, .edweb_range, .edweb_wrap_info > .edweb_hint
const RANGE_CLASSES = { root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' };
const SEGMENTED_CLASSES = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };

/**
 * Estilo › Layout (Sobre, 2026-12-12; modelo para os outros .site-block): Altura do bloco + Margem.
 * Os controles ficam sempre visíveis; Padrão = nada salvo (null). Mexer num controle passa a Personalizada.
 *  margin: { max, startAt, defaultLabel } — Sobre: até 30% da tela, padrão 30 px (mínimo no CSS do site)
 *  boxPath: caminho do objeto da caixa (Footer: 'contact.box'); sem ele, blocks.box.<block>
 *  height: { startAt, defaultLabel, defaultHint } — Footer: padrão tela cheia
 *  children: controles a mais no fim (Footer: Alinhamento)
 *  marginRanges (2026-12-15): a Margem (seletor + ranges Margin-top/bottom) saiu de todo bloco — padrão false; os blocos
 *    ficam com a margem padrão (nenhum tinha margem salva). true só para voltar a mostrar.
 *  device (2026-12-15): no Mobile, a Altura do bloco é a do celular (heightMobile; vazio = igual ao Desktop).
 *    deviceMode All: mexer na Altura do Desktop faz o celular voltar a seguir o Desktop; Desktop: o celular fica como
 *    estava (se seguia uma Altura personalizada, congela nela) — a regra de lib/deviceSync.js, aqui à mão porque o
 *    painel grava o objeto blocks.box inteiro.
 *  pxMargin (2026-12-15): range "Margem" em px (0–200, padrão 20 px) que vale para cima E embaixo; Mobile próprio
 *    (marginMobile; vazio = igual ao Desktop). Só nos .site-block e no Footer (Banner e Topo da página: false).
 */
export function BlockLayoutPanel({ draft, update, block, margin = {}, boxPath = null, height = {}, children = null, marginRanges = false, pxMargin = true, device = 'desktop', deviceMode = 'all' }) {
  const { max = LIMITS.marginMax, startAt = 20, defaultLabel = 'Padrão (20% da tela)' } = margin;
  const { startAt: hStart = 60, defaultLabel: hLabel = 'Padrão (conteúdo)', defaultHint = 'O bloco tem a altura do próprio conteúdo, mais a margem.' } = height;
  const raw = getIn(draft, boxPath ?? 'blocks.box');
  const all = raw && !Array.isArray(raw) ? raw : {};
  const box = { ...EMPTY, ...(boxPath ? all : all[block] ?? {}) };
  const set = (patch) => (boxPath
    ? update(boxPath, { ...box, ...patch })
    : update('blocks.box', { ...all, [block]: { ...box, ...patch } }));
  const customH = box.height !== null;
  const customM = box.top !== null || box.bottom !== null;
  const mMax = Math.min(max, LIMITS.marginMax);
  // Mudança na Altura do Desktop: All = o celular segue; Desktop = o celular fica com a altura que tinha
  const mobileOnDesktopChange = deviceMode === 'all' ? { heightMobile: null }
    : box.heightMobile === null && box.height !== null ? { heightMobile: box.height } : {};
  // Idem para a Margem (px)
  const marginMobileOnChange = deviceMode === 'all' ? { marginMobile: null }
    : box.marginMobile === null ? { marginMobile: box.margin ?? MARGIN_DEFAULT } : {};
  const customPx = box.margin !== null;
  const ownPxM = box.marginMobile !== null;
  if (device === 'mobile') {
    const own = box.heightMobile !== null;
    const value = box.heightMobile ?? box.height ?? hStart;
    return (
      <>
        <RangeField classes={RANGE_CLASSES} label="Altura do bloco" unit={own ? '% da tela' : '% da tela (igual ao Desktop)'}
          min={LIMITS.heightMin} max={LIMITS.heightMax} value={value} onChange={(v) => set({ heightMobile: v })}
          hint={own
            ? 'No celular, o bloco ocupa pelo menos essa parte da tela. Se o conteúdo for maior, o bloco cresce junto.'
            : customH ? 'O celular segue a Altura do Desktop. Mexa no range para ter uma altura só do celular.'
              : `O celular segue o Desktop (${hLabel.replace(/^Padrão \((.*)\)$/, '$1')}). Mexa no range para ter uma altura só do celular.`} />
        {own && (
          <div className="edweb_buttons">
            <button type="button" className="edweb_btn" onClick={() => set({ heightMobile: null })}>
              <span className="edweb_texto">Igual ao Desktop</span>
            </button>
          </div>
        )}
        {pxMargin && (
          <>
            <RangeField classes={RANGE_CLASSES} label="Margem (em cima e embaixo)" unit={ownPxM ? 'px' : 'px (igual ao Desktop)'}
              min={0} max={LIMITS.marginPxMax} value={box.marginMobile ?? box.margin ?? MARGIN_DEFAULT}
              onChange={(v) => set({ marginMobile: v })}
              hint={ownPxM ? 'Espaço no celular, em cima e embaixo do bloco.' : 'O celular segue a Margem do Desktop. Mexa no range para ter uma margem só do celular.'} />
            {ownPxM && (
              <div className="edweb_buttons">
                <button type="button" className="edweb_btn" onClick={() => set({ marginMobile: null })}>
                  <span className="edweb_texto">Igual ao Desktop</span>
                </button>
              </div>
            )}
          </>
        )}
        {children}
      </>
    );
  }
  return (
    <>
      <RangeField classes={RANGE_CLASSES} label="Altura do bloco" unit={customH ? '% da tela' : `% da tela (${hLabel.replace(/^Padrão \((.*)\)$/, 'padrão: $1')})`}
        min={LIMITS.heightMin} max={LIMITS.heightMax} value={box.height ?? hStart} onChange={(v) => set({ height: v, ...mobileOnDesktopChange })}
        hint={customH
          ? 'O bloco ocupa pelo menos essa parte da tela; o conteúdo fica centralizado. Se o conteúdo for maior, o bloco cresce junto.'
          : defaultHint} />
      <div className="edweb_botoes_segmentados edweb-control">
        <div className="edweb_title"><span className="edweb_rotulo">Altura do bloco</span></div>
        <Segmented label="Altura do bloco" value={customH ? 'custom' : 'default'} classes={SEGMENTED_CLASSES}
          onChange={(v) => set({ height: v === 'custom' ? hStart : null, ...mobileOnDesktopChange })}
          options={[{ value: 'default', label: hLabel }, { value: 'custom', label: 'Personalizada' }]} />
      </div>
      {pxMargin && (
        <>
          <RangeField classes={RANGE_CLASSES} label="Margem (em cima e embaixo)" unit={customPx ? 'px' : `px (padrão: ${MARGIN_DEFAULT} px)`}
            min={0} max={LIMITS.marginPxMax} value={box.margin ?? MARGIN_DEFAULT}
            onChange={(v) => set({ margin: v, ...marginMobileOnChange })}
            hint="Espaço interno do bloco, em cima e embaixo: o fundo continua de ponta a ponta." />
          <div className="edweb_botoes_segmentados edweb-control">
            <div className="edweb_title"><span className="edweb_rotulo">Margem (em cima e embaixo)</span></div>
            <Segmented label="Margem" value={customPx ? 'custom' : 'default'} classes={SEGMENTED_CLASSES}
              onChange={(v) => set({ margin: v === 'custom' ? MARGIN_DEFAULT : null, ...marginMobileOnChange })}
              options={[{ value: 'default', label: `Padrão (${MARGIN_DEFAULT} px)` }, { value: 'custom', label: 'Personalizada' }]} />
          </div>
        </>
      )}
      {marginRanges && (
        <>
          <div className="edweb_botoes_segmentados edweb-control">
            <div className="edweb_title"><span className="edweb_rotulo">Margem</span></div>
            <Segmented label="Margem" value={customM ? 'custom' : 'default'} classes={SEGMENTED_CLASSES}
              onChange={(v) => set(v === 'custom' ? { top: startAt, bottom: startAt } : { top: null, bottom: null })}
              options={[{ value: 'default', label: defaultLabel }, { value: 'custom', label: 'Personalizada' }]} />
          </div>
          <RangeField classes={RANGE_CLASSES} label="Margin-top" unit="% da tela" min={0} max={mMax}
            value={box.top ?? startAt} onChange={(v) => set({ top: v, bottom: box.bottom ?? startAt })} />
          <RangeField classes={RANGE_CLASSES} label="Margin-bottom" unit="% da tela" min={0} max={mMax}
            value={box.bottom ?? startAt} onChange={(v) => set({ bottom: v, top: box.top ?? startAt })}
            hint="Espaço interno do bloco: o fundo continua de ponta a ponta, sem faixas entre os blocos." />
        </>
      )}
      {children}
    </>
  );
}

/**
 * Footer › Estilo › Layout (2026-12-14): o Layout dos .site-block (Altura + Margem, em contact.box; padrão tela cheia
 * e 48 px) + o Alinhamento do conteúdo, que é só do Footer.
 */
export function FooterLayoutPanel(props) {
  const { draft, update } = props;
  const own = ['split', 'band'].includes(draft.contact.model);
  return (
    <BlockLayoutPanel {...props} block="contact" boxPath="contact.box"
      height={{ startAt: 100, defaultLabel: 'Padrão (tela cheia)', defaultHint: 'O footer ocupa a tela inteira abaixo do header.' }}
      margin={{ startAt: 5, defaultLabel: 'Padrão (48 px)' }}>
      <div className="edweb_botoes_segmentados edweb-control">
        <div className="edweb_title"><span className="edweb_rotulo">Alinhamento do conteúdo</span></div>
        <Segmented label="Alinhamento do conteúdo" value={draft.contact.align} classes={SEGMENTED_CLASSES}
          onChange={(v) => update('contact.align', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }]} />
        {own && <div className="edweb_wrap_info"><p className="edweb_hint">O modelo atual (Dividido/Faixa) já tem arrumação própria, sempre à esquerda.</p></div>}
      </div>
    </BlockLayoutPanel>
  );
}

// Altura do bloco por dispositivo (2026-12-15): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
BlockLayoutPanel.deviceAware = true;
FooterLayoutPanel.deviceAware = true;
