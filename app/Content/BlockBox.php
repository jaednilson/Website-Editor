<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Bloco › Altura e Bloco › Margem de um .site-block (e do .site-footer), em % da tela (vh/svh).
 *  height  null = padrão do bloco (conteúdo; footer: tela cheia) · 20..100 = altura mínima
 *  top     null = padrão (20% da tela; footer: 48 px) · 0..40 = espaço em cima
 *  bottom  idem, embaixo
 * Mesmos limites em frontend/editor/panels/BlockBoxPanel.jsx.
 */
final class BlockBox
{
    public const LIMITS = ['heightMin' => 20, 'heightMax' => 100, 'marginMax' => 40];

    public static function defaults(): array
    {
        return ['height' => null, 'top' => null, 'bottom' => null];
    }

    public static function normalize(mixed $in): array
    {
        $in = is_array($in) ? $in : [];
        $num = static fn ($v, int $min, int $max): ?int => is_numeric($v) ? max($min, min($max, (int) $v)) : null;
        return [
            'height' => $num($in['height'] ?? null, self::LIMITS['heightMin'], self::LIMITS['heightMax']),
            'top'    => $num($in['top'] ?? null, 0, self::LIMITS['marginMax']),
            'bottom' => $num($in['bottom'] ?? null, 0, self::LIMITS['marginMax']),
        ];
    }

    public static function isDefault(array $box): bool
    {
        return $box['height'] === null && $box['top'] === null && $box['bottom'] === null;
    }

    /**
     * Variáveis CSS do bloco (só as personalizadas). Cada medida sai em vh (navegadores antigos)
     * e svh (celular: não "pula" com a barra do navegador).
     */
    public static function vars(array $box): string
    {
        $out = '';
        foreach (['height' => 'h', 'top' => 'pt', 'bottom' => 'pb'] as $key => $var) {
            if ($box[$key] !== null) {
                $out .= "--block-{$var}-vh:{$box[$key]}vh;--block-{$var}:{$box[$key]}svh;";
            }
        }
        return $out;
    }
}
