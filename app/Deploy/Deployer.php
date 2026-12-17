<?php
declare(strict_types=1);

namespace App\Deploy;

/**
 * "Subir projeto": build + pacote + envio para /<pasta inicial>/<pasta dos projetos>/<domínio> via API do cPanel
 * (ou para /<pasta inicial>/public_html, quando é o domínio principal da conta: ver inspect()).
 *
 *  - Código sempre: app/, templates/, bin/, public/ (index.php, .htaccess, .user.ini, build/).
 *  - Usuários (storage/users.json, storage/auth): NUNCA — vêm do convite e ficam só no servidor.
 *  - Conteúdo (storage/content, media, fonts + public/uploads) SÓ no primeiro envio do
 *    domínio ou com "Substituir também o conteúdo": o que o cliente editou no site nunca é apagado.
 *  - Nunca: sessões, limite de tentativas, revisões, esta configuração, node_modules, frontend/.
 *  - Antes de substituir, backup da pasta no servidor (_backups/<domínio>/<data>), mantendo os 5 últimos.
 *  - Se o domínio aponta para a pasta do projeto (e não para .../public), inclui o .htaccess que
 *    direciona tudo para public/ e bloqueia app/, templates/, storage/ e bin/.
 */
final class Deployer
{
    private const KEEP_BACKUPS = 5;
    /** @var list<string> */
    private array $log = [];
    /** Avisado a cada etapa, na hora (popup do editor): fn(string $linha, int $etapa, ?int $total) */
    private ?\Closure $onStep = null;
    /** Total de etapas deste envio (conhecido depois de ver se é o primeiro envio). */
    private ?int $total = null;

    public function __construct(
        private readonly string $root,     // raiz do projeto local (código)
        private readonly string $storage,  // armazenamento em uso (conteúdo)
        private readonly string $uploads,  // imagens enviadas (public/uploads)
        private readonly string $workDir,  // storage/deploy/tmp (fora do Git)
        private readonly ?\Closure $build = null, // testes: build simulado
    ) {
    }

    /** @return list<string> */
    public function log(): array
    {
        return $this->log;
    }

    private function say(string $line): void
    {
        $this->log[] = $line;
        if ($this->onStep) {
            ($this->onStep)($line, count($this->log), $this->total);
        }
    }

    /**
     * Conexão + onde o domínio aponta + se é o primeiro envio (só leitura). @throws \RuntimeException
     *
     * Destinos aceitos:
     *  - <pasta inicial>/<pasta dos projetos>/<domínio>/public → modo "public" (o mais seguro);
     *  - <pasta inicial>/<pasta dos projetos>/<domínio>        → modo "root" (proteção .htaccess);
     *  - <pasta inicial>/public_html → domínio PRINCIPAL da conta (o cPanel não deixa mudar a pasta
     *    dele): instala ali no modo "root". Os demais domínios continuam em <pasta dos projetos>.
     */
    public function inspect(array $cfg): array
    {
        $api = new CpanelClient($cfg['host'], $cfg['port'], $cfg['user'], $cfg['token']);
        $projectDir = $cfg['homeDir'] . '/' . $cfg['baseDir'] . '/' . $cfg['domain'];
        $mainDir = $cfg['homeDir'] . '/public_html';
        $info = $api->uapi('DomainInfo', 'single_domain_data', ['domain' => $cfg['domain']]);
        $docroot = rtrim((string) ($info['documentroot'] ?? ''), '/');
        if ($docroot === '') {
            throw new \RuntimeException("O domínio {$cfg['domain']} não foi encontrado nesta conta do cPanel.");
        }
        [$siteDir, $mode, $main] = match ($docroot) {
            $projectDir . '/public' => [$projectDir, 'public', false],
            $projectDir             => [$projectDir, 'root', false],
            $mainDir                => [$mainDir, 'root', true],
            default                 => throw new \RuntimeException("O domínio aponta para {$docroot}, não para {$projectDir} (nem para {$mainDir}, do domínio principal). Confira o domínio e as pastas."),
        };
        $files = $api->uapi('Fileman', 'list_files', ['dir' => $siteDir, 'types' => 'dir|file', 'include_mime' => 0, 'show_hidden' => 1]);
        $names = array_map(static fn ($f) => (string) ($f['file'] ?? ''), (array) $files);
        // O que o cPanel cria sozinho numa pasta vazia não conta como "tem arquivos" (não precisa de backup).
        $own = array_diff($names, ['', '.', '..', 'cgi-bin', '.well-known']);
        return [
            'siteDir'  => $siteDir,
            'docroot'  => $docroot,
            'mode'     => $mode,
            'main'     => $main,
            'first'    => !in_array('app', $names, true),
            'hasFiles' => $own !== [],
            'htaccess' => in_array('.htaccess', $names, true),
        ];
    }

    /**
     * Blocos que o próprio cPanel escreve no .htaccess da raiz (versão do PHP do MultiPHP, diretivas
     * do php.ini). O .htaccess do modo "root" substitui o arquivo, então esses blocos são mantidos:
     * sem eles o site voltaria para a versão padrão do PHP do servidor.
     */
    private function cpanelBlocks(CpanelClient $api, string $dir): string
    {
        $data = $api->uapi('Fileman', 'get_file_content', ['dir' => $dir, 'file' => '.htaccess']);
        $content = (string) ($data['content'] ?? '');
        preg_match_all('/^#[^\n]*BEGIN cPanel-generated.*?^#[^\n]*END cPanel-generated[^\n]*$/ms', $content, $m);
        return $m[0] ? implode("\n\n", $m[0]) . "\n" : '';
    }

    /** Sobe o projeto. @throws \RuntimeException */
    public function run(array $cfg, bool $replaceContent, ?\Closure $onStep = null): array
    {
        $this->log = [];
        $this->total = null;
        $this->onStep = $onStep;
        $api = new CpanelClient($cfg['host'], $cfg['port'], $cfg['user'], $cfg['token']);

        $this->say('Conectando ao cPanel…');
        $where = $this->inspect($cfg);
        $this->say("Domínio aponta para {$where['docroot']}" . ($where['main'] ? ' (domínio principal da conta, com proteção .htaccess para as pastas internas).' : ($where['mode'] === 'root' ? ' (com proteção .htaccess para as pastas internas).' : ' (pasta public: o mais seguro).')));
        $withContent = $where['first'] || $replaceContent;
        // Backup sempre que a pasta já tem algo (ex.: site antigo no public_html), mesmo no primeiro envio.
        $backup = !$where['first'] || $where['hasFiles'];
        // etapas: conectar, domínio, tipo de envio, build, pacote, pacote pronto, [backup, backups mantidos], envio, descompactar, pronto
        $this->total = $backup ? 11 : 9;
        $this->say($where['first'] ? 'Primeiro envio deste domínio: vai código + conteúdo.' : ($replaceContent ? 'Substituindo também o conteúdo do servidor (a pedido).' : 'Envio só do código: o conteúdo editado no site é mantido.'));

        $stamp = date('Ymd-His');
        $work = $this->workDir . '/' . $stamp;
        if (!is_dir($work) && !mkdir($work, 0700, true)) {
            throw new \RuntimeException('Não foi possível criar a pasta temporária do envio.');
        }
        try {
            $this->say('Gerando o build (CSS e editor)…');
            $buildDir = $work . '/build';
            $this->build ? ($this->build)($buildDir) : $this->viteBuild($buildDir);

            $this->say('Montando o pacote…');
            $keep = $where['mode'] === 'root' && $where['htaccess'] ? $this->cpanelBlocks($api, $where['siteDir']) : '';
            [$package, $count] = $this->package($work, $buildDir, $withContent, $where['mode'] === 'root', $keep);
            $this->say(sprintf('Pacote pronto: %d arquivos, %.1f MB.', $count, filesize($package) / 1048576));

            if ($backup) {
                $backups = $cfg['homeDir'] . '/' . $cfg['baseDir'] . '/_backups/' . $cfg['domain'];
                $this->say('Backup da versão atual no servidor…');
                $this->ensureDir($api, $backups . '/' . $stamp);
                // a cópia de uma pasta vai PARA DENTRO do destino: _backups/<domínio>/<data>/<domínio>
                $api->fileop('copy', $where['siteDir'], $backups . '/' . $stamp);
                $this->pruneBackups($api, $backups);
            }

            $this->say('Enviando…');
            $remote = 'deploy-' . $stamp . '.tar.gz';
            $api->upload($where['siteDir'], $package, $remote);
            $this->say('Descompactando no servidor…');
            $api->fileop('extract', $where['siteDir'] . '/' . $remote, $where['siteDir']);
            $api->fileop('unlink', $where['siteDir'] . '/' . $remote);
        } finally {
            $this->remove($work);
        }
        $this->say("Pronto: https://{$cfg['domain']}");
        return ['url' => 'https://' . $cfg['domain'], 'first' => $where['first'], 'withContent' => $withContent, 'log' => $this->log];
    }

    /** Build do Vite numa pasta temporária (o build local de desenvolvimento não é tocado). */
    private function viteBuild(string $out): void
    {
        $cmd = ['node', $this->root . '/node_modules/vite/bin/vite.js', 'build', '--bypass-lock', '--emptyOutDir', '--outDir', $out];
        // O editor publicado nunca leva as marcas de origem do .htmlview (data-ed-src, só do npm run dev)
        $env = getenv();
        unset($env['CASEART_SRC_MARKS']);
        $proc = proc_open($cmd, [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes, $this->root, $env);
        if (!is_resource($proc)) {
            throw new \RuntimeException('Não foi possível iniciar o build (o Node está instalado?).');
        }
        $output = stream_get_contents($pipes[1]) . stream_get_contents($pipes[2]);
        fclose($pipes[1]);
        fclose($pipes[2]);
        if (proc_close($proc) !== 0 || !is_file($out . '/.vite/manifest.json')) {
            throw new \RuntimeException('O build falhou: ' . trim(substr((string) preg_replace('/\e\[[0-9;]*m/', '', $output), -400)));
        }
    }

    /** @return array{0: string, 1: int} [arquivo .tar.gz, quantidade de arquivos] */
    private function package(string $work, string $buildDir, bool $withContent, bool $protectRoot, string $keepBlocks = ''): array
    {
        $files = [];
        foreach (['app', 'templates', 'bin'] as $dir) {
            $this->addTree($files, $this->root . '/' . $dir, $dir);
        }
        foreach (['index.php', '.htaccess', '.user.ini', 'uploads/.htaccess'] as $f) { // uploads/.htaccess: proteção da pasta de imagens vai em todo envio
            if (is_file($this->root . '/public/' . $f)) {
                $files['public/' . $f] = $this->root . '/public/' . $f;
            }
        }
        if (is_file($this->root . '/VERSION')) { // versão do Edweb no servidor
            $files['VERSION'] = $this->root . '/VERSION';
        }
        if (is_file($this->storage . '/project.json')) { // nome, domínio e idioma da empresa (sem segredos)
            $files['storage/project.json'] = $this->storage . '/project.json';
        }
        if (is_file($this->storage . '/element-names.json')) { // nomes dos elementos do editor: em todo envio (2026-12-17)
            $files['storage/element-names.json'] = $this->storage . '/element-names.json';
        }
        $this->addTree($files, $buildDir, 'public/build');
        $this->addTree($files, $this->root . '/public/login-assets', 'public/login-assets');
        if ($withContent) {
            foreach (['content', 'media', 'fonts', 'captcha'] as $dir) { // captcha: imagem privada do quebra-cabeça
                $this->addTree($files, $this->storage . '/' . $dir, 'storage/' . $dir);
            }
            // users.json NÃO vai: os usuários do site vêm só do convite (Projeto Update › Usuários)
            // e as senhas são criadas no próprio site. Um deploy nunca troca quem tem acesso.
            $this->addTree($files, $this->uploads, 'public/uploads', static fn ($p) => !str_ends_with($p, '.tmp'));
        }
        // Pastas internas: negadas pelo Apache mesmo se alguém apontar o domínio errado.
        $deny = $work . '/deny.htaccess';
        file_put_contents($deny, "# Pasta interna: nunca acessível pela internet.\nRequire all denied\n");
        foreach (['app', 'templates', 'storage', 'bin'] as $dir) {
            $files[$dir . '/.htaccess'] = $deny;
        }
        if ($protectRoot) {
            $root = $work . '/root.htaccess';
            file_put_contents($root, implode("\n", [
                '# Gerado pelo "Subir projeto": o domínio aponta para esta pasta, então tudo vai para public/',
                '# e as pastas internas ficam bloqueadas. (O mais seguro é a raiz do domínio apontar para .../public.)',
                'Options -Indexes',
                '<IfModule mod_rewrite.c>',
                '  RewriteEngine On',
                '  RewriteRule ^\.well-known/ - [L]',
                '  RewriteRule (^|/)\. - [F,L]', // arquivos ocultos (.env, .git, .user.ini...)
                '  RewriteRule ^(app|templates|storage|bin)(/|$) - [F,L]',
                // Outros sistemas instalados em pastas da raiz do domínio (ex.: /apps/caseforms/...): servidos direto,
                // sem passar pelo site (2026-12-14). Só pastas: arquivos soltos da raiz (ex.: error_log) continuam fora.
                '  RewriteCond %{DOCUMENT_ROOT}/$1 -d',
                '  RewriteRule ^([^/]+)(/|$) - [L]',
                '  RewriteCond %{REQUEST_URI} !^/public/',
                '  RewriteRule ^(.*)$ public/$1 [L]',
                '</IfModule>',
                '',
            ]) . ($keepBlocks !== '' ? "\n" . $keepBlocks : ''));
            $files['.htaccess'] = $root;
        }
        $tar = $work . '/package.tar';
        $phar = new \PharData($tar);
        $phar->buildFromIterator(new \ArrayIterator($files));
        $phar->compress(\Phar::GZ);
        unset($phar);
        @unlink($tar);
        return [$tar . '.gz', count($files)];
    }

    private function addTree(array &$files, string $dir, string $prefix, ?\Closure $keep = null): void
    {
        if (!is_dir($dir)) {
            return;
        }
        $it = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS));
        foreach ($it as $file) {
            if (!$file->isFile()) {
                continue;
            }
            $rel = str_replace('\\', '/', substr($file->getPathname(), strlen($dir) + 1));
            if ($keep === null || $keep($rel)) {
                $files[$prefix . '/' . $rel] = $file->getPathname();
            }
        }
    }

    /** Cria a pasta (e as pastas acima dela que faltarem). */
    private function ensureDir(CpanelClient $api, string $path): void
    {
        $api->ensureDir($path);
    }

    private function pruneBackups(CpanelClient $api, string $dir): void
    {
        $list = $api->uapi('Fileman', 'list_files', ['dir' => $dir, 'types' => 'dir']);
        $names = array_values(array_filter(array_map(static fn ($f) => (string) ($f['file'] ?? ''), (array) $list), static fn ($n) => preg_match('/^\d{8}-\d{6}$/', $n)));
        sort($names);
        foreach (array_slice($names, 0, max(0, count($names) - self::KEEP_BACKUPS)) as $old) {
            $api->fileop('unlink', $dir . '/' . $old);
        }
        $this->say('Backups mantidos: ' . min(count($names), self::KEEP_BACKUPS) . ' (os mais recentes).');
    }

    private function remove(string $path): void
    {
        if (!file_exists($path)) {
            return;
        }
        $it = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($path, \FilesystemIterator::SKIP_DOTS), \RecursiveIteratorIterator::CHILD_FIRST);
        foreach ($it as $f) {
            $f->isDir() ? @rmdir($f->getPathname()) : @unlink($f->getPathname());
        }
        @rmdir($path);
    }
}
