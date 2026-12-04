<?php
declare(strict_types=1);

namespace App\Core;

/** Limitador de tentativas por chave (ex.: IP no login), em arquivo. */
final class RateLimiter
{
    public function __construct(private readonly string $dir)
    {
    }

    public function tooMany(string $key, int $max, int $window): bool
    {
        return count($this->hits($key, $window)) >= $max;
    }

    public function hit(string $key, int $window): void
    {
        $hits = $this->hits($key, $window);
        $hits[] = time();
        if (!is_dir($this->dir)) {
            mkdir($this->dir, 0770, true);
        }
        file_put_contents($this->file($key), json_encode($hits), LOCK_EX);
    }

    public function clear(string $key): void
    {
        @unlink($this->file($key));
    }

    private function hits(string $key, int $window): array
    {
        $raw = @file_get_contents($this->file($key));
        $hits = $raw ? (json_decode($raw, true) ?: []) : [];
        $since = time() - $window;
        return array_values(array_filter($hits, static fn ($t) => is_int($t) && $t > $since));
    }

    private function file(string $key): string
    {
        return $this->dir . '/' . hash('sha256', $key) . '.json';
    }
}
