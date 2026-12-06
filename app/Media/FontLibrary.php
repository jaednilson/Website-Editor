<?php
declare(strict_types=1);

namespace App\Media;

use App\Core\JsonStore;

/**
 * Fontes do Google Fonts servidas pelo PRÓPRIO site (self-hosting).
 * Na primeira vez, o servidor baixa os arquivos .woff2 para
 * public/uploads/fonts/<fonte>/ e guarda o @font-face em storage/fonts/<fonte>.json.
 * O visitante nunca acessa o Google: sem requisição externa (PageSpeed) e sem enviar
 * dados ao Google (privacidade). font-display: swap = o texto aparece na hora.
 */
final class FontLibrary
{
    private const CSS_API = 'https://fonts.googleapis.com/css2';
    private const FILE_HOST = 'https://fonts.gstatic.com/';
    /** Variações tentadas em ordem: algumas famílias têm só um peso ou itálico. */
    private const VARIANTS = [':wght@400;600;700;800', ':wght@400;700', '', ':ital@1'];
    private const SUBSETS = ['latin', 'latin-ext'];
    private const MAX_BYTES = 8_000_000;
    /** Navegador moderno: o Google responde com .woff2. */
    private const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

    /** @var array<string, ?array> */
    private array $cache = [];

    public function __construct(private readonly JsonStore $store, private readonly string $uploadsDir)
    {
    }

    /** Nome aceito: letras, números e espaços (ex.: "Montserrat", "Playfair Display"). */
    public static function validName(string $family): bool
    {
        return preg_match('/^[A-Za-z0-9][A-Za-z0-9 ]{1,47}$/', $family) === 1;
    }

    public static function slug(string $family): string
    {
        return trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower($family)), '-');
    }

    /**
     * Fonte pronta para uso ({ family, css }), baixando na primeira vez; null se não existir no Google Fonts.
     * @return array{family: string, css: string}|null
     */
    public function get(string $family): ?array
    {
        $family = trim(preg_replace('/\s+/', ' ', $family) ?? '');
        if (!self::validName($family)) {
            return null;
        }
        $slug = self::slug($family);
        if (array_key_exists($slug, $this->cache)) {
            return $this->cache[$slug];
        }
        $saved = $this->store->read('fonts/' . $slug);
        if (is_array($saved) && isset($saved['css'], $saved['family']) && $this->hasFiles($saved['css'])) {
            return $this->cache[$slug] = ['family' => $saved['family'], 'css' => $saved['css']];
        }
        return $this->cache[$slug] = $this->download($family, $slug);
    }

    private function hasFiles(string $css): bool
    {
        if (!preg_match_all('~url\(/uploads/(fonts/[a-z0-9-]+/[a-f0-9]{16}\.woff2)\)~', $css, $matches)) {
            return false;
        }
        foreach (array_unique($matches[1]) as $name) {
            if (!is_file($this->uploadsDir . '/' . $name)) {
                return false;
            }
        }
        return true;
    }

    private function download(string $family, string $slug): ?array
    {
        foreach (self::VARIANTS as $variant) {
            $query = 'family=' . rawurlencode($family) . $variant . '&display=swap';
            // Algumas respostas (por exemplo, fontes de emoji) omitem o comentário do subset.
            $css = $this->fetch(self::CSS_API . '?' . $query) ?? '';
            preg_match_all('~(?:/\*\s*([a-z0-9-]+)\s*\*/\s*)?(@font-face\s*\{[^}]*\})~', $css, $blocks, PREG_SET_ORDER);
            if ($blocks !== []) {
                break;
            }
        }
        if ($blocks === []) {
            return null;
        }

        // Prioriza os subsets usados pelo site. Famílias sem Latin mantêm seus subsets originais.
        $latin = array_filter($blocks, static fn (array $block): bool => in_array($block[1], self::SUBSETS, true));
        $dir = $this->uploadsDir . '/fonts/' . $slug;
        if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
            return null;
        }
        $out = '';
        $total = 0;
        $files = [];
        foreach ($latin ?: $blocks as [, , $face]) {
            if (!preg_match('~url\((https://fonts\.gstatic\.com/[A-Za-z0-9/._-]+\.woff2)\)~', $face, $m)) {
                continue;
            }
            $file = substr(sha1($m[1]), 0, 16) . '.woff2';
            if (!isset($files[$file])) {
                $size = $this->saveFile($dir . '/' . $file, $m[1], self::MAX_BYTES - $total);
                if ($size === null) {
                    return null;
                }
                $total += $size;
                $files[$file] = true;
            }
            $out .= str_replace($m[1], '/uploads/fonts/' . $slug . '/' . $file, $face);
        }
        if ($out === '') {
            return null;
        }
        $out = (string) preg_replace('/\s+/', ' ', $out);
        // Nome exato da família como o Google registra (ex.: "playfair display" → "Playfair Display").
        $exact = preg_match("~font-family:\s*'([^']+)'~", $out, $f) ? $f[1] : $family;
        $this->store->write('fonts/' . $slug, ['family' => $exact, 'css' => $out, 'downloaded' => date('c')]);
        return ['family' => $exact, 'css' => $out];
    }

    private function saveFile(string $path, string $url, int $remaining): ?int
    {
        if (is_file($path)) {
            $size = filesize($path);
            return $size !== false && $size <= $remaining ? $size : null;
        }
        if ($remaining < 4) {
            return null;
        }
        $bytes = $this->fetch($url, $remaining);
        if ($bytes === null || !str_starts_with($bytes, 'wOF2')) {
            return null;
        }
        $size = strlen($bytes);
        $temp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
        if (@file_put_contents($temp, $bytes) !== $size || !@rename($temp, $path)) {
            @unlink($temp);
            // Outro processo pode ter baixado este mesmo arquivo enquanto a requisição estava em andamento.
            if (!is_file($path)) {
                return null;
            }
        }
        return $size;
    }

    private function fetch(string $url, int $limit = 2_000_000): ?string
    {
        if (!str_starts_with($url, self::CSS_API) && !str_starts_with($url, self::FILE_HOST)) {
            return null;
        }
        $ctx = stream_context_create([
            'http' => ['header' => 'User-Agent: ' . self::UA . "\r\n", 'timeout' => 10, 'ignore_errors' => true],
            'ssl'  => ['verify_peer' => true, 'verify_peer_name' => true],
        ]);
        $body = @file_get_contents($url, false, $ctx, 0, $limit + 1);
        $status = isset($http_response_header[0]) && preg_match('~\s(\d{3})\s~', $http_response_header[0], $s) ? (int) $s[1] : 0;
        return $body !== false && strlen($body) <= $limit && $status === 200 ? $body : null;
    }
}
