<?php
declare(strict_types=1);

namespace App\Content;

/** Cores opcionais dos textos de um bloco ou item, por dispositivo. */
final class TextColors
{
    public static function normalize(array $item, array $fields, string $path, array &$errors): array
    {
        $out = [];
        $input = is_array($item['textColors'] ?? null) ? $item['textColors'] : [];
        foreach ($fields as $field) {
            $colors = is_array($input[$field] ?? null) ? $input[$field] : [];
            foreach (['desktop', 'mobile'] as $device) {
                $value = $colors[$device] ?? '';
                if ($value === '') {
                    continue;
                }
                $hex = hex_color($value);
                if ($hex === null) {
                    $errors["{$path}.textColors.{$field}.{$device}"] = 'Cor inválida. Use o formato #RRGGBB.';
                } else {
                    $out[$field][$device] = $hex;
                }
            }
        }
        return $out;
    }

    /** O CSS atua no texto marcado, sem definir cor no bloco ou no botão. */
    public static function attrs(array $item, string $field): string
    {
        $colors = $item['textColors'][$field] ?? [];
        $desktop = $colors['desktop'] ?? '';
        $mobile = $colors['mobile'] ?? '';
        $attrs = $vars = '';
        if ($desktop !== '') {
            $attrs .= ' data-text-color';
            $vars .= "--text-color:{$desktop};";
        }
        if ($mobile !== '') {
            $attrs .= ' data-text-color-mobile';
            $vars .= "--text-color-mobile:{$mobile};";
        }
        return $attrs === '' ? '' : $attrs . ' style="' . e($vars) . '"';
    }
}
