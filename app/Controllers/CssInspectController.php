<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\App;
use App\Core\Http;
use App\Dev\CssSource;
use App\Dev\UndoConflict;

/**
 * Popup de CSS do Inspector Classes (duplo clique com o botão direito num elemento, no modo edição).
 * Só no computador de desenvolvimento (npm run dev, acesso pela própria máquina): no site publicado
 * as rotas respondem 404. Toda rota exige usuário do editor + token CSRF.
 * Lê e grava apenas os CSS de origem do site (frontend/site) e do editor (frontend/editor).
 */
final class CssInspectController
{
    public function __construct(private readonly App $app)
    {
    }

    private function source(): CssSource
    {
        return new CssSource(BASE_PATH);
    }

    /** Regras que citam as classes e tags do contexto inspecionado. */
    public function rules(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $classes = array_slice((array) ($b['classes'] ?? []), 0, 120);
        $tags = array_slice((array) ($b['tags'] ?? []), 0, 7);
        Http::sendJson(['rules' => $this->source()->rulesFor($classes, $tags)]);
    }

    /** Todas as classes dos CSS do site e do editor (campo de busca do popup). */
    public function classes(): void
    {
        if (!$this->guard()) {
            return;
        }
        $source = $this->source();
        Http::sendJson(['classes' => $source->classIndex(), 'files' => $source->files()]);
    }

    /** Grava o corpo de uma regra (OK do popup): { start, end, hash } novos. */
    public function save(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            $result = $this->source()->saveBody(
                (string) ($b['file'] ?? ''),
                (int) ($b['start'] ?? -1),
                (int) ($b['end'] ?? -1),
                (string) ($b['hash'] ?? ''),
                mb_substr((string) ($b['body'] ?? ''), 0, 20000),
                $this->backupDir(),
                (string) ($b['selector'] ?? ''),
                (string) ($b['batch'] ?? ''),
            );
            Http::sendJson($result + ['message' => 'Regra gravada.']);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 409);
        }
    }

    /** Exclui a regra (OK do popup com o campo em branco): { at, length } do trecho que saiu. */
    public function delete(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            $result = $this->source()->deleteRule(
                (string) ($b['file'] ?? ''),
                (int) ($b['start'] ?? -1),
                (int) ($b['end'] ?? -1),
                (string) ($b['hash'] ?? ''),
                $this->backupDir(),
                (string) ($b['selector'] ?? ''),
                (string) ($b['batch'] ?? ''),
            );
            Http::sendJson($result + ['message' => 'Regra excluída.']);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 409);
        }
    }

    /** Cria ".classe { ... }" (OK do popup numa regra nova da busca): { start, end, hash, line }. */
    public function create(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            $selector = isset($b['selector']) ? (string) $b['selector'] : '.' . (string) ($b['class'] ?? '');
            $result = $this->source()->createRule(
                (string) ($b['file'] ?? ''),
                $selector,
                mb_substr((string) ($b['body'] ?? ''), 0, 20000),
                $this->backupDir(),
                (string) ($b['batch'] ?? ''),
                (string) ($b['media'] ?? ''),
            );
            Http::sendJson($result + ['message' => 'Regra criada.']);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 409);
        }
    }

    /** .htmlview (cadeado aberto): o template PHP ou .jsx do editor inteiro de onde veio a tag. { file, content, hash } */
    public function templateRead(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            Http::sendJson($this->source()->readTemplate((string) ($b['file'] ?? '')));
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 404);
        }
    }

    /** Salvar do .cssview: grava o template editado no .htmlview (confere o hash e o php -l antes). { hash } */
    public function templateSave(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $content = (string) ($b['content'] ?? '');
        if (strlen($content) > 1_000_000) {
            Http::sendJson(['message' => 'Arquivo grande demais.'], 413);
            return;
        }
        try {
            $result = $this->source()->saveTemplate(
                (string) ($b['file'] ?? ''),
                (string) ($b['hash'] ?? ''),
                $content,
                $this->backupDir(),
                (string) ($b['batch'] ?? ''),
            );
            Http::sendJson($result + ['message' => 'Template gravado.']);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 409);
        }
    }

    /**
     * Build atual do editor (manifest do Vite): o .htmlview recarrega a página sozinho quando o
     * npm run dev termina de gerar o editor depois de um .jsx salvo. { file, mtime }
     */
    public function templateBuild(): void
    {
        if (!$this->guard()) {
            return;
        }
        $manifest = $this->app->path('public') . '/build/.vite/manifest.json';
        clearstatcache(true, $manifest);
        $data = is_file($manifest) ? json_decode((string) file_get_contents($manifest), true) : null;
        Http::sendJson([
            'file' => is_array($data) ? (string) ($data['frontend/editor/main.jsx']['file'] ?? '') : '',
            'mtime' => is_file($manifest) ? (int) filemtime($manifest) : 0,
        ]);
    }

    /** Botão Desfazer do Inspector Classes: { count, last } */
    public function history(): void
    {
        if ($this->guard()) {
            Http::sendJson($this->source()->undoInfo($this->backupDir()));
        }
    }

    /** Desfaz o último OK (vale em outro dia: o histórico fica em storage/css-backups). */
    public function undo(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            Http::sendJson($this->source()->undo($this->backupDir(), (bool) ($b['force'] ?? false)) + ['message' => 'Desfeito.']);
        } catch (UndoConflict $e) {
            Http::sendJson(['message' => $e->getMessage(), 'conflict' => true], 409);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    /** Refaz o último Desfazer (o Refazer só aparece quando há algo na pilha). */
    public function redo(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            Http::sendJson($this->source()->redo($this->backupDir(), (bool) ($b['force'] ?? false)) + ['message' => 'Refeito.']);
        } catch (UndoConflict $e) {
            Http::sendJson(['message' => $e->getMessage(), 'conflict' => true], 409);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    /** Bolinha do Refazer: descarta o que estava para refazer. */
    public function redoClear(): void
    {
        if ($this->guard()) {
            Http::sendJson($this->source()->clearRedo($this->backupDir()) + ['message' => 'Refazer descartado.']);
        }
    }

    /** Botão Commit: arquivos alterados (git status). */
    public function gitStatus(): void
    {
        if (!$this->guard()) {
            return;
        }
        $res = self::git(['status', '--porcelain', '--branch']);
        if ($res['code'] !== 0) {
            Http::sendJson(['message' => $res['out'] ?: 'O git não respondeu.'], 422);
            return;
        }
        $lines = array_values(array_filter(preg_split('/\r?\n/', $res['out']) ?: [], 'strlen'));
        $branch = str_starts_with($lines[0] ?? '', '## ') ? substr(array_shift($lines), 3) : '';
        Http::sendJson(['branch' => $branch, 'files' => array_slice($lines, 0, 300), 'total' => count($lines)]);
    }

    /**
     * Botão Commit: git add -A, git commit -m "<comentário>" e (se pedido) git push.
     * O comentário é obrigatório. Só no computador de desenvolvimento (guard).
     */
    public function gitCommit(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $message = trim(str_replace("\r\n", "\n", mb_substr((string) ($b['message'] ?? ''), 0, 2000)));
        if ($message === '') {
            Http::sendJson(['message' => 'Escreva o comentário do commit.'], 422);
            return;
        }
        $log = [];
        foreach ([['add', '-A'], ['commit', '-m', $message]] as $args) {
            $res = self::git($args);
            $log[] = '$ git ' . $args[0] . "\n" . $res['out'];
            if ($res['code'] !== 0) {
                Http::sendJson(['message' => $args[0] === 'commit' && str_contains($res['out'], 'nothing to commit')
                    ? 'Nada para enviar: não há alterações.' : "git {$args[0]} falhou.", 'log' => implode("\n", $log)], 422);
                return;
            }
        }
        // Commit feito: o Desfazer/Refazer some até a próxima alteração de CSS
        $this->source()->clearHistory($this->backupDir());
        $pushed = false;
        if (!empty($b['push'])) {
            $res = self::git(['push'], 120);
            $log[] = "\$ git push\n" . $res['out'];
            if ($res['code'] !== 0) {
                Http::sendJson(['message' => 'Commit feito, mas o git push falhou (veja o detalhe).', 'committed' => true, 'log' => implode("\n", $log)], 422);
                return;
            }
            $pushed = true;
        }
        $hash = trim(self::git(['rev-parse', '--short', 'HEAD'])['out']);
        Http::sendJson(['message' => $pushed ? "Commit {$hash} feito e enviado." : "Commit {$hash} feito.", 'hash' => $hash, 'pushed' => $pushed, 'log' => implode("\n", $log)]);
    }

    /** Roda o git na pasta do projeto (sem shell: os argumentos vão direto). @return array{code: int, out: string} */
    private static function git(array $args, int $timeout = 30): array
    {
        $proc = @proc_open(array_merge(['git', '-c', 'core.quotepath=false'], $args), [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes, BASE_PATH,
            null, ['bypass_shell' => true]);
        if (!is_resource($proc)) {
            return ['code' => -1, 'out' => 'Não foi possível rodar o git (ele está instalado e no PATH?).'];
        }
        stream_set_blocking($pipes[1], false);
        stream_set_blocking($pipes[2], false);
        $out = '';
        $until = time() + $timeout;
        while (true) {
            $out .= stream_get_contents($pipes[1]) . stream_get_contents($pipes[2]);
            $status = proc_get_status($proc);
            if (!$status['running']) {
                $out .= stream_get_contents($pipes[1]) . stream_get_contents($pipes[2]);
                break;
            }
            if (time() > $until) {
                proc_terminate($proc);
                $out .= "\n(tempo esgotado)";
                break;
            }
            usleep(50000);
        }
        fclose($pipes[1]);
        fclose($pipes[2]);
        $code = proc_close($proc);
        $code = isset($status['exitcode']) && $status['exitcode'] !== -1 ? $status['exitcode'] : $code;
        return ['code' => (int) $code, 'out' => trim(mb_substr($out, 0, 20000))];
    }

    private function backupDir(): string
    {
        return $this->app->path('storage') . '/css-backups';
    }

    private function guard(): bool
    {
        if (!$this->app->isLocalDev()) {
            Http::sendJson(['message' => 'Não disponível.'], 404);
            return false;
        }
        $this->app->session()->resume();
        if (!$this->app->auth()->canEdit()) {
            Http::sendJson(['message' => 'Sessão expirada. Faça login novamente.'], 401);
            return false;
        }
        if (!$this->app->csrf()->verify(Http::header('X-CSRF-Token'))) {
            Http::sendJson(['message' => 'Token de segurança inválido. Recarregue a página.'], 419);
            return false;
        }
        return true;
    }
}
