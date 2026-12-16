/**
 * .container-element (1 por bloco): agrupa Título, Subtítulo e Botão na ordem escolhida.
 * Dados em <página>.blocks.container.<bloco> = { members, position, positionMobile?, align, css, model }
 * (mesmo formato de App\Content\ContainerElement no PHP). Sempre gravado como objeto inteiro:
 * o PHP manda {} vazio como [] e um caminho aninhado não funcionaria.
 */
import { CssField, Field, RangeField, Segmented } from '../ui/index.js';
import { getIn } from '../lib/path.js';
import { BannerImagePositionPanel } from './home/BannerImagePanel.jsx';
import { PosicaoTexto } from '../ui/PosicaoTexto.jsx';
import { blockGlobals, blockProto } from './globals.js';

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
function TextAlign({ cel, save, mobile = false }) {
  // Mobile independente (alignMobile); sem valor próprio, mostra e segue o do Desktop
  const value = mobile ? (cel.alignMobile ?? cel.align) : cel.align;
  return (
    <div className="edweb_botoes_segmentados">
      <span className="edweb_rotulo">Alinhamento de Texto{mobile ? ' (Mobile)' : ''}</span>
      <Segmented label="Alinhamento de Texto" value={value} onChange={(align) => save(mobile ? { alignMobile: align } : { align })}
        classes={{ bar: 'edweb_segmented', btn: 'edweb_segmented_btn' }}
        options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
      {mobile && (
        <p className="edweb_hint">
          {cel.alignMobile ? 'Alinhamento próprio do celular.' : 'Segue o Desktop até você escolher um alinhamento para o celular.'}
        </p>
      )}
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

function BannerContainerPoints({ position, onPick, hint }) {
  const [hx, vy] = effective(position);
  const value = CEL_POINTS.find((p) => p.pos.x === hx && p.pos.y === vy)?.key ?? null;
  return <PosicaoTexto component="edweb_preview_position" points="grid" largePoints size={[1200, 675]}
    label="Posição do container" positions={CEL_POSITIONS} value={value} hint={hint}
    onChange={(key) => onPick(CEL_POINTS.find((p) => p.key === key).pos)} />;
}

/** margins false (protótipo, 2026-12-15): sem Margem vertical/horizontal — o Container fica a 0 px na posição. */
export function ContainerPositionPanel({ draft, update, block, grid, withAlign = false, margins = true }) {
  const [cel, save] = useContainer(draft, update, block);
  return (
    <>
      {/* Banner: .edweb_preview_position com a dica (.edweb_hint) dentro */}
      {BANNER_CEL.includes(block)
        ? <BannerContainerPoints position={cel.position} onPick={(position) => save({ position })}
            hint="Posição no Desktop. Use o ícone Mobile para definir outro encaixe no celular." />
        : !grid ? (
          // Demais .site-block (2026-12-14): o mesmo .edweb_preview_position do Sobre; no site, linha acima/abaixo do conteúdo
          <BannerContainerPoints position={cel.position} onPick={(position) => save({ position })}
            hint="Linhas de cima e do meio: o container fica acima do conteúdo do bloco; linha de baixo: abaixo. A coluna define onde ele fica na largura. Use o ícone Mobile para o alinhamento no celular." />
        ) : (
          <>
            <BannerImagePositionPanel grid={grid} noun="do container" value={cel.position} onPick={(position) => save({ position })} />
            <p className="ed-field__hint">Linha de cima: o container fica acima do conteúdo do bloco; linha de baixo: abaixo. A coluna define onde ele fica na largura. No celular ele volta ao fluxo normal.</p>
          </>
        )}
      {withAlign && <TextAlign cel={cel} save={save} />}
      {margins && <ContainerMargins cel={cel} save={save} />}
      {/* Sobre: a margem (blocks.box.about) foi para Estilo › Layout (2026-12-12) */}
    </>
  );
}

const MOBILE_COLUMNS = [['left', 'esquerda'], ['center', 'centro'], ['right', 'direita']];
const MOBILE_ROWS = [['top', 'Topo'], ['middle', 'Meio'], ['bottom', 'Base']];

/** Container (Banner) › Posição, no modo Mobile. */
export function ContainerMobilePositionPanel({ draft, update, block, withAlign = false, where = 'do Banner', margins = true }) {
  const [cel, save] = useContainer(draft, update, block);
  const position = cel.positionMobile ?? null;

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
    {margins && <ContainerMargins cel={cel} save={save} mobile />}
    </>
  );
}

/** Container › Posição no Mobile dos demais .site-block: posição própria do celular (2026-12-15; null = a do Desktop), Alinhamento de Texto e Margens (Mobile). */
export function ContainerMobileAlignPanel({ draft, update, block, margins = true }) {
  const [cel, save] = useContainer(draft, update, block);
  const own = cel.positionMobile ?? null;
  return (
    <>
      <BannerContainerPoints position={own ?? cel.position} onPick={(positionMobile) => save({ positionMobile })}
        hint={own ? 'Posição própria do celular: linhas de cima e do meio = acima do conteúdo; de baixo = abaixo. A coluna define o lado.' : 'Segue a posição do Desktop até você escolher outra para o celular.'} />
      {own && (
        <div className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => save({ positionMobile: null })}>
            <span className="edweb_texto">Igual ao Desktop</span>
          </button>
        </div>
      )}
      <TextAlign cel={cel} save={save} mobile />
      {margins && <ContainerMargins cel={cel} save={save} mobile />}
    </>
  );
}

/** Container › Alinhamento: alinhamento interno (dos elementos dentro do container). */
export function ContainerAlignPanel({ draft, update, block }) {
  const [cel, save] = useContainer(draft, update, block);
  return (
    <Field label="Alinhamento dentro do container">
      {() => (
        <Segmented label="Alinhamento" value={cel.align} onChange={(align) => save({ align })}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
      )}
    </Field>
  );
}

/** Container › Estilo › CSS personalizado. */
export function ContainerCssPanel({ draft, update, errors, block, device }) {
  const [cel, save] = useContainer(draft, update, block);
  // Mobile (2026-12-15): CSS só do celular, somado ao do Desktop
  if (device === 'mobile') {
    return (
      <>
        <CssField selector="no container (só no celular)" value={cel.cssMobile ?? ''} error={errors[`blocks.container.${block}.cssMobile`]}
          onChange={(cssMobile) => save({ cssMobile })} />
        <p className="edweb_hint">Vale só no celular, somado ao CSS do Desktop (o que estiver aqui vence).</p>
      </>
    );
  }
  return <CssField selector="no container" value={cel.css} error={errors[`blocks.container.${block}.css`]} onChange={(css) => save({ css })} />;
}

/**
 * Container › Modelos (2026-12-15; App\Content\ContainerElement::MODELS). Escolher um modelo monta tudo:
 * liga a Epígrafe, o Título, o Subtítulo e a Imagem relativa, coloca Epígrafe, Título, Subtítulo, Botão CTA e
 * Imagem relativa dentro do Container (os outros membros que já estavam continuam, antes do Botão) e muda o layout.
 * "Sem modelo" volta o Container a uma coluna só (os elementos continuam dentro).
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

const RANGE_CLASSES = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
/** Padrões = home.css (--space-8 no computador, --space-6 no celular); máximo = ContainerElement::GAP_MAX. */
const GAP = { desktop: 48, mobile: 32, max: 240 };
/** = ContainerElement::IMG_COL. */
const IMG_COL = { min: 10, max: 80 };

export function ContainerModelsPanel({ draft, update, block, comp, device }) {
  const [cel, save] = useContainer(draft, update, block);
  const mobile = device === 'mobile';
  const g = blockGlobals(comp, block) ?? {};
  const b = draft[block] ?? {};
  const apply = (m) => {
    if (mobile && (m === null || m === 'none')) {
      save({ modelMobile: m }); // Igual ao Desktop | Sem modelo no celular
      return;
    }
    if (!m) {
      save({ model: null });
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
  // Lado a lado no dispositivo selecionado (para a Largura da coluna da imagem)
  const side = (x) => x === 'text-image' || x === 'image-text';
  // Protótipo (2026-12-15): só se escolhe o design; largura e espaço ficam com o img_container (Imagem relativa).
  // Topo da página (hero, 2026-12-15): também só o design (o site ignora gap/imgCol salvos: ContainerElement::apply)
  const proto = blockProto(comp, block);
  if (proto || block === 'hero') {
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
        <p className="edweb_hint">
          {proto
            ? 'Escolha o design. Tamanho da imagem, largura do img_container e margens: na janela da Imagem relativa › Posição.'
            : 'Escolha o design. Tamanho, Aspecto e foto: na janela da Imagem relativa.'}
        </p>
      </>
    );
  }
  return (
    <>
      {mobile && (
        <div className="edweb_buttons">
          <button type="button" className={`edweb_btn${current === null ? ' is-active' : ''}`} aria-pressed={current === null} onClick={() => apply(null)}>
            <span className="edweb_texto">Igual ao Desktop</span>
          </button>
          <button type="button" className={`edweb_btn${current === 'none' ? ' is-active' : ''}`} aria-pressed={current === 'none'} onClick={() => apply('none')}>
            <span className="edweb_texto">Sem modelo</span>
          </button>
        </div>
      )}
      <p className="ed-recommend" role="status">
        {mobile ? 'Modelo só do celular. Igual ao Desktop = o modelo do computador numa coluna só. ' : ''}O modelo monta o Container: liga a Epígrafe, o Título, o Subtítulo e a Imagem relativa, coloca todos dentro dele
        (com o Botão CTA, se ligado) e usa a largura do conteúdo. No celular fica uma coluna, na ordem do modelo.
      </p>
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
      {side(mobile ? cel.modelMobile : cel.model) && <ImgColRange cel={cel} save={save} mobile={mobile} />}
      {(cel.model || (cel.modelMobile && cel.modelMobile !== 'none')) && <GapRange cel={cel} save={save} mobile={mobile} />}
      {!mobile && current && (
        <div className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => apply(null)}>
            <span className="edweb_texto">Sem modelo (uma coluna)</span>
          </button>
        </div>
      )}
      <p className="ed-field__hint">
        Depois de escolher, a ordem dos elementos continua sendo a do arrastar em Elementos; a imagem fica sempre no
        lugar do modelo. Tamanho, Aspecto e foto: na janela da Imagem relativa.
      </p>
    </>
  );
}

/**
 * Modelos › Espaço entre imagem e texto (px). Desktop: null = padrão (48). Mobile: null = segue o Desktop (ou 32).
 * Nos modelos lado a lado a coluna da imagem tem o tamanho da foto: este é o único espaço entre os dois.
 */
function GapRange({ cel, save, mobile }) {
  const desk = cel.gap ?? GAP.desktop;
  const own = mobile ? cel.gapMobile ?? null : cel.gap ?? null;
  const value = mobile ? own ?? cel.gap ?? GAP.mobile : desk;
  const key = mobile ? 'gapMobile' : 'gap';
  return (
    <RangeField classes={RANGE_CLASSES} label={`Espaço entre imagem e texto (${mobile ? 'Mobile' : 'Desktop'})`} unit="px"
      min={0} max={GAP.max} value={value} onChange={(v) => save({ [key]: v })}
      hint={mobile && own === null ? 'Automático no celular até você mover.' : 'Distância entre a imagem e o texto (ao lado, em cima ou embaixo).'}
      after={own !== null && (
        <span className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => save({ [key]: null })}>
            <span className="edweb_texto">{mobile ? 'Igual ao Desktop' : `Voltar para ${GAP.desktop} px`}</span>
          </button>
        </span>
      )} />
  );
}

/**
 * Modelos lado a lado › Largura da coluna da imagem (% do Container). null = Automático: a coluna tem a largura da
 * foto (Tamanho + margens), no máximo 60%. A imagem diminui junto. No celular é uma coluna só (não se aplica).
 */
function ImgColRange({ cel, save, mobile }) {
  const key = mobile ? 'imgColMobile' : 'imgCol';
  const auto = cel[key] == null;
  return (
    <RangeField classes={RANGE_CLASSES} label={`Largura da coluna da imagem (${mobile ? 'Mobile' : 'Desktop'})${auto ? ' — Automático' : ''}`} unit="%"
      min={IMG_COL.min} max={IMG_COL.max} value={cel[key] ?? 50} onChange={(v) => save({ [key]: v })}
      hint={auto ? 'Automático = a largura da foto (no máximo 60%). Mova para escolher: a imagem diminui junto.' : 'Parte do Container ocupada pela imagem; o texto fica com o resto.'}
      after={!auto && (
        <span className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => save({ [key]: null })}>
            <span className="edweb_texto">Voltar para Automático</span>
          </button>
        </span>
      )} />
  );
}

/** = ContainerElement::MARGIN_MAX. */
const MARGIN_MAX = 240;
/**
 * Posição › Margens do container (px): a posição escolhida encosta em 0 px na borda do bloco (em cima/embaixo) e na
 * largura do conteúdo do site (lados); estes ranges afastam dali. Mobile: null = segue o Desktop.
 */
function ContainerMargins({ cel, save, mobile = false }) {
  const row = (axis, label, what) => {
    const desk = cel[`margin${axis}`] ?? 0;
    const own = mobile ? cel[`margin${axis}Mobile`] ?? null : null;
    const key = `margin${axis}${mobile ? 'Mobile' : ''}`;
    const changed = mobile ? own !== null : desk !== 0;
    return (
      <RangeField key={axis} classes={RANGE_CLASSES} label={`${label} (${mobile ? 'Mobile' : 'Desktop'})`} unit="px" min={0} max={MARGIN_MAX}
        value={own ?? desk} onChange={(v) => save({ [key]: v })}
        hint={mobile && own === null ? `Segue o Desktop (${desk} px) até você mover.` : what}
        after={changed && (
          <span className="edweb_buttons">
            <button type="button" className="edweb_btn" onClick={() => save({ [key]: mobile ? null : 0 })}>
              <span className="edweb_texto">{mobile ? 'Igual ao Desktop' : 'Voltar para 0 px'}</span>
            </button>
          </span>
        )} />
    );
  };
  return (
    <>
      {row('Y', 'Margem vertical', '0 px = colado na borda do bloco (em cima ou embaixo, conforme a posição). Mais = afasta da borda.')}
      {row('X', 'Margem horizontal', '0 px = na largura do conteúdo do site (onde o texto começa). Mais = afasta dos lados.')}
    </>
  );
}
