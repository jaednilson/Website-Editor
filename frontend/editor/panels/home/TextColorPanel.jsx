import { useId, useMemo, useState } from 'react';
import { ColorField } from '../../ui/index.js';
import { CoresPaleta } from '../../ui/CoresPaleta.jsx';
import { Status } from '../../ui/Status.jsx';
import { HeaderControls } from '../../ui/ControlTitle.jsx';
import { colorGroups } from '../../lib/colorGroups.js';
import { contrast, isDark, ratioText as fmtRatio } from '../../lib/color.js';
import { getIn } from '../../lib/path.js';

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Cores de um texto. No Mobile, uma cor vazia herda a escolha do Desktop.
 */
/** paletaNova: "## Paleta de Cores | Sem hover | Com Warning" (doc_biblioteca_estilos.md) — componentes Título/Subtítulo/Texto/Epígrafe (textColorChild). */
/** bgColor (opcional, 2026-12-20): o fundo real já calculado (ex.: fundo automático dos cards), no lugar de bgPath. */
/** autoInkOf (opcional, 2026-12-20): a cor do Automático quando não é a do texto, ex.: o número dos Números (destaque no fundo claro). */
export default function TextColorPanel({ draft, site, update, errors, path, bgPath, bgColor, label, device, paletaNova = false, autoInkOf = null }) {
  const mobile = device === 'mobile';
  const devicePath = `${path}.${mobile ? 'mobile' : 'desktop'}`;
  const value = getIn(draft, devicePath) ?? '';
  const desktopColor = getIn(draft, `${path}.desktop`);
  const bg = bgColor ?? (bgPath ? getIn(draft, bgPath) : undefined);
  // Mobile (2026-12-20): o fundo do celular é a Cor de Fundo Mobile (BlockBg colorMobile; vazio = a do Desktop).
  // <x>.background.color → <x>.background.colorMobile (Banner/Topo) · <x>.background → <x>.bg.colorMobile (blocos)
  const mobileBgPath = !bgPath ? null : /\.background\.color$/.test(bgPath) ? `${bgPath}Mobile`
    : /\.background$/.test(bgPath) ? bgPath.replace(/\.background$/, '.bg.colorMobile') : null;
  const bgMobile = mobile && mobileBgPath ? getIn(draft, mobileBgPath) : null;
  const ownMobileBg = HEX.test(bgMobile ?? '');
  const shownBg = ownMobileBg ? bgMobile : bg;
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => {
    const low = (c) => HEX.test(shownBg ?? '') && contrast(c, shownBg) < 3;
    return colorGroups(site).map((g) => ({ ...g, items: g.items.map((s) => ({ ...s, low: low(s.value) })) }));
  }, [logoImage, shownBg]); // eslint-disable-line react-hooks/exhaustive-deps
  const effective = value || (mobile ? desktopColor : '');
  const ratio = HEX.test(effective ?? '') && HEX.test(shownBg ?? '') ? contrast(effective, shownBg) : null;
  if (paletaNova) {
    // "Automático" (2026-12-20): a cor que o site usa — fundo escuro → colors.textDark, claro → colors.text
    // (color_is_dark() do PHP = isDark() do editor; .is-dark no bloco; site = rascunho inteiro → site.site.colors).
    // No celular o site continua escolhendo a tinta pelo fundo Desktop (.is-dark); o contraste é medido no fundo Mobile.
    const auto = !effective && HEX.test(bg ?? '') && HEX.test(shownBg ?? '');
    const autoInk = !auto ? null : autoInkOf ? autoInkOf(bg, site) : (isDark(bg) ? (site?.site?.colors?.textDark || '#ffffff') : (site?.site?.colors?.text || '#1b1f24'));
    const shownRatio = ratio ?? (HEX.test(autoInk ?? '') ? contrast(autoInk, shownBg) : null);
    // .edweb_status no rótulo (o texto é o que precisa de contraste) e o aviso em .edweb_wrap_info > .edweb_warning > strong
    const low = shownRatio !== null && shownRatio < 4.5;
    const ratioText = shownRatio === null ? '' : fmtRatio(shownRatio);
    const fromDesktop = mobile && !value && Boolean(desktopColor);
    const who = ratio === null && autoInk ? `Automático (${autoInk}): c` : fromDesktop ? `Cor do Desktop (${desktopColor}): c` : 'C';
    const where = ownMobileBg ? 'o fundo Mobile' : 'o fundo';
    const status = <Status tone={shownRatio === null ? '' : low ? 'low' : 'ok'}
      title={shownRatio === null ? '' : `${who}ontraste com ${where} ${ratioText} (${low ? 'abaixo do' : 'atende o'} mínimo de 4,5:1)`} />;
    return (
      <CoresPaleta key={devicePath} label={label} labelBefore={status} value={value} groups={groups}
        specials={[{ value: '', name: mobile ? 'Usar cor do Desktop' : 'Automático' }]} error={errors[devicePath]}
        automaticColor={mobile ? desktopColor : undefined} wrapInfo
        warning={low && (ratio === null
          ? <><strong>O Automático tem pouco contraste com {ownMobileBg ? 'o fundo Mobile' : 'este fundo'} ({ratioText}).</strong> {ownMobileBg ? 'No celular o site usa a cor de texto escolhida pelo fundo Desktop' : autoInkOf ? `O Automático usa ${autoInk}, abaixo de 4,5:1` : 'Nem o texto claro nem o escuro do site chegam a 4,5:1'}; escolha uma cor sem a bolinha laranja.</>
          : <><strong>{fromDesktop ? 'A cor do Desktop tem pouco' : 'Pouco'} contraste com {where} ({ratioText}).</strong> O ideal é 4,5:1 ou mais; prefira uma opção sem a bolinha laranja.</>)}
        onChange={(v) => update(devicePath, v)} />
    );
  }
  return (
    <>
      <ColorField key={devicePath} component="edweb_cores_nohover" label={label} value={value} groups={groups}
        specials={[{ value: '', name: mobile ? 'Usar cor do Desktop' : 'Automático' }]} error={errors[devicePath]}
        automaticColor={mobile ? desktopColor : undefined}
        onChange={(v) => update(devicePath, v)} />
      {ratio !== null && ratio < 4.5 && (
        <p className="ed-warning" role="status">
          Pouco contraste com o fundo ({fmtRatio(ratio)}). O ideal é 4,5:1 ou mais.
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
    id, label, Component: TextColorPanel, props: { path, label: `Cor de ${label.toLowerCase()}`, bgPath, paletaNova: true },
    errorPrefixesByDevice: { desktop: [`${path}.desktop`], mobile: [`${path}.mobile`] },
  };
}

/**
 * Cores de um texto em todos os itens de uma lista (cards, contatos...).
 * Padrão: "Todos os itens" (a cor vale para a lista inteira, numa alteração só); dá para escolher um item.
 */
/** itemLabel: rótulo do seletor de item (padrão "Item"; ex.: "Item pergunta" no Faq › Aparência).
 *  allOnly (2026-12-21): sem o seletor de item — a cor vale sempre para todos, com a paleta nova e o status (4,5:1). */
export function ListTextColorPanel({ listPath, field, bgPath, label, itemLabel = 'Item', allOnly = false, ...props }) {
  const items = getIn(props.draft, listPath) ?? [];
  const [selected, setSelected] = useState('all');
  const selectId = useId();
  if (!items.length) return <p className="edweb_hint">Adicione um item à lista.</p>;
  const index = allOnly || selected === 'all' ? 'all' : Math.min(selected, items.length - 1);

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
        <TextColorPanel {...props} draft={draft} update={update} path={`__all.textColors.${field}`} label={label} bgPath={bgPath} paletaNova={allOnly || props.paletaNova} />
      </>
    );
    if (allOnly) return panel;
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

/**
 * Faq › Advantage › Estilo › Personalização (2026-12-21): Cor de pergunta e Cor de resposta para todas as perguntas
 * (sem seletor de item), na ## Paleta de Cores | Sem hover | Com Warning, com status verde/vermelho (4,5:1) no fundo do bloco.
 */
export function FaqStylePanel(props) {
  return (
    <HeaderControls.Provider value="doc">
      <ListTextColorPanel {...props} allOnly listPath="faq.items" field="q" label="Cor de pergunta" bgPath="faq.background" />
      <ListTextColorPanel {...props} allOnly listPath="faq.items" field="a" label="Cor de resposta" bgPath="faq.background" />
    </HeaderControls.Provider>
  );
}
FaqStylePanel.deviceAware = true;

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
TextColorPanel.deviceAware = true;
