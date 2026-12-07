<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Sistema de cores da marca: as cores do logotipo viram a cor de destaque do site.
 *
 * Todo botão com cor "Automático" (ButtonStyle com '') usa estas variáveis; então,
 * ao trocar o logo, os botões do site inteiro acompanham. Cores escolhidas à mão
 * no editor continuam valendo (têm prioridade).
 *
 * Variáveis (em :root, geradas junto do header, que existe em todas as páginas):
 *  --brand-accent        cor principal do logo (a primeira cor viva da paleta)
 *  --brand-accent-hover  a mesma, mais escura (hover)
 *  --brand-on-accent     texto sobre a cor (branco ou grafite, o de maior contraste)
 *  --hdr-nav             texto dos botões do menu, se a cor tiver contraste com o fundo do header
 */
final class BrandColors
{
    /** Contraste mínimo de texto normal (WCAG AA). */
    private const TEXT_CONTRAST = 4.5;
    private const DARK_TEXT = '#1b1f24';

    /** @param list<string>|null $palette cores do logo (MediaLibrary), da mais à menos frequente */
    public static function fromPalette(?array $palette): ?array
    {
        $colors = array_values(array_filter((array) $palette, static fn ($c) => is_string($c) && hex_color($c) !== null));
        if (!$colors) {
            return null;
        }
        $main = null;
        foreach ($colors as $c) {
            if (self::saturation($c) >= 0.25) {
                $main = strtolower($c);
                break;
            }
        }
        // Logo sem cor viva (preto, branco, cinza): usa a cor mais escura dele.
        if ($main === null) {
            usort($colors, static fn ($a, $b) => self::luminance($a) <=> self::luminance($b));
            $main = strtolower($colors[0]);
            if (self::luminance($main) > 0.6) {
                return null; // logo todo claro: mantém a cor de destaque padrão
            }
        }
        // Texto do botão: branco ou grafite, o de maior contraste. Se nenhum chega a 4.5:1
        // (ex.: azul médio), escurece o tom do botão até chegar (Acessibilidade no PageSpeed).
        $on = self::contrast($main, '#ffffff') >= self::contrast($main, self::DARK_TEXT) ? '#ffffff' : self::DARK_TEXT;
        for ($step = 1; $step <= 10 && self::contrast($main, $on) < self::TEXT_CONTRAST; $step++) {
            $main = $on === '#ffffff' ? self::mix($main, '#000000', 0.06) : self::mix($main, '#ffffff', 0.06);
        }
        $hover = self::luminance($main) < 0.05 ? self::mix($main, '#ffffff', 0.18) : self::mix($main, '#000000', 0.18);
        return ['main' => $main, 'hover' => $hover, 'on' => $on];
    }

    /** CSS das variáveis (vazio sem logo com cores). $headerBg decide se o menu pode usar a cor. */
    public static function css(?array $brand, string $headerBg): string
    {
        if ($brand === null) {
            return '';
        }
        $out = ":root{--brand-accent:{$brand['main']};--brand-accent-hover:{$brand['hover']};--brand-on-accent:{$brand['on']}}";
        if (self::contrast($brand['main'], $headerBg) >= self::TEXT_CONTRAST) {
            $out .= ".site-header{--hdr-nav:{$brand['main']}}";
        }
        return $out;
    }

    /**
     * Cor própria do fundo no celular: valor de --hdr-nav no celular quando muda em relação ao desktop
     * (a cor do logo, ou 'initial' = volta à cor do texto). null = igual ao desktop.
     */
    public static function mobileNav(?array $brand, string $headerBg, ?string $headerBgMobile): ?string
    {
        if ($brand === null || $headerBgMobile === null) {
            return null;
        }
        $desk = self::contrast($brand['main'], $headerBg) >= self::TEXT_CONTRAST;
        $mob = self::contrast($brand['main'], $headerBgMobile) >= self::TEXT_CONTRAST;
        if ($desk === $mob) {
            return null;
        }
        return $mob ? $brand['main'] : 'initial';
    }

    /**
     * Conteúdo salvo antes deste sistema: cores de botão iguais a uma cor do logo
     * passam a "Automático" (o visual não muda; daqui em diante acompanham o logo).
     */
    public static function adoptStyle(array $style, ?array $palette): array
    {
        $own = array_map('strtolower', array_filter((array) $palette, 'is_string'));
        if (!$own) {
            return $style;
        }
        $auto = static fn ($c) => is_string($c) && in_array(strtolower($c), $own, true) ? '' : $c;
        foreach (['normal', 'hover'] as $state) {
            if (!isset($style[$state]) || !is_array($style[$state])) {
                continue;
            }
            foreach (['bg', 'color'] as $k) {
                if (isset($style[$state][$k])) {
                    $style[$state][$k] = $auto($style[$state][$k]);
                }
            }
        }
        return $style;
    }

    public static function contrast(string $a, string $b): float
    {
        [$l1, $l2] = [self::luminance($a), self::luminance($b)];
        return (max($l1, $l2) + 0.05) / (min($l1, $l2) + 0.05);
    }

    private static function rgb(string $hex): array
    {
        $n = hexdec(substr($hex, 1, 6));
        return [($n >> 16) & 255, ($n >> 8) & 255, $n & 255];
    }

    private static function luminance(string $hex): float
    {
        [$r, $g, $b] = array_map(static function (int $v): float {
            $c = $v / 255;
            return $c <= 0.04045 ? $c / 12.92 : (($c + 0.055) / 1.055) ** 2.4;
        }, self::rgb($hex));
        return 0.2126 * $r + 0.7152 * $g + 0.0722 * $b;
    }

    private static function saturation(string $hex): float
    {
        $c = self::rgb($hex);
        $max = max($c);
        return $max === 0 ? 0.0 : ($max - min($c)) / $max;
    }

    private static function mix(string $hex, string $to, float $amount): string
    {
        $a = self::rgb($hex);
        $b = self::rgb($to);
        $out = '#';
        foreach ($a as $i => $v) {
            $out .= str_pad(dechex((int) round($v + ($b[$i] - $v) * $amount)), 2, '0', STR_PAD_LEFT);
        }
        return $out;
    }
}
