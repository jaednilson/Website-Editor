<?php
declare(strict_types=1);

namespace App\Media;

use App\Core\JsonStore;

/**
 * Fontes do Google Fonts servidas pelo PRÓPRIO site (self-hosting).
 * Na primeira vez, o servidor baixa os arquivos .woff2 (só alfabetos latinos) para
 * public/uploads/fonts/<fonte>/ e guarda o @font-face em storage/fonts/<fonte>.json.
 * O visitante nunca acessa o Google: sem requisição externa (PageSpeed) e sem enviar
 * dados ao Google (privacidade). font-display: swap = o texto aparece na hora.
 */
final class FontLibrary
{
    private const CSS_API = 'https://fonts.googleapis.com/css2';
    private const FILE_HOST = 'https://fonts.gstatic.com/';
    /** Pesos tentados em ordem: nem toda fonte tem todos. */
    private const WEIGHTS = ['400;600;700;800', '400;700', ''];
    private const SUBSETS = ['latin', 'latin-ext'];
    private const MAX_BYTES = 900_000; // teto da família inteira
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
        if (is_array($saved) && isset($saved['css'], $saved['family'])) {
            return $this->cache[$slug] = ['family' => $saved['family'], 'css' => $saved['css']];
        }
        return $this->cache[$slug] = $this->download($family, $slug);
    }

    private function download(string $family, string $slug): ?array
    {
        $css = null;
        // O Google exige o nome exato: tenta como digitado e com Iniciais Maiúsculas ("playfair display" → "Playfair Display").
        $names = array_unique([$family, ucwords(strtolower($family))]);
        foreach ($names as $family) {
            foreach (self::WEIGHTS as $weights) {
                $query = 'family=' . rawurlencode($family) . ($weights !== '' ? ':wght@' . $weights : '') . '&display=swap';
                $css = $this->fetch(self::CSS_API . '?' . $query);
                if ($css !== null && str_contains($css, '@font-face')) {
                    break 2;
                }
                $css = null;
            }
        }
        if ($css === null) {
            return null;
        }

        // Só os blocos latinos (/* latin */ e /* latin-ext */): o resto não é usado no site.
        preg_match_all('~/\*\s*([a-z-]+)\s*\*/\s*(@font-face\s*\{[^}]*\})~', $css, $blocks, PREG_SET_ORDER);
        $dir = $this->uploadsDir . '/fonts/' . $slug;
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            return null;
        }
        $out = '';
        $total = 0;
        foreach ($blocks as [, $subset, $face]) {
            if (!in_array($subset, self::SUBSETS, true)) {
                continue;
            }
            if (!preg_match('~url\((https://fonts\.gstatic\.com/[A-Za-z0-9/._-]+\.woff2)\)~', $face, $m)) {
                continue;
            }
            $file = substr(sha1($m[1]), 0, 16) . '.woff2';
            $path = $dir . '/' . $file;
            if (!is_file($path)) {
                $bytes = $this->fetch($m[1]);
                if ($bytes === null || !str_starts_with($bytes, 'wOF2')) {
                    continue; // não é um .woff2 de verdade: ignora
                }
                $total += strlen($bytes);
                if ($total > self::MAX_BYTES) {
                    break;
                }
                file_put_contents($path, $bytes, LOCK_EX);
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

    private function fetch(string $url): ?string
    {
        if (!str_starts_with($url, self::CSS_API) && !str_starts_with($url, self::FILE_HOST)) {
            return null;
        }
        $ctx = stream_context_create([
            'http' => ['header' => 'User-Agent: ' . self::UA . "\r\n", 'timeout' => 10, 'ignore_errors' => true],
            'ssl'  => ['verify_peer' => true, 'verify_peer_name' => true],
        ]);
        $body = @file_get_contents($url, false, $ctx);
        $status = isset($http_response_header[0]) && preg_match('~\s(\d{3})\s~', $http_response_header[0], $s) ? (int) $s[1] : 0;
        return $body !== false && $status === 200 ? $body : null;
    }
}
