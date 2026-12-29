/**
 * .container-element (1 por bloco): agrupa Título, Subtítulo e Botão na ordem escolhida.
 * Dados em <página>.blocks.container.<bloco> = { members, position, positionMobile?, align, css, model }
 * (mesmo formato de App\Content\ContainerElement no PHP). Sempre gravado como objeto inteiro:
 * o PHP manda {} vazio como [] e um caminho aninhado não funcionaria.
 */
import { CssField, Field, Segmented, SegmentedField } from '../ui/index.js';
import { getIn } from '../lib/path.js';
import { BannerImagePositionPanel } from './home/BannerImagePanel.jsx';
import { PosicaoTexto } from '../ui/PosicaoTexto.jsx';
import { blockGlobals } from './globals.js';

export const CEL_NAMES = { title: 'Título', subtitle: 'Subtítulo', text: 'Subtítulo', nav: 'Navegação', stats: 'Números', button: 'Botão', info: 'Contatos', relImage: 'Imagem relativa', eyebrow: 'Epígrafe' };
/** Blocos com o Container do Banner (área + Posicionamento 5 × 3 + Mobile): Banner, Sobre, Topo da página e Footer ('contact'). */
export const BANNER_CEL = ['banner', 'about', 'hero', 'contact'];
const EMPTY = { members: [], position: { x: 0, y: 25 }, align: 'left', css: '', model: null, gap: null, gapMobile: null, imgCol: null, marginX: 0, marginY: 0, marginXMobile: null, marginYMobile: null,
  modelMobile: null, imgColMobile: null, cssMobile: '' };

/** Container do bloco (sempre um objeto completo) + gravador. */
export function useContainer(draft, update, block) {
  const raw = getIn(draft, 'blocks.container');
  const all = raw && !Array.isArray(raw) ? raw : {};
  const cel = { ...EMPTY, ...(all[block] ?? {}) };
  const save = (patch) => update('blocks.container', { ...all, [block]: { ...cel, ...patch } });
  return [cel, save];
}

/** Alinhamento de Texto (dos elementos dentro do container): no Banner fica logo abaixo da Posição. */
// doc: Banner › Container › Posição (2026-12-20) segue o doc_biblioteca_estilos.md — "Botoes Segmentados"
// (.edweb_title > .edweb_rotulo) e "Texto ajuda" (.edweb_wrap_info > .edweb_hint). Os outros blocos seguem como antes.
function TextAlign({ cel, save, mobile = false, doc = false }) {
  // Mobile independente (alignMobile); sem valor próprio, mostra e segue o do Desktop
  const value = mobile ? (cel.alignMobile ?? cel.align) : cel.align;
  const rotulo = <span className="edweb_rotulo">Alinhamento de Texto{mobile ? ' (Mobile)' : ''}</span>;
  const hint = mobile && (
    <p className="edweb_hint">
      {cel.alignMobile ? 'Alinhamento próprio do celular.' : 'Segue o Desktop até você escolher um alinhamento para o celular.'}
    </p>
  );
  return (
    <div className="edweb_botoes_segmentados edweb-control">
      {doc ? <div className="edweb_title">{rotulo}</div> : rotulo}
      <Segmented label="Alinhamento de Texto" value={value} onChange={(align) => save(mobile ? { alignMobile: align } : { align })}
        classes={{ bar: 'edweb_segmented', btn: 'edweb_segmented_btn' }}
        options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
      {hint && (doc ? <div className="edweb_wrap_info">{hint}</div> : hint)}
    </div>
  );
}

/**
 * Banner › Container › Posição: .edweb_preview_position, grade 5 × 3 (prévia 1200 × 675, como a Imagem do Banner).
 * O site põe o container em left: x% / top: y% da área (App\Content\ContainerElement): colunas 0/25/50/75/100,
 * linhas topo/meio/base. Grava {x, y, ax, ay}; posições antigas (grade 3 × 3) continuam marcadas pelo encaixe efetivo.
 */
const CEL_COLS = [[0, 'start', 'à esquerda'], [25, 'center', '2ª coluna'], [50, 'center', 'no centro'], [75, 'center', '4ª coluna'], [100, 'end', 'à direita']];
const CEL_ROWS = [[0, 'start', 'Em cima'], [50, 'center', 'No meio'], [100, 'end', 'Embaixo']];
const CEL_POINTS = CEL_ROWS.flatMap(([y, ay, row], r) => CEL_COLS.map(([x, ax, col], c) => ({
  key: `${r + 1}-${c + 1}`, name: `${row}, ${col}`, pos: { x, y, ax, ay }, style: { '--col': c, '--row': r },
})));
const CEL_POSITIONS = CEL_POINTS.map((p) => [p.key, p.name, p.style]);

/** Encaixe efetivo (o mesmo de ContainerElement::anchors no PHP): [horizontal 0–100, vertical 0/50/100]. */
function effective(pos) {
  const ax = pos.ax ?? (pos.x <= 30 ? 'start' : pos.x >= 70 ? 'end' : 'center');
  const ay = pos.ay ?? (pos.y <= 30 ? 'start' : pos.y >= 70 ? 'end' : 'center');
  return [ax === 'start' ? 0 : ax === 'end' ? 100 : pos.x, ay === 'start' ? 0 : ay === 'end' ? 100 : 50];
}

function BannerContainerPoints({ position, onPick, hint, wrapInfo = false, label = 'Posição do container' }) {
  const [hx, vy] = position ? effective(position) : [null, null];
  const value = CEL_POINTS.find((p) => p.pos.x === hx && p.pos.y === vy)?.key ?? null;
  return <PosicaoTexto component="edweb_preview_position" points="grid" largePoints size={[1200, 675]}
    label={label} positions={CEL_POSITIONS} value={value} hint={hint} wrapInfo={wrapInfo} titled={wrapInfo}
    onChange={(key) => onPick(CEL_POINTS.find((p) => p.key === key).pos)} />;
}

/** Sem Margem vertical/horizontal (2026-12-15, todo Container): o Container fica a 0 px na posição escolhida. */
/** hint: dica própria da grade (Nossa história, 2026-12-15: área do bloco inteiro). */
export function ContainerPositionPanel({ draft, update, block, grid, withAlign = false, hint = null }) {
  const [cel, save] = useContainer(draft, update, block);
  const doc = block === 'banner';
  return (
    <>
      {/* Banner: .edweb_preview_position com a dica (.edweb_hint) dentro (no Banner, em .edweb_wrap_info) */}
      {BANNER_CEL.includes(block)
        ? <BannerContainerPoints position={cel.position} onPick={(position) => save({ position })} wrapInfo={doc}
            hint="Posição no Desktop. Use o ícone Mobile para definir outro encaixe no celular." />
        : !grid ? (
          // Demais .site-block (2026-12-14): o mesmo .edweb_preview_position do Sobre; no site, linha acima/abaixo do conteúdo
          <BannerContainerPoints position={cel.position} onPick={(position) => save({ position })}
            hint={hint ?? 'Linhas de cima e do meio: o container fica acima do conteúdo do bloco; linha de baixo: abaixo. A coluna define onde ele fica na largura. Use o ícone Mobile para o alinhamento no celular.'} />
        ) : (
          <>
            <BannerImagePositionPanel grid={grid} noun="do container" value={cel.position} onPick={(position) => save({ position })} />
            <p className="ed-field__hint">Linha de cima: o container fica acima do conteúdo do bloco; linha de baixo: abaixo. A coluna define onde ele fica na largura. No celular ele volta ao fluxo normal.</p>
          </>
        )}
      {withAlign && <TextAlign cel={cel} save={save} doc={doc} />}
      {/* Sobre: a margem (blocks.box.about) foi para Estilo › Layout (2026-12-12) */}
    </>
  );
}

const MOBILE_COLUMNS = [['left', 'esquerda'], ['center', 'centro'], ['right', 'direita']];
const MOBILE_ROWS = [['top', 'Topo'], ['middle', 'Meio'], ['bottom', 'Base']];
/** Pontos do .edweb_preview_position do celular: chave "<y>-<x>" (ex.: "top-left"), nome e { --col, --row }. */
const MOBILE_POSITIONS = MOBILE_ROWS.flatMap(([y, row], r) => MOBILE_COLUMNS.map(([x, column], c) => (
  [`${y}-${x}`, `${row}, ${column}`, { '--col': c, '--row': r }]
)));

/** Container (Banner) › Posição, no modo Mobile. */
export function ContainerMobilePositionPanel({ draft, update, block, withAlign = false, where = 'do Banner' }) {
  const [cel, save] = useContainer(draft, update, block);
  const position = cel.positionMobile ?? null;

  // Banner (2026-12-20): doc_biblioteca_estilos.md — a grade do celular é o .edweb_preview_position (como no Desktop),
  // 3 × 3 numa prévia de celular (data-points="grid-mobile"), com a dica em .edweb_wrap_info > .edweb_hint;
  // "Automático" logo abaixo, em .edweb_buttons > .edweb_btn > .edweb_texto (como o "Igual ao Desktop" dos outros blocos).
  if (block === 'banner') {
    return (
      <>
        <PosicaoTexto component="edweb_preview_position" points="grid-mobile" size={[9, 16]} label="Posição do container no celular"
          positions={MOBILE_POSITIONS} value={position ? `${position.y}-${position.x}` : null} wrapInfo titled
          hint={`Escolha onde o container fica no espaço livre ${where} em telas de até 767 px.`}
          onChange={(key) => { const [y, x] = key.split('-'); save({ positionMobile: { x, y } }); }} />
        <div className="edweb_buttons">
          <button type="button" className={`edweb_btn${position === null ? ' is-active' : ''}`} aria-pressed={position === null}
            onClick={() => { if (position !== null) save({ positionMobile: null }); }}>
            <span className="edweb_texto">Automático</span>
          </button>
        </div>
        {withAlign && <TextAlign cel={cel} save={save} mobile doc />}
      </>
    );
  }

  return (
    <>
    <Field label="Posição do container no celular" hint={`Escolha onde o container fica no espaço livre ${where} em telas de até 767 px.`}>
      {({ id, 'aria-describedby': hintId }) => (
        <>
          <div className="ed-row">
            <button type="button" className="ed-chip" aria-pressed={position === null}
              onClick={() => { if (position !== null) save({ positionMobile: null }); }}>Automático</button>
          </div>
          <div className="ed-banner-positions ed-container-mobile-positions" role="radiogroup"
            aria-label="Posicionamento no Banner" aria-describedby={hintId}>
            {MOBILE_ROWS.flatMap(([y, row]) => MOBILE_COLUMNS.map(([x, column]) => {
              const selected = position?.x === x && position?.y === y;
              const label = `${row}, ${column}`;
              return (
                <label key={`${x}-${y}`} title={label} className={`ed-banner-positions__cell${selected ? ' is-active' : ''}`}>
                  <input id={x === 'left' && y === 'top' ? id : undefined} type="radio" name={id}
                    checked={selected} aria-label={label} className="sr-only"
                    onChange={() => save({ positionMobile: { x, y } })} />
                  <span aria-hidden="true" />
                </label>
              );
            }))}
          </div>
        </>
      )}
    </Field>
    {withAlign && <TextAlign cel={cel} save={save} mobile />}
    </>
  );
}

/** Container › Posição no Mobile dos demais .site-block: posição própria do celular (2026-12-15; null = a do Desktop), Alinhamento de Texto (Mobile). */
export function ContainerMobileAlignPanel({ draft, update, block, hint = null }) {
  const [cel, save] = useContainer(draft, update, block);
  const own = cel.positionMobile ?? null;
  return (
    <>
      <BannerContainerPoints position={own ?? cel.position} onPick={(positionMobile) => save({ positionMobile })}
        hint={own ? (hint ?? 'Posição própria do celular: linhas de cima e do meio = acima do conteúdo; de baixo = abaixo. A coluna define o lado.') : 'Segue a posição do Desktop até você escolher outra para o celular.'} />
      {own && (
        <div className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => save({ positionMobile: null })}>
            <span className="edweb_texto">Igual ao Desktop</span>
          </button>
        </div>
      )}
      <TextAlign cel={cel} save={save} mobile />
    </>
  );
}

/** Container › Alinhamento: alinhamento interno (dos elementos dentro do container). */
export function ContainerAlignPanel({ draft, update, block }) {
  const [cel, save] = useContainer(draft, update, block);
  return (
    <SegmentedField label="Alinhamento dentro do container" groupLabel="Alinhamento" value={cel.align} onChange={(align) => save({ align })}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
  );
}

/** Container › Estilo › CSS personalizado. */
export function ContainerCssPanel({ draft, update, errors, block, device }) {
  const [cel, save] = useContainer(draft, update, block);
  // Mobile (2026-12-15): CSS só do celular, somado ao do Desktop
  if (device === 'mobile') {
    return (
      <CssField selector="no container (só no celular)" value={cel.cssMobile ?? ''} error={errors[`blocks.container.${block}.cssMobile`]}
        note="Vale só no celular, somado ao CSS do Desktop (o que estiver aqui vence)."
        onChange={(cssMobile) => save({ cssMobile })} />
    );
  }
  return <CssField selector="no container" value={cel.css} error={errors[`blocks.container.${block}.css`]} onChange={(css) => save({ css })} />;
}

/**
 * Container › Modelos (2026-12-15; App\Content\ContainerElement::MODELS). Escolher um modelo monta tudo:
 * liga a Epígrafe, o Título, o Subtítulo e a Imagem relativa, coloca Epígrafe, Título, Subtítulo, Botão CTA e
 * Imagem relativa dentro do Container (os outros membros que já estavam continuam, antes do Botão) e muda o layout.
 * Só se escolhe o design (2026-12-15, todo Container): sem Largura da coluna, Espaço entre imagem e texto e "Sem modelo";
 * o espaço é fixo (20 px) e a coluna da imagem tem o tamanho do img_container.
 * comp: componente do bloco (o registro dos globais diz o que o bloco tem).
 */
export const CONTAINER_MODELS = [
  { id: 'text-image', name: 'Texto | Imagem', desc: 'Texto à esquerda, imagem à direita.', imgAlign: 'right', align: 'left' },
  { id: 'image-text', name: 'Imagem | Texto', desc: 'Imagem à esquerda, texto à direita.', imgAlign: 'left', align: 'left' },
  { id: 'image-top', name: 'Imagem em cima', desc: 'Imagem centralizada acima do texto.', imgAlign: 'center', align: 'center' },
  { id: 'text-top', name: 'Texto em cima', desc: 'Texto centralizado, imagem logo abaixo.', imgAlign: 'center', align: 'center' },
];

/** Miniatura do modelo: barras = texto (epígrafe, título, subtítulo), bloco cheio = imagem. */
function ModelThumb({ id }) {
  const text = (
    <span className="ed-celmodel__text" key="t">
      <i className="ed-celmodel__eb" /><i className="ed-celmodel__title" /><i className="ed-celmodel__sub" /><i className="ed-celmodel__sub ed-celmodel__sub--short" />
    </span>
  );
  const img = <span className="ed-celmodel__img" key="i" />;
  const parts = id === 'image-text' || id === 'image-top' ? [img, text] : [text, img];
  return <span className={`ed-model__preview ed-celmodel ed-celmodel--${id}`} aria-hidden="true">{parts}</span>;
}

export function ContainerModelsPanel({ draft, update, block, comp, device }) {
  const [cel, save] = useContainer(draft, update, block);
  const mobile = device === 'mobile';
  const g = blockGlobals(comp, block) ?? {};
  const b = draft[block] ?? {};
  const apply = (m) => {
    if (mobile && m === null) {
      save({ modelMobile: null }); // Igual ao Desktop
      return;
    }
    const sub = g.subtitle ? (g.subtitle.field === 'text' ? 'text' : 'subtitle') : null;
    const textMembers = [g.eyebrow && 'eyebrow', g.title && 'title', sub].filter(Boolean);
    const known = new Set([...textMembers, 'button', 'relImage']);
    const others = (cel.members ?? []).filter((x) => !known.has(x));
    const members = [...textMembers, ...others, ...(g.button ? ['button'] : []), ...(g.relImage ? ['relImage'] : [])];
    // Liga os elementos do modelo (o texto da Epígrafe, se vazio, ganha um exemplo para editar)
    if (g.eyebrow) {
      if (!b.eyebrow) update(`${block}.eyebrow`, 'Epígrafe');
      update(`${block}.eyebrowVisible`, true);
    }
    if (g.title && g.title.tag !== 'h1') update(`${block}.titleVisible`, true);
    if (g.subtitle) update(`${block}.${g.subtitle.field}Visible`, true);
    if (g.relImage) {
      if (mobile) {
        update(`${block}.relImageMobile`, true);
        update(`${block}.relImageAlignMobile`, m.imgAlign);
      } else {
        update(`${block}.relImageVisible`, true);
        update(`${block}.relImageMobile`, true);
        update(`${block}.relImageAlign`, m.imgAlign);
        update(`${block}.relImageAlignMobile`, null);
      }
    }
    save(mobile ? { members, modelMobile: m.id, alignMobile: m.align } : { members, model: m.id, align: m.align, alignMobile: null });
  };
  const current = mobile ? cel.modelMobile ?? null : cel.model ?? null;
  return (
    <>
      {mobile && (
        <div className="edweb_buttons">
          <button type="button" className={`edweb_btn${current === null ? ' is-active' : ''}`} aria-pressed={current === null} onClick={() => apply(null)}>
            <span className="edweb_texto">Igual ao Desktop</span>
          </button>
        </div>
      )}
      <div className="ed-models ed-models--grid" role="radiogroup" aria-label="Modelo do Container">
        {CONTAINER_MODELS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={current === m.id}
            className={`ed-model${current === m.id ? ' is-active' : ''}`} onClick={() => apply(m)}>
            <ModelThumb id={m.id} />
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
      <p className="edweb_hint">Escolha o design. Tamanho, Aspecto e foto: na janela da Imagem relativa.</p>
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
ContainerCssPanel.deviceAware = true;
ContainerModelsPanel.deviceAware = true;

/* ── Posição e Alinhamento de Texto dos elementos FORA do Container (2026-12-20) ─────────────────────────────
 * Epígrafe, Título, Subtítulo, Números e Botão CTA: a mesma escolha do "Posição do container" e o mesmo "Alinhamento
 * de Texto", gravados em blocks.container.<bloco>.solo.<membro> = {position, positionMobile, align, alignMobile}
 * (App\Content\ContainerElement::normalizeSolo). Sem posição = no fluxo do bloco (como sempre). Com posição, o
 * elemento fica solto como um container próprio, no ponto exato; quem cai no mesmo ponto fica um em cima do outro e
 * quem divide a linha divide a largura. Dentro do Container a aba Posição some (vale a do Container).
 * legacy(draft): valor antes de existir a entrada salva (Números: a Posição antiga, convertida como no PHP). */
export function useSolo(draft, update, block, member, legacy = null) {
  const [cel, save] = useContainer(draft, update, block);
  const all = cel.solo && !Array.isArray(cel.solo) ? cel.solo : {};
  const cur = all[member] ?? legacy?.(draft) ?? {};
  return [cur, (patch) => save({ solo: { ...all, [member]: { ...cur, ...patch } } })];
}
/** Elemento dentro do Container? (a aba Posição some) */
export const soloInContainer = (draft, block, member) => (getIn(draft, `blocks.container.${block}.members`) ?? []).includes(member);

const ALIGN_OPTIONS = [{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }];
function SoloAlign({ cur, save, mobile = false }) {
  const placed = Boolean(cur.position);
  const own = mobile ? cur.alignMobile ?? null : cur.align ?? null;
  const value = mobile ? own ?? cur.align ?? null : own;
  const hint = mobile
    ? (own ? 'Alinhamento próprio do celular.' : 'Segue o Desktop até você escolher um alinhamento para o celular.')
    : (own ? null : placed ? 'Segue o lado da posição até você escolher um alinhamento.' : 'Segue o alinhamento do bloco até você escolher um.');
  return (
    <div className="edweb_botoes_segmentados edweb-control">
      <div className="edweb_title"><span className="edweb_rotulo">Alinhamento de Texto{mobile ? ' (Mobile)' : ''}</span></div>
      <Segmented label="Alinhamento de Texto" value={value} onChange={(align) => save(mobile ? { alignMobile: align } : { align })}
        classes={{ bar: 'edweb_segmented', btn: 'edweb_segmented_btn' }} options={ALIGN_OPTIONS} />
      {hint && <div className="edweb_wrap_info"><p className="edweb_hint">{hint}</p></div>}
      {own && (
        <div className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => save(mobile ? { alignMobile: null } : { align: null })}>
            <span className="edweb_texto">{mobile ? 'Igual ao Desktop' : placed ? 'Seguir a posição' : 'Seguir o bloco'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

/** Grade 5 × 3 do Desktop. Sem ponto escolhido = no fluxo do bloco (o botão "No fluxo do bloco" saiu em 2026-12-21). */
export function SoloGrid({ cur, save, noun, label = null }) {
  const position = cur.position ?? null;
  return (
    <>
      <BannerContainerPoints position={position} onPick={(p) => save({ position: p })} wrapInfo
        label={label ?? `Posição ${noun}`}
        hint={position
          ? 'Fora do Container, o elemento fica solto no ponto escolhido, como um container próprio. No mesmo ponto, um fica em cima do outro; na mesma linha, dividem a largura.'
          : 'No fluxo do bloco (como sempre). Escolha um ponto para soltar o elemento, como um container próprio.'} />
    </>
  );
}

/** Grade do celular (Banner, Sobre, Topo e Footer: 3 × 3 numa prévia de celular; demais: a 5 × 3) + "Igual ao Desktop". */
export function SoloGridMobile({ cur, save, block, noun, label = null }) {
  const position = cur.position ?? null;
  const own = cur.positionMobile ?? null;
  if (!position) {
    return <div className="edweb_wrap_info"><p className="edweb_hint">No fluxo do bloco. Para posicionar no celular, escolha primeiro um ponto no Desktop.</p></div>;
  }
  let grid;
  if (BANNER_CEL.includes(block)) {
    const [hx, vy] = effective(position);
    const shown = own ?? { x: hx <= 30 ? 'left' : hx >= 70 ? 'right' : 'center', y: vy === 0 ? 'top' : vy === 100 ? 'bottom' : 'middle' };
    grid = (
      <PosicaoTexto component="edweb_preview_position" points="grid-mobile" size={[9, 16]} label={label ? `${label} no celular` : `Posição ${noun} no celular`}
        positions={MOBILE_POSITIONS} value={`${shown.y}-${shown.x}`} wrapInfo titled
        hint={own ? 'Posição própria do celular (telas de até 767 px).' : 'Segue a posição do Desktop até você escolher outra para o celular.'}
        onChange={(key) => { const [y, x] = key.split('-'); save({ positionMobile: { x, y } }); }} />
    );
  } else {
    grid = (
      <BannerContainerPoints position={own ?? position} onPick={(p) => save({ positionMobile: p })} wrapInfo
        label={label ? `${label} no celular` : `Posição ${noun} no celular`}
        hint={own ? 'Posição própria do celular: linhas de cima e do meio = acima do conteúdo; de baixo = abaixo. A coluna define o lado.' : 'Segue a posição do Desktop até você escolher outra para o celular.'} />
    );
  }
  return (
    <>
      {grid}
      {own && (
        <div className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => save({ positionMobile: null })}>
            <span className="edweb_texto">Igual ao Desktop</span>
          </button>
        </div>
      )}
    </>
  );
}

/** <Elemento> › Posição (Desktop): grade + Alinhamento de Texto. */
export function SoloPositionPanel({ draft, update, block, member, noun }) {
  const [cur, save] = useSolo(draft, update, block, member);
  return <><SoloGrid cur={cur} save={save} noun={noun} /><SoloAlign cur={cur} save={save} /></>;
}

/** <Elemento> › Posição (Mobile): posição própria do celular (vazio = a do Desktop) + Alinhamento de Texto (Mobile). */
export function SoloMobilePositionPanel({ draft, update, block, member, noun }) {
  const [cur, save] = useSolo(draft, update, block, member);
  return <><SoloGridMobile cur={cur} save={save} block={block} noun={noun} /><SoloAlign cur={cur} save={save} mobile /></>;
}

/** Aba "Posição" das janelas de Epígrafe, Título, Subtítulo e Botão CTA (textElement.js / ctaElement.js). */
export function soloPositionTab({ block, member, noun }) {
  return {
    id: 'position', label: 'Posição',
    visible: (draft) => !soloInContainer(draft, block, member),
    children: [
      { id: 'pos', label: 'Posição', Component: SoloPositionPanel, props: { block, member, noun }, device: 'desktop', errorPrefixes: [] },
      { id: 'pos-m', label: 'Posição', Component: SoloMobilePositionPanel, props: { block, member, noun }, device: 'mobile', errorPrefixes: [] },
    ],
  };
}

/**
 * Aba "Posição" dos Elementos Opcionais (2026-12-21: Serviços › Advantage, Caseart e Locks; Values › Advantage): a mesma
 * grade, com o rótulo "Posição de elemento" (membro "items" de App\Content\ContainerElement), Desktop e Mobile.
 */
function ItemsPositionPanel({ draft, update, block, label }) {
  const [cur, save] = useSolo(draft, update, block, 'items');
  return <SoloGrid cur={cur} save={save} label={label} />;
}
function ItemsMobilePositionPanel({ draft, update, block, label }) {
  const [cur, save] = useSolo(draft, update, block, 'items');
  return <SoloGridMobile cur={cur} save={save} block={block} label={label} />;
}
/** label: o rótulo da grade (ex.: "Posição de Steps" no Process); padrão "Posição de elemento". */
export function itemsPositionTab(block, label = 'Posição de elemento') {
  return {
    id: 'position', label: 'Posição',
    children: [
      { id: 'pos', label: 'Posição', Component: ItemsPositionPanel, props: { block, label }, device: 'desktop', errorPrefixes: [] },
      { id: 'pos-m', label: 'Posição', Component: ItemsMobilePositionPanel, props: { block, label }, device: 'mobile', errorPrefixes: [] },
    ],
  };
}
