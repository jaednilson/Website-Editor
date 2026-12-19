import { useId, useMemo, useState } from 'react';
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
      <ColorField key={devicePath} component="edweb_cores_nohover" label={label} value={value} groups={groups}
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

/**
 * Cores de um texto em todos os itens de uma lista (cards, contatos...).
 * Padrão: "Todos os itens" (a cor vale para a lista inteira, numa alteração só); dá para escolher um item.
 */
/** itemLabel: rótulo do seletor de item (padrão "Item"; ex.: "Item pergunta" no Faq › Aparência). */
export function ListTextColorPanel({ listPath, field, bgPath, label, itemLabel = 'Item', ...props }) {
  const items = getIn(props.draft, listPath) ?? [];
  const [selected, setSelected] = useState('all');
  const selectId = useId();
  if (!items.length) return <p className="edweb_hint">Adicione um item à lista.</p>;
  const index = selected === 'all' ? 'all' : Math.min(selected, items.length - 1);

  let panel;
  if (index === 'all') {
    // Rascunho "virtual": mostra a cor comum a todos; ao mudar, grava em todos os itens de uma vez.
    const common = {};
    let mixed = false;
    for (const device of ['desktop', 'mobile']) {
      const values = items.map((it) => it.textColors?.[field]?.[device] ?? '');
      common[device] = values.every((v) => v === values[0]) ? values[0] : '';
      if (values.some((v) => v !== values[0])) mixed = true;
    }
    const draft = { ...props.draft, __all: { textColors: { [field]: common } } };
    const update = (path, value) => {
      if (!path.startsWith('__all.')) return props.update(path, value);
      const device = path.split('.').pop();
      props.update(listPath, items.map((it) => {
        const colors = { ...(it.textColors ?? {}) };
        const own = { ...(colors[field] ?? {}) };
        if (value) own[device] = value; else delete own[device];
        colors[field] = own;
        return { ...it, textColors: colors };
      }));
    };
    panel = (
      <>
        {mixed && <p className="ed-warning" role="status">Os itens estão com cores diferentes. Escolher uma cor aqui aplica a mesma em todos.</p>}
        <TextColorPanel {...props} draft={draft} update={update} path={`__all.textColors.${field}`} label={label} bgPath={bgPath} />
      </>
    );
  } else {
    panel = <TextColorPanel {...props} path={`${listPath}.${index}.textColors.${field}`} label={label} bgPath={bgPath} />;
  }

  return (
    <>
      {/* ## Input Select da biblioteca (docs/doc_biblioteca_estilos.md, 2026-12-17) */}
      <div className="edweb_input_select">
        <label className="edweb_rotulo" htmlFor={selectId}>{itemLabel}</label>
        <select className="edweb_select" id={selectId} value={index} onChange={(event) => setSelected(event.target.value === 'all' ? 'all' : Number(event.target.value))}>
          <option value="all">Todos os itens ({items.length})</option>
          {items.map((item, i) => (
            <option value={i} key={i}>{item.title || item.name || item.label || item.q || item.value || `Item ${i + 1}`}</option>
          ))}
        </select>
      </div>
      {panel}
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

/**
 * Faq › Perguntas › Estilo › Aparência (2026-12-17): Item pergunta + Cor de pergunta, Item resposta + Cor de resposta.
 * Biblioteca: ## Input Select (.edweb_input_select) e as cores do TextColorPanel.
 */
export function FaqLookPanel(props) {
  return (
    <>
      <ListTextColorPanel {...props} listPath="faq.items" field="q" label="Cor de pergunta" itemLabel="Item pergunta" />
      <ListTextColorPanel {...props} listPath="faq.items" field="a" label="Cor de resposta" itemLabel="Item resposta" />
    </>
  );
}
FaqLookPanel.deviceAware = true;

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
TextColorPanel.deviceAware = true;
