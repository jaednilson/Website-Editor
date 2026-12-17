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
    private const DEFAULT_THEME_COLOR = '#0f2a44';

    /** Limites para o editor, com as redes sociais já medidas (viewBox justo: mesma altura em todos). */
    public static function editorLimits(): array
    {
        $limits = self::LIMITS;
        $limits['social']['networks'] = SocialIcons::networks();
        return $limits;
    }

    public const LIMITS = [
        'navMax'        => 8,
        'labelMax'      => 40,
        'logoTextMax'   => 60,
        'altMax'        => 120,
        'logoHeightMin' => 24,
        'logoHeightMax' => 96,
        'logoHeightMobileMin' => 24,
        'logoHeightMobileMax' => 56,
        'overlayMin'    => 0,   // película sobre a imagem: 0% (imagem pura) a 100% (só a cor)
        'overlayMax'    => 100,
        'placeholderMax' => 40,
        'social'        => SocialIcons::EDITOR,
        // Botões (menu e botão de ação) — ver ButtonStyle
        'btnFontMin'    => ButtonStyle::FONT_MIN,
        'btnFontMax'    => ButtonStyle::FONT_MAX,
        'btnWidthMin'   => ButtonStyle::WIDTH_MIN,
        'btnWidthMax'   => ButtonStyle::WIDTH_MAX,
        'currentMax'    => 6, // espessura máxima do destaque da página atual
        'captionMax'    => 30, // chamada do telefone (modelo "Com chamada")
    ];

    /**
     * Elementos que podem ser colocados no header (aba "Elementos" do editor).
     * Também é a ordem horizontal padrão dos blocos.
     */
    public const ITEMS = ['logo', 'nav', 'social', 'search', 'phone', 'cta'];

    /** Modelos do elemento Telefone (aba "Modelos" do editor). */
    public const PHONE_MODELS = ['simple', 'caption', 'button', 'solid', 'icon'];

    /** Modelos prontos do header (o primeiro é o original, com posição livre). Só mudam a arrumação e a moldura. */
    public const MODELS = ['classic', 'navright', 'centered', 'floating', 'compact', 'accent', 'overlay'];

    /**
     * Modelos do header no celular (menu ☰). O primeiro é o original. Mudam a barra fechada
     * (posição do logo, do ☰ e do atalho de ligação) e o jeito como o menu abre.
     */
    public const MOBILE_MODELS = ['original', 'left', 'drawer', 'fullscreen', 'quick', 'centered'];
    /** Modelos Mobile com o atalho de ligação (ícone do telefone) na barra fechada. */
    public const MOBILE_CALL_MODELS = ['quick', 'centered'];
    /** Estilo › Altura: limites do range (px). */
    public const HEIGHT_MIN = 40;
    public const HEIGHT_MAX = 200;
    /**
     * Modelos que ignoram a posição livre: nenhum. Todos os modelos aceitam arrastar os elementos
     * ("Menu à direita" e "Logo no topo" aplicam uma arrumação inicial ao serem escolhidos;
     * no "Logo no topo" o logo fica fixo na linha de cima e os demais se movem na linha de baixo).
     */
    public const FIXED_LAYOUT_MODELS = [];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public static function defaults(): array
    {
        return [
            'navStyle' => ButtonStyle::defaults(6),
            // Destaque do link da página atual (sublinhado). width 0 = sem destaque visual;
            // o aria-current continua informando leitores de tela.
            'navCurrent' => ['width' => 2, 'color' => ''],
            'ctaStyle' => ButtonStyle::defaults(8),
            'css' => array_fill_keys(array_keys(HeaderStyles::SCOPES), ''),
            // Quais elementos estão no header (fonte única do liga/desliga).
            'elements' => [
                'logo'   => true,
                'nav'    => true,
                'social' => false,
                'search' => false,
                'phone'  => true,
                'cta'    => true,
            ],
            'model' => 'classic', // ver self::MODELS
            'overlayFixed' => false,
            // Estilo › Imagem de fundo › "Transparente sobre o banner" (2026-12-16): o efeito do modelo overlay em qualquer modelo
            'transparent' => false,
            'mobileModel' => 'original', // ver self::MOBILE_MODELS
            'mobilePageModels' => [],
            'brandColors' => true, // botões "Automático" seguem as cores do logo (BrandColors)
            'layout' => [
                'order' => self::ITEMS,
                // Espaço livre antes, entre e depois dos itens, em % (soma 100).
                // Padrão: logo à esquerda, menu centralizado, busca + telefone + botão à direita.
                'space' => [0, 50, 50, 0, 0, 0, 0],
            ],
            'background' => [
                'scrollColor' => '',
                'scrollTransparency' => 0,
                'color'   => '#ffffff',
                'colorMobile' => '', // '' = mesma cor do desktop
                'image'   => null,
                'imageMobile' => null,
                'overlay' => 70,
                // Posicionamento vertical da imagem (object-position, %): 0 = topo, 50 = centro, 100 = base.
                'posY'    => 50,
                'posYMobile' => 50,
            ],
            'favicon' => null, // ícone da aba do navegador (preset favicon, PNG)
            'themeColor' => '', // automático: cor mais presente na paleta do logotipo
            // Estilo › Altura (px da barra): null = automática (pelo logo); nunca menor que o logo + 8 px
            'height'       => null,
            'heightMobile' => null,
            'logo' => [
                'image'         => null,
                'imageMobile'   => null, // null = mesmo logo do desktop
                'alt'           => DefaultBrand::name(),
                'text'          => DefaultBrand::name(),
                'displayHeight' => 44,
                'displayHeightMobile' => 40,
            ],
            'nav' => [
                ['label' => 'Home',     'href' => '/'],
                ['label' => 'About',    'href' => '/about'],
                ['label' => 'Services', 'href' => '/services'],
                ['label' => 'Projects', 'href' => '/projects'],
                ['label' => 'Contact',  'href' => '/contact'],
            ],
            'search' => [
                'placeholder' => 'Search…',
                'action'      => '/search', // página de resultados (recebe ?q=)
            ],
            'social' => SocialIcons::defaults(),
            'phone' => [
                'label'   => '(000) 000-0000',
                'number'  => '+10000000000',
                'model'   => 'simple',      // ver self::PHONE_MODELS
                'caption' => 'Call us now', // chamada do modelo "Com chamada"
            ],
            'cta' => [
                'label'   => 'Free Estimate',
                'href'    => '/contact',
            ],
        ];
    }

    public static function resolveThemeColor(array $header): string
    {
        return hex_color($header['themeColor'] ?? null)
            ?? hex_color($header['logo']['image']['palette'][0] ?? null)
            ?? self::DEFAULT_THEME_COLOR;
    }

    /**
     * Conteúdo salvo antes de existir um elemento novo (ex.: busca): insere o item logo
     * depois do seu vizinho padrão, com vão zero — o layout salvo continua igual.
     * @return array{0: mixed, 1: mixed} [ordem, vãos]
     */
    private static function migrateLayout(mixed $order, mixed $space): array
    {
        if (!is_array($order) || !is_array($space) || count($space) !== count($order) + 1) {
            return [$order, $space];
        }
        $order = array_values($order);
        $space = array_values($space);
        $known = array_filter($order, static fn ($o) => is_string($o) && in_array($o, self::ITEMS, true));
        if (count($known) !== count($order) || count(array_unique($order)) !== count($order)) {
            return [$order, $space];
        }
        foreach (self::ITEMS as $i => $item) {
            if (in_array($item, $order, true)) {
                continue;
            }
            $prev = $i > 0 ? array_search(self::ITEMS[$i - 1], $order, true) : -1;
            $pos = $prev === false ? count($order) : $prev + 1;
            array_splice($order, $pos, 0, [$item]);
            array_splice($space, $pos + 1, 0, [0]);
        }
        return [$order, $space];
    }

    /**
     * @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo]
     */
    public function normalize(array $in): array
    {
        $d = self::defaults();
        $L = self::LIMITS;
        $errors = [];

        // Elementos presentes no header. Conteúdo antigo guardava phone.visible/cta.visible.
        $el = is_array($in['elements'] ?? null) ? $in['elements'] : [];
        $legacy = ['phone' => $in['phone']['visible'] ?? null, 'cta' => $in['cta']['visible'] ?? null];
        $out['elements'] = [];
        foreach (self::ITEMS as $item) {
            $out['elements'][$item] = (bool) ($el[$item] ?? $legacy[$item] ?? $d['elements'][$item]);
        }
        $on = $out['elements'];

        // Ordem dos elementos: precisa ser uma permutação exata dos itens do header.
        [$order, $space] = self::migrateLayout($in['layout']['order'] ?? null, $in['layout']['space'] ?? null);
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
            'space' => $this->normalizeSpace($space, $errors),
        ];

        $out['model'] = in_array($in['model'] ?? '', self::MODELS, true) ? $in['model'] : $d['model'];
        $out['overlayFixed'] = (bool) ($in['overlayFixed'] ?? false);
        $out['transparent'] = (bool) ($in['transparent'] ?? false);
        $out['mobileModel'] = in_array($in['mobileModel'] ?? '', self::MOBILE_MODELS, true) ? $in['mobileModel'] : $d['mobileModel'];
        $out['mobilePageModels'] = [];
        foreach ((array) ($in['mobilePageModels'] ?? []) as $path => $models) {
            if (!is_string($path) || !str_starts_with($path, '/') || !is_array($models)) {
                continue;
            }
            foreach (['bar', 'nav'] as $part) {
                if (in_array($models[$part] ?? '', self::MOBILE_MODELS, true)) {
                    $out['mobilePageModels'][$path][$part] = $models[$part];
                }
            }
            if ($path !== '/') {
                if (array_key_exists('custom', $models)) {
                    $out['mobilePageModels'][$path]['custom'] = (bool) $models['custom'];
                }
                if (in_array($models['model'] ?? '', self::MODELS, true)) {
                    $out['mobilePageModels'][$path]['model'] = $models['model'];
                }
                // Altura do header só desta página (2026-12-16); ausente = a altura global
                foreach (['height', 'heightMobile'] as $k) {
                    if (is_numeric($models[$k] ?? null)) {
                        $out['mobilePageModels'][$path][$k] = max(self::HEIGHT_MIN, min(self::HEIGHT_MAX, (int) $models[$k]));
                    }
                }
                $order = $models['layout']['order'] ?? null;
                if (is_array($order) && count($order) === count(self::ITEMS)
                    && count(array_filter($order, 'is_string')) === count(self::ITEMS)
                    && !array_diff(self::ITEMS, $order)) {
                    $out['mobilePageModels'][$path]['layout'] = [
                        'order' => array_values($order),
                        'space' => $this->normalizeSpace($models['layout']['space'] ?? null, $errors),
                    ];
                }
            }
        }

        // Estilo dos botões do menu e do botão de ação (mesmos parâmetros)
        $out['navStyle'] = ButtonStyle::normalize($in['navStyle'] ?? null, 'navStyle', 6, $errors);
        $out['ctaStyle'] = ButtonStyle::normalize($in['ctaStyle'] ?? null, 'ctaStyle', 8, $errors);
        $cur = is_array($in['navCurrent'] ?? null) ? $in['navCurrent'] : $d['navCurrent'];
        $out['navCurrent'] = [
            'width' => max(0, min($L['currentMax'], (int) ($cur['width'] ?? $d['navCurrent']['width']))),
            'color' => ButtonStyle::color($cur['color'] ?? '', 'navCurrent.color', $errors),
        ];
        // Versão Mobile das Bordas do Menu: só o que o Mobile mudou (o resto herda o Desktop).
        $out['navStyle']['mobile'] = self::navStyleMobile($in['navStyle']['mobile'] ?? null, $errors);
        $curMobile = is_array($cur['mobile'] ?? null) ? $cur['mobile'] : [];
        $out['navCurrent']['mobile'] = [];
        if (isset($curMobile['width'])) {
            $out['navCurrent']['mobile']['width'] = max(0, min($L['currentMax'], (int) $curMobile['width']));
        }
        if (isset($curMobile['color'])) {
            $out['navCurrent']['mobile']['color'] = ButtonStyle::color($curMobile['color'], 'navCurrent.mobile.color', $errors);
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
        // Cor do celular: '' = mesma do desktop.
        $colorMobile = trim((string) ($bg['colorMobile'] ?? ''));
        if ($colorMobile !== '' && hex_color($colorMobile) === null) {
            $errors['background.colorMobile'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out['background'] = [
            'scrollColor' => hex_color($bg['scrollColor'] ?? '') ?? '',
            'scrollTransparency' => max(0, min(100, (int) ($bg['scrollTransparency'] ?? 0))),
            'color'   => $color ?? $d['background']['color'],
            'colorMobile' => $colorMobile === '' ? '' : (hex_color($colorMobile) ?? ''),
            'image'   => null,
            'imageMobile' => null,
            'overlay' => max($L['overlayMin'], min($L['overlayMax'], (int) ($bg['overlay'] ?? $d['background']['overlay']))),
            'posY'    => max(0, min(100, (int) ($bg['posY'] ?? 50))),
            'posYMobile' => max(0, min(100, (int) ($bg['posYMobile'] ?? 50))),
        ];
        foreach (['image' => 'header-bg', 'imageMobile' => 'header-bg-mobile'] as $field => $preset) {
            if (!empty($bg[$field])) {
                $out['background'][$field] = $this->media->find($bg[$field], $preset);
                if ($out['background'][$field] === null) {
                    $errors["background.{$field}"] = 'Imagem inválida ou inexistente.';
                }
            }
        }

        // Favicon
        // Altura do header (Desktop / Mobile): null = automática
        foreach (['height', 'heightMobile'] as $k) {
            $v = $in[$k] ?? null;
            $out[$k] = is_numeric($v) ? max(self::HEIGHT_MIN, min(self::HEIGHT_MAX, (int) $v)) : null;
        }

        $out['favicon'] = null;
        if (!empty($in['favicon'])) {
            $out['favicon'] = $this->media->find($in['favicon'], 'favicon');
            if ($out['favicon'] === null) {
                $errors['favicon'] = 'Ícone inválido ou inexistente. Envie de novo.';
            }
        }

        $themeColor = $in['themeColor'] ?? $d['themeColor'];
        $out['themeColor'] = $themeColor === '' ? '' : hex_color($themeColor);
        if ($out['themeColor'] === null) {
            $errors['themeColor'] = 'Cor inválida. Use o formato #RRGGBB.';
            $out['themeColor'] = $d['themeColor'];
        }

        // Logo
        $logo = is_array($in['logo'] ?? null) ? $in['logo'] : $d['logo'];
        $out['logo'] = [
            'image'         => null,
            'imageMobile'   => null,
            'alt'           => clean_text($logo['alt'] ?? '', $L['altMax']),
            'text'          => clean_text($logo['text'] ?? '', $L['logoTextMax']),
            'displayHeight' => max($L['logoHeightMin'], min($L['logoHeightMax'], (int) ($logo['displayHeight'] ?? 44))),
            'displayHeightMobile' => max($L['logoHeightMobileMin'], min($L['logoHeightMobileMax'], (int) ($logo['displayHeightMobile'] ?? 40))),
        ];
        if (!empty($logo['image'])) {
            $out['logo']['image'] = $this->media->find($logo['image'], 'logo');
            if ($out['logo']['image'] === null) {
                $errors['logo.image'] = 'Imagem inválida ou inexistente.';
            }
        }
        // Logo próprio do celular: só faz sentido quando o desktop também usa imagem.
        if (!empty($logo['imageMobile']) && $out['logo']['image'] !== null) {
            $out['logo']['imageMobile'] = $this->media->find($logo['imageMobile'], 'logo');
            if ($out['logo']['imageMobile'] === null) {
                $errors['logo.imageMobile'] = 'Imagem inválida ou inexistente.';
            }
        }
        if ($on['logo'] && $out['logo']['image'] === null && $out['logo']['text'] === '') {
            $errors['logo.text'] = 'Informe o texto do logotipo ou envie uma imagem.';
        }
        if ($on['logo'] && $out['logo']['image'] !== null && $out['logo']['alt'] === '') {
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
            if ($on['nav'] && $label === '') {
                $errors["nav.{$i}.label"] = 'Texto obrigatório.';
            }
            if ($on['nav'] && $href === null) {
                $errors["nav.{$i}.href"] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
            $out['nav'][] = ['label' => $label, 'href' => $href ?? '#'];
        }

        // Busca
        $search = is_array($in['search'] ?? null) ? $in['search'] : $d['search'];
        $action = safe_href($search['action'] ?? '');
        $out['search'] = [
            'placeholder' => clean_text($search['placeholder'] ?? '', $L['placeholderMax']),
            'action'      => $action ?? $d['search']['action'],
        ];
        if ($on['search']) {
            if ($out['search']['placeholder'] === '') {
                $errors['search.placeholder'] = 'Texto obrigatório (também é lido por leitores de tela).';
            }
            if ($action === null || str_starts_with($action, '#')) {
                $errors['search.action'] = 'Destino inválido. Use uma página, ex.: /search';
            }
        }

        $out['social'] = SocialIcons::normalize($in['social'] ?? null, 'social', $this->media, $errors);

        // Telefone
        $phone = is_array($in['phone'] ?? null) ? $in['phone'] : $d['phone'];
        $number = preg_replace('/[^0-9+]/', '', (string) ($phone['number'] ?? '')) ?? '';
        $out['phone'] = [
            'label'   => clean_text($phone['label'] ?? '', $L['labelMax']),
            'number'  => $number,
            'model'   => in_array($phone['model'] ?? '', self::PHONE_MODELS, true) ? $phone['model'] : $d['phone']['model'],
            'caption' => clean_text($phone['caption'] ?? $d['phone']['caption'], $L['captionMax']),
        ];
        if ($on['phone'] && $out['phone']['model'] === 'caption' && $out['phone']['caption'] === '') {
            $errors['phone.caption'] = 'Escreva a chamada (ex.: Call us now).';
        }
        if ($on['phone']) {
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
            'label'   => clean_text($cta['label'] ?? '', $L['labelMax']),
            'href'    => $ctaHref ?? '#',
        ];
        if ($on['cta']) {
            if ($out['cta']['label'] === '') {
                $errors['cta.label'] = 'Texto obrigatório.';
            }
            if ($ctaHref === null) {
                $errors['cta.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }

        // Conteúdo salvo antes do sistema de cores da marca: cores de botão iguais às do
        // logo viram "Automático" (mesmo visual; daqui em diante acompanham o logo).
        if (!isset($in['brandColors'])) {
            $palette = $out['logo']['image']['palette'] ?? null;
            $out['navStyle'] = BrandColors::adoptStyle($out['navStyle'], $palette);
            $out['ctaStyle'] = BrandColors::adoptStyle($out['ctaStyle'], $palette);
        }
        $out['brandColors'] = true;

        return [$out, $errors];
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

    /** Mobile das Bordas do Menu: cantos e borda (Normal); só as chaves presentes. */
    private static function navStyleMobile(mixed $in, array &$errors): array
    {
        $in = is_array($in) ? $in : [];
        $out = [];
        if (isset($in['radius'])) {
            $out['radius'] = max(0, min(ButtonStyle::RADIUS_MAX, (int) $in['radius']));
        }
        $border = $in['normal']['border'] ?? null;
        if (is_array($border)) {
            $n = ButtonStyle::normalize(['normal' => ['border' => $border]], 'navStyle.mobile', 6, $errors);
            $out['normal'] = ['border' => $n['normal']['border']];
        }
        return $out;
    }
}
