import { Field, Segmented } from '../../ui/index.js';

/** Serviços › Bloco › Layout: colunas dos cards e alinhamento do título. */
export function ServicesLayoutPanel({ draft, update, limits }) {
  const s = draft.services;
  return (
    <>
      <Field label="Colunas de cards (desktop)" hint="No tablet são 2 colunas e no celular 1, para ficar legível.">
        {() => (
          <Segmented label="Colunas" value={String(s.columns)} onChange={(v) => update('services.columns', Number(v))}
            options={limits.columns.map((c) => ({ value: String(c), label: `${c} colunas` }))} />
        )}
      </Field>
      <Field label="Alinhamento do título">
        {() => (
          <Segmented label="Alinhamento do título" value={s.headAlign} onChange={(v) => update('services.headAlign', v)}
            options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
        )}
      </Field>
    </>
  );
}
