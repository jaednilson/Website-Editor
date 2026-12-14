/**
 * .container-element (1 por bloco): agrupa Título, Subtítulo e Botão na ordem escolhida.
 * Dados em <página>.blocks.container.<bloco> = { members, position, positionMobile?, align, css }
 * (mesmo formato de App\Content\ContainerElement no PHP). Sempre gravado como objeto inteiro:
 * o PHP manda {} vazio como [] e um caminho aninhado não funcionaria.
 */
import { CssField, Field, Segmented } from '../ui/index.js';
import { getIn } from '../lib/path.js';
import { BannerImagePositionPanel } from './home/BannerImagePanel.jsx';
import { PosicaoTexto } from '../ui/PosicaoTexto.jsx';

export const CEL_NAMES = { title: 'Título', subtitle: 'Subtítulo', text: 'Subtítulo', nav: 'Navegação', stats: 'Números', button: 'Botão', info: 'Contatos' };
/** Blocos com o Container do Banner (área + Posicionamento 5 × 3 + Mobile): Banner, Sobre, Topo da página e Footer ('contact'). */
export const BANNER_CEL = ['banner', 'about', 'hero', 'contact'];
const EMPTY = { members: [], position: { x: 0, y: 25 }, align: 'left', css: '' };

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

export function ContainerPositionPanel({ draft, update, block, grid, withAlign = false }) {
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
      {/* Sobre: a margem (blocks.box.about) foi para Estilo › Layout (2026-12-12) */}
    </>
  );
}

const MOBILE_COLUMNS = [['left', 'esquerda'], ['center', 'centro'], ['right', 'direita']];
const MOBILE_ROWS = [['top', 'Topo'], ['middle', 'Meio'], ['bottom', 'Base']];

/** Container (Banner) › Posição, no modo Mobile. */
export function ContainerMobilePositionPanel({ draft, update, block, withAlign = false, where = 'do Banner' }) {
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
    </>
  );
}

/** Container › Posição no Mobile dos demais .site-block (2026-12-14): Alinhamento de Texto (Mobile), como no Sobre. */
export function ContainerMobileAlignPanel({ draft, update, block }) {
  const [cel, save] = useContainer(draft, update, block);
  return (
    <>
      <p className="edweb_hint">No celular o container fica acima do conteúdo do bloco, na largura toda.</p>
      <TextAlign cel={cel} save={save} mobile />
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
export function ContainerCssPanel({ draft, update, errors, block }) {
  const [cel, save] = useContainer(draft, update, block);
  return <CssField selector="no container" value={cel.css} error={errors[`blocks.container.${block}.css`]} onChange={(css) => save({ css })} />;
}
