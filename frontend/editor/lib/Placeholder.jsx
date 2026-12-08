/**
 * Onde falta uma imagem: uma div cinza com a proporção da resolução ideal e a resolução escrita
 * ("2560 × 640"), no estilo do placehold.co — mesmo markup de App\Media\Img::placeholder no PHP.
 * Nenhuma imagem é gerada.
 */
export function Placeholder({ size: [w, h], className = '' }) {
  return (
    <div className={`ed-ph ${className}`.trim()} style={{ aspectRatio: `${w} / ${h}`, '--ph-r': w / h }} role="img" aria-label={`Falta a imagem (${w} × ${h} px)`}>
      <span>{w} × {h}</span>
    </div>
  );
}
