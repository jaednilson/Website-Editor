import { TextField } from '../ui/index.js';

const PHONE_ICON = 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6v4.4A17 17 0 0 1 3 4h4.4c0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z';

const Icon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d={PHONE_ICON} /></svg>
);

/** Modelos do Telefone (mesmos valores de HeaderSchema::PHONE_MODELS no PHP). */
const MODELS = [
  {
    id: 'simple',
    name: 'Simples',
    desc: 'Ícone e número. Discreto, ocupa pouco espaço.',
    preview: (p) => <span className="ed-phone-demo ed-phone-demo--simple"><Icon />{p.label}</span>,
  },
  {
    id: 'caption',
    name: 'Com chamada',
    desc: 'Ícone em destaque, uma chamada curta e o número maior. Convida a ligar.',
    preview: (p) => (
      <span className="ed-phone-demo ed-phone-demo--caption">
        <span className="ed-phone-demo__circle"><Icon /></span>
        <span className="ed-phone-demo__text"><small>{p.caption || 'Call us now'}</small><strong>{p.label}</strong></span>
      </span>
    ),
  },
  {
    id: 'button',
    name: 'Botão',
    desc: 'Número dentro de um botão com contorno. Parece clicável e combina com o botão de ação.',
    preview: (p) => <span className="ed-phone-demo ed-phone-demo--button"><Icon />{p.label}</span>,
  },
  {
    id: 'solid',
    name: 'Pílula cheia',
    desc: 'Número numa pílula preenchida com a cor da marca. Chama atenção sem competir com o botão de ação.',
    preview: (p) => <span className="ed-phone-demo ed-phone-demo--solid"><Icon />{p.label}</span>,
  },
  {
    id: 'icon',
    name: 'Só ícone',
    desc: 'Só um círculo com o telefone: ideal com o header cheio. O número aparece ao passar o mouse, no menu ☰ do celular e para leitores de tela.',
    preview: () => <span className="ed-phone-demo ed-phone-demo--icon"><Icon /></span>,
  },
];

/** Telefone › Modelos › Escolher modelo. */
export default function PhoneModelsPanel({ draft, update, errors, limits }) {
  const phone = draft.phone;
  return (
    <>
      <div className="ed-models" role="radiogroup" aria-label="Modelo do telefone">
        {MODELS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={phone.model === m.id}
            className={`ed-model${phone.model === m.id ? ' is-active' : ''}`}
            onClick={() => update('phone.model', m.id)}>
            <span className="ed-model__preview">{m.preview(phone)}</span>
            <span className="ed-model__name">{m.name}</span>
            <span className="ed-model__desc">{m.desc}</span>
          </button>
        ))}
      </div>

      {phone.model === 'caption' && (
        <TextField label="Chamada" hint="Texto pequeno acima do número. Também pode ser editado direto no header."
          value={phone.caption} maxLength={limits.captionMax} error={errors['phone.caption']}
          onChange={(v) => update('phone.caption', v)} />
      )}
      {!draft.elements.phone && (
        <p className="ed-warning" role="status">O telefone está desligado no header. Ligue em Fundo do header › Elementos ou na aba Telefone.</p>
      )}
    </>
  );
}
