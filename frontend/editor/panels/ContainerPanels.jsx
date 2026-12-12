/**
 * .container-element (1 por bloco): agrupa Título, Subtítulo e Botão na ordem escolhida.
 * Dados em <página>.blocks.container.<bloco> = { members, position, positionMobile?, align, css }
 * (mesmo formato de App\Content\ContainerElement no PHP). Sempre gravado como objeto inteiro:
 * o PHP manda {} vazio como [] e um caminho aninhado não funcionaria.
 */
import { CssField, Field, Segmented } from '../ui/index.js';
import { getIn } from '../lib/path.js';
import { BannerImagePositionPanel } from './home/BannerImagePanel.jsx';
import BlockBoxPanel from './BlockBoxPanel.jsx';
import { PosicaoTexto } from '../ui/PosicaoTexto.jsx';

export const CEL_NAMES = { title: 'Título', subtitle: 'Subtítulo', text: 'Texto', stats: 'Números', button: 'Botão' };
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
function TextAlign({ cel, save }) {
  return (
    <Field label="Alinhamento de Texto">
      {() => (
        <Segmented label="Alinhamento de Texto" value={cel.align} onChange={(align) => save({ align })}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Direita' }]} />
      )}
    </Field>
  );
}

const POINTS = [
  ['top-left', 'Superior esquerdo', 0, 0], ['top-center', 'Superior central', 50, 0], ['top-right', 'Superior direito', 100, 0],
  ['middle-left', 'Meio esquerdo', 0, 50], ['center', 'Centro', 50, 50], ['middle-right', 'Meio direito', 100, 50],
  ['bottom-left', 'Inferior esquerdo', 0, 100], ['bottom-center', 'Inferior central', 50, 100], ['bottom-right', 'Inferior direito', 100, 100],
];

function anchorPoint(value, anchor) {
  if (anchor === 'center') return 50;
  if (anchor === 'start') return 0;
  if (anchor === 'end') return 100;
  return value <= 30 ? 0 : value >= 70 ? 100 : 50;
}

function BannerContainerPoints({ position, onPick }) {
  const x = anchorPoint(position.x, position.ax);
  const y = anchorPoint(position.y, position.ay);
  return <PosicaoTexto label="Posição do container" largePoints size={[765, 578]} positions={POINTS}
    value={POINTS.find((point) => point[2] === x && point[3] === y)[0]}
    onChange={(key) => {
      const [, , x, y] = POINTS.find(([id]) => id === key);
      onPick({ x, y });
    }} />;
}

export function ContainerPositionPanel({ draft, update, block, grid, withAlign = false }) {
  const [cel, save] = useContainer(draft, update, block);
  return (
    <>
      {block === 'banner'
        ? <BannerContainerPoints position={cel.position} onPick={(position) => save({ position })} />
        : <BannerImagePositionPanel grid={grid} noun="do container" value={cel.position} onPick={(position) => save({ position })} />}
      <p className="ed-field__hint">
        {block === 'banner'
          ? 'Posição no Desktop. Use o ícone Mobile para definir outro encaixe no celular.'
          : 'Linha de cima: o container fica acima do conteúdo do bloco; linha de baixo: abaixo. A coluna define onde ele fica na largura. No celular ele volta ao fluxo normal.'}
      </p>
      {withAlign && <TextAlign cel={cel} save={save} />}
      {/* Sobre (2026-12-08): margem em cima e embaixo do Container, de 30 px (mínimo) até 30% da tela */}
      {block === 'about' && (
        <>
          <h3 className="ed-subtitle">Margem do Container</h3>
          <BlockBoxPanel draft={draft} update={update} which="margin" block="about" maxMargin={30} startAt={2} defaultLabel="Padrão (30 px)" minNote="Nunca fica menor que 30 px, mesmo com a Altura do bloco reduzida." />
        </>
      )}
    </>
  );
}

const MOBILE_COLUMNS = [['left', 'esquerda'], ['center', 'centro'], ['right', 'direita']];
const MOBILE_ROWS = [['top', 'Topo'], ['middle', 'Meio'], ['bottom', 'Base']];

/** Container (Banner) › Posição, no modo Mobile. */
export function ContainerMobilePositionPanel({ draft, update, block, withAlign = false }) {
  const [cel, save] = useContainer(draft, update, block);
  const position = cel.positionMobile ?? null;

  return (
    <>
    <Field label="Posição do container no celular" hint="Escolha onde o container fica no espaço livre do Banner em telas de até 767 px.">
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
    {withAlign && <TextAlign cel={cel} save={save} />}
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
