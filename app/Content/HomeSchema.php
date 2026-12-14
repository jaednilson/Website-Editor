<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Página Home: sequência de blocos de 100vh (altura visível abaixo do header).
 * Bloco 1: banner principal (título h1, subtítulo, botão e fundo).
 * Próximos blocos entram como novas chaves ao lado de 'banner'.
 */
final class HomeSchema
{
    public const LIMITS = [
        'seoTitleMax'       => 70,
        'seoDescriptionMax' => 170,
        'titleMax'        => 120,
        'subtitleMax'     => 240,
        'labelMax'        => 40,
        'overlayMin'      => 0,   // película sobre a imagem: 0% (imagem pura) a 100% (só a cor)
        'overlayMax'      => 100,
        'titleSizeMin'    => 28,
        'titleSizeMax'    => 88,
        'subtitleSizeMin' => 14,
        'subtitleSizeMax' => 32,
        'contentWidthMin' => 320,
        'contentWidthMax' => 1200,
        // botão do banner (mesmo componente de estilo dos botões do header)
        'btnFontMin'      => ButtonStyle::FONT_MIN,
        'btnFontMax'      => ButtonStyle::FONT_MAX,
        'btnWidthMin'     => ButtonStyle::WIDTH_MIN,
        'btnWidthMax'     => ButtonStyle::WIDTH_MAX,
        'downModels'     => BannerDown::MODELS,
        'downAnimations' => BannerDown::ANIMATIONS,
        'downSizeMin'    => BannerDown::SIZE_MIN,
        'downSizeMax'    => BannerDown::SIZE_MAX,
        'sliderMax'     => BannerSlider::MAX_SLIDES,
        'sliderTextMax' => BannerSlider::TEXT_MAX,
        'sliderPreset'  => BannerSlider::PRESET,
        'sliderArrowModels' => BannerSlider::ARROW_MODELS,
        'sliderArrowAnimations' => BannerSlider::ARROW_ANIMATIONS,
        'sliderBulletAnimations' => BannerSlider::BULLET_ANIMATIONS,
        'sliderTransitions' => BannerSlider::TRANSITIONS,
        'sliderArrowSizeMin' => BannerSlider::ARROW_SIZE_MIN,
        'sliderArrowSizeMax' => BannerSlider::ARROW_SIZE_MAX,
        'sliderIntervalMin' => BannerSlider::INTERVAL_MIN,
        'sliderBulletSizeMin' => BannerSlider::BULLET_SIZE_MIN,
        'sliderBulletSizeMax' => BannerSlider::BULLET_SIZE_MAX,
        'sliderIntervalMax' => BannerSlider::INTERVAL_MAX,
        'sliderUploadPreset' => MediaLibrary::BANNER_SLIDE_MEDIA,
        'sliderVideo'   => [
            'preset' => MediaLibrary::BANNER_VIDEO,
            'types' => MediaLibrary::VIDEO_TYPES,
        ],
        // bloco 2 — serviços
        'servicesTitleMax'    => 100,
        'servicesSubtitleMax' => 240,
        'servicesTitleSizeMin' => 24,
        'servicesTitleSizeMax' => 64,
        'itemsMax'        => 8,
        'itemTitleMax'    => 60,
        'itemTextMax'     => 220,
        'linkLabelMax'    => 30,
        'cardRadiusMax'   => 32,
        // Cards Parallax (Serviços): imagem de fundo que sobe ao passar o mouse, texto revelado
        'parallaxMax'        => 8,
        'parallaxTitleMax'   => 60,
        'parallaxTextMax'    => 220,
        'parallaxLabelMax'   => 30,
        'parallaxHeightMin'  => 260,
        'parallaxHeightMax'  => 560,
        'icons'           => self::ICONS,   // seletor de ícones do editor
        'columns'         => self::COLUMNS,
        // bloco 3 — sobre a empresa
        'aboutTitleMax'      => 100,
        'aboutTextMax'       => 700,
        'aboutTitleSizeMin'  => 24,
        'aboutTitleSizeMax'  => 64,
        'aboutTextSizeMin'   => 14,
        'aboutTextSizeMax'   => 24,
        'statsMax'           => 4,
        'statValueMax'       => 10,
        'statLabelMax'       => 40,
        'imageAltMax'        => 160,
        'imageRadiusMax'     => 40,
        // bloco 4 — projetos
        'projectsMax'        => 9,
        'projectTitleMax'    => 60,
        'projectCaptionMax'  => 60,
        // bloco 5 — depoimentos
        'testimonialsMax'    => 6,
        'quoteMax'           => 400,
        'personMax'          => 60,
        'personRoleMax'      => 60,
        'testimonialPlaceholder' => self::TESTIMONIAL_PLACEHOLDER, // o editor avisa enquanto existir
    ];

    /** Texto inicial dos depoimentos de modelo (o editor avisa enquanto ele existir). */
    public const TESTIMONIAL_PLACEHOLDER = 'Replace with a real client review';

    /** CSS personalizado do bloco de depoimentos. */
    public const TESTIMONIALS_SCOPES = [
        'testimonials' => '.home-testimonials',
        'title'        => '.home-testimonials .home-testimonials__title',
        'subtitle'     => '.home-testimonials .home-testimonials__subtitle',
        'item'         => '.home-testimonials .home-testimonials__card',
    ];

    /** CSS personalizado do bloco de projetos. */
    public const PROJECTS_SCOPES = [
        'projects' => '.home-projects',
        'title'    => '.home-projects .home-projects__title',
        'subtitle' => '.home-projects .home-projects__subtitle',
        'item'     => '.home-projects .home-projects__item',
        'button'   => '.home-projects .home-projects__btn',
    ];

    /** CSS personalizado do bloco "Sobre". */
    public const ABOUT_SCOPES = [
        'about'  => '.home-about',
        'title'  => '.home-about .home-about__title',
        'text'   => '.home-about .home-about__text',
        'stats'  => '.home-about .home-about__stats',
        'button' => '.home-about .home-about__btn',
        'image'  => '.home-about .home-about__media',
    ];

    /**
     * Ícones dos cards de serviço: SVG embutido (traço 24×24), sem requisição extra.
     * O editor recebe esta lista para o seletor de ícones.
     */
    public const ICONS = [
        'home'     => 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
        'building' => 'M4 21V5l8-3 8 3v16M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4',
        'tools'    => 'M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
        'roof'     => 'M2 12l10-8 10 8M5 10v10h14V10M9 20v-5h6v5',
        'paint'    => 'M4 4h14v5H4zM18 6.5h2V12h-8v3M11 15h2v6h-2z',
        'hammer'   => 'M14 6l4 4M3 21l9-9M12 4l6 6-3 3-6-6z',
        'ruler'    => 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
        'shield'   => 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
        'truck'    => 'M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
        'leaf'     => 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7',
    ];

    public const COLUMNS = [2, 3, 4];

    /** Modelos dos Cards de serviço (Serviços › Cards › Modelos; classe home-services--cards-<modelo>). */
    public const CARD_MODELS = ['classic', 'side', 'centered', 'topline', 'outline'];

    /** Modelos dos Cards Parallax (Serviços › Cards Parallax › Modelos; classe home-services__px--<modelo>). */
    public const PARALLAX_MODELS = ['rise', 'open', 'zoom', 'slide', 'frame', 'lift', 'glass', 'accent'];

    /** Blocos da home, na ordem padrão (ordem e liga/desliga em PageBlocks). */
    public const BLOCKS = ['banner', 'services', 'about', 'projects', 'testimonials'];

    /** CSS personalizado do bloco de serviços. */
    public const SERVICES_SCOPES = [
        'services' => '.home-services',
        'title'    => '.home-services .home-services__title',
        'subtitle' => '.home-services .home-services__subtitle',
        'card'     => '.home-services .home-services__card',
        'parallax' => '.home-services .home-services__px-card',
    ];

    public const ALIGN = ['left', 'center', 'right'];
    /** Espessuras da letra disponíveis: as que o site baixa de cada fonte (FontLibrary::VARIANTS). */
    public const WEIGHTS = [400, 600, 700, 800];
    /** Aspecto da imagem solta (Banner e Sobre): '' = original (a proporção da própria foto). */
    public const ASPECTS = ['' => null, '1:1' => 1.0, '3:4' => 3 / 4, '9:16' => 9 / 16, '16:9' => 16 / 9];
    public const VALIGN = ['top', 'center', 'bottom'];
    /** Ponto de foco da imagem de fundo (object-position). */
    public const FOCUS = [
        'left top', 'center top', 'right top',
        'left center', 'center center', 'right center',
        'left bottom', 'center bottom', 'right bottom',
    ];

    /**
     * Foco válido: uma das palavras de self::FOCUS ou "X% Y%" (0–100, Posicionamento da imagem do editor).
     * Devolve o valor normalizado ou null.
     */
    /**
     * Componente "Título" / "Subtítulo" (texto de bloco) — o mesmo para todo bloco que tiver um
     * (hoje: Banner › Título e Subtítulo; Sobre › Título e Texto; regra do usuário, 2026-12-08).
     * Normaliza <field>Size (limites do bloco), <field>Weight (self::WEIGHTS) e <field>Width (10–100, 50 = como é).
     * Mobile (2026-12-12): <field>SizeMobile, <field>WeightMobile e <field>WidthMobile; null = segue o Desktop
     * (no tamanho: diminui sozinho como antes; com valor, o celular usa exatamente aquele tamanho).
     * O próprio texto (<field>) fica com cada bloco (limite de caracteres e obrigatoriedade próprios).
     * Editor: frontend/editor/panels/home/textElement.js.
     */
    public static function textElement(array $in, string $field, array $d, int $sizeMin, int $sizeMax): array
    {
        $num = static fn ($v, int $min, int $max, int $def): int => is_numeric($v) ? max($min, min($max, (int) $v)) : $def;
        $weight = (int) ($in["{$field}Weight"] ?? 0);
        return [
            "{$field}Size"   => $num($in["{$field}Size"] ?? null, $sizeMin, $sizeMax, $d["{$field}Size"]),
            "{$field}Weight" => in_array($weight, self::WEIGHTS, true) ? $weight : $d["{$field}Weight"],
            "{$field}Width"  => $num($in["{$field}Width"] ?? null, 10, 100, $d["{$field}Width"] ?? 50),
            "{$field}SizeMobile"   => is_numeric($in["{$field}SizeMobile"] ?? null) ? max($sizeMin, min($sizeMax, (int) $in["{$field}SizeMobile"])) : null,
            "{$field}WeightMobile" => in_array((int) ($in["{$field}WeightMobile"] ?? 0), self::WEIGHTS, true) ? (int) $in["{$field}WeightMobile"] : null,
            "{$field}WidthMobile"  => is_numeric($in["{$field}WidthMobile"] ?? null) ? max(10, min(100, (int) $in["{$field}WidthMobile"])) : null,
        ];
    }

    /**
     * Versão Mobile do componente de texto no site: variáveis --<var>-m-size/-m-weight/-m-f e as classes
     * <cls>-m-size/-m-weight/-m-width (só do que o Mobile mudou). CSS: fim de frontend/site/components/home.css.
     * @return array{0: string, 1: string} [estilo (começa com ";"), classes (começam com " ")]
     */
    public static function textElementMobile(array $data, string $field, string $var, string $cls): array
    {
        $style = '';
        $classes = '';
        if (($data["{$field}SizeMobile"] ?? null) !== null) {
            $style .= ";--{$var}-m-size:" . (int) $data["{$field}SizeMobile"] . 'px';
            $classes .= " {$cls}-m-size";
        }
        if (($data["{$field}WeightMobile"] ?? null) !== null) {
            $style .= ";--{$var}-m-weight:" . (int) $data["{$field}WeightMobile"];
            $classes .= " {$cls}-m-weight";
        }
        if (($data["{$field}WidthMobile"] ?? null) !== null) {
            $style .= ";--{$var}-m-f:" . round(((int) $data["{$field}WidthMobile"]) / 50, 2);
            $classes .= " {$cls}-m-width";
        }
        return [$style, $classes];
    }

    /**
     * Componente "Imagem" (imagem SOLTA, posicionada pelas grades) — o mesmo para todo bloco que tiver uma
     * (hoje: Banner e Sobre; regra do usuário, 2026-12-08). Normaliza os ajustes comuns:
     * Visibilidade no celular, Tamanho, Aspecto e Posição (x/y em % e encaixe ax/ay opcional), mais os do Mobile.
     * O arquivo (image), o texto alternativo e o liga/desliga (imageVisible) ficam com cada bloco (preset próprio).
     * Editor: frontend/editor/panels/home/floatImage.js · site: $floatImage em templates/components/home.php.
     * @param array{imagePosition: array{x:int,y:int}, imageMobile?: bool} $d padrões do bloco
     */
    public static function floatImage(array $in, array $d): array
    {
        $num = static fn ($v, int $min, int $max, int $def): int => is_numeric($v) ? max($min, min($max, (int) $v)) : $def;
        $p = is_array($in['imagePosition'] ?? null) ? $in['imagePosition'] : [];
        $out = [
            'imageMobile' => (bool) ($in['imageMobile'] ?? ($d['imageMobile'] ?? true)),
            'imageScale'  => $num($in['imageScale'] ?? null, 10, 200, 100),
            'imageAspect' => array_key_exists((string) ($in['imageAspect'] ?? ''), self::ASPECTS) ? (string) ($in['imageAspect'] ?? '') : '',
            'imagePosition' => [
                'x' => $num($p['x'] ?? null, 0, 100, $d['imagePosition']['x']),
                'y' => $num($p['y'] ?? null, 0, 100, $d['imagePosition']['y']),
            ],
        ];
        foreach (['ax', 'ay'] as $k) {
            if (in_array($p[$k] ?? null, ['start', 'center', 'end'], true)) {
                $out['imagePosition'][$k] = $p[$k];
            }
        }
        return $out + self::imageMobile($in, $out); // Mobile independente do Desktop
    }

    /**
     * Imagem solta (Banner e Sobre): Posição, Tamanho e Aspecto do Mobile, independentes do Desktop.
     * Sem valor salvo, começam iguais aos do Desktop (depois, cada dispositivo muda só o seu).
     */
    public static function imageMobile(array $in, array $out): array
    {
        $p = is_array($in['imagePositionMobile'] ?? null) ? $in['imagePositionMobile'] : null;
        $pos = $out['imagePosition'];
        if ($p !== null) {
            $num = static fn ($v, int $def): int => is_numeric($v) ? max(0, min(100, (int) $v)) : $def;
            $pos = ['x' => $num($p['x'] ?? null, $pos['x']), 'y' => $num($p['y'] ?? null, $pos['y'])];
            foreach (['ax', 'ay'] as $k) {
                if (in_array($p[$k] ?? null, ['start', 'center', 'end'], true)) {
                    $pos[$k] = $p[$k];
                }
            }
        }
        $scale = is_numeric($in['imageScaleMobile'] ?? null) ? max(10, min(200, (int) $in['imageScaleMobile'])) : $out['imageScale'];
        $aspect = array_key_exists('imageAspectMobile', $in) && array_key_exists((string) $in['imageAspectMobile'], self::ASPECTS)
            ? (string) $in['imageAspectMobile'] : $out['imageAspect'];
        return ['imagePositionMobile' => $pos, 'imageScaleMobile' => $scale, 'imageAspectMobile' => $aspect];
    }

    public static function focus(mixed $v): ?string
    {
        if (!is_string($v)) {
            return null;
        }
        if (in_array($v, self::FOCUS, true)) {
            return $v;
        }
        if (preg_match('/^(\d{1,3})% (\d{1,3})%$/', $v, $m) && (int) $m[1] <= 100 && (int) $m[2] <= 100) {
            return (int) $m[1] . '% ' . (int) $m[2] . '%';
        }
        return null;
    }

    /** CSS personalizado do banner: seletor de cada escopo. */
    public const SCOPES = [
        'banner'   => '.site-banner',
        'slider'   => '.site-banner .site-banner__slider',
        'title'    => '.site-banner .site-banner__title',
        'subtitle' => '.site-banner .site-banner__subtitle',
        'button'   => '.site-banner .site-banner__btn',
        'image'    => '.site-banner .site-banner__image-wrap', // Imagem do Banner › Estilo › CSS
        'down'     => '.site-banner .site-banner__down',       // Scrow Down › Estilo › CSS
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public static function defaults(): array
    {
        return [
            'blocks' => PageBlocks::defaults(self::BLOCKS),
            // SEO da Home (Banner › SEO): título e descrição no Google e na aba do navegador
            'seo' => [
                'title'       => 'Advantage Construction Group',
                'description' => 'Advantage Construction Group — construction services you can trust.',
            ],
            'banner' => [
                'background' => [
                    'color'   => '#0f2a44',
                    'image'   => null,
                    'imageMobile' => null,
                    'overlay' => 55,
                    'focus'   => 'center center',
                    'focusMobile' => null,
                ],
                'image' => null,
                'imageVisible' => false,
                'imageAlt' => '',
                'imageMobile' => true, // Imagem › Mobile: exibir no celular
                'imagePosition' => ['x' => 78, 'y' => 50],
                'imageScale'    => 100, // Personalizar tamanho (%): 100 = tamanho real da imagem
                'imageAspect'   => '',  // Aspecto (self::ASPECTS): '' = original
                'title'           => 'Building with quality, safety and trust',
                'subtitle'        => 'Residential and commercial construction delivered on time and on budget.',
                'subtitleVisible' => true,
                'button'          => ['visible' => true, 'label' => 'Get a Free Estimate', 'href' => '/contact'],
                'buttonStyle'     => ButtonStyle::defaults(8),
                'down'            => BannerDown::DEFAULTS,
                'slider'          => BannerSlider::DEFAULTS,
                'titleSize'       => 56,
                'titleWeight'     => 800, // espessura da letra (self::WEIGHTS)
                // Largura da área do título (Container › Personalização de container), em %:
                // 50 = como é hoje (a largura do conteúdo); 100 = o dobro; 10 = um quinto.
                'titleWidth'      => 50,
                'subtitleSize'    => 20,
                'subtitleWeight'  => 400, // espessura da letra (self::WEIGHTS)
                'subtitleWidth'   => 50,  // largura da área do subtítulo (como titleWidth)
                'align'           => 'left',
                'valign'          => 'center',
                'contentWidth'    => 720,
                'css'             => array_fill_keys(array_keys(self::SCOPES), ''),
            ],
            'services' => [
                'background'      => '#f3f5f8',
                'title'           => 'Our Services',
                'subtitle'        => 'From new construction to remodeling, one team from planning to delivery.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'columns'         => 3,
                'linkLabel'       => 'Learn more',
                'cardsVisible'    => true,
                'cardModel'       => 'classic',
                // Cards Parallax: desligado; sem "items" salvos, nascem dos Cards de serviço (ver normalizeParallax)
                'parallaxVisible' => false,
                'parallax'        => ['model' => 'rise', 'columns' => 4, 'height' => 350, 'radius' => 0],
                'items'           => [
                    ['icon' => 'home', 'title' => 'Residential Construction', 'text' => 'Custom homes and additions built with quality materials and clear timelines.', 'href' => '/services'],
                    ['icon' => 'building', 'title' => 'Commercial Construction', 'text' => 'Offices, retail and light industrial projects delivered on schedule.', 'href' => '/services'],
                    ['icon' => 'tools', 'title' => 'Remodeling & Renovation', 'text' => 'Kitchens, bathrooms and full renovations that add value to your property.', 'href' => '/services'],
                ],
                'card' => [
                    'bg'     => '', // '' = automático (branco em fundo claro)
                    'radius' => 12,
                    'shadow' => true,
                ],
                'css' => array_fill_keys(array_keys(self::SERVICES_SCOPES), ''),
                'blockName' => '#services', // Config do bloco › Nome do bloco (2026-12-13), como o Sobre
            ],
            'about' => [
                'background'   => '#ffffff',
                'title'        => 'About Advantage Construction Group',
                'text'         => 'We are a full-service construction company focused on quality workmanship, clear communication and finishing every project on time. From the first estimate to the final walkthrough, one dedicated team takes care of your project.',
                'titleSize'    => 40,
                // Padrão do Banner (2026-12-07): espessura da letra (self::WEIGHTS), largura da área (50 = como é)
                // e tamanho do texto; imageScale = tamanho da imagem na coluna (100 = como é).
                'titleWeight'  => 800,
                'titleWidth'   => 50,
                'textWeight'   => 400,
                'textWidth'    => 50,
                'textSize'     => 17,
                'imageScale'   => 100,   // Personalizar tamanho (%): 100 = tamanho real (como a Imagem do Banner)
                'imageAspect'  => '',    // Aspecto (self::ASPECTS): '' = original
                'imagePosition' => ['x' => 78, 'y' => 50], // Sobre clone do Banner: imagem solta, posição pelas grades
                'imageMobile'  => true,  // Imagem › Mobile: exibir no celular
                'textVisible'  => true,  // Elementos › Texto: liga/desliga (como o Subtítulo do Banner)
                'statsVisible' => true,
                'stats'        => [
                    ['value' => '15+', 'label' => 'Years of experience'],
                    ['value' => '300+', 'label' => 'Projects delivered'],
                    ['value' => '100%', 'label' => 'Licensed & insured'],
                ],
                'button'       => ['visible' => true, 'label' => 'About us', 'href' => '/about'],
                'buttonStyle'  => ButtonStyle::defaults(8),
                'image'        => null,
                'imageVisible' => true,
                'imageAlt'     => '',
                'imageSide'    => 'right',
                // Imagem de fundo do bloco (Estilo › Imagem de fundo, como no Banner); a cor é 'background'.
                'bg'           => ['image' => null, 'imageMobile' => null, 'focus' => 'center center', 'focusMobile' => null, 'overlay' => 55],
                'imageRadius'  => 16,
                'blockName'    => '#about', // Config do bloco › Nome do bloco (2026-12-12): a âncora do bloco
                'css'          => array_fill_keys(array_keys(self::ABOUT_SCOPES), ''),
            ],
            'projects' => [
                'background'      => '#f3f5f8',
                'title'           => 'Recent Projects',
                'subtitle'        => 'A selection of homes and commercial spaces we have built and renovated.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'columns'         => 3,
                'items'           => [
                    ['image' => null, 'alt' => '', 'title' => 'Modern Family Home', 'caption' => 'Residential · Houston, TX', 'href' => ''],
                    ['image' => null, 'alt' => '', 'title' => 'Downtown Office Fit-out', 'caption' => 'Commercial · Austin, TX', 'href' => ''],
                    ['image' => null, 'alt' => '', 'title' => 'Kitchen Remodel', 'caption' => 'Renovation · Dallas, TX', 'href' => ''],
                ],
                'radius'          => 12,
                'button'          => ['visible' => true, 'label' => 'View all projects', 'href' => '/projects'],
                'buttonStyle'     => ButtonStyle::defaults(8),
                'css'             => array_fill_keys(array_keys(self::PROJECTS_SCOPES), ''),
                'blockName'       => '#projects',
            ],
            'testimonials' => [
                'background'      => '#ffffff',
                'title'           => 'What Our Clients Say',
                'subtitle'        => 'Real feedback from homeowners and businesses we have worked with.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'columns'         => 3,
                'ratingsVisible'  => true,
                'radius'          => 12,
                'items'           => [
                    ['quote' => self::TESTIMONIAL_PLACEHOLDER . ' (with the client\'s permission).', 'name' => 'Client name', 'role' => 'Homeowner · City, TX', 'rating' => 5],
                    ['quote' => self::TESTIMONIAL_PLACEHOLDER . ' (with the client\'s permission).', 'name' => 'Client name', 'role' => 'Business owner · City, TX', 'rating' => 5],
                    ['quote' => self::TESTIMONIAL_PLACEHOLDER . ' (with the client\'s permission).', 'name' => 'Client name', 'role' => 'Homeowner · City, TX', 'rating' => 5],
                ],
                'css'             => array_fill_keys(array_keys(self::TESTIMONIALS_SCOPES), ''),
                'blockName'       => '#testimonials',
            ],
        ];
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        $d = self::defaults()['banner'];
        $L = self::LIMITS;
        $b = is_array($in['banner'] ?? null) ? $in['banner'] : [];
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        // Fundo
        $bg = is_array($b['background'] ?? null) ? $b['background'] : $d['background'];
        $color = hex_color($bg['color'] ?? '');
        if ($color === null) {
            $errors['banner.background.color'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out = [
            'background' => [
                'color'   => $color ?? $d['background']['color'],
                'image'   => null,
                'imageMobile' => null,
                'overlay' => $clamp($bg['overlay'] ?? null, $L['overlayMin'], $L['overlayMax'], $d['background']['overlay']),
                'focus'   => self::focus($bg['focus'] ?? null) ?? $d['background']['focus'],
                'focusMobile' => self::focus($bg['focusMobile'] ?? null),
            ],
            'image' => null,
            'imageVisible' => (bool) ($b['imageVisible'] ?? false),
            'imageAlt' => clean_text($b['imageAlt'] ?? '', $L['imageAltMax']),
        ];
        $image = $this->media->find($b['image'] ?? null, 'banner-image');
        if (!empty($b['image']) && $image === null) $errors['banner.image'] = 'Imagem inválida ou inexistente.';
        $out['image'] = $image;
        // Componente "Imagem" (o mesmo do Sobre): Tamanho, Aspecto, Posição e Mobile
        $out += self::floatImage($b, ['imagePosition' => ['x' => 78, 'y' => 50], 'imageMobile' => true]);
        foreach (['image' => 'banner-bg', 'imageMobile' => 'banner-bg-mobile'] as $field => $preset) {
            if (!empty($bg[$field])) {
                $out['background'][$field] = $this->media->find($bg[$field], $preset);
                if ($out['background'][$field] === null) {
                    $errors["banner.background.{$field}"] = 'Imagem inválida ou inexistente.';
                }
            }
        }

        // Textos
        // Componentes Título/Subtítulo/Texto: só o texto, sem quebras (a quebra no site é automática, pela largura)
        $out['title'] = clean_line($b['title'] ?? $d['title'], $L['titleMax']);
        if ($out['title'] === '') {
            $errors['banner.title'] = 'O título é obrigatório (é o h1 da página, importante para o Google).';
        }
        $out['subtitle'] = clean_line($b['subtitle'] ?? $d['subtitle'], $L['subtitleMax']);
        $out['textColors'] = TextColors::normalize($b, ['title', 'subtitle'], 'banner', $errors);
        $out['subtitleVisible'] = (bool) ($b['subtitleVisible'] ?? $d['subtitleVisible']);
        if ($out['subtitleVisible'] && $out['subtitle'] === '') {
            $errors['banner.subtitle'] = 'Escreva o subtítulo ou desligue-o em Elementos.';
        }

        // Botão
        $btn = is_array($b['button'] ?? null) ? $b['button'] : $d['button'];
        $href = safe_href($btn['href'] ?? '');
        $out['button'] = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', $L['labelMax']),
            'href'    => $href ?? '#',
        ];
        if ($out['button']['visible']) {
            if ($out['button']['label'] === '') {
                $errors['banner.button.label'] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors['banner.button.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        $out['buttonStyle'] = ButtonStyle::normalize($b['buttonStyle'] ?? null, 'banner.buttonStyle', 8, $errors);
        $out['down'] = BannerDown::normalize($b['down'] ?? null, $errors);
        $out['slider'] = BannerSlider::normalize($b['slider'] ?? null, $this->media, $errors);

        // Tamanhos e alinhamento
        // Componentes "Título" e "Subtítulo" (os mesmos do Sobre): tamanho, espessura e largura
        $out += self::textElement($b, 'title', $d, $L['titleSizeMin'], $L['titleSizeMax']);
        $out += self::textElement($b, 'subtitle', $d, $L['subtitleSizeMin'], $L['subtitleSizeMax']);
        $out['align'] = in_array($b['align'] ?? '', self::ALIGN, true) ? $b['align'] : $d['align'];
        $out['valign'] = in_array($b['valign'] ?? '', self::VALIGN, true) ? $b['valign'] : $d['valign'];
        $out['contentWidth'] = $clamp($b['contentWidth'] ?? null, $L['contentWidthMin'], $L['contentWidthMax'], $d['contentWidth']);

        // CSS personalizado (erros com prefixo banner.)
        $cssErrors = [];
        $out['css'] = [];
        foreach (array_keys(self::SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($b['css'][$key] ?? '');
            if ($error !== null) {
                $cssErrors["banner.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        [$services, $servicesErrors] = $this->normalizeServices($in['services'] ?? null);
        [$about, $aboutErrors] = $this->normalizeAbout($in['about'] ?? null);
        [$projects, $projectsErrors] = $this->normalizeProjects($in['projects'] ?? null);
        [$testimonials, $testimonialsErrors] = $this->normalizeTestimonials($in['testimonials'] ?? null);

        // Imagem de fundo dos blocos Serviços, Projetos e Depoimentos (Estilo › Imagem de fundo; App\Content\BlockBg), como o Sobre
        $bgErrors = [];
        $services['bg'] = BlockBg::normalize(is_array($in['services'] ?? null) ? ($in['services']['bg'] ?? null) : null, $this->media, 'services.bg', $bgErrors);
        $projects['bg'] = BlockBg::normalize(is_array($in['projects'] ?? null) ? ($in['projects']['bg'] ?? null) : null, $this->media, 'projects.bg', $bgErrors);
        $testimonials['bg'] = BlockBg::normalize(is_array($in['testimonials'] ?? null) ? ($in['testimonials']['bg'] ?? null) : null, $this->media, 'testimonials.bg', $bgErrors);

        // Nome do bloco (Config ⚙, 2026-12-13): Serviços, Projetos e Depoimentos no padrão do Sobre
        $defaults = self::defaults();
        foreach (['services' => &$services, 'projects' => &$projects, 'testimonials' => &$testimonials] as $block => &$data) {
            $data['blockName'] = self::blockName(is_array($in[$block] ?? null) ? ($in[$block]['blockName'] ?? null) : null, $defaults[$block]['blockName'], $block, $bgErrors);
        }
        unset($data);
        // Dois blocos com o mesmo nome = âncora repetida: o segundo volta ao padrão
        $taken = [];
        foreach (['about' => &$about, 'services' => &$services, 'projects' => &$projects, 'testimonials' => &$testimonials] as $block => &$data) {
            $slug = ltrim($data['blockName'], '#/');
            if (isset($taken[$slug])) {
                $bgErrors["{$block}.blockName"] = "O nome \"{$slug}\" já é de outro bloco. Escolha outro.";
                $data['blockName'] = $defaults[$block]['blockName'];
                $slug = ltrim($data['blockName'], '#/');
            }
            $taken[$slug] = true;
        }
        unset($data);

        // SEO (Banner › SEO)
        $seoIn = is_array($in['seo'] ?? null) ? $in['seo'] : self::defaults()['seo'];
        $seo = [
            'title'       => clean_line($seoIn['title'] ?? '', $L['seoTitleMax']),
            'description' => clean_line($seoIn['description'] ?? '', $L['seoDescriptionMax']),
        ];
        if ($seo['title'] === '') {
            $errors['seo.title'] = 'O título da página é obrigatório (aparece no Google e na aba do navegador).';
        }
        if (mb_strlen($seo['description']) < 50) {
            $errors['seo.description'] = 'Escreva uma descrição de 50 a 170 caracteres (aparece no Google).';
        }

        return [
            ['blocks' => PageBlocks::normalize($in['blocks'] ?? null, self::BLOCKS, $errors), 'seo' => $seo, 'banner' => $out, 'services' => $services, 'about' => $about, 'projects' => $projects, 'testimonials' => $testimonials],
            $errors + $cssErrors + $servicesErrors + $aboutErrors + $projectsErrors + $testimonialsErrors + $bgErrors,
        ];
    }

    /** Bloco 5 — depoimentos. Erros com chaves "testimonials.<campo>". */
    private function normalizeTestimonials(mixed $in): array
    {
        $d = self::defaults()['testimonials'];
        $L = self::LIMITS;
        $t = is_array($in) ? $in : $d;
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        $bg = hex_color($t['background'] ?? '');
        if ($bg === null) {
            $errors['testimonials.background'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out = [
            'background'      => $bg ?? $d['background'],
            'title'           => clean_text($t['title'] ?? $d['title'], $L['servicesTitleMax']),
            'textColors'      => TextColors::normalize($t, ['title', 'subtitle'], 'testimonials', $errors),
            'subtitle'        => clean_text($t['subtitle'] ?? $d['subtitle'], $L['servicesSubtitleMax']),
            'subtitleVisible' => (bool) ($t['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $clamp($t['titleSize'] ?? null, $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($t['headAlign'] ?? '', self::ALIGN, true) ? $t['headAlign'] : $d['headAlign'],
            'columns'         => in_array((int) ($t['columns'] ?? 0), self::COLUMNS, true) ? (int) $t['columns'] : $d['columns'],
            'ratingsVisible'  => (bool) ($t['ratingsVisible'] ?? $d['ratingsVisible']),
            'radius'          => $clamp($t['radius'] ?? null, 0, $L['cardRadiusMax'], $d['radius']),
            'items'           => [],
        ];
        // Componentes "Título" e "Subtítulo" (os mesmos do Banner): espessura, largura, tamanho e Mobile
        BlockText::normalize($t, $out, 'title', $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax']);
        BlockText::normalize($t, $out, 'subtitle', $L['subtitleSizeMin'], $L['subtitleSizeMax']);
        if ($out['title'] === '') {
            $errors['testimonials.title'] = 'O título da seção é obrigatório.';
        }
        if ($out['subtitleVisible'] && $out['subtitle'] === '') {
            $errors['testimonials.subtitle'] = 'Escreva o subtítulo ou desligue-o em Elementos.';
        }

        $items = is_array($t['items'] ?? null) ? array_values($t['items']) : $d['items'];
        if (count($items) > $L['testimonialsMax']) {
            $errors['testimonials.items'] = "Máximo de {$L['testimonialsMax']} depoimentos.";
            $items = array_slice($items, 0, $L['testimonialsMax']);
        }
        foreach ($items as $i => $item) {
            $item = is_array($item) ? $item : [];
            $quote = clean_text($item['quote'] ?? '', $L['quoteMax']);
            $name = clean_text($item['name'] ?? '', $L['personMax']);
            if ($quote === '') {
                $errors["testimonials.items.{$i}.quote"] = 'Escreva o depoimento.';
            }
            if ($name === '') {
                $errors["testimonials.items.{$i}.name"] = 'Nome do cliente obrigatório.';
            }
            $out['items'][] = [
                'quote'  => $quote,
                'name'   => $name,
                'role'   => clean_text($item['role'] ?? '', $L['personRoleMax']),
                'rating' => $clamp($item['rating'] ?? null, 1, 5, 5),
                'textColors' => TextColors::normalize($item, ['quote', 'name', 'role'], "testimonials.items.{$i}", $errors),
            ];
        }

        $out['css'] = [];
        foreach (array_keys(self::TESTIMONIALS_SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($t['css'][$key] ?? '');
            if ($error !== null) {
                $errors["testimonials.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        return [$out, $errors];
    }

    /** CSS personalizado do bloco de depoimentos, inline junto do bloco. */
    public static function testimonialsCss(array $t): string
    {
        $out = '';
        foreach (self::TESTIMONIALS_SCOPES as $key => $selector) {
            if (($t['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $t['css'][$key] . '}';
            }
        }
        return $out;
    }

    /** Iniciais para o avatar (sem foto): primeiro e último nome — "Maria da Silva" => "MS". */
    public static function initials(string $name): string
    {
        $words = array_values(array_filter(preg_split('/\s+/u', trim($name)) ?: []));
        if (!$words) {
            return '?';
        }
        $picked = count($words) > 1 ? [$words[0], $words[count($words) - 1]] : [$words[0]];
        return implode('', array_map(static fn ($w) => mb_strtoupper(mb_substr($w, 0, 1)), $picked));
    }

    /** Bloco 4 — projetos (portfólio). Erros com chaves "projects.<campo>". */
    private function normalizeProjects(mixed $in): array
    {
        $d = self::defaults()['projects'];
        $L = self::LIMITS;
        $p = is_array($in) ? $in : $d;
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        $bg = hex_color($p['background'] ?? '');
        if ($bg === null) {
            $errors['projects.background'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out = [
            'background'      => $bg ?? $d['background'],
            'title'           => clean_text($p['title'] ?? $d['title'], $L['servicesTitleMax']),
            'textColors'      => TextColors::normalize($p, ['title', 'subtitle'], 'projects', $errors),
            'subtitle'        => clean_text($p['subtitle'] ?? $d['subtitle'], $L['servicesSubtitleMax']),
            'subtitleVisible' => (bool) ($p['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $clamp($p['titleSize'] ?? null, $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($p['headAlign'] ?? '', self::ALIGN, true) ? $p['headAlign'] : $d['headAlign'],
            'columns'         => in_array((int) ($p['columns'] ?? 0), self::COLUMNS, true) ? (int) $p['columns'] : $d['columns'],
            'radius'          => $clamp($p['radius'] ?? null, 0, $L['cardRadiusMax'], $d['radius']),
            'items'           => [],
        ];
        // Componentes "Título" e "Subtítulo" (os mesmos do Banner): espessura, largura, tamanho e Mobile
        BlockText::normalize($p, $out, 'title', $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax']);
        BlockText::normalize($p, $out, 'subtitle', $L['subtitleSizeMin'], $L['subtitleSizeMax']);
        if ($out['title'] === '') {
            $errors['projects.title'] = 'O título da seção é obrigatório.';
        }
        if ($out['subtitleVisible'] && $out['subtitle'] === '') {
            $errors['projects.subtitle'] = 'Escreva o subtítulo ou desligue-o em Elementos.';
        }

        $items = is_array($p['items'] ?? null) ? array_values($p['items']) : $d['items'];
        if (count($items) > $L['projectsMax']) {
            $errors['projects.items'] = "Máximo de {$L['projectsMax']} projetos.";
            $items = array_slice($items, 0, $L['projectsMax']);
        }
        foreach ($items as $i => $item) {
            $item = is_array($item) ? $item : [];
            $image = null;
            if (!empty($item['image'])) {
                $image = $this->media->find($item['image'], 'project-img');
                if ($image === null) {
                    $errors["projects.items.{$i}.image"] = 'Imagem inválida ou inexistente.';
                }
            }
            $title = clean_text($item['title'] ?? '', $L['projectTitleMax']);
            $alt = clean_text($item['alt'] ?? '', $L['imageAltMax']);
            $rawHref = trim((string) ($item['href'] ?? ''));
            $href = $rawHref === '' ? '' : safe_href($rawHref);
            if ($title === '') {
                $errors["projects.items.{$i}.title"] = 'Nome do projeto obrigatório.';
            }
            if ($image !== null && $alt === '') {
                $errors["projects.items.{$i}.alt"] = 'Descreva a foto (acessibilidade e SEO).';
            }
            if ($href === null) {
                $errors["projects.items.{$i}.href"] = 'Link inválido. Use /pagina, #secao ou https://... (ou deixe vazio).';
            }
            $out['items'][] = [
                'image'   => $image,
                'alt'     => $alt,
                'title'   => $title,
                'textColors' => TextColors::normalize($item, ['title', 'caption'], "projects.items.{$i}", $errors),
                'caption' => clean_text($item['caption'] ?? '', $L['projectCaptionMax']),
                'href'    => $href ?? '',
            ];
        }

        $btn = is_array($p['button'] ?? null) ? $p['button'] : $d['button'];
        $bhref = safe_href($btn['href'] ?? '');
        $out['button'] = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', $L['labelMax']),
            'href'    => $bhref ?? '#',
        ];
        if ($out['button']['visible']) {
            if ($out['button']['label'] === '') {
                $errors['projects.button.label'] = 'Texto obrigatório.';
            }
            if ($bhref === null) {
                $errors['projects.button.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        $out['buttonStyle'] = ButtonStyle::normalize($p['buttonStyle'] ?? null, 'projects.buttonStyle', 8, $errors);

        $out['css'] = [];
        foreach (array_keys(self::PROJECTS_SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($p['css'][$key] ?? '');
            if ($error !== null) {
                $errors["projects.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        return [$out, $errors];
    }

    /** CSS do bloco de projetos (botão + CSS personalizado), inline junto do bloco. */
    public static function projectsCss(array $projects): string
    {
        $out = ButtonStyle::css('.home-projects .home-projects__btn', $projects['buttonStyle'], 'projects-button', 'btn-cmp');
        foreach (self::PROJECTS_SCOPES as $key => $selector) {
            if (($projects['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $projects['css'][$key] . '}';
            }
        }
        return $out;
    }

    /** Ids já usados por outros blocos/áreas da Home: o Nome do bloco não pode repetir. */
    private const RESERVED_ANCHORS = ['banner', 'about', 'services', 'projects', 'testimonials', 'contact', 'site-footer', 'main', 'top'];

    /**
     * Nome do bloco (Config do bloco): gravado como "#nome" (âncora), só letras minúsculas, números e hífen
     * (acentos e espaços viram hífen). Vazio = padrão. Nome de outro bloco = erro (âncora repetida).
     */
    private static function blockName(mixed $v, string $default, string $block, array &$errors): string
    {
        $raw = is_string($v) ? trim($v) : '';
        // Sem acento (á → a, ç → c...): mapa próprio, porque o iconv do Windows translitera mal ("ó" → "'o")
        $ascii = strtr(mb_strtolower($raw), [
            'á' => 'a', 'à' => 'a', 'â' => 'a', 'ã' => 'a', 'ä' => 'a', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
            'í' => 'i', 'ì' => 'i', 'î' => 'i', 'ï' => 'i', 'ó' => 'o', 'ò' => 'o', 'ô' => 'o', 'õ' => 'o', 'ö' => 'o',
            'ú' => 'u', 'ù' => 'u', 'û' => 'u', 'ü' => 'u', 'ç' => 'c', 'ñ' => 'n',
        ]);
        $slug = trim((string) preg_replace('/[^a-z0-9]+/', '-', $ascii), '-');
        if ($slug === '') {
            return $default;
        }
        if ($slug !== $block && in_array($slug, self::RESERVED_ANCHORS, true)) { // o próprio id do bloco = o padrão
            $errors["{$block}.blockName"] = "O nome \"{$slug}\" já é de outro bloco. Escolha outro.";
            return $default;
        }
        return '#' . mb_substr($slug, 0, 60);
    }

    /** Nome de exibição do bloco: o Nome do bloco (Config ⚙) sem o "#"; sem nome próprio, o nome fixo (mesma regra do editor). */
    public static function displayName(array $data, string $block, string $fallback): string
    {
        // 2026-12-14: sempre o Nome do bloco (ou o id), com a primeira maiúscula; $fallback só sem blockName
        if (!array_key_exists('blockName', (array) ($data[$block] ?? []))) {
            return $fallback;
        }
        return BlockName::displayName($data, $block, $fallback);
    }

    /** Âncora (id da <section>) de um bloco da Home: o Nome do bloco, quando ele tem um (Sobre, Serviços, Projetos, Depoimentos); senão, o id do bloco. */
    public static function anchor(array $data, string $block): string
    {
        $name = $data[$block]['blockName'] ?? '';
        return is_string($name) && $name !== '' ? ltrim($name, '#/') : $block; // "/nome" = gravado antes do "#"
    }

    /** Bloco 3 — sobre a empresa. Erros com chaves "about.<campo>". */
    private function normalizeAbout(mixed $in): array
    {
        $d = self::defaults()['about'];
        $L = self::LIMITS;
        $a = is_array($in) ? $in : $d;
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        $bg = hex_color($a['background'] ?? '');
        if ($bg === null) {
            $errors['about.background'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out = [
            'background'   => $bg ?? $d['background'],
            // Config do bloco (aba ⚙) › Nome do bloco: a âncora do bloco no site ("#sobre" → <section id="sobre">, /#sobre)
            'blockName'    => self::blockName($a['blockName'] ?? null, $d['blockName'], 'about', $errors),
            'title'        => clean_line($a['title'] ?? $d['title'], $L['aboutTitleMax']), // componentes Título e Texto: sem quebras
            'text'         => clean_line($a['text'] ?? $d['text'], $L['aboutTextMax']),
            'textColors'   => TextColors::normalize($a, ['title', 'text'], 'about', $errors),
        ] + self::textElement($a, 'title', $d, $L['aboutTitleSizeMin'], $L['aboutTitleSizeMax'])
          + self::textElement($a, 'text', $d, $L['aboutTextSizeMin'], $L['aboutTextSizeMax']) + [ // componentes "Título" e "Subtítulo" (os mesmos do Banner; o subtítulo fica em text)
            'textVisible'  => (bool) ($a['textVisible'] ?? $d['textVisible']),
            'statsVisible' => (bool) ($a['statsVisible'] ?? $d['statsVisible']),
            'stats'        => [],
        ];
        if ($out['title'] === '') {
            $errors['about.title'] = 'O título é obrigatório.';
        }
        if ($out['text'] === '') {
            $errors['about.text'] = 'Escreva o subtítulo sobre a empresa.';
        }

        $stats = is_array($a['stats'] ?? null) ? array_values($a['stats']) : $d['stats'];
        if (count($stats) > $L['statsMax']) {
            $errors['about.stats'] = "Máximo de {$L['statsMax']} números.";
            $stats = array_slice($stats, 0, $L['statsMax']);
        }
        foreach ($stats as $i => $st) {
            $st = is_array($st) ? $st : [];
            $value = clean_text($st['value'] ?? '', $L['statValueMax']);
            $label = clean_text($st['label'] ?? '', $L['statLabelMax']);
            if ($out['statsVisible'] && ($value === '' || $label === '')) {
                $errors["about.stats.{$i}"] = 'Preencha o número e a descrição.';
            }
            $out['stats'][] = [
                'value' => $value, 'label' => $label,
                'textColors' => TextColors::normalize($st, ['value', 'label'], "about.stats.{$i}", $errors),
            ];
        }

        $btn = is_array($a['button'] ?? null) ? $a['button'] : $d['button'];
        $href = safe_href($btn['href'] ?? '');
        $out['button'] = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', $L['labelMax']),
            'href'    => $href ?? '#',
        ];
        if ($out['button']['visible']) {
            if ($out['button']['label'] === '') {
                $errors['about.button.label'] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors['about.button.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        $out['buttonStyle'] = ButtonStyle::normalize($a['buttonStyle'] ?? null, 'about.buttonStyle', 8, $errors);

        // Imagem
        $out['image'] = null;
        if (!empty($a['image'])) {
            $out['image'] = $this->media->find($a['image'], 'block-image') ?? $this->media->find($a['image'], 'about-img');
            if ($out['image'] === null) {
                $errors['about.image'] = 'Imagem inválida ou inexistente.';
            }
        }
        $out['imageVisible'] = (bool) ($a['imageVisible'] ?? $d['imageVisible']);
        // Componente "Imagem" (o mesmo do Banner): Tamanho, Aspecto, Posição e Mobile
        $out += self::floatImage($a, $d);
        $out['imageAlt'] = clean_text($a['imageAlt'] ?? '', $L['imageAltMax']);
        if ($out['image'] !== null && $out['imageVisible'] && $out['imageAlt'] === '') {
            $errors['about.imageAlt'] = 'Descreva a imagem (acessibilidade e SEO).';
        }
        $out['imageSide'] = in_array($a['imageSide'] ?? '', ['left', 'right'], true) ? $a['imageSide'] : $d['imageSide'];
        $out['imageRadius'] = $clamp($a['imageRadius'] ?? null, 0, $L['imageRadiusMax'], $d['imageRadius']);
        $bgIn = is_array($a['bg'] ?? null) ? $a['bg'] : [];
        $out['bg'] = [
            'image'       => null,
            'imageMobile' => null,
            'focus'       => self::focus($bgIn['focus'] ?? null) ?? 'center center',
            'focusMobile' => self::focus($bgIn['focusMobile'] ?? null),
            'overlay'     => $clamp($bgIn['overlay'] ?? null, $L['overlayMin'], $L['overlayMax'], $d['bg']['overlay']),
        ];
        foreach (['image' => 'block-bg', 'imageMobile' => 'block-bg-mobile'] as $field => $preset) {
            if (!empty($bgIn[$field])) {
                $out['bg'][$field] = $this->media->find($bgIn[$field], $preset);
                if ($out['bg'][$field] === null) {
                    $errors["about.bg.{$field}"] = 'Imagem inválida ou inexistente.';
                }
            }
        }

        $out['css'] = [];
        foreach (array_keys(self::ABOUT_SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($a['css'][$key] ?? '');
            if ($error !== null) {
                $errors["about.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        return [$out, $errors];
    }

    /** CSS do bloco "Sobre" (botão + CSS personalizado), inline junto do bloco. */
    public static function aboutCss(array $about): string
    {
        $out = ButtonStyle::css('.home-about .home-about__btn', $about['buttonStyle'], 'about-button', 'btn-cmp');
        foreach (self::ABOUT_SCOPES as $key => $selector) {
            if (($about['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $about['css'][$key] . '}';
            }
        }
        return $out;
    }

    /** Bloco 2 — serviços. Erros com chaves "services.<campo>". */
    private function normalizeServices(mixed $in): array
    {
        $d = self::defaults()['services'];
        $L = self::LIMITS;
        $s = is_array($in) ? $in : $d;
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        $bg = hex_color($s['background'] ?? '');
        if ($bg === null) {
            $errors['services.background'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out = [
            'background'      => $bg ?? $d['background'],
            'title'           => clean_text($s['title'] ?? $d['title'], $L['servicesTitleMax']),
            'textColors'      => TextColors::normalize($s, ['title', 'subtitle'], 'services', $errors),
            'subtitle'        => clean_text($s['subtitle'] ?? $d['subtitle'], $L['servicesSubtitleMax']),
            'subtitleVisible' => (bool) ($s['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $clamp($s['titleSize'] ?? null, $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($s['headAlign'] ?? '', self::ALIGN, true) ? $s['headAlign'] : $d['headAlign'],
            'columns'         => in_array((int) ($s['columns'] ?? 0), self::COLUMNS, true) ? (int) $s['columns'] : $d['columns'],
            'linkLabel'       => clean_text($s['linkLabel'] ?? $d['linkLabel'], $L['linkLabelMax']),
            'cardsVisible'    => (bool) ($s['cardsVisible'] ?? $d['cardsVisible']),
            'cardModel'       => in_array($s['cardModel'] ?? '', self::CARD_MODELS, true) ? $s['cardModel'] : $d['cardModel'],
            'items'           => [],
        ];
        // Componentes "Título" e "Subtítulo" (os mesmos do Banner): espessura, largura, tamanho e Mobile
        BlockText::normalize($s, $out, 'title', $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax']);
        BlockText::normalize($s, $out, 'subtitle', $L['subtitleSizeMin'], $L['subtitleSizeMax']);
        if ($out['title'] === '') {
            $errors['services.title'] = 'O título da seção é obrigatório.';
        }
        if ($out['subtitleVisible'] && $out['subtitle'] === '') {
            $errors['services.subtitle'] = 'Escreva o subtítulo ou desligue-o em Elementos.';
        }

        $items = is_array($s['items'] ?? null) ? array_values($s['items']) : $d['items'];
        if (count($items) > $L['itemsMax']) {
            $errors['services.items'] = "Máximo de {$L['itemsMax']} cards.";
            $items = array_slice($items, 0, $L['itemsMax']);
        }
        $anyLink = false;
        foreach ($items as $i => $item) {
            $item = is_array($item) ? $item : [];
            $title = clean_text($item['title'] ?? '', $L['itemTitleMax']);
            $rawHref = trim((string) ($item['href'] ?? ''));
            $href = $rawHref === '' ? '' : safe_href($rawHref);
            if ($title === '') {
                $errors["services.items.{$i}.title"] = 'Nome do serviço obrigatório.';
            }
            if ($href === null) {
                $errors["services.items.{$i}.href"] = 'Link inválido. Use /pagina, #secao ou https://... (ou deixe vazio).';
            }
            $anyLink = $anyLink || ($href ?? '') !== '';
            $out['items'][] = [
                'icon'  => isset(self::ICONS[$item['icon'] ?? '']) ? $item['icon'] : 'home',
                'title' => $title,
                'text'  => clean_text($item['text'] ?? '', $L['itemTextMax']),
                'textColors' => TextColors::normalize($item, ['title', 'text'], "services.items.{$i}", $errors),
                'href'  => $href ?? '',
            ];
        }
        if ($anyLink && $out['linkLabel'] === '') {
            $errors['services.linkLabel'] = 'Escreva o texto do link dos cards (ex.: Learn more).';
        }

        $card = is_array($s['card'] ?? null) ? $s['card'] : $d['card'];
        $out['card'] = [
            'bg'     => ButtonStyle::color($card['bg'] ?? '', 'services.card.bg', $errors),
            'radius' => $clamp($card['radius'] ?? null, 0, $L['cardRadiusMax'], $d['card']['radius']),
            'shadow' => (bool) ($card['shadow'] ?? $d['card']['shadow']),
        ];

        $out['parallaxVisible'] = (bool) ($s['parallaxVisible'] ?? $d['parallaxVisible']);
        $out['parallax'] = $this->normalizeParallax($s['parallax'] ?? null, $out, $errors);

        $out['css'] = [];
        foreach (array_keys(self::SERVICES_SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($s['css'][$key] ?? '');
            if ($error !== null) {
                $errors["services.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        return [$out, $errors];
    }

    /**
     * Serviços › Cards Parallax: cards com foto de fundo; só o título aparece e, ao passar o mouse
     * (ou focar pelo teclado), a foto sobe devagar e revela o texto e o botão.
     * Sem "items" salvos, os cards nascem dos 4 primeiros Cards de serviço (título, texto e link).
     */
    private function normalizeParallax(mixed $in, array $services, array &$errors): array
    {
        $d = self::defaults()['services']['parallax'];
        $L = self::LIMITS;
        $p = is_array($in) ? $in : [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));
        $out = [
            'model'   => in_array($p['model'] ?? '', self::PARALLAX_MODELS, true) ? $p['model'] : $d['model'],
            'columns' => in_array((int) ($p['columns'] ?? 0), self::COLUMNS, true) ? (int) $p['columns'] : $d['columns'],
            'height'  => $clamp($p['height'] ?? null, $L['parallaxHeightMin'], $L['parallaxHeightMax'], $d['height']),
            'radius'  => $clamp($p['radius'] ?? null, 0, $L['cardRadiusMax'], $d['radius']),
            'items'   => [],
        ];
        $items = is_array($p['items'] ?? null) ? array_values($p['items']) : array_map(static fn ($it) => [
            'title' => $it['title'], 'text' => $it['text'],
            'button' => ['label' => $it['href'] !== '' ? $services['linkLabel'] : '', 'href' => $it['href']],
        ], array_slice($services['items'], 0, 4));
        if (count($items) > $L['parallaxMax']) {
            $errors['services.parallax.items'] = "Máximo de {$L['parallaxMax']} cards.";
            $items = array_slice($items, 0, $L['parallaxMax']);
        }
        foreach ($items as $i => $item) {
            $item = is_array($item) ? $item : [];
            $key = "services.parallax.items.{$i}";
            $image = null;
            if (!empty($item['image'])) {
                $image = $this->media->find($item['image'], 'parallax-img');
                if ($image === null) {
                    $errors["{$key}.image"] = 'Imagem inválida ou inexistente.';
                }
            }
            $title = clean_text($item['title'] ?? '', $L['parallaxTitleMax']);
            $alt = clean_text($item['alt'] ?? '', $L['imageAltMax']);
            $btn = is_array($item['button'] ?? null) ? $item['button'] : [];
            $label = clean_text($btn['label'] ?? '', $L['parallaxLabelMax']);
            $rawHref = trim((string) ($btn['href'] ?? ''));
            $href = $rawHref === '' ? '' : safe_href($rawHref);
            if ($title === '') {
                $errors["{$key}.title"] = 'Título do card obrigatório.';
            }
            if ($image !== null && $alt === '') {
                $errors["{$key}.alt"] = 'Descreva a foto (acessibilidade e SEO).';
            }
            if ($href === null) {
                $errors["{$key}.button.href"] = 'Link inválido. Use /pagina, #secao ou https://... (ou deixe vazio).';
            } elseif ($href !== '' && $label === '') {
                $errors["{$key}.button.label"] = 'Escreva o texto do botão (ou apague o link).';
            }
            $out['items'][] = [
                'image'  => $image,
                'alt'    => $alt,
                'title'  => $title,
                'text'   => clean_text($item['text'] ?? '', $L['parallaxTextMax']),
                'button' => ['label' => $label, 'href' => $href ?? ''],
            ];
        }
        if ($out['items'] === [] && $services['parallaxVisible']) {
            $errors['services.parallax.items'] = 'Adicione pelo menos um card (ou desligue os Cards Parallax em Elementos).';
        }
        return $out;
    }

    /** CSS personalizado do bloco de serviços, inline junto do bloco. */
    public static function servicesCss(array $services): string
    {
        $out = '';
        foreach (self::SERVICES_SCOPES as $key => $selector) {
            if (($services['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $services['css'][$key] . '}';
            }
        }
        return $out;
    }

    /** CSS gerado do banner (botão + CSS personalizado), inline junto do bloco. */
    public static function css(array $banner): string
    {
        $out = ButtonStyle::css('.site-banner .site-banner__btn', $banner['buttonStyle'], 'banner-button', 'btn-cmp');
        foreach (self::SCOPES as $key => $selector) {
            if (($banner['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $banner['css'][$key] . '}';
            }
        }
        return $out;
    }
}
