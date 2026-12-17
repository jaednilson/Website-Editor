<?php
declare(strict_types=1);

namespace App\Core;

/** Utilidades de requisição e resposta HTTP. */
final class Http
{
    public static function method(): string
    {
        return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    }

    public static function path(): string
    {
        $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        return rtrim($path, '/') ?: '/';
    }

    /**
     * Smartphone (2026-12-17): o editor nunca abre no celular — o site aparece como para um visitante e o login
     * mostra um aviso. Tablets e computadores continuam com o editor. (Sec-CH-UA-Mobile: ?1 = Chrome no celular.)
     */
    public static function isPhone(): bool
    {
        if (($_SERVER['HTTP_SEC_CH_UA_MOBILE'] ?? '') === '?1') {
            return true;
        }
        $ua = (string) ($_SERVER['HTTP_USER_AGENT'] ?? '');
        return (bool) preg_match('/iPhone|iPod|Android.+Mobile|Windows Phone|IEMobile|Opera Mini|BlackBerry|webOS|Mobile Safari(?!.*iPad)/i', $ua);
    }

    public static function isHttps(): bool
    {
        return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    }

    public static function ip(): string
    {
        return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    }

    /** A requisição veio de uma página deste mesmo site (quando o navegador informa a origem). */
    public static function sameOrigin(): bool
    {
        $origin = self::header('Origin') ?? self::header('Referer');
        if ($origin === null || $origin === '' || $origin === 'null') {
            return true; // alguns navegadores não enviam: os tokens continuam valendo
        }
        $host = strtolower((string) parse_url($origin, PHP_URL_HOST));
        $self = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')) ?? '');
        return $host !== '' && $host === $self;
    }

    public static function header(string $name): ?string
    {
        $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
        return $_SERVER[$key] ?? null;
    }

    /** Corpo JSON da requisição (limitado a 256 KB). Null se ausente ou inválido. */
    public static function json(): ?array
    {
        $raw = file_get_contents('php://input', false, null, 0, 256 * 1024) ?: '';
        try {
            $data = json_decode($raw, true, 32, JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE);
        } catch (\JsonException) {
            return null;
        }
        return is_array($data) ? $data : null;
    }

    public static function sendJson(mixed $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }

    /**
     * HTML com ETag: visitantes revalidam e recebem 304 quando nada mudou.
     * Páginas de quem está logado nunca são cacheadas.
     */
    public static function sendHtml(string $html, bool $public, int $status = 200): void
    {
        header('Content-Type: text/html; charset=utf-8');
        if (!$public) {
            header('Cache-Control: private, no-store');
            http_response_code($status);
            echo $html;
            return;
        }
        $etag = '"' . hash('xxh128', $html) . '"';
        header('Cache-Control: public, max-age=0, must-revalidate');
        header('ETag: ' . $etag);
        if (trim($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
            http_response_code(304);
            return;
        }
        http_response_code($status);
        echo $html;
    }

    public static function redirect(string $to, int $status = 303): void
    {
        header('Location: ' . $to, true, $status);
        header('Cache-Control: no-store');
    }
}
