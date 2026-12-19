/**
 * "Posicionamento da imagem" (padrão do editor): a foto inteira em miniatura com o RECORTE que aparece
 * no site marcado, e setas que movem o recorte em passos de 10%.
 * A imagem cobre a área do site (object-fit: cover): só sobra imagem num sentido — na altura quando a
 * área é mais larga que a foto, na largura quando é mais estreita. As setas do sentido sem sobra ficam
 * desativadas, e a dica explica.
 *
 *  media       imagem enviada ({ width, height, variants })
 *  x, y        posição (object-position, %): 0 = esquerda/topo, 50 = centro, 100 = direita/base
 *  onChange    ({ x, y }) => void
 *  viewAspect  proporção (largura/altura) da área do site onde a imagem aparece
 *  directions  'vertical' (só ↑ • ↓) | 'all' (8 direções + centro)
 *  where       onde a imagem aparece, para os textos ("no header", "no banner")
 */
const STEP = 10;
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));

// [dx, dy, símbolo, nome do botão]
const ARROWS = [
  [-1, -1, '↖', 'Mover para cima e para a esquerda'], [0, -1, '↑', 'Mover para cima'], [1, -1, '↗', 'Mover para cima e para a direita'],
  [-1, 0, '←', 'Mover para a esquerda'], [0, 0, '•', 'Centralizar'], [1, 0, '→', 'Mover para a direita'],
  [-1, 1, '↙', 'Mover para baixo e para a esquerda'], [0, 1, '↓', 'Mover para baixo'], [1, 1, '↘', 'Mover para baixo e para a direita'],
];

export default function ImagePosition({ media, x = 50, y = 50, onChange, viewAspect, directions = 'all', where = 'no site', note = null, showStatus = true }) {
  const big = media.variants?.[media.variants.length - 1];
  const imgAspect = media.width && media.height ? media.width / media.height : 16 / 9;
  const fw = Math.min(1, viewAspect / imgAspect); // fração da largura da foto que aparece
  const fh = Math.min(1, imgAspect / viewAspect); // fração da altura da foto que aparece
  const roomX = fw < 0.99;
  const roomY = fh < 0.99;
  const vertical = directions === 'vertical';
  const arrows = vertical ? ARROWS.filter(([dx]) => dx === 0).filter((_, i) => true) : ARROWS;

  const move = (dx, dy) => {
    if (!dx && !dy) onChange({ x: 50, y: 50 });
    else onChange({ x: clamp(x + dx * STEP), y: clamp(y + dy * STEP) });
  };
  const can = (dx, dy) => {
    if (!dx && !dy) return true;
    const okX = dx === 0 || (roomX && (dx < 0 ? x > 0 : x < 100));
    const okY = dy === 0 || (roomY && (dy < 0 ? y > 0 : y < 100));
    return dx && dy ? (okX && roomX) || (okY && roomY) : okX && okY;
  };
  const centered = x === 50 && y === 50;

  const describe = (v, a, b) => (v === 0 ? a : v === 100 ? b : v === 50 ? 'centro' : `${v}%`);
  const status = vertical
    ? `Parte visível: ${describe(y, 'topo da imagem', 'base da imagem')}.`
    : `Parte visível: ${roomX ? `horizontal ${describe(x, 'esquerda', 'direita')}` : ''}${roomX && roomY ? ', ' : ''}${roomY ? `vertical ${describe(y, 'topo', 'base')}` : ''}${!roomX && !roomY ? 'a imagem inteira' : ''}.`;

  return (
    <div className="ed-field edweb-control">
      <span className="ed-field__label">Posicionamento da imagem</span>
      <div className="ed-imgpos">
        <div className="ed-imgpos__preview" style={{ aspectRatio: String(imgAspect) }} aria-hidden="true">
          {big && <img src={big.src} alt="" />}
          <span className="ed-imgpos__band" style={{
            left: `${(1 - fw) * (x / 100) * 100}%`, width: `${fw * 100}%`,
            top: `${(1 - fh) * (y / 100) * 100}%`, height: `${fh * 100}%`,
          }} />
        </div>
        <div className={`ed-imgpos__arrows${vertical ? '' : ' ed-imgpos__arrows--all'}`} role="group" aria-label="Mover a imagem">
          {arrows.map(([dx, dy, sym, label]) => (
            <button key={`${dx}${dy}`} type="button" className="ed-imgpos__btn" onClick={() => move(dx, dy)} disabled={!can(dx, dy)}
              aria-pressed={!dx && !dy ? centered : undefined}
              title={label} aria-label={label}>
              {!dx && !dy ? <span className="ed-imgpos__dot" /> : <span aria-hidden="true">{sym}</span>}
            </button>
          ))}
        </div>
      </div>
      {showStatus && <p className="ed-field__hint" role="status">
        {status} O recorte marcado na miniatura é o que aparece {where}.
        {!vertical && roomY && !roomX && ' Nesta tela a foto sobra só na altura: ← e → ficam sem efeito.'}
        {!vertical && roomX && !roomY && ' Nesta tela a foto sobra só na largura: ↑ e ↓ ficam sem efeito.'}
        {!roomX && !roomY && ' A foto tem a mesma proporção da área: não sobra para mover. Envie uma foto na resolução ideal.'}
        {vertical && !roomY && ' Esta imagem é baixa: quase não sobra para mover. Envie uma foto mais alta (veja a resolução ideal).'}
        {note && ` ${note}`}
      </p>}
    </div>
  );
}

/** Lê "X% Y%" ou palavras ("left top", "center center") como números (0–100). */
export function parsePosition(value) {
  const words = { left: 0, top: 0, center: 50, right: 100, bottom: 100 };
  const [a = 'center', b = 'center'] = String(value ?? 'center center').trim().split(/\s+/);
  const num = (t) => (t in words ? words[t] : Number.isFinite(parseFloat(t)) ? clamp(parseFloat(t)) : 50);
  return { x: num(a), y: num(b) };
}
