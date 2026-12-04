import { useMemo } from 'react';
import { ColorField, Field, Segmented } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';

/** Serviços › Bloco › Fundo. */
export function ServicesBackgroundPanel({ draft, site, update, errors }) {
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <ColorField label="Cor de fundo do bloco" value={draft.services.background} groups={groups}
      error={errors['services.background']}
      hint="A cor dos textos (clara ou escura) se ajusta sozinha para manter a leitura."
      onChange={(v) => update('services.background', v)} />
  );
}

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
