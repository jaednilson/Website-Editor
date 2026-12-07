/** Header › Modelos › Mobile (mesmos valores de HeaderSchema::MOBILE_MODELS no PHP). */

const ACCENT = '#c2410c';
const isDarkHex = (hex) => {
  const n = parseInt(String(hex).slice(1), 16);
  if (Number.isNaN(n)) return false;
  return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 150;
};

/* Miniatura 240×120: dois celulares lado a lado — menu fechado | menu aberto. */
const W = 70; // largura do celular
const H = 112; // altura do celular
const BAR = 18; // altura da barra do header
const PHONES = [40, 130]; // x de cada celular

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
      <Phone x={PHONES[0]} bg={bg} fg={fg} bar={bar} />
      <Phone x={PHONES[1]} bg={bg} fg={fg} bar={bar} menu={(f) => menu(f, bg)} />
    </svg>
  );
}

const MODELS = [
  {
    id: 'original', name: 'Clássico (original)',
    desc: 'Logo à esquerda e ☰ à direita. O menu desce logo abaixo da barra.',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Burger x={56} fg={fg} /></>),
    menu: (fg, bg) => (<><rect x="0" y={BAR + 1} width={W} height={H - BAR - 1} fill={bg} /><Lines x={10} y={BAR + 12} w={50} fg={fg} /><Cta x={10} y={BAR + 52} w={50} /></>),
  },
  {
    id: 'left', name: 'Menu à esquerda',
    desc: '☰ à esquerda, ao lado do logo. O menu abre como gaveta pela esquerda.',
    bar: (fg) => (<><Burger x={6} fg={fg} /><Logo x={20} fg={fg} /></>),
    menu: (fg, bg) => (<><Backdrop /><rect x="0" y={BAR + 1} width="50" height={H - BAR - 1} fill={bg} /><Lines x={8} y={BAR + 12} w={36} fg={fg} /><Cta x={8} y={BAR + 52} w={34} /></>),
  },
  {
    id: 'drawer', name: 'Gaveta à direita',
    desc: 'Logo à esquerda e ☰ à direita. O menu abre como gaveta arredondada pela direita.',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Burger x={56} fg={fg} /></>),
    menu: (fg, bg) => (<><Backdrop /><path d={`M28 ${BAR + 1}h${W - 28}v${H - BAR - 9}a8 8 0 0 1-8 8H28z`} fill={bg} /><Lines x={34} y={BAR + 12} w={30} fg={fg} /><Cta x={34} y={BAR + 52} w={28} /></>),
  },
  {
    id: 'fullscreen', name: 'Tela cheia',
    desc: '☰ num círculo na cor da marca. O menu cobre a tela, com links grandes e centralizados.',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Burger x={56} fg={fg} circle /></>),
    menu: (fg, bg) => (<><rect x="0" y={BAR + 1} width={W} height={H - BAR - 9} fill={bg} /><path d={`M0 ${H - 8}h${W}a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8z`} fill={bg} /><Lines x={5} y={BAR + 22} w={60} gap={12} fg={fg} center /><Cta x={20} y={BAR + 74} w={30} /></>),
  },
  {
    id: 'quick', name: 'Ações rápidas',
    desc: 'Atalho de ligação (ícone do telefone) ao lado do ☰. O menu abre em lista, com divisórias e setas.',
    bar: (fg) => (<><Logo x={7} fg={fg} /><Call x={42} fg={fg} /><Burger x={57} fg={fg} /></>),
    menu: (fg, bg) => (<><rect x="0" y={BAR + 1} width={W} height={H - BAR - 1} fill={bg} /><Lines x={8} y={BAR + 12} w={54} gap={11} fg={fg} chevron dividers /><Cta x={8} y={BAR + 60} w={54} /></>),
  },
  {
    id: 'centered', name: 'Logo no centro',
    desc: '☰ à esquerda, logo no centro e atalho de ligação à direita. O menu abre como cartão flutuante.',
    bar: (fg) => (<><Burger x={6} fg={fg} /><Logo x={24} fg={fg} /><Call x={54} fg={fg} /></>),
    menu: (fg, bg) => (<><Backdrop /><rect x="5" y={BAR + 5} width={W - 10} height="66" rx="5" fill={bg} stroke="#c9d1db" strokeWidth=".6" /><Lines x={12} y={BAR + 16} w={46} fg={fg} /><Cta x={12} y={BAR + 56} w={46} /></>),
  },
];

export default function HeaderMobileModelsPanel({ draft, update }) {
  const model = draft.mobileModel ?? 'original';
  const bg = draft.background.colorMobile || draft.background.color;
  const phoneOn = draft.elements?.phone;
  return (
    <>
      <p className="ed-recommend" role="status">
        Modelos do celular: mudam a barra do header (posição do logo e do ☰) e o jeito como o menu abre.
        Logo, menu, telefone, botões, cores e CSS continuam os mesmos. Cada miniatura mostra o menu fechado e aberto.
      </p>
      <div className="ed-models" role="radiogroup" aria-label="Modelo do header no celular">
        {MODELS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={model === m.id}
            className={`ed-model${model === m.id ? ' is-active' : ''}`} onClick={() => update('mobileModel', m.id)}>
            <span className="ed-model__preview ed-model__preview--wire">
              <Wire bg={bg} bar={m.bar} menu={m.menu} />
            </span>
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
      {(model === 'quick' || model === 'centered') && !phoneOn && (
        <p className="ed-warning" role="status">O atalho de ligação só aparece com o Telefone ligado em Elementos.</p>
      )}
      <p className="ed-field__hint">Para ver no site, deixe a janela do navegador estreita (largura de celular) ou abra no celular.</p>
    </>
  );
}
