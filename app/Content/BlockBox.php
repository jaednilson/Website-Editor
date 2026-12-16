<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Bloco › Altura e Bloco › Margem de um .site-block (e do .site-footer), em % da tela (vh/svh).
 *  height  null = padrão do bloco (conteúdo; footer: tela cheia) · 20..100 = altura mínima
 *  top     null = padrão (20% da tela; footer: 48 px) · 0..40 = espaço em cima
 *  bottom  idem, embaixo
 *  heightMobile  null = segue o Desktop (height) · 20..100 = altura mínima só no celular (2026-12-15)
 *  margin        null = padrão (20 px) · 0..200 px = espaço em cima E embaixo (Estilo › Layout › Margem, 2026-12-15;
 *                vence top/bottom antigos) · marginMobile: null = segue o Desktop · 0..200 px só no celular
 * Mesmos limites em frontend/editor/panels/BlockBoxPanel.jsx.
 */
final class BlockBox
{
    public const LIMITS = ['heightMin' => 20, 'heightMax' => 100, 'marginMax' => 40, 'marginPxMax' => 200];

    public static function defaults(): array
    {
        return ['height' => null, 'heightMobile' => null, 'margin' => null, 'marginMobile' => null, 'top' => null, 'bottom' => null];
    }

    public static function normalize(mixed $in): array
    {
        $in = is_array($in) ? $in : [];
        $num = static fn ($v, int $min, int $max): ?int => is_numeric($v) ? max($min, min($max, (int) $v)) : null;
        return [
            'height' => $num($in['height'] ?? null, self::LIMITS['heightMin'], self::LIMITS['heightMax']),
            'heightMobile' => $num($in['heightMobile'] ?? null, self::LIMITS['heightMin'], self::LIMITS['heightMax']),
            'margin' => $num($in['margin'] ?? null, 0, self::LIMITS['marginPxMax']),
            'marginMobile' => $num($in['marginMobile'] ?? null, 0, self::LIMITS['marginPxMax']),
            'top'    => $num($in['top'] ?? null, 0, self::LIMITS['marginMax']),
            'bottom' => $num($in['bottom'] ?? null, 0, self::LIMITS['marginMax']),
        ];
    }

    public static function isDefault(array $box): bool
    {
        return $box['height'] === null && ($box['heightMobile'] ?? null) === null
            && ($box['margin'] ?? null) === null && ($box['marginMobile'] ?? null) === null && $box['top'] === null && $box['bottom'] === null;
    }

    /**
     * Variáveis CSS do bloco (só as personalizadas). Cada medida sai em vh (navegadores antigos)
     * e svh (celular: não "pula" com a barra do navegador).
     */
    public static function vars(array $box): string
    {
        $out = '';
        foreach (['height' => 'h', 'heightMobile' => 'h-m', 'top' => 'pt', 'bottom' => 'pb'] as $key => $var) {
            if (($box[$key] ?? null) !== null) {
                $out .= "--block-{$var}-vh:{$box[$key]}vh;--block-{$var}:{$box[$key]}svh;";
            }
        }
        // Margem em px (vale para cima e para baixo; vence top/bottom antigos)
        if (($box['margin'] ?? null) !== null) {
            $m = $box['margin'];
            $out .= "--block-pt-vh:{$m}px;--block-pt:{$m}px;--block-pb-vh:{$m}px;--block-pb:{$m}px;";
        }
        return $out;
    }

    /**
     * Margem Mobile: regra para o celular (o seletor do bloco; !important porque no Footer as variáveis vêm no style).
     * Vazio quando o celular segue o Desktop.
     */
    public static function mobileCss(array $box, string $selector): string
    {
        $m = $box['marginMobile'] ?? null;
        if ($m === null) {
            return '';
        }
        $v = "{$m}px !important";
        return "@media (max-width: 767.98px){{$selector}{--block-pt-vh:{$v};--block-pt:{$v};--block-pb-vh:{$v};--block-pb:{$v}}}";
    }
}
