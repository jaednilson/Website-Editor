import { Field, RangeField, Segmented } from '../../ui/index.js';

/** Banner › Estilo › Alinhamento: posição do conteúdo dentro do bloco de 100vh. */
export default function BannerLayoutPanel({ draft, update, limits }) {
  const b = draft.banner;
  return (
    <>
      <Field label="Alinhamento horizontal">
        {() => (
          <Segmented label="Alinhamento horizontal" value={b.align} onChange={(v) => update('banner.align', v)}
            options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
        )}
      </Field>
      <Field label="Alinhamento vertical">
        {() => (
          <Segmented label="Alinhamento vertical" value={b.valign} onChange={(v) => update('banner.valign', v)}
            options={[{ value: 'top', label: 'Topo' }, { value: 'center', label: 'Meio' }, { value: 'bottom', label: 'Base' }]} />
        )}
      </Field>
      <RangeField label="Largura do texto" unit="px" min={limits.contentWidthMin} max={limits.contentWidthMax} step={10}
        value={b.contentWidth} onChange={(v) => update('banner.contentWidth', v)} />
      <p className="ed-field__hint">
        O bloco ocupa exatamente a altura da tela abaixo do header (100vh). No celular, o texto usa a largura toda.
      </p>
    </>
  );
}
