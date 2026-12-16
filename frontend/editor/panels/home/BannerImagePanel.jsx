import { Field, Icon, RangeField, Segmented, TextField } from '../../ui/index.js';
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

/**
 * Imagem do bloco (block): envio, texto alternativo e Personalizar tamanho.
 * field: 'image' = Imagem absoluta (padrão); 'relImage' = Imagem relativa (mesmos campos com outro prefixo).
 * edgeHint: a frase do limite, no fim da dica do Tamanho.
 * mobileFile (Imagem relativa): no Mobile, envia outro arquivo só para o celular (`${field}SrcMobile`; sem ele, o do Desktop).
 */
export default function BannerImagePanel({ draft, update, api, errors, limits, images, device, block = 'banner', preset = 'banner-image', field = 'image',
  edgeHint = 'A imagem nunca passa das bordas do bloco: se não couber, para no limite.', focus = false, mobileFile = false, scale: withScale = true, aspect: withAspect = true }) {
  const banner = draft[block];
  // Desktop e Mobile independentes: Tamanho e Aspecto do dispositivo selecionado
  const mob = device === 'mobile';
  const scaleKey = mob ? `${field}ScaleMobile` : `${field}Scale`;
  const aspectKey = mob ? `${field}AspectMobile` : `${field}Aspect`;
  const scale = banner[scaleKey] ?? banner[`${field}Scale`] ?? 100;
  const aspect = banner[aspectKey] ?? banner[`${field}Aspect`] ?? '';
  const ratio = ASPECTS.find((a) => a.value === aspect)?.ratio ?? null;
  // Imagem Mobile: no celular, o arquivo próprio (srcKey) ou, sem ele, o do Desktop
  const srcKey = `${field}SrcMobile`;
  const ownMobile = mob && mobileFile;
  const shown = ownMobile ? banner[srcKey] ?? banner[field] : banner[field];
  const hasOwn = ownMobile && Boolean(banner[srcKey]);
  const setImage = (image) => {
    if (ownMobile) {
      update(`${block}.${srcKey}`, image);
      if (image) update(`${block}.${field}Mobile`, true);
      return;
    }
    update(`${block}.${field}`, image);
    update(`${block}.${field}Visible`, Boolean(image));
    update(`${block}.${field}Mobile`, Boolean(image) || (mobileFile && Boolean(banner[srcKey])));
  };
  const policy = images[preset];
  const upload = useImageUpload({ api, preset, policy, onChange: setImage });
  const uploadError = upload.uploadError || errors[`${block}.${ownMobile ? srcKey : field}`];
  // Prévia: moldura 4:5 (referência 400 × 500). Original = a foto inteira (contain);
  // com Aspecto escolhido, a foto aparece recortada nele (cover), encostando na largura ou na altura da moldura
  const fit = ratio ? (ratio >= FRAME_RATIO ? 'w' : 'h') : undefined;
  return (
    <>
      <div className="edweb_preview_image">
        <span className="edweb_rotulo">Imagem {mob ? 'Mobile' : 'Desktop'}</span>
        <div className="edweb_viewer">
          <div className="edweb_viewer_wrap" data-fit={fit} style={ratio ? { '--ed-aspect': ratio } : undefined}>
            <ImageUploadItem policy={policy} value={shown} classes={{ img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }} />
          </div>
        </div>
      </div>
      <ImageUploadDetails value={shown} className="edweb_meta" />
      {ownMobile && (
        <p className="edweb_hint">{hasOwn ? 'Imagem só do celular: o computador continua com a do Desktop.' : banner[field] ? 'O celular usa a imagem do Desktop. Envie outra para usar uma imagem só no celular.' : 'Envie uma imagem só para o celular (o computador usa a do Desktop).'}</p>
      )}
      <div className="edweb_buttons">
        <label className={`edweb_btn${upload.busy ? ' is-busy' : ''}`}>
          <span className="edweb_icon"><Icon name="upload" /></span>
          <span className="edweb_texto">{upload.busy ? 'Otimizando…' : ownMobile ? (hasOwn ? 'Trocar imagem Mobile' : 'Enviar imagem Mobile') : banner[field] ? 'Trocar imagem' : 'Enviar imagem'}</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload.onFile} disabled={upload.busy} />
        </label>
        {(ownMobile ? hasOwn : banner[field]) && <button type="button" className="edweb_btn" onClick={() => setImage(null)}>
          <span className="edweb_texto">{ownMobile ? 'Remover imagem Mobile' : 'Remover imagem'}</span></button>}
      </div>
      {uploadError && <p className="edweb_error" role="alert">{uploadError}</p>}
      {policy?.recommend && (
        <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{policy.recommend}</p>
      )}
      {(banner[field] || (mobileFile && banner[srcKey])) && <TextField label="Texto alternativo" hint="Descreva a imagem para leitores de tela."
        value={banner[`${field}Alt`]} maxLength={limits.imageAltMax ?? 160} error={errors[`${block}.${field}Alt`]}
        onChange={(value) => update(`${block}.${field}Alt`, value)} />}
      {/* Sempre visível: sem foto, o tamanho vale para o retângulo "falta imagem" (e depois para a foto) */}
      {withScale && (
        <>
          <RangeField classes={RANGE_CLASSES} label={`Tamanho (${mob ? 'Mobile' : 'Desktop'})`} unit="%" min={10} max={200} value={scale}
            onChange={(v) => update(`${block}.${scaleKey}`, v)}
            hint={`100% = tamanho real da imagem. No site: ${sizeAt(shown ? [shown.width, shown.height] : policy?.placeholder, scale, ratio)}. ${edgeHint}`} />
          {scale !== 100 && (
            <div className="edweb_buttons">
              <button type="button" className="edweb_btn" onClick={() => update(`${block}.${scaleKey}`, 100)}><span className="edweb_texto">Voltar para 100%</span></button>
            </div>
          )}
        </>
      )}
      {withAspect && <AspectField value={aspect} mob={mob} onChange={(v) => update(`${block}.${aspectKey}`, v)} />}
      {/* Foco do recorte (Imagem relativa): só quando o Aspecto recorta a foto */}
      {focus && ratio && <ImageFocus b={banner} update={update} block={block} field={field} mob={mob} />}
    </>
  );
}

/**
 * Tamanho (% do tamanho real, 10–200) da imagem do dispositivo selecionado — usado na Posição da Imagem relativa do
 * Topo da página (2026-12-15). size = [largura, altura] da foto mostrada (ou do retângulo "falta imagem").
 */
function ScaleField({ b, update, block, field, mob, size, ratio, edgeHint }) {
  const scaleKey = mob ? `${field}ScaleMobile` : `${field}Scale`;
  const scale = b[scaleKey] ?? b[`${field}Scale`] ?? 100;
  // Sem "Voltar para 100%" (Topo da página, 2026-12-15)
  return (
    <RangeField classes={RANGE_CLASSES} label={`Tamanho (${mob ? 'Mobile' : 'Desktop'})`} unit="%" min={10} max={200} value={scale}
      onChange={(v) => update(`${block}.${scaleKey}`, v)}
      hint={`100% = tamanho real da imagem. No site: ${sizeAt(size, scale, ratio)}. ${edgeHint}`} />
  );
}

/** Aspecto da imagem (Desktop ou Mobile, independentes). */
function AspectField({ value, mob, onChange }) {
  return (
    <div className="edweb_botoes_segmentados">
      <span className="edweb_rotulo">Aspecto ({mob ? 'Mobile' : 'Desktop'})</span>
      <Segmented label="Aspecto da imagem" value={value} options={ASPECTS} classes={SEGMENTED_CLASSES} onChange={onChange} />
      <p className="edweb_hint">
        Original = a proporção da própria foto. Nas outras, a foto é recortada no centro para caber na proporção escolhida.
        Desktop e Mobile são independentes: o que muda aqui vale só para o {mob ? 'celular' : 'computador'}.
      </p>
    </div>
  );
}

/** Mesmas chaves de App\Content\BlockGlobals::REL_FOCUS. */
const FOCUS = [
  { value: 'top', label: 'Em cima' },
  { value: 'center', label: 'Centro' },
  { value: 'bottom', label: 'Embaixo' },
];
/** Foco da imagem: que parte da foto fica visível quando o Aspecto recorta. Mobile vazio = igual ao Desktop. */
function ImageFocus({ b, update, block, field, mob }) {
  const options = mob ? [{ value: '', label: 'Igual ao Desktop' }, ...FOCUS] : FOCUS;
  const value = mob ? (b[`${field}FocusMobile`] ?? '') : (b[`${field}Focus`] ?? 'center');
  return (
    <div className="edweb_botoes_segmentados">
      <span className="edweb_rotulo">Foco da imagem ({mob ? 'Mobile' : 'Desktop'})</span>
      <Segmented label="Foco da imagem" value={value} options={options} classes={SEGMENTED_CLASSES}
        onChange={(v) => update(`${block}.${field}Focus${mob ? 'Mobile' : ''}`, mob ? (v || null) : v)} />
      <p className="edweb_hint">
        Com o Aspecto recortando a foto, escolhe a parte que fica visível (ex.: Em cima = não corta a cabeça de uma pessoa).
      </p>
    </div>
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

/**
 * Imagem relativa › Posição: alinhamento na largura da coluna (Esquerda / Centro / Direita), Desktop e Mobile.
 * Mobile vazio ("Igual ao Desktop") = segue o Desktop. A ordem entre os elementos se escolhe arrastando no Container.
 */
const REL_ALIGNS = [
  { value: 'left', label: 'Esquerda' },
  { value: 'center', label: 'Centro' },
  { value: 'right', label: 'Direita' },
];
/** sizeAspect (Topo da página, 2026-12-15): Tamanho e Aspecto vêm da aba Imagem para cá, logo depois do Alinhamento. */
export function RelImageAlignPanel({ draft, update, device, block, images, limits, proto = false, sizeAspect = false, preset = 'block-image' }) {
  const mob = device === 'mobile';
  const b = draft[block] ?? {};
  const options = mob ? [{ value: '', label: 'Igual ao Desktop' }, ...REL_ALIGNS] : REL_ALIGNS;
  const value = mob ? (b.relImageAlignMobile ?? '') : (b.relImageAlign ?? 'left');
  const aspectKey = mob ? 'relImageAspectMobile' : 'relImageAspect';
  const aspect = b[aspectKey] ?? b.relImageAspect ?? '';
  const shown = (mob ? b.relImageSrcMobile : null) ?? b.relImage;
  const size = shown ? [shown.width, shown.height] : images?.[preset]?.placeholder;
  return (
    <>
    <div className="edweb_botoes_segmentados">
      <span className="edweb_rotulo">Alinhamento ({mob ? 'Mobile' : 'Desktop'})</span>
      <Segmented label="Alinhamento da imagem" value={value} options={options} classes={SEGMENTED_CLASSES}
        onChange={(v) => update(`${block}.${mob ? 'relImageAlignMobile' : 'relImageAlign'}`, mob ? (v || null) : v)} />
      <p className="edweb_hint">
        {proto
          ? 'Alinha a imagem dentro do img_container. '
          : 'A imagem fica no fluxo do bloco (não passa por cima do texto), logo depois do Botão CTA; no Container, a ordem segue o arrastar. '}
        {mob ? 'Igual ao Desktop = usa o alinhamento do computador.' : 'O Mobile pode ter um alinhamento próprio.'}
      </p>
    </div>
    {sizeAspect && (
      <>
        <ScaleField b={b} update={update} block={block} field="relImage" mob={mob} size={size}
          ratio={ASPECTS.find((a) => a.value === aspect)?.ratio ?? null}
          edgeHint="A altura acompanha (Aspecto); o img_container tem o tamanho da imagem." />
        <AspectField value={aspect} mob={mob} onChange={(v) => update(`${block}.${aspectKey}`, v)} />
      </>
    )}
    {proto ? (
      <>
        <AspectField value={b[aspectKey] ?? b.relImageAspect ?? ''} mob={mob} onChange={(v) => update(`${block}.${aspectKey}`, v)} />
        <RelImageBox b={b} update={update} block={block} mob={mob} />
      </>
    ) : <RelImageMargins b={b} update={update} block={block} mob={mob} reset={!sizeAspect} />}
    {/* Topo da página (2026-12-15): o Arredondamento veio de Estilo › Aparência e é o último ajuste da Posição */}
    {sizeAspect && (
      <RangeField classes={RANGE_CLASSES} label="Arredondamento (border-radius)" unit="px" min={0} max={limits?.imageRadiusMax ?? 40}
        value={b.relImageRadius ?? 16} onChange={(v) => update(`${block}.relImageRadius`, v)} />
    )}
    </>
  );
}

/** = App\Content\BlockGlobals::REL_BOX (+ REL_MARGIN.max para as margens). */
const REL_BOX = { sizeMin: 10, boxMin: 80, boxMax: 1600, marginMax: 160 };
const REL_SIDES = [['Mt', 'Margem top'], ['Mr', 'Margem right'], ['Mb', 'Margem bottom'], ['Ml', 'Margem left']];
/**
 * img_container (protótipo, 2026-12-15): Tamanho da imagem (% do img_container; a altura acompanha), Largura do
 * img_container (px) e as margens dele dentro do Container. Mobile: sem valor próprio, mostra e segue o Desktop;
 * ao mover, o celular usa o escolhido ("Igual ao Desktop" volta).
 * Largura sem valor salvo = automático: a largura real da foto × o Tamanho antigo (o visual de antes).
 */
function RelImageBox({ b, update, block, mob }) {
  const img = (mob ? b.relImageSrcMobile : null) ?? b.relImage;
  const autoBox = Math.max(REL_BOX.boxMin, Math.min(REL_BOX.boxMax, Math.round(((img?.width ?? 400) * (b[mob ? 'relImageScaleMobile' : 'relImageScale'] ?? b.relImageScale ?? 100)) / 100)));
  const field = (name, label, unit, min, max, desk, what) => {
    const own = mob ? b[`${name}Mobile`] ?? null : null;
    const key = `${block}.${name}${mob ? 'Mobile' : ''}`;
    return (
      <RangeField key={name} classes={RANGE_CLASSES} label={`${label} (${mob ? 'Mobile' : 'Desktop'})`} unit={unit} min={min} max={max}
        value={own ?? desk} onChange={(v) => update(key, v)}
        hint={mob && own === null ? `Segue o Desktop (${desk} ${unit}) até você mover.` : what}
        after={mob && own !== null && (
          <span className="edweb_buttons">
            <button type="button" className="edweb_btn" onClick={() => update(key, null)}>
              <span className="edweb_texto">Igual ao Desktop</span>
            </button>
          </span>
        )} />
    );
  };
  return (
    <>
      {field('relImageSize', 'Tamanho', '%', REL_BOX.sizeMin, 100, b.relImageSize ?? 100, 'Largura da imagem em % do img_container; a altura acompanha (Aspecto).')}
      {field('relImageBox', 'Largura do img_container', 'px', REL_BOX.boxMin, REL_BOX.boxMax, b.relImageBox ?? autoBox,
        b.relImageBox == null && !mob ? 'Automático (largura real da foto) até você mover. Nunca passa da largura do Container.' : 'Largura da caixa da imagem. Nunca passa da largura do Container.')}
      {REL_SIDES.map(([s, label]) => field(`relImage${s}`, label, 'px', 0, REL_BOX.marginMax, b[`relImage${s}`] ?? (s === 'Mt' || s === 'Mb' ? b.relImageMarginY ?? 12 : b.relImageMarginX ?? 0),
        'Espaço do img_container dentro do Container.'))}
    </>
  );
}

/** Padrões = App\Content\BlockGlobals::REL_MARGIN (o visual de antes). */
const REL_MARGIN = { max: 160, X: 0, Y: 12 };
/**
 * Imagem relativa › Posição › Margens: horizontal (dos lados) e vertical (em cima e embaixo), em px.
 * Mobile: sem valor próprio, mostra e segue o Desktop; ao mover, o celular usa exatamente o escolhido.
 */
// reset false (Topo da página, 2026-12-15): sem "Voltar para 0 px / 12 px" no Desktop; o "Igual ao Desktop" do Mobile fica
function RelImageMargins({ b, update, block, mob, reset = true }) {
  const row = (axis, label, what) => {
    const desk = b[`relImageMargin${axis}`] ?? REL_MARGIN[axis];
    const own = mob ? b[`relImageMargin${axis}Mobile`] ?? null : null;
    const value = own ?? desk;
    const key = `${block}.relImageMargin${axis}${mob ? 'Mobile' : ''}`;
    const isDefault = mob ? own === null : desk === REL_MARGIN[axis];
    return (
      <RangeField key={axis} classes={RANGE_CLASSES} label={`${label} (${mob ? 'Mobile' : 'Desktop'})`} unit="px" min={0} max={REL_MARGIN.max}
        value={value} onChange={(v) => update(key, v)}
        hint={mob && own === null ? `Segue o Desktop (${desk} px) até você mover.` : what}
        after={!isDefault && (mob || reset) && (
          <span className="edweb_buttons">
            <button type="button" className="edweb_btn" onClick={() => update(key, mob ? null : REL_MARGIN[axis])}>
              <span className="edweb_texto">{mob ? 'Igual ao Desktop' : `Voltar para ${REL_MARGIN[axis]} px`}</span>
            </button>
          </span>
        )} />
    );
  };
  return (
    <>
      {row('X', 'Margem horizontal', 'Espaço dos lados da imagem (a imagem nunca passa da coluna: se não couber, diminui).')}
      {row('Y', 'Margem vertical', 'Espaço em cima e embaixo da imagem.')}
    </>
  );
}
