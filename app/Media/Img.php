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
        $srcset = implode(', ', array_map(static fn ($v) => $v['src'] . ' ' . $v['w'] . 'w', $variants));
        $fallback = $variants[intdiv(count($variants) - 1, 2)]['src'];

        $attrs = [
            'class'   => $o['class'] ?? null,
            'src'     => $fallback,
            'srcset'  => $srcset,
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
        $srcset = implode(', ', array_map(static fn ($v) => $v['src'] . ' ' . $v['w'] . 'w', $media['variants']));
        return self::element('source', [
            'media'  => $o['media'],
            'type'   => 'image/webp',
            'srcset' => $srcset,
            'sizes'  => $o['sizes'],
            'width'  => (int) $o['width'],
            'height' => (int) $o['height'],
        ]);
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
