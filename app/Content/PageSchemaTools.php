<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Validações comuns das páginas internas (About, Services...): textos, cores, imagens,
 * botões, listas, cabeçalho de seção e CSS personalizado.
 * A classe que usa precisa de: LIMITS (titleMax, subtitleMax, labelMax, titleSizeMin/Max),
 * SCOPES[bloco] e $this->media (MediaLibrary).
 */
trait PageSchemaTools
{
    /** CSS personalizado de um bloco, inline junto do bloco. */
    public static function blockCss(string $block, array $b): string
    {
        $out = '';
        foreach (self::SCOPES[$block] as $key => $selector) {
            if (($b['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $b['css'][$key] . '}';
            }
        }
        return $out;
    }

    /** Parágrafos: linhas em branco separam parágrafos; o resto do texto é limpo. */
    public static function paragraphs(mixed $value, int $max): string
    {
        $raw = is_scalar($value) ? str_replace("\r", '', (string) $value) : '';
        $parts = array_filter(array_map(static fn ($p) => clean_text($p, $max), preg_split('/\n\s*\n/', $raw) ?: []), 'strlen');
        return mb_substr(implode("\n\n", $parts), 0, $max);
    }

    /** Cabeçalho de seção (título, subtítulo, tamanho, alinhamento) comum a vários blocos. */
    private function head(array $b, string $block, array $d, array &$errors): array
    {
        $L = self::LIMITS;
        $out = [
            'background'      => $this->color($b['background'] ?? '', "{$block}.background", $d['background'], $errors),
            'title'           => $this->required($b, 'title', $L['titleMax'], "{$block}.title", 'O título é obrigatório.', $errors),
            'subtitle'        => clean_text($b['subtitle'] ?? '', $L['subtitleMax']),
            'textColors'      => TextColors::normalize($b, ['title', 'subtitle'], $block, $errors),
            'subtitleVisible' => (bool) ($b['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $this->clamp($b['titleSize'] ?? null, $L['titleSizeMin'], $L['titleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($b['headAlign'] ?? '', HomeSchema::ALIGN, true) ? $b['headAlign'] : $d['headAlign'],
        ];
        // Componentes "Título" e "Subtítulo" (os mesmos do Banner): espessura, largura, tamanho e Mobile
        BlockText::normalize($b, $out, 'title', $L['titleSizeMin'], $L['titleSizeMax']);
        BlockText::normalize($b, $out, 'subtitle', $L['subtitleSizeMin'], $L['subtitleSizeMax']);
        $this->visibleText($out, 'subtitle', 'subtitleVisible', "{$block}.subtitle", $errors);
        return $out;
    }

    private function items(mixed $list, array $default, int $max, string $path, string $noun, array &$errors): array
    {
        $list = is_array($list) ? array_values($list) : $default;
        if (count($list) > $max) {
            $errors[$path] = "Máximo de {$max} {$noun}.";
            $list = array_slice($list, 0, $max);
        }
        if (!$list) {
            $errors[$path] = "Adicione pelo menos um item ou desligue o bloco.";
        }
        return array_map(static fn ($x) => is_array($x) ? $x : [], $list);
    }

    private function button(mixed $btn, array $default, string $path, array &$errors): array
    {
        $btn = is_array($btn) ? $btn : $default;
        $href = safe_href($btn['href'] ?? '');
        $out = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', self::LIMITS['labelMax']),
            'href'    => $href ?? '#',
        ];
        if ($out['visible']) {
            if ($out['label'] === '') {
                $errors["{$path}.label"] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors["{$path}.href"] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        return $out;
    }

    private function image(mixed $value, string $preset, string $path, array &$errors): ?array
    {
        if (empty($value)) {
            return null;
        }
        $media = $this->media->find($value, $preset);
        if ($media === null) {
            $errors[$path] = 'Imagem inválida ou inexistente.';
        }
        return $media;
    }

    private function heroBackground(array $bg, array $defaults, array &$errors): array
    {
        return [
            'color' => $this->color($bg['color'] ?? '', 'hero.background.color', $defaults['color'], $errors),
            'image' => $this->image($bg['image'] ?? null, 'page-banner-bg', 'hero.background.image', $errors),
            'imageMobile' => $this->image($bg['imageMobile'] ?? null, 'page-banner-bg-mobile', 'hero.background.imageMobile', $errors),
            'overlay' => $this->clamp($bg['overlay'] ?? null, self::LIMITS['overlayMin'], self::LIMITS['overlayMax'], $defaults['overlay']),
            'focus' => HomeSchema::focus($bg['focus'] ?? null) ?? $defaults['focus'],
            'focusMobile' => HomeSchema::focus($bg['focusMobile'] ?? null),
        ];
    }

    private function css(array $b, string $block, array &$errors): array
    {
        $out = [];
        foreach (array_keys(self::SCOPES[$block]) as $key) {
            [$css, $error] = CssSanitizer::clean($b['css'][$key] ?? '');
            if ($error !== null) {
                $errors["{$block}.css.{$key}"] = $error;
            }
            $out[$key] = $css;
        }
        return $out;
    }

    private function color(mixed $value, string $path, string $default, array &$errors): string
    {
        $hex = hex_color($value);
        if ($hex === null) {
            $errors[$path] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        return $hex ?? $default;
    }

    private function required(array $b, string $key, int $max, string $path, string $message, array &$errors): string
    {
        $value = clean_text($b[$key] ?? '', $max);
        if ($value === '') {
            $errors[$path] = $message;
        }
        return $value;
    }

    private function visibleText(array $out, string $key, string $flag, string $path, array &$errors): void
    {
        if ($out[$flag] && $out[$key] === '') {
            $errors[$path] = 'Escreva o texto ou desligue-o em Elementos.';
        }
    }

    private function clamp(mixed $v, int $min, int $max, int $default): int
    {
        return max($min, min($max, is_numeric($v) ? (int) $v : $default));
    }
}
