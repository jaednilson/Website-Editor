<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Elementos › Elementos desta página (2026-12-17): nome dado pelo usuário a cada elemento (id do elemento → nome).
 * Só aparece no editor. Ausente ou vazio = o nome padrão do editor. A fonte é storage/element-names.json
 * (ContentService), que sobe em todo Deploy. Usado em /services (Serviços | Serviços 2) e na Home › Serviços
 * (Cards | Cards Parallax).
 */
final class ElementNames
{
    public const MAX = 40;

    /** @return array<string, string> */
    public static function normalize(mixed $in): array
    {
        $out = [];
        foreach ((array) ($in ?? []) as $id => $name) {
            if (!is_string($id) || !preg_match('/^[a-z0-9-]{1,40}$/', $id) || !is_string($name)) {
                continue;
            }
            $name = trim((string) preg_replace('/\s+/u', ' ', $name));
            if ($name !== '') {
                $out[$id] = mb_substr($name, 0, self::MAX);
            }
        }
        return $out;
    }
}
