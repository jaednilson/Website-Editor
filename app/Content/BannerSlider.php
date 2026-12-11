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
    public const DEFAULTS = ['visible' => false, 'slides' => []];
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
                'image' => $image,
                'video' => $video,
                'background' => ButtonStyle::color($row['background'] ?? '', "{$path}.background", $errors),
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
            ];
        }
        return ['visible' => $visible, 'slides' => $slides];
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

    /** Slides sem mídia também fazem parte da rotação. */
    public static function visibleSlides(array $slider): array
    {
        return empty($slider['visible']) ? [] : $slider['slides'];
    }
}
