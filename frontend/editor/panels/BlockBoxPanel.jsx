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
