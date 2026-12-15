// Gera o instalador do Edweb: npm run instalador → Edweb-Setup-<versão>.exe numa pasta única (OneDrive › Caseart Sync ›
// Edweb), onde só fica o mais recente. Outra pasta: variável EDWEB_INSTALLER_DIR. Sem a pasta: installer/dist.
// Conteúdo: só o sistema, exatamente da versão marcada no Git (tag v<VERSION>), + build pronto (public/build).
// Nada da pasta de trabalho entra (dados de empresa, storage, tokens, senhas, node_modules).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve('.');
const fail = (msg) => { console.error(`\n  ${msg}\n`); process.exit(1); };
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts });
  return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
};

const version = readFileSync('VERSION', 'utf8').trim();
const tag = `v${version}`;

// 1. A versão precisa estar marcada no Git e no GitHub (o instalador liga o projeto novo a essa versão)
const tagCommit = run('git', ['rev-list', '-n', '1', tag]);
if (!tagCommit.ok) fail(`A versão ${version} não está marcada no Git. Faça commit, crie a marca (git tag -a ${tag} -m "Edweb ${version}") e envie (git push origin main ${tag}).`);
if (!run('git', ['ls-remote', '--exit-code', '--tags', 'origin', tag]).ok) fail(`A marca ${tag} ainda não foi enviada ao GitHub: git push origin ${tag}`);
const repoUrl = run('git', ['remote', 'get-url', 'origin']).out;
if (!/^(https|file):\/\//.test(repoUrl)) fail('O endereço do GitHub (origin) precisa começar com https://');

// 2. Inno Setup
const iscc = [
  join(process.env.LOCALAPPDATA || '', 'Programs/Inno Setup 6/ISCC.exe'),
  'C:/Program Files (x86)/Inno Setup 6/ISCC.exe',
  'C:/Program Files/Inno Setup 6/ISCC.exe',
].find((p) => existsSync(p));
if (!iscc) fail('Inno Setup 6 não encontrado (winget install JRSoftware.InnoSetup).');

// 3. Pasta de preparo: arquivos do sistema na versão marcada
const staging = join(root, 'installer', 'staging');
const shared = process.env.EDWEB_INSTALLER_DIR || 'I:/Social Media/0 - Nuvem/OneDrive/Caseart Sync/Edweb';
const dist = existsSync(shared) ? resolve(shared) : join(root, 'installer', 'dist');
if (!staging.startsWith(join(root, 'installer'))) fail('Caminho de preparo inesperado.');
rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
mkdirSync(dist, { recursive: true });
console.log(`  Edweb ${version}: copiando o sistema da marca ${tag}...`);
const tar = join(root, 'installer', 'staging.tar');
if (!run('git', ['archive', '--format=tar', `--output=${tar}`, tag]).ok) fail('git archive falhou.');
// tar do Windows (o do Git Bash não aceita caminhos C:\...)
const tarBin = process.platform === 'win32' && existsSync('C:/Windows/System32/tar.exe') ? 'C:/Windows/System32/tar.exe' : 'tar';
const untar = run(tarBin, ['-xf', tar, '-C', staging]);
rmSync(tar, { force: true });
if (!untar.ok) fail(`Não consegui extrair os arquivos: ${untar.err}`);

// 4. Build pronto (o site abre mesmo antes do primeiro npm run dev); sem as marcas data-ed-src do computador local.
//    --bypass-lock: o npm run dev aberto trava o Vite; este build vai para outra pasta (staging), sem conflito.
console.log('  Compilando o editor e o site (vite build)...');
const env = { ...process.env };
delete env.CASEART_SRC_MARKS;
const build = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--bypass-lock', '--outDir', join(staging, 'public', 'build'), '--emptyOutDir'],
  { stdio: ['ignore', 'ignore', 'inherit'], env });
if (build.status !== 0) fail('O build falhou.');

// 5. .exe
console.log('  Gerando o instalador (Inno Setup)...');
const out = spawnSync(iscc, ['/Q', `/DAppVersion=${version}`, `/DSourceDir=${staging}`, `/DOutDir=${dist}`, `/DRepoUrl=${repoUrl}`,
  join(root, 'installer', 'edweb.iss')], { stdio: 'inherit' });
if (out.status !== 0) fail('O Inno Setup falhou.');
rmSync(staging, { recursive: true, force: true });
// Um instalador só: apaga os de outras versões na mesma pasta
const file = `Edweb-Setup-${version}.exe`;
for (const old of readdirSync(dist)) {
  if (/^Edweb-Setup-.+\.exe$/i.test(old) && old !== file) rmSync(join(dist, old), { force: true });
}
console.log(`\n  Pronto: ${join(dist, file)}\n`);
