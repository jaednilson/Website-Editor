<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/** Conteúdo do Slider rotativo do Banner. O fundo original serve de fallback. */
final class BannerSlider
{
    public const MAX_SLIDES = 8;
    public const TEXT_MAX = 280;
    public const PRESET = MediaLibrary::BANNER_SLIDE_IMAGE;
    /** Navegação: setas anterior/próximo e bolinhas (ligadas por padrão; cor automática) e tempo de cada slide. */
    public const NAV_DEFAULTS = [
        'arrows' => true, 'bullets' => true, 'bulletsPosition' => '', 'arrowModel' => 'chevron', 'hoverArrowModel' => '',
        'normalAnimation' => 'none', 'hoverAnimation' => 'none', 'size' => 50, 'interval' => 3, 'transition' => 'slide',
        'bulletSize' => 10, 'bulletNormalAnimation' => 'none', 'bulletHoverAnimation' => 'none',
    ];
    public const BULLET_POSITIONS = ['bottom-left', 'bottom-right'];
    /** Transição entre os slides (CSS em home.css, [data-transition]); "slide" é a original. */
    public const TRANSITIONS = [
        'slide' => 'Deslizar',
        'slide-fade' => 'Deslizar suave',
        'slide-up' => 'Deslizar para cima',
        'slide-down' => 'Deslizar para baixo',
        'cover' => 'Cobrir',
        'reveal' => 'Revelar',
        'fade' => 'Esmaecer',
        'zoom-in' => 'Aproximar',
        'zoom-out' => 'Afastar',
        'ken-burns' => 'Zoom lento',
        'blur' => 'Desfocar',
        'flip-x' => 'Virar na horizontal',
        'flip-y' => 'Virar na vertical',
        'rotate' => 'Girar',
        'squeeze' => 'Espremer',
        'skew' => 'Inclinar',
        'wipe-left' => 'Cortina para a esquerda',
        'wipe-right' => 'Cortina para a direita',
        'wipe-up' => 'Cortina para cima',
        'wipe-down' => 'Cortina para baixo',
        'split' => 'Abrir do centro',
        'circle' => 'Círculo',
        'diamond' => 'Losango',
    ];
    /** Animações das setas (as mesmas do Scrow Down, na horizontal: o movimento vai para o lado da seta). */
    public const ARROW_ANIMATIONS = [
        'normal' => ['none' => 'Nenhuma', 'float' => 'Flutuar', 'bounce' => 'Quicar', 'pulse' => 'Pulsar'],
        'hover' => ['none' => 'Nenhuma', 'advance' => 'Avançar', 'bounce' => 'Quicar', 'grow' => 'Ampliar', 'tilt' => 'Inclinar'],
    ];
    /** Animações das bolinhas (Normal só na bolinha do slide atual; Hover na bolinha sob o mouse). Movimento na vertical. */
    public const BULLET_ANIMATIONS = [
        'normal' => ['none' => 'Nenhuma', 'float' => 'Flutuar', 'bounce' => 'Quicar', 'pulse' => 'Pulsar'],
        'hover' => ['none' => 'Nenhuma', 'bounce' => 'Quicar', 'grow' => 'Ampliar'],
    ];
    /** Tamanho do desenho da seta, em px (a área de clique tem 16 px a mais). */
    public const ARROW_SIZE_MIN = 50;
    public const ARROW_SIZE_MAX = 150;
    /** Tamanho da bolinha, em px (a área de toque tem 14 px a mais e cresce junto). */
    public const BULLET_SIZE_MIN = 10;
    public const BULLET_SIZE_MAX = 50;
    /** Tempo de apresentação de cada slide, em segundos (o mesmo para todos). */
    public const INTERVAL_MIN = 2;
    public const INTERVAL_MAX = 15;
    /** Modelos das setas: o desenho é da seta "próximo" (→); a "anterior" é espelhada no CSS. */
    public const ARROW_MODELS = [
        'chevron' => ['label' => 'Chevron', 'path' => 'M9 5l7 7-7 7'],
        'arrow' => ['label' => 'Seta com haste', 'path' => 'M5 12h14M13 6l6 6-6 6'],
        'circle' => ['label' => 'Chevron no círculo', 'path' => 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM10.5 8l4 4-4 4'],
        'square' => ['label' => 'Chevron no quadrado', 'path' => 'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM10.5 8l4 4-4 4'],
    ];
    public const DEFAULTS = ['visible' => false, 'slides' => [], 'nav' => self::NAV_DEFAULTS];
    private const POSITIONS = ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'];
    private const ALIGNMENTS = ['left', 'center', 'right'];

    public static function normalize(mixed $input, MediaLibrary $media, array &$errors): array
    {
        $input = is_array($input) ? $input : [];
        $visible = (bool) ($input['visible'] ?? false);
        $rows = is_array($input['slides'] ?? null) ? array_values($input['slides']) : [];
        if (count($rows) > self::MAX_SLIDES) {
            $errors['banner.slider.slides'] = 'Máximo de ' . self::MAX_SLIDES . ' slides.';
        }
        $slides = [];
        foreach (array_slice($rows, 0, self::MAX_SLIDES) as $i => $row) {
            $row = is_array($row) ? $row : [];
            $path = "banner.slider.slides.{$i}";
            $image = $media->find($row['image'] ?? null, self::PRESET);
            if ($image === null && !empty($row['image'])) {
                $errors["{$path}.image"] = 'Imagem inválida ou inexistente. Envie novamente ou remova a imagem.';
            }
            $video = $media->find($row['video'] ?? null, MediaLibrary::BANNER_VIDEO);
            if ($video === null && !empty($row['video'])) {
                $errors["{$path}.video"] = 'Vídeo inválido ou inexistente. Envie novamente ou remova o vídeo.';
            }
            $button = is_array($row['button'] ?? null) ? $row['button'] : [];
            $colors = is_array($row['colors'] ?? null) ? $row['colors'] : [];
            $position = $row['position'] ?? '';
            $align = $row['align'] ?? '';
            $slides[] = [
                'visible' => (bool) ($row['visible'] ?? true),
                'image' => $image,
                'video' => $video,
                'background' => ButtonStyle::color($row['background'] ?? '', "{$path}.background", $errors),
                // Película de cor do slide (Desktop e Mobile), 0–100; null = segue a película do Banner
                'overlay' => is_numeric($row['overlay'] ?? null)
                    ? max(HomeSchema::LIMITS['overlayMin'], min(HomeSchema::LIMITS['overlayMax'], (int) $row['overlay']))
                    : null,
                'position' => in_array($position, self::POSITIONS, true) ? $position : 'bottom-left',
                'align' => in_array($align, self::ALIGNMENTS, true) ? $align : 'left',
                'colors' => [
                    'title' => ButtonStyle::color($colors['title'] ?? '', "{$path}.colors.title", $errors),
                    'subtitle' => ButtonStyle::color($colors['subtitle'] ?? '', "{$path}.colors.subtitle", $errors),
                    'text' => ButtonStyle::color($colors['text'] ?? '', "{$path}.colors.text", $errors),
                ],
                'title' => clean_line($row['title'] ?? '', HomeSchema::LIMITS['titleMax']),
                'subtitle' => clean_line($row['subtitle'] ?? '', HomeSchema::LIMITS['subtitleMax']),
                'text' => clean_line($row['text'] ?? '', self::TEXT_MAX),
                'button' => [
                    'label' => clean_line($button['label'] ?? '', HomeSchema::LIMITS['labelMax']),
                    'href' => self::optionalHref($button['href'] ?? '', "{$path}.button.href", $errors),
                    'color' => ButtonStyle::color($button['color'] ?? '', "{$path}.button.color", $errors),
                    'hoverColor' => ButtonStyle::color($button['hoverColor'] ?? '', "{$path}.button.hoverColor", $errors),
                    'textColor' => ButtonStyle::color($button['textColor'] ?? '', "{$path}.button.textColor", $errors),
                    'hoverTextColor' => ButtonStyle::color($button['hoverTextColor'] ?? '', "{$path}.button.hoverTextColor", $errors),
                ],
                'href' => self::optionalHref($row['href'] ?? '', "{$path}.href", $errors),
                'mobile' => self::slideMobile($row['mobile'] ?? null, $media, $path, $errors),
            ];
        }
        return ['visible' => $visible, 'slides' => $slides, 'nav' => self::normalizeNav($input['nav'] ?? null)];
    }

    /** Campos de Controles com valor próprio no Mobile (transição e tempo valem para os dois). */
    public const NAV_DEVICE_FIELDS = [
        'arrows', 'bullets', 'bulletsPosition', 'arrowModel', 'hoverArrowModel', 'normalAnimation', 'hoverAnimation',
        'size', 'bulletSize', 'bulletNormalAnimation', 'bulletHoverAnimation',
    ];

    /**
     * Navegação: valores fora da lista voltam ao padrão (sem erro: são só escolhas do editor).
     * "mobile" guarda só o que o Mobile mudou; o resto herda o Desktop (como o Scrow Down).
     */
    public static function normalizeNav(mixed $input): array
    {
        $input = is_array($input) ? $input : [];
        $desktop = self::normalizeNavProfile($input);
        $mobile = is_array($input['mobile'] ?? null) ? $input['mobile'] : [];
        $mobile = array_filter(array_intersect_key($mobile, array_flip(self::NAV_DEVICE_FIELDS)), static fn ($v) => $v !== null);
        if (!$mobile) {
            return $desktop + ['mobile' => []];
        }
        $resolved = self::normalizeNavProfile(array_replace($desktop, $mobile));
        return $desktop + ['mobile' => array_intersect_key($resolved, $mobile)];
    }

    /** Navegação efetiva do Mobile: os campos que o Mobile não mudou herdam o Desktop. */
    public static function navForMobile(array $nav): array
    {
        $mobile = is_array($nav['mobile'] ?? null) ? $nav['mobile'] : [];
        unset($nav['mobile']);
        return array_replace($nav, $mobile);
    }

    private static function normalizeNavProfile(array $input): array
    {
        $model = $input['arrowModel'] ?? null;
        $hover = $input['hoverArrowModel'] ?? null; // '' = Mesmo do Normal
        $interval = is_numeric($input['interval'] ?? null) ? (int) $input['interval'] : self::NAV_DEFAULTS['interval'];
        $size = is_numeric($input['size'] ?? null) ? (int) $input['size'] : self::NAV_DEFAULTS['size'];
        $bulletSize = is_numeric($input['bulletSize'] ?? null) ? (int) $input['bulletSize'] : self::NAV_DEFAULTS['bulletSize'];
        $animation = static function (string $state, string $prefix = '', array $table = self::ARROW_ANIMATIONS) use ($input): string {
            $value = $input[$prefix === '' ? $state . 'Animation' : $prefix . ucfirst($state) . 'Animation'] ?? null;
            return is_string($value) && isset($table[$state][$value]) ? $value : 'none';
        };
        $bulletsPosition = $input['bulletsPosition'] ?? null;
        return [
            'arrows' => (bool) ($input['arrows'] ?? self::NAV_DEFAULTS['arrows']),
            'bullets' => (bool) ($input['bullets'] ?? self::NAV_DEFAULTS['bullets']),
            'bulletsPosition' => is_string($bulletsPosition) && in_array($bulletsPosition, self::BULLET_POSITIONS, true)
                ? $bulletsPosition : self::NAV_DEFAULTS['bulletsPosition'],
            'arrowModel' => is_string($model) && isset(self::ARROW_MODELS[$model]) ? $model : self::NAV_DEFAULTS['arrowModel'],
            'hoverArrowModel' => is_string($hover) && isset(self::ARROW_MODELS[$hover]) ? $hover : '',
            'normalAnimation' => $animation('normal'),
            'hoverAnimation' => $animation('hover'),
            'size' => max(self::ARROW_SIZE_MIN, min(self::ARROW_SIZE_MAX, $size)),
            'transition' => is_string($input['transition'] ?? null) && isset(self::TRANSITIONS[$input['transition']])
                ? $input['transition'] : self::NAV_DEFAULTS['transition'],
            'interval' => max(self::INTERVAL_MIN, min(self::INTERVAL_MAX, $interval)),
            'bulletSize' => max(self::BULLET_SIZE_MIN, min(self::BULLET_SIZE_MAX, $bulletSize)),
            'bulletNormalAnimation' => $animation('normal', 'bullet', self::BULLET_ANIMATIONS),
            'bulletHoverAnimation' => $animation('hover', 'bullet', self::BULLET_ANIMATIONS),
        ];
    }

    private static function optionalHref(mixed $value, string $path, array &$errors): string
    {
        $raw = is_string($value) ? trim($value) : '';
        $href = safe_href($raw);
        if ($raw !== '' && $href === null) {
            $errors[$path] = 'Link inválido. Use /pagina, #secao ou https://...';
        }
        return $href ?? '';
    }

    /**
     * Versão Mobile do slide (2026-12-12): só o que o Mobile mudou; o resto herda o Desktop.
     * Campos: visible, image, video, background, position, align, colors.{title,subtitle,text}, button.textColor.
     * Textos, links e cores de fundo do botão são os mesmos nos dois. Cor vazia = segue o Desktop.
     */
    private static function slideMobile(mixed $in, MediaLibrary $media, string $path, array &$errors): array
    {
        $in = is_array($in) ? $in : [];
        $p = "{$path}.mobile";
        $out = [];
        if (isset($in['visible'])) {
            $out['visible'] = (bool) $in['visible'];
        }
        foreach (['image' => self::PRESET, 'video' => MediaLibrary::BANNER_VIDEO] as $field => $preset) {
            if (empty($in[$field])) {
                continue;
            }
            $found = $media->find($in[$field], $preset);
            if ($found === null) {
                $errors["{$p}.{$field}"] = $field === 'image'
                    ? 'Imagem inválida ou inexistente. Envie novamente ou remova a imagem.'
                    : 'Vídeo inválido ou inexistente. Envie novamente ou remova o vídeo.';
                continue;
            }
            $out[$field] = $found;
        }
        if (($in['background'] ?? '') !== '' && $in['background'] !== null) {
            $out['background'] = ButtonStyle::color($in['background'], "{$p}.background", $errors);
        }
        if (in_array($in['position'] ?? '', self::POSITIONS, true)) {
            $out['position'] = $in['position'];
        }
        if (in_array($in['align'] ?? '', self::ALIGNMENTS, true)) {
            $out['align'] = $in['align'];
        }
        $colors = is_array($in['colors'] ?? null) ? $in['colors'] : [];
        foreach (['title', 'subtitle', 'text'] as $key) {
            if (($colors[$key] ?? '') !== '' && $colors[$key] !== null) {
                $out['colors'][$key] = ButtonStyle::color($colors[$key], "{$p}.colors.{$key}", $errors);
            }
        }
        $textColor = $in['button']['textColor'] ?? '';
        if ($textColor !== '' && $textColor !== null) {
            $out['button']['textColor'] = ButtonStyle::color($textColor, "{$p}.button.textColor", $errors);
        }
        return array_filter($out, static fn ($v) => $v !== '' && $v !== []);
    }

    /** O slide como aparece no celular (Desktop + diferenças do Mobile). */
    public static function slideForMobile(array $slide): array
    {
        $m = is_array($slide['mobile'] ?? null) ? $slide['mobile'] : [];
        unset($slide['mobile']);
        foreach (['visible', 'image', 'video', 'background', 'position', 'align'] as $key) {
            if (array_key_exists($key, $m)) {
                $slide[$key] = $m[$key];
            }
        }
        $slide['colors'] = array_replace($slide['colors'] ?? [], $m['colors'] ?? []);
        $slide['button'] = array_replace($slide['button'] ?? [], $m['button'] ?? []);
        return $slide;
    }

    /** Slides sem mídia também fazem parte da rotação. Ficam os ligados no Desktop e/ou no Mobile. */
    public static function visibleSlides(array $slider): array
    {
        return empty($slider['visible']) ? [] : array_filter($slider['slides'], static fn (array $slide): bool
            => ($slide['visible'] ?? true) || self::slideForMobile($slide)['visible']);
    }

    /** Primeiro slide exibido em cada dispositivo (para o preload da imagem do topo). */
    public static function firstSlides(array $slides): array
    {
        $first = ['desktop' => null, 'mobile' => null];
        foreach ($slides as $slide) {
            $mobile = self::slideForMobile($slide);
            $first['desktop'] ??= ($slide['visible'] ?? true) ? $slide : null;
            $first['mobile'] ??= $mobile['visible'] ? $mobile : null;
        }
        return $first;
    }
}
