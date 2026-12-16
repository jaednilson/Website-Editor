/** Header › Modelos (mesmos valores de HeaderSchema::MODELS no PHP). */
import { CustomHeaderToggle, headerPageModels, updatePageModels } from './headerPageModels.jsx';

const ACCENT = '#c2410c';
const isDarkHex = (hex) => {
  const n = parseInt(String(hex).slice(1), 16);
  if (Number.isNaN(n)) return false;
  return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 150;
};

/** Modelos que ignoram a posição livre (HeaderSchema::FIXED_LAYOUT_MODELS): nenhum, todos aceitam arrastar. */
export const FIXED_LAYOUT_MODELS = [];

/** Modelo em que o logo fica fixo na linha de cima (não é arrastado). */
export const LOGO_ON_TOP = 'centered';

/**
 * Arrumação inicial aplicada ao escolher o modelo (depois tudo pode ser arrastado).
 * order = HeaderSchema::ITEMS · space = vãos antes, entre e depois dos itens (soma 100).
 */
const ORDER = ['logo', 'nav', 'social', 'search', 'phone', 'cta'];
const PRESETS = {
  navright: { order: ORDER, space: [0, 100, 0, 0, 0, 0, 0] }, // logo à esquerda; menu e botões juntos à direita
  centered: { order: ORDER, space: [0, 50, 0, 0, 0, 0, 50] }, // linha de baixo centralizada
};

/**
 * Miniatura 240×76: página cinza-clara com o header na cor atual.
 * frame: x, y, w, h e r da barra; row(fg, y): conteúdo da barra.
 */
function Wire({ bg, frame = { x: 0, y: 0, w: 240, h: 24, r: 0 }, extra, children }) {
  const fg = isDarkHex(bg) ? '#ffffff' : '#0f2a44';
  const { x, y, w, h, r } = frame;
  return (
    <svg className="ed-wire" viewBox="0 0 240 76" aria-hidden="true">
      <rect width="240" height="76" fill="#eef1f5" />
      <rect x="20" y={y + h + 14} width="120" height="7" rx="3.5" fill="#c9d1db" />
      <rect x="20" y={y + h + 26} width="160" height="4" rx="2" fill="#d8dee6" />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={bg} stroke="#d5dbe3" strokeWidth={r ? 1 : 0} />
      {!r && <rect x="0" y={y + h} width="240" height="1" fill="#d5dbe3" />}
      {extra}
      {children(fg)}
    </svg>
  );
}
const Logo = ({ x, y, fg }) => (<><rect x={x} y={y} width="10" height="10" rx="2" fill={ACCENT} /><rect x={x + 13} y={y + 3} width="22" height="4" rx="2" fill={fg} /></>);
const Nav = ({ x, y, fg, n = 4 }) => Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * 15} y={y} width="11" height="3" rx="1.5" fill={fg} opacity=".7" />);
const Cta = ({ x, y }) => <rect x={x} y={y} width="26" height="10" rx="5" fill={ACCENT} />;

const MODELS = [
  {
    id: 'overlay', name: 'Transparente sobre o banner',
    desc: 'No desktop, o header começa transparente e aparece sobre o banner de abertura de cada página.',
    wire: () => (
      <svg className="ed-wire" viewBox="0 0 240 76" aria-hidden="true">
        <rect width="240" height="76" fill="#25354e" />
        <path d="M0 74L62 48L99 64L180 37L240 55V76H0Z" fill="#526580" />
        <Logo x={12} y={7} fg="#fff" /><Nav x={92} y={11} fg="#fff" /><Cta x={202} y={7} />
        <rect x="85" y="37" width="70" height="5" rx="2" fill="#fff" />
      </svg>
    ),
  },
  {
    id: 'classic', name: 'Clássico (original)',
    desc: 'Uma linha, com posição livre: você arrasta os elementos para onde quiser.',
    wire: (bg) => <Wire bg={bg}>{(fg) => (<><Logo x={12} y={7} fg={fg} /><Nav x={92} y={10.5} fg={fg} /><Cta x={202} y={7} /></>)}</Wire>,
  },
  {
    id: 'navright', name: 'Menu à direita',
    desc: 'Logo à esquerda; menu, telefone e botão juntos à direita. Visual limpo e muito usado.',
    wire: (bg) => <Wire bg={bg}>{(fg) => (<><Logo x={12} y={7} fg={fg} /><Nav x={112} y={10.5} fg={fg} /><Cta x={202} y={7} /></>)}</Wire>,
  },
  {
    id: 'centered', name: 'Logo no topo',
    desc: 'Duas linhas no computador: logo centralizado em cima, menu e botões embaixo. Dá destaque à marca.',
    wire: (bg) => <Wire bg={bg} frame={{ x: 0, y: 0, w: 240, h: 36, r: 0 }}>{(fg) => (<><Logo x={102} y={5} fg={fg} /><Nav x={70} y={25} fg={fg} /><Cta x={140} y={21} /></>)}</Wire>,
  },
  {
    id: 'floating', name: 'Flutuante',
    desc: 'Barra arredondada que flutua sobre a página, afastada das bordas, com sombra suave.',
    wire: (bg) => <Wire bg={bg} frame={{ x: 8, y: 6, w: 224, h: 22, r: 8 }}>{(fg) => (<><Logo x={18} y={12} fg={fg} /><Nav x={92} y={15.5} fg={fg} /><Cta x={196} y={12} /></>)}</Wire>,
  },
  {
    id: 'compact', name: 'Compacto',
    desc: 'Mais baixo e sem sombra: sobra mais tela para o conteúdo. Bom com logo pequeno.',
    wire: (bg) => <Wire bg={bg} frame={{ x: 0, y: 0, w: 240, h: 16, r: 0 }}>{(fg) => (<><Logo x={12} y={3} fg={fg} /><Nav x={92} y={6.5} fg={fg} /><Cta x={202} y={3} /></>)}</Wire>,
  },
  {
    id: 'accent', name: 'Faixa de destaque',
    desc: 'Uma faixa laranja fina no topo do header, reforçando a cor da marca.',
    wire: (bg) => <Wire bg={bg} extra={<rect x="0" y="0" width="240" height="3" fill={ACCENT} />}>{(fg) => (<><Logo x={12} y={8} fg={fg} /><Nav x={92} y={11.5} fg={fg} /><Cta x={202} y={8} /></>)}</Wire>,
  },
];

export default function HeaderModelsPanel({ draft, update, pagePath }) {
  const page = headerPageModels(draft, pagePath);
  const model = page.model ?? 'classic';
  function select(id) {
    if (page.path !== '/') {
      updatePageModels(page, update, { model: id, layout: PRESETS[id] ?? page.layout });
    } else {
      update('model', id);
      if (PRESETS[id]) update('layout', PRESETS[id]);
    }
  }
  const bg = draft.background.color;
  return (
    <>
      <CustomHeaderToggle page={page} update={update} />
      <p className="ed-recommend" role="status">
        O modelo muda só a arrumação e a moldura do header. Logo, menu, telefone, botões, cores e CSS continuam os mesmos.
      </p>
      <div className="ed-models" role="radiogroup" aria-label="Modelo do header">
        {MODELS.filter((m) => page.custom || m.id === model).map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={model === m.id}
            disabled={!page.custom} className={`ed-model${model === m.id ? ' is-active' : ''}`} onClick={() => select(m.id)}>
            <span className="ed-model__preview ed-model__preview--wire">{m.wire(bg)}</span>
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
      <p className="ed-field__hint" role="status">
        Em todos os modelos os elementos podem ser arrastados (selecione um elemento e use a alça ↔).
        {model === LOGO_ON_TOP && ' Neste modelo o logo fica fixo no topo; os demais se movem na linha de baixo.'}
      </p>
      <p className="ed-field__hint">Para o celular, troque para Mobile (ícone do celular no topo da janela).</p>
    </>
  );
}
