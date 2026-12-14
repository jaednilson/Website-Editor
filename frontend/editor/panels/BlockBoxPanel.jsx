import { Field, RangeField, Segmented } from '../ui/index.js';
import { getIn } from '../lib/path.js';

/** Mesmos limites de App\Content\BlockBox::LIMITS no PHP (% da tela). */
const LIMITS = { heightMin: 20, heightMax: 100, marginMax: 40 };
const EMPTY = { height: null, top: null, bottom: null };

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
        <Field label="Altura do bloco">
          {() => (
            <Segmented label="Altura do bloco" value={custom ? 'custom' : 'default'}
              onChange={(v) => set({ height: v === 'custom' ? (footer ? 100 : 60) : null })}
              options={[
                { value: 'default', label: footer ? 'Padrão (tela cheia)' : 'Padrão (conteúdo)' },
                { value: 'custom', label: 'Personalizada' },
              ]} />
          )}
        </Field>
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
      <Field label="Margem (espaço em cima e embaixo)">
        {() => (
          <Segmented label="Margem" value={custom ? 'custom' : 'default'}
            onChange={(v) => set(v === 'custom' ? { top: base, bottom: base } : { top: null, bottom: null })}
            options={[
              { value: 'default', label: defaultLabel ?? (footer ? 'Padrão (48 px)' : 'Padrão (20% da tela)') },
              { value: 'custom', label: 'Personalizada' },
            ]} />
        )}
      </Field>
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

const RANGE_CLASSES = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
const SEGMENTED_CLASSES = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };

/**
 * Estilo › Layout (Sobre, 2026-12-12; modelo para os outros .site-block): Altura do bloco + Margem.
 * Os controles ficam sempre visíveis; Padrão = nada salvo (null). Mexer num controle passa a Personalizada.
 *  margin: { max, startAt, defaultLabel } — Sobre: até 30% da tela, padrão 30 px (mínimo no CSS do site)
 *  boxPath: caminho do objeto da caixa (Footer: 'contact.box'); sem ele, blocks.box.<block>
 *  height: { startAt, defaultLabel, defaultHint } — Footer: padrão tela cheia
 *  children: controles a mais no fim (Footer: Alinhamento)
 */
export function BlockLayoutPanel({ draft, update, block, margin = {}, boxPath = null, height = {}, children = null }) {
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
  return (
    <>
      <RangeField classes={RANGE_CLASSES} label="Altura do bloco" unit={customH ? '% da tela' : `% da tela (${hLabel.replace(/^Padrão \((.*)\)$/, 'padrão: $1')})`}
        min={LIMITS.heightMin} max={LIMITS.heightMax} value={box.height ?? hStart} onChange={(v) => set({ height: v })}
        hint={customH
          ? 'O bloco ocupa pelo menos essa parte da tela; o conteúdo fica centralizado. Se o conteúdo for maior, o bloco cresce junto.'
          : defaultHint} />
      <div className="edweb_botoes_segmentados">
        <Segmented label="Altura do bloco" value={customH ? 'custom' : 'default'} classes={SEGMENTED_CLASSES}
          onChange={(v) => set({ height: v === 'custom' ? hStart : null })}
          options={[{ value: 'default', label: hLabel }, { value: 'custom', label: 'Personalizada' }]} />
      </div>
      <div className="edweb_botoes_segmentados">
        <span className="edweb_rotulo">Margem</span>
        <Segmented label="Margem" value={customM ? 'custom' : 'default'} classes={SEGMENTED_CLASSES}
          onChange={(v) => set(v === 'custom' ? { top: startAt, bottom: startAt } : { top: null, bottom: null })}
          options={[{ value: 'default', label: defaultLabel }, { value: 'custom', label: 'Personalizada' }]} />
      </div>
      <RangeField classes={RANGE_CLASSES} label="Margin-top" unit="% da tela" min={0} max={mMax}
        value={box.top ?? startAt} onChange={(v) => set({ top: v, bottom: box.bottom ?? startAt })} />
      <RangeField classes={RANGE_CLASSES} label="Margin-bottom" unit="% da tela" min={0} max={mMax}
        value={box.bottom ?? startAt} onChange={(v) => set({ bottom: v, top: box.top ?? startAt })}
        hint="Espaço interno do bloco: o fundo continua de ponta a ponta, sem faixas entre os blocos." />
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
      <div className="edweb_botoes_segmentados">
        <span className="edweb_rotulo">Alinhamento do conteúdo</span>
        <Segmented label="Alinhamento do conteúdo" value={draft.contact.align} classes={SEGMENTED_CLASSES}
          onChange={(v) => update('contact.align', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }]} />
        {own && <p className="edweb_hint">O modelo atual (Dividido/Faixa) já tem arrumação própria, sempre à esquerda.</p>}
      </div>
    </BlockLayoutPanel>
  );
}
