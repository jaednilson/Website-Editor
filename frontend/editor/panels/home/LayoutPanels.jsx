import { Field, Segmented, SegmentedField } from '../../ui/index.js';

/**
 * Estilo › Layout de blocos em grade (serviços, projetos...): colunas no desktop e
 * alinhamento do título. block = chave do bloco no conteúdo ('services', 'projects').
 */
export function ColumnsLayoutPanel({ draft, update, limits, block, itemsName, columns = true }) {
  const b = draft[block];
  return (
    <>
      {columns && <SegmentedField label={`Colunas de ${itemsName} (desktop)`} groupLabel="Colunas" hint="No tablet são 2 colunas e no celular 1, para ficar legível."
        value={String(b.columns)} onChange={(v) => update(`${block}.columns`, Number(v))}
        options={limits.columns.map((c) => ({ value: String(c), label: `${c} colunas` }))} />}
      <SegmentedField label="Alinhamento do título" value={b.headAlign} onChange={(v) => update(`${block}.headAlign`, v)}
            options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
    </>
  );
}
