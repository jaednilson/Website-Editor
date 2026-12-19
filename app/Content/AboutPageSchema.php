<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Componente "about" (página /about): blocos editáveis, mesmo padrão da home.
 *  hero     topo da página (h1, subtítulo, trilha Home › About, imagem opcional)
 *  story    nossa história (parágrafos, números, foto)
 *  values   missão, visão e valores (cards com ícone)
 *  process  como trabalhamos (etapas numeradas)
 *  team     equipe (foto, nome, cargo)
 * A chamada final + contatos é o footer global (FooterSchema), igual em todas as páginas.
 *  seo      título e descrição da página para o Google
 * Erros com chaves "<bloco>.<campo>".
 */
final class AboutPageSchema
{
    use PageSchemaTools;

    public const LIMITS = [
        'caseartTransitions' => [
            'right' => 'Revelar para a direita', 'left' => 'Revelar para a esquerda',
            'down' => 'Revelar para baixo', 'up' => 'Revelar para cima',
            'fade' => 'Dissolver', 'circle' => 'Abrir em círculo',
            'diagonal' => 'Corte diagonal', 'doors' => 'Abrir do centro',
            'none' => 'Sem animação',
        ],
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
        'storyTextSizeMin'  => 14,  // Nossa história › Texto › Tamanho da fonte
        'storyTextSizeMax'  => 24,
        'overlayMin'        => 0,   // película sobre a imagem: 0% (imagem pura) a 100% (só a cor)
        'overlayMax'        => 100,
        'storyTextMax'      => 1600,
        'statsMax'          => 4,
        'statValueMax'      => 12,
        'statLabelMax'      => 40,
        'imageAltMax'       => 160,
        'imageRadiusMax'    => 40,
        'cardRadiusMax'     => 32,
        'itemsMax'          => 6,
        'cardGapMax'        => 64,  // Values › Locks/Advantage › Aparência: espaço entre os cards / dentro do card (px)
        'itemTitleMax'      => 60,
        'itemTextMax'       => 260,
        'stepsMax'          => 6,
        'membersMax'        => 8,
        'personMax'         => 60,
        'personRoleMax'     => 60,
        'columns'           => [2, 3, 4],
        'icons'             => HomeSchema::ICONS,
        'locksIconsMax'     => 5,   // Values › Locks (2026-12-17): ícones que se alternam por card (= LOCKS_ICONS_MAX)
        'locksIntervalMin'  => 2,   // segundos de cada ícone
        'locksIntervalMax'  => 8,
        'memberPlaceholder' => self::MEMBER_PLACEHOLDER,
    ];

    /** Blocos da página, na ordem padrão (ordem e liga/desliga em PageBlocks). */
    /** Values › Locks (2026-12-17): até 5 ícones por card; segundos de cada ícone; tipo de troca */
    public const LOCKS_ICONS_MAX = 5;
    public const LOCKS_INTERVAL = [2, 8];
    public const LOCKS_TRANSITIONS = ['slide', 'fade', 'flip', 'zoom'];

    public const BLOCKS = ['hero', 'story', 'values', 'process', 'team'];
    /** Nome do componente no registro de blocos (App\Content\BlockRegistry). */
    private const COMPONENT = 'about';

    /** Nome dos membros de exemplo (o editor avisa enquanto existir). */
    public const MEMBER_PLACEHOLDER = 'Team member';

    /** CSS personalizado: seletor de cada escopo, por bloco. */
    public const SCOPES = [
        'hero'    => ['hero' => '.site-banner-small', 'title' => '.site-banner-small .site-banner-small__title', 'subtitle' => '.site-banner-small .site-banner-small__subtitle', 'nav' => '.site-banner-small .site-banner-small__crumbs', 'button' => '.site-banner-small .block-cta__btn', 'image' => '.site-banner-small .block-image', 'relImage' => '.site-banner-small .block-rel-image', 'eyebrow' => '.site-banner-small .block-eyebrow'],
        'story'   => ['story' => '.page-story', 'title' => '.page-story .page-story__title', 'text' => '.page-story .page-story__text', 'stats' => '.page-story .page-story__stats', 'image' => '.page-story .block-image', 'relImage' => '.page-story .block-rel-image', 'eyebrow' => '.page-story .block-eyebrow', 'button' => '.page-story .block-cta__btn'],
        'values'  => ['values' => '.page-values', 'title' => '.page-values .page-head__title', 'subtitle' => '.page-values .page-head__subtitle', 'item' => '.page-values .page-values__card', 'itemsTitle' => '.page-values .page-values__card .page-values__title', 'itemsText' => '.page-values .page-values__card .page-values__text', 'locksTitle' => '.page-values .page-values__lk-card .page-values__title', 'locksText' => '.page-values .page-values__lk-card .page-values__text', 'locks' => '.page-values .page-values__lk-card', 'button' => '.page-values .block-cta__btn', 'image' => '.page-values .block-image', 'relImage' => '.page-values .block-rel-image', 'eyebrow' => '.page-values .block-eyebrow'],
        'process' => ['process' => '.page-process', 'title' => '.page-process .page-head__title', 'subtitle' => '.page-process .page-head__subtitle', 'item' => '.page-process .page-process__step', 'stepsTitle' => '.page-process .page-process__steps--plain .page-process__title', 'stepsText' => '.page-process .page-process__steps--plain .page-process__text', 'locksTitle' => '.page-process process-locks:not(.process-caseart) .page-process__title', 'locksText' => '.page-process process-locks:not(.process-caseart) .page-process__text', 'caseartTitle' => '.page-process .process-caseart .page-process__title', 'caseartText' => '.page-process .process-caseart .page-process__text', 'button' => '.page-process .block-cta__btn', 'image' => '.page-process .block-image', 'relImage' => '.page-process .block-rel-image', 'eyebrow' => '.page-process .block-eyebrow'],
        'team'    => ['team' => '.page-team', 'title' => '.page-team .page-head__title', 'subtitle' => '.page-team .page-head__subtitle', 'item' => '.page-team .page-team__member', 'button' => '.page-team .block-cta__btn', 'image' => '.page-team .block-image', 'relImage' => '.page-team .block-rel-image', 'eyebrow' => '.page-team .block-eyebrow'],
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    /**
     * Nossa história salva antes de 2026-12-15 (foto AO LADO do texto, imageSide): vira a Imagem absoluta.
     * A foto fica do mesmo lado (posição x 78 % ou 22 %), no computador e no celular; sem foto, fica desligada.
     */
    private static function storyLegacyImage(array $a): array
    {
        if (array_key_exists('imagePosition', $a)) {
            return $a;
        }
        $on = !empty($a['image']) && (bool) ($a['imageVisible'] ?? true);
        $a['imageVisible'] = $a['imageMobile'] = $on;
        $a['imagePosition'] = ['x' => ($a['imageSide'] ?? 'right') === 'left' ? 22 : 78, 'y' => 50];
        unset($a['imageSide']);
        return $a;
    }

    public static function defaults(): array
    {
        $css = static fn (string $block): array => array_fill_keys(array_keys(self::SCOPES[$block]), '');
        $member = ['photo' => null, 'alt' => '', 'name' => self::MEMBER_PLACEHOLDER, 'role' => 'Role · Replace with a real person'];
        return [
            'blocks' => PageBlocks::defaults(self::BLOCKS),
            // Elementos desta página (2026-12-17; App\Content\ElementNames): Values › Cards
            'elementNames' => [],
            'seo' => [
                'title'       => 'About Us — ' . DefaultBrand::name(),
                'description' => 'Meet ' . DefaultBrand::name() . ': our story, values and the team that delivers quality residential and commercial construction on time and on budget.',
            ],
            'hero' => [
                'background'      => ['color' => '#0f2a44', 'image' => null, 'imageMobile' => null, 'overlay' => 60, 'focus' => 'center center', 'focusMobile' => null],
                'title'           => 'About ' . DefaultBrand::name(),
                'subtitle'        => 'A construction partner built on quality workmanship, honest communication and projects delivered on time.',
                'subtitleVisible' => true,
                'breadcrumbVisible' => true,
                'titleSize'       => 52,
                'align'           => 'left',
                'css'             => $css('hero'),
            ],
            'story' => [
                'background'   => '#ffffff',
                'eyebrow'      => 'Our story',
                'title'        => 'Built on trust, one project at a time',
                'text'         => DefaultBrand::name() . " was founded with a simple idea: construction should be done right, on schedule and with clear communication from start to finish.\n\nToday we deliver residential and commercial projects across the region, from new homes and additions to office fit-outs and full renovations. Every project is led by one dedicated team that plans, builds and stands behind the work.",
                'titleSize'    => 40,
                'statsVisible' => true,
                'stats'        => [
                    ['value' => '15+', 'label' => 'Years of experience'],
                    ['value' => '300+', 'label' => 'Projects delivered'],
                    ['value' => '100%', 'label' => 'Licensed & insured'],
                ],
                'textVisible'  => true,
                'image'        => null,
                'imageVisible' => false,
                'imageMobile'  => false,
                'imageAlt'     => '',
                'imagePosition' => ['x' => 78, 'y' => 50],
                'imageRadius'  => 16,
                'css'          => $css('story'),
            ],
            'values' => [
                'background'      => '#f3f5f8',
                'title'           => 'What drives us',
                'subtitle'        => 'The principles behind every estimate, every schedule and every finished space.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'columns'         => 3,
                'radius'          => 12,
                'itemsVisible'    => true, // Elementos desta página › Cards: liga/desliga (2026-12-17)
                // Elementos desta página › Locks (2026-12-17): os mesmos cards, com ícones que se alternam no topo (até 5 por card,
                // items[].icons; vazio = só o ícone do card). Só um de Cards | Locks ligado.
                'locksVisible'    => false,
                'locks'           => ['interval' => 3, 'transition' => 'slide'],
                'advantage'           => ['interval' => 3, 'transition' => 'slide'],
                'items'           => [
                    ['icon' => 'ruler', 'title' => 'Our Mission', 'text' => 'Deliver well-built spaces with honest pricing, clear timelines and a team that communicates every step of the way.'],
                    ['icon' => 'building', 'title' => 'Our Vision', 'text' => 'Be the most trusted construction partner in our community, known for quality that lasts for generations.'],
                    ['icon' => 'shield', 'title' => 'Our Values', 'text' => 'Safety first, integrity in every decision, respect for your home and budget, and pride in our craft.'],
                ],
                'css'             => $css('values'),
            ],
            'process' => [
                'background'      => '#ffffff',
                'title'           => 'How we work',
                'subtitle'        => 'A clear process from the first conversation to the final walkthrough.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'radius'          => 0,
                'stepsVisible'    => true,
                'caseartVisible'   => false,
                'caseartTransition' => 'right',
                'locksVisible'    => false,
                'steps'           => [
                    ['title' => 'Consultation', 'text' => 'We visit the site, listen to your goals and answer your questions.'],
                    ['title' => 'Planning & estimate', 'text' => 'You receive a detailed scope, timeline and transparent estimate.'],
                    ['title' => 'Construction', 'text' => 'Our crew builds with quality materials and keeps you updated weekly.'],
                    ['title' => 'Final walkthrough', 'text' => 'We review every detail together and stand behind our work.'],
                ],
                'css'             => $css('process'),
            ],
            'team' => [
                'background'      => '#f3f5f8',
                'title'           => 'Meet the team',
                'subtitle'        => 'Experienced people who take care of your project as if it were their own.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'center',
                'columns'         => 4,
                'radius'          => 12,
                'members'         => [$member, $member, $member, $member],
                'css'             => $css('team'),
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

        // Nossa história
        $a = self::storyLegacyImage($blk('story'));
        $d = $D['story'];
        $out['story'] = [
            'background'   => $this->color($a['background'] ?? '', 'story.background', $d['background'], $errors),
            'statsVisible' => (bool) ($a['statsVisible'] ?? $d['statsVisible']),
            'stats'        => [],
        ];
        // Globais (App\Content\BlockGlobals): Título, Subtítulo (o texto em parágrafos, salvo em text), Botão CTA e
        // Imagem absoluta (a antiga foto ao lado do texto, 2026-12-15)
        BlockGlobals::normalize(self::COMPONENT, 'story', $a, $out['story'], $d, $L, $this->media, $errors);
        foreach ($this->items($a['stats'] ?? null, $d['stats'], $L['statsMax'], 'story.stats', 'números', $errors) as $i => $st) {
            $value = clean_text($st['value'] ?? '', $L['statValueMax']);
            $label = clean_text($st['label'] ?? '', $L['statLabelMax']);
            if ($out['story']['statsVisible'] && ($value === '' || $label === '')) {
                $errors["story.stats.{$i}"] = 'Preencha o número e a descrição.';
            }
            $out['story']['stats'][] = [
                'value' => $value, 'label' => $label,
                'textColors' => TextColors::normalize($st, ['value', 'label'], "story.stats.{$i}", $errors),
            ];
        }
        $out['story']['css'] = $this->css($a, 'story', $errors);

        // Missão, visão e valores
        $v = $blk('values');
        $out['values'] = $this->head($v, 'values', $D['values'], $errors) + [
            'columns' => in_array((int) ($v['columns'] ?? 0), $L['columns'], true) ? (int) $v['columns'] : $D['values']['columns'],
            'radius'  => $this->clamp($v['radius'] ?? null, 0, $L['cardRadiusMax'], $D['values']['radius']),
            'itemsVisible' => (bool) ($v['itemsVisible'] ?? $D['values']['itemsVisible']),
            'locksVisible' => (bool) ($v['locksVisible'] ?? $D['values']['locksVisible']),
        ] + $this->cardVariants($v, $D['values'], 'values', $errors);
        if ($out['values']['locksVisible']) {
            $out['values']['itemsVisible'] = false; // só um de Cards | Locks (como Serviços | Serviços 2)
        }
        $out['values']['css'] = $this->css($v, 'values', $errors);

        // Como trabalhamos
        $p = $blk('process');
        $out['process'] = $this->head($p, 'process', $D['process'], $errors) + [
            'radius' => $this->clamp($p['radius'] ?? null, 0, $L['cardRadiusMax'], 0),
            'stepsVisible' => empty($p['caseartVisible']) && empty($p['locksVisible']) && (bool) ($p['stepsVisible'] ?? $D['process']['stepsVisible']),
            'locksVisible' => empty($p['caseartVisible']) && (bool) ($p['locksVisible'] ?? false),
            'caseartVisible' => (bool) ($p['caseartVisible'] ?? false),
            'caseartTransition' => is_string($p['caseartTransition'] ?? null) && isset($L['caseartTransitions'][$p['caseartTransition']]) ? $p['caseartTransition'] : 'right',
            'steps' => [],
        ];
        foreach ($this->items($p['steps'] ?? null, $D['process']['steps'], $L['stepsMax'], 'process.steps', 'etapas', $errors) as $i => $st) {
            $step = ['title' => clean_text($st['title'] ?? '', $L['itemTitleMax']), 'text' => clean_text($st['text'] ?? '', $L['itemTextMax'])];
            if ($step['title'] === '') {
                $errors["process.steps.{$i}.title"] = 'Título obrigatório.';
            }
            $step['textColors'] = TextColors::normalize($st, ['title', 'text'], "process.steps.{$i}", $errors);
            $step['image'] = $this->image($st['image'] ?? null, 'about-img', "process.steps.{$i}.image", $errors);
            $step['alt'] = clean_text($st['alt'] ?? '', $L['imageAltMax']);
            $look = (array) ($st['appearance'] ?? []);
            $step['appearance'] = ['align' => in_array($look['align'] ?? '', ['left', 'center', 'right'], true) ? $look['align'] : 'left'];
            foreach (['bg', 'number'] as $key) {
                $value = $look[$key] ?? '';
                $step['appearance'][$key] = hex_color($value) ?? '';
                if ($value !== '' && $step['appearance'][$key] === '') {
                    $errors["process.steps.{$i}.appearance.{$key}"] = 'Cor inválida. Use #RRGGBB.';
                }
            }
            $out['process']['steps'][] = $step;
        }
        $out['process']['css'] = $this->css($p, 'process', $errors);

        // Equipe
        $t = $blk('team');
        $out['team'] = $this->head($t, 'team', $D['team'], $errors) + [
            'columns' => in_array((int) ($t['columns'] ?? 0), $L['columns'], true) ? (int) $t['columns'] : $D['team']['columns'],
            'radius'  => $this->clamp($t['radius'] ?? null, 0, $L['cardRadiusMax'], $D['team']['radius']),
            'members' => [],
        ];
        foreach ($this->items($t['members'] ?? null, $D['team']['members'], $L['membersMax'], 'team.members', 'pessoas', $errors) as $i => $m) {
            $member = [
                'photo' => $this->image($m['photo'] ?? null, 'team-img', "team.members.{$i}.photo", $errors),
                'alt'   => clean_text($m['alt'] ?? '', $L['imageAltMax']),
                'name'  => clean_text($m['name'] ?? '', $L['personMax']),
                'role'  => clean_text($m['role'] ?? '', $L['personRoleMax']),
            ];
            if ($member['name'] === '') {
                $errors["team.members.{$i}.name"] = 'Nome obrigatório.';
            }
            $member['textColors'] = TextColors::normalize($m, ['name', 'role'], "team.members.{$i}", $errors);
            $out['team']['members'][] = $member;
        }
        $out['team']['css'] = $this->css($t, 'team', $errors);

        // Imagem de fundo de cada bloco (Estilo › Imagem de fundo; App\Content\BlockBg), como o Sobre da Home
        foreach (['story', 'values', 'process', 'team'] as $k) {
            $out[$k]['bg'] = BlockBg::normalize(is_array($in[$k] ?? null) ? ($in[$k]['bg'] ?? null) : null, $this->media, "{$k}.bg", $errors);
        }
        // Nome dos elementos desta página (2026-12-17): só no editor; vazio volta ao nome padrão
        $out['elementNames'] = ElementNames::normalize($in['elementNames'] ?? null);
        // Nome do bloco (Config ⚙, 2026-12-13): âncora e nome de cada bloco, como o Sobre da Home
        BlockName::normalizeAll($in, $out, ['story', 'values', 'process', 'team'], $errors);
        // Topo da página › Nome do bloco = endereço da página (2026-12-14; App\Content\PageRoutes): sem nome, o padrão
        unset($out['hero']['blockName']);
        if (($heroName = PageRoutes::normalizeName(is_array($in['hero'] ?? null) ? ($in['hero']['blockName'] ?? null) : null, 'about', $errors)) !== null) {
            $out['hero']['blockName'] = $heroName;
        }

        return [$out, $errors];
    }
}
