/** Contact › Campos do formulário › Captcha: imagem do quebra-cabeça e Estilos prontos (forma da peça). */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../ui/index.js';

/** Mesmas formas de App\Security\Captcha::STYLES no PHP. */
const STYLES = [
  { id: 'puzzle', name: 'Peça clássica', desc: 'A peça de quebra-cabeça tradicional, com encaixes.', d: 'M4 8h5a3 3 0 1 1 6 0h4v4.5a3 3 0 1 1 0 6V21H4z' },
  { id: 'circle', name: 'Círculo', desc: 'Uma peça redonda, simples e fácil de ver.', d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' },
  { id: 'shield', name: 'Escudo', desc: 'Um escudo: combina com a ideia de segurança.', d: 'M4 4h16v8c0 4-3.5 7.2-8 9-4.5-1.8-8-5-8-9z' },
  { id: 'star', name: 'Estrela', desc: 'Uma estrela de cinco pontas, bem marcante.', d: 'M12 2.5l2.6 6 6.4.6-4.9 4.3 1.5 6.3L12 16.4 6.4 19.7l1.5-6.3L3 9.1l6.4-.6z' },
  { id: 'hexagon', name: 'Hexágono', desc: 'Um hexágono, com cara de colmeia.', d: 'M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z' },
];

/** Prévia: o desafio como o visitante vê, com a peça já no encaixe (gerado pelo servidor). */
function CaptchaPreview({ api, style, image }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const seq = useRef(0);
  const load = () => {
    const n = ++seq.current;
    setError('');
    api.captchaPreview(style, image?.file ?? null)
      .then((d) => { if (n === seq.current) setData(d); })
      .catch((e) => { if (n === seq.current) setError(e.message); });
  };
  useEffect(load, [style, image?.file]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ed-captcha-preview">
      {error && <p className="ed-field__error">{error}</p>}
      {data && (
        <div className="ed-captcha-preview__stage">
          <img src={data.bg} alt="Prévia do captcha" />
          <img className="ed-captcha-preview__piece" src={data.piece} alt=""
            style={{ left: `${(data.x / data.w) * 100}%`, top: `${(data.y / data.h) * 100}%`, width: `${(data.size / data.w) * 100}%` }} />
        </div>
      )}
      <Button icon="undo" onClick={load}>Gerar outro exemplo</Button>
      <p className="ed-field__hint">Cada visitante recebe um desafio diferente: posição, recorte e luz mudam a cada vez.</p>
    </div>
  );
}

/** Captcha › Imagem: envio da imagem usada no quebra-cabeça (fica guardada fora da pasta pública). */
export function CaptchaImagePanel({ draft, update, api, errors }) {
  const cap = draft.form.captcha;
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const input = useRef(null);

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Arquivo muito grande (máx. 10 MB).');
      return;
    }
    setBusy(true);
    setUploadError('');
    try {
      update('form.captcha.image', await api.captchaImage(file));
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="ed-recommend" role="status">
        O captcha é obrigatório para enviar o formulário: o visitante arrasta a peça até o encaixe. Tudo é conferido no servidor.
      </p>
      <CaptchaPreview api={api} style={cap.style} image={cap.image} />
      {(uploadError || errors['form.captcha.image']) && <p className="ed-field__error">{uploadError || errors['form.captcha.image']}</p>}
      <div className="ed-row">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onFile} />
        <Button icon="upload" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? 'Enviando…' : cap.image ? 'Trocar imagem' : 'Enviar imagem'}
        </Button>
        {cap.image && <Button onClick={() => update('form.captcha.image', null)}>Usar fundo automático</Button>}
      </div>
      <p className="ed-recommend"><strong>Resolução ideal</strong>960 × 480 px (2:1), JPG ou PNG, mínimo 640 × 320 px. Fotos com bastante detalhe e cor funcionam melhor. Sem imagem, o sistema gera um fundo colorido a cada desafio.</p>
      <p className="ed-field__hint">A imagem enviada não fica na pasta pública do site: ninguém consegue baixá-la para trapacear o quebra-cabeça.</p>
    </>
  );
}

/** Captcha › Estilos prontos: a forma da peça (5 modelos). */
export function CaptchaStylesPanel({ draft, update, api, noPreview = false }) {
  const cap = draft.form.captcha;
  return (
    <>
      <div className="ed-models" role="radiogroup" aria-label="Forma da peça do captcha">
        {STYLES.map((s) => (
          <button key={s.id} type="button" role="radio" aria-checked={cap.style === s.id}
            className={`ed-model${cap.style === s.id ? ' is-active' : ''}`} onClick={() => update('form.captcha.style', s.id)}>
            <span className="ed-model__preview ed-model__preview--captcha">
              <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path d={s.d} fill="currentColor" stroke="#fff" strokeWidth="1" /></svg>
            </span>
            <span className="ed-model__name">{s.name}</span>
            <span className="ed-model__desc">{s.desc}</span>
          </button>
        ))}
      </div>
      {!noPreview && <CaptchaPreview api={api} style={cap.style} image={cap.image} />}
    </>
  );
}

/** Form › ⚙ › Captcha (2026-12-21): Imagem e Estilos prontos juntos (uma prévia só, a da Imagem). */
export function CaptchaPanel(props) {
  return (
    <>
      <CaptchaImagePanel {...props} />
      <div className="edweb_title"><span className="edweb_rotulo">Estilos prontos</span></div>
      <CaptchaStylesPanel {...props} noPreview />
    </>
  );
}
