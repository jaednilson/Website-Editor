<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/** Conteúdo do Slider rotativo do Banner. O fundo original serve de fallback. */
final class BannerSlider
{
    public const MAX_SLIDES = 8;
    public const TEXT_MAX = 280;
    public const PRESET = 'banner-bg';
    public const DEFAULTS = ['visible' => false, 'slides' => []];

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
            $rawHref = trim(is_string($row['href'] ?? null) ? $row['href'] : '');
            $href = safe_href($rawHref);
            if ($rawHref !== '' && $href === null) {
                $errors["{$path}.href"] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
            $slides[] = [
                'image' => $image,
                'title' => clean_line($row['title'] ?? '', HomeSchema::LIMITS['titleMax']),
                'subtitle' => clean_line($row['subtitle'] ?? '', HomeSchema::LIMITS['subtitleMax']),
                'text' => clean_line($row['text'] ?? '', self::TEXT_MAX),
                'href' => $href ?? '',
            ];
        }
        return ['visible' => $visible, 'slides' => $slides];
    }

    /** Slides sem imagem também fazem parte da rotação. */
    public static function visibleSlides(array $slider): array
    {
        return empty($slider['visible']) ? [] : $slider['slides'];
    }
}
