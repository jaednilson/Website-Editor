import { ControlTitle, HeaderToggleWrap, InfoWrap } from '../../ui/ControlTitle.jsx';
import { useEffect, useId, useMemo, useState } from 'react';
import { ColorField, CssField, RangeField, Segmented, SegmentedField } from '../../ui/index.js';
import { BorderEditor } from './BorderEditor.jsx';
import { CoresHover } from '../../ui/CoresHover.jsx';
import { contrast, ratioText } from '../../lib/color.js';
import { colorGroups, contrastStatus } from '../../lib/colorGroups.js';
import { Status, statusHint } from '../../ui/Status.jsx';
import { autoName, siteBrand } from '../../lib/brandColors.js';
import { getIn } from '../../lib/path.js';
import { NOT_FITTING_TEXT, useHeaderFits } from '../../lib/useHeaderFits.js';

const AUTOMATICO = { value: '', name: 'Automático' };
const MIN_TEXT_CONTRAST = 4.5; // WCAG AA (Acessibilidade no PageSpeed)

// Mesmos valores de ButtonStyle::TRANSFORMS no PHP.
// Peso do texto (2026-12-18): os pesos que o site baixa de cada fonte (HomeSchema::WEIGHTS)
const WEIGHTS = [
  { value: 400, label: 'Normal' },
  { value: 600, label: 'Seminegrito' },
  { value: 700, label: 'Negrito' },
  { value: 800, label: 'Extra' },
];
const TRANSFORMS = [
  { value: 'none', label: 'Como digitado' },
  { value: 'uppercase', label: 'MAIÚSCULAS' },
  { value: 'lowercase', label: 'minúsculas' },
  { value: 'capitalize', label: 'Primeira Letra' },
];
const SIZE_RANGE_CLASSES = {
  root: 'edweb_input_range',
  label: 'edweb_rotulo',
  range: 'edweb_range',
  hint: 'edweb_hint',
};
const BORDER_RANGE_CLASSES = {
  root: 'edweb_input_range',
  label: 'edweb_rotulo',
  range: 'edweb_range',
  hint: 'edweb_hint',
};
const SIZE_SEGMENTED_CLASSES = {
  bar: 'edweb_segmented',
  btn: 'edweb_segmented_btn',
};

/**
 * Painel padrão de estilo de botão (mesmos parâmetros para todo botão do site):
 * Normal | Hover (fundo, cor da fonte, 4 bordas), tamanho da fonte, largura e cantos.
 *
 *  path        caminho do estilo no rascunho (ex.: 'navStyle', 'ctaStyle')
 *  previewKey  mostra o hover só neste botão (.ed-preview-hover--<key> no <html>)
 *  colorsFor   (draft) => { normal: {bg, color}, hover: {bg, color} } — cores reais, para o aviso de contraste
 *  noun        como o botão é chamado nos textos ("os botões do menu", "o botão")
 *  css         { key, label } — CSS personalizado opcional dentro do painel
 *  extra       ({ groups }) => seções extras deste tipo de botão (opcional)
 *  fitCheck    botão do header: avisa quando o header não cabe em uma linha
 *  pair        novo formato (teste no Botão CTA, 2026-12-07): sem o seletor Normal | Hover;
 *              cores com Normal e Hover lado a lado. O hover é conferido passando o mouse
 *              no botão do site (o editor não força mais o hover). Cor de fundo e Cor da fonte com Normal | Hover;
 *              Borda só Normal, por enquanto. section: 'colors' | 'borders' | 'size' (uma por aba filha).
 *  coresHover  (com pair) Cor de fundo no componente .edweb_cores_hover (docs/doc_estilos.md); hoje só no Menu.
 *  paletaNova  (com pair) só as Cores no formato do Menu (paleta nova: Cor da fonte "Com Warning" + Cor de fundo "Sem Warning"),
 *              sem as regras de Bordas do Menu; hoje no Botão CTA (2026-12-20).
 *  deviceBorders  Borda (Normal) e Cantos com versão Mobile em <path>.mobile (só o que o Mobile mudou); hoje só no Menu.
 */
export default function ButtonStylePanel({ draft, site, update, errors, limits, path, previewKey, colorsFor, noun, css, extra, weight = false, fitCheck = false, pair = false, headerPalette = false, coresHover = false, paletaNova = false, backgroundCoresHover = false, colorFontFirst = false, section = 'colors', deviceBorders = false, device = 'desktop' }) {
  const [state, setState] = useState('normal');
  const fixedWidthId = useId();
  const style = getIn(draft, path);
  const s = style[state];
  const statePath = `${path}.${state}`;
  // Mobile (deviceBorders): lê o valor efetivo (Mobile ou, se não mudou, o Desktop) e grava em <path>.mobile.
  const mobileBorders = deviceBorders && device === 'mobile';
  const bordersOf = mobileBorders ? (style.mobile?.normal?.border ?? s.border) : s.border;
  const bordersPath = mobileBorders ? `${path}.mobile.normal.border` : `${statePath}.border`;
  const radius = mobileBorders ? (style.mobile?.radius ?? style.radius) : style.radius;
  const radiusPath = mobileBorders ? `${path}.mobile.radius` : `${path}.radius`;

  // Mostra o estado hover no botão real enquanto ele é editado.
  useEffect(() => {
    const cls = `ed-preview-hover--${previewKey}`;
    document.documentElement.classList.toggle(cls, state === 'hover');
    return () => document.documentElement.classList.remove(cls);
  }, [state, previewKey]);

  // Cores do logotipo (do header) + cores da marca, em qualquer componente.
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => colorGroups(site), [logoImage]); // eslint-disable-line react-hooks/exhaustive-deps

  const eff = colorsFor(draft)[state];
  const ratio = contrast(eff.bg, eff.color);
  const brand = siteBrand(site);
  const auto = autoName(brand, state === 'hover');
  const usesAuto = s.bg === '' || s.color === '' || (pair && style.hover.bg === '');
  const colors = colorsFor(draft);
  const ratioHover = contrast(colors.hover.bg, colors.hover.color);
  const fixedWidth = style.width > 0;
  const fits = useHeaderFits();


  const contrastNote = pair ? (
    <p className={Math.min(ratio, ratioHover) < MIN_TEXT_CONTRAST ? 'ed-warning' : 'ed-ok'} role="status">
      Contraste texto/fundo: Normal {ratioText(ratio)} · Hover {ratioText(ratioHover)}{' '}
      {Math.min(ratio, ratioHover) < MIN_TEXT_CONTRAST ? '— difícil de ler; o Google reduz a nota de Acessibilidade (mínimo 4.5:1).' : '— boa leitura.'}
    </p>
  ) : (
    <p className={ratio < MIN_TEXT_CONTRAST ? 'ed-warning' : 'ed-ok'} role="status">
      Contraste texto/fundo: {ratioText(ratio)}{' '}
      {ratio < MIN_TEXT_CONTRAST ? '— difícil de ler; o Google reduz a nota de Acessibilidade (mínimo 4.5:1).' : '— boa leitura.'}
    </p>
  );

  // Normal e Hover lado a lado (formato pair).
  const pairField = (label, key, specials) => (
    <div className="ed-field">
      <span className="ed-field__label">{backgroundCoresHover && key === 'color' && inkStatus}{label}</span>
      <div className="ed-color-pair">
        {['normal', 'hover'].map((st) => (
          <ColorField headerPalette={headerPalette} key={st} label={st === 'normal' ? 'Normal' : 'Hover'} value={style[st][key]} groups={groups}
            error={errors[`${path}.${st}.${key}`]} specials={specials(autoName(backgroundCoresHover ? { fromLogo: false } : brand, st === 'hover'))}
            onChange={(v) => update(`${path}.${st}.${key}`, v)} />
        ))}
      </div>
    </div>
  );

  // Normal e Hover no componente .edweb_cores_hover; só "Automático" (sem "Padrão" nem "(cor da logo)").
  // ink (só na Cor da fonte): contraste por estado → .edweb_hint--low na largura toda, um por estado que reprova.
  const coresHoverField = (label, key, specials, { labelBefore = null, ink = null } = {}) => (
    <CoresHover headerPalette={headerPalette} label={label} groups={groups} specials={specials} labelBefore={labelBefore}
      hints={ink ? ['normal', 'hover'].filter((st) => statusHint(ink[st])).map((st) => ({
        key: st, tone: 'low', text: `${st === 'normal' ? 'Normal' : 'Hover'}: ${ink[st].hint}`,
      })) : []}
      states={['normal', 'hover'].map((st) => ({
        key: st, label: st === 'normal' ? 'Normal' : 'Hover', value: style[st][key], error: errors[`${path}.${st}.${key}`],
        onChange: (v) => update(`${path}.${st}.${key}`, v),
      }))} />
  );
  // Contraste da Cor da fonte (4,5:1, PageSpeed), só avisa: uma bolinha .edweb_status no rótulo,
  // vermelha se o Normal ou o Hover reprovar.
  const ink = {
    normal: contrastStatus(colors.normal.color, colors.normal.bg),
    hover: contrastStatus(colors.hover.color, colors.hover.bg),
  };
  const inkLow = ink.normal.tone === 'low' || ink.hover.tone === 'low';
  const inkStatus = (
    <Status tone={inkLow ? 'low' : ink.normal.tone && ink.hover.tone ? 'ok' : ''}
      title={`Normal: ${ink.normal.hint} Hover: ${ink.hover.hint}`} />
  );

  const brandHint = brand.fromLogo && usesAuto && (
    <p className="ed-field__hint ed-brand-hint">
      <span className="ed-brand-hint__dot" style={{ background: brand.main }} aria-hidden="true" />
      “{auto}” segue as cores do logotipo ({brand.main}). Trocou a logo? Este botão acompanha sozinho.
    </p>
  );

  const pairColors = [
    { label: 'Cor de fundo', key: 'bg', specials: (a) => [{ value: '', name: a }, { value: 'transparent', name: 'Transparente' }] },
    { label: 'Cor da fonte', key: 'color', specials: (a) => [{ value: '', name: a }] },
  ];
  if (colorFontFirst) pairColors.reverse();

  const colorsSection = pair ? (
    <>
      {(coresHover || paletaNova) ? (
        <>
          {/* Header › Menu › Estilo › Cores (2026-12-20): paleta nova (doc_biblioteca_estilos.md).
              Cor da fonte = "Com hover | Com Warning": .edweb_cores_hover_warning, bolinha .edweb_status no rótulo
              (a fonte é o texto), .edweb_wrap_info > .edweb_hint + .edweb_warning > strong (um por estado que reprova 4,5:1).
              Cor de fundo = "Com hover | Sem Warning". Botões: 1 = "Automático"; 2 = "Auto" + "Transparente" (o CoresPaleta troca). */}
          <CoresHover groupedPalette wrapInfo label="Cor da fonte" groups={groups} specials={[AUTOMATICO]} labelBefore={inkStatus}
            hints={[{ key: 'hover', text: `Para ver o Hover, passe o mouse sobre ${noun.toLowerCase()} no site.` }]}
            warnings={['normal', 'hover'].filter((st) => ink[st].tone === 'low').map((st) => (
              <p key={st} className="edweb_warning" role="status"><strong>{st === 'normal' ? 'Normal' : 'Hover'}</strong> — {ink[st].hint}</p>
            ))}
            states={['normal', 'hover'].map((st) => ({
              key: st, label: st === 'normal' ? 'Normal' : 'Hover', value: style[st].color, error: errors[`${path}.${st}.color`],
              onChange: (v) => update(`${path}.${st}.color`, v),
            }))} />
          <CoresHover groupedPalette label="Cor de fundo" groups={groups} specials={[AUTOMATICO, { value: 'transparent', name: 'Transparente' }]}
            states={['normal', 'hover'].map((st) => ({
              key: st, label: st === 'normal' ? 'Normal' : 'Hover', value: style[st].bg, error: errors[`${path}.${st}.bg`],
              onChange: (v) => update(`${path}.${st}.bg`, v),
            }))} />
        </>
      ) : (
        pairColors.map(({ label, key, specials: getSpecials }) => (
          backgroundCoresHover && key === 'bg'
            ? coresHoverField(label, key, getSpecials(AUTOMATICO.name))
            : pairField(label, key, getSpecials)
        ))
      )}
      {/* Com coresHover ou paletaNova, esta dica fica no .edweb_wrap_info da Cor da fonte */}
      {!(coresHover || paletaNova) && <p className="ed-field__hint">Para ver o Hover, passe o mouse sobre {noun.toLowerCase()} no site.</p>}
      {brandHint}
      {/* Com .edweb_cores_hover, o contraste fica na bolinha .edweb_status da Cor da fonte */}
      {!(coresHover || paletaNova) && contrastNote}
    </>
  ) : (
    <>
      <SegmentedField label="Estado do botão" value={state} onChange={setState}
        options={[{ value: 'normal', label: 'Normal' }, { value: 'hover', label: 'Hover (mouse em cima)' }]}
        hint={state === 'hover' ? `${noun} no header está mostrando o estado hover para você ver o resultado.` : undefined} />
      <ColorField label="Fundo" value={s.bg} groups={groups} error={errors[`${statePath}.bg`]}
        specials={[{ value: '', name: auto }, { value: 'transparent', name: 'Transparente' }]}
        onChange={(v) => update(`${statePath}.bg`, v)} />
      <ColorField label="Cor da fonte" value={s.color} groups={groups} error={errors[`${statePath}.color`]}
        specials={[{ value: '', name: auto }]}
        onChange={(v) => update(`${statePath}.color`, v)} />
      {brandHint}
      {contrastNote}
    </>
  );

  // Borda como no Botão CTA do header (chave + cor da linha): header e Botão CTA de bloco (paletaNova)
  const ctaBorder = path === 'ctaStyle' || paletaNova;
  const borderBlock = (
    <>
      {/* Menu (coresHover): o título "Borda" fica na chave .edweb_toggle_switch do BorderEditor */}
      {!ctaBorder && !(pair && coresHover) && <ControlTitle><div className="edweb_rotulo">{pair ? 'Borda' : `Bordas (${state === 'hover' ? 'hover' : 'normal'})`}</div></ControlTitle>}
      <BorderEditor key={`${state}-${mobileBorders ? 'm' : 'd'}`} value={bordersOf} onChange={(b) => update(bordersPath, b)}
        lineColor={ctaBorder}
        title={ctaBorder || (pair && coresHover) ? 'Borda' : null}
        hint="Se a borda do hover for diferente, o espaçamento interno compensa e o botão não muda de tamanho." />
    </>
  );

  const textBlock = (
    <>
      <RangeField classes={SIZE_RANGE_CLASSES} label="Tamanho da fonte" unit="px" min={limits.btnFontMin} max={limits.btnFontMax}
        value={style.fontSize} onChange={(v) => update(`${path}.fontSize`, v)} />
      {style.fontSize < 14 && (
        <p className="ed-warning" role="status">
          Fonte pequena: difícil de ler no celular. Abaixo de 12 px o Google marca o texto como ilegível (nota de SEO).
        </p>
      )}
      {/* ## Botoes Segmentados: peso do texto (por enquanto só no Header › Menu) */}
      {weight && (
        <div className="edweb_botoes_segmentados edweb-control">
          <ControlTitle><span className="edweb_rotulo">Peso do texto</span></ControlTitle>
          <Segmented label="Peso do texto" value={style.weight ?? 400} onChange={(v) => update(`${path}.weight`, v)}
            options={WEIGHTS} classes={SIZE_SEGMENTED_CLASSES} />
          <InfoWrap><p className="edweb_hint">Do mais fino (Normal) ao mais grosso (Extra). Vale para todos os botões do menu.</p></InfoWrap>
        </div>
      )}
      <div className="edweb_botoes_segmentados edweb-control">
        <ControlTitle><span className="edweb_rotulo">Maiúsculas e minúsculas</span></ControlTitle>
        <Segmented label="Maiúsculas e minúsculas" value={style.transform}
          onChange={(v) => update(`${path}.transform`, v)}
          options={TRANSFORMS}
          classes={SIZE_SEGMENTED_CLASSES} />
        <InfoWrap><p className="edweb_hint">
          {style.transform === 'capitalize'
            ? 'Deixa maiúscula a primeira letra de cada palavra (não diminui letras já digitadas em maiúscula).'
            : 'Muda só a aparência: o texto continua salvo como foi digitado.'}
        </p></InfoWrap>
      </div>
    </>
  );

  const widthBlock = (
    <>
      <div className="edweb_toggle_switch edweb-control">
        <ControlTitle><div className="edweb_rotulo">Largura</div></ControlTitle>
        <HeaderToggleWrap>
          <input id={fixedWidthId} className="edweb_input_switch" type="checkbox" role="switch" checked={fixedWidth}
            onChange={(e) => update(`${path}.width`, e.target.checked ? Math.max(limits.btnWidthMin, 120) : 0)} />
          <label className="edweb_label" htmlFor={fixedWidthId}>Largura fixa</label>
        </HeaderToggleWrap>
        {!fixedWidth && <InfoWrap><p className="edweb_hint">Automática: a largura acompanha o texto.</p></InfoWrap>}
      </div>
      {fixedWidth && (
        <RangeField classes={SIZE_RANGE_CLASSES} label="Largura mínima" unit="px" min={limits.btnWidthMin} max={limits.btnWidthMax}
          value={style.width} onChange={(v) => update(`${path}.width`, v)}
          hint="Texto centralizado. Se o texto for maior que a largura, o botão cresce para não cortar." />
      )}
    </>
  );

  const cornersBlock = (
    <>
      <RangeField classes={BORDER_RANGE_CLASSES} label="Cantos" unit="px" min={0} max={40}
        value={radius} onChange={(v) => update(radiusPath, v)} />
    </>
  );

  const fitWarning = fitCheck && !fits && <p className="ed-warning" role="status">{NOT_FITTING_TEXT}</p>;

  // Formato pair: uma seção por aba filha (Cores | Bordas | Largura e Texto).
  if (pair) {
    if (section === 'borders') {
      const current = mobileBorders ? { ...draft.navCurrent, ...(draft.navCurrent?.mobile ?? {}) } : draft.navCurrent;
      const pageBorderOn = !(pair && coresHover) || (current?.width ?? 0) > 0;
      return <>{borderBlock}{extra?.({ groups })}{pageBorderOn ? cornersBlock : null}</>;
    }
    if (section === 'size') return <>{fitWarning}{widthBlock}{textBlock}</>;
    return colorsSection;
  }

  return (
    <>
      {colorsSection}
      {borderBlock}

      {/* Seções específicas de um tipo de botão (ex.: destaque da página atual no menu). */}
      {extra?.({ groups })}

      {fitWarning}
      {textBlock}
      {widthBlock}
      {cornersBlock}

      {css && (
        <>
          <h3 className="ed-subtitle">{css.title}</h3>
          <CssField selector={css.label} value={draft.css[css.key]} error={errors[`css.${css.key}`]}
            onChange={(v) => update(`css.${css.key}`, v)} />
        </>
      )}
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
ButtonStylePanel.deviceAware = true;
