// Ambiente local: Vite em modo watch + servidor embutido do PHP.
// Uso: npm run dev (ou npm run serve para só o PHP)
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer as createHttpServer, request as httpRequest } from 'node:http';
import { createServer } from 'node:net';
import { networkInterfaces } from 'node:os';
import { createInterface } from 'node:readline/promises';

// Atualizações do Edweb (Etapa 2): o Git guarda só o sistema; os dados de cada empresa ficam fora dele.
// Ao abrir, confere no GitHub se há versão nova e pergunta se quer atualizar (só código; dados intactos).
// Pular: npm run dev -- --no-update
async function checkUpdate() {
  if (process.argv.includes('--no-update') || !existsSync('.git')) return;
  const git = (args, timeout = 20000) => execFileSync('git', args, {
    encoding: 'utf8', timeout, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  }).trim();
  const readVersion = () => { try { return readFileSync('VERSION', 'utf8').trim() || 'dev'; } catch { return 'dev'; } };
  const local = readVersion();
  try {
    const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
    const remote = `origin/${branch}`;
    git(['fetch', '--quiet', 'origin', branch]);
    const behind = Number(git(['rev-list', '--count', `HEAD..${remote}`]));
    const ahead = Number(git(['rev-list', '--count', `${remote}..HEAD`]));
    if (!behind) {
      console.log(`\n  Edweb ${local}: versão mais recente.${ahead ? ` (${ahead} commit(s) desta pasta ainda sem envio ao GitHub)` : ''}`);
      return;
    }
    let next = '?';
    try { next = git(['show', `${remote}:VERSION`]); } catch { /* versão antiga sem VERSION */ }
    console.log(`\n  Atualização do Edweb disponível: ${local} → ${next} (${behind} commit(s))`);
    console.log(git(['log', '-n', '10', '--format=- %s', `HEAD..${remote}`]).split('\n').map((l) => `    ${l}`).join('\n'));
    const changed = git(['status', '--porcelain', '--untracked-files=no']);
    if (ahead || changed) {
      console.log('  Não atualizei: esta pasta tem mudanças no sistema que ainda não foram para o GitHub.');
      console.log('  Envie (commit + push) ou descarte essas mudanças e abra de novo.');
      return;
    }
    if (!process.stdin.isTTY) {
      console.log('  Para atualizar: git pull --ff-only');
      return;
    }
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const answer = (await rl.question('  Atualizar agora? (s/n) ')).trim().toLowerCase();
    rl.close();
    if (!answer.startsWith('s')) return;
    const lockBefore = git(['rev-parse', 'HEAD:package-lock.json']);
    git(['pull', '--ff-only', '--quiet', 'origin', branch], 180000);
    if (git(['rev-parse', 'HEAD:package-lock.json']) !== lockBefore) {
      console.log('  Instalando dependências novas (npm install)...');
      spawnSync('npm', ['install'], { stdio: 'inherit', shell: true });
    }
    console.log(`  Edweb atualizado para ${readVersion()}. Reabrindo...\n`);
    // Reabre com o dev.mjs novo (ele também pode ter mudado)
    const again = spawnSync(process.execPath, [process.argv[1], ...process.argv.slice(2), '--no-update'], { stdio: 'inherit' });
    process.exit(again.status ?? 0);
  } catch (e) {
    console.log(`\n  Edweb ${local}: não foi possível verificar atualizações (${String(e.stderr || e.message).trim().split('\n')[0]}).`);
  }
}
await checkUpdate();

// Sessão antiga DESTE projeto (2026-12-15): ao abrir, encerra o npm run dev anterior desta pasta (Vite + PHP),
// em vez de parar em "Found another Vite build process" ou trocar de porta. Só encerra processos confirmados
// desta pasta: o registrado em SESSION (PID + hora de início, contra PID reaproveitado) e os das travas do Vite
// em node_modules/.vite/lock (cada projeto tem a sua). Outros projetos (Caseart, Advantage...) nunca são tocados.
const SESSION = 'node_modules/.edweb-dev.json';
const win = process.platform === 'win32';
/** node.exe / php.exe em execução (Windows): pid → { parent, cmd, created }. */
function processTable() {
  if (!win) return new Map();
  const ps = "Get-CimInstance Win32_Process -Filter \"Name='node.exe' or Name='php.exe'\" | "
    + "Select-Object ProcessId,ParentProcessId,CommandLine,@{n='Created';e={$_.CreationDate.ToFileTimeUtc()}} | ConvertTo-Json -Compress";
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8', timeout: 15000 });
  let rows = [];
  try { rows = [JSON.parse(r.stdout || '[]')].flat(); } catch { /* sem a lista: não encerra nada */ }
  return new Map(rows.map((p) => [p.ProcessId, { parent: p.ParentProcessId, cmd: String(p.CommandLine ?? ''), created: String(p.Created) }]));
}
const table = processTable();
async function stopOldSession() {
  const old = new Set();
  try {
    const s = JSON.parse(readFileSync(SESSION, 'utf8'));
    const p = table.get(s.pid);
    if (s.pid !== process.pid && p && p.created === String(s.created)) old.add(s.pid);
  } catch { /* sem sessão registrada */ }
  const lockDir = 'node_modules/.vite/lock';
  try {
    for (const f of readdirSync(lockDir).filter((n) => n.endsWith('.json'))) {
      try {
        const { pid } = JSON.parse(readFileSync(`${lockDir}/${f}`, 'utf8'));
        const p = table.get(pid);
        if (pid !== process.pid && p && /vite/.test(p.cmd)) old.add(table.get(p.parent)?.cmd.includes('dev.mjs') ? p.parent : pid);
        // Trava órfã (2026-12-17): o PID dela não é mais um Vite (o PC desligou com o npm run dev aberto e o Windows
        // reaproveitou o número para outro programa, ex.: atieclxx.exe). Nada a encerrar: só apaga a trava, senão o
        // Vite para em "Found another Vite build process". Só com a lista de processos em mãos (table cheia).
        else if (win && table.size && pid !== process.pid) {
          rmSync(`${lockDir}/${f}`, { force: true });
          console.log(`\n  Trava antiga do Vite removida (PID ${pid} não é mais deste projeto).`);
        }
      } catch { /* trava ilegível: o Vite trata */ }
    }
  } catch { /* sem travas */ }
  if (!old.size || !win) return;
  console.log(`\n  Sessão anterior deste projeto aberta (PID ${[...old].join(', ')}): encerrando...`);
  for (const pid of old) spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); // com Vite e PHP dela
  const gone = () => [...old].every((pid) => { try { process.kill(pid, 0); return false; } catch { return true; } });
  for (let i = 0; i < 50 && !gone(); i++) await new Promise((r) => setTimeout(r, 100));
  await new Promise((r) => setTimeout(r, 300)); // a porta e as travas liberam
}
if (!process.argv.includes('--serve-only')) await stopOldSession();

const php =
  process.env.PHP_BIN ||
  (process.platform === 'win32' && existsSync('C:/php/php.exe') ? 'C:/php/php.exe' : 'php');
// Porta: a da Configuração do projeto (storage/project.json, tela /setup); PORT no ambiente tem prioridade.
const projectPort = (() => {
  try { return String(JSON.parse(readFileSync('storage/project.json', 'utf8')).port || ''); } catch { return ''; }
})();
const wantedPort = Number(process.env.PORT || projectPort || 8000);
const serveOnly = process.argv.includes('--serve-only');
const local = '127.0.0.1';
const hostIndex = process.argv.indexOf('--host');
const host = hostIndex === -1 ? local : process.argv[hostIndex + 1];
const addresses = Object.values(networkInterfaces()).flat();
if (host !== local && !addresses.some((address) => address.family === 'IPv4' && address.address === host)) {
  console.error('Use --host com um endereço IPv4 atribuído a este computador.');
  process.exit(1);
}

// Porta ocupada (ex.: outro projeto já aberto): usa a próxima livre e avisa.
const isFree = (p) => new Promise((done) => {
  const srv = createServer().once('error', () => done(false)).once('listening', () => srv.close(() => done(true)));
  srv.listen(p, host);
});
let port = wantedPort;
while (!(await isFree(port)) && port < wantedPort + 20) port++;
if (port !== wantedPort) {
  console.log(`\n  A porta ${wantedPort} está em uso (outro projeto aberto?). Usando ${port}.`);
  console.log('  Para fixar uma porta própria para este projeto: Configuração do projeto (/setup) › Porta local.');
}

const procs = [];
if (!serveOnly) {
  // Só no computador local: as tags dos .jsx do editor levam a origem (data-ed-src) para o .htmlview editar
  const viteEnv = host === local ? { ...process.env, CASEART_SRC_MARKS: '1' } : process.env;
  procs.push(spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--watch'], { env: viteEnv, stdio: 'inherit' }));
}
// Limites de upload compatíveis com fotos de celular (a otimização acontece no servidor).
const phpIni = ['-d', 'upload_max_filesize=10M', '-d', 'post_max_size=12M', '-d', 'memory_limit=512M'];
const env = host === local ? process.env : { ...process.env, APP_ENV: 'production' };
// Vários atendentes PHP (2026-12-20): o php -S atende um pedido por vez, e no Windows não aceita
// PHP_CLI_SERVER_WORKERS. Um pedido lento (Publicar, git push, otimização de fotos, chave do Caseart)
// travava o sistema inteiro. Agora sobem WORKERS servidores PHP em portas internas e um porteiro em Node
// na porta de sempre manda cada pedido para o atendente mais livre.
// Só no modo normal (127.0.0.1): no modo de rede (--host) o PHP veria todo pedido vindo de 127.0.0.1 e
// liberaria as ferramentas locais para outros aparelhos; lá segue o servidor único.
// Voltar ao servidor único: EDWEB_PHP_WORKERS=1 no ambiente.
const WORKERS = Math.max(1, Math.min(8, Number(process.env.EDWEB_PHP_WORKERS) || 4));
const phpServer = (addr) => spawn(php, [...phpIni, '-S', addr, '-t', 'public', 'public/router.php'], { env, stdio: 'inherit' });
if (host !== local || WORKERS === 1) {
  procs.push(phpServer(`${host}:${port}`));
} else {
  const freePort = () => new Promise((done) => {
    const srv = createServer().listen(0, local, () => { const p = srv.address().port; srv.close(() => done(p)); });
  });
  const workers = [];
  for (let i = 0; i < WORKERS; i++) {
    const p = await freePort();
    procs.push(phpServer(`${local}:${p}`));
    workers.push({ port: p, busy: 0 });
  }
  await startGatekeeper(workers);
}

/** Porteiro: repassa cada pedido (corpo e resposta em fluxo, sem limite de tempo) ao atendente com menos pedidos abertos. */
async function startGatekeeper(workers) {
  let turn = 0;
  const pick = () => {
    const min = Math.min(...workers.map((w) => w.busy));
    for (let i = 0; i < workers.length; i++) {
      const w = workers[(turn + i) % workers.length];
      if (w.busy === min) { turn = (turn + i + 1) % workers.length; return w; }
    }
    return workers[0];
  };
  const fail = (res, e) => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(`O servidor PHP local não respondeu (${e.code ?? e.message}). Veja o terminal do npm run dev.`);
  };
  // tries: pedidos sem corpo (GET/HEAD) tentam de novo por ~5 s se o PHP ainda está subindo (ECONNREFUSED)
  const forward = (req, res, w, tries, release) => {
    const out = httpRequest({
      host: local, port: w.port, method: req.method, path: req.url, agent: false,
      headers: { ...req.headers, connection: 'close' },
    }, (up) => {
      const h = { ...up.headers };
      delete h.connection; delete h['keep-alive']; delete h['transfer-encoding'];
      res.writeHead(up.statusCode ?? 502, up.statusMessage, h);
      up.pipe(res);
      up.on('end', release);
      up.on('error', release);
    });
    out.on('error', (e) => {
      if (e.code === 'ECONNREFUSED' && tries > 0 && !res.headersSent && !res.destroyed) {
        setTimeout(() => forward(req, res, w, tries - 1, release), 250);
        return;
      }
      release();
      fail(res, e);
    });
    res.once('close', () => { release(); out.destroy(); }); // navegador desistiu: libera o atendente
    if (tries === null) req.pipe(out); else out.end();
  };
  const server = createHttpServer((req, res) => {
    const w = pick();
    w.busy++;
    let released = false;
    const release = () => { if (!released) { released = true; w.busy--; } };
    const bodyless = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    forward(req, res, w, bodyless ? 20 : null, release);
  });
  server.requestTimeout = 0; // Publicar pode levar até 15 min
  server.headersTimeout = 60000;
  server.keepAliveTimeout = 5000;
  await new Promise((done, fail) => server.once('error', fail).listen(port, host, done));
  console.log(`\n  ${workers.length} atendentes PHP (um pedido lento não trava mais os outros).`);
  process.on('exit', () => server.close());
}
console.log(`\n  Site: http://${host}:${port}\n  Login: http://${host}:${port}/login\n`);
// Atalho do Edweb (Edweb.cmd): abre o navegador quando o servidor sobe. Projeto novo cai na Configuração (/setup).
if (process.argv.includes('--open')) {
  setTimeout(() => {
    const url = `http://${host}:${port}/`;
    const opener = process.platform === 'win32' ? ['explorer', [url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
    spawn(opener[0], opener[1], { detached: true, stdio: 'ignore' }).unref();
  }, 1500);
}

// Registra esta sessão (encerrada pela próxima abertura, se ficar aberta); some ao fechar normalmente
const me = table.get(process.pid);
if (!serveOnly && me) {
  try { writeFileSync(SESSION, JSON.stringify({ pid: process.pid, created: me.created })); } catch { /* sem node_modules */ }
}
const stop = () => {
  procs.forEach((p) => p.kill());
  try { if (JSON.parse(readFileSync(SESSION, 'utf8')).pid === process.pid) rmSync(SESSION); } catch { /* já saiu */ }
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
procs.forEach((p) => p.on('exit', (code) => { if (code) { stop(); process.exit(code); } }));
