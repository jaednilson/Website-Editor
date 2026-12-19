/**
 * Configurações do site › E-mail › SMTP: conta que envia as mensagens do formulário de contato.
 * Salva direto no servidor (fora do rascunho e do botão Publicar): a senha vai criptografada e nunca volta.
 */
import { useEffect, useState } from 'react';

export default function MailPanel({ api }) {
  const [cfg, setCfg] = useState(null);
  const [recipient, setRecipient] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);

  const apply = (r) => {
    setCfg(r.config);
    setRecipient(r.recipient || '');
  };

  useEffect(() => {
    api.mail('status').then(apply).catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [api]);

  if (!cfg) return <p className="ed-field__hint">{msg?.text ?? 'Carregando…'}</p>;

  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }));
  const call = async (what, action, body, ok) => {
    setBusy(what);
    setMsg(null);
    try {
      const r = await api.mail(action, body);
      if (r.config) apply(r);
      setMsg({ type: 'ok', text: ok ?? r.message });
      return true;
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setBusy('');
    }
  };
  const save = () => call('save', 'save', { config: cfg, password }).then((ok) => ok && setPassword(''));
  const test = () => call('test', 'test');
  const clear = () => {
    if (!window.confirm('Remover a configuração de e-mail? O formulário volta a usar o envio padrão do servidor.')) return;
    call('clear', 'clear');
  };
  const securityChange = (value) => setCfg((c) => ({ ...c, security: value, port: value === 'ssl' ? 465 : 587 }));

  const field = (k, label, props = {}) => (
    <label className="ed-field">
      <span className="ed-field__label">{label}</span>
      <input className="ed-input" value={cfg[k] ?? ''} onChange={(e) => set(k, props.type === 'number' ? Number(e.target.value) : e.target.value)} {...props} />
    </label>
  );

  return (
    <div className="ed-deploy">
      {msg && <p className={msg.type === 'error' ? 'ed-field__error ed-deploy__msg' : 'ed-ok ed-deploy__msg'} role="status">{msg.text}</p>}
      <p className="ed-recommend">
        As mensagens do formulário de contato saem por esta conta e chegam em <b>{recipient || '(defina em Contact › Formulário)'}</b>.
        Ao clicar em <b>Responder</b>, a resposta vai direto para quem preencheu o formulário.
      </p>
      {!cfg.passwordSaved && <p className="ed-warning">Ainda não configurado: o formulário e os códigos do login (aparelho novo e "esqueci a senha") usam o envio padrão do servidor, que costuma cair no spam ou nem chegar. No site publicado, salve esta configuração aqui mesmo: ela não vai no Deploy.</p>}
      {field('user', 'Conta que envia (e-mail completo)', { type: 'email', autoComplete: 'off', placeholder: 'no-reply@minhaempresa.com.br' })}
      {field('fromName', 'Nome do remetente', { maxLength: 80 })}
      <div className="ed-deploy__row">
        {field('host', 'Servidor SMTP', { placeholder: 'mail.minhaempresa.com.br' })}
        {field('port', 'Porta', { type: 'number', min: 1, max: 65535 })}
      </div>
      <div className="edweb_input_select">
        <label className="edweb_rotulo" htmlFor="ed-mail-security">Segurança</label>
        <select className="edweb_select" id="ed-mail-security" value={cfg.security} onChange={(e) => securityChange(e.target.value)}>
          <option value="ssl">SSL (porta 465)</option>
          <option value="tls">TLS / STARTTLS (porta 587)</option>
        </select>
      </div>
      <label className="ed-field">
        <span className="ed-field__label">Senha da conta</span>
        <input className="ed-input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder={cfg.passwordSaved ? '•••••••• (salva — em branco mantém)' : 'Senha da conta de e-mail'} />
      </label>
      <p className="ed-field__hint">
        Dados em <strong>cPanel › Contas de e-mail › Connect Devices</strong>. A senha fica criptografada neste servidor:
        não vai para o Git nem para o “Subir projeto”, e nunca volta para o navegador. Configure no editor do <strong>site publicado</strong>.
      </p>
      <div className="ed-deploy__actions">
        {cfg.savedAt && <span className="ed-field__hint">Salva em {new Date(cfg.savedAt).toLocaleString('pt-BR')}.</span>}
        {cfg.passwordSaved && (
          <button type="button" className="ed-btn ed-btn--ghost" onClick={clear} disabled={!!busy}>Remover</button>
        )}
        <button type="button" className="ed-btn ed-btn--secondary" onClick={test} disabled={!!busy || !cfg.passwordSaved}>
          {busy === 'test' ? 'Enviando…' : 'Enviar e-mail de teste'}
        </button>
        <button type="button" className="ed-btn ed-btn--primary" onClick={save} disabled={!!busy || (!cfg.passwordSaved && !password)}>
          {busy === 'save' ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
    </div>
  );
}
