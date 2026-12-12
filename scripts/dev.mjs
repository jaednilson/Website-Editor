// Ambiente local: Vite em modo watch + servidor embutido do PHP.
// Uso: npm run dev (ou npm run serve para só o PHP)
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';

const php =
  process.env.PHP_BIN ||
  (process.platform === 'win32' && existsSync('C:/php/php.exe') ? 'C:/php/php.exe' : 'php');
const port = process.env.PORT || '8000';
const serveOnly = process.argv.includes('--serve-only');
const local = '127.0.0.1';
const hostIndex = process.argv.indexOf('--host');
const host = hostIndex === -1 ? local : process.argv[hostIndex + 1];
const addresses = Object.values(networkInterfaces()).flat();
if (host !== local && !addresses.some((address) => address.family === 'IPv4' && address.address === host)) {
  console.error('Use --host com um endereço IPv4 atribuído a este computador.');
  process.exit(1);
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

const stop = () => procs.forEach((p) => p.kill());
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
procs.forEach((p) => p.on('exit', (code) => { if (code) { stop(); process.exit(code); } }));
