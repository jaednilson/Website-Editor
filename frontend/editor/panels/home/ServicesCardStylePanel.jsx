import { useMemo } from 'react';
import { ColorField, RangeField, Toggle } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';

/** Serviços › Cards › Estilo › Aparência: fundo, cantos e sombra dos cards. */
export default function ServicesCardStylePanel({ draft, site, update, errors, limits }) {
  const card = draft.services.card;
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <ColorField label="Fundo dos cards" value={card.bg} groups={groups} error={errors['services.card.bg']}
        specials={[{ value: '', name: 'Automático' }, { value: 'transparent', name: 'Transparente' }]}
        hint="Automático: branco em fundo claro, levemente translúcido em fundo escuro. O texto se ajusta sozinho."
        onChange={(v) => update('services.card.bg', v)} />
      <RangeField label="Arredondamento (border-radius)" unit="px" min={0} max={limits.cardRadiusMax}
        value={card.radius} onChange={(v) => update('services.card.radius', v)} />
      <Toggle label="Sombra nos cards" checked={card.shadow} onChange={(v) => update('services.card.shadow', v)} />
    </>
  );
}
