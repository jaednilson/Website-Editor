<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Estilo editável de botões, compartilhado por todos os botões do header
 * (botões do menu e botão de ação): normal + hover (fundo, cor da fonte, 4 bordas),
 * cantos, tamanho da fonte e largura.
 */
final class ButtonStyle
{
    public const SIDES = ['top', 'right', 'bottom', 'left'];
    public const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double'];
    public const BORDER_MAX = 10;
    public const RADIUS_MAX = 40;
    public const FONT_MIN = 12; // abaixo de 12px o Google considera ilegível (SEO)
    public const FONT_MAX = 24;
    public const WIDTH_MIN = 40; // largura mínima fixa (0 = automática)
    public const WIDTH_MAX = 320;
    /** Maiúsculas/minúsculas: none = como digitado; capitalize = primeira letra de cada palavra. */
    public const TRANSFORMS = ['none', 'uppercase', 'lowercase', 'capitalize'];

    public static function defaults(int $radius): array
    {
        $side = ['width' => 0, 'style' => 'solid', 'color' => ''];
        $state = [
            'bg'     => '', // '' = automático (segue o tema)
            'color'  => '',
            'border' => array_fill_keys(self::SIDES, $side),
        ];
        return ['radius' => $radius, 'fontSize' => 16, 'width' => 0, 'transform' => 'none', 'normal' => $state, 'hover' => $state];
    }

    /** Normaliza; erros com chaves "<prefix>.<campo>". */
    public static function normalize(mixed $in, string $prefix, int $defaultRadius, array &$errors): array
    {
        $in = is_array($in) ? $in : [];
        $d = self::defaults($defaultRadius);
        $width = (int) ($in['width'] ?? 0);
        $out = [
            'radius'   => max(0, min(self::RADIUS_MAX, (int) ($in['radius'] ?? $d['radius']))),
            'fontSize' => max(self::FONT_MIN, min(self::FONT_MAX, (int) ($in['fontSize'] ?? $d['fontSize']))),
            'width'    => $width <= 0 ? 0 : max(self::WIDTH_MIN, min(self::WIDTH_MAX, $width)),
            'transform' => in_array($in['transform'] ?? '', self::TRANSFORMS, true) ? $in['transform'] : 'none',
            // Peso do texto (2026-12-18; hoje só no Header › Menu): null = o do tema; valores = HomeSchema::WEIGHTS
            'weight'   => in_array((int) ($in['weight'] ?? 0), HomeSchema::WEIGHTS, true) ? (int) $in['weight'] : null,
        ];
        foreach (['normal', 'hover'] as $state) {
            $st = is_array($in[$state] ?? null) ? $in[$state] : [];
            $out[$state] = [
                'bg'     => self::color($st['bg'] ?? '', "{$prefix}.{$state}.bg", $errors),
                'color'  => self::color($st['color'] ?? '', "{$prefix}.{$state}.color", $errors),
                'border' => [],
            ];
            foreach (self::SIDES as $side) {
                $b = is_array($st['border'][$side] ?? null) ? $st['border'][$side] : [];
                $out[$state]['border'][$side] = [
                    'width' => max(0, min(self::BORDER_MAX, (int) ($b['width'] ?? 0))),
                    'style' => in_array($b['style'] ?? '', self::BORDER_STYLES, true) ? $b['style'] : 'solid',
                    'color' => self::color($b['color'] ?? '', "{$prefix}.{$state}.border.{$side}.color", $errors),
                ];
            }
        }
        return $out;
    }

    /**
     * CSS do botão.
     *  $previewKey: o editor coloca .ed-preview-hover--<key> no <html> para exibir o hover
     *  $cmpVar:     prefixo das variáveis de compensação de borda (o espaçamento interno
     *               compensa a diferença entre normal e hover: o botão não muda de tamanho)
     */
    public static function css(string $selector, array $s, string $previewKey, string $cmpVar): string
    {
        $normal = ['border-radius' => $s['radius'] . 'px', 'font-size' => $s['fontSize'] . 'px'];
        if ($s['transform'] !== 'none') {
            $normal['text-transform'] = $s['transform'];
        }
        if (($s['weight'] ?? null) !== null) {
            $normal['font-weight'] = (string) $s['weight'];
        }
        if ($s['width'] > 0) {
            // Largura mínima: texto maior que a largura aumenta o botão em vez de ser cortado.
            $normal['min-width'] = $s['width'] . 'px';
            $normal['text-align'] = 'center';
            $normal['justify-content'] = 'center';
        }
        $decl = ['normal' => $normal, 'hover' => []];
        foreach (['normal', 'hover'] as $state) {
            if ($s[$state]['bg'] !== '') {
                $decl[$state]['background-color'] = $s[$state]['bg'];
            }
            if ($s[$state]['color'] !== '') {
                $decl[$state]['color'] = $s[$state]['color'];
            }
        }
        self::borders($decl, $s, $cmpVar, null);
        $hover = "{$selector}:hover,.ed-preview-hover--{$previewKey} {$selector}";
        return self::rule($selector, $decl['normal']) . self::rule($hover, $decl['hover']);
    }

    /**
     * Só cantos e bordas (versão Mobile das Bordas do Menu, dentro de um @media).
     *  $base: estilo do Desktop; um lado com borda no Desktop e sem borda aqui volta a 0.
     */
    public static function bordersCss(string $selector, array $s, array $base, string $previewKey, string $cmpVar): string
    {
        $decl = ['normal' => ['border-radius' => $s['radius'] . 'px'], 'hover' => []];
        self::borders($decl, $s, $cmpVar, $base);
        $hover = "{$selector}:hover,.ed-preview-hover--{$previewKey} {$selector}";
        return self::rule($selector, $decl['normal']) . self::rule($hover, $decl['hover']);
    }

    /** Bordas dos 4 lados + compensação do espaçamento interno (normal e hover). */
    private static function borders(array &$decl, array $s, string $cmpVar, ?array $base): void
    {
        foreach (self::SIDES as $side) {
            $max = max($s['normal']['border'][$side]['width'], $s['hover']['border'][$side]['width']);
            $baseMax = $base ? max($base['normal']['border'][$side]['width'], $base['hover']['border'][$side]['width']) : 0;
            if ($max === 0 && $baseMax === 0) {
                continue;
            }
            foreach (['normal', 'hover'] as $state) {
                $b = $s[$state]['border'][$side];
                $decl[$state]["border-{$side}"] = $b['width'] > 0
                    ? "{$b['width']}px {$b['style']} " . ($b['color'] !== '' ? $b['color'] : 'currentColor')
                    : '0';
                $decl[$state]["--{$cmpVar}-{$side}"] = ($max - $b['width']) . 'px';
            }
        }
    }

    /** Quanto o texto alarga com a transformação escolhida (maiúsculas ocupam mais espaço). */
    public static function textWidthFactor(array $s): float
    {
        return $s['transform'] === 'uppercase' ? 1.18 : 1.0;
    }

    /** Largura total das bordas laterais (para estimar a largura do botão). */
    public static function sideBorders(array $s): int
    {
        $w = 0;
        foreach (['left', 'right'] as $side) {
            $w += max($s['normal']['border'][$side]['width'], $s['hover']['border'][$side]['width']);
        }
        return $w;
    }

    /** Cor opcional: '' (automático), 'transparent' ou #rrggbb. */
    public static function color(mixed $value, string $path, array &$errors): string
    {
        if ($value === '' || $value === null || $value === 'transparent') {
            return (string) $value;
        }
        $hex = hex_color($value);
        if ($hex === null) {
            $errors[$path] = 'Cor inválida. Use o formato #RRGGBB.';
            return '';
        }
        return $hex;
    }

    private static function rule(string $selector, array $decl): string
    {
        if (!$decl) {
            return '';
        }
        $body = '';
        foreach ($decl as $prop => $value) {
            $body .= "{$prop}:{$value};";
        }
        return $selector . '{' . rtrim($body, ';') . '}';
    }
}
