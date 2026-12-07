<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Componente Cookies — global (todas as páginas): Cookie Consent Banner + link "Cookie Settings".
 *  - Barra fixa no rodapé da tela; 10 estilos prontos (só aparência, com as cores do site).
 *  - Categorias: Necessários (sempre), Estatística (Analytics) e Marketing (Google Ads / Meta).
 *  - Tags (Google e Meta Pixel) só carregam depois do consentimento da categoria certa.
 *    O Google recebe o Consent Mode v2 (tudo "denied" por padrão, atualizado com a escolha).
 *  - Mostrar: auto (só quando há alguma tag) | always | never.
 * Textos em inglês (idioma do site); o projeto é vendido para várias empresas: nada fixo de um cliente.
 */
final class CookiesSchema
{
    public const MODES = ['auto', 'always', 'never'];

    /** Estilos prontos (só aparência; posição fixa no rodapé). Os nomes ficam no editor. */
    public const STYLES = ['classic', 'brand', 'floating', 'accent', 'pill', 'glass', 'outline', 'centered', 'topline', 'sheet'];

    public const LIMITS = [
        'titleMax'   => 80,
        'messageMax' => 400,
        'buttonMax'  => 30,
        'linkMax'    => 40,
        'catNameMax' => 40,
        'catDescMax' => 240,
        'styles'     => self::STYLES,
    ];

    public const CATEGORIES = ['necessary', 'analytics', 'marketing'];

    /** Textos: chave => limite. */
    private const TEXTS = [
        'title'        => 'titleMax',
        'message'      => 'messageMax',
        'acceptAll'    => 'buttonMax',
        'rejectAll'    => 'buttonMax',
        'preferences'  => 'buttonMax',
        'prefsTitle'   => 'titleMax',
        'save'         => 'buttonMax',
        'settingsLink' => 'linkMax',
        'privacyLabel' => 'linkMax',
    ];

    public static function defaults(): array
    {
        return [
            'mode'  => 'auto',
            'style' => 'classic',
            'texts' => [
                'title'        => 'We value your privacy',
                'message'      => 'We use cookies to improve your experience, measure site traffic and show relevant ads. You can accept all, reject all or choose which cookies to allow.',
                'acceptAll'    => 'Accept all',
                'rejectAll'    => 'Reject all',
                'preferences'  => 'Preferences',
                'prefsTitle'   => 'Cookie preferences',
                'save'         => 'Save preferences',
                'settingsLink' => 'Cookie Settings',
                'privacyLabel' => 'Privacy Policy',
            ],
            'privacyUrl' => '', // página de Política de Privacidade (em branco: o link não aparece)
            'categories' => [
                'necessary' => ['name' => 'Necessary', 'desc' => 'Required for the website to work properly. They cannot be turned off.'],
                'analytics' => ['name' => 'Statistics', 'desc' => 'Help us understand how visitors use the website, so we can improve it.'],
                'marketing' => ['name' => 'Marketing', 'desc' => 'Used to show relevant ads and measure the results of our campaigns (Google Ads, Meta).'],
            ],
            'tags'   => ['google' => '', 'meta' => ''],
            'colors' => ['bg' => '', 'text' => '', 'button' => ''], // '' = cores do site
            'css'    => '',
        ];
    }

    /** @return array{0: array, 1: array<string, string>} */
    public function normalize(array $in): array
    {
        $d = self::defaults();
        $errors = [];
        $out = $d;
        $out['mode'] = in_array($in['mode'] ?? '', self::MODES, true) ? $in['mode'] : $d['mode'];
        $out['style'] = in_array($in['style'] ?? '', self::STYLES, true) ? $in['style'] : $d['style'];

        foreach (self::TEXTS as $key => $limit) {
            $raw = $in['texts'][$key] ?? $d['texts'][$key];
            $value = $key === 'message' ? clean_text($raw, self::LIMITS[$limit]) : clean_line($raw, self::LIMITS[$limit]);
            if ($value === '' && $key !== 'privacyLabel') {
                $errors["texts.{$key}"] = 'Este texto não pode ficar vazio.';
                $value = $d['texts'][$key];
            }
            $out['texts'][$key] = $value;
        }

        $url = trim((string) ($in['privacyUrl'] ?? ''));
        if ($url !== '' && safe_href($url) === null) {
            $errors['privacyUrl'] = 'Link inválido: use /pagina ou https://...';
            $url = '';
        }
        $out['privacyUrl'] = $url;

        foreach (self::CATEGORIES as $cat) {
            $c = is_array($in['categories'][$cat] ?? null) ? $in['categories'][$cat] : [];
            $name = clean_line($c['name'] ?? $d['categories'][$cat]['name'], self::LIMITS['catNameMax']);
            $desc = clean_text($c['desc'] ?? $d['categories'][$cat]['desc'], self::LIMITS['catDescMax']);
            if ($name === '') {
                $errors["categories.{$cat}.name"] = 'Informe o nome da categoria.';
                $name = $d['categories'][$cat]['name'];
            }
            $out['categories'][$cat] = ['name' => $name, 'desc' => $desc];
        }

        // Google: um ou mais IDs (G-… Analytics, AW-… Ads), separados por vírgula ou espaço.
        $google = [];
        foreach (preg_split('/[\s,;]+/', strtoupper(trim((string) ($in['tags']['google'] ?? '')))) ?: [] as $id) {
            if ($id === '') {
                continue;
            }
            if (!preg_match('/^(G|AW)-[A-Z0-9]{4,20}$/', $id)) {
                $errors['tags.google'] = 'ID do Google inválido: use G-XXXXXXX (Analytics) ou AW-123456789 (Google Ads).';
                continue;
            }
            $google[] = $id;
        }
        $out['tags']['google'] = implode(', ', array_slice(array_values(array_unique($google)), 0, 4));
        $meta = trim((string) ($in['tags']['meta'] ?? ''));
        if ($meta !== '' && !preg_match('/^\d{6,20}$/', $meta)) {
            $errors['tags.meta'] = 'ID do Meta Pixel inválido: só números (ex.: 123456789012345).';
            $meta = '';
        }
        $out['tags']['meta'] = $meta;

        foreach (['bg', 'text', 'button'] as $k) {
            $v = $in['colors'][$k] ?? '';
            $hex = $v === '' ? '' : hex_color($v);
            if ($hex === null) {
                $errors["colors.{$k}"] = 'Cor inválida.';
                $hex = '';
            }
            $out['colors'][$k] = $hex;
        }

        [$css, $error] = CssSanitizer::clean($in['css'] ?? '');
        if ($error !== null) {
            $errors['css'] = $error;
        }
        $out['css'] = $css;
        return [$out, $errors];
    }

    /** IDs do Google como lista. */
    public static function googleIds(array $d): array
    {
        return array_values(array_filter(array_map('trim', explode(',', $d['tags']['google']))));
    }

    public static function hasTags(array $d): bool
    {
        return self::googleIds($d) !== [] || $d['tags']['meta'] !== '';
    }

    /** O banner (e o link "Cookie Settings") aparece neste site? */
    public static function enabled(array $d): bool
    {
        return $d['mode'] === 'always' || ($d['mode'] === 'auto' && self::hasTags($d));
    }

    /**
     * Endereços externos liberados na CSP (Content-Security-Policy) só quando há tags.
     * Lista oficial do Google (GA4 + Google Ads) e do Meta Pixel.
     * @return array<string, string[]> diretiva => origens
     */
    public static function cspSources(array $d): array
    {
        $out = ['script-src' => [], 'img-src' => [], 'connect-src' => [], 'frame-src' => []];
        if (self::googleIds($d) && self::enabled($d)) {
            $out['script-src'][] = 'https://*.googletagmanager.com';
            $out['script-src'][] = 'https://*.googleadservices.com';
            $out['script-src'][] = 'https://*.google.com';
            array_push($out['img-src'], 'https://*.google-analytics.com', 'https://*.googletagmanager.com', 'https://*.googleadservices.com', 'https://*.google.com', 'https://*.g.doubleclick.net');
            array_push($out['connect-src'], 'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com', 'https://*.g.doubleclick.net', 'https://*.google.com', 'https://*.googleadservices.com');
            array_push($out['frame-src'], 'https://*.googletagmanager.com', 'https://td.doubleclick.net');
        }
        if ($d['tags']['meta'] !== '' && self::enabled($d)) {
            $out['script-src'][] = 'https://connect.facebook.net';
            $out['img-src'][] = 'https://www.facebook.com';
            array_push($out['connect-src'], 'https://www.facebook.com', 'https://connect.facebook.net');
        }
        return $out;
    }

    /** Cores próprias (vazias = cores do site, definidas por estilo no CSS). */
    public static function style(array $d): string
    {
        $vars = [];
        if ($d['colors']['bg'] !== '') {
            $vars[] = '--cc-bg:' . $d['colors']['bg'];
            $vars[] = '--cc-fg:' . (color_is_dark($d['colors']['bg']) ? 'var(--text-on-dark)' : 'var(--text-on-light)');
        }
        if ($d['colors']['text'] !== '') {
            $vars[] = '--cc-fg:' . $d['colors']['text'];
        }
        if ($d['colors']['button'] !== '') {
            $vars[] = '--cc-btn:' . $d['colors']['button'];
            $vars[] = '--cc-btn-fg:' . (color_is_dark($d['colors']['button']) ? 'var(--text-on-dark)' : 'var(--text-on-light)');
        }
        return implode(';', $vars);
    }
}
