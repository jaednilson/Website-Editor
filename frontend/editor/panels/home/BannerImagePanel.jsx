import { Field, ImageUpload, RangeField, TextField, Toggle } from '../../ui/index.js';

export default function BannerImagePanel({ draft, update, api, errors, limits, images }) {
  const banner = draft.banner;
  const setImage = (image) => {
    update('banner.image', image);
    update('banner.imageVisible', Boolean(image));
  };
  return (
    <>
      <ImageUpload api={api} preset="banner-image" policy={images['banner-image']} value={banner.image}
        error={errors['banner.image']} removeLabel="Remover imagem" previewClass="ed-banner-preview"
        emptyPreview={<span style={{ fontWeight: 500, color: '#6b7280' }}>Envie uma imagem para o Banner</span>}
        onChange={setImage} />
      {banner.image && <TextField label="Texto alternativo" hint="Descreva a imagem para leitores de tela."
        value={banner.imageAlt} maxLength={limits.imageAltMax} error={errors['banner.imageAlt']}
        onChange={(value) => update('banner.imageAlt', value)} />}
      {banner.image && (
        <>
          <h3 className="ed-subtitle">Personalizar tamanho</h3>
          <RangeField label="Tamanho" unit="%" min={10} max={200} value={banner.imageScale ?? 100}
            onChange={(v) => update('banner.imageScale', v)} />
          <p className="ed-field__hint">
            100% = tamanho real da imagem. A imagem nunca passa das bordas do Banner: se não couber, para no limite.
            {(banner.imageScale ?? 100) !== 100 && <> <button type="button" className="ed-chip ed-chip--sm" onClick={() => update('banner.imageScale', 100)}>Voltar para 100%</button></>}
          </p>
        </>
      )}
    </>
  );
}

/**
 * Posições da imagem no Banner (x/y = centro da imagem, em % do Banner).
 * O Banner é dividido ao meio (esquerda | direita):
 *  1x1   1 posição por metade, no centro da altura (2 no total)
 *  2x2   por metade, 1 em cima e 1 embaixo (4 no total)
 *  4x4   4 em cima e 4 embaixo, de ponta a ponta (8 no total)
 *  5x5   5 em cima e 5 embaixo, de ponta a ponta (10 no total)
 *  8x8   8 em cima e 8 embaixo (16)  ·  10x10  10 em cima e 10 embaixo (20)
 *        Estas duas guardam o encaixe explícito (ax/ay): só a 1ª e a última coluna colam nas bordas;
 *        as do meio ficam no centro da sua coluna (o CSS não deixa a imagem passar das bordas).
 * As pontas ficam coladas nas bordas; as do meio, centralizadas no ponto (ver templates/components/home.php).
 */
const GRIDS = {
  '1x1': { cols: 2, rows: 1, cells: [['esquerda', 25, 50], ['direita', 75, 50]] },
  '2x2': { cols: 2, rows: 2, cells: [['em cima à esquerda', 25, 25], ['em cima à direita', 75, 25], ['embaixo à esquerda', 25, 75], ['embaixo à direita', 75, 75]] },
  '4x4': {
    cols: 4, rows: 2,
    cells: [
      ['em cima, 1ª', 22, 25], ['em cima, 2ª', 41, 25], ['em cima, 3ª', 59, 25], ['em cima, 4ª', 78, 25],
      ['embaixo, 1ª', 22, 75], ['embaixo, 2ª', 41, 75], ['embaixo, 3ª', 59, 75], ['embaixo, 4ª', 78, 75],
    ],
  },
  '5x5': {
    cols: 5, rows: 2,
    cells: [
      ['em cima, 1ª (5x5)', 21, 25], ['em cima, 2ª (5x5)', 35, 25], ['em cima, 3ª (5x5)', 50, 25], ['em cima, 4ª (5x5)', 65, 25], ['em cima, 5ª (5x5)', 79, 25],
      ['embaixo, 1ª (5x5)', 21, 75], ['embaixo, 2ª (5x5)', 35, 75], ['embaixo, 3ª (5x5)', 50, 75], ['embaixo, 4ª (5x5)', 65, 75], ['embaixo, 5ª (5x5)', 79, 75],
    ],
  },
  '8x8': edgeGrid(8),
  '10x10': edgeGrid(10),
};

/** Grade N x N: N em cima e N embaixo; x = centro de cada coluna, encaixe explícito. */
function edgeGrid(n) {
  const cells = [];
  [['em cima', 25, 'start'], ['embaixo', 75, 'end']].forEach(([row, y, ay]) => {
    for (let i = 0; i < n; i++) {
      const ax = i === 0 ? 'start' : i === n - 1 ? 'end' : 'center';
      cells.push([`${row}, ${i + 1}ª (${n}x${n})`, Math.round(((i + 0.5) / n) * 100), y, ax, ay]);
    }
  });
  return { cols: n, rows: 2, cells };
}

/** value/onPick: usar a grade para outra coisa (ex.: o .container-element); sem eles, a imagem do Banner. */
export function BannerImagePositionPanel({ draft, update, grid = '4x4', value, onPick, noun = 'da imagem' }) {
  const { cols, rows, cells } = GRIDS[grid] ?? GRIDS['4x4'];
  const current = value ?? draft.banner.imagePosition;
  const pick = onPick ?? ((pos) => update('banner.imagePosition', pos));
  return <Field label={`Posição ${noun} (${{ '4x4': '4 x 4', '5x5': '5 x 5', '8x8': '8 x 8', '10x10': '10 x 10' }[grid] ?? grid})`}>{() => (
    <div className={`ed-banner-positions${rows === 1 ? ' ed-banner-positions--tall' : ''}`} role="radiogroup" aria-label="Posição da imagem no banner"
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {cells.map(([name, x, y, ax, ay]) => {
        // Grades com encaixe explícito comparam também ax/ay; as antigas não têm (ficam sem ax/ay).
        const on = current.x === x && current.y === y && (current.ax ?? null) === (ax ?? null) && (current.ay ?? null) === (ay ?? null);
        return (
          <button key={name} type="button" role="radio" aria-checked={on} aria-label={name}
            className={`ed-banner-positions__cell${on ? ' is-active' : ''}`}
            onClick={() => pick(ax ? { x, y, ax, ay } : { x, y })}><span /></button>
        );
      })}
    </div>
  )}</Field>;
}
/** Imagem › Mobile: exibir ou não a imagem no celular (telas até 767 px). */
export function BannerImageMobilePanel({ draft, update }) {
  return (
    <>
      <Toggle label="Exibir a imagem no celular" checked={draft.banner.imageMobile !== false}
        onChange={(v) => update('banner.imageMobile', v)} />
      <p className="ed-field__hint">
        Desligado: a imagem some em telas de celular (até 767 px) e o texto do Banner fica com a tela toda. No computador e no tablet ela continua aparecendo.
      </p>
    </>
  );
}