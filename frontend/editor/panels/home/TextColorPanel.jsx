import { useMemo, useState } from 'react';
import { ColorField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { contrast } from '../../lib/color.js';
import { getIn } from '../../lib/path.js';

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Cores de um texto. No Mobile, uma cor vazia herda a escolha do Desktop.
 */
export default function TextColorPanel({ draft, site, update, errors, path, bgPath, label, device }) {
  const mobile = device === 'mobile';
  const devicePath = `${path}.${mobile ? 'mobile' : 'desktop'}`;
  const value = getIn(draft, devicePath) ?? '';
  const desktopColor = getIn(draft, `${path}.desktop`);
  const bg = bgPath ? getIn(draft, bgPath) : undefined;
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => {
    const low = (c) => HEX.test(bg ?? '') && contrast(c, bg) < 3;
    return colorGroups(site).map((g) => ({ ...g, items: g.items.map((s) => ({ ...s, low: low(s.value) })) }));
  }, [logoImage, bg]); // eslint-disable-line react-hooks/exhaustive-deps
  const effective = value || (mobile ? desktopColor : '');
  const ratio = HEX.test(effective ?? '') && HEX.test(bg ?? '') ? contrast(effective, bg) : null;
  return (
    <>
      <ColorField key={devicePath} label={label} value={value} groups={groups}
        specials={[{ value: '', name: mobile ? 'Usar cor do Desktop' : 'Automático' }]} error={errors[devicePath]}
        automaticColor={mobile ? desktopColor : undefined}
        onChange={(v) => update(devicePath, v)} />
      {ratio !== null && ratio < 4.5 && (
        <p className="ed-warning" role="status">
          Pouco contraste com o fundo ({ratio.toFixed(1)}:1). O ideal é 4.5:1 ou mais.
        </p>
      )}
    </>
  );
}

export function textColorChild(textPath, label, bgPath) {
  const dot = textPath.lastIndexOf('.');
  const id = textPath.slice(dot + 1);
  const path = `${textPath.slice(0, dot)}.textColors.${id}`;
  return {
    id, label, Component: TextColorPanel, props: { path, label: `Cor de ${label.toLowerCase()}`, bgPath },
    errorPrefixesByDevice: { desktop: [`${path}.desktop`], mobile: [`${path}.mobile`] },
  };
}

function ListTextColorPanel({ listPath, field, bgPath, label, ...props }) {
  const items = getIn(props.draft, listPath) ?? [];
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, items.length - 1);
  if (index < 0) return <p className="ed-field__hint">Adicione um item à lista.</p>;
  return (
    <>
      <label className="ed-field">
        <span className="ed-field__label">Item</span>
        <select className="ed-select" value={index} onChange={(event) => setSelected(Number(event.target.value))}>
          {items.map((item, i) => (
            <option value={i} key={i}>{item.title || item.name || item.label || item.q || item.value || `Item ${i + 1}`}</option>
          ))}
        </select>
      </label>
      <TextColorPanel {...props} path={`${listPath}.${index}.textColors.${field}`} label={label} bgPath={bgPath} />
    </>
  );
}

export function listTextColorsTab(listPath, fields, bgPath) {
  const list = listPath.replaceAll('.', '\\.');
  return {
    id: 'colors', label: 'Cores',
    children: Object.entries(fields).map(([field, label]) => {
      const prefix = `^${list}\\.\\d+\\.textColors\\.${field}\\.`;
      return {
        id: field, label, Component: ListTextColorPanel,
        props: { listPath, field, label: `Cor de ${label.toLowerCase()}`, bgPath },
        errorPrefixesByDevice: {
          desktop: [new RegExp(`${prefix}desktop$`)],
          mobile: [new RegExp(`${prefix}mobile$`)],
        },
      };
    }),
  };
}
