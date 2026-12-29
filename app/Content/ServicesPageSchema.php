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
        'statesMax'         => 6,   // Areas › States: estados atendidos
        'stateTitleMax'     => 40,
        'stateTextMax'      => 160,
        'hqTitleMax'        => 60,
        'hqTextMax'         => 120,
        'whyLocksGapMax'    => 64,
        'cardGapMax'        => 64,  // Locks/Advantage › Aparência: espaço entre os cards / dentro do card (px; PageSchemaTools)  // Why › Locks › Aparência: espaço entre os cards / dentro do card (px)
        'statesGapMax'      => 64,
        'items2GapMax'      => 80,  // List › Serviços 2 › Aparência: espaço entre os blocos (px)  // States › Aparência: espaço horizontal / vertical entre os cards (px)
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
        'hero'  => ['hero' => '.site-banner-small', 'title' => '.site-banner-small .site-banner-small__title', 'subtitle' => '.site-banner-small .site-banner-small__subtitle', 'nav' => '.site-banner-small .site-banner-small__crumbs', 'button' => '.site-banner-small .block-cta__btn', 'image' => '.site-banner-small .block-image', 'relImage' => '.site-banner-small .block-rel-image', 'eyebrow' => '.site-banner-small .block-eyebrow', 'stats' => '.site-banner-small .block-stats'],
        'list'  => ['list' => '.page-services', 'title' => '.page-services .page-head__title', 'subtitle' => '.page-services .page-head__subtitle', 'item' => '.page-services .page-services__item', 'item2' => '.page-services .page-services2__item', 'itemsTitle' => '.page-services .page-services__title', 'itemsText' => '.page-services .page-services__text', 'items2Title' => '.page-services .page-services2__title', 'items2Text' => '.page-services .page-services2__text', 'button' => '.page-services .page-services__btn', 'cta' => '.page-services .block-cta__btn', 'image' => '.page-services .block-image', 'relImage' => '.page-services .block-rel-image', 'eyebrow' => '.page-services .block-eyebrow', 'stats' => '.page-services .block-stats'],
        'why'   => ['why' => '.page-why', 'title' => '.page-why .page-head__title', 'subtitle' => '.page-why .page-head__subtitle', 'item' => '.page-why .page-values__card', 'locks' => '.page-why .page-values__lk-card', 'itemsTitle' => '.page-why .page-values__card .page-values__title', 'itemsText' => '.page-why .page-values__card .page-values__text', 'locksTitle' => '.page-why .page-values__lk-card .page-values__title', 'locksText' => '.page-why .page-values__lk-card .page-values__text', 'button' => '.page-why .block-cta__btn', 'image' => '.page-why .block-image', 'relImage' => '.page-why .block-rel-image', 'eyebrow' => '.page-why .block-eyebrow', 'stats' => '.page-why .block-stats'],
        'areas' => ['areas' => '.page-areas', 'title' => '.page-areas .page-head__title', 'subtitle' => '.page-areas .page-head__subtitle', 'item' => '.page-areas .page-areas__item', 'states' => '.page-areas .page-areas__states', 'itemsTitle' => '.page-areas .page-areas__item > span', 'statesTitle' => '.page-areas .page-areas__st-title', 'statesText' => '.page-areas .page-areas__st-text', 'hqTitle' => '.page-areas .page-areas__hq-title', 'hqText' => '.page-areas .page-areas__hq-text', 'button' => '.page-areas .block-cta__btn', 'image' => '.page-areas .block-image', 'relImage' => '.page-areas .block-rel-image', 'eyebrow' => '.page-areas .block-eyebrow', 'stats' => '.page-areas .block-stats'],
        'faq'   => ['faq' => '.page-faq', 'title' => '.page-faq .page-head__title', 'subtitle' => '.page-faq .page-head__subtitle', 'item' => '.page-faq .page-faq__item', 'locks' => '.page-faq .page-faq-lk', 'itemsQ' => '.page-faq .page-faq__q', 'itemsA' => '.page-faq .page-faq__a', 'locksQ' => '.page-faq .page-faq-lk__q', 'locksA' => '.page-faq .page-faq-lk__a', 'button' => '.page-faq .block-cta__btn', 'image' => '.page-faq .block-image', 'relImage' => '.page-faq .block-rel-image', 'eyebrow' => '.page-faq .block-eyebrow', 'stats' => '.page-faq .block-stats'],
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    /** Limites para o editor + listas do Areas › States (estados e cores, de StatesMap). */
    public static function editorLimits(): array
    {
        return self::LIMITS + [
            'statesList'  => array_map(static fn (array $st) => $st[0], StatesMap::STATES),
            'statePalette' => StatesMap::PALETTE,
        ];
    }

    /** Areas › States (2026-12-17): sede e estados atendidos (sigla de StatesMap, sem repetir). */
    private function areaStates(mixed $in, array $d, array &$errors): array
    {
        $L = self::LIMITS;
        $in = is_array($in) ? $in : $d;
        $hq = is_array($in['hq'] ?? null) ? $in['hq'] : $d['hq'];
        $out = ['hq' => [
            'title' => clean_text($hq['title'] ?? '', $L['hqTitleMax']),
            'text'  => clean_text($hq['text'] ?? '', $L['hqTextMax']),
            'badge' => clean_text($hq['badge'] ?? '', $L['labelMax']),
            'href'  => safe_href($hq['href'] ?? '') ?? '',
            // Título / Subtítulo da sede (2026-12-18): cores próprias (clique no texto › janela própria)
            'textColors' => TextColors::normalize($hq, ['title', 'text'], 'areas.states.hq', $errors),
        ]];
        if (($hq['href'] ?? '') !== '' && safe_href($hq['href']) === null) {
            $errors['areas.states.hq.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
        }
        $look = is_array($in['look'] ?? null) ? $in['look'] : $d['look'];
        $out['look'] = [
            'bg' => '', 'title' => '', 'text' => '', 'pin' => '', // pin: Cor do ícone (maps), 2026-12-21
            'badge' => (bool) ($look['badge'] ?? true),
            'lines' => (bool) ($look['lines'] ?? true), // bordas dos cards
            'gap' => $this->clamp($look['gap'] ?? null, 0, $L['statesGapMax'], 16),
            'vgap' => $this->clamp($look['vgap'] ?? null, 0, $L['statesGapMax'], 24),
            'radius' => $this->clamp($look['radius'] ?? null, 0, $L['cardRadiusMax'], 14), // cantos dos cards
            'align' => in_array($look['align'] ?? '', ['left', 'center', 'right'], true) ? $look['align'] : 'left',
            'hqAlign' => in_array($look['hqAlign'] ?? '', ['left', 'center', 'right'], true) ? $look['hqAlign'] : 'left', // só o texto da sede
        ];
        foreach (['bg', 'title', 'text', 'pin'] as $k) {
            if (($look[$k] ?? '') === '') {
                continue;
            }
            if ($k === 'bg' && $look[$k] === 'transparent') { // Cor de fundo › Transparente (2026-12-17)
                $out['look'][$k] = 'transparent';
                continue;
            }
            $hex = hex_color((string) $look[$k]);
            if ($hex === null) {
                $errors["areas.states.look.{$k}"] = 'Cor inválida. Use o formato #RRGGBB.';
            } else {
                $out['look'][$k] = $hex;
            }
        }
        $out['items'] = [];
        $seen = [];
        foreach ($this->items($in['items'] ?? null, $d['items'], $L['statesMax'], 'areas.states.items', 'estados', $errors) as $i => $it) {
            $code = strtoupper((string) ($it['code'] ?? ''));
            if (!isset(StatesMap::STATES[$code])) {
                $errors["areas.states.items.{$i}.code"] = 'Escolha um estado.';
                continue;
            }
            if (isset($seen[$code])) {
                $errors["areas.states.items.{$i}.code"] = 'Este estado já está na lista.';
                continue;
            }
            $seen[$code] = true;
            $color = hex_color((string) ($it['color'] ?? '')) ?? StatesMap::PALETTE[$i % count(StatesMap::PALETTE)];
            if (($it['color'] ?? '') !== '' && hex_color((string) $it['color']) === null) {
                $errors["areas.states.items.{$i}.color"] = 'Cor inválida. Use o formato #RRGGBB.';
            }
            $out['items'][] = [
                'code'  => $code,
                'title' => clean_text($it['title'] ?? '', $L['stateTitleMax']) ?: StatesMap::STATES[$code][0],
                'text'  => clean_text($it['text'] ?? '', $L['stateTextMax']),
                'color' => $color,
                'textColors' => TextColors::normalize($it, ['title', 'text'], "areas.states.items.{$i}", $errors),
            ];
        }
        return $out;
    }

    public static function defaults(): array
    {
        $css = static fn (string $block): array => array_fill_keys(array_keys(self::SCOPES[$block]), '');
        $service = static fn (string $icon, string $title, string $text, array $features): array => [
            'icon' => $icon, 'title' => $title, 'text' => $text, 'features' => $features, 'image' => null, 'alt' => '',
        ];
        return [
            'blocks' => PageBlocks::defaults(self::BLOCKS),
            // List › Elementos › Elementos desta página (2026-12-17): nome dado pelo usuário a cada elemento (id → nome);
            // ausente = o nome padrão do editor. Só aparece no editor.
            'elementNames' => [],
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
                // Serviços 2 (2026-12-16): outro visual (foto larga | cartão com borda e ícone); só um dos dois ligado.
                // Usa a MESMA lista do Serviços (list.items): fotos, textos, itens e ícones iguais nos dois (2026-12-17)
                'items2Visible'   => false,
                'button'          => ['visible' => true, 'label' => 'Get a free estimate', 'href' => '/contact'],
                'buttonStyle'     => ButtonStyle::defaults(8),
                'items'           => [
                    $service('home', 'Residential Construction', 'Custom homes and additions built with quality materials, clear timelines and constant communication.', ['New custom homes', 'Room additions', 'Garages and outdoor living', 'Permits and inspections handled']),
                    $service('building', 'Commercial Construction', 'Offices, retail and light industrial spaces delivered on schedule, with minimal disruption to your business.', ['Office and retail build-outs', 'Tenant improvements', 'Light industrial', 'Code compliance']),
                    $service('tools', 'Remodeling & Renovation', 'Kitchens, bathrooms and whole-home renovations that add comfort and value to your property.', ['Kitchen remodeling', 'Bathroom remodeling', 'Whole-home renovations', 'Flooring and finishes']),
                    $service('roof', 'Repairs & Maintenance', 'Fast, reliable repairs that protect your investment, from roofing and siding to storm damage.', ['Roofing and siding', 'Storm damage repair', 'Drywall and paint', 'Preventive maintenance']),
                ],
                'css'             => $css('list'),
            ],
            'why' => [
                'itemsVisible' => true,
                'locksVisible' => false,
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
                'itemsVisible'    => true, // Elementos desta página › Cidades (liga/desliga)
                // Elementos desta página › States (2026-12-17): card da sede + cards dos estados (silhuetas: StatesMap)
                'statesVisible'   => false,
                'states'          => [
                    'hq'     => ['title' => 'Marietta, GA (Headquarters)', 'text' => 'Primary Hub & Metro Atlanta Area', 'badge' => 'Contact', 'href' => '/contact'],
                    // Estilo › Aparência: fundo dos cards, cor dos títulos, cor do texto da sede ('' = automático), botão Contato, alinhamento
                    'look'   => ['bg' => '', 'title' => '', 'text' => '', 'pin' => '', 'badge' => true, 'align' => 'left', 'hqAlign' => 'left', 'lines' => true, 'gap' => 16, 'vgap' => 24, 'radius' => 14],
                    'items'  => [
                        ['code' => 'GA', 'title' => 'Georgia', 'text' => 'Statewide Coverage, Atlanta Metro, Marietta Hub', 'color' => StatesMap::PALETTE[0]],
                        ['code' => 'TN', 'title' => 'Tennessee', 'text' => 'Chattanooga, Knoxville, Nashville & Surrounding Areas', 'color' => StatesMap::PALETTE[2]],
                        ['code' => 'AL', 'title' => 'Alabama', 'text' => 'Birmingham, Huntsville, Mobile & Surrounding Areas', 'color' => StatesMap::PALETTE[1]],
                    ],
                ],
                'css'             => $css('areas'),
            ],
            'faq' => [
                'itemsVisible'    => true, // Elementos desta página › Perguntas (liga/desliga, 2026-12-17)
                'locksVisible'    => false, // Elementos desta página › Locks: as mesmas perguntas em quadro de 2 colunas (2026-12-17)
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
            // Serviços 2 › Aparência (2026-12-17): espaço entre os blocos — x = foto ↔ cartão, y = entre as linhas; null = automático
            'items2Gap' => array_map(fn ($v) => $v === null || $v === '' ? null : $this->clamp($v, 0, $L['items2GapMax'], 24),
                ['x' => $l['items2Gap']['x'] ?? null, 'y' => $l['items2Gap']['y'] ?? null]),
            // Serviços (Advantage) › Personalizar (2026-12-21): o mesmo espaço entre os blocos — x = foto ↔ texto, y = entre os serviços
            'itemsGap' => array_map(fn ($v) => $v === null || $v === '' ? null : $this->clamp($v, 0, $L['items2GapMax'], 48),
                ['x' => $l['itemsGap']['x'] ?? null, 'y' => $l['itemsGap']['y'] ?? null]),
        ];
        // Serviços (e Serviços 2, que mostra a mesma lista com outro visual)
        foreach (['items'] as $key) {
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
            // Estilo › Aparência (2026-12-17, como About › Values › Locks): look = Serviços, look2 = Serviços 2.
            // Fundo e cor dos ícones ('' = automático) e alinhamento do texto, por serviço.
            foreach (['look', 'look2'] as $appearance) {
                $lk = is_array($it[$appearance] ?? null) ? $it[$appearance] : [];
                $item[$appearance] = ['bg' => '', 'icon' => '', 'align' => in_array($lk['align'] ?? '', ['left', 'center', 'right'], true) ? $lk['align'] : 'left'];
                foreach ($appearance === 'look2' ? ['bg', 'icon', 'border', 'marker'] : ['bg', 'icon', 'marker'] as $k) { // marker no look: 2026-12-21
                    if (($lk[$k] ?? '') === '') {
                        continue;
                    }
                    $hex = hex_color($lk[$k]);
                    if ($hex === null) {
                        $errors["list.{$key}.{$i}.{$appearance}.{$k}"] = 'Cor inválida. Use o formato #RRGGBB.';
                    } else {
                        $item[$appearance][$k] = $hex;
                    }
                }
            }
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
            // Why (2026-12-21) = clone do Values › Advantage: um só elemento (itemsVisible), Cards e Locks removidos;
            // quem tinha o Locks ligado passa a ver o Advantage
            'itemsVisible' => (bool) ($w['itemsVisible'] ?? true) || !empty($w['locksVisible']),
            'locksVisible' => false,
        ] + $this->cardVariants($w, $d, 'why', $errors);
        // Estilo › Personalizar (para todos os cards), como em Values
        $out['why']['advantage']['card'] = $this->cardLook($w['advantage']['card'] ?? null, (array) ($w['items'][0] ?? []), 'advantage', 'why.advantage.card', $errors);
        // Why › Locks › Aparência: gapX/gapY vêm do cardVariants (PageSchemaTools), como em Values
        $out['why']['css'] = $this->css($w, 'why', $errors);

        // Áreas atendidas
        $a = $blk('areas');
        $da = $D['areas'];
        // Cidades: liga/desliga. Colunas e Faixa foram removidos (2026-12-17): se um deles estava ligado, as Cidades voltam
        $out['areas'] = $this->head($a, 'areas', $da, $errors) + [
            'items' => [],
            'itemsVisible' => (bool) ($a['itemsVisible'] ?? $da['itemsVisible']) || !empty($a['columnsVisible']) || !empty($a['marqueeVisible']),
            'statesVisible' => (bool) ($a['statesVisible'] ?? $da['statesVisible']),
            'states' => $this->areaStates($a['states'] ?? null, $da['states'], $errors),
        ];
        if ($out['areas']['statesVisible']) {
            $out['areas']['itemsVisible'] = false; // só um: States ou Cidades
        }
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
        if (!$out['areas']['items'] && !$out['areas']['statesVisible']) {
            $errors['areas.items'] = 'Adicione pelo menos uma cidade ou desative o bloco.';
        }
        if ($out['areas']['statesVisible'] && !$out['areas']['states']['items']) {
            $errors['areas.states.items'] = 'Adicione pelo menos um estado.';
        }
        $out['areas']['css'] = $this->css($a, 'areas', $errors);
        $out['areas']['textColors'] += TextColors::normalize($a, ['items'], 'areas', $errors);

        // Perguntas frequentes
        $f = $blk('faq');
        $out['faq'] = $this->head($f, 'faq', $D['faq'], $errors) + [
            'itemsVisible' => (bool) ($f['itemsVisible'] ?? $D['faq']['itemsVisible']),
            'locksVisible' => (bool) ($f['locksVisible'] ?? $D['faq']['locksVisible']),
            'items' => [],
        ];
        // Perguntas e Locks mostram as mesmas perguntas: só um ligado por vez (Locks tem a vez)
        if ($out['faq']['locksVisible']) {
            $out['faq']['itemsVisible'] = false;
        }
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
        // Nome dos elementos desta página (2026-12-17): só no editor; vazio volta ao nome padrão
        $out['elementNames'] = ElementNames::normalize($in['elementNames'] ?? null);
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
