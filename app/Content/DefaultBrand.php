<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Nome da empresa usado nos textos padrão dos schemas (instalação nova, campo sem conteúdo salvo).
 * Vem da Configuração do projeto (storage/project.json › name), definido pelo App ao montar o conteúdo.
 * Sem nome configurado: "Company Name", para ser trocado no editor.
 */
final class DefaultBrand
{
    public const FALLBACK = 'Company Name';

    private static string $name = '';

    public static function set(string $name): void
    {
        self::$name = trim($name);
    }

    public static function name(): string
    {
        return self::$name !== '' ? self::$name : self::FALLBACK;
    }
}
