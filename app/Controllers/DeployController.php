<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\App;
use App\Core\Http;
use App\Deploy\DeployConfig;
use App\Deploy\Deployer;

/**
 * "Subir projeto" (botão ao lado da engrenagem). Só funciona NO COMPUTADOR de desenvolvimento:
 * pedido vindo de 127.0.0.1/::1 e endereço local. No site publicado, as rotas respondem 404.
 * Toda rota exige usuário master + token CSRF; ações no servidor exigem a senha de upload.
 */
final class DeployController
{
    public function __construct(private readonly App $app)
    {
    }

    /** O recurso existe aqui? (máquina local) */
    public static function available(): bool
    {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '';
        $host = strtolower((string) preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
        return in_array($ip, ['127.0.0.1', '::1'], true) && in_array($host, ['127.0.0.1', 'localhost', '[::1]'], true);
    }

    private function config(): DeployConfig
    {
        return new DeployConfig($this->app->path('storage') . '/deploy/config.json');
    }

    public function status(): void
    {
        if ($this->guard()) {
            Http::sendJson(['config' => $this->config()->load()]);
        }
    }

    public function save(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $this->attempt(fn () => ['config' => $this->config()->save((array) ($b['config'] ?? []), trim((string) ($b['token'] ?? '')), (string) ($b['password'] ?? '')), 'message' => 'Conexão salva.']);
    }

    /** Testar conexão: só leitura (onde o domínio aponta, se é o primeiro envio). */
    public function test(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $this->attempt(fn () => ($this->deployer())->inspect($this->config()->unlock((string) ($b['password'] ?? ''))));
    }

    public function run(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        set_time_limit(900);
        $deployer = $this->deployer();
        if (str_contains(Http::header('Accept') ?? '', 'application/x-ndjson')) {
            $this->runStream($deployer, $b);
            return;
        }
        try {
            $cfg = $this->config()->unlock((string) ($b['password'] ?? ''));
            Http::sendJson($deployer->run($cfg, (bool) ($b['replaceContent'] ?? false)));
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage(), 'log' => $deployer->log()], 422);
        }
    }

    /**
     * Popup do editor (2026-12-08): cada etapa sai na hora, uma linha JSON por vez ({"step","n","total"}), e por fim
     * {"done":true,...} ou {"error":"...","log":[...]}. É o mesmo pedido (o servidor local atende um por vez).
     */
    private function runStream(Deployer $deployer, array $b): void
    {
        // sem gzip nesta resposta (public/index.php liga o ob_gzhandler): cada linha precisa sair na hora
        while (ob_get_level() > 0) {
            ob_end_clean();
        }
        header_remove('Content-Encoding');
        http_response_code(200);
        header('Content-Type: application/x-ndjson; charset=utf-8');
        header('Cache-Control: no-store');
        header('X-Accel-Buffering: no');
        $send = static function (array $event): void {
            echo json_encode($event, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), "\n";
            flush();
        };
        try {
            $cfg = $this->config()->unlock((string) ($b['password'] ?? ''));
            $result = $deployer->run($cfg, (bool) ($b['replaceContent'] ?? false),
                static fn (string $line, int $n, ?int $total) => $send(['step' => $line, 'n' => $n, 'total' => $total]));
            $send(['done' => true] + $result);
        } catch (\RuntimeException $e) {
            $send(['error' => $e->getMessage(), 'log' => $deployer->log()]);
        }
    }

    private function deployer(): Deployer
    {
        return new Deployer(dirname($this->app->path('public')), $this->app->path('storage'), $this->app->path('uploads'), $this->app->path('storage') . '/deploy/tmp');
    }

    private function attempt(\Closure $fn): void
    {
        try {
            Http::sendJson($fn());
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    private function guard(): bool
    {
        if (!self::available()) {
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
