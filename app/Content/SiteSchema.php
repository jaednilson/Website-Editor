<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\FontLibrary;

/**
 * Componente "site": configurações globais (engrenagem ao lado da barra do editor).
 *  colors  cor principal, texto, fundo das páginas, fundo alternativo e destaque por dispositivo
 *          (destaque '' = automático: cor do logo, ver BrandColors)
 *  fonts   fontes dos títulos, do texto e do menu por dispositivo + tamanho base global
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
    private const COLOR_KEYS = ['primary', 'text', 'textDark', 'bg', 'surface', 'accent'];
    private const MOBILE_DEFAULTS = [
        'heading' => 'desktop', 'body' => 'desktop', 'menu' => 'desktop',
        'headingFamily' => '', 'bodyFamily' => '', 'menuFamily' => '',
    ];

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
                'text'    => '#1b1f24', // texto sobre fundo claro
                'textDark' => '#ffffff', // texto sobre fundo escuro
                'bg'      => '#ffffff',
                'surface' => '#f3f5f8', // fundo alternativo (seções cinza-claras, cartões)
                'accent'  => '',        // '' = automático (cor do logo)
                'mobile'  => [],
            ],
            'fonts' => [
                'heading'  => 'system', // id de FONTS ou 'google'
                'body'     => 'system',
                'menu'     => 'same',   // 'same' = igual à fonte do texto
                'headingFamily' => '', // nome no Google Fonts (quando heading = 'google')
                'bodyFamily'    => '',
                'menuFamily'    => '',
                'mobile'   => self::MOBILE_DEFAULTS,
                'baseSize' => 16,
                'faces'    => '', // @font-face das fontes do Google (gerado; servidas pelo próprio site)
            ],
            'layout' => [
                'container' => 1200,
            ],
            'css' => ['site' => ''],
            // Idioma da página (<html lang>, código BCP 47: pt-BR, en-US…). Vem do Briefing (Idioma do site);
            // '' = o padrão do projeto (app/config.php).
            'lang' => '',
        ];
    }

    /** Código de idioma válido (ex.: pt-BR, en, es-419) ou ''. */
    public static function lang(mixed $value): string
    {
        $v = is_string($value) ? trim($value) : '';
        return preg_match('/^[a-z]{2,3}(-([A-Z]{2}|[0-9]{3}))?$/', $v) ? $v : '';
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        $d = self::defaults();
        $L = self::LIMITS;
        $errors = [];

        $c = is_array($in['colors'] ?? null) ? $in['colors'] : $d['colors'];
        $colors = [];
        foreach (self::COLOR_KEYS as $k) {
            $value = $c[$k] ?? $d['colors'][$k];
            $hex = $k === 'accent' && $value === '' ? '' : hex_color($value);
            if ($hex === null) {
                $errors["colors.{$k}"] = 'Cor inválida. Use o formato #RRGGBB.';
            }
            $colors[$k] = $hex ?? $d['colors'][$k];
        }
        $mobileInput = is_array($c['mobile'] ?? null) ? $c['mobile'] : [];
        $mobileColors = self::normalizeMobileColors($mobileInput, $errors);
        $mobilePalette = array_replace($colors, $mobileColors);
        self::checkTextColors($colors, 'colors', 'Desktop', $errors);
        if (array_intersect_key($mobileColors, ['text' => true, 'textDark' => true, 'bg' => true])) {
            self::checkTextColors($mobilePalette, 'colors.mobile', 'Mobile', $errors);
        }
        $colors['mobile'] = $mobileColors;

        $f = is_array($in['fonts'] ?? null) ? $in['fonts'] : $d['fonts'];
        $faces = [];
        $fonts = $this->normalizeFonts($f, $d['fonts'], 'fonts', $faces, $errors);
        $mobile = is_array($f['mobile'] ?? null) ? $f['mobile'] : [];
        $fonts['mobile'] = $this->normalizeFonts($mobile, self::MOBILE_DEFAULTS, 'fonts.mobile', $faces, $errors);
        $fonts['baseSize'] = max($L['baseSizeMin'], min($L['baseSizeMax'], (int) ($f['baseSize'] ?? $d['fonts']['baseSize'])));
        $fonts['faces'] = implode('', $faces);

        $l = is_array($in['layout'] ?? null) ? $in['layout'] : $d['layout'];
        $layout = ['container' => max($L['containerMin'], min($L['containerMax'], (int) ($l['container'] ?? $d['layout']['container'])))];
        // Site Config › Transição do hover (2026-12-18): velocidade da troca de cor ao passar o mouse (botões, menu, rodapé)
        $layout['hover'] = isset(self::HOVER_TIMES[$l['hover'] ?? '']) ? $l['hover'] : 'fast';
        $layout['hoverFx'] = isset(self::HOVER_EFFECTS[$l['hoverFx'] ?? '']) ? $l['hoverFx'] : 'none'; // Efeitos de hover

        [$css, $error] = CssSanitizer::clean($in['css']['site'] ?? '');
        if ($error !== null) {
            $errors['css.site'] = $error;
        }

        $lang = self::lang($in['lang'] ?? '');
        if ($lang === '' && trim((string) ($in['lang'] ?? '')) !== '') {
            $errors['lang'] = 'Idioma inválido. Use um código como pt-BR, en-US ou es.';
        }

        return [['colors' => $colors, 'fonts' => $fonts, 'layout' => $layout, 'css' => ['site' => $css], 'lang' => $lang], $errors];
    }

    private static function normalizeMobileColors(array $input, array &$errors): array
    {
        $colors = [];
        foreach (self::COLOR_KEYS as $key) {
            $value = $input[$key] ?? '';
            if ($value === '') {
                continue;
            }
            $color = $key === 'accent' && $value === 'auto' ? 'auto' : hex_color($value);
            if ($color === null) {
                $errors["colors.mobile.{$key}"] = 'Cor inválida. Use o formato #RRGGBB.';
            } else {
                $colors[$key] = $color;
            }
        }
        return $colors;
    }

    private function normalizeFonts(array $input, array $defaults, string $path, array &$faces, array &$errors): array
    {
        $fonts = [];
        foreach (self::FONT_TARGETS as $target) {
            $id = $input[$target] ?? $defaults[$target];
            $family = $target . 'Family';
            $fonts[$target] = $defaults[$target];
            $fonts[$family] = '';
            if ($id === 'google') {
                $name = clean_line($input[$family] ?? '', 48);
                $font = $name !== '' ? $this->fontLibrary->get($name) : null;
                if ($font === null) {
                    $errors["{$path}.{$family}"] = $name === '' ? 'Informe o nome da fonte do Google Fonts.'
                        : "Não foi possível carregar \"{$name}\". Confira o nome no Google Fonts e tente novamente.";
                    $fonts[$family] = $name;
                    continue;
                }
                $fonts[$target] = 'google';
                $fonts[$family] = $font['family'];
                $faces[$font['family']] = $font['css'];
            } elseif (is_string($id) && (isset(self::FONTS[$id]) || ($target === 'menu' && $id === 'same'))) {
                $fonts[$target] = $id;
            }
        }
        return $fonts;
    }

    /** Transição do hover: chave => duração (--hover-time). */
    public const HOVER_TIMES = ['none' => '0s', 'fast' => '0.15s', 'smooth' => '0.3s', 'slow' => '0.5s', 'silk' => '0.8s'];

    /**
     * Efeitos de hover (2026-12-18): o que acontece com botões (.btn) e links do menu ao passar o mouse.
     * chave => [declarações no :hover, @keyframes opcional]. A velocidade vem da Transição do hover (--hover-time).
     */
    public const HOVER_EFFECTS = [
        'none'   => ['', ''],
        'fade'   => ['opacity:.7', ''],
        'lift'   => ['transform:translateY(-3px);box-shadow:0 10px 20px -10px rgb(0 0 0/.45)', ''],
        'grow'   => ['transform:scale(1.06)', ''],
        'shrink' => ['transform:scale(.95)', ''],
        'glow'   => ['filter:brightness(1.18)', ''],
        'ring'   => ['box-shadow:0 0 0 4px color-mix(in srgb,currentColor 22%,transparent)', ''],
        'tilt'   => ['transform:rotate(-2deg)', ''],
        'slide'  => ['transform:translateX(4px)', ''],
        'pulse'  => ['animation:hfx-pulse 1.1s ease-in-out infinite', '@keyframes hfx-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}'],
        'wobble' => ['animation:hfx-wobble .6s ease-in-out', '@keyframes hfx-wobble{0%,100%{transform:rotate(0)}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}'],
    ];
    private const HOVER_TARGETS = 'html body .btn,html body .site-nav__link';

    /** Variáveis globais (sobrescrevem tokens.css) + CSS personalizado. */
    public static function css(array $s): string
    {
        $c = $s['colors'];
        $colorVars = self::colorVars($c);
        $mobileColorVars = self::colorVars(array_replace($c, $c['mobile'] ?? []));
        $desktop = $s['fonts'];
        $desktopFonts = self::fontVars($desktop);
        $vars = $colorVars + $desktopFonts + ['--container' => $s['layout']['container'] . 'px', '--hover-time' => self::HOVER_TIMES[$s['layout']['hover'] ?? 'fast'] ?? '0.15s'];
        $out = $s['fonts']['faces'] ?? '';
        $out .= ':root' . self::declarations($vars);
        $mobile = $desktop;
        foreach (self::FONT_TARGETS as $target) {
            if (($desktop['mobile'][$target] ?? 'desktop') !== 'desktop') {
                $mobile[$target] = $desktop['mobile'][$target];
                $mobile[$target . 'Family'] = $desktop['mobile'][$target . 'Family'];
            }
        }
        $out .= self::mobileCss('data-ed-device', array_diff_assoc($mobileColorVars, $colorVars));
        $out .= self::mobileCss('data-ed-font-device', array_diff_assoc(self::fontVars($mobile), $desktopFonts));
        // Efeitos de hover: transição também de movimento/opacidade/brilho/sombra, e o efeito escolhido no :hover
        [$fx, $keyframes] = self::HOVER_EFFECTS[$s['layout']['hoverFx'] ?? 'none'] ?? ['', ''];
        if ($fx !== '') {
            $hover = implode(',', array_map(static fn ($sel) => $sel . ':hover', explode(',', self::HOVER_TARGETS)));
            $out .= self::HOVER_TARGETS . '{transition-property:color,background-color,border-color,transform,opacity,filter,box-shadow;transition-duration:var(--hover-time,.15s);transition-timing-function:var(--ease)}'
                . $hover . '{' . $fx . '}' . $keyframes;
        }
        if ($s['fonts']['baseSize'] !== 16) {
            $out .= 'html{font-size:' . round($s['fonts']['baseSize'] / 16 * 100, 2) . '%}';
        }
        if ($s['css']['site'] !== '') {
            $out .= self::SCOPES['site'] . '{' . $s['css']['site'] . '}';
        }
        return $out;
    }

    private static function colorVars(array $colors): array
    {
        $accent = $colors['accent'];
        $brand = in_array($accent, ['', 'auto'], true)
            ? ['main' => 'var(--brand-accent)', 'hover' => 'var(--brand-accent-hover)', 'on' => 'var(--brand-on-accent)']
            : (BrandColors::fromPalette([$accent]) ?? ['main' => $accent, 'hover' => self::shade($accent), 'on' => '#ffffff']);
        return [
            '--color-primary'       => $colors['primary'],
            '--color-primary-hover' => self::shade($colors['primary']),
            // Duas cores de texto: cada área usa a do seu fundo (claro/escuro)
            '--text-on-light'       => $colors['text'],
            '--text-on-dark'        => $colors['textDark'],
            '--muted-on-light'      => $colors['text'] === self::defaults()['colors']['text'] ? '#5b6672' : 'color-mix(in srgb, var(--text-on-light) 74%, #ffffff)',
            '--color-text'          => color_is_dark($colors['bg']) ? 'var(--text-on-dark)' : 'var(--text-on-light)',
            '--color-muted'         => color_is_dark($colors['bg']) ? 'var(--muted-on-dark)' : 'var(--muted-on-light)',
            '--color-border'        => color_is_dark($colors['bg']) ? 'color-mix(in srgb, var(--text-on-dark) 18%, transparent)' : '#e3e7ec',
            '--card-on-light'       => color_is_dark($colors['bg']) ? '#ffffff' : $colors['bg'],
            '--color-on-primary'    => color_is_dark($colors['primary']) ? 'var(--text-on-dark)' : 'var(--text-on-light)',
            '--color-bg'            => $colors['bg'],
            '--color-surface'       => $colors['surface'],
            '--color-accent'        => $brand['main'],
            '--color-accent-hover'  => $brand['hover'],
            '--color-on-accent'     => $brand['on'],
        ];
    }

    /**
     * As duas cores de texto precisam funcionar no seu tipo de fundo, e o texto das páginas
     * precisa de contraste com o fundo das páginas (mínimo 4.5:1).
     */
    private static function checkTextColors(array $c, string $path, string $device, array &$errors): void
    {
        if (BrandColors::contrast($c['text'], '#ffffff') < 4.5) {
            $errors["{$path}.text"] = "O texto sobre fundo claro precisa ser uma cor escura (contraste mínimo 4.5:1 com o branco) no {$device}.";
        }
        if (BrandColors::contrast($c['textDark'], '#111111') < 4.5) {
            $errors["{$path}.textDark"] = "O texto sobre fundo escuro precisa ser uma cor clara (contraste mínimo 4.5:1 com o preto) no {$device}.";
        }
        $pageText = color_is_dark($c['bg']) ? 'textDark' : 'text';
        if (!isset($errors["{$path}.{$pageText}"]) && BrandColors::contrast($c[$pageText], $c['bg']) < 4.5) {
            $errors["{$path}.{$pageText}"] = "O texto ficaria difícil de ler sobre o fundo das páginas no {$device} (contraste mínimo 4.5:1).";
        }
    }

    private static function mobileCss(string $deviceAttribute, array $vars): string
    {
        if (!$vars) {
            return '';
        }
        $rule = self::declarations($vars);
        return "@media(max-width:767.98px){:root:not([{$deviceAttribute}=\"desktop\"])" . $rule . '}'
            . ":root[{$deviceAttribute}=\"mobile\"]" . $rule;
    }

    private static function declarations(array $vars): string
    {
        $out = '';
        foreach ($vars as $name => $value) {
            $out .= "{$name}:{$value};";
        }
        return '{' . rtrim($out, ';') . '}';
    }

    private static function fontVars(array $fonts): array
    {
        return [
            '--font-sans' => self::stack($fonts, 'body'),
            '--font-heading' => self::stack($fonts, 'heading'),
            '--font-menu' => ($fonts['menu'] ?? 'same') === 'same' ? 'var(--font-sans)' : self::stack($fonts, 'menu'),
        ];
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
