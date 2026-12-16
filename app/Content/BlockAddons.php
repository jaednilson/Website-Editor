<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\ImagePresets;
use App\Media\Img;

/**
 * Elementos comuns de todo bloco (2026-12-15), no padrão do Sobre da Home: o Container recebe
 * Título, Subtítulo, Botão CTA e Imagem, todos com liga/desliga (menos o título h1).
 *
 *  titleVisible  liga/desliga do título h2 (o h1 do Topo da página é sempre visível)
 *  <btn>         Botão CTA { visible, label, href } + <btn>Style (App\Content\ButtonStyle) — "button";
 *                "cta" nos blocos em que "button" já é outro botão (Serviços em detalhe, Formulário)
 *  image…        Imagem solta, a mesma do Sobre/Banner (HomeSchema::floatImage): image, imageAlt,
 *                imageVisible (computador), imageMobile (celular), tamanho, aspecto, posição, imageRadius
 *
 * Botão e Imagem começam desligados: o site publicado não muda até o usuário ligar no editor.
 * Validação e HTML do Título/Subtítulo/Botão: App\Content\BlockGlobals (Fases 2 e 3). Aqui: a Imagem
 * absoluta (camada e estilo), classes do bloco (has-block-image, aria-labelledby) e CSS do bloco.
 * Editor: frontend/editor/panels/globals.js (registro: App\Content\BlockRegistry) · CSS: .block-cta / .block-image-layer em home.css.
 */
final class BlockAddons
{
    public const IMAGE_PRESET = 'block-image';

    /** CSS do bloco: estilo do Botão CTA e arredondamento da Imagem ($sel = seletor do bloco). */
    public static function css(string $sel, array $b, string $block, string|false $btn = 'button'): string
    {
        $out = '';
        if ($btn !== false && isset($b[$btn . 'Style']) && ($b[$btn]['visible'] ?? false)) {
            $out .= ButtonStyle::css("{$sel} .block-cta__btn", $b[$btn . 'Style'], "{$block}-{$btn}", 'btn-cmp');
        }
        if (isset($b['imageRadius'], $b['imagePosition']) && (int) $b['imageRadius'] !== 16) {
            $out .= "{$sel}{--block-img-radius:{$b['imageRadius']}px}";
        }
        return $out;
    }

    public static function titleOn(array $b): bool
    {
        return (bool) ($b['titleVisible'] ?? true);
    }

    /** aria-labelledby do bloco só quando o título existe. */
    public static function labelledBy(array $b, string $id): string
    {
        return self::titleOn($b) ? ' aria-labelledby="' . e($id) . '"' : '';
    }

    /** O bloco mostra a Imagem (ou, no editor, o retângulo onde ela falta)? */
    public static function hasImage(array $b, bool $editable): bool
    {
        if (!isset($b['imagePosition'])) {
            return false; // bloco sem a Imagem solta (ex.: Nossa história, que tem a foto dela)
        }
        $on = ($b['imageVisible'] ?? false) || ($b['imageMobile'] ?? false);
        return $on && (($b['image'] ?? null) !== null || $editable);
    }

    /** Classe do bloco com Imagem (camadas: imagem atrás do conteúdo). */
    public static function cls(array $b, bool $editable): string
    {
        return self::hasImage($b, $editable) ? ' has-block-image' : '';
    }

    /** Imagem solta: camada com a largura do conteúdo × a altura do bloco, como no Sobre. */
    public static function image(string $block, array $b, bool $editable): string
    {
        if (!self::hasImage($b, $editable)) {
            return '';
        }
        $img = $b['image'];
        [$phW, $phH] = ImagePresets::get(self::IMAGE_PRESET)['placeholder'];
        $i = $img ?? ['width' => $phW, 'height' => $phH];
        [$style, $anchors, $desk, $mob] = self::floatStyle($b, $i);
        $cls = 'site-banner__image-wrap block-image ' . $anchors
            . ($b['imageMobile'] ? '' : ' site-banner__image-wrap--no-mobile')
            . ($b['imageVisible'] ? '' : ' site-banner__image-wrap--no-desktop');
        $inner = $img
            ? Img::tag($img, [
                'alt' => $b['imageAlt'], 'class' => 'block-image__img',
                'sizes' => '(max-width: ' . (int) $i['width'] . 'px) 100vw, ' . (int) $i['width'] . 'px',
                'width' => $img['width'], 'height' => $img['height'],
            ])
            : Img::placeholder(self::IMAGE_PRESET, 'block-image__img', $desk[0], $desk[1], $mob);
        return '<div class="block-image-layer"><div class="' . e($cls) . '" style="' . e($style) . '"'
            . ($editable ? ed_attrs(['type' => "{$block}-image", 'label' => 'Imagem']) : '') . '>' . $inner . '</div></div>';
    }

    /**
     * Imagem solta (Banner, Sobre e os blocos acima): estilo e classes de encaixe do Desktop e do Mobile.
     * O Mobile usa --bi-*-m e as classes --mx-/--my- (CSS em home.css), independentes do Desktop.
     * @return array{0: string, 1: string, 2: array{0: float, 1: ?float}, 3: array{0: float, 1: ?float}}
     */
    public static function floatStyle(array $d, array $img): array
    {
        $anchors = static fn (array $pos): array => [
            $pos['ax'] ?? ($pos['x'] <= 30 ? 'start' : ($pos['x'] >= 70 ? 'end' : 'center')),
            $pos['ay'] ?? ($pos['y'] <= 30 ? 'start' : ($pos['y'] >= 70 ? 'end' : 'center')),
        ];
        $natural = $img['width'] / max(1, $img['height']);
        $pos = $d['imagePosition'];
        $posM = $d['imagePositionMobile'] ?? $pos;
        $ratio = HomeSchema::ASPECTS[$d['imageAspect'] ?? ''] ?? null;
        $ratioM = HomeSchema::ASPECTS[$d['imageAspectMobile'] ?? ($d['imageAspect'] ?? '')] ?? null;
        $scale = ((int) ($d['imageScale'] ?? 100)) / 100;
        $scaleM = ((int) ($d['imageScaleMobile'] ?? ($d['imageScale'] ?? 100))) / 100;
        [$ax, $ay] = $anchors($pos);
        [$mx, $my] = $anchors($posM);
        $style = '--bi-x:' . (int) $pos['x'] . ';--bi-y:' . (int) $pos['y'] . ';--bi-w:' . (int) $img['width'] . 'px'
            . ';--bi-r:' . round($ratio ?? $natural, 4) . ';--bi-s:' . round($scale, 2)
            . ';--bi-x-m:' . (int) $posM['x'] . ';--bi-y-m:' . (int) $posM['y']
            . ';--bi-r-m:' . round($ratioM ?? $natural, 4) . ';--bi-s-m:' . round($scaleM, 2);
        $classes = "site-banner__image-wrap--x-{$ax} site-banner__image-wrap--y-{$ay} site-banner__image-wrap--mx-{$mx} site-banner__image-wrap--my-{$my}";
        return [$style, $classes, [$scale, $ratio], [$scaleM, $ratioM]];
    }
}
