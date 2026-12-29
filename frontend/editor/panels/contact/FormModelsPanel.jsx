/** Form › Modelos (2026-12-29; mesmos valores de ContactPageSchema::FORM_MODELS no PHP): só a aparência. */
import { ACCENT, Bar, Btn, Info, Wire } from '../home/ContactPanels.jsx';

const Field = ({ x, y, w, h = 12, c }) => <rect x={x} y={y} width={w} height={h} rx="2" fill={c} fillOpacity=".06" stroke={c} strokeOpacity=".4" />;
const Line = ({ x, y, w, c }) => <rect x={x} y={y} width={w} height="1.5" fill={c} opacity=".5" />;
/** Campos em duas colunas + mensagem + botão, a partir de x, y. */
const Fields = ({ x, y, w, c }) => (<>
  <Field x={x} y={y} w={w / 2 - 3} c={c} /><Field x={x + w / 2 + 3} y={y} w={w / 2 - 3} c={c} />
  <Field x={x} y={y + 18} w={w} h={26} c={c} /><Btn x={x} y={y + 50} />
</>);
const Contacts = ({ x, y, c, w = 40 }) => [0, 14, 28, 42].map((d) => <Info key={d} x={x} y={y + d} c={c} w={w} />);

const FORM_MODELS = [
  {
    id: 'classic', name: 'Clássico (original)',
    desc: 'Campos com contorno e contatos num quadro ao lado.',
    wire: (c) => (<><Fields x={14} y={18} w={134} c={c} /><Field x={162} y={14} w={64} h={70} c={c} /><Contacts x={170} y={24} c={c} /></>),
  },
  {
    id: 'lines', name: 'Linhas',
    desc: 'Campos só com a linha de baixo, sem caixas; contatos ao lado de um traço na cor de destaque.',
    wire: (c) => (<>
      <Line x={14} y={26} w={62} c={c} /><Line x={86} y={26} w={62} c={c} /><Line x={14} y={42} w={134} c={c} /><Line x={14} y={64} w={134} c={c} /><Btn x={14} y={74} />
      <rect x="164" y="16" width="2" height="66" fill={ACCENT} /><Contacts x={174} y={24} c={c} />
    </>),
  },
  {
    id: 'card', name: 'Cartão único',
    desc: 'Campos e contatos dentro do mesmo cartão, com sombra.',
    wire: (c) => (<><Field x={8} y={6} w={224} h={88} c={c} /><Fields x={18} y={20} w={130} c={c} /><Contacts x={168} y={26} c={c} /></>),
  },
  {
    id: 'panel', name: 'Painel em destaque',
    desc: 'Contatos num painel cheio na cor de destaque do site, da altura do formulário.',
    wire: (c) => (<><Fields x={14} y={18} w={134} c={c} /><rect x="160" y="8" width="70" height="84" rx="5" fill={ACCENT} /><Contacts x={170} y={26} c="#ffffff" /></>),
  },
  {
    id: 'center', name: 'Centralizado',
    desc: 'Uma coluna estreita no meio da página, botão ao centro e contatos embaixo.',
    wire: (c) => (<>
      <Field x={65} y={6} w={52} h={10} c={c} /><Field x={123} y={6} w={52} h={10} c={c} /><Field x={65} y={21} w={110} h={24} c={c} /><Btn x={95} y={51} w={50} />
      <rect x="65" y="69" width="110" height="1" fill={c} opacity=".3" /><Info x={76} y={76} c={c} w={30} /><Info x={126} y={76} c={c} w={30} /><Bar x={100} y={88} w={40} c={c} o=".5" />
    </>),
  },
  {
    id: 'bar', name: 'Faixa de contatos',
    desc: 'Formulário na largura toda; embaixo, cada contato no seu quadro, lado a lado.',
    wire: (c) => (<>
      {[14, 86, 158].map((x) => <Field key={x} x={x} y={8} w={68} h={10} c={c} />)}<Field x={14} y={23} w={212} h={22} c={c} /><Btn x={14} y={50} />
      {[14, 68, 122, 176].map((x) => <g key={x}><Field x={x} y={70} w={50} h={20} c={c} /><Info x={x + 6} y={78} c={c} w={26} /></g>)}
    </>),
  },
];

export function FormModelsPanel({ draft, update }) {
  const f = draft.form;
  const current = f.model ?? 'classic';
  return (
    <>
      <p className="ed-recommend" role="status">O modelo muda só a aparência. Campos, contatos, posição e captcha continuam os mesmos.</p>
      <div className="ed-models" role="radiogroup" aria-label="Modelo do Form">
        {FORM_MODELS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={current === m.id}
            className={`ed-model${current === m.id ? ' is-active' : ''}`} onClick={() => update('form.model', m.id)}>
            <span className="ed-model__preview ed-model__preview--wire"><Wire bg={f.background}>{m.wire}</Wire></span>
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>
    </>
  );
}
