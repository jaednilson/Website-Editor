<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\Img;
use App\Media\MediaLibrary;

/**
 * Imagem de fundo de um .site-block (Estilo › Imagem de fundo), o mesmo padrão do bloco Sobre da Home (2026-12-12).
 * Conteúdo em <bloco>.bg = { image, imageMobile, focus, focusMobile, overlay }; a cor continua em <bloco>.background
 * (é também a cor da película sobre a imagem). Sem imagem, nada muda no bloco.
 */
final class BlockBg
{
    public const DEFAULT = ['image' => null, 'imageMobile' => null, 'focus' => 'center center', 'focusMobile' => null, 'overlay' => 55];

    /** $path: "<bloco>.bg" (chave dos erros). */
    public static function normalize(mixed $in, MediaLibrary $media, string $path, array &$errors): array
    {
        $in = is_array($in) ? $in : [];
        $L = HomeSchema::LIMITS;
        $overlay = is_numeric($in['overlay'] ?? null) ? (int) $in['overlay'] : self::DEFAULT['overlay'];
        $out = [
            'image'       => null,
            'imageMobile' => null,
            'focus'       => HomeSchema::focus($in['focus'] ?? null) ?? self::DEFAULT['focus'],
            'focusMobile' => HomeSchema::focus($in['focusMobile'] ?? null),
            'overlay'     => max($L['overlayMin'], min($L['overlayMax'], $overlay)),
        ];
        foreach (['image' => 'block-bg', 'imageMobile' => 'block-bg-mobile'] as $field => $preset) {
            if (!empty($in[$field])) {
                $out[$field] = $media->find($in[$field], $preset);
                if ($out[$field] === null) {
                    $errors["{$path}.{$field}"] = 'Imagem inválida ou inexistente.';
                }
            }
        }
        return $out;
    }

    private static function on(?array $bg): bool
    {
        return $bg !== null && (!empty($bg['image']) || !empty($bg['imageMobile']));
    }

    /** Classe extra da <section> (só com imagem). */
    public static function cls(?array $bg): string
    {
        return self::on($bg) ? ' site-block--bg-image' : '';
    }

    /** Variáveis extras do style da <section>: foco, película e a cor dela ($color = cor de fundo do bloco). */
    public static function style(?array $bg, string $color): string
    {
        return self::on($bg)
            ? ";--block-focus:{$bg['focus']};--block-overlay:" . ($bg['overlay'] / 100) . ";--block-tint:{$color}"
            : '';
    }

    /** Camada da imagem (primeiro filho da <section>); abaixo da primeira tela: carregamento sob demanda. */
    public static function html(?array $bg): string
    {
        return self::on($bg) ? Img::background($bg, 'site-block__bg', false, true) : '';
    }
}
