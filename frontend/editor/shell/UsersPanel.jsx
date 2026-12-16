import { useEffect, useState } from 'react';

/**
 * Projeto Update › Usuários (só no computador local): cadastro mestre no OneDrive
 * (criptografado com a chave do Caseart Documents), convite por e-mail e remoção de acesso.
 * Ações no servidor usam a senha de upload (a mesma do Deploy, compartilhada com a janela).
 */
const EMPTY = { nome: '', sobrenome: '', email: '' };
const fmt = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');
// Mesma regra do servidor (UsersController::makeUsername): 1ª palavra do nome + última do sobrenome,
// sem acentos; já usado neste site → nome.sobrenome2, 3... (quem decide de fato é o servidor).
const words = (s) => s.toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ß/g, 'ss').replace(/ø/g, 'o')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[\s-]+/).map((w) => w.replace(/[^a-z0-9]+/g, '')).filter(Boolean);
function makeUsername(nome, sobrenome, taken) {
  const a = words(nome)[0];
  const b = words(sobrenome).at(-1);
  if (!a || !b) return '';
  const base = `${a}.${b}`.slice(0, 37);
  let u = base;
  for (let n = 2; taken.includes(u); n++) u = base + n;
  return u;
}

function situation(u) {
  if (u.situacao === 'ativo') return { label: 'Ativo', cls: 'is-ok', hint: u.ativadoEm ? `Senha criada (visto em ${fmt(u.ativadoEm)})` : 'Senha criada' };
  const expired = u.conviteVence && new Date(u.conviteVence) < new Date();
  return expired
    ? { label: 'Convite vencido', cls: 'is-bad', hint: `Venceu em ${fmt(u.conviteVence)}: reenvie o convite` }
    : { label: 'Convidado', cls: 'is-wait', hint: `Convite enviado em ${fmt(u.conviteEm)}, vale até ${fmt(u.conviteVence)}` };
}

export function UsersPanel({ api, password, passwordField }) {
  const [data, setData] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [mail, setMail] = useState(null);
  const [mailPassword, setMailPassword] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api.users('status').then((r) => {
      setData(r);
      setMail(r.mail);
    }).catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [api]);

  const call = async (what, action, body, after) => {
    setBusy(what);
    setMsg(null);
    try {
      const r = await api.users(action, body);
      after?.(r);
      if (r.message) setMsg({ type: 'ok', text: r.message });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
      if (e.data?.users) setData((d) => ({ ...d, users: e.data.users }));
    } finally {
      setBusy('');
    }
  };

  if (!data) return <p className="ed-field__hint">{msg?.text ?? 'Carregando…'}</p>;

  const message = msg && <p className={msg.type === 'error' ? 'ed-field__error ed-deploy__msg' : 'ed-ok ed-deploy__msg'} role="status">{msg.text}</p>;
  if (!data.key?.ok) {
    return (
      <div className="ed-deploy">
        {message}
        <p className="ed-warning">{data.key?.message}</p>
        <p className="ed-field__hint">Os usuários ficam em <strong>OneDrive › Caseart Sync › Webdev › Data</strong>, criptografados com a chave do Caseart Documents.</p>
      </div>
    );
  }

  const setUsers = (r) => setData((d) => ({ ...d, users: r.users ?? d.users }));
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const newUsername = makeUsername(form.nome, form.sobrenome, data.users.map((u) => u.usuario));
  const inviteNew = () => call('invite:new', 'invite', { password, user: form }, (r) => {
    setUsers(r);
    setForm(EMPTY);
  });
  const invite = (u) => call(`invite:${u.usuario}`, 'invite', { password, user: { usuario: u.usuario } }, setUsers);
  const remove = (u) => {
    if (!window.confirm(`Remover o acesso de ${u.nome} (${u.usuario}) ao painel de ${data.domain}?`)) return;
    call(`remove:${u.usuario}`, 'remove', { password, usuario: u.usuario }, setUsers);
  };
  const refresh = () => call('refresh', 'status', { password }, (r) => {
    setData(r);
    setMsg({ type: 'ok', text: 'Situação conferida no servidor.' });
  });
  const setM = (k, v) => setMail((m) => ({ ...m, [k]: v }));
  const mailReady = mail?.passwordSaved;

  return (
    <div className="ed-deploy">
      {message}
      <p className="ed-recommend">
        Usuários do painel de <strong>{data.domain || '(defina o domínio em Conexão)'}</strong>. O convite leva um código de 6 dígitos
        (vale 48 h) para o e-mail da pessoa; ela cria a própria senha em <strong>/login › Primeiro acesso</strong>.
      </p>
      {passwordField()}

      {data.users.length > 0 ? (
        <ul className="ed-list ed-users">
          {data.users.map((u) => {
            const s = situation(u);
            return (
              <li key={u.id} className="ed-list__item ed-users__item">
                <div className="ed-users__info">
                  <strong>{u.nome}</strong>
                  <span>{u.usuario} · {u.email}</span>
                  <span className="ed-field__hint"><span className={`ed-users__tag ${s.cls}`}>{s.label}</span> {s.hint}</span>
                </div>
                <div className="ed-users__actions">
                  <button type="button" className="ed-btn ed-btn--secondary" disabled={!!busy || !password || !mailReady} onClick={() => invite(u)}>
                    {busy === `invite:${u.usuario}` ? 'Enviando…' : 'Reenviar convite'}
                  </button>
                  <button type="button" className="ed-btn ed-btn--secondary" disabled={!!busy || !password} onClick={() => remove(u)}>
                    {busy === `remove:${u.usuario}` ? 'Removendo…' : 'Remover'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <p className="ed-field__hint">Nenhum usuário cadastrado para este domínio.</p>}
      {data.users.length > 0 && (
        <div className="ed-deploy__actions">
          {data.checked && <span className="ed-field__hint">Conferido em {fmt(data.checked)}.</span>}
          <button type="button" className="ed-btn ed-btn--secondary" onClick={refresh} disabled={!!busy || !password}>
            {busy === 'refresh' ? 'Conferindo…' : 'Atualizar situação'}
          </button>
        </div>
      )}

      <h3 className="ed-users__title">Novo usuário</h3>
      <label className="ed-field">
        <span className="ed-field__label">Nome</span>
        <input className="ed-input" value={form.nome} maxLength={80} onChange={(e) => set('nome', e.target.value)} />
      </label>
      <label className="ed-field">
        <span className="ed-field__label">Sobrenome</span>
        <input className="ed-input" value={form.sobrenome} maxLength={80} onChange={(e) => set('sobrenome', e.target.value)} />
      </label>
      <label className="ed-field">
        <span className="ed-field__label">E-mail</span>
        <input className="ed-input" type="email" value={form.email} onChange={(e) => set('email', e.target.value.trim())} />
      </label>
      <p className="ed-field__hint">
        Usuário: <strong>{newUsername || '—'}</strong> (gerado: nome.sobrenome, sem acentos; se já existir neste site, nome.sobrenome2, 3…).
      </p>
      {!mailReady && <p className="ed-warning">Configure o e-mail de envio (abaixo) para poder enviar convites.</p>}
      <div className="ed-deploy__actions">
        <button type="button" className="ed-btn ed-btn--primary" onClick={inviteNew}
          disabled={!!busy || !password || !mailReady || !newUsername || !form.email}>
          {busy === 'invite:new' ? 'Enviando…' : 'Cadastrar e enviar convite'}
        </button>
      </div>

      <h3 className="ed-users__title">E-mail de envio dos convites</h3>
      <p className="ed-field__hint">Conta da Caseart que envia os convites (fica criptografada no OneDrive). Os códigos de aparelho novo e de "esqueci a senha" saem do próprio site: salve a engrenagem › E-mail <strong>no editor do site publicado</strong> (ela não vai no Deploy), senão esses e-mails podem não chegar.</p>
      <div className="ed-deploy__row">
        <label className="ed-field">
          <span className="ed-field__label">Servidor SMTP</span>
          <input className="ed-input" value={mail.host} onChange={(e) => setM('host', e.target.value.trim())} placeholder="mail.caseart.com.br" />
        </label>
        <label className="ed-field">
          <span className="ed-field__label">Porta</span>
          <input className="ed-input" type="number" min={1} max={65535} value={mail.port} onChange={(e) => setM('port', Number(e.target.value))} />
        </label>
      </div>
      <label className="ed-field">
        <span className="ed-field__label">Segurança</span>
        <select className="ed-select" value={mail.security} onChange={(e) => setMail((m) => ({ ...m, security: e.target.value, port: e.target.value === 'ssl' ? 465 : 587 }))}>
          <option value="ssl">SSL (porta 465)</option>
          <option value="tls">TLS / STARTTLS (porta 587)</option>
        </select>
      </label>
      <label className="ed-field">
        <span className="ed-field__label">Conta que envia</span>
        <input className="ed-input" type="email" value={mail.user} onChange={(e) => setM('user', e.target.value.trim())} placeholder="no-reply@caseart.com.br" />
      </label>
      <label className="ed-field">
        <span className="ed-field__label">Nome do remetente</span>
        <input className="ed-input" value={mail.fromName} maxLength={80} onChange={(e) => setM('fromName', e.target.value)} />
      </label>
      <label className="ed-field">
        <span className="ed-field__label">Senha da conta de e-mail</span>
        <input className="ed-input" type="password" autoComplete="off" value={mailPassword} onChange={(e) => setMailPassword(e.target.value)}
          placeholder={mail.passwordSaved ? '•••••••• (salva — em branco mantém)' : 'Senha da conta no cPanel'} />
      </label>
      <div className="ed-deploy__actions">
        {mail.savedAt && <span className="ed-field__hint">Salvo em {fmt(mail.savedAt)}.</span>}
        <button type="button" className="ed-btn ed-btn--secondary" disabled={!!busy || !mail.passwordSaved}
          onClick={() => call('mail-test', 'mail-test')}>
          {busy === 'mail-test' ? 'Enviando…' : 'Enviar teste'}
        </button>
        <button type="button" className="ed-btn ed-btn--primary" disabled={!!busy || (!mail.passwordSaved && !mailPassword)}
          onClick={() => call('mail', 'mail', { config: mail, password: mailPassword }, (r) => { setMail(r.mail); setMailPassword(''); })}>
          {busy === 'mail' ? 'Salvando…' : 'Salvar e-mail'}
        </button>
      </div>
    </div>
  );
}
