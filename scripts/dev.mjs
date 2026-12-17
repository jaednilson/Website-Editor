// Ambiente local: Vite em modo watch + servidor embutido do PHP.
// Uso: npm run dev (ou npm run serve para só o PHP)
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
procs.push(spawn(php, [...phpIni, '-S', `${host}:${port}`, '-t', 'public', 'public/router.php'], { env, stdio: 'inherit' }));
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
