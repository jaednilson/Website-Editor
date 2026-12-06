<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\FontLibrary;

/**
 * Componente "site": configurações globais (engrenagem ao lado da barra do editor).
 *  colors  cor principal, texto, fundo das páginas, fundo alternativo e destaque
 *          (destaque '' = automático: cor do logo, ver BrandColors)
 *  fonts   fonte dos títulos, do texto e do menu + tamanho base
 *  layout  largura máxima do conteúdo
 *  css     CSS personalizado global
 * Gera só variáveis CSS (:root): todo o site já usa os tokens de frontend/site/tokens.css.
 * Fontes: pilhas de fontes do SISTEMA (nada é baixado) ou uma fonte do Google Fonts
 * ('google' + nome da família), baixada uma vez e servida pelo próprio site (FontLibrary).
 */
final class SiteSchema
{
    /** Pilhas de fontes do sistema (modernfontstacks): aparência parecida em Windows, Mac, Android e iPhone. */
    public const FONTS = [
        'system'     => ['name' => 'Padrão do sistema', 'stack' => 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'],
        'humanist'   => ['name' => 'Humanista', 'stack' => 'Seravek, "Gill Sans Nova", Ubuntu, Calibri, "DejaVu Sans", source-sans-pro, sans-serif'],
        'geometric'  => ['name' => 'Geométrica', 'stack' => 'Avenir, Montserrat, Corbel, "URW Gothic", source-sans-pro, sans-serif'],
        'classical'  => ['name' => 'Clássica', 'stack' => 'Optima, Candara, "Noto Sans", source-sans-pro, sans-serif'],
        'industrial' => ['name' => 'Industrial', 'stack' => 'Bahnschrift, "DIN Alternate", "Franklin Gothic Medium", "Nimbus Sans Narrow", sans-serif-condensed, sans-serif'],
        'rounded'    => ['name' => 'Arredondada', 'stack' => 'ui-rounded, "Hiragino Maru Gothic ProN", Quicksand, Comfortaa, Manjari, "Arial Rounded MT", "Arial Rounded MT Bold", Calibri, source-sans-pro, sans-serif'],
        'transitional' => ['name' => 'Serifada moderna', 'stack' => 'Charter, "Bitstream Charter", "Sitka Text", Cambria, serif'],
        'oldstyle'   => ['name' => 'Serifada clássica', 'stack' => '"Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, serif'],
        // +10 (2026-12-05)
        'neogrotesque' => ['name' => 'Neo-grotesca', 'stack' => 'Inter, Roboto, "Helvetica Neue", "Arial Nova", "Nimbus Sans", Arial, sans-serif'],
        'verdana'    => ['name' => 'Larga e legível', 'stack' => 'Verdana, "Verdana Pro", Geneva, "DejaVu Sans", Tahoma, sans-serif'],
        'trebuchet'  => ['name' => 'Moderna amigável', 'stack' => '"Trebuchet MS", "Lucida Grande", "Lucida Sans Unicode", "Lucida Sans", Tahoma, sans-serif'],
        'impact'     => ['name' => 'Condensada forte', 'stack' => 'Impact, Haettenschweiler, "Arial Narrow Bold", "Franklin Gothic Bold", "Nimbus Sans Narrow", sans-serif-condensed, sans-serif'],
        'slab'       => ['name' => 'Serifa grossa (slab)', 'stack' => 'Rockwell, "Rockwell Nova", "Roboto Slab", "DejaVu Serif", "Sitka Small", serif'],
        'antique'    => ['name' => 'Antiga', 'stack' => 'Superclarendon, "Bookman Old Style", "URW Bookman", "URW Bookman L", "Georgia Pro", Georgia, serif'],
        'didone'     => ['name' => 'Elegante (Didone)', 'stack' => 'Didot, "Bodoni MT", "Noto Serif Display", "URW Palladio L", P052, Sylfaen, serif'],
        'georgia'    => ['name' => 'Serifada web', 'stack' => 'Georgia, Cambria, "Times New Roman", Times, serif'],
        'handwritten' => ['name' => 'Manuscrita', 'stack' => '"Segoe Print", "Bradley Hand", Chilanka, TSCu_Comic, casual, cursive'],
        'mono'       => ['name' => 'Monoespaçada', 'stack' => 'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace'],
    ];

    /** Fontes que cada parte do site pode usar ('same' no menu = igual à fonte do texto). */
    public const FONT_TARGETS = ['heading', 'body', 'menu'];

    public const LIMITS = [
        'baseSizeMin'  => 14,
        'baseSizeMax'  => 20,
        'containerMin' => 960,
        'containerMax' => 1440,
        'fonts'        => self::FONTS,
    ];

    /** CSS personalizado global: vale para a página inteira. */
    public const SCOPES = ['site' => 'body'];

    public function __construct(private readonly FontLibrary $fontLibrary)
    {
    }

    public static function defaults(): array
    {
        return [
            'colors' => [
                'primary' => '#0f2a44', // marca: telefone do header, botões secundários, detalhes
                'text'    => '#1b1f24',
                'bg'      => '#ffffff',
                'surface' => '#f3f5f8', // fundo alternativo (seções cinza-claras, cartões)
                'accent'  => '',        // '' = automático (cor do logo)
            ],
            'fonts' => [
                'heading'  => 'system', // id de FONTS ou 'google'
                'body'     => 'system',
                'menu'     => 'same',   // 'same' = igual à fonte do texto
                'headingFamily' => '', // nome no Google Fonts (quando heading = 'google')
                'bodyFamily'    => '',
                'menuFamily'    => '',
                'baseSize' => 16,
                'faces'    => '', // @font-face das fontes do Google (gerado; servidas pelo próprio site)
            ],
            'layout' => [
                'container' => 1200,
            ],
            'css' => ['site' => ''],
        ];
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        $d = self::defaults();
        $L = self::LIMITS;
        $errors = [];

        $c = is_array($in['colors'] ?? null) ? $in['colors'] : $d['colors'];
        $colors = [];
        foreach (['primary', 'text', 'bg', 'surface'] as $k) {
            $hex = hex_color($c[$k] ?? '');
            if ($hex === null) {
                $errors["colors.{$k}"] = 'Cor inválida. Use o formato #RRGGBB.';
            }
            $colors[$k] = $hex ?? $d['colors'][$k];
        }
        $accent = (string) ($c['accent'] ?? '');
        if ($accent !== '' && hex_color($accent) === null) {
            $errors['colors.accent'] = 'Cor inválida. Use o formato #RRGGBB.';
            $accent = '';
        }
        $colors['accent'] = $accent === '' ? '' : (string) hex_color($accent);
        if (BrandColors::contrast($colors['text'], $colors['bg']) < 4.5) {
            $errors['colors.text'] = 'O texto ficaria difícil de ler sobre o fundo (contraste mínimo 4.5:1, exigido pelo Google).';
        }

        $f = is_array($in['fonts'] ?? null) ? $in['fonts'] : $d['fonts'];
        $fonts = ['baseSize' => max($L['baseSizeMin'], min($L['baseSizeMax'], (int) ($f['baseSize'] ?? $d['fonts']['baseSize'])))];
        $faces = [];
        foreach (self::FONT_TARGETS as $k) {
            $id = (string) ($f[$k] ?? $d['fonts'][$k]);
            if ($k === 'menu' && $id === 'same') {
                $fonts['menu'] = 'same';
                $fonts['menuFamily'] = '';
                continue;
            }
            $fonts[$k . 'Family'] = '';
            if ($id === 'google') {
                $name = clean_text($f[$k . 'Family'] ?? '', 48);
                $font = $name !== '' ? $this->fontLibrary->get($name) : null;
                if ($font === null) {
                    $errors["fonts.{$k}Family"] = $name === '' ? 'Informe o nome da fonte do Google Fonts.' : "Fonte \"{$name}\" não encontrada no Google Fonts. Confira o nome em fonts.google.com.";
                    $fonts[$k] = $d['fonts'][$k];
                    $fonts[$k . 'Family'] = $name;
                    continue;
                }
                $fonts[$k] = 'google';
                $fonts[$k . 'Family'] = $font['family'];
                $faces[$font['family']] = $font['css'];
                continue;
            }
            $fonts[$k] = isset(self::FONTS[$id]) ? $id : $d['fonts'][$k];
        }
        $fonts['faces'] = implode('', $faces);

        $l = is_array($in['layout'] ?? null) ? $in['layout'] : $d['layout'];
        $layout = ['container' => max($L['containerMin'], min($L['containerMax'], (int) ($l['container'] ?? $d['layout']['container'])))];

        [$css, $error] = CssSanitizer::clean($in['css']['site'] ?? '');
        if ($error !== null) {
            $errors['css.site'] = $error;
        }

        return [['colors' => $colors, 'fonts' => $fonts, 'layout' => $layout, 'css' => ['site' => $css]], $errors];
    }

    /** Variáveis globais (sobrescrevem tokens.css) + CSS personalizado. */
    public static function css(array $s): string
    {
        $c = $s['colors'];
        $vars = [
            '--color-primary'       => $c['primary'],
            '--color-primary-hover' => self::shade($c['primary']),
            '--color-text'          => $c['text'],
            '--color-bg'            => $c['bg'],
            '--color-surface'       => $c['surface'],
            '--font-sans'           => self::stack($s['fonts'], 'body'),
            '--font-heading'        => self::stack($s['fonts'], 'heading'),
            '--font-menu'           => ($s['fonts']['menu'] ?? 'same') === 'same' ? 'var(--font-sans)' : self::stack($s['fonts'], 'menu'),
            '--container'           => $s['layout']['container'] . 'px',
        ];
        // Destaque escolhido à mão: vale mais que a cor do logo (botões "Automático" passam a usá-lo).
        if ($c['accent'] !== '') {
            $brand = BrandColors::fromPalette([$c['accent']]) ?? ['main' => $c['accent'], 'hover' => self::shade($c['accent']), 'on' => '#ffffff'];
            $vars['--color-accent'] = $brand['main'];
            $vars['--color-accent-hover'] = $brand['hover'];
            $vars['--color-on-accent'] = $brand['on'];
        }
        $out = $s['fonts']['faces'] ?? '';
        $out .= ':root{';
        foreach ($vars as $k => $v) {
            $out .= "{$k}:{$v};";
        }
        $out = rtrim($out, ';') . '}';
        if ($s['fonts']['baseSize'] !== 16) {
            $out .= 'html{font-size:' . round($s['fonts']['baseSize'] / 16 * 100, 2) . '%}';
        }
        if ($s['css']['site'] !== '') {
            $out .= self::SCOPES['site'] . '{' . $s['css']['site'] . '}';
        }
        return $out;
    }

    /** Pilha da fonte: Google (com o padrão do sistema como reserva enquanto carrega) ou do sistema. */
    private static function stack(array $fonts, string $k): string
    {
        if (($fonts[$k] ?? '') === 'google' && ($fonts[$k . 'Family'] ?? '') !== '') {
            return '"' . $fonts[$k . 'Family'] . '", ' . self::FONTS['system']['stack'];
        }
        return self::FONTS[$fonts[$k] ?? 'system']['stack'] ?? self::FONTS['system']['stack'];
    }

    private static function shade(string $hex): string
    {
        $n = hexdec(substr($hex, 1));
        $mix = static fn (int $v): int => (int) round($v * 0.82);
        return sprintf('#%02x%02x%02x', $mix(($n >> 16) & 255), $mix(($n >> 8) & 255), $mix($n & 255));
    }
}
