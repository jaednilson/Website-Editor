<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Página Home: sequência de blocos de 100vh (altura visível abaixo do header).
 * Bloco 1: banner principal (título h1, subtítulo, botão e fundo).
 * Próximos blocos entram como novas chaves ao lado de 'banner'.
 */
final class HomeSchema
{
    public const LIMITS = [
        'titleMax'        => 120,
        'subtitleMax'     => 240,
        'labelMax'        => 40,
        'overlayMin'      => 30, // película mínima sobre imagem: garante leitura do texto
        'overlayMax'      => 95,
        'titleSizeMin'    => 28,
        'titleSizeMax'    => 88,
        'subtitleSizeMin' => 14,
        'subtitleSizeMax' => 32,
        'contentWidthMin' => 320,
        'contentWidthMax' => 1200,
        // botão do banner (mesmo componente de estilo dos botões do header)
        'btnFontMin'      => ButtonStyle::FONT_MIN,
        'btnFontMax'      => ButtonStyle::FONT_MAX,
        'btnWidthMin'     => ButtonStyle::WIDTH_MIN,
        'btnWidthMax'     => ButtonStyle::WIDTH_MAX,
    ];

    public const ALIGN = ['left', 'center', 'right'];
    public const VALIGN = ['top', 'center', 'bottom'];
    /** Ponto de foco da imagem de fundo (object-position). */
    public const FOCUS = [
        'left top', 'center top', 'right top',
        'left center', 'center center', 'right center',
        'left bottom', 'center bottom', 'right bottom',
    ];

    /** CSS personalizado do banner: seletor de cada escopo. */
    public const SCOPES = [
        'banner'   => '.home-banner',
        'title'    => '.home-banner .home-banner__title',
        'subtitle' => '.home-banner .home-banner__subtitle',
        'button'   => '.home-banner .home-banner__btn',
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public static function defaults(): array
    {
        return [
            'banner' => [
                'background' => [
                    'color'   => '#0f2a44',
                    'image'   => null,
                    'overlay' => 55,
                    'focus'   => 'center center',
                ],
                'title'           => 'Building with quality, safety and trust',
                'subtitle'        => 'Residential and commercial construction delivered on time and on budget.',
                'subtitleVisible' => true,
                'button'          => ['visible' => true, 'label' => 'Get a Free Estimate', 'href' => '/contact'],
                'buttonStyle'     => ButtonStyle::defaults(8),
                'titleSize'       => 56,
                'subtitleSize'    => 20,
                'align'           => 'left',
                'valign'          => 'center',
                'contentWidth'    => 720,
                'css'             => array_fill_keys(array_keys(self::SCOPES), ''),
            ],
        ];
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        $d = self::defaults()['banner'];
        $L = self::LIMITS;
        $b = is_array($in['banner'] ?? null) ? $in['banner'] : [];
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        // Fundo
        $bg = is_array($b['background'] ?? null) ? $b['background'] : $d['background'];
        $color = hex_color($bg['color'] ?? '');
        if ($color === null) {
            $errors['banner.background.color'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out = [
            'background' => [
                'color'   => $color ?? $d['background']['color'],
                'image'   => null,
                'overlay' => $clamp($bg['overlay'] ?? null, $L['overlayMin'], $L['overlayMax'], $d['background']['overlay']),
                'focus'   => in_array($bg['focus'] ?? '', self::FOCUS, true) ? $bg['focus'] : $d['background']['focus'],
            ],
        ];
        if (!empty($bg['image'])) {
            $out['background']['image'] = $this->media->find($bg['image'], 'banner-bg');
            if ($out['background']['image'] === null) {
                $errors['banner.background.image'] = 'Imagem inválida ou inexistente.';
            }
        }

        // Textos
        $out['title'] = clean_text($b['title'] ?? $d['title'], $L['titleMax']);
        if ($out['title'] === '') {
            $errors['banner.title'] = 'O título é obrigatório (é o h1 da página, importante para o Google).';
        }
        $out['subtitle'] = clean_text($b['subtitle'] ?? $d['subtitle'], $L['subtitleMax']);
        $out['subtitleVisible'] = (bool) ($b['subtitleVisible'] ?? $d['subtitleVisible']);
        if ($out['subtitleVisible'] && $out['subtitle'] === '') {
            $errors['banner.subtitle'] = 'Escreva o subtítulo ou desligue-o em Elementos.';
        }

        // Botão
        $btn = is_array($b['button'] ?? null) ? $b['button'] : $d['button'];
        $href = safe_href($btn['href'] ?? '');
        $out['button'] = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', $L['labelMax']),
            'href'    => $href ?? '#',
        ];
        if ($out['button']['visible']) {
            if ($out['button']['label'] === '') {
                $errors['banner.button.label'] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors['banner.button.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        $out['buttonStyle'] = ButtonStyle::normalize($b['buttonStyle'] ?? null, 'banner.buttonStyle', 8, $errors);

        // Tamanhos e alinhamento
        $out['titleSize'] = $clamp($b['titleSize'] ?? null, $L['titleSizeMin'], $L['titleSizeMax'], $d['titleSize']);
        $out['subtitleSize'] = $clamp($b['subtitleSize'] ?? null, $L['subtitleSizeMin'], $L['subtitleSizeMax'], $d['subtitleSize']);
        $out['align'] = in_array($b['align'] ?? '', self::ALIGN, true) ? $b['align'] : $d['align'];
        $out['valign'] = in_array($b['valign'] ?? '', self::VALIGN, true) ? $b['valign'] : $d['valign'];
        $out['contentWidth'] = $clamp($b['contentWidth'] ?? null, $L['contentWidthMin'], $L['contentWidthMax'], $d['contentWidth']);

        // CSS personalizado (erros com prefixo banner.)
        $cssErrors = [];
        $out['css'] = [];
        foreach (array_keys(self::SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($b['css'][$key] ?? '');
            if ($error !== null) {
                $cssErrors["banner.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        return [['banner' => $out], $errors + $cssErrors];
    }

    /** CSS gerado do banner (botão + CSS personalizado), inline junto do bloco. */
    public static function css(array $banner): string
    {
        $out = ButtonStyle::css('.home-banner .home-banner__btn', $banner['buttonStyle'], 'banner-button', 'btn-cmp');
        foreach (self::SCOPES as $key => $selector) {
            if (($banner['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $banner['css'][$key] . '}';
            }
        }
        return $out;
    }
}
