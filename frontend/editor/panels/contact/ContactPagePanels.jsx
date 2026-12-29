/** Painéis específicos da página Contact (componente "contact"). */
import { useId, useState } from 'react';
import { Field, TextField } from '../../ui/index.js';
import { Textarea } from '../about/AboutPagePanels.jsx';
import { ContactInfoPanel } from '../home/ContactPanels.jsx';

/** Formulário › Envio: e-mail que recebe as mensagens + mensagens de sucesso/erro. */
export function FormSendPanel({ draft, update, errors, limits }) {
  const f = draft.form;
  return (
    <>
      <p className="ed-recommend" role="status">
        O e-mail de destino fica guardado só no servidor: ele nunca aparece no código da página (robôs não conseguem copiá-lo).
      </p>
      <TextField label="E-mail que recebe as mensagens" type="email" placeholder="contato@empresa.com" value={f.recipient}
        error={errors['form.recipient']} hint="Cada mensagem enviada pelo formulário chega neste e-mail (Responder vai direto para o visitante)."
        onChange={(v) => update('form.recipient', v.trim())} />
      <Textarea label="Mensagem de sucesso" value={f.successMessage} max={limits.messageMax} error={errors['form.successMessage']}
        onChange={(v) => update('form.successMessage', v)} />
      <Textarea label="Mensagem de erro" value={f.errorMessage} max={limits.messageMax} error={errors['form.errorMessage']}
        onChange={(v) => update('form.errorMessage', v)} />
    </>
  );
}

const LABELS = { name: 'Nome', email: 'E-mail', phone: 'Telefone', service: 'Serviço de interesse', message: 'Mensagem', captcha: 'Captcha (instrução)', dialogTitle: 'Popup do captcha (título)', sentTitle: 'Popup de enviado (título)' };

/** Campos › Rótulos: o texto de cada campo (no idioma do site). */
export function FormLabelsPanel({ draft, update, limits }) {
  return (
    <>
      <p className="ed-field__hint">Nome, e-mail e mensagem são obrigatórios; telefone e serviço são opcionais.</p>
      {Object.entries(LABELS).map(([k, name]) => (
        <TextField key={k} label={k in { captcha: 1, dialogTitle: 1, sentTitle: 1 } ? name : `Campo: ${name}`} value={draft.form.labels[k]} maxLength={limits.labelMax}
          onChange={(v) => update(`form.labels.${k}`, v)} />
      ))}
    </>
  );
}

/** Campos › Serviços: opções do campo "serviço de interesse" (um por linha; vazio = o campo some). */
export function FormServicesPanel({ draft, update, limits }) {
  const [text, setText] = useState(() => draft.form.services.join('\n'));
  const onChange = (v) => {
    setText(v);
    update('form.services', v.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, limits.servicesMax));
  };
  return (
    <>
      <Field label="Serviços (um por linha)" hint={`Até ${limits.servicesMax}. Sem nenhum serviço, o campo não aparece no formulário.`}>
        {(a11y) => <textarea className="ed-input" rows={8} value={text} onChange={(e) => onChange(e.target.value)} {...a11y} />}
      </Field>
      <p className="ed-field__hint">{draft.form.services.length} opção(ões) no campo.</p>
    </>
  );
}

/** Botão de envio: só o texto (o destino é o próprio formulário). */
export function FormSubmitPanel({ draft, update, limits }) {
  return (
    <TextField label="Texto do botão" value={draft.form.labels.submit} maxLength={limits.labelMax}
      hint="Ex.: Send message, Request a free estimate." onChange={(v) => update('form.labels.submit', v)} />
  );
}

/** Liga/desliga o quadro de contatos ao lado dos campos (2026-12-29; antes, a chave do elemento Info). Vale para Desktop e Mobile. */
function InfoSwitch({ draft, update }) {
  const id = useId();
  return (
    <div className="edweb_toggle_switch edweb-control">
      <div className="edweb_title"><span className="edweb_rotulo">Quadro de contatos</span></div>
      <div className="edweb_wrap_toggle">
        <input id={id} className="edweb_input_switch" type="checkbox" role="switch" checked={draft.form.infoVisible}
          onChange={(e) => update('form.infoVisible', e.target.checked, { allDevices: true })} />
        <label className="edweb_label" htmlFor={id}>Exibir contatos e redes sociais ao lado do formulário</label>
      </div>
    </div>
  );
}

/** Form › Contatos: mesma lista do footer (telefone, e-mail, área, horário). */
export const FormInfoPanel = (props) => (
  <>
    <InfoSwitch {...props} />
    <TextField label="Título do quadro" value={props.draft.form.infoTitle} maxLength={props.limits.titleMax}
      onChange={(v) => props.update('form.infoTitle', v)} />
    <ContactInfoPanel {...props} path="form.info" min={0} />
  </>
);

/** Form › Contatos › Redes sociais: um link completo por linha. */
export function FormSocialPanel({ draft, update, errors, limits }) {
  const [text, setText] = useState(() => draft.form.social.join('\n'));
  const onChange = (v) => {
    setText(v);
    update('form.social', v.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, limits.socialMax));
  };
  const error = Object.entries(errors).find(([k]) => k.startsWith('form.social'))?.[1];
  return (
    <Field label="Links das redes sociais (um por linha)" error={error}
      hint="Link completo, ex.: https://www.instagram.com/empresa/ — o nome (Instagram, Facebook...) aparece sozinho.">
      {(a11y) => <textarea className="ed-input" rows={5} value={text} onChange={(e) => onChange(e.target.value)} {...a11y} />}
    </Field>
  );
}
