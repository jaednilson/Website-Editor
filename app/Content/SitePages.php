<?php
declare(strict_types=1);

namespace App\Content;

use App\Core\JsonStore;

/**
 * Gerenciamento de páginas (Configurações do site › Paginas, 2026-12-18).
 *
 * Páginas internas:
 *  - fixas: about (.page-01), services (.page-02), contact (.page-03): schema e template próprios;
 *  - novas: page-04, page-05…: só header, Topo da página (.site-banner-small) e footer
 *    (CustomPageSchema, templates/components/page.php). O componente é o próprio id ("page-04").
 * A Home não entra aqui como página excluível: só tem nome.
 *
 * Registro em storage/content/_pages.json (vai com o conteúdo no Deploy):
 *   names   { chave: nome de exibição }   (sem nome salvo, o padrão)
 *   deleted [ chaves das páginas fixas excluídas ]
 *   custom  [ { key: "page-04", slug: "galeria" } ]  (slug = endereço padrão da página nova)
 *   next    próximo número de página nova (ids nunca são reaproveitados)
 * O endereço atual de toda página interna continua sendo o Nome do bloco do Topo (hero.blockName; PageRoutes).
 */
final class SitePages
{
    public const STORE = 'content/_pages';
    /** Páginas fixas => id genérico (classe do contorno da página). */
    public const BUILTIN = ['about' => 'page-01', 'services' => 'page-02', 'contact' => 'page-03'];
    public const DEFAULT_NAMES = ['home' => 'Home', 'about' => 'Sobre', 'services' => 'Serviços', 'contact' => 'Contato'];
    public const NAME_MAX = 60;

    private static ?JsonStore $store = null;
    private static ?array $cache = null;

    public static function boot(JsonStore $store): void
    {
        self::$store = $store;
        self::$cache = null;
    }

    /** Componente de página nova? ("page-04") */
    public static function isCustomKey(string $key): bool
    {
        return (bool) preg_match('/^page-\d{2,}$/', $key);
    }

    /** Página nova existente no registro? */
    public static function isCustom(string $key): bool
    {
        return self::isCustomKey($key) && isset(self::customSlugs()[$key]);
    }

    /** @return array{names: array<string,string>, deleted: string[], custom: array<int, array{key:string, slug:string}>, next: int} */
    public static function load(): array
    {
        if (self::$cache !== null) {
            return self::$cache;
        }
        $raw = self::$store?->read(self::STORE);
        $raw = is_array($raw) ? $raw : [];
        $names = [];
        foreach ((array) ($raw['names'] ?? []) as $k => $v) {
            if (is_string($k) && is_string($v) && trim($v) !== '') {
                $names[$k] = clean_text($v, self::NAME_MAX);
            }
        }
        $deleted = array_values(array_filter((array) ($raw['deleted'] ?? []), static fn ($k) => is_string($k) && isset(self::BUILTIN[$k])));
        $custom = [];
        foreach ((array) ($raw['custom'] ?? []) as $c) {
            if (is_array($c) && is_string($c['key'] ?? null) && self::isCustomKey($c['key']) && is_string($c['slug'] ?? null) && $c['slug'] !== '') {
                $custom[] = ['key' => $c['key'], 'slug' => $c['slug']];
            }
        }
        $next = max(4, (int) ($raw['next'] ?? 4));
        return self::$cache = ['names' => $names, 'deleted' => $deleted, 'custom' => $custom, 'next' => $next];
    }

    public static function save(array $reg): void
    {
        self::$store?->write(self::STORE, [
            'names'   => (object) $reg['names'],
            'deleted' => array_values($reg['deleted']),
            'custom'  => array_values($reg['custom']),
            'next'    => $reg['next'],
        ]);
        self::$cache = null;
    }

    /** @return array<string, string> página nova => endereço padrão */
    public static function customSlugs(): array
    {
        return array_column(self::load()['custom'], 'slug', 'key');
    }

    public static function isDeleted(string $key): bool
    {
        return in_array($key, self::load()['deleted'], true);
    }

    /** @return array<string, string> páginas internas ativas => endereço padrão (fixas na ordem, depois as novas) */
    public static function defaultSlugs(): array
    {
        $out = [];
        foreach (PageRoutes::PAGES as $page => $slug) {
            if (!self::isDeleted($page)) {
                $out[$page] = $slug;
            }
        }
        return $out + self::customSlugs();
    }

    /** Id genérico da página (classe do contorno): about → page-01; page-04 → page-04. */
    public static function idOf(string $key): string
    {
        return self::BUILTIN[$key] ?? $key;
    }

    public static function nameOf(string $key): string
    {
        return self::load()['names'][$key] ?? self::DEFAULT_NAMES[$key] ?? ucfirst(str_replace('-', ' ', $key));
    }
}
