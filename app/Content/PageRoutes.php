<?php
declare(strict_types=1);

namespace App\Content;

use App\Core\JsonStore;

/**
 * Endereço das páginas internas (2026-12-14): o Nome do bloco do Topo da página (hero.blockName) é o endereço
 * da página — Services com "cafe" = /cafe. Sem nome salvo, vale o endereço padrão (/about, /services, /contact).
 *
 *  - Endereços antigos continuam funcionando: redirecionam (301) para o atual (storage routes.json).
 *  - Ao salvar um endereço novo, os links do conteúdo (href) que apontavam para o antigo passam a apontar
 *    para o novo (ContentService::saveMany).
 *  - Não pode repetir o endereço de outra página nem usar um endereço do sistema (RESERVED).
 */
final class PageRoutes
{
    /** Página => endereço padrão. */
    public const PAGES = ['about' => 'about', 'services' => 'services', 'contact' => 'contact'];
    /** Endereços do sistema (rotas, pastas públicas e arquivos da raiz). */
    public const RESERVED = [
        'api', 'login', 'logout', 'briefing', 'uploads', 'build', 'login-assets', 'assets', 'storage',
        'index', 'index-php', 'home', 'favicon-ico', 'robots-txt', 'sitemap-xml',
        // pastas da raiz do domínio servidas direto (outros sistemas; ver Deployer) e as do servidor
        'apps', 'public', 'cgi-bin', 'well-known', 'app', 'templates', 'bin',
    ];
    private const STORE = 'routes';

    /** Endereço (sem a barra) a partir do Nome do bloco salvo ("#cafe" → "cafe"); sem nome, o padrão. */
    public static function slug(?array $hero, string $page): string
    {
        $name = is_string($hero['blockName'] ?? null) ? ltrim(trim($hero['blockName']), '#/') : '';
        return $name !== '' ? $name : self::defaultOf($page);
    }

    /** Endereço padrão da página: o fixo (about, services, contact) ou o da página nova (SitePages). */
    public static function defaultOf(string $page): string
    {
        return self::PAGES[$page] ?? SitePages::customSlugs()[$page] ?? $page;
    }

    /** "/cafe" */
    public static function path(?array $hero, string $page): string
    {
        return '/' . self::slug($hero, $page);
    }

    /** @return array<string, string> página => endereço atual (do conteúdo publicado) */
    public static function current(ContentService $content): array
    {
        $out = [];
        foreach (array_keys(SitePages::defaultSlugs()) as $page) { // páginas ativas (Gerenciamento de páginas)
            $out[$page] = self::slug($content->get($page)['hero'] ?? null, $page);
        }
        return $out;
    }

    /** @return array<string, string> endereço antigo => página (só os que não são o endereço atual de ninguém) */
    public static function redirects(JsonStore $store, array $current): array
    {
        $saved = $store->read(self::STORE);
        $map = is_array($saved['redirects'] ?? null) ? $saved['redirects'] : [];
        // Os endereços padrão sempre levam à página (ex.: /services depois de virar /cafe)
        $active = SitePages::defaultSlugs();
        foreach ($active as $page => $slug) {
            $map[$slug] ??= $page;
        }
        return array_filter($map, static fn ($page, $slug) => isset($active[$page]) && !in_array($slug, $current, true), ARRAY_FILTER_USE_BOTH);
    }

    /** Guarda o endereço antigo de uma página que mudou de endereço (para o redirecionamento). */
    public static function remember(JsonStore $store, string $oldSlug, string $page): void
    {
        $saved = $store->read(self::STORE);
        $map = is_array($saved['redirects'] ?? null) ? $saved['redirects'] : [];
        $map[$oldSlug] = $page;
        $store->write(self::STORE, ['redirects' => $map]);
    }

    /**
     * Nome do Topo da página normalizado como endereço: "#slug" ou null (sem nome = endereço padrão).
     * Erro em "hero.blockName" para endereço do sistema (o de outra página é conferido ao salvar).
     */
    public static function normalizeName(mixed $raw, string $page, array &$errors): ?string
    {
        $tmp = [];
        $name = BlockName::normalize($raw, $page, [], $tmp);
        $slug = ltrim($name, '#');
        if (trim(ltrim(is_string($raw) ? trim($raw) : '', '#/')) === '' || $slug === self::defaultOf($page)) {
            return null; // vazio ou o próprio padrão: sem nome salvo
        }
        if (in_array($slug, self::RESERVED, true)) {
            $errors['hero.blockName'] = "O endereço \"/{$slug}\" é usado pelo sistema. Escolha outro.";
            return null;
        }
        return $name;
    }

    /**
     * Troca, em todo href do conteúdo, o endereço antigo pelo novo ("/services", "/services#x", "/services?y").
     * @return array{0: array, 1: bool} [conteúdo, mudou]
     */
    public static function relink(array $data, string $old, string $new): array
    {
        $changed = false;
        array_walk_recursive($data, static function (&$value, $key) use ($old, $new, &$changed): void {
            if ($key === 'href' && is_string($value) && preg_match('#^/' . preg_quote($old, '#') . '(?=$|[?\#])#', $value)) {
                $value = '/' . $new . substr($value, strlen($old) + 1);
                $changed = true;
            }
        });
        return [$data, $changed];
    }
}
