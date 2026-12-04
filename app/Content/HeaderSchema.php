<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Define o que é editável no header, os valores padrão e as regras de validação.
 * Tudo que chega do editor passa por normalize() antes de ser salvo ou renderizado.
 */
final class HeaderSchema
{
    public const LIMITS = [
        'navMax'        => 8,
        'labelMax'      => 40,
        'logoTextMax'   => 60,
        'altMax'        => 120,
        'logoHeightMin' => 24,
        'logoHeightMax' => 96,
        'overlayMin'    => 40, // película mínima sobre imagem: garante contraste do texto
        'overlayMax'    => 95,
    ];

    /** Elementos posicionáveis do header (ordem horizontal editável). */
    public const ITEMS = ['logo', 'nav', 'phone', 'cta'];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double'];
    public const BORDER_MAX = 10;
    public const RADIUS_MAX = 40;

    private static function defaultButtonState(): array
    {
        $side = ['width' => 0, 'style' => 'solid', 'color' => ''];
        return [
            'bg'     => '', // '' = automático (segue o tema do header)
            'color'  => '',
            'border' => array_fill_keys(HeaderStyles::SIDES, $side),
        ];
    }

    public static function defaults(): array
    {
        return [
            'navStyle' => [
                'radius' => 6,
                'normal' => self::defaultButtonState(),
                'hover'  => self::defaultButtonState(),
            ],
            'css' => array_fill_keys(array_keys(HeaderStyles::SCOPES), ''),
            'layout' => [
                'order' => self::ITEMS,
                // Espaço livre antes, entre e depois dos itens, em % (soma 100).
                // Padrão: logo à esquerda, menu centralizado, telefone + botão à direita.
                'space' => [0, 50, 50, 0, 0],
            ],
            'background' => [
                'color'   => '#ffffff',
                'image'   => null,
                'overlay' => 70,
            ],
            'logo' => [
                'image'         => null,
                'alt'           => 'Advantage Construction Group',
                'text'          => 'Advantage Construction Group',
                'displayHeight' => 44,
            ],
            'nav' => [
                ['label' => 'Home',     'href' => '/'],
                ['label' => 'About',    'href' => '/about'],
                ['label' => 'Services', 'href' => '/services'],
                ['label' => 'Projects', 'href' => '/projects'],
                ['label' => 'Contact',  'href' => '/contact'],
            ],
            'phone' => [
                'visible' => true,
                'label'   => '(000) 000-0000',
                'number'  => '+10000000000',
            ],
            'cta' => [
                'visible' => true,
                'label'   => 'Free Estimate',
                'href'    => '/contact',
            ],
        ];
    }

    /**
     * @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo]
     */
    public function normalize(array $in): array
    {
        $d = self::defaults();
        $L = self::LIMITS;
        $errors = [];

        // Ordem dos elementos: precisa ser uma permutação exata dos itens do header.
        $order = $in['layout']['order'] ?? null;
        $validOrder = is_array($order)
            && count($order) === count(self::ITEMS)
            && count(array_filter($order, 'is_string')) === count($order)
            && !array_diff(self::ITEMS, $order)
            && count(array_unique($order)) === count(self::ITEMS);
        if ($order !== null && !$validOrder) {
            $errors['layout.order'] = 'Ordem dos elementos inválida.';
        }
        $out['layout'] = [
            'order' => $validOrder ? array_values($order) : self::ITEMS,
            'space' => $this->normalizeSpace($in['layout']['space'] ?? null, $errors),
        ];

        // Estilo dos botões do menu
        $ns = is_array($in['navStyle'] ?? null) ? $in['navStyle'] : [];
        $out['navStyle'] = [
            'radius' => max(0, min(self::RADIUS_MAX, (int) ($ns['radius'] ?? $d['navStyle']['radius']))),
        ];
        foreach (['normal', 'hover'] as $state) {
            $st = is_array($ns[$state] ?? null) ? $ns[$state] : [];
            $out['navStyle'][$state] = [
                'bg'     => $this->optionalColor($st['bg'] ?? '', "navStyle.{$state}.bg", $errors),
                'color'  => $this->optionalColor($st['color'] ?? '', "navStyle.{$state}.color", $errors),
                'border' => [],
            ];
            foreach (HeaderStyles::SIDES as $side) {
                $b = is_array($st['border'][$side] ?? null) ? $st['border'][$side] : [];
                $out['navStyle'][$state]['border'][$side] = [
                    'width' => max(0, min(self::BORDER_MAX, (int) ($b['width'] ?? 0))),
                    'style' => in_array($b['style'] ?? '', self::BORDER_STYLES, true) ? $b['style'] : 'solid',
                    'color' => $this->optionalColor($b['color'] ?? '', "navStyle.{$state}.border.{$side}.color", $errors),
                ];
            }
        }

        // CSS personalizado por componente
        $out['css'] = [];
        foreach (array_keys(HeaderStyles::SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($in['css'][$key] ?? '');
            if ($error !== null) {
                $errors["css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        // Fundo
        $bg = is_array($in['background'] ?? null) ? $in['background'] : $d['background'];
        $color = hex_color($bg['color'] ?? '');
        if ($color === null) {
            $errors['background.color'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out['background'] = [
            'color'   => $color ?? $d['background']['color'],
            'image'   => null,
            'overlay' => max($L['overlayMin'], min($L['overlayMax'], (int) ($bg['overlay'] ?? $d['background']['overlay']))),
        ];
        if (!empty($bg['image'])) {
            $out['background']['image'] = $this->media->find($bg['image'], 'header-bg');
            if ($out['background']['image'] === null) {
                $errors['background.image'] = 'Imagem inválida ou inexistente.';
            }
        }

        // Logo
        $logo = is_array($in['logo'] ?? null) ? $in['logo'] : $d['logo'];
        $out['logo'] = [
            'image'         => null,
            'alt'           => clean_text($logo['alt'] ?? '', $L['altMax']),
            'text'          => clean_text($logo['text'] ?? '', $L['logoTextMax']),
            'displayHeight' => max($L['logoHeightMin'], min($L['logoHeightMax'], (int) ($logo['displayHeight'] ?? 44))),
        ];
        if (!empty($logo['image'])) {
            $out['logo']['image'] = $this->media->find($logo['image'], 'logo');
            if ($out['logo']['image'] === null) {
                $errors['logo.image'] = 'Imagem inválida ou inexistente.';
            }
        }
        if ($out['logo']['image'] === null && $out['logo']['text'] === '') {
            $errors['logo.text'] = 'Informe o texto do logotipo ou envie uma imagem.';
        }
        if ($out['logo']['image'] !== null && $out['logo']['alt'] === '') {
            $errors['logo.alt'] = 'Descreva a imagem (acessibilidade e SEO).';
        }

        // Menu
        $nav = is_array($in['nav'] ?? null) ? array_values($in['nav']) : $d['nav'];
        if (count($nav) > $L['navMax']) {
            $errors['nav'] = "Máximo de {$L['navMax']} itens no menu.";
            $nav = array_slice($nav, 0, $L['navMax']);
        }
        $out['nav'] = [];
        foreach ($nav as $i => $item) {
            $item = is_array($item) ? $item : [];
            $label = clean_text($item['label'] ?? '', $L['labelMax']);
            $href = safe_href($item['href'] ?? '');
            if ($label === '') {
                $errors["nav.{$i}.label"] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors["nav.{$i}.href"] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
            $out['nav'][] = ['label' => $label, 'href' => $href ?? '#'];
        }

        // Telefone
        $phone = is_array($in['phone'] ?? null) ? $in['phone'] : $d['phone'];
        $number = preg_replace('/[^0-9+]/', '', (string) ($phone['number'] ?? '')) ?? '';
        $out['phone'] = [
            'visible' => (bool) ($phone['visible'] ?? false),
            'label'   => clean_text($phone['label'] ?? '', $L['labelMax']),
            'number'  => $number,
        ];
        if ($out['phone']['visible']) {
            if ($out['phone']['label'] === '') {
                $errors['phone.label'] = 'Texto obrigatório.';
            }
            if (!preg_match('/^\+?[0-9]{7,20}$/', $number)) {
                $errors['phone.number'] = 'Número inválido. Ex.: +15551234567';
            }
        }

        // Botão (CTA)
        $cta = is_array($in['cta'] ?? null) ? $in['cta'] : $d['cta'];
        $ctaHref = safe_href($cta['href'] ?? '');
        $out['cta'] = [
            'visible' => (bool) ($cta['visible'] ?? false),
            'label'   => clean_text($cta['label'] ?? '', $L['labelMax']),
            'href'    => $ctaHref ?? '#',
        ];
        if ($out['cta']['visible']) {
            if ($out['cta']['label'] === '') {
                $errors['cta.label'] = 'Texto obrigatório.';
            }
            if ($ctaHref === null) {
                $errors['cta.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }

        return [$out, $errors];
    }

    /** Cor opcional: '' (automático), 'transparent' ou #rrggbb. */
    private function optionalColor(mixed $value, string $path, array &$errors): string
    {
        if ($value === '' || $value === null || $value === 'transparent') {
            return (string) $value;
        }
        $hex = hex_color($value);
        if ($hex === null) {
            $errors[$path] = 'Cor inválida. Use o formato #RRGGBB.';
            return '';
        }
        return $hex;
    }

    /**
     * Proporções de espaço livre: uma por "vão" (itens + 1), números >= 0, somando 100.
     * Isso permite posicionar os blocos livremente sem px fixos: em qualquer largura
     * de tela os vãos crescem/encolhem na mesma proporção, sem sobreposição.
     */
    private function normalizeSpace(mixed $space, array &$errors): array
    {
        $default = self::defaults()['layout']['space'];
        if ($space === null) {
            return $default;
        }
        $valid = is_array($space) && count($space) === count(self::ITEMS) + 1;
        if ($valid) {
            foreach ($space as $v) {
                if ((!is_int($v) && !is_float($v)) || !is_finite((float) $v) || $v < 0) {
                    $valid = false;
                    break;
                }
            }
        }
        if (!$valid) {
            $errors['layout.space'] = 'Posições inválidas.';
            return $default;
        }
        $sum = array_sum($space);
        if ($sum <= 0) {
            return array_fill(0, count($space), 0);
        }
        return array_map(static fn ($v) => round($v * 100 / $sum, 3), array_values($space));
    }
}
