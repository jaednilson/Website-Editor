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
        'titleMax'        => 120,
        'subtitleMax'     => 240,
        'labelMax'        => 40,
        'overlayMin'      => 30, // película mínima sobre imagem: garante leitura do texto
        'overlayMax'      => 95,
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
        'icons'           => self::ICONS,   // seletor de ícones do editor
        'columns'         => self::COLUMNS,
        // bloco 3 — sobre a empresa
        'aboutTitleMax'      => 100,
        'aboutTextMax'       => 700,
        'aboutTitleSizeMin'  => 24,
        'aboutTitleSizeMax'  => 64,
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
        // bloco 6 — chamada final + contato
        'contactTitleMax'    => 100,
        'contactTextMax'     => 240,
        'contactTitleSizeMin' => 24,
        'contactTitleSizeMax' => 72,
        'infoMax'            => 4,
        'infoLabelMax'       => 60,
        'infoTypes'          => self::INFO_TYPES,
    ];

    /** Modelos prontos do bloco final (o primeiro é o original). Só mudam o layout: o conteúdo é o mesmo. */
    public const CONTACT_MODELS = ['classic', 'split', 'band', 'card', 'tiles', 'phone'];

    /** Tipos de contato do bloco final (ícone + comportamento do link). */
    public const INFO_TYPES = [
        'phone' => ['name' => 'Telefone', 'icon' => 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6v4.4A17 17 0 0 1 3 4h4.4c0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z'],
        'email' => ['name' => 'E-mail', 'icon' => 'M3 6h18v12H3zM3 7l9 6 9-6'],
        'area'  => ['name' => 'Área de atendimento', 'icon' => 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
        'hours' => ['name' => 'Horário', 'icon' => 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'],
    ];

    /** CSS personalizado do bloco final. */
    public const CONTACT_SCOPES = [
        'contact' => '.home-contact',
        'title'   => '.home-contact .home-contact__title',
        'text'    => '.home-contact .home-contact__text',
        'button'  => '.home-contact .home-contact__btn',
        'info'    => '.home-contact .home-contact__info',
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

    /** CSS personalizado do bloco de serviços. */
    public const SERVICES_SCOPES = [
        'services' => '.home-services',
        'title'    => '.home-services .home-services__title',
        'subtitle' => '.home-services .home-services__subtitle',
        'card'     => '.home-services .home-services__card',
    ];

    public const ALIGN = ['left', 'center', 'right'];
    public const VALIGN = ['top', 'center', 'bottom'];
    /** Ponto de foco da imagem de fundo (object-position). */
    public const FOCUS = [
        'left top', 'center top', 'right top',
        'left center', 'center center', 'right center',
        'left bottom', 'center bottom', 'right bottom',
    ];

    /** CSS personalizado do banner: seletor de cada escopo. */
    public const SCOPES = [
        'banner'   => '.home-banner',
        'title'    => '.home-banner .home-banner__title',
        'subtitle' => '.home-banner .home-banner__subtitle',
        'button'   => '.home-banner .home-banner__btn',
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public static function defaults(): array
    {
        return [
            'banner' => [
                'background' => [
                    'color'   => '#0f2a44',
                    'image'   => null,
                    'overlay' => 55,
                    'focus'   => 'center center',
                ],
                'title'           => 'Building with quality, safety and trust',
                'subtitle'        => 'Residential and commercial construction delivered on time and on budget.',
                'subtitleVisible' => true,
                'button'          => ['visible' => true, 'label' => 'Get a Free Estimate', 'href' => '/contact'],
                'buttonStyle'     => ButtonStyle::defaults(8),
                'titleSize'       => 56,
                'subtitleSize'    => 20,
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
            ],
            'about' => [
                'background'   => '#ffffff',
                'title'        => 'About Advantage Construction Group',
                'text'         => 'We are a full-service construction company focused on quality workmanship, clear communication and finishing every project on time. From the first estimate to the final walkthrough, one dedicated team takes care of your project.',
                'titleSize'    => 40,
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
                'imageRadius'  => 16,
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
            ],
            'contact' => [
                'model'       => 'classic', // ver self::CONTACT_MODELS
                'background'  => '#0f2a44',
                'title'       => 'Ready to start your project?',
                'text'        => 'Tell us about your project and get a free, no-obligation estimate.',
                'textVisible' => true,
                'titleSize'   => 44,
                'align'       => 'center',
                'button'      => ['visible' => true, 'label' => 'Get a Free Estimate', 'href' => '/contact'],
                'buttonStyle' => ButtonStyle::defaults(8),
                'infoVisible' => true,
                'info'        => [
                    ['type' => 'phone', 'label' => '(000) 000-0000', 'value' => '+10000000000'],
                    ['type' => 'email', 'label' => 'info@example.com', 'value' => 'info@example.com'],
                    ['type' => 'area', 'label' => 'Serving Greater Houston, TX', 'value' => ''],
                    ['type' => 'hours', 'label' => 'Mon–Fri · 8am–6pm', 'value' => ''],
                ],
                'css'         => array_fill_keys(array_keys(self::CONTACT_SCOPES), ''),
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
                'overlay' => $clamp($bg['overlay'] ?? null, $L['overlayMin'], $L['overlayMax'], $d['background']['overlay']),
                'focus'   => in_array($bg['focus'] ?? '', self::FOCUS, true) ? $bg['focus'] : $d['background']['focus'],
            ],
        ];
        if (!empty($bg['image'])) {
            $out['background']['image'] = $this->media->find($bg['image'], 'banner-bg');
            if ($out['background']['image'] === null) {
                $errors['banner.background.image'] = 'Imagem inválida ou inexistente.';
            }
        }

        // Textos
        $out['title'] = clean_text($b['title'] ?? $d['title'], $L['titleMax']);
        if ($out['title'] === '') {
            $errors['banner.title'] = 'O título é obrigatório (é o h1 da página, importante para o Google).';
        }
        $out['subtitle'] = clean_text($b['subtitle'] ?? $d['subtitle'], $L['subtitleMax']);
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

        // Tamanhos e alinhamento
        $out['titleSize'] = $clamp($b['titleSize'] ?? null, $L['titleSizeMin'], $L['titleSizeMax'], $d['titleSize']);
        $out['subtitleSize'] = $clamp($b['subtitleSize'] ?? null, $L['subtitleSizeMin'], $L['subtitleSizeMax'], $d['subtitleSize']);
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
        [$contact, $contactErrors] = $this->normalizeContact($in['contact'] ?? null);

        return [
            ['banner' => $out, 'services' => $services, 'about' => $about, 'projects' => $projects, 'testimonials' => $testimonials, 'contact' => $contact],
            $errors + $cssErrors + $servicesErrors + $aboutErrors + $projectsErrors + $testimonialsErrors + $contactErrors,
        ];
    }

    /** Bloco 6 — chamada final + contato. Erros com chaves "contact.<campo>". */
    private function normalizeContact(mixed $in): array
    {
        $d = self::defaults()['contact'];
        $L = self::LIMITS;
        $c = is_array($in) ? $in : $d;
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        $bg = hex_color($c['background'] ?? '');
        if ($bg === null) {
            $errors['contact.background'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $out = [
            'background'  => $bg ?? $d['background'],
            'title'       => clean_text($c['title'] ?? $d['title'], $L['contactTitleMax']),
            'text'        => clean_text($c['text'] ?? $d['text'], $L['contactTextMax']),
            'textVisible' => (bool) ($c['textVisible'] ?? $d['textVisible']),
            'titleSize'   => $clamp($c['titleSize'] ?? null, $L['contactTitleSizeMin'], $L['contactTitleSizeMax'], $d['titleSize']),
            'align'       => in_array($c['align'] ?? '', ['left', 'center'], true) ? $c['align'] : $d['align'],
            'model'       => in_array($c['model'] ?? '', self::CONTACT_MODELS, true) ? $c['model'] : $d['model'],
        ];
        if ($out['title'] === '') {
            $errors['contact.title'] = 'O título é obrigatório.';
        }
        if ($out['textVisible'] && $out['text'] === '') {
            $errors['contact.text'] = 'Escreva o texto ou desligue-o em Elementos.';
        }

        $btn = is_array($c['button'] ?? null) ? $c['button'] : $d['button'];
        $href = safe_href($btn['href'] ?? '');
        $out['button'] = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', $L['labelMax']),
            'href'    => $href ?? '#',
        ];
        if ($out['button']['visible']) {
            if ($out['button']['label'] === '') {
                $errors['contact.button.label'] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors['contact.button.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        $out['buttonStyle'] = ButtonStyle::normalize($c['buttonStyle'] ?? null, 'contact.buttonStyle', 8, $errors);

        // Contatos: telefone (tel:), e-mail (mailto:), área e horário (texto).
        $out['infoVisible'] = (bool) ($c['infoVisible'] ?? $d['infoVisible']);
        $out['info'] = [];
        $info = is_array($c['info'] ?? null) ? array_values($c['info']) : $d['info'];
        if (count($info) > $L['infoMax']) {
            $errors['contact.info'] = "Máximo de {$L['infoMax']} contatos.";
            $info = array_slice($info, 0, $L['infoMax']);
        }
        foreach ($info as $i => $item) {
            $item = is_array($item) ? $item : [];
            $type = isset(self::INFO_TYPES[$item['type'] ?? '']) ? $item['type'] : 'area';
            $label = clean_text($item['label'] ?? '', $L['infoLabelMax']);
            $value = trim((string) ($item['value'] ?? ''));
            if ($type === 'phone') {
                $value = preg_replace('/[^0-9+]/', '', $value) ?? '';
                if ($out['infoVisible'] && !preg_match('/^\+?[0-9]{7,20}$/', $value)) {
                    $errors["contact.info.{$i}.value"] = 'Número inválido. Ex.: +15551234567';
                }
            } elseif ($type === 'email') {
                if ($out['infoVisible'] && filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
                    $errors["contact.info.{$i}.value"] = 'E-mail inválido.';
                }
            } else {
                $value = '';
            }
            if ($out['infoVisible'] && $label === '') {
                $errors["contact.info.{$i}.label"] = 'Texto obrigatório.';
            }
            $out['info'][] = ['type' => $type, 'label' => $label, 'value' => mb_substr($value, 0, 120)];
        }

        $out['css'] = [];
        foreach (array_keys(self::CONTACT_SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($c['css'][$key] ?? '');
            if ($error !== null) {
                $errors["contact.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        return [$out, $errors];
    }

    /** CSS do bloco final (botão + CSS personalizado), inline junto do bloco. */
    public static function contactCss(array $c): string
    {
        $out = ButtonStyle::css('.home-contact .home-contact__btn', $c['buttonStyle'], 'contact-button', 'btn-cmp');
        foreach (self::CONTACT_SCOPES as $key => $selector) {
            if (($c['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $c['css'][$key] . '}';
            }
        }
        return $out;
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
            'subtitle'        => clean_text($t['subtitle'] ?? $d['subtitle'], $L['servicesSubtitleMax']),
            'subtitleVisible' => (bool) ($t['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $clamp($t['titleSize'] ?? null, $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($t['headAlign'] ?? '', self::ALIGN, true) ? $t['headAlign'] : $d['headAlign'],
            'columns'         => in_array((int) ($t['columns'] ?? 0), self::COLUMNS, true) ? (int) $t['columns'] : $d['columns'],
            'ratingsVisible'  => (bool) ($t['ratingsVisible'] ?? $d['ratingsVisible']),
            'radius'          => $clamp($t['radius'] ?? null, 0, $L['cardRadiusMax'], $d['radius']),
            'items'           => [],
        ];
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
            'subtitle'        => clean_text($p['subtitle'] ?? $d['subtitle'], $L['servicesSubtitleMax']),
            'subtitleVisible' => (bool) ($p['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $clamp($p['titleSize'] ?? null, $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($p['headAlign'] ?? '', self::ALIGN, true) ? $p['headAlign'] : $d['headAlign'],
            'columns'         => in_array((int) ($p['columns'] ?? 0), self::COLUMNS, true) ? (int) $p['columns'] : $d['columns'],
            'radius'          => $clamp($p['radius'] ?? null, 0, $L['cardRadiusMax'], $d['radius']),
            'items'           => [],
        ];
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
            'title'        => clean_text($a['title'] ?? $d['title'], $L['aboutTitleMax']),
            'text'         => clean_text($a['text'] ?? $d['text'], $L['aboutTextMax']),
            'titleSize'    => $clamp($a['titleSize'] ?? null, $L['aboutTitleSizeMin'], $L['aboutTitleSizeMax'], $d['titleSize']),
            'statsVisible' => (bool) ($a['statsVisible'] ?? $d['statsVisible']),
            'stats'        => [],
        ];
        if ($out['title'] === '') {
            $errors['about.title'] = 'O título é obrigatório.';
        }
        if ($out['text'] === '') {
            $errors['about.text'] = 'Escreva o texto sobre a empresa.';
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
            $out['stats'][] = ['value' => $value, 'label' => $label];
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
            $out['image'] = $this->media->find($a['image'], 'about-img');
            if ($out['image'] === null) {
                $errors['about.image'] = 'Imagem inválida ou inexistente.';
            }
        }
        $out['imageVisible'] = (bool) ($a['imageVisible'] ?? $d['imageVisible']);
        $out['imageAlt'] = clean_text($a['imageAlt'] ?? '', $L['imageAltMax']);
        if ($out['image'] !== null && $out['imageVisible'] && $out['imageAlt'] === '') {
            $errors['about.imageAlt'] = 'Descreva a imagem (acessibilidade e SEO).';
        }
        $out['imageSide'] = in_array($a['imageSide'] ?? '', ['left', 'right'], true) ? $a['imageSide'] : $d['imageSide'];
        $out['imageRadius'] = $clamp($a['imageRadius'] ?? null, 0, $L['imageRadiusMax'], $d['imageRadius']);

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
            'subtitle'        => clean_text($s['subtitle'] ?? $d['subtitle'], $L['servicesSubtitleMax']),
            'subtitleVisible' => (bool) ($s['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $clamp($s['titleSize'] ?? null, $L['servicesTitleSizeMin'], $L['servicesTitleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($s['headAlign'] ?? '', self::ALIGN, true) ? $s['headAlign'] : $d['headAlign'],
            'columns'         => in_array((int) ($s['columns'] ?? 0), self::COLUMNS, true) ? (int) $s['columns'] : $d['columns'],
            'linkLabel'       => clean_text($s['linkLabel'] ?? $d['linkLabel'], $L['linkLabelMax']),
            'items'           => [],
        ];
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
        $out = ButtonStyle::css('.home-banner .home-banner__btn', $banner['buttonStyle'], 'banner-button', 'btn-cmp');
        foreach (self::SCOPES as $key => $selector) {
            if (($banner['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $banner['css'][$key] . '}';
            }
        }
        return $out;
    }
}
