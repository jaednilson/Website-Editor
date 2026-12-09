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

    /**
     * Verifica a credencial e registra a falha sob a mesma trava, por IP no login.
     * Retorna true/false para a credencial ou os segundos restantes de bloqueio.
     */
    public function attempt(string $key, int $max, int $window, callable $verify): bool|int
    {
        if (!is_dir($this->dir) && !@mkdir($this->dir, 0770, true) && !is_dir($this->dir)) {
            throw new \RuntimeException('Não foi possível criar o diretório do limitador.');
        }

        $file = fopen($this->file($key), 'c+b');
        if ($file === false) {
            throw new \RuntimeException('Não foi possível abrir o registro de tentativas.');
        }
        try {
            if (!flock($file, LOCK_EX)) {
                throw new \RuntimeException('Não foi possível bloquear o registro de tentativas.');
            }
            $raw = stream_get_contents($file);
            if ($raw === false) {
                throw new \RuntimeException('Não foi possível ler o registro de tentativas.');
            }
            $now = time();
            $hits = $this->recentHits($raw, $now - $window);
            $count = count($hits);
            if ($count >= $max) {
                sort($hits, SORT_NUMERIC);
                return $hits[$count - $max] + $window - $now;
            }

            $accepted = $verify();
            if ($accepted) {
                $hits = [];
            } else {
                $hits[] = time();
            }
            $data = json_encode($hits, JSON_THROW_ON_ERROR);
            if (!rewind($file) || !ftruncate($file, 0) || fwrite($file, $data) !== strlen($data) || !fflush($file)) {
                throw new \RuntimeException('Não foi possível atualizar o registro de tentativas.');
            }
            return $accepted;
        } finally {
            fclose($file);
        }
    }

    private function hits(string $key, int $window): array
    {
        $raw = @file_get_contents($this->file($key));
        return $this->recentHits($raw ?: '', time() - $window);
    }

    private function recentHits(string $raw, int $since): array
    {
        $hits = json_decode($raw, true);
        if (!is_array($hits)) {
            return [];
        }
        return array_values(array_filter($hits, static fn ($t) => is_int($t) && $t > $since));
    }

    private function file(string $key): string
    {
        return $this->dir . '/' . hash('sha256', $key) . '.json';
    }
}
