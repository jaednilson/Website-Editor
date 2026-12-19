<?php
declare(strict_types=1);

namespace App\Content;

use App\Core\JsonStore;
use App\Media\MediaLibrary;

/**
 * Conteúdo editável do site, organizado em componentes:
 *  - header: global (todas as páginas)
 *  - footer: global (todas as páginas): chamada final + contatos
 *  - site:   global: configurações (cores, fontes, largura, CSS global)
 *  - cookies: global: Cookie Consent Banner + link "Cookie Settings"
 *  - home:   página inicial (blocos de 100vh)
 *  - about:  página /about
 *  - services: página /services
 *  - contact: página /contact (formulário)
 * Cada componente tem um schema (defaults / normalize / LIMITS) e um template.
 */
final class ContentService
{
    private const REVISIONS_KEEP = 30;

    public function __construct(
        private readonly JsonStore $store,
        private readonly HeaderSchema $header,
        private readonly HomeSchema $home,
        private readonly AboutPageSchema $about,
        private readonly FooterSchema $footer,
        private readonly ServicesPageSchema $services,
        private readonly ContactPageSchema $contact,
        private readonly SiteSchema $site,
        private readonly CookiesSchema $cookies,
        private readonly MediaLibrary $media,
        private readonly string $publicDir,
    ) {
    }

    /** @return array<string, HeaderSchema|HomeSchema|AboutPageSchema|ServicesPageSchema|ContactPageSchema|FooterSchema|SiteSchema|CookiesSchema> */
    private function schemas(): array
    {
        return ['header' => $this->header, 'home' => $this->home, 'about' => $this->about, 'footer' => $this->footer, 'services' => $this->services, 'contact' => $this->contact, 'site' => $this->site, 'cookies' => $this->cookies];
    }

    /** Schema de um componente; páginas novas ("page-04", SitePages): CustomPageSchema. */
    private function schema(string $name): object
    {
        return $this->schemas()[$name] ?? (SitePages::isCustom($name)
            ? new CustomPageSchema($this->media, $name)
            : throw new \InvalidArgumentException("Componente desconhecido: {$name}"));
    }

    /** @return string[] todos os componentes, com as páginas novas */
    public function names(): array
    {
        return [...array_keys($this->schemas()), ...array_keys(SitePages::customSlugs())];
    }

    public function has(string $name): bool
    {
        return isset($this->schemas()[$name]) || SitePages::isCustom($name);
    }

    /**
     * Exclui de vez o conteúdo de uma página (Gerenciamento de páginas): conteúdo, revisões e nomes dos elementos.
     */
    public function remove(string $name): void
    {
        @unlink($this->store->file('content/' . $name));
        foreach (glob(dirname($this->store->file("revisions/{$name}/x")) . '/*.json') ?: [] as $file) {
            @unlink($file);
        }
        @rmdir(dirname($this->store->file("revisions/{$name}/x")));
        $all = $this->store->read(self::ELEMENT_NAMES);
        if (is_array($all) && array_key_exists($name, $all)) {
            unset($all[$name]);
            $this->store->write(self::ELEMENT_NAMES, (object) $all);
        }
    }

    public function limits(string $name): array
    {
        $schema = $this->schema($name);
        // Schema com limites calculados (ex.: Header › ícones sociais medidos): editorLimits(); senão a constante
        return method_exists($schema, 'editorLimits') ? $schema::editorLimits() : $schema::LIMITS;
    }

    /** Conteúdo publicado de um componente (normalizado). */
    public function get(string $name): array
    {
        $schema = $this->schema($name);
        $stored = $this->store->read('content/' . $name);
        if (!is_array($stored) && $name === 'footer') {
            $stored = $this->migrateFooter();
        }
        if (!is_array($stored)) {
            return $schema::defaults();
        }
        if ($name === 'header') {
            $stored = $this->migrateHeader($stored);
        }
        [$data] = $this->normalize($name, $stored);
        return $this->withElementNames($name, $data);
    }

    /**
     * Nomes dos elementos (Elementos desta página, 2026-12-17): ficam em storage/element-names.json
     * ({ componente: { id: nome } }), fora do conteúdo, para irem em TODO Deploy (App\Deploy\Deployer), como o
     * código — decisão do usuário: o nome do computador substitui o do servidor. O editor continua vendo e gravando
     * <componente>.elementNames; aqui o arquivo é a fonte.
     */
    public const ELEMENT_NAMES = 'element-names';

    private function withElementNames(string $name, array $data): array
    {
        if (!array_key_exists('elementNames', $data)) {
            return $data;
        }
        $all = $this->store->read(self::ELEMENT_NAMES);
        if (is_array($all) && array_key_exists($name, $all)) {
            [$normalized] = $this->normalize($name, ['elementNames' => (array) $all[$name]] + $data);
            $data['elementNames'] = $normalized['elementNames'];
        }
        return $data;
    }

    /** Normaliza com a camada Mobile (<componente>._mobile; App\Content\MobileLayer). @return array{0: array, 1: array} */
    private function normalize(string $name, array $input): array
    {
        $schema = $this->schema($name);
        return MobileLayer::normalize($name, $input, static fn (array $in): array => $schema->normalize($in));
    }

    /** Instalação nova: nenhum componente tem conteúdo salvo ainda (site de cliente novo). */
    public function isFresh(): bool
    {
        foreach (array_keys($this->schemas()) as $name) {
            if ($this->store->read('content/' . $name) !== null) {
                return false;
            }
        }
        return true;
    }

    /** Atalho usado em vários lugares. */
    public function header(): array
    {
        return $this->get('header');
    }

    /** Normaliza sem bloquear (prévia ao vivo do editor). */
    public function preview(string $name, array $input): array
    {
        [$data, $errors] = $this->normalize($name, $input);
        return ['data' => $data, 'errors' => $errors];
    }

    /**
     * Publica vários componentes de uma vez. Valida todos antes de gravar qualquer um:
     * ou tudo é publicado, ou nada muda.
     * @param array<string, array> $inputs
     * @return array<string, array> dados normalizados por componente
     * @throws ValidationException erros agrupados por componente
     */
    public function saveMany(array $inputs, string $username): array
    {
        $valid = [];
        $errors = [];
        foreach ($inputs as $name => $input) {
            $name = (string) $name;
            if (!$this->has($name) || !is_array($input) || $input === []) {
                $errors[$name] = ['_' => 'Componente inválido.'];
                continue;
            }
            [$data, $err] = $this->normalize($name, $input);
            if ($err) {
                $errors[$name] = $err;
            }
            $valid[$name] = $data;
        }
        // Endereço das páginas (Topo da página › Nome do bloco; PageRoutes): não pode repetir o de outra página
        $routesBefore = PageRoutes::current($this);
        $routesAfter = $routesBefore;
        foreach (array_keys(SitePages::defaultSlugs()) as $page) {
            if (isset($valid[$page])) {
                $routesAfter[$page] = PageRoutes::slug($valid[$page]['hero'] ?? null, $page);
            }
        }
        foreach ($routesAfter as $page => $slug) {
            if (isset($valid[$page]) && count(array_keys($routesAfter, $slug, true)) > 1) {
                $errors[$page]['hero.blockName'] = "O endereço \"/{$slug}\" já é de outra página. Escolha outro.";
            }
        }
        if ($errors) {
            throw new ValidationException($errors);
        }
        // Página com endereço novo: o antigo redireciona para o novo e os links do conteúdo passam a apontar para ele
        $extra = []; // componentes que não estavam no salvar, mas tinham links para o endereço antigo
        $moved = array_filter(array_keys(SitePages::defaultSlugs()), static fn ($p) => $routesAfter[$p] !== $routesBefore[$p]);
        foreach ($moved as $page) {
            // Todos os endereços antigos da página (o de agora, os anteriores e o padrão) passam a ser o novo
            $olds = array_keys(PageRoutes::redirects($this->store, $routesBefore), $page, true);
            $olds = array_values(array_unique([$routesBefore[$page], ...$olds]));
            $olds = array_filter($olds, static fn ($o) => $o !== $routesAfter[$page] && !in_array($o, $routesAfter, true));
            PageRoutes::remember($this->store, $routesBefore[$page], $page);
            foreach ($olds as $old) {
                foreach ($valid as $name => $data) {
                    $valid[$name] = PageRoutes::relink($data, $old, $routesAfter[$page])[0];
                }
                foreach ($this->names() as $name) {
                    $stored = isset($valid[$name]) ? null : ($extra[$name] ?? $this->store->read('content/' . $name));
                    if (!is_array($stored)) {
                        continue;
                    }
                    [$relinked, $changed] = PageRoutes::relink($stored, $old, $routesAfter[$page]);
                    if ($changed) {
                        $extra[$name] = $relinked; // grava junto (com revisão)
                    }
                }
            }
        }

        foreach ($valid + $extra as $name => $data) {
            // Nomes dos elementos: no arquivo próprio (vai em todo Deploy), não no conteúdo
            if (isset($valid[$name]) && array_key_exists('elementNames', $data)) {
                $all = $this->store->read(self::ELEMENT_NAMES);
                $all = is_array($all) ? $all : [];
                $all[$name] = (object) $data['elementNames'];
                $this->store->write(self::ELEMENT_NAMES, $all);
            }
            unset($data['elementNames']);
            $current = $this->store->read('content/' . $name);
            if ($current !== null) {
                $this->store->write("revisions/{$name}/" . date('Ymd-His') . '-' . bin2hex(random_bytes(3)), [
                    'saved_by' => $username,
                    'data'     => $current,
                ]);
                $this->pruneRevisions("revisions/{$name}");
            }
            $this->store->write('content/' . $name, $data);
        }
        return $valid;
    }

    /**
     * O footer era o bloco 6 da home ("contact"): na primeira leitura, o conteúdo
     * publicado lá vira o footer global (uma única vez). O resto da home não muda.
     */
    private function migrateFooter(): ?array
    {
        $home = $this->store->read('content/home');
        if (!is_array($home['contact'] ?? null)) {
            return null;
        }
        [$data] = $this->footer->normalize(['contact' => $home['contact']]);
        $this->store->write('content/footer', $data);
        return $data;
    }

    /**
     * Conteúdo salvo antes da política de imagens (logo.src em arquivo único):
     * reprocessa a imagem com o preset atual e grava no formato novo, uma única vez.
     */
    private function migrateHeader(array $stored): array
    {
        $src = $stored['logo']['src'] ?? null;
        if (!is_string($src) || array_key_exists('image', $stored['logo'])) {
            return $stored;
        }
        $image = null;
        if (preg_match('#^/uploads/[a-z0-9\-]+\.webp$#', $src)) {
            try {
                $image = $this->media->importFile($this->publicDir . $src, 'logo')['id'];
            } catch (\Throwable $e) {
                error_log('Migração do logo falhou: ' . $e->getMessage());
            }
        }
        unset($stored['logo']['src'], $stored['logo']['width'], $stored['logo']['height']);
        $stored['logo']['image'] = $image;
        $this->store->write('content/header', $stored);
        return $stored;
    }

    private function pruneRevisions(string $name): void
    {
        $dir = dirname($this->store->file($name . '/x'));
        $files = glob($dir . '/*.json') ?: [];
        sort($files);
        foreach (array_slice($files, 0, max(0, count($files) - self::REVISIONS_KEEP)) as $old) {
            @unlink($old);
        }
    }
}
