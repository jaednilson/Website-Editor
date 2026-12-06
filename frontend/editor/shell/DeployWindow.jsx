import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { WindowEdit } from '../ui/index.js';
import { Icon } from '../ui/Icon.jsx';

/** Botão ao lado da engrenagem: abre a janela "Subir projeto" (só no computador local). */
export function DeployButton({ onClick, active = false }) {
  return (
    <button type="button" className={`ed-bar ed-gear ed-deploy${active ? ' is-active' : ''}`} onClick={onClick}
      aria-label="Subir projeto para o host" title="Subir projeto para o host (cPanel)" aria-pressed={active}>
      <Icon name="cloudUp" size={20} />
    </button>
  );
}

const TABS = [
  { id: 'connection', label: 'Conexão', children: [{ id: 'cpanel', label: 'cPanel e pastas' }] },
  { id: 'upload', label: 'Subir', children: [{ id: 'send', label: 'Subir projeto' }] },
];

/**
 * Janela "Subir projeto": conexão com o cPanel (token criptografado pela senha de upload,
 * salvo só nesta máquina) e envio. Nada aqui altera o conteúdo do editor.
 */
/**
 * Camada de bloqueio enquanto o projeto sobe (padrão Caseart Documents): fundo preto transparente,
 * cliques e teclado bloqueados, mensagem profissional e tempo decorrido. Avisa se tentar fechar a aba.
 */
function UploadingOverlay({ domain }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    const block = (e) => { if (e.key === 'Escape' || e.key === 'Tab') e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    window.addEventListener('keydown', block, true);
    document.activeElement?.blur?.();
    return () => {
      clearInterval(t);
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('keydown', block, true);
    };
  }, []);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return createPortal(
    <div className="ed-uploading" role="alertdialog" aria-modal="true" aria-labelledby="ed-uploading-title" aria-describedby="ed-uploading-text">
      <div className="ed-uploading__card">
        <span className="ed-uploading__spinner" aria-hidden="true" />
        <h2 id="ed-uploading-title" className="ed-uploading__title">Publicando o site</h2>
        <p className="ed-uploading__domain">{domain}</p>
        <p id="ed-uploading-text" className="ed-uploading__text">
          Estamos preparando os arquivos e enviando o projeto para o servidor de hospedagem.
          Isso costuma levar menos de um minuto. Por favor, não feche nem recarregue esta página.
        </p>
        <span className="ed-uploading__time" aria-live="off">{time}</span>
      </div>
    </div>,
    document.body,
  );
}

/** Domínio respondido no Briefing (Técnico › Domínio), limpo: sem https://, www. nem caminho. */
async function briefingDomain(api, slug) {
  const res = await api.briefingLatest(slug);
  const md = res?.markdown ?? '';
  const at = md.lastIndexOf('<!-- briefing-json -->');
  const json = at >= 0 ? md.slice(at).match(/```json\s*([\s\S]*?)```/) : null;
  const raw = json ? JSON.parse(json[1])?.answers?.tecnico?.dominio : '';
  const domain = String(raw ?? '').trim().toLowerCase()
    .replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '');
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain) ? { domain, file: res.name } : null;
}

/** Nome da empresa como no nome dos .md do Briefing ("Construção Ltda" → "construcao-ltda"). */
const slugOf = (name) => String(name ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

export function DeployWindow({ api, onClose, device, onDevice, companyName = '' }) {
  const companySlug = slugOf(companyName);
  const [tab, setTab] = useState('connection');
  const [cfg, setCfg] = useState(null);
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [replace, setReplace] = useState(false);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState(null);
  const [inspect, setInspect] = useState(null);
  const [log, setLog] = useState([]);

  const [fromBriefing, setFromBriefing] = useState(null);
  useEffect(() => {
    api.deploy('status').then(async (r) => {
      let config = r.config;
      // Domínio vazio: aproveita o domínio informado no Briefing (último .md salvo em bio_pageweb/).
      if (!config.domain) {
        const found = await briefingDomain(api, companySlug).catch(() => null);
        if (found) {
          config = { ...config, domain: found.domain };
          setFromBriefing(found.file);
        }
      }
      setCfg(config);
    }).catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [api, companySlug]);

  if (!cfg) {
    return (
      <WindowEdit title="Subir projeto" tabs={TABS} tabId={tab} childId="cpanel" onTab={setTab} onChild={() => {}}
        device={device} onDevice={onDevice} restoreLabel={null} onRestore={() => {}} onClose={onClose}>
        <p className="ed-field__hint">{msg?.text ?? 'Carregando…'}</p>
      </WindowEdit>
    );
  }

  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }));
  const target = `${cfg.homeDir || '/home/…'}/${cfg.baseDir || '…'}/${cfg.domain || '<domínio>'}`;
  const firstSave = !cfg.tokenSaved;

  const call = async (what, action, body, after) => {
    setBusy(what);
    setMsg(null);
    try {
      const r = await api.deploy(action, body);
      after(r);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
      if (e.data?.log) setLog(e.data.log);
    } finally {
      setBusy('');
    }
  };

  const save = () => {
    if (firstSave && password !== password2) {
      setMsg({ type: 'error', text: 'As duas senhas de upload não são iguais.' });
      return;
    }
    call('save', 'save', { config: cfg, token, password }, (r) => {
      setCfg(r.config);
      setToken('');
      setPassword2('');
      setMsg({ type: 'ok', text: 'Conexão salva nesta máquina (o token fica criptografado com a senha de upload).' });
    });
  };
  const test = () => call('test', 'test', { password }, (r) => {
    setInspect(r);
    setMsg({ type: 'ok', text: 'Conexão OK.' });
  });
  const run = () => {
    if (replace && !window.confirm('Substituir o conteúdo do SERVIDOR (textos, imagens, logins) pelo desta máquina? O que foi editado direto no site será perdido (fica só no backup).')) return;
    setLog([]);
    call('run', 'run', { password, replaceContent: replace }, (r) => {
      setLog(r.log);
      setReplace(false);
      setMsg({ type: 'ok', text: `Projeto no ar: ${r.url}` });
    });
  };

  const field = (k, label, props = {}) => (
    <label className="ed-field">
      <span className="ed-field__label">{label}</span>
      <input className="ed-input" value={cfg[k] ?? ''} onChange={(e) => set(k, props.type === 'number' ? Number(e.target.value) : e.target.value)} {...props} />
    </label>
  );
  const passwordField = (confirm = false) => (
    <label className="ed-field">
      <span className="ed-field__label">{confirm ? 'Repita a senha de upload' : firstSave ? 'Crie a senha de upload (mín. 8 caracteres)' : 'Senha de upload'}</span>
      <input className="ed-input" type="password" autoComplete={firstSave ? 'new-password' : 'current-password'}
        value={confirm ? password2 : password} onChange={(e) => (confirm ? setPassword2 : setPassword)(e.target.value)} />
    </label>
  );

  return (
    <WindowEdit title="Subir projeto" tabs={TABS} tabId={tab} childId={tab === 'connection' ? 'cpanel' : 'send'}
      onTab={setTab} onChild={() => {}} device={device} onDevice={onDevice} restoreLabel={null} onRestore={() => {}} onClose={onClose}>
      {msg && <p className={msg.type === 'error' ? 'ed-field__error ed-deploy__msg' : 'ed-ok ed-deploy__msg'} role="status">{msg.text}</p>}

      {tab === 'connection' ? (
        <div className="ed-deploy">
          {field('domain', 'Domínio do projeto', { placeholder: 'advcgroup.com' })}
          {fromBriefing && <p className="ed-ok">Preenchido com o domínio do Briefing ({fromBriefing}). Confira e salve a conexão.</p>}
          <p className="ed-field__hint">Destino: <strong>{target}</strong></p>
          <div className="ed-deploy__row">
            {field('host', 'Endereço do cPanel', { placeholder: 'caseart.com.br' })}
            {field('port', 'Porta', { type: 'number', min: 1, max: 65535 })}
          </div>
          {field('user', 'Usuário do cPanel')}
          <label className="ed-field">
            <span className="ed-field__label">Token de API</span>
            <input className="ed-input" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)}
              placeholder={cfg.tokenSaved ? '•••••••• (salvo — em branco mantém)' : 'Cole o token gerado no cPanel'} />
          </label>
          <p className="ed-field__hint">No cPanel: <strong>Segurança › Gerenciar tokens de API › Criar</strong> (ex.: nome <em>website-editor</em>). Copie na hora: o cPanel mostra uma vez só.</p>
          {field('homeDir', 'Pasta inicial da conta', { placeholder: '/home/caseartc' })}
          {field('baseDir', 'Pasta dos projetos', { placeholder: 'caseart_Host' })}
          {passwordField()}
          {firstSave && passwordField(true)}
          <p className="ed-field__hint">A senha de upload criptografa o token nesta máquina (nada vai para o Git nem para o servidor) e é pedida a cada envio.</p>
          {inspect && (
            <p className="ed-recommend">
              Domínio aponta para <strong>{inspect.docroot}</strong>
              {inspect.mode === 'root' ? ' — o envio inclui a proteção .htaccess (o ideal é apontar para …/public).' : ' — pasta public (o mais seguro).'}
              {' '}{inspect.first ? 'Primeiro envio: vai código + conteúdo.' : 'Já tem projeto: próximos envios levam só o código.'}
            </p>
          )}
          <div className="ed-deploy__actions">
            {cfg.savedAt && <span className="ed-field__hint">Salva em {new Date(cfg.savedAt).toLocaleString('pt-BR')}.</span>}
            <button type="button" className="ed-btn ed-btn--secondary" onClick={test} disabled={!!busy || !cfg.tokenSaved || !password}>
              {busy === 'test' ? 'Testando…' : 'Testar conexão'}
            </button>
            <button type="button" className="ed-btn ed-btn--primary" onClick={save} disabled={!!busy || !password}>
              {busy === 'save' ? 'Salvando…' : 'Salvar conexão'}
            </button>
          </div>
        </div>
      ) : (
        <div className="ed-deploy">
          <p className="ed-recommend">
            Envia para <strong>{target}</strong>: gera o build e sobe só as pastas certas. No <strong>primeiro envio</strong> vai
            tudo (código + conteúdo + login); nos <strong>seguintes</strong>, só o código, com <strong>backup automático</strong> antes
            (5 últimos) — o que foi editado direto no site é mantido.
          </p>
          {!cfg.tokenSaved && <p className="ed-warning">Configure e salve a conexão na aba Conexão primeiro.</p>}
          <label className="ed-check">
            <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
            <span>Substituir também o conteúdo do servidor pelo desta máquina <small>(textos, imagens e logins — pede confirmação)</small></span>
          </label>
          {passwordField()}
          <button type="button" className="ed-btn ed-btn--primary ed-deploy__go" onClick={run} disabled={!!busy || !cfg.tokenSaved || !password}>
            <Icon name="cloudUp" size={18} /> {busy === 'run' ? 'Subindo… (não feche esta página)' : 'Subir projeto'}
          </button>
          {busy === 'run' && <UploadingOverlay domain={cfg.domain} />}
          {log.length > 0 && (
            <ol className="ed-deploy__log" aria-label="Etapas do envio">
              {log.map((l, i) => <li key={i}>{l}</li>)}
            </ol>
          )}
        </div>
      )}
    </WindowEdit>
  );
}
