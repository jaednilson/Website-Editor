<?php
declare(strict_types=1);

namespace App\Dev;

/**
 * Regras CSS dos arquivos de origem (só no computador de desenvolvimento): usado pelo popup do
 * Inspector Classes (duplo clique com o botão direito) para mostrar e gravar a regra de um elemento.
 *
 * Arquivos permitidos: frontend/site/**.css (site) e frontend/editor/*.css (editor). Nada fora disso.
 * Cada regra: arquivo, linha, seletor, @media em volta, e a posição exata do corpo (entre { e }).
 */
final class CssSource
{
    public function __construct(private readonly string $root)
    {
    }

    /** @return list<string> caminhos relativos (com /) dos arquivos permitidos */
    public function files(): array
    {
        $out = [];
        foreach (['frontend/site', 'frontend/editor'] as $dir) {
            $base = $this->root . '/' . $dir;
            if (!is_dir($base)) {
                continue;
            }
            $it = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($base, \FilesystemIterator::SKIP_DOTS));
            foreach ($it as $file) {
                if ($file->isFile() && strtolower($file->getExtension()) === 'css') {
                    $out[] = $dir . '/' . str_replace('\\', '/', substr($file->getPathname(), strlen($base) + 1));
                }
            }
        }
        sort($out);
        return $out;
    }

    /** Caminho absoluto de um arquivo permitido, ou null. */
    public function resolve(string $rel): ?string
    {
        $rel = str_replace('\\', '/', $rel);
        return in_array($rel, $this->files(), true) ? $this->root . '/' . $rel : null;
    }

    /**
     * @return list<string> arquivos que o .htmlview edita inteiros: templates PHP do site (templates/**.php)
     *   e componentes React do editor (frontend/editor/**.jsx)
     */
    public function templateFiles(): array
    {
        $out = [];
        foreach (['templates' => 'php', 'frontend/editor' => 'jsx'] as $dir => $ext) {
            $base = $this->root . '/' . $dir;
            if (!is_dir($base)) {
                continue;
            }
            $it = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($base, \FilesystemIterator::SKIP_DOTS));
            foreach ($it as $file) {
                if ($file->isFile() && strtolower($file->getExtension()) === $ext) {
                    $out[] = $dir . '/' . str_replace('\\', '/', substr($file->getPathname(), strlen($base) + 1));
                }
            }
        }
        sort($out);
        return $out;
    }

    /** Caminho absoluto de um template permitido, ou null. */
    public function resolveTemplate(string $rel): ?string
    {
        $rel = str_replace('\\', '/', $rel);
        return in_array($rel, $this->templateFiles(), true) ? $this->root . '/' . $rel : null;
    }

    /** CSS ou template (Desfazer/Refazer valem para os dois). */
    private function resolveAny(string $rel): ?string
    {
        return $this->resolve($rel) ?? $this->resolveTemplate($rel);
    }

    /**
     * Template inteiro para o .htmlview (linhas com \n; o hash é do arquivo como está no disco).
     * @return array{file: string, content: string, hash: string}
     */
    public function readTemplate(string $rel): array
    {
        $path = $this->resolveTemplate($rel);
        if ($path === null) {
            throw new \RuntimeException('Template não permitido.');
        }
        $raw = (string) file_get_contents($path);
        return ['file' => str_replace('\\', '/', $rel), 'content' => str_replace("\r\n", "\n", $raw), 'hash' => self::hash($raw)];
    }

    /**
     * Grava o template inteiro (Salvar do .cssview). Só grava se o arquivo ainda é o que o .htmlview abriu
     * (hash) e se o PHP novo passa no php -l. Guarda uma cópia antes e entra no Desfazer.
     * @return array{hash: string}
     */
    public function saveTemplate(string $rel, string $hash, string $content, string $backupDir, string $batch = ''): array
    {
        $path = $this->resolveTemplate($rel);
        if ($path === null) {
            throw new \RuntimeException('Template não permitido.');
        }
        $raw = (string) file_get_contents($path);
        if (self::hash($raw) !== $hash) {
            throw new \RuntimeException("{$rel} mudou desde que foi aberto (foi editado em outro lugar). Feche e abra de novo.");
        }
        $out = str_replace("\r\n", "\n", $content);
        if (str_contains($raw, "\r\n")) {
            $out = str_replace("\n", "\r\n", $out); // mantém o fim de linha do arquivo
        }
        if ($out === $raw) {
            return ['hash' => $hash];
        }
        str_ends_with($rel, '.jsx') ? $this->lintJsx($out, $rel) : self::lintPhp($out, $rel);
        $this->write($rel, $path, $out, $backupDir, $rel, $batch);
        return ['hash' => self::hash($out)];
    }

    /** .jsx: confere a sintaxe com o parser do próprio build (node scripts/jsx-source.mjs); com erro, não grava. */
    private function lintJsx(string $code, string $rel): void
    {
        $tmp = tempnam(sys_get_temp_dir(), 'jsx');
        if ($tmp === false || file_put_contents($tmp, $code) === false) {
            throw new \RuntimeException('Não foi possível conferir o JSX (arquivo temporário).');
        }
        try {
            $proc = @proc_open(['node', $this->root . '/scripts/jsx-source.mjs', $tmp], [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes,
                $this->root, null, ['bypass_shell' => true]);
            if (!is_resource($proc)) {
                throw new \RuntimeException('Não foi possível conferir o JSX (o Node está instalado?).');
            }
            $out = stream_get_contents($pipes[1]) . stream_get_contents($pipes[2]);
            fclose($pipes[1]);
            fclose($pipes[2]);
            if (proc_close($proc) !== 0) {
                $msg = trim(mb_substr($out, 0, 600));
                throw new \RuntimeException("O JSX de {$rel} tem erro, nada foi gravado: " . ($msg !== '' ? $msg : 'erro de sintaxe.'));
            }
        } finally {
            @unlink($tmp);
        }
    }

    /** php -l num arquivo temporário: com erro de sintaxe, não grava (a mensagem diz a linha). */
    private static function lintPhp(string $code, string $rel): void
    {
        $tmp = tempnam(sys_get_temp_dir(), 'tpl');
        if ($tmp === false || file_put_contents($tmp, $code) === false) {
            throw new \RuntimeException('Não foi possível conferir o PHP (arquivo temporário).');
        }
        try {
            $proc = @proc_open([PHP_BINARY, '-l', $tmp], [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes, null, null, ['bypass_shell' => true]);
            if (!is_resource($proc)) {
                throw new \RuntimeException('Não foi possível conferir o PHP (php -l).');
            }
            $out = stream_get_contents($pipes[1]) . stream_get_contents($pipes[2]);
            fclose($pipes[1]);
            fclose($pipes[2]);
            if (proc_close($proc) !== 0) {
                $msg = trim(str_replace($tmp, $rel, (string) preg_replace('/^Errors parsing.*$/m', '', $out)));
                $msg = (string) preg_replace('/^(PHP )?Parse error:\s*/m', '', $msg);
                throw new \RuntimeException('O PHP tem erro, nada foi gravado: ' . ($msg !== '' ? $msg : 'erro de sintaxe.'));
            }
        } finally {
            @unlink($tmp);
        }
    }

    /**
     * Regras (de todos os arquivos permitidos) cujo seletor cita uma classe ou tag pedida.
     * @param list<string> $classes nomes sem o ponto
     * @param list<string> $tags nomes de tags HTML ou SVG
     * @return list<array{file: string, line: int, selector: string, media: ?string, start: int, end: int, body: string, hash: string}>
     */
    public function rulesFor(array $classes, array $tags = []): array
    {
        $classes = array_values(array_filter($classes, static fn ($c) => is_string($c) && preg_match('/^-?[_a-zA-Z][\w-]*$/', $c)));
        $tags = array_values(array_filter($tags, static fn ($tag) => is_string($tag) && preg_match('/^[a-zA-Z][\w-]*$/', $tag)));
        if ($classes === [] && $tags === []) {
            return [];
        }
        $alternatives = static fn (array $names): string => implode('|', array_map(static fn ($name) => preg_quote($name, '/'), $names));
        $classSelector = $classes ? '/\.(?:' . $alternatives($classes) . ')(?![\w-])/' : null;
        $tagSelector = $tags ? '/(?:^|[\s,>+~(])(?:' . $alternatives($tags) . ')(?![\w-])/i' : null;
        $out = [];
        foreach ($this->files() as $rel) {
            foreach ($this->parse((string) file_get_contents($this->root . '/' . $rel)) as $rule) {
                if (($classSelector && preg_match($classSelector, $rule['selector']))
                    || ($tagSelector && preg_match($tagSelector, $rule['selector']))) {
                    $out[] = ['file' => $rel] + $rule;
                }
            }
        }
        return $out;
    }

    /**
     * Todas as classes citadas nos seletores dos arquivos permitidos, com quantas regras citam cada uma
     * (campo de busca do popup de CSS). Ignora o que está entre aspas e colchetes ([href=".pdf"]).
     * @return list<array{name: string, rules: int}>
     */
    public function classIndex(): array
    {
        $count = [];
        foreach ($this->files() as $rel) {
            foreach ($this->parse((string) file_get_contents($this->root . '/' . $rel)) as $rule) {
                $sel = preg_replace('/\[[^\]]*\]/', '', $rule['selector']) ?? '';
                preg_match_all('/\.(-?[_a-zA-Z][\w-]*)/', $sel, $m);
                foreach (array_unique($m[1]) as $name) {
                    $count[$name] = ($count[$name] ?? 0) + 1;
                }
            }
        }
        ksort($count, SORT_NATURAL | SORT_FLAG_CASE);
        $out = [];
        foreach ($count as $name => $n) {
            $out[] = ['name' => (string) $name, 'rules' => $n];
        }
        return $out;
    }

    /**
     * Troca o corpo de uma regra. Confere antes que o trecho [start, end) ainda é o mesmo que o popup
     * abriu (hash): se o arquivo mudou no disco, não grava. Guarda uma cópia do arquivo antes.
     * @return array{start: int, end: int, hash: string}
     */
    public function saveBody(string $rel, int $start, int $end, string $hash, string $body, string $backupDir, string $selector = '', string $batch = ''): array
    {
        $path = $this->resolve($rel);
        if ($path === null) {
            throw new \RuntimeException('Arquivo não permitido.');
        }
        $css = (string) file_get_contents($path);
        if ($start < 0 || $end < $start || $end > strlen($css) || self::hash(substr($css, $start, $end - $start)) !== $hash) {
            throw new \RuntimeException('O arquivo mudou desde que o popup abriu (foi editado em outro lugar). Feche e abra de novo.');
        }
        if (str_contains($body, '{') || str_contains($body, '}')) {
            throw new \RuntimeException('Escreva só as propriedades da regra (sem { ou }).');
        }
        $new = self::indentBody($body, self::indentAt($css, $start));
        $out = substr($css, 0, $start) . $new . substr($css, $end);
        $this->write($rel, $path, $out, $backupDir, $selector, $batch);
        return ['start' => $start, 'end' => $start + strlen($new), 'hash' => self::hash($new)];
    }

    /**
     * Cria uma regra nova (botão "+ Nova regra" e busca do popup): "seletor { ... }", opcionalmente dentro
     * de "@media ... { }". Entra logo depois da última regra fora de @media que cita a primeira classe do
     * seletor nesse arquivo (fica perto das regras parecidas); sem nenhuma, no fim do arquivo.
     * @return array{start: int, end: int, hash: string, line: int, at: int, length: int}
     */
    public function createRule(string $rel, string $selector, string $body, string $backupDir, string $batch = '', string $media = ''): array
    {
        $path = $this->resolve($rel);
        if ($path === null) {
            throw new \RuntimeException('Arquivo não permitido.');
        }
        $selector = trim(preg_replace('/\s+/', ' ', $selector) ?? '');
        if ($selector === '' || strlen($selector) > 300 || preg_match('/[{};@]|\/\*/', $selector)) {
            throw new \RuntimeException('Seletor inválido.');
        }
        $media = trim(preg_replace('/\s+/', ' ', $media) ?? '');
        if ($media !== '') {
            $media = '@media ' . preg_replace('/^@media\s*/i', '', $media);
            if (strlen($media) > 200 || preg_match('/[{};]|\/\*/', $media)) {
                throw new \RuntimeException('@media inválido.');
            }
        }
        if (str_contains($body, '{') || str_contains($body, '}')) {
            throw new \RuntimeException('Escreva só as propriedades da regra (sem { ou }).');
        }
        $css = (string) file_get_contents($path);
        $size = strlen($css);
        $class = preg_match('/\.(-?[_a-zA-Z][\w-]*)/', $selector, $m) ? $m[1] : null;
        $cites = $class !== null ? '/\.' . preg_quote($class, '/') . '(?![\w-])/' : null;
        $at = null;
        foreach ($this->parse($css) as $rule) {
            if ($rule['selector'] === $selector && ($rule['media'] ?? '') === $media) {
                throw new \RuntimeException("A regra {$selector} já existe ({$rel}:{$rule['line']}).");
            }
            if ($cites && $rule['media'] === null && preg_match($cites, $rule['selector'])) {
                $at = $rule['end'] + 1; // depois do "}"
            }
        }
        $from = $at;
        if ($at === null) {
            $at = $from = strlen(rtrim($css));
            $css = substr($css, 0, $at) . "\n" . substr($css, $at); // linha em branco antes da regra no fim
            $at++;
        }
        if ($media === '') {
            $head = "\n" . $selector . ' {';
            $new = self::indentBody($body, '');
            $tail = '}';
        } else {
            $head = "\n" . $media . " {\n  " . $selector . ' {';
            $new = self::indentBody($body, '  ');
            $tail = "}\n}";
        }
        $out = substr($css, 0, $at) . $head . $new . $tail . substr($css, $at);
        $this->write($rel, $path, $out, $backupDir, ($media !== '' ? $media . ' ' : '') . $selector, $batch);
        $start = $at + strlen($head);
        return [
            'start' => $start, 'end' => $start + strlen($new), 'hash' => self::hash($new),
            'line' => substr_count($out, "\n", 0, $start - 1) + 1,
            // trecho que entrou no arquivo: as regras depois dele andam esse tanto
            'at' => $from, 'length' => strlen($out) - $size,
        ];
    }

    /**
     * Exclui a regra inteira (seletor e chaves) cujo corpo é [start, end): popup com o campo em branco no OK.
     * Leva junto a linha que fica vazia e o @media que ficar sem nenhuma regra. Confere o hash como no saveBody.
     * @return array{at: int, length: int} trecho que saiu (as regras depois dele voltam esse tanto)
     */
    public function deleteRule(string $rel, int $start, int $end, string $hash, string $backupDir, string $selector = '', string $batch = ''): array
    {
        $path = $this->resolve($rel);
        if ($path === null) {
            throw new \RuntimeException('Arquivo não permitido.');
        }
        $css = (string) file_get_contents($path);
        if ($start < 1 || $end < $start || $end >= strlen($css) || $css[$start - 1] !== '{' || $css[$end] !== '}'
            || self::hash(substr($css, $start, $end - $start)) !== $hash) {
            throw new \RuntimeException('O arquivo mudou desde que o popup abriu (foi editado em outro lugar). Feche e abra de novo.');
        }
        // começo do seletor: volta do "{" até o "}" / "{" / ";" / fim de comentário anterior
        $from = $start - 1;
        while ($from > 0 && !in_array($css[$from - 1], ['}', '{', ';'], true) && substr($css, $from - 2, 2) !== '*/') {
            $from--;
        }
        $from += strlen(substr($css, $from, $start - 1 - $from)) - strlen(ltrim(substr($css, $from, $start - 1 - $from)));
        // a linha inteira, se antes do seletor só há espaços
        $lineStart = strrpos(substr($css, 0, $from), "\n");
        $lineStart = $lineStart === false ? 0 : $lineStart + 1;
        if (trim(substr($css, $lineStart, $from - $lineStart)) === '') {
            $from = $lineStart;
        }
        $to = $end + 1;
        if (preg_match('/\G[ \t]*\r?\n/', $css, $m, 0, $to)) {
            $to += strlen($m[0]);
        }
        // linha em branco dos dois lados: tira uma
        if ($from > 0 && $css[$from - 1] === "\n" && preg_match('/\G[ \t]*\r?\n/', $css, $m, 0, $to) && preg_match('/\n[ \t]*\r?\n$/', substr($css, 0, $from))) {
            $to += strlen($m[0]);
        }
        $out = substr($css, 0, $from) . substr($css, $to);
        // @media que ficou vazio no lugar
        if (preg_match_all('/^[ \t]*@media[^{};]*\{\s*\}[ \t]*(?:\r?\n)?/m', $out, $all, PREG_OFFSET_CAPTURE)) {
            foreach ($all[0] as [$text, $pos]) {
                if ($pos <= $from && $from <= $pos + strlen($text)) {
                    $out = substr($out, 0, $pos) . substr($out, $pos + strlen($text));
                    $from = $pos;
                    break;
                }
            }
        }
        $this->write($rel, $path, $out, $backupDir, $selector, $batch);
        return ['at' => $from, 'length' => strlen($css) - strlen($out)];
    }

    /** Grava o arquivo com cópia antes e um passo no histórico do Desfazer. */
    private function write(string $rel, string $path, string $out, string $backupDir, string $selector, string $batch): void
    {
        if (!is_dir($backupDir) && !mkdir($backupDir, 0700, true)) {
            throw new \RuntimeException('Não foi possível criar a pasta de backup.');
        }
        // nome único (várias regras gravadas no mesmo segundo não se sobrescrevem)
        $backup = str_replace('/', '__', $rel) . '.' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.bak';
        if (!copy($path, $backupDir . '/' . $backup)) {
            throw new \RuntimeException('Não foi possível guardar a cópia do arquivo.');
        }
        if (file_put_contents($path, $out, LOCK_EX) === false) {
            throw new \RuntimeException('Não foi possível gravar o arquivo.');
        }
        // Histórico do Desfazer (fica em disco: dá para desfazer em outro dia)
        $history = $this->history($backupDir);
        $history[] = [
            'file' => $rel, 'backup' => $backup, 'after' => self::hash($out), 'at' => date('c'),
            'selector' => mb_substr($selector, 0, 200), 'batch' => $batch !== '' ? mb_substr($batch, 0, 40) : $backup,
        ];
        $this->writeRedo($backupDir, []); // gravação nova: o que foi desfeito antes não dá mais para refazer
        $this->writeHistory($backupDir, array_slice($history, -self::HISTORY_MAX));
    }

    private const HISTORY_MAX = 50;

    /** @return list<array{file: string, backup: string, after: string, at: string, selector: string, batch: string}> */
    public function history(string $backupDir): array
    {
        $file = $backupDir . '/history.json';
        $data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
        return is_array($data) ? array_values(array_filter($data, static fn ($e) => is_array($e) && isset($e['file'], $e['backup']))) : [];
    }

    private function writeHistory(string $backupDir, array $history): void
    {
        file_put_contents($backupDir . '/history.json', json_encode($history, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
        $this->pruneBackups($backupDir, array_merge(array_column($history, 'backup'), $this->redoBackups($backupDir)));
    }

    /**
     * Pilha do Refazer (redo.json): cada item é um Desfazer feito —
     * { entries: as linhas tiradas do histórico, current: arquivo => cópia de antes do Desfazer, restored: arquivo => hash depois do Desfazer }.
     * @return list<array{entries: list<array>, current: array<string, string>, restored: array<string, string>}>
     */
    private function redoStack(string $backupDir): array
    {
        $file = $backupDir . '/redo.json';
        $data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
        return is_array($data) ? array_values(array_filter($data, static fn ($r) => is_array($r) && isset($r['entries'], $r['current'], $r['restored']))) : [];
    }

    private function writeRedo(string $backupDir, array $stack): void
    {
        if ($stack === [] && !is_file($backupDir . '/redo.json')) {
            return;
        }
        file_put_contents($backupDir . '/redo.json', json_encode(array_slice($stack, -self::HISTORY_MAX), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    }

    /** @return list<string> cópias que o Refazer ainda usa (não podem ser apagadas) */
    private function redoBackups(string $backupDir): array
    {
        $out = [];
        foreach ($this->redoStack($backupDir) as $r) {
            array_push($out, ...array_values($r['current']), ...array_column($r['entries'], 'backup'));
        }
        return $out;
    }

    /**
     * Zera o Desfazer e o Refazer (depois de um commit: o que foi enviado não se desfaz por aqui).
     * As cópias .bak ficam na pasta (as 20 mais novas) por segurança.
     */
    public function clearHistory(string $backupDir): void
    {
        if (!is_dir($backupDir)) {
            return;
        }
        $this->writeRedo($backupDir, []);
        $this->writeHistory($backupDir, []);
    }

    /** Bolinha do Refazer: descarta o que foi desfeito (os arquivos ficam como estão; o Desfazer continua). */
    public function clearRedo(string $backupDir): array
    {
        if (is_dir($backupDir)) {
            $this->writeRedo($backupDir, []);
            $this->writeHistory($backupDir, $this->history($backupDir)); // apaga as cópias que só o Refazer usava
        }
        return $this->undoInfo($backupDir);
    }

    /** Resumo para os botões Desfazer e Refazer: quantas gravações dá para desfazer/refazer e qual é a próxima. */
    public function undoInfo(string $backupDir): array
    {
        $history = $this->history($backupDir);
        $last = end($history) ?: null;
        $batches = count(array_unique(array_column($history, 'batch')));
        $redo = $this->redoStack($backupDir);
        $next = end($redo) ?: null;
        $nextEntry = $next ? ($next['entries'][0] ?? null) : null;
        return [
            'count' => $batches,
            'last' => $last ? ['file' => $last['file'], 'selector' => $last['selector'], 'at' => $last['at']] : null,
            'redo' => count($redo),
            'next' => $nextEntry ? ['file' => $nextEntry['file'], 'selector' => $nextEntry['selector'] ?? '', 'at' => $nextEntry['at'] ?? ''] : null,
        ];
    }

    /**
     * Refaz o último Desfazer: cada arquivo volta a como estava antes dele, e a gravação volta ao histórico.
     * Se o arquivo mudou depois do Desfazer, só refaz com $force (senão: UndoConflict).
     */
    public function redo(string $backupDir, bool $force = false): array
    {
        $stack = $this->redoStack($backupDir);
        if ($stack === []) {
            throw new \RuntimeException('Não há nada para refazer.');
        }
        $item = array_pop($stack);
        foreach ($item['current'] as $rel => $backup) {
            $path = $this->resolveAny($rel);
            if ($path === null || !is_file($backupDir . '/' . $backup)) {
                throw new \RuntimeException("A cópia de {$rel} não existe mais.");
            }
            if (!$force && self::hash((string) file_get_contents($path)) !== ($item['restored'][$rel] ?? '')) {
                throw new UndoConflict("{$rel} foi alterado depois do Desfazer (ex.: no VS Code).");
            }
        }
        $after = [];
        foreach ($item['current'] as $rel => $backup) {
            $path = (string) $this->resolveAny($rel);
            @copy($path, $backupDir . '/' . str_replace('/', '__', $rel) . '.redo-' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.bak');
            if (!copy($backupDir . '/' . $backup, $path)) {
                throw new \RuntimeException("Não foi possível refazer {$rel}.");
            }
            $after[$rel] = self::hash((string) file_get_contents($path));
        }
        // a gravação volta ao histórico (do mais antigo para o mais novo); a última de cada arquivo com o hash atual
        $entries = array_reverse($item['entries']);
        $seen = [];
        for ($i = count($entries) - 1; $i >= 0; $i--) {
            $rel = $entries[$i]['file'];
            if (!isset($seen[$rel]) && isset($after[$rel])) {
                $entries[$i]['after'] = $after[$rel];
                $seen[$rel] = true;
            }
        }
        $this->writeRedo($backupDir, $stack);
        $this->writeHistory($backupDir, array_slice(array_merge($this->history($backupDir), $entries), -self::HISTORY_MAX));
        return ['files' => array_keys($item['current'])] + $this->undoInfo($backupDir);
    }

    /**
     * Desfaz a última gravação (o último OK inteiro): cada arquivo volta à cópia de antes.
     * Se o arquivo mudou depois (ex.: editado no VS Code), só desfaz com $force (senão: UndoConflict).
     */
    public function undo(string $backupDir, bool $force = false): array
    {
        $history = $this->history($backupDir);
        if ($history === []) {
            throw new \RuntimeException('Não há gravação para desfazer.');
        }
        $batch = end($history)['batch'];
        $entries = [];
        while ($history !== [] && end($history)['batch'] === $batch) {
            $entries[] = array_pop($history); // do mais novo para o mais antigo
        }
        $restore = []; // arquivo => cópia mais antiga do lote (o estado de antes do OK)
        $latest = [];  // arquivo => hash depois da última gravação do lote
        foreach ($entries as $e) {
            $restore[$e['file']] = $e['backup'];
            $latest[$e['file']] ??= $e['after'];
        }
        foreach ($restore as $rel => $backup) {
            $path = $this->resolveAny($rel);
            if ($path === null || !is_file($backupDir . '/' . $backup)) {
                throw new \RuntimeException("A cópia de {$rel} não existe mais.");
            }
            if (!$force && self::hash((string) file_get_contents($path)) !== $latest[$rel]) {
                throw new UndoConflict("{$rel} foi alterado depois desta gravação (ex.: no VS Code). Desfazer mesmo assim apaga essas mudanças.");
            }
        }
        $current = [];  // arquivo => cópia do estado de antes do Desfazer (é o que o Refazer devolve)
        $restored = []; // arquivo => hash depois do Desfazer
        foreach ($restore as $rel => $backup) {
            $path = (string) $this->resolveAny($rel);
            $current[$rel] = str_replace('/', '__', $rel) . '.undo-' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.bak';
            if (!copy($path, $backupDir . '/' . $current[$rel])) {
                throw new \RuntimeException("Não foi possível guardar a cópia de {$rel}.");
            }
            if (!copy($backupDir . '/' . $backup, $path)) {
                throw new \RuntimeException("Não foi possível restaurar {$rel}.");
            }
            $restored[$rel] = self::hash((string) file_get_contents($path));
        }
        $redo = $this->redoStack($backupDir);
        $redo[] = ['entries' => $entries, 'current' => $current, 'restored' => $restored];
        $this->writeRedo($backupDir, $redo);
        $this->writeHistory($backupDir, $history);
        return ['files' => array_keys($restore), 'selector' => $entries[count($entries) - 1]['selector'] ?? ''] + $this->undoInfo($backupDir);
    }

    public static function hash(string $s): string
    {
        return substr(hash('sha256', $s), 0, 16);
    }

    /**
     * Regras de estilo de um CSS (ignora comentários, @keyframes, @font-face; entra em @media/@supports).
     * @return list<array{line: int, selector: string, media: ?string, start: int, end: int, body: string, hash: string}>
     */
    public function parse(string $css): array
    {
        $rules = [];
        $len = strlen($css);
        $stack = [];      // blocos abertos: ['type' => 'media'|'skip'|'rule', ...]
        $prelude = '';    // texto antes do próximo "{"
        $preludeAt = 0;
        $i = 0;
        while ($i < $len) {
            $ch = $css[$i];
            if ($ch === '/' && ($css[$i + 1] ?? '') === '*') { // comentário
                $close = strpos($css, '*/', $i + 2);
                $i = $close === false ? $len : $close + 2;
                continue;
            }
            if ($ch === '"' || $ch === "'") { // texto entre aspas (ex.: content: "{")
                $j = $i + 1;
                while ($j < $len && $css[$j] !== $ch) {
                    $j += $css[$j] === '\\' ? 2 : 1;
                }
                $inBlock = in_array($stack[count($stack) - 1]['type'] ?? '', ['rule', 'skip'], true);
                if (!$inBlock) { // aspas no seletor (ex.: [href="..."]); dentro de regra são só puladas
                    if ($prelude === '') {
                        $preludeAt = $i;
                    }
                    $prelude .= substr($css, $i, $j - $i + 1);
                }
                $i = $j + 1;
                continue;
            }
            $top = $stack[count($stack) - 1] ?? null;
            if ($top !== null && $top['type'] === 'rule') { // dentro de uma regra: só procura o "}"
                if ($ch === '}') {
                    array_pop($stack);
                    $prelude = '';
                    $body = substr($css, $top['start'], $i - $top['start']);
                    $rules[] = [
                        'line' => $top['line'], 'selector' => $top['selector'], 'media' => $top['media'],
                        'start' => $top['start'], 'end' => $i, 'body' => self::dedent($body), 'hash' => self::hash($body),
                    ];
                }
                $i++;
                continue;
            }
            if ($top !== null && $top['type'] === 'skip') { // @keyframes, @font-face: pula até fechar
                if ($ch === '{') {
                    $stack[] = ['type' => 'skip'];
                } elseif ($ch === '}') {
                    array_pop($stack);
                }
                $i++;
                continue;
            }
            if ($ch === '{') {
                $sel = trim(preg_replace('/\s+/', ' ', $prelude) ?? '');
                $media = null;
                foreach ($stack as $b) {
                    if ($b['type'] === 'media') {
                        $media = $media === null ? $b['query'] : $media . ' and ' . $b['query'];
                    }
                }
                if (preg_match('/^@(media|supports)\b\s*(.*)$/i', $sel, $m)) {
                    $stack[] = ['type' => 'media', 'query' => '@' . strtolower($m[1]) . ' ' . $m[2]];
                } elseif (str_starts_with($sel, '@')) {
                    $stack[] = ['type' => 'skip'];
                } else {
                    $stack[] = [
                        'type' => 'rule', 'selector' => $sel, 'media' => $media, 'start' => $i + 1,
                        'line' => substr_count($css, "\n", 0, $preludeAt + (strlen($prelude) - strlen(ltrim($prelude)))) + 1,
                    ];
                }
                $prelude = '';
                $i++;
                continue;
            }
            if ($ch === '}') { // fecha @media
                array_pop($stack);
                $prelude = '';
                $i++;
                continue;
            }
            if ($ch === ';' && $prelude !== '' && str_starts_with(ltrim($prelude), '@')) { // @import ...;
                $prelude = '';
                $i++;
                continue;
            }
            if ($prelude === '') {
                $preludeAt = $i;
            }
            $prelude .= $ch;
            $i++;
        }
        return $rules;
    }

    /** Corpo da regra para o campo de texto: uma propriedade por linha, sem recuo comum. */
    private static function dedent(string $body): string
    {
        $body = trim($body, "\r\n");
        if (!str_contains($body, "\n")) { // regra numa linha só: uma propriedade por linha no popup
            $parts = array_filter(array_map('trim', self::splitDecls($body)), 'strlen');
            return implode("\n", array_map(static fn ($p) => $p . ';', $parts));
        }
        $lines = preg_split('/\r?\n/', $body) ?: [];
        $min = null;
        foreach ($lines as $l) {
            if (trim($l) !== '') {
                $n = strlen($l) - strlen(ltrim($l, " \t"));
                $min = $min === null ? $n : min($min, $n);
            }
        }
        return trim(implode("\n", array_map(static fn ($l) => substr($l, (int) $min), $lines)));
    }

    /** Divide "a: b; c: d" nos ";" de fora de parênteses e aspas. */
    private static function splitDecls(string $s): array
    {
        $out = [];
        $cur = '';
        $depth = 0;
        $quote = null;
        for ($i = 0, $n = strlen($s); $i < $n; $i++) {
            $c = $s[$i];
            if ($quote !== null) {
                $cur .= $c;
                if ($c === $quote) {
                    $quote = null;
                }
                continue;
            }
            if ($c === '"' || $c === "'") {
                $quote = $c;
            } elseif ($c === '(') {
                $depth++;
            } elseif ($c === ')') {
                $depth--;
            } elseif ($c === ';' && $depth === 0) {
                $out[] = $cur;
                $cur = '';
                continue;
            }
            $cur .= $c;
        }
        $out[] = $cur;
        return $out;
    }

    /** Recuo da linha onde a regra começa. */
    private static function indentAt(string $css, int $pos): string
    {
        $lineStart = strrpos(substr($css, 0, $pos), "\n");
        $line = substr($css, $lineStart === false ? 0 : $lineStart + 1, 80);
        return (string) preg_replace('/^([ \t]*).*$/s', '$1', $line);
    }

    /** Corpo novo com o recuo do arquivo: uma propriedade por linha, "}" alinhado com o seletor. */
    private static function indentBody(string $body, string $indent): string
    {
        $lines = array_values(array_filter(array_map('rtrim', preg_split('/\r?\n/', trim($body)) ?: []), static fn ($l) => trim($l) !== ''));
        if ($lines === []) {
            return ' ';
        }
        return "\n" . implode("\n", array_map(static fn ($l) => $indent . '  ' . $l, $lines)) . "\n" . $indent;
    }

    /** Apaga cópias antigas: as do histórico ficam sempre; das outras, ficam as 20 mais novas. */
    private function pruneBackups(string $dir, array $keep): void
    {
        $keep = array_flip($keep);
        $files = array_values(array_filter(glob($dir . '/*.bak') ?: [], static fn ($f) => !isset($keep[basename($f)])));
        usort($files, static fn ($a, $b) => filemtime($a) <=> filemtime($b));
        foreach (array_slice($files, 0, max(0, count($files) - 20)) as $old) {
            @unlink($old);
        }
    }
}
