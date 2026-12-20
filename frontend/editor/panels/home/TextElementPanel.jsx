import { RangeField, Segmented } from '../../ui/index.js';
import TextPanel from './TextPanel.jsx';

// Mesmos valores de HomeSchema::WEIGHTS (as espessuras que o site baixa de cada fonte).
const WEIGHTS = [
  { value: 400, label: 'Normal' },
  { value: 600, label: 'Seminegrito' },
  { value: 700, label: 'Negrito' },
  { value: 800, label: 'Extra' },
];
// Árvores do doc_biblioteca_estilos.md (2026-12-20): ## Input Range e ## Botoes Segmentados com .edweb_title > .edweb_rotulo;
// as dicas em .edweb_wrap_info > .edweb_hint (## Texto ajuda)
const RANGE_CLASSES = { root: 'edweb_input_range', title: 'edweb_title', label: 'edweb_rotulo', range: 'edweb_range', info: 'edweb_wrap_info', hint: 'edweb_hint' };
const SEGMENTED_CLASSES = { root: 'edweb_botoes_segmentados', label: 'edweb_rotulo', bar: 'edweb_segmented', btn: 'edweb_segmented_btn', hint: 'edweb_hint' };

const get = (draft, path) => path.split('.').reduce((o, k) => o?.[k], draft);

/**
 * Componente de texto (Título, Subtítulo, Texto) — o mesmo em todo bloco (ver textElement.js):
 * texto → Personalização de div (largura) → Espessura da letra → Tamanho da fonte.
 * cfg: { block, field, label, noun, others, hint, rows, maxKey, sizeMin, sizeMax, defWeight, noWidth?, fixedSize? }
 * noWidth: sem a Largura da área · fixedSize: o tamanho é exato (não diminui sozinho em telas menores) — a Epígrafe.
 */
export default function TextElementPanel(props) {
  const { draft, update, limits, cfg, device } = props;
  const base = `${cfg.block}.${cfg.field}`;
  // Mobile: mostra o valor efetivo (o do Mobile ou, se não mudou, o do Desktop) e grava em <campo>Mobile.
  // O texto é o mesmo nos dois.
  const mobile = device === 'mobile';
  const sfx = mobile ? 'Mobile' : '';
  const weightPath = `${base}Weight${sfx}`;
  const widthPath = `${base}Width${sfx}`;
  const sizePath = `${base}Size${sfx}`;
  const weight = (mobile ? get(draft, weightPath) : null) ?? get(draft, `${base}Weight`) ?? cfg.defWeight;
  const width = (mobile ? get(draft, widthPath) : null) ?? get(draft, `${base}Width`) ?? 50;
  const sizeAuto = mobile && get(draft, sizePath) == null;
  const size = (mobile ? get(draft, sizePath) : null) ?? get(draft, `${base}Size`);
  // Tags edweb_ (docs/doc_estilos.md): as mesmas do Banner em todo bloco (2026-12-14)
  const edweb = true;
  return (
    <>
      <TextPanel {...props} path={base} maxKey={cfg.maxKey} label={cfg.label} rows={cfg.rows} hint={cfg.hint}
        singleLine={!cfg.paragraphs} paragraphs={!!cfg.paragraphs}
        component={edweb ? 'edweb_texto_input' : undefined} doc />

      {!cfg.noWidth && <RangeField classes={RANGE_CLASSES} label={`Largura da área do ${cfg.noun}`} unit="%" min={10} max={100} value={width}
        onChange={(v) => update(widthPath, v)}
        hint={`50% = largura atual. Mais = o ${cfg.noun} ocupa mais largura e quebra em menos linhas (o container cresce junto); menos = mais linhas. Só o ${cfg.noun} muda: ${cfg.others} continuam com a largura de sempre.`}
        after={width !== 50 && <>
          <span className="edweb_buttons">
            <button type="button" className="edweb_btn" onClick={() => update(widthPath, 50)}>
              <span className="edweb_texto">Voltar para 50%</span>
            </button>
          </span>
        </>} />}

      <div className="edweb_botoes_segmentados edweb-control">
        <div className="edweb_title"><span className="edweb_rotulo">Espessura da letra</span></div>
        <Segmented label="Espessura da letra" value={weight} onChange={(v) => update(weightPath, v)} options={WEIGHTS}
          classes={SEGMENTED_CLASSES} />
        <div className="edweb_wrap_info"><p className="edweb_hint">Do mais fino (Normal) ao mais grosso (Extra). São as espessuras que o site carrega de cada fonte.</p></div>
      </div>
      {edweb ? (
        <RangeField classes={RANGE_CLASSES} label="Tamanho da fonte" unit="px" min={limits[cfg.sizeMin]} max={limits[cfg.sizeMax]}
          value={size} onChange={(v) => update(sizePath, v)}
          hint={cfg.fixedSize ? <>
            {!mobile && <>Tamanho no computador.</>}
            {sizeAuto && <>Automático: no celular usa o mesmo tamanho do computador. Ao mover, o celular usa exatamente o tamanho escolhido.</>}
            {mobile && !sizeAuto && <>Tamanho exato no celular.</>}
          </> : <>
            {!mobile && <>Tamanho no computador. Em telas menores o {cfg.noun} diminui sozinho, proporcional à largura.</>}
            {sizeAuto && <>Automático: no celular o {cfg.noun} diminui sozinho, proporcional à largura. Ao mover, o celular usa exatamente o tamanho escolhido.</>}
            {mobile && !sizeAuto && <>Tamanho exato no celular.</>}
          </>} />
      ) : (
        <>
          <RangeField label="Tamanho da fonte" unit="px" min={limits[cfg.sizeMin]} max={limits[cfg.sizeMax]}
            value={size} onChange={(v) => update(sizePath, v)} />
          <p className="edweb_hint">
            {!mobile && <>Tamanho no computador. Em telas menores o {cfg.noun} diminui sozinho, proporcional à largura.</>}
            {sizeAuto && <>Automático: no celular o {cfg.noun} diminui sozinho, proporcional à largura. Ao mover, o celular usa exatamente o tamanho escolhido.</>}
            {mobile && !sizeAuto && <>Tamanho exato no celular.</>}
          </p>
        </>
      )}
    </>
  );
}

// Painéis com campos por dispositivo (prop device): o seletor All | Desktop | Mobile fica liberado (deviceSync.childHasDevices)
TextElementPanel.deviceAware = true;
