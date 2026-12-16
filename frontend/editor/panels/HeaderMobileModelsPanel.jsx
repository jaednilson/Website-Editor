/** Header › Modelos › Mobile (mesmos valores de HeaderSchema::MOBILE_MODELS no PHP). */
import { CustomHeaderToggle, headerPageModels, updatePageModels } from './headerPageModels.jsx';

const ACCENT = '#c2410c';
const isDarkHex = (hex) => {
  const n = parseInt(String(hex).slice(1), 16);
  if (Number.isNaN(n)) return false;
  return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 150;
};

/* Miniatura da barra fechada ou da janela de navegação aberta. */
const W = 70; // largura do celular
const H = 112; // altura do celular
const BAR = 18; // altura da barra do header


function Phone({ x, bg, fg, bar, menu }) {
  return (
    <g transform={`translate(${x} 4)`}>
      <rect width={W} height={H} rx="8" fill="#eef1f5" stroke="#c9d1db" />
      <rect x="10" y={BAR + 10} width="34" height="5" rx="2.5" fill="#c9d1db" />
      <rect x="10" y={BAR + 20} width="50" height="3" rx="1.5" fill="#d8dee6" />
      <rect x="10" y={BAR + 27} width="44" height="3" rx="1.5" fill="#d8dee6" />
      <path d={`M0 8a8 8 0 0 1 8-8h${W - 16}a8 8 0 0 1 8 8v${BAR - 8}H0z`} fill={bg} />
      <rect x="0" y={BAR} width={W} height="1" fill="#d5dbe3" />
      {bar(fg)}
      {menu && menu(fg)}
    </g>
  );
}
const Logo = ({ x, y = 6, fg }) => (<><rect x={x} y={y} width="6" height="6" rx="1.5" fill={ACCENT} /><rect x={x + 8} y={y + 2} width="14" height="2.5" rx="1.2" fill={fg} /></>);
const Burger = ({ x, y = 5, fg, circle }) => (
  <>
    {circle && <circle cx={x + 4} cy={y + 4} r="6" fill={fg === '#ffffff' ? '#ffffff' : '#0f2a44'} />}
    {[0, 3, 6].map((d) => <rect key={d} x={x} y={y + 1 + d} width="8" height="1.4" rx=".7" fill={circle ? (fg === '#ffffff' ? '#0f2a44' : '#ffffff') : fg} />)}
  </>
);
const Call = ({ x, y = 4, fg }) => <circle cx={x + 5} cy={y + 5} r="4.6" fill="none" stroke={fg} strokeWidth="1.2" />;
const Lines = ({ x, y, w, fg, n = 4, gap = 9, center, chevron, dividers }) => Array.from({ length: n }, (_, i) => (
  <g key={i}>
    {dividers && i > 0 && <rect x={x} y={y + i * gap - 4} width={w} height=".6" fill={fg} opacity=".25" />}
    <rect x={center ? x + (w - w * 0.55) / 2 : x} y={y + i * gap} width={w * 0.55} height="2.4" rx="1.2" fill={fg} opacity=".75" />
    {chevron && <path d={`M${x + w - 3} ${y + i * gap - 1}l2 2.2-2 2.2`} fill="none" stroke={fg} strokeWidth=".9" opacity=".6" />}
  </g>
));
const Cta = ({ x, y, w = 30 }) => <rect x={x} y={y} width={w} height="7" rx="3.5" fill={ACCENT} />;
const Backdrop = ({ y = BAR + 1, h = H - BAR - 1 }) => <rect x="0" y={y} width={W} height={h} fill="#0f172a" opacity=".45" />;

function Wire({ bg, bar, menu }) {
  const fg = isDarkHex(bg) ? '#ffffff' : '#0f2a44';
  return (
    <svg className="ed-wire" viewBox="0 0 240 120" aria-hidden="true">
      <Phone x={85} bg={bg} fg={fg} bar={bar} menu={menu && ((f) => menu(f, bg))} />
    </svg>
  );
}

const MODELS = [
  {
    id: 'original',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Burger x={56} fg={fg} /></>),
    menu: (fg, bg) => (<><rect x="0" y={BAR + 1} width={W} height={H - BAR - 1} fill={bg} /><Lines x={10} y={BAR + 12} w={50} fg={fg} /><Cta x={10} y={BAR + 52} w={50} /></>),
  },
  {
    id: 'left',
    bar: (fg) => (<><Burger x={6} fg={fg} /><Logo x={20} fg={fg} /></>),
    menu: (fg, bg) => (<><Backdrop /><rect x="0" y={BAR + 1} width="50" height={H - BAR - 1} fill={bg} /><Lines x={8} y={BAR + 12} w={36} fg={fg} /><Cta x={8} y={BAR + 52} w={34} /></>),
  },
  {
    id: 'drawer',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Burger x={56} fg={fg} /></>),
    menu: (fg, bg) => (<><Backdrop /><path d={`M28 ${BAR + 1}h${W - 28}v${H - BAR - 9}a8 8 0 0 1-8 8H28z`} fill={bg} /><Lines x={34} y={BAR + 12} w={30} fg={fg} /><Cta x={34} y={BAR + 52} w={28} /></>),
  },
  {
    id: 'fullscreen',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Burger x={56} fg={fg} circle /></>),
    menu: (fg, bg) => (<><rect x="0" y={BAR + 1} width={W} height={H - BAR - 9} fill={bg} /><path d={`M0 ${H - 8}h${W}a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8z`} fill={bg} /><Lines x={5} y={BAR + 22} w={60} gap={12} fg={fg} center /><Cta x={20} y={BAR + 74} w={30} /></>),
  },
  {
    id: 'quick',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Call x={42} fg={fg} /><Burger x={57} fg={fg} /></>),
    menu: (fg, bg) => (<><rect x="0" y={BAR + 1} width={W} height={H - BAR - 1} fill={bg} /><Lines x={8} y={BAR + 12} w={54} gap={11} fg={fg} chevron dividers /><Cta x={8} y={BAR + 60} w={54} /></>),
  },
  {
    id: 'centered',
    bar: (fg) => (<><Burger x={6} fg={fg} /><Logo x={24} fg={fg} /><Call x={54} fg={fg} /></>),
    menu: (fg, bg) => (<><Backdrop /><rect x="5" y={BAR + 5} width={W - 10} height="66" rx="5" fill={bg} stroke="#c9d1db" strokeWidth=".6" /><Lines x={12} y={BAR + 16} w={46} fg={fg} /><Cta x={12} y={BAR + 56} w={46} /></>),
  },
];

const BAR_NAMES = {
  original: 'Logo à esquerda e menu à direita',
  left: 'Menu à esquerda do logo',
  fullscreen: 'Botão de menu circular',
  quick: 'Atalho de ligação ao lado do menu',
  centered: 'Logo centralizado',
};
const NAV_NAMES = {
  original: 'Lista abaixo da barra',
  left: 'Gaveta à esquerda',
  drawer: 'Gaveta à direita',
  fullscreen: 'Tela cheia',
  quick: 'Lista com divisórias e setas',
  centered: 'Cartão flutuante',
};

export default function HeaderMobileModelsPanel({ draft, update, pagePath, part }) {
  const page = headerPageModels(draft, pagePath);
  const isBar = part === 'bar';
  const barId = page.bar ?? 'original';
  const bar = MODELS.find((m) => m.id === barId) ?? MODELS[0];
  const selected = isBar ? (barId === 'drawer' ? 'original' : barId) : page.nav ?? 'original';
  const names = isBar ? BAR_NAMES : NAV_NAMES;
  const bg = draft.background.colorMobile || draft.background.color;
  return (
    <>
      <CustomHeaderToggle page={page} update={update} />
      <p className="ed-field__hint">{isBar ? 'Barra do header' : 'Janela de navegação'} no celular para a página {page.path}.</p>
      <div className="ed-models" role="radiogroup" aria-label={isBar ? 'Nav menu' : 'Site nav'}>
        {MODELS.filter((m) => names[m.id] && (page.custom || m.id === selected)).map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={selected === m.id}
            className={`ed-model${selected === m.id ? ' is-active' : ''}`}
            disabled={!page.custom} onClick={() => updatePageModels(page, update, { [part]: m.id })}>
            <span className="ed-model__preview ed-model__preview--wire">
              <Wire bg={bg} bar={isBar ? m.bar : bar.bar} menu={isBar ? null : m.menu} />
            </span>
            <span className="ed-model__name">{names[m.id]}</span>
          </button>
        ))}
      </div>
      {isBar && ['quick', 'centered'].includes(selected) && !draft.elements?.phone && (
        <p className="ed-warning" role="status">O atalho de ligação só aparece com o Telefone ligado em Elementos.</p>
      )}
    </>
  );
}
