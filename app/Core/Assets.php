<?php
declare(strict_types=1);

namespace App\Core;

/** Lê o manifest do Vite para gerar tags (com hash de cache) ou CSS inline. */
final class Assets
{
    private ?array $manifest = null;

    public function __construct(private readonly string $publicDir, private readonly string $base = '/build/')
    {
    }

    /** CSS crítico inline no <head>: elimina requisição bloqueante de renderização. */
    public function inlineCss(string $entry): string
    {
        $chunk = $this->chunk($entry);
        $css = file_get_contents($this->publicDir . $this->base . $chunk['file']);
        return $css === false ? '' : $css;
    }

    /** Tags <link>/<script type=module> de uma entrada JS e suas dependências. */
    public function entryTags(string $entry): string
    {
        $chunk = $this->chunk($entry);
        $css = [];
        $preload = [];
        $this->collect($entry, $css, $preload, []);

        $tags = '';
        foreach (array_unique($css) as $file) {
            $tags .= '<link rel="stylesheet" href="' . e($this->base . $file) . '">';
        }
        foreach (array_unique($preload) as $file) {
            $tags .= '<link rel="modulepreload" href="' . e($this->base . $file) . '">';
        }
        $tags .= '<script type="module" src="' . e($this->base . $chunk['file']) . '"></script>';
        return $tags;
    }

    private function collect(string $key, array &$css, array &$preload, array $seen): void
    {
        if (isset($seen[$key])) {
            return;
        }
        $seen[$key] = true;
        $chunk = $this->chunk($key);
        foreach ($chunk['css'] ?? [] as $file) {
            $css[] = $file;
        }
        foreach ($chunk['imports'] ?? [] as $import) {
            $preload[] = $this->chunk($import)['file'];
            $this->collect($import, $css, $preload, $seen);
        }
    }

    private function chunk(string $key): array
    {
        $manifest = $this->manifest();
        if (!isset($manifest[$key])) {
            throw new \RuntimeException("Entrada '{$key}' não encontrada no manifest do Vite.");
        }
        return $manifest[$key];
    }

    private function manifest(): array
    {
        if ($this->manifest !== null) {
            return $this->manifest;
        }
        $file = $this->publicDir . $this->base . '.vite/manifest.json';
        $raw = is_file($file) ? file_get_contents($file) : false;
        if ($raw === false) {
            throw new \RuntimeException('Assets não compilados. Rode: npm run build');
        }
        return $this->manifest = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    }
}
