import { Field, Icon, RangeField, Segmented, TextField, Toggle } from '../../ui/index.js';
import { ImageUploadDetails, ImageUploadItem, useImageUpload } from '../../ui/ImageUpload.jsx';
import { PosicaoTexto } from '../../ui/PosicaoTexto.jsx';

const RANGE_CLASSES = { root: 'edweb_input_range', label: 'edweb_rotulo', range: 'edweb_range', hint: 'edweb_hint' };
const SEGMENTED_CLASSES = { bar: 'edweb_segmented', btn: 'edweb_segmented_btn' };
const FRAME_RATIO = 4 / 5; // moldura do .edweb_preview_image: 4:5, altura do .edweb_preview_16x9 (150 px); referência 400 × 500

// Mesmos valores de HomeSchema::ASPECTS ('' = original: a proporção da própria foto)
const ASPECTS = [
  { value: '', label: 'Original', ratio: null },
  { value: '1:1', label: '1:1', ratio: 1 },
  { value: '3:4', label: '3:4', ratio: 3 / 4 },
  { value: '9:16', label: '9:16', ratio: 9 / 16 },
  { value: '16:9', label: '16:9', ratio: 16 / 9 },
];

/** "1600 × 900" no tamanho escolhido (Personalizar tamanho, %). */
const scaled = (size, pct, ratio) => {
  if (!size) return null;
  const w = Math.max(1, Math.round((size[0] * pct) / 100));
  return [w, ratio ? Math.max(1, Math.round(w / ratio)) : Math.max(1, Math.round((size[1] * pct) / 100))];
};
const sizeAt = (size, pct, ratio) => { const s = scaled(size, pct, ratio); return s ? `${s.join(' × ')} px` : ''; };

/** Imagem solta do Banner ou do Sobre (block): envio, texto alternativo e Personalizar tamanho. */
export default function BannerImagePanel({ draft, update, api, errors, limits, images, device, block = 'banner', preset = 'banner-image' }) {
  const banner = draft[block];
  // Desktop e Mobile independentes: Tamanho e Aspecto do dispositivo selecionado
  const mob = device === 'mobile';
  const scaleKey = mob ? 'imageScaleMobile' : 'imageScale';
  const aspectKey = mob ? 'imageAspectMobile' : 'imageAspect';
  const scale = banner[scaleKey] ?? banner.imageScale ?? 100;
  const aspect = banner[aspectKey] ?? banner.imageAspect ?? '';
  const ratio = ASPECTS.find((a) => a.value === aspect)?.ratio ?? null;
  const setImage = (image) => {
    update(`${block}.image`, image);
    update(`${block}.imageVisible`, Boolean(image));
    update(`${block}.imageMobile`, Boolean(image));
  };
  const policy = images[preset];
  const upload = useImageUpload({ api, preset, policy, onChange: setImage });
  const uploadError = upload.uploadError || errors[`${block}.image`];
  // Prévia: moldura 4:5 (referência 400 × 500). Original = a foto inteira (contain);
  // com Aspecto escolhido, a foto aparece recortada nele (cover), encostando na largura ou na altura da moldura
  const fit = ratio ? (ratio >= FRAME_RATIO ? 'w' : 'h') : undefined;
  return (
    <>
      <div className="edweb_preview_image">
        <span className="edweb_rotulo">Imagem {mob ? 'Mobile' : 'Desktop'}</span>
        <div className="edweb_viewer">
          <div className="edweb_viewer_wrap" data-fit={fit} style={ratio ? { '--ed-aspect': ratio } : undefined}>
            <ImageUploadItem policy={policy} value={banner.image} classes={{ img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }} />
          </div>
        </div>
      </div>
      <ImageUploadDetails value={banner.image} className="edweb_meta" />
      <div className="edweb_buttons">
        <label className={`edweb_btn${upload.busy ? ' is-busy' : ''}`}>
          <span className="edweb_icon"><Icon name="upload" /></span>
          <span className="edweb_texto">{upload.busy ? 'Otimizando…' : banner.image ? 'Trocar imagem' : 'Enviar imagem'}</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload.onFile} disabled={upload.busy} />
        </label>
        {banner.image && <button type="button" className="edweb_btn" onClick={() => setImage(null)}><span className="edweb_texto">Remover imagem</span></button>}
      </div>
      {uploadError && <p className="edweb_error" role="alert">{uploadError}</p>}
      {policy?.recommend && (
        <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{policy.recommend}</p>
      )}
      {banner.image && <TextField label="Texto alternativo" hint="Descreva a imagem para leitores de tela."
        value={banner.imageAlt} maxLength={limits.imageAltMax} error={errors[`${block}.imageAlt`]}
        onChange={(value) => update(`${block}.imageAlt`, value)} />}
      {/* Sempre visível: sem foto, o tamanho vale para o retângulo "falta imagem" (e depois para a foto) */}
      <RangeField classes={RANGE_CLASSES} label={`Tamanho (${mob ? 'Mobile' : 'Desktop'})`} unit="%" min={10} max={200} value={scale}
        onChange={(v) => update(`${block}.${scaleKey}`, v)}
        hint={`100% = tamanho real da imagem. No site: ${sizeAt(banner.image ? [banner.image.width, banner.image.height] : policy?.placeholder, scale, ratio)}. A imagem nunca passa das bordas do bloco: se não couber, para no limite.`} />
      {scale !== 100 && (
        <div className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => update(`${block}.${scaleKey}`, 100)}><span className="edweb_texto">Voltar para 100%</span></button>
        </div>
      )}
      <div className="edweb_botoes_segmentados">
        <span className="edweb_rotulo">Aspecto ({mob ? 'Mobile' : 'Desktop'})</span>
        <Segmented label="Aspecto da imagem" value={aspect} options={ASPECTS} classes={SEGMENTED_CLASSES}
          onChange={(v) => update(`${block}.${aspectKey}`, v)} />
        <p className="edweb_hint">
          Original = a proporção da própria foto. Nas outras, a foto é recortada no centro para caber na proporção escolhida.
          Desktop e Mobile são independentes: o que muda aqui vale só para o {mob ? 'celular' : 'computador'}.
        </p>
      </div>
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

/**
 * Posição da Imagem (Banner › Imagem do Banner › Posição; Sobre também): .edweb_preview_position, grade 5 × 3
 * em medidas exatas de uma prévia 1200 × 675. Colunas: a 1ª e a 5ª encostam nas bordas (ax start/end), as do meio
 * ficam centralizadas no ponto (x 30/50/70). Linhas: em cima (ay start), no meio (center), embaixo (end).
 */
const IMG_COLS = [[10, 'start', 'à esquerda'], [30, 'center', '2ª coluna'], [50, 'center', 'no centro'], [70, 'center', '4ª coluna'], [90, 'end', 'à direita']];
const IMG_ROWS = [[17, 'start', 'Em cima'], [50, 'center', 'No meio'], [83, 'end', 'Embaixo']];
const IMG_POINTS = IMG_ROWS.flatMap(([y, ay, row], r) => IMG_COLS.map(([x, ax, col], c) => ({
  key: `${r + 1}-${c + 1}`, name: `${row}, ${col}`, pos: { x, y, ax, ay }, style: { '--col': c, '--row': r },
})));
const IMG_POSITIONS = IMG_POINTS.map((p) => [p.key, p.name, p.style]);

export function ImagePositionPanel({ draft, update, device, block = 'banner' }) {
  const mobile = device === 'mobile';
  const posKey = mobile ? 'imagePositionMobile' : 'imagePosition';
  const cur = draft[block][posKey] ?? draft[block].imagePosition;
  // Posição salva fora dos 15 pontos (grades antigas): nenhum marcado até escolher um
  const value = IMG_POINTS.find((p) => p.pos.x === cur?.x && p.pos.y === cur?.y && p.pos.ax === cur?.ax && p.pos.ay === cur?.ay)?.key ?? null;
  return (
    <PosicaoTexto component="edweb_preview_position" points="grid" largePoints size={[1200, 675]}
      label={`Posição da imagem (${mobile ? 'Mobile' : 'Desktop'})`} positions={IMG_POSITIONS} value={value}
      onChange={(key) => update(`${block}.${posKey}`, IMG_POINTS.find((p) => p.key === key).pos)} />
  );
}

/** value/onPick: usar a grade para outra coisa (ex.: o .container-element); sem eles, a imagem do Banner. */
export function BannerImagePositionPanel({ draft, update, device, grid = '4x4', value, onPick, noun = 'da imagem', block = 'banner' }) {
  const { cols, rows, cells } = GRIDS[grid] ?? GRIDS['4x4'];
  // Imagem: a posição do dispositivo selecionado (Desktop e Mobile independentes)
  const posKey = device === 'mobile' ? 'imagePositionMobile' : 'imagePosition';
  const current = value ?? draft[block][posKey] ?? draft[block].imagePosition;
  const pick = onPick ?? ((pos) => update(`${block}.${posKey}`, pos));
  return <Field label={`Posição ${noun} (${{ '4x4': '4 x 4', '5x5': '5 x 5', '8x8': '8 x 8', '10x10': '10 x 10' }[grid] ?? grid})${!value && device ? ` — ${device === 'mobile' ? 'Mobile' : 'Desktop'}` : ''}`}>{() => (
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
export function BannerImageMobilePanel({ draft, update, block = 'banner' }) {
  return (
    <>
      <Toggle label="Exibir a imagem no celular" checked={draft[block].imageMobile !== false}
        onChange={(v) => update(`${block}.imageMobile`, v)} />
      <p className="ed-field__hint">
        Desligado: a imagem some em telas de celular (até 767 px) e o texto {block === 'banner' ? 'do Banner' : 'do bloco'} fica com a tela toda. No computador e no tablet ela continua aparecendo.
      </p>
    </>
  );
}