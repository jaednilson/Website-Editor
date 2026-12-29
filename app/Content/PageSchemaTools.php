<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Validações comuns das páginas internas (About, Services...): textos, cores, imagens,
 * botões, listas, cabeçalho de seção e CSS personalizado.
 * A classe que usa precisa de: LIMITS (titleMax, subtitleMax, labelMax, titleSizeMin/Max),
 * SCOPES[bloco], COMPONENT (nome no registro de blocos, App\Content\BlockRegistry) e $this->media (MediaLibrary).
 */
trait PageSchemaTools
{
    /** $advantage = false: sem o elemento Advantage (Services › Why, 2026-12-17: removido a pedido). */
    private function cardVariants(array $v, array $defaults, string $block, array &$errors, bool $advantage = true): array
    {
        $L = self::LIMITS;
        $cards = ['items' => []];
        foreach ($advantage ? ['locks', 'advantage'] : ['locks'] as $variant) {
            $motion = (array) ($v[$variant] ?? []);
            $cards[$variant] = [
                'interval' => $this->clamp($motion['interval'] ?? null, AboutPageSchema::LOCKS_INTERVAL[0], AboutPageSchema::LOCKS_INTERVAL[1], 3),
                'transition' => in_array($motion['transition'] ?? '', AboutPageSchema::LOCKS_TRANSITIONS, true) ? $motion['transition'] : 'slide',
                // Estilo › Aparência (2026-12-17): espaço horizontal entre os cards e vertical dentro de cada card (px)
                'gapX' => $this->clamp($motion['gapX'] ?? null, 0, $L['cardGapMax'] ?? 64, 24),
                'gapY' => $this->clamp($motion['gapY'] ?? null, 0, $L['cardGapMax'] ?? 64, 12),
            ];
        }
        foreach ($this->items($v['items'] ?? null, $defaults['items'], $L['itemsMax'], "{$block}.items", 'cards', $errors) as $i => $it) {
            $item = [
                'icon'  => isset(HomeSchema::ICONS[$it['icon'] ?? '']) ? $it['icon'] : 'home',
                // Locks: ícones que se alternam (até LOCKS_ICONS_MAX, sem repetir, na ordem escolhida)
                'icons' => array_slice(array_values(array_unique(array_filter((array) ($it['icons'] ?? []), static fn ($k) => is_string($k) && isset(HomeSchema::ICONS[$k])))), 0, AboutPageSchema::LOCKS_ICONS_MAX),
                'advantageIcons' => array_slice(array_values(array_unique(array_filter((array) ($it['advantageIcons'] ?? []), static fn ($k) => is_string($k) && isset(HomeSchema::ICONS[$k])))), 0, AboutPageSchema::LOCKS_ICONS_MAX),
                'title' => clean_text($it['title'] ?? '', $L['itemTitleMax']),
                'text'  => clean_text($it['text'] ?? '', $L['itemTextMax']),
            ];
            if (!$advantage) {
                unset($item['advantageIcons']);
            }
            if ($item['title'] === '') {
                $errors["{$block}.items.{$i}.title"] = 'Título obrigatório.';
            }
            $item['textColors'] = TextColors::normalize($it, ['title', 'text'], "{$block}.items.{$i}", $errors);
            // Locks › Estilo › Aparência (2026-12-17): fundo do card, cor dos ícones ('' = automático) e alinhamento do texto
            foreach ($advantage ? ['lk', 'advantage'] : ['lk'] as $appearance) {
                $lk = is_array($it[$appearance] ?? null) ? $it[$appearance] : [];
                $item[$appearance] = ['bg' => '', 'icon' => '', 'align' => in_array($lk['align'] ?? '', ['left', 'center', 'right'], true) ? $lk['align'] : 'left'];
                foreach (['bg', 'icon'] as $k) {
                    if (($lk[$k] ?? '') === '') {
                        continue;
                    }
                    $hex = hex_color($lk[$k]);
                    if ($hex === null) {
                        $errors["{$block}.items.{$i}.{$appearance}.{$k}"] = 'Cor inválida. Use o formato #RRGGBB.';
                    } else {
                        $item[$appearance][$k] = $hex;
                    }
                }
            }
            $cards['items'][] = $item;
        }
        return $cards;
    }

    /**
     * Estilo › Personalizar de um elemento de cards (Values › Advantage / Locks, 2026-12-21): fundo, cor dos ícones,
     * alinhamento do texto, sombra e cores de título/texto (Desktop | Mobile) para TODOS os cards.
     * Sem valor salvo: a aparência antiga do primeiro card ($first[$legacy] + textColors).
     */
    private function cardLook(mixed $in, array $first, string $legacy, string $path, array &$errors): array
    {
        // Limites do Personalizar dos cards (px): [mínimo, máximo]. Variável, não constante: trait com constante só
        // existe no PHP 8.2+ e o servidor roda 8.1 (derrubou o site inteiro no deploy de 2026-12-21)
        $lim = ['width' => [160, 640], 'padY' => [0, 80], 'iconSize' => [32, 120]];
        if (!is_array($in)) {
            $lk = is_array($first[$legacy] ?? null) ? $first[$legacy] : [];
            $in = ['bg' => $lk['bg'] ?? '', 'icon' => $lk['icon'] ?? '', 'align' => $lk['align'] ?? 'left', 'shadow' => false, 'textColors' => $first['textColors'] ?? []];
        }
        $out = [
            'bg' => '', 'icon' => '',
            'align' => in_array($in['align'] ?? '', ['left', 'center', 'right'], true) ? $in['align'] : 'left',
            'shadow' => (bool) ($in['shadow'] ?? false),
            // Tamanho e espaços (2026-12-21; null = automático, o do CSS): largura máxima do card, espaço interno vertical
            // (padding em cima e embaixo) e altura do ícone (px)
            'width'    => is_numeric($in['width'] ?? null) ? max($lim['width'][0], min($lim['width'][1], (int) $in['width'])) : null,
            'padY'     => is_numeric($in['padY'] ?? null) ? max($lim['padY'][0], min($lim['padY'][1], (int) $in['padY'])) : null,
            'iconSize' => is_numeric($in['iconSize'] ?? null) ? max($lim['iconSize'][0], min($lim['iconSize'][1], (int) $in['iconSize'])) : null,
        ];
        foreach (['bg', 'icon'] as $k) {
            if (($in[$k] ?? '') === '') {
                continue;
            }
            $hex = hex_color((string) $in[$k]);
            if ($hex === null) {
                $errors["{$path}.{$k}"] = 'Cor inválida. Use o formato #RRGGBB.';
            } else {
                $out[$k] = $hex;
            }
        }
        $out['textColors'] = TextColors::normalize($in, ['title', 'text'], $path, $errors);
        return $out;
    }

    /** CSS personalizado de um bloco, inline junto do bloco. */
    public static function blockCss(string $block, array $b): string
    {
        $out = '';
        foreach (self::SCOPES[$block] as $key => $selector) {
            if (($b['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $b['css'][$key] . '}';
            }
        }
        // Botão CTA e Imagem do bloco (App\Content\BlockAddons): "cta" onde "button" já é outro botão
        return BlockAddons::css(self::SCOPES[$block][$block], $b, $block, array_key_exists('cta', $b) ? 'cta' : 'button') . $out;
    }

    /**
     * Cabeçalho de seção: cor de fundo, alinhamento e os elementos globais do bloco
     * (Título, Subtítulo, Botão CTA e Imagem absoluta: App\Content\BlockGlobals, pelo registro).
     */
    private function head(array $b, string $block, array $d, array &$errors): array
    {
        $out = [
            'background' => $this->color($b['background'] ?? '', "{$block}.background", $d['background'], $errors),
            'headAlign'  => in_array($b['headAlign'] ?? '', HomeSchema::ALIGN, true) ? $b['headAlign'] : $d['headAlign'],
        ];
        BlockGlobals::normalize(self::COMPONENT, $block, $b, $out, $d, self::LIMITS, $this->media, $errors);
        return $out;
    }

    /** Topo da página (.site-banner-small): o mesmo em About, Services e Contact. */
    private function hero(array $h, array $d, array &$errors): array
    {
        $bg = is_array($h['background'] ?? null) ? $h['background'] : $d['background'];
        $out = [
            'background'        => $this->heroBackground($bg, $d['background'], $errors),
            'breadcrumbVisible' => (bool) ($h['breadcrumbVisible'] ?? $d['breadcrumbVisible']),
            'align'             => in_array($h['align'] ?? '', ['left', 'center'], true) ? $h['align'] : $d['align'],
            'css'               => $this->css($h, 'hero', $errors),
        ];
        // Globais: Título h1, Subtítulo, Botão CTA e Imagem absoluta; a Navegação (Home › Página) tem cor também
        BlockGlobals::normalize(self::COMPONENT, 'hero', $h, $out, $d, self::LIMITS, $this->media, $errors, ['colors' => ['nav']]);
        BlockText::nav($h, $out); // Navegação (2026-12-14): Tamanho e Espessura do caminho Home › Página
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
            'colorMobile' => BlockBg::colorMobile($bg['colorMobile'] ?? null, 'hero.background.colorMobile', $errors),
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

    private function clamp(mixed $v, int $min, int $max, int $default): int
    {
        return max($min, min($max, is_numeric($v) ? (int) $v : $default));
    }
}
