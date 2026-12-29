import { Segmented } from './Segmented.jsx';
import { ControlTitle } from './ControlTitle.jsx';

export const ALINHAMENTOS_TEXTO = [
  { value: 'left', label: 'Esquerda' },
  { value: 'center', label: 'Centralizado' },
  { value: 'right', label: 'Direita' },
];

const SEGMENTED_CLASSES = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };

/**
 * Alinhamento de texto (docs/doc_estilos.md), só classes edweb_ (CSS copiado das ed-):
 * .edweb_botoes_segmentados
 *     .edweb_rotulo
 *     .edweb_segmented
 *         .edweb_segmented_btn (×3; a escolhida tem aria-selected="true")
 */
export function AlinhamentoTexto({ label = 'Alinhamento de Texto', value, onChange, options = ALINHAMENTOS_TEXTO }) {
  return (
    <div className="edweb_botoes_segmentados edweb-control">
      <ControlTitle><span className="edweb_rotulo">{label}</span></ControlTitle>
      <Segmented label={label} value={value} options={options} onChange={onChange} classes={SEGMENTED_CLASSES} />
    </div>
  );
}
