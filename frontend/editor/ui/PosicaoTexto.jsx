import { useId } from 'react';

export const POSICOES_TEXTO = [
  ['top-left', 'Superior esquerdo'],
  ['top-right', 'Superior direito'],
  ['center', 'Centro'],
  ['bottom-left', 'Inferior esquerdo'],
  ['bottom-right', 'Inferior direito'],
];

/**
 * Posição do texto (docs/doc_estilos.md): 5 bolinhas sobre a prévia no formato da imagem.
 * .edweb_preview_points
 *     .edweb_rotulo
 *     .edweb_viewer
 *         .edweb_viewer_wrap
 *             .edweb_posicao_ponto (×5, data-position)
 *                 input.sr-only
 *                 .edweb_posicao_bolinha
 *             (overlay: camada decorativa opcional, sem clique, ex.: setas do slider)
 * size: [largura, altura] da imagem (proporção do retângulo); value: posição escolhida.
 * exactPoints: bolinhas em medidas exatas da escala 1600 × 900 (Ø 100, a 80 das bordas), em vez da grade 3 × 3.
 * component (opcional): classe da raiz — "edweb_preview_position" para posicionar elementos (ex.: Imagem do Banner),
 *   com points="grid" e cada posição [chave, nome, { '--col', '--row' }] (grade 5 × 3 em medidas exatas).
 * titled: .edweb_title > .edweb_rotulo (doc_biblioteca_estilos.md › .edweb_preview_position); sem ele, .edweb_rotulo direto.
 * hint (opcional): .edweb_hint dentro da raiz, depois do .edweb_viewer (wrapInfo: dentro de .edweb_wrap_info, "Texto ajuda" do doc_biblioteca_estilos.md).
 */
export function PosicaoTexto({ label = 'Posição do texto', value, onChange, size = [16, 9], positions = POSICOES_TEXTO, overlay = null, largePoints = false, exactPoints = false, component = 'edweb_preview_points', points, hint = null, wrapInfo = false, titled = false }) {
  const id = useId();
  const [w, h] = size;
  return (
    <div className={component} data-large-points={largePoints || undefined} data-points={points ?? (exactPoints ? 'exact' : undefined)}>
      {titled
        ? <div className="edweb_title"><span className="edweb_rotulo" id={`${id}-label`}>{label}</span></div>
        : <span className="edweb_rotulo" id={`${id}-label`}>{label}</span>}
      <div className="edweb_viewer">
        <div className="edweb_viewer_wrap" style={{ aspectRatio: `${w} / ${h}`, '--ph-r': w / h }}
          role="radiogroup" aria-labelledby={`${id}-label`}>
          {positions.map(([position, name, style]) => (
            // style: só objeto (outros usos guardam números no 3º item, ex.: as coordenadas do Container)
            <label key={position} className="edweb_posicao_ponto" data-position={position} title={name}
              style={style && typeof style === 'object' ? style : undefined}>
              <input type="radio" name={id} aria-label={name} checked={value === position}
                className="sr-only" onChange={() => onChange(position)} />
              <span className="edweb_posicao_bolinha" aria-hidden="true" />
            </label>
          ))}
          {overlay && <div className="edweb_posicao_overlay" aria-hidden="true">{overlay}</div>}
        </div>
      </div>
      {hint && (wrapInfo ? <div className="edweb_wrap_info"><p className="edweb_hint">{hint}</p></div> : <p className="edweb_hint">{hint}</p>)}
    </div>
  );
}
