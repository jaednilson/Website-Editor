<?php
declare(strict_types=1);

namespace App\Media;

/**
 * Única forma de imprimir uma imagem no site. Garante, sempre:
 *  - srcset + sizes (cada tela baixa o tamanho certo)
 *  - width/height explícitos (sem CLS)
 *  - lazy-loading por padrão; "eager" só para o que aparece no topo
 *  - decoding assíncrono
 */
final class Img
{
    private const MOBILE_BACKGROUND = '(max-width: 767.98px)';
    private const EMPTY_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    /**
     * @param array $media manifesto da MediaLibrary
     * @param array{alt: string, width: int, height: int, sizes: string, class?: string, eager?: bool, priority?: bool} $o
     */
    public static function tag(array $media, array $o): string
    {
        foreach (['alt', 'width', 'height', 'sizes'] as $required) {
            if (!array_key_exists($required, $o)) {
                throw new \InvalidArgumentException("Img::tag exige '{$required}'.");
            }
        }
        $variants = $media['variants'];
        $fallback = $variants[intdiv(count($variants) - 1, 2)]['src'];

        $attrs = [
            'class'   => $o['class'] ?? null,
            'src'     => $fallback,
            'srcset'  => self::srcset($media),
            'sizes'   => $o['sizes'],
            'width'   => (int) $o['width'],
            'height'  => (int) $o['height'],
            'alt'     => $o['alt'],
            'loading' => !empty($o['eager']) || !empty($o['priority']) ? null : 'lazy',
            'decoding' => 'async',
            'fetchpriority' => !empty($o['priority']) ? 'high' : null,
        ];

        return self::element('img', $attrs);
    }

    /**
     * <source> de um <picture> para uma faixa de tela (ex.: logo próprio do celular).
     * Cada tela baixa só a sua imagem; width/height evitam CLS.
     * @param array{media: string, width: int, height: int, sizes: string} $o
     */
    public static function source(array $media, array $o): string
    {
        return self::element('source', [
            'media'  => $o['media'],
            'type'   => 'image/webp',
            'srcset' => self::srcset($media),
            'sizes'  => $o['sizes'],
            'width'  => (int) $o['width'],
            'height' => (int) $o['height'],
        ]);
    }

    /** Fundo decorativo com imagem própria no celular e imagem desktop como fallback. */
    /**
     * Onde falta uma imagem (só no modo edição): uma div cinza com a proporção da resolução ideal
     * e a resolução escrita ("1600 × 900"), no estilo do placehold.co. Nenhuma imagem é gerada.
     * Estilo em .ed-ph (editor.css, carregado só para quem edita).
     */
    /** $mobile: [scale, ratio|null] do Mobile — escreve também a resolução do celular (aparece só no Mobile). */
    public static function placeholder(string $preset, string $class, float $scale = 1.0, ?float $ratio = null, ?array $mobileOpt = null): string
    {
        [$w, $h] = ImagePresets::get($preset)['placeholder'] ?? [1200, 800];
        $mobile = null;
        if ($mobileOpt) {
            $mw = max(1, (int) round($w * $mobileOpt[0]));
            $mobile = [$mw, max(1, (int) round($mobileOpt[1] ? $mw / $mobileOpt[1] : $h * $mobileOpt[0]))];
        }
        if ($ratio) {
            $h = $w / $ratio; // Aspecto escolhido (Banner/Sobre › Imagem)
        }
        // Personalizar tamanho: a resolução escrita acompanha o tamanho escolhido (ex.: 50% = 800 × 450)
        [$w, $h] = [max(1, (int) round($w * $scale)), max(1, (int) round($h * $scale))];
        return '<div class="ed-ph ' . htmlspecialchars($class, ENT_QUOTES) . '" data-placeholder style="aspect-ratio:' . $w . ' / ' . $h . '">'
            . '<span class="ed-ph__d">' . $w . ' × ' . (int) round($h) . '</span>'
            . ($mobile ? '<span class="ed-ph__m">' . $mobile[0] . ' × ' . $mobile[1] . '</span>' : '') . '</div>';
    }

    /** $lazy: blocos abaixo da primeira tela (ex.: Sobre) baixam a imagem só quando o visitante se aproxima. */
    public static function background(array $bg, string $class, bool $priority = false, bool $lazy = false): string
    {
        $desktop = $bg['image'] ?? null;
        $mobile = $bg['imageMobile'] ?? null;
        if (!$desktop && !$mobile) {
            return '';
        }

        $img = $desktop ? self::tag($desktop, [
            'alt' => '', 'class' => $class . '-img', 'sizes' => '100vw', 'eager' => !$lazy, 'priority' => $priority,
            'width' => $desktop['width'], 'height' => $desktop['height'],
        ]) : self::element('img', [
            'alt' => '', 'class' => $class . '-img', 'src' => self::EMPTY_IMAGE, 'width' => 1, 'height' => 1,
            'fetchpriority' => $priority ? 'high' : null,
        ]);
        if ($mobile) {
            $img = '<picture>' . self::source($mobile, [
                'media' => self::MOBILE_BACKGROUND, 'sizes' => '100vw',
                'width' => $mobile['width'], 'height' => $mobile['height'],
            ]) . $img . '</picture>';
        }
        $focus = $bg['focusMobile'] ?? ($mobile ? 'center center' : null);
        return self::element('div', [
            'class' => $class,
            'aria-hidden' => 'true',
            'style' => $focus === null ? null : "--bg-mobile-focus:{$focus}",
        ]) . $img . '</div>';
    }

    /** Pré-carrega só a imagem que o <picture> escolheria para a largura atual. */
    public static function backgroundPreload(array $bg): string
    {
        $desktop = $bg['image'] ?? null;
        $mobile = $bg['imageMobile'] ?? null;
        $out = '';
        foreach ([
            [$desktop, $mobile ? 'not all and ' . self::MOBILE_BACKGROUND : null],
            [$mobile, self::MOBILE_BACKGROUND],
        ] as [$image, $media]) {
            if ($image) {
                $out .= self::element('link', [
                    'rel' => 'preload', 'as' => 'image', 'imagesrcset' => self::srcset($image),
                    'imagesizes' => '100vw', 'media' => $media, 'fetchpriority' => 'high',
                ]);
            }
        }
        return $out;
    }

    private static function srcset(array $media): string
    {
        return implode(', ', array_map(static fn ($v) => $v['src'] . ' ' . $v['w'] . 'w', $media['variants']));
    }

    private static function element(string $tag, array $attrs): string
    {
        $html = '<' . $tag;
        foreach ($attrs as $k => $v) {
            if ($v !== null) {
                $html .= ' ' . $k . '="' . e($v) . '"';
            }
        }
        return $html . '>';
    }
}
