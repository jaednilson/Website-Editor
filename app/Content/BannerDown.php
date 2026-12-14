<?php
declare(strict_types=1);

namespace App\Content;

/** Modelos e configuração do atalho de rolagem do Banner da Home. */
final class BannerDown
{
    public const MODELS = [
        'chevron' => ['label' => 'Chevron', 'path' => 'M5 9l7 7 7-7'],
        'double' => ['label' => 'Chevron duplo', 'path' => 'M6 5l6 6 6-6M6 12l6 6 6-6'],
        'arrow' => ['label' => 'Seta reta', 'path' => 'M12 4v15M6 13l6 6 6-6'],
        'circle' => ['label' => 'Chevron circular', 'path' => 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM7.5 10l4.5 4.5 4.5-4.5'],
        'circle-arrow' => ['label' => 'Seta circular', 'path' => 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM12 7v10m-4-4 4 4 4-4'],
        'square' => ['label' => 'Quadrado', 'path' => 'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM8 10l4 4 4-4'],
        'diamond' => ['label' => 'Losango', 'path' => 'M12 2l10 10-10 10L2 12zM8 10l4 4 4-4'],
        'mouse' => ['label' => 'Mouse', 'path' => 'M12 2a5 5 0 0 0-5 5v5a5 5 0 1 0 10 0V7a5 5 0 0 0-5-5zm0 4v3m-3 10 3 3 3-3'],
        'triangle' => ['label' => 'Triângulo', 'path' => 'M4 8h16l-8 10z'],
        'line' => ['label' => 'Seta com linha', 'path' => 'M12 3v13m-5-5 5 5 5-5M5 21h14'],
    ];

    public const ANIMATIONS = [
        'normal' => ['none' => 'Nenhuma', 'float' => 'Flutuar', 'bounce' => 'Quicar', 'pulse' => 'Pulsar'],
        'hover' => ['none' => 'Nenhuma', 'drop' => 'Descer', 'bounce' => 'Quicar', 'grow' => 'Ampliar', 'tilt' => 'Inclinar'],
    ];

    private const COLORS = ['bg' => '', 'color' => ''];
    public const SIZE_MIN = 24;
    public const SIZE_MAX = 96;
    public const DEFAULTS = [
        'visible' => true, 'href' => '', 'model' => 'chevron', 'hoverModel' => '',
        'normal' => 'none', 'hover' => 'drop',
        'style' => ['normal' => self::COLORS, 'hover' => self::COLORS],
        'size' => 44, 'shadow' => ['visible' => true, 'intensity' => 25],
    ];

    public static function normalize(mixed $in, array &$errors): array
    {
        $in = is_array($in) ? $in : [];
        $desktop = self::normalizeProfile($in, 'banner.down', $errors);
        $mobile = is_array($in['mobile'] ?? null) ? $in['mobile'] : [];
        if (!$mobile) {
            return $desktop + ['mobile' => []];
        }
        $resolved = self::normalizeProfile(array_replace_recursive($desktop, $mobile), 'banner.down.mobile', $errors);
        return $desktop + ['mobile' => self::onlyOverrides($resolved, $mobile)];
    }

    /** Configuração efetiva do Mobile, herdando os campos que ainda usam o Desktop. */
    public static function forMobile(array $down): array
    {
        $mobile = $down['mobile'] ?? [];
        unset($down['mobile']);
        return array_replace_recursive($down, $mobile);
    }

    private static function onlyOverrides(array $resolved, array $input): array
    {
        $overrides = [];
        foreach (array_intersect_key($resolved, $input) as $field => $value) {
            if (is_array($value)) {
                $children = is_array($input[$field]) ? self::onlyOverrides($value, $input[$field]) : [];
                if ($children) {
                    $overrides[$field] = $children;
                }
            } elseif ($input[$field] !== null) {
                $overrides[$field] = $value;
            }
        }
        return $overrides;
    }

    private static function normalizeProfile(array $in, string $path, array &$errors): array
    {
        $href = $in['href'] ?? '';
        $href = is_string($href) ? trim($href) : $href;
        $safe = $href === '' ? '' : safe_href($href);
        if ($safe === null) {
            $errors["{$path}.href"] = 'Link inválido. Use um caminho como /contact, uma âncora ou um endereço https://.';
        }

        $size = $in['size'] ?? self::DEFAULTS['size'];
        $shadow = is_array($in['shadow'] ?? null) ? $in['shadow'] : [];
        $defaultShadow = self::DEFAULTS['shadow'];
        $intensity = $shadow['intensity'] ?? $defaultShadow['intensity'];
        $out = [
            'visible' => (bool) ($in['visible'] ?? self::DEFAULTS['visible']),
            'href' => $safe ?? '',
            'size' => is_numeric($size) ? max(self::SIZE_MIN, min(self::SIZE_MAX, (int) $size)) : self::DEFAULTS['size'],
            'shadow' => [
                'visible' => (bool) ($shadow['visible'] ?? $defaultShadow['visible']),
                'intensity' => is_numeric($intensity) ? max(0, min(100, (int) $intensity)) : $defaultShadow['intensity'],
            ],
        ];
        foreach (['model' => self::MODELS, 'hoverModel' => self::MODELS, ...self::ANIMATIONS] as $field => $options) {
            $value = $in[$field] ?? null;
            $out[$field] = is_string($value) && isset($options[$value]) ? $value : self::DEFAULTS[$field];
        }
        foreach (self::DEFAULTS['style'] as $state => $defaults) {
            $style = is_array($in['style'][$state] ?? null) ? $in['style'][$state] : [];
            foreach ($defaults as $field => $default) {
                $out['style'][$state][$field] = ButtonStyle::color(
                    $style[$field] ?? $default, "{$path}.style.{$state}.{$field}", $errors
                );
            }
        }
        return $out;
    }

    /** Cores personalizadas. Sem cor de hover, vale a do estado normal. */
    public static function colorVars(array $style): string
    {
        $vars = [];
        foreach (['normal' => '--down-', 'hover' => '--down-hover-'] as $state => $prefix) {
            $bg = $style[$state]['bg'];
            $color = $style[$state]['color'];
            if ($bg !== '') {
                $vars[] = "{$prefix}bg:{$bg}";
                if ($color === '') {
                    $color = $bg === 'transparent' ? 'var(--banner-text, #fff)'
                        : (color_is_dark($bg) ? 'var(--text-on-dark)' : 'var(--text-on-light)');
                }
            }
            if ($color !== '') {
                $vars[] = "{$prefix}color:{$color}";
            }
        }
        return implode(';', $vars);
    }

    /** Procura um bloco visível depois do Banner, na ordem publicada. $anchors: id do bloco → âncora (Nome do bloco). */
    public static function nextHref(array $blocks, array $anchors = []): ?string
    {
        $order = $blocks['order'];
        $banner = array_search('banner', $order, true);
        if ($banner !== false) {
            foreach (array_slice($order, $banner + 1) as $id) {
                if (!in_array($id, $blocks['hidden'], true)) {
                    return '#' . ($anchors[$id] ?? $id);
                }
            }
        }
        return null;
    }
}
