/**
 * .container-element (1 por bloco): agrupa Título, Subtítulo e Botão na ordem escolhida.
 * Dados em <página>.blocks.container.<bloco> = { members, position, align, css }
 * (mesmo formato de App\Content\ContainerElement no PHP). Sempre gravado como objeto inteiro:
 * o PHP manda {} vazio como [] e um caminho aninhado não funcionaria.
 */
import { CssField, Field, Segmented } from '../ui/index.js';
import { getIn } from '../lib/path.js';
import { BannerImagePositionPanel } from './home/BannerImagePanel.jsx';

export const CEL_NAMES = { title: 'Título', subtitle: 'Subtítulo', button: 'Botão' };
const EMPTY = { members: [], position: { x: 0, y: 25 }, align: 'left', css: '' };

/** Container do bloco (sempre um objeto completo) + gravador. */
export function useContainer(draft, update, block) {
  const raw = getIn(draft, 'blocks.container');
  const all = raw && !Array.isArray(raw) ? raw : {};
  const cel = { ...EMPTY, ...(all[block] ?? {}) };
  const save = (patch) => update('blocks.container', { ...all, [block]: { ...cel, ...patch } });
  return [cel, save];
}

/** Container › Posição: as mesmas grades da imagem do Banner. */
export function ContainerPositionPanel({ draft, update, block, grid }) {
  const [cel, save] = useContainer(draft, update, block);
  return (
    <>
      <BannerImagePositionPanel grid={grid} noun="do container" value={cel.position} onPick={(position) => save({ position })} />
      <p className="ed-field__hint">
        {block === 'banner'
          ? 'O container fica solto no Banner, colado nas bordas conforme a posição, sem passar dos limites do conteúdo.'
          : 'Linha de cima: o container fica acima do conteúdo do bloco; linha de baixo: abaixo. A coluna define onde ele fica na largura.'}
        {' '}No celular ele volta ao fluxo normal.
      </p>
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
