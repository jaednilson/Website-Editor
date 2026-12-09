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

    public function has(string $name): bool
    {
        return isset($this->schemas()[$name]);
    }

    public function limits(string $name): array
    {
        $schema = $this->schemas()[$name];
        // Schema com limites calculados (ex.: Header › ícones sociais medidos): editorLimits(); senão a constante
        return method_exists($schema, 'editorLimits') ? $schema::editorLimits() : $schema::LIMITS;
    }

    /** Conteúdo publicado de um componente (normalizado). */
    public function get(string $name): array
    {
        $schema = $this->schemas()[$name];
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
        [$data] = $schema->normalize($stored);
        return $data;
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
        [$data, $errors] = $this->schemas()[$name]->normalize($input);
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
            [$data, $err] = $this->schemas()[$name]->normalize($input);
            if ($err) {
                $errors[$name] = $err;
            }
            $valid[$name] = $data;
        }
        if ($errors) {
            throw new ValidationException($errors);
        }

        foreach ($valid as $name => $data) {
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
