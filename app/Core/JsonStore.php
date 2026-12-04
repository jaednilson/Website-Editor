<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Persistência em arquivos JSON com escrita atômica.
 * Isolada atrás desta classe para poder trocar por MySQL sem mexer no resto.
 */
final class JsonStore
{
    public function __construct(private readonly string $dir)
    {
    }

    public function read(string $name, mixed $default = null): mixed
    {
        $file = $this->file($name);
        if (!is_file($file)) {
            return $default;
        }
        $raw = file_get_contents($file);
        if ($raw === false || $raw === '') {
            return $default;
        }
        try {
            return json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return $default;
        }
    }

    public function write(string $name, mixed $data): void
    {
        $file = $this->file($name);
        $dir = dirname($file);
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new \RuntimeException("Não foi possível criar {$dir}");
        }
        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
        if (file_put_contents($tmp, $json, LOCK_EX) === false) {
            throw new \RuntimeException("Falha ao gravar {$name}");
        }
        if (!rename($tmp, $file)) {
            @unlink($tmp);
            throw new \RuntimeException("Falha ao gravar {$name}");
        }
    }

    public function file(string $name): string
    {
        if (!preg_match('#^[a-z0-9_\-]+(/[a-z0-9_\-]+)*$#i', $name)) {
            throw new \InvalidArgumentException('Nome de registro inválido');
        }
        return $this->dir . '/' . $name . '.json';
    }
}
