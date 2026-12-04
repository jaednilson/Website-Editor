// Ambiente local: Vite em modo watch + servidor embutido do PHP.
// Uso: npm run dev   (ou npm run serve para só o PHP)
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const php =
  process.env.PHP_BIN ||
  (process.platform === 'win32' && existsSync('C:/php/php.exe') ? 'C:/php/php.exe' : 'php');
const port = process.env.PORT || '8000';
const serveOnly = process.argv.includes('--serve-only');

const procs = [];
if (!serveOnly) {
  procs.push(spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--watch'], { stdio: 'inherit' }));
}
// Limites de upload compatíveis com fotos de celular (a otimização acontece no servidor).
const phpIni = ['-d', 'upload_max_filesize=10M', '-d', 'post_max_size=12M', '-d', 'memory_limit=512M'];
procs.push(spawn(php, [...phpIni, '-S', `127.0.0.1:${port}`, '-t', 'public', 'public/router.php'], { stdio: 'inherit' }));
console.log(`\n  Site: http://127.0.0.1:${port}\n  Login: http://127.0.0.1:${port}/login\n`);

const stop = () => procs.forEach((p) => p.kill());
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
procs.forEach((p) => p.on('exit', (code) => { if (code) { stop(); process.exit(code); } }));
