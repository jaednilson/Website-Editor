<?php
declare(strict_types=1);

namespace App\Content;

use App\Core\JsonStore;
use App\Media\MediaLibrary;

final class ContentService
{
    private const REVISIONS_KEEP = 30;

    public function __construct(
        private readonly JsonStore $store,
        private readonly HeaderSchema $schema,
        private readonly MediaLibrary $media,
        private readonly string $publicDir,
    ) {
    }

    public function header(): array
    {
        $stored = $this->store->read('content/header');
        if (!is_array($stored)) {
            return HeaderSchema::defaults();
        }
        $stored = $this->migrateHeader($stored);
        [$data] = $this->schema->normalize($stored);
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

    /** Normaliza sem bloquear (usado na prévia ao vivo do editor). */
    public function previewHeader(array $input): array
    {
        [$data, $errors] = $this->schema->normalize($input);
        return ['data' => $data, 'errors' => $errors];
    }

    /** @throws ValidationException */
    public function saveHeader(array $input, string $username): array
    {
        [$data, $errors] = $this->schema->normalize($input);
        if ($errors) {
            throw new ValidationException($errors);
        }

        $current = $this->store->read('content/header');
        if ($current !== null) {
            $this->store->write('revisions/header/' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)), [
                'saved_by' => $username,
                'data'     => $current,
            ]);
            $this->pruneRevisions('revisions/header');
        }

        $this->store->write('content/header', $data);
        return $data;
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
