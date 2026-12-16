<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Componente "services" (página /services): blocos editáveis, mesmo padrão da About.
 *  hero   topo da página (h1, subtítulo, trilha Home › Services, imagem opcional)
 *  list   serviços em detalhe (ícone, texto, itens incluídos, foto, botão; âncora #servico)
 *  why    por que nos escolher (cards com ícone)
 *  areas  áreas atendidas (cidades: SEO local)
 *  faq    perguntas frequentes (abre/fecha sem JavaScript + dados estruturados FAQPage)
 *  seo    título e descrição da página para o Google
 * A chamada final + contatos é o footer global (FooterSchema). Erros com chaves "<bloco>.<campo>".
 */
final class ServicesPageSchema
{
    use PageSchemaTools;

    public const LIMITS = [
        'seoTitleMax'       => 70,
        'seoDescriptionMax' => 170,
        'titleMax'          => 100,
        'subtitleMax'       => 240,
        'heroSubtitleMax'   => 1000, // Topo da página › Subtítulo (2026-12-15): pelo menos 1000 caracteres
        'labelMax'          => 40,
        'eyebrowMax'        => 60, // Epígrafe (global): texto, tamanho mín./máx.
        'eyebrowSizeMin'    => 10,
        'eyebrowSizeMax'    => 32,
        'heroTitleSizeMin'  => 28,
        'heroTitleSizeMax'  => 72,
        'titleSizeMin'      => 24,
        'titleSizeMax'      => 64,
        'navSizeMin'        => 10,  // Topo da página › Navegação › Tamanho da fonte (BlockText::NAV)
        'navSizeMax'        => 24,
        'subtitleSizeMin'   => 14,  // Subtítulo › Tamanho da fonte (BlockText)
        'subtitleSizeMax'   => 32,
        'overlayMin'        => 0,   // película sobre a imagem: 0% (imagem pura) a 100% (só a cor)
        'overlayMax'        => 100,
        'servicesMax'       => 8,
        'serviceTitleMax'   => 60,
        'serviceTextMax'    => 600,
        'featuresMax'       => 6,
        'featureMax'        => 70,
        'imageAltMax'       => 160,
        'imageRadiusMax'    => 40,
        'cardRadiusMax'     => 32,
        'itemsMax'          => 6,
        'itemTitleMax'      => 60,
        'itemTextMax'       => 260,
        'areasMax'          => 30,
        'areaMax'           => 40,
        'faqMax'            => 10,
        'questionMax'       => 160,
        'answerMax'         => 700,
        'columns'           => [2, 3, 4],
        'icons'             => HomeSchema::ICONS,
    ];

    /** Blocos da página, na ordem padrão (ordem e liga/desliga em PageBlocks). */
    public const BLOCKS = ['hero', 'list', 'why', 'areas', 'faq'];
    /** Nome do componente no registro de blocos (App\Content\BlockRegistry). */
    private const COMPONENT = 'services';

    /** CSS personalizado: seletor de cada escopo, por bloco. */
    public const SCOPES = [
        'hero'  => ['hero' => '.site-banner-small', 'title' => '.site-banner-small .site-banner-small__title', 'subtitle' => '.site-banner-small .site-banner-small__subtitle', 'nav' => '.site-banner-small .site-banner-small__crumbs', 'button' => '.site-banner-small .block-cta__btn', 'image' => '.site-banner-small .block-image', 'relImage' => '.site-banner-small .block-rel-image', 'eyebrow' => '.site-banner-small .block-eyebrow'],
        'list'  => ['list' => '.page-services', 'title' => '.page-services .page-head__title', 'subtitle' => '.page-services .page-head__subtitle', 'item' => '.page-services .page-services__item', 'item2' => '.page-services .page-services2__item', 'button' => '.page-services .page-services__btn', 'cta' => '.page-services .block-cta__btn', 'image' => '.page-services .block-image', 'relImage' => '.page-services .block-rel-image', 'eyebrow' => '.page-services .block-eyebrow'],
        'why'   => ['why' => '.page-why', 'title' => '.page-why .page-head__title', 'subtitle' => '.page-why .page-head__subtitle', 'item' => '.page-why .page-values__card', 'button' => '.page-why .block-cta__btn', 'image' => '.page-why .block-image', 'relImage' => '.page-why .block-rel-image', 'eyebrow' => '.page-why .block-eyebrow'],
        'areas' => ['areas' => '.page-areas', 'title' => '.page-areas .page-head__title', 'subtitle' => '.page-areas .page-head__subtitle', 'item' => '.page-areas .page-areas__item', 'button' => '.page-areas .block-cta__btn', 'image' => '.page-areas .block-image', 'relImage' => '.page-areas .block-rel-image', 'eyebrow' => '.page-areas .block-eyebrow'],
        'faq'   => ['faq' => '.page-faq', 'title' => '.page-faq .page-head__title', 'subtitle' => '.page-faq .page-head__subtitle', 'item' => '.page-faq .page-faq__item', 'button' => '.page-faq .block-cta__btn', 'image' => '.page-faq .block-image', 'relImage' => '.page-faq .block-rel-image', 'eyebrow' => '.page-faq .block-eyebrow'],
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public static function defaults(): array
    {
        $css = static fn (string $block): array => array_fill_keys(array_keys(self::SCOPES[$block]), '');
        $service = static fn (string $icon, string $title, string $text, array $features): array => [
            'icon' => $icon, 'title' => $title, 'text' => $text, 'features' => $features, 'image' => null, 'alt' => '',
        ];
        return [
            'blocks' => PageBlocks::defaults(self::BLOCKS),
            'seo' => [
                'title'       => 'Construction Services — ' . DefaultBrand::name(),
                'description' => 'Residential and commercial construction, remodeling and renovations delivered on time and on budget by ' . DefaultBrand::name() . '. Get a free estimate.',
            ],
            'hero' => [
                'background'        => ['color' => '#0f2a44', 'image' => null, 'imageMobile' => null, 'overlay' => 60, 'focus' => 'center center', 'focusMobile' => null],
                'title'             => 'Our Construction Services',
                'subtitle'          => 'From new builds to complete renovations, one experienced team handles your project from planning to final walkthrough.',
                'subtitleVisible'   => true,
                'breadcrumbVisible' => true,
                'titleSize'         => 52,
                'align'             => 'left',
                'css'               => $css('hero'),
            ],
            'list' => [
                'background'      => '#ffffff',
                'title'           => 'What we do',
                'subtitle'        => 'Every service includes a detailed estimate, a clear schedule and a dedicated project manager.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'imageRadius'     => 16,
                'itemsVisible'    => true, // Elementos › .elements (únicos da página) › Serviços: liga/desliga (2026-12-16)
                // Serviços 2 (2026-12-16): lista própria, outro visual (foto larga | cartão com borda e ícone); só um dos dois ligado
                'items2Visible'   => false,
                'button'          => ['visible' => true, 'label' => 'Get a free estimate', 'href' => '/contact'],
                'buttonStyle'     => ButtonStyle::defaults(8),
                'items'           => [
                    $service('home', 'Residential Construction', 'Custom homes and additions built with quality materials, clear timelines and constant communication.', ['New custom homes', 'Room additions', 'Garages and outdoor living', 'Permits and inspections handled']),
                    $service('building', 'Commercial Construction', 'Offices, retail and light industrial spaces delivered on schedule, with minimal disruption to your business.', ['Office and retail build-outs', 'Tenant improvements', 'Light industrial', 'Code compliance']),
                    $service('tools', 'Remodeling & Renovation', 'Kitchens, bathrooms and whole-home renovations that add comfort and value to your property.', ['Kitchen remodeling', 'Bathroom remodeling', 'Whole-home renovations', 'Flooring and finishes']),
                    $service('roof', 'Repairs & Maintenance', 'Fast, reliable repairs that protect your investment, from roofing and siding to storm damage.', ['Roofing and siding', 'Storm damage repair', 'Drywall and paint', 'Preventive maintenance']),
                ],
                'items2'          => [
                    $service('home', 'Residential Construction', 'Custom homes and additions built with quality materials, clear timelines and constant communication.', ['New custom homes', 'Room additions', 'Garages and outdoor living', 'Permits and inspections handled']),
                    $service('building', 'Commercial Construction', 'Offices, retail and light industrial spaces delivered on schedule, with minimal disruption to your business.', ['Office and retail build-outs', 'Tenant improvements', 'Light industrial', 'Code compliance']),
                    $service('tools', 'Remodeling & Renovation', 'Kitchens, bathrooms and whole-home renovations that add comfort and value to your property.', ['Kitchen remodeling', 'Bathroom remodeling', 'Whole-home renovations', 'Flooring and finishes']),
                    $service('roof', 'Repairs & Maintenance', 'Fast, reliable repairs that protect your investment, from roofing and siding to storm damage.', ['Roofing and siding', 'Storm damage repair', 'Drywall and paint', 'Preventive maintenance']),
                ],
                'css'             => $css('list'),
            ],
            'why' => [
                'background'      => '#f3f5f8',
                'title'           => 'Why choose ' . DefaultBrand::name(),
                'subtitle'        => 'The difference is in how we build and how we treat you along the way.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'columns'         => 4,
                'radius'          => 12,
                'items'           => [
                    ['icon' => 'shield', 'title' => 'Licensed & insured', 'text' => 'Fully licensed and insured for your peace of mind.'],
                    ['icon' => 'ruler', 'title' => 'Transparent pricing', 'text' => 'Detailed estimates with no hidden costs or surprises.'],
                    ['icon' => 'truck', 'title' => 'On-time delivery', 'text' => 'Realistic schedules and weekly progress updates.'],
                    ['icon' => 'hammer', 'title' => 'Quality craftsmanship', 'text' => 'Skilled crews and materials built to last.'],
                ],
                'css'             => $css('why'),
            ],
            'areas' => [
                'background'      => '#ffffff',
                'title'           => 'Areas we serve',
                'subtitle'        => 'Proudly serving homeowners and businesses across Greater Houston.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'items'           => ['Houston', 'Katy', 'Sugar Land', 'The Woodlands', 'Pearland', 'Cypress', 'Spring', 'Missouri City'],
                'css'             => $css('areas'),
            ],
            'faq' => [
                'background'      => '#f3f5f8',
                'title'           => 'Frequently asked questions',
                'subtitle'        => 'Quick answers about estimates, timelines and how we work.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'items'           => [
                    ['q' => 'Do you offer free estimates?', 'a' => 'Yes. We visit your property, discuss your goals and send a detailed, no-obligation estimate.'],
                    ['q' => 'Are you licensed and insured?', 'a' => 'Yes. We are fully licensed and insured, and we handle the permits required for your project.'],
                    ['q' => 'How long does a typical project take?', 'a' => 'It depends on the scope. You receive a clear schedule with your estimate, and weekly updates once work begins.'],
                    ['q' => 'Do you work on both residential and commercial projects?', 'a' => 'Yes. We build and renovate homes as well as offices, retail and light industrial spaces.'],
                ],
                'css'             => $css('faq'),
            ],
        ];
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        $D = self::defaults();
        $L = self::LIMITS;
        $errors = [];
        $out = ['blocks' => PageBlocks::normalize($in['blocks'] ?? null, self::BLOCKS, $errors)];
        $blk = static fn (string $k): array => is_array($in[$k] ?? null) ? $in[$k] : $D[$k];

        // SEO
        $s = $blk('seo');
        $out['seo'] = [
            'title'       => clean_text($s['title'] ?? '', $L['seoTitleMax']),
            'description' => clean_text($s['description'] ?? '', $L['seoDescriptionMax']),
        ];
        if ($out['seo']['title'] === '') {
            $errors['seo.title'] = 'O título da página é obrigatório (aparece no Google e na aba do navegador).';
        }
        if (mb_strlen($out['seo']['description']) < 50) {
            $errors['seo.description'] = 'Escreva uma descrição de 50 a 170 caracteres (aparece no Google).';
        }

        // Topo
        $out['hero'] = $this->hero($blk('hero'), $D['hero'], $errors); // Título h1, Subtítulo, Navegação… (PageSchemaTools::hero)

        // Serviços em detalhe
        $l = $blk('list');
        $d = $D['list'];
        $out['list'] = $this->head($l, 'list', $d, $errors) + [
            'imageRadius' => $this->clamp($l['imageRadius'] ?? null, 0, $L['imageRadiusMax'], $d['imageRadius']),
            'itemsVisible' => (bool) ($l['itemsVisible'] ?? $d['itemsVisible']),
            'button'      => $this->button($l['button'] ?? null, $d['button'], 'list.button', $errors),
            'buttonStyle' => ButtonStyle::normalize($l['buttonStyle'] ?? null, 'list.buttonStyle', 8, $errors),
            'items'       => [],
            'items2Visible' => (bool) ($l['items2Visible'] ?? $d['items2Visible']),
            'items2'      => [],
        ];
        // Serviços e Serviços 2 (lista própria): mesmos campos por serviço
        foreach (['items', 'items2'] as $key) {
        foreach ($this->items($l[$key] ?? null, $d[$key], $L['servicesMax'], "list.{$key}", 'serviços', $errors) as $i => $it) {
            $item = [
                'icon'     => isset(HomeSchema::ICONS[$it['icon'] ?? '']) ? $it['icon'] : 'home',
                'title'    => clean_text($it['title'] ?? '', $L['serviceTitleMax']),
                'text'     => clean_text($it['text'] ?? '', $L['serviceTextMax']),
                'features' => [],
                'image'    => $this->image($it['image'] ?? null, 'about-img', "list.{$key}.{$i}.image", $errors),
                'alt'      => clean_text($it['alt'] ?? '', $L['imageAltMax']),
            ];
            if ($item['title'] === '') {
                $errors["list.{$key}.{$i}.title"] = 'Nome do serviço obrigatório.';
            }
            if ($item['image'] !== null && $item['alt'] === '') {
                $errors["list.{$key}.{$i}.alt"] = 'Descreva a foto (acessibilidade e SEO).';
            }
            $features = array_map(static fn ($f) => clean_text($f, $L['featureMax']), is_array($it['features'] ?? null) ? array_values($it['features']) : []);
            $item['features'] = array_slice(array_values(array_filter($features, 'strlen')), 0, $L['featuresMax']);
            $item['textColors'] = TextColors::normalize($it, ['title', 'text', 'features'], "list.{$key}.{$i}", $errors);
            $out['list'][$key][] = $item;
        }
        }
        // Serviços e Serviços 2: só um ligado (o editor desliga o outro; aqui, a garantia)
        if ($out['list']['items2Visible']) {
            $out['list']['itemsVisible'] = false;
        }
        $out['list']['css'] = $this->css($l, 'list', $errors);

        // Por que nos escolher (mesmo formato dos cards de valores da About)
        $w = $blk('why');
        $d = $D['why'];
        $out['why'] = $this->head($w, 'why', $d, $errors) + [
            'columns' => in_array((int) ($w['columns'] ?? 0), $L['columns'], true) ? (int) $w['columns'] : $d['columns'],
            'radius'  => $this->clamp($w['radius'] ?? null, 0, $L['cardRadiusMax'], $d['radius']),
            'items'   => [],
        ];
        foreach ($this->items($w['items'] ?? null, $d['items'], $L['itemsMax'], 'why.items', 'cards', $errors) as $i => $it) {
            $item = [
                'icon'  => isset(HomeSchema::ICONS[$it['icon'] ?? '']) ? $it['icon'] : 'home',
                'title' => clean_text($it['title'] ?? '', $L['itemTitleMax']),
                'text'  => clean_text($it['text'] ?? '', $L['itemTextMax']),
            ];
            if ($item['title'] === '') {
                $errors["why.items.{$i}.title"] = 'Título obrigatório.';
            }
            $item['textColors'] = TextColors::normalize($it, ['title', 'text'], "why.items.{$i}", $errors);
            $out['why']['items'][] = $item;
        }
        $out['why']['css'] = $this->css($w, 'why', $errors);

        // Áreas atendidas
        $a = $blk('areas');
        $out['areas'] = $this->head($a, 'areas', $D['areas'], $errors) + ['items' => []];
        $areas = is_array($a['items'] ?? null) ? array_values($a['items']) : $D['areas']['items'];
        if (count($areas) > $L['areasMax']) {
            $errors['areas.items'] = "Máximo de {$L['areasMax']} áreas.";
            $areas = array_slice($areas, 0, $L['areasMax']);
        }
        foreach ($areas as $name) {
            $name = clean_text($name, $L['areaMax']);
            if ($name !== '' && !in_array(mb_strtolower($name), array_map('mb_strtolower', $out['areas']['items']), true)) {
                $out['areas']['items'][] = $name;
            }
        }
        if (!$out['areas']['items']) {
            $errors['areas.items'] = 'Adicione pelo menos uma cidade ou desative o bloco.';
        }
        $out['areas']['css'] = $this->css($a, 'areas', $errors);
        $out['areas']['textColors'] += TextColors::normalize($a, ['items'], 'areas', $errors);

        // Perguntas frequentes
        $f = $blk('faq');
        $out['faq'] = $this->head($f, 'faq', $D['faq'], $errors) + ['items' => []];
        foreach ($this->items($f['items'] ?? null, $D['faq']['items'], $L['faqMax'], 'faq.items', 'perguntas', $errors) as $i => $it) {
            $qa = ['q' => clean_text($it['q'] ?? '', $L['questionMax']), 'a' => clean_text($it['a'] ?? '', $L['answerMax'])];
            if ($qa['q'] === '' || $qa['a'] === '') {
                $errors["faq.items.{$i}"] = 'Preencha a pergunta e a resposta.';
            }
            $qa['textColors'] = TextColors::normalize($it, ['q', 'a'], "faq.items.{$i}", $errors);
            $out['faq']['items'][] = $qa;
        }
        $out['faq']['css'] = $this->css($f, 'faq', $errors);

        // Imagem de fundo de cada bloco (Estilo › Imagem de fundo; App\Content\BlockBg), como o Sobre da Home
        foreach (['list', 'why', 'areas', 'faq'] as $k) {
            $out[$k]['bg'] = BlockBg::normalize(is_array($in[$k] ?? null) ? ($in[$k]['bg'] ?? null) : null, $this->media, "{$k}.bg", $errors);
        }
        // Nome do bloco (Config ⚙, 2026-12-13): âncora e nome de cada bloco, como o Sobre da Home
        BlockName::normalizeAll($in, $out, ['list', 'why', 'areas', 'faq'], $errors);
        // Topo da página › Nome do bloco = endereço da página (2026-12-14; App\Content\PageRoutes): sem nome, o padrão
        unset($out['hero']['blockName']);
        if (($heroName = PageRoutes::normalizeName(is_array($in['hero'] ?? null) ? ($in['hero']['blockName'] ?? null) : null, 'services', $errors)) !== null) {
            $out['hero']['blockName'] = $heroName;
        }

        return [$out, $errors];
    }

    /** CSS do bloco (estilo do botão dos serviços + CSS personalizado). */
    public static function servicesCss(string $block, array $b): string
    {
        $out = $block === 'list' ? ButtonStyle::css('.page-services .page-services__btn', $b['buttonStyle'], 'list-button', 'btn-cmp') : '';
        return $out . self::blockCss($block, $b);
    }

    /** Âncora de um serviço (ex.: /services#kitchen-remodeling). */
    public static function anchor(string $title): string
    {
        $ascii = strtr($title, [
            'á' => 'a', 'à' => 'a', 'â' => 'a', 'ã' => 'a', 'ä' => 'a', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
            'í' => 'i', 'ì' => 'i', 'î' => 'i', 'ï' => 'i', 'ó' => 'o', 'ò' => 'o', 'ô' => 'o', 'õ' => 'o', 'ö' => 'o',
            'ú' => 'u', 'ù' => 'u', 'û' => 'u', 'ü' => 'u', 'ç' => 'c', 'ñ' => 'n',
            'Á' => 'a', 'À' => 'a', 'Â' => 'a', 'Ã' => 'a', 'É' => 'e', 'Ê' => 'e', 'Í' => 'i', 'Ó' => 'o', 'Ô' => 'o', 'Õ' => 'o', 'Ú' => 'u', 'Ç' => 'c', 'Ñ' => 'n',
        ]);
        $slug = strtolower(trim((string) preg_replace('/[^A-Za-z0-9]+/', '-', $ascii), '-'));
        return $slug !== '' ? $slug : 'service';
    }
}
