<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Sessão só é aberta quando necessária: visitantes comuns não recebem cookie,
 * o que mantém as páginas públicas cacheáveis (bom para PageSpeed/CDN).
 */
final class Session
{
    public function __construct(private readonly array $config, private readonly string $savePath)
    {
    }

    public function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        if (!is_dir($this->savePath)) {
            mkdir($this->savePath, 0770, true);
        }
        session_save_path($this->savePath);
        session_name($this->config['name']);
        session_cache_limiter('');
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'secure'   => Http::isHttps(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        if (!session_start()) {
            throw new \RuntimeException('Não foi possível iniciar a sessão.');
        }

        $now = time();
        $last = $_SESSION['_last_seen'] ?? $now;
        if ($now - $last > $this->config['idle_timeout']) {
            $_SESSION = [];
            $this->regenerate();
        }
        $_SESSION['_last_seen'] = $now;
    }

    /** Retoma a sessão apenas se o navegador já tiver o cookie. */
    public function resume(): void
    {
        if (!isset($_COOKIE[$this->config['name']])) {
            return;
        }
        $this->start();
        // Cookie antigo sem dados úteis: descarta para não "sujar" o cache.
        if (!isset($_SESSION['auth']) && !isset($_SESSION['csrf'])) {
            $this->destroy();
        }
    }

    public function regenerate(): void
    {
        if (!session_regenerate_id(true)) {
            throw new \RuntimeException('Não foi possível renovar a sessão.');
        }
    }

    public function destroy(): void
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            return;
        }
        $_SESSION = [];
        $p = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires'  => time() - 3600,
            'path'     => $p['path'],
            'secure'   => $p['secure'],
            'httponly' => $p['httponly'],
            'samesite' => $p['samesite'],
        ]);
        session_destroy();
    }
}
