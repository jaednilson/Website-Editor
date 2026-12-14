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
        'seoTitleMax'       => 70,
        'seoDescriptionMax' => 170,
        'titleMax'          => 100,
        'subtitleMax'       => 240,
        'labelMax'          => 40,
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
        'itemTitleMax'      => 60,
        'itemTextMax'       => 260,
        'stepsMax'          => 6,
        'membersMax'        => 8,
        'personMax'         => 60,
        'personRoleMax'     => 60,
        'columns'           => [2, 3, 4],
        'icons'             => HomeSchema::ICONS,
        'memberPlaceholder' => self::MEMBER_PLACEHOLDER,
    ];

    /** Blocos da página, na ordem padrão (ordem e liga/desliga em PageBlocks). */
    public const BLOCKS = ['hero', 'story', 'values', 'process', 'team'];

    /** Nome dos membros de exemplo (o editor avisa enquanto existir). */
    public const MEMBER_PLACEHOLDER = 'Team member';

    /** CSS personalizado: seletor de cada escopo, por bloco. */
    public const SCOPES = [
        'hero'    => ['hero' => '.site-banner-small', 'title' => '.site-banner-small .site-banner-small__title', 'subtitle' => '.site-banner-small .site-banner-small__subtitle', 'nav' => '.site-banner-small .site-banner-small__crumbs'],
        'story'   => ['story' => '.page-story', 'title' => '.page-story .page-story__title', 'text' => '.page-story .page-story__text', 'stats' => '.page-story .page-story__stats', 'image' => '.page-story .page-story__media'],
        'values'  => ['values' => '.page-values', 'title' => '.page-values .page-head__title', 'subtitle' => '.page-values .page-head__subtitle', 'item' => '.page-values .page-values__card'],
        'process' => ['process' => '.page-process', 'title' => '.page-process .page-head__title', 'subtitle' => '.page-process .page-head__subtitle', 'item' => '.page-process .page-process__step'],
        'team'    => ['team' => '.page-team', 'title' => '.page-team .page-head__title', 'subtitle' => '.page-team .page-head__subtitle', 'item' => '.page-team .page-team__member'],
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public static function defaults(): array
    {
        $css = static fn (string $block): array => array_fill_keys(array_keys(self::SCOPES[$block]), '');
        $member = ['photo' => null, 'alt' => '', 'name' => self::MEMBER_PLACEHOLDER, 'role' => 'Role · Replace with a real person'];
        return [
            'blocks' => PageBlocks::defaults(self::BLOCKS),
            'seo' => [
                'title'       => 'About Us — Advantage Construction Group',
                'description' => 'Meet Advantage Construction Group: our story, values and the team that delivers quality residential and commercial construction on time and on budget.',
            ],
            'hero' => [
                'background'      => ['color' => '#0f2a44', 'image' => null, 'imageMobile' => null, 'overlay' => 60, 'focus' => 'center center', 'focusMobile' => null],
                'title'           => 'About Advantage Construction Group',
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
                'text'         => "Advantage Construction Group was founded with a simple idea: construction should be done right, on schedule and with clear communication from start to finish.\n\nToday we deliver residential and commercial projects across the region, from new homes and additions to office fit-outs and full renovations. Every project is led by one dedicated team that plans, builds and stands behind the work.",
                'titleSize'    => 40,
                'statsVisible' => true,
                'stats'        => [
                    ['value' => '15+', 'label' => 'Years of experience'],
                    ['value' => '300+', 'label' => 'Projects delivered'],
                    ['value' => '100%', 'label' => 'Licensed & insured'],
                ],
                'image'        => null,
                'imageVisible' => true,
                'imageAlt'     => '',
                'imageSide'    => 'right',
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
        $h = $blk('hero');
        $d = $D['hero'];
        $bg = is_array($h['background'] ?? null) ? $h['background'] : $d['background'];
        $out['hero'] = [
            'background' => $this->heroBackground($bg, $d['background'], $errors),
            'title'             => $this->required($h, 'title', $L['titleMax'], 'hero.title', 'O título é obrigatório (é o h1 da página, importante para o Google).', $errors),
            'subtitle'          => clean_text($h['subtitle'] ?? '', $L['subtitleMax']),
            'subtitleVisible'   => (bool) ($h['subtitleVisible'] ?? $d['subtitleVisible']),
            'breadcrumbVisible' => (bool) ($h['breadcrumbVisible'] ?? $d['breadcrumbVisible']),
            'titleSize'         => $this->clamp($h['titleSize'] ?? null, $L['heroTitleSizeMin'], $L['heroTitleSizeMax'], $d['titleSize']),
            'align'             => in_array($h['align'] ?? '', ['left', 'center'], true) ? $h['align'] : $d['align'],
        ];
        $this->visibleText($out['hero'], 'subtitle', 'subtitleVisible', 'hero.subtitle', $errors);
        $out['hero']['css'] = $this->css($h, 'hero', $errors);
        $out['hero']['textColors'] = TextColors::normalize($h, ['title', 'subtitle', 'nav'], 'hero', $errors);
        BlockText::nav($h, $out['hero']); // Navegação (2026-12-14): Tamanho e Espessura do caminho Home › Página
        // Título e Subtítulo = componentes do Banner (espessura, largura, tamanho e Mobile; App\Content\BlockText)
        BlockText::normalize($h, $out['hero'], 'title', $L['heroTitleSizeMin'], $L['heroTitleSizeMax'], BlockText::HERO_DEFAULTS);
        BlockText::normalize($h, $out['hero'], 'subtitle', $L['subtitleSizeMin'], $L['subtitleSizeMax'], BlockText::HERO_DEFAULTS);

        // Nossa história
        $a = $blk('story');
        $d = $D['story'];
        $out['story'] = [
            'background'   => $this->color($a['background'] ?? '', 'story.background', $d['background'], $errors),
            'eyebrow'      => clean_text($a['eyebrow'] ?? '', $L['labelMax']),
            'title'        => $this->required($a, 'title', $L['titleMax'], 'story.title', 'O título é obrigatório.', $errors),
            'text'         => self::paragraphs($a['text'] ?? '', $L['storyTextMax']),
            'textColors'   => TextColors::normalize($a, ['title', 'text', 'eyebrow'], 'story', $errors),
            'titleSize'    => $this->clamp($a['titleSize'] ?? null, $L['titleSizeMin'], $L['titleSizeMax'], $d['titleSize']),
            'statsVisible' => (bool) ($a['statsVisible'] ?? $d['statsVisible']),
            'stats'        => [],
        ];
        // Componentes "Título" e "Texto" (os mesmos do Banner): espessura, largura, tamanho e Mobile
        BlockText::normalize($a, $out['story'], 'title', $L['titleSizeMin'], $L['titleSizeMax']);
        BlockText::normalize($a, $out['story'], 'text', $L['storyTextSizeMin'], $L['storyTextSizeMax']);
        if ($out['story']['text'] === '') {
            $errors['story.text'] = 'Conte a história da empresa.';
        }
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
        $out['story']['image'] = $this->image($a['image'] ?? null, 'about-img', 'story.image', $errors);
        $out['story']['imageVisible'] = (bool) ($a['imageVisible'] ?? $d['imageVisible']);
        $out['story']['imageAlt'] = clean_text($a['imageAlt'] ?? '', $L['imageAltMax']);
        if ($out['story']['image'] !== null && $out['story']['imageVisible'] && $out['story']['imageAlt'] === '') {
            $errors['story.imageAlt'] = 'Descreva a imagem (acessibilidade e SEO).';
        }
        $out['story']['imageSide'] = in_array($a['imageSide'] ?? '', ['left', 'right'], true) ? $a['imageSide'] : $d['imageSide'];
        $out['story']['imageRadius'] = $this->clamp($a['imageRadius'] ?? null, 0, $L['imageRadiusMax'], $d['imageRadius']);
        $out['story']['css'] = $this->css($a, 'story', $errors);

        // Missão, visão e valores
        $v = $blk('values');
        $out['values'] = $this->head($v, 'values', $D['values'], $errors) + [
            'columns' => in_array((int) ($v['columns'] ?? 0), $L['columns'], true) ? (int) $v['columns'] : $D['values']['columns'],
            'radius'  => $this->clamp($v['radius'] ?? null, 0, $L['cardRadiusMax'], $D['values']['radius']),
            'items'   => [],
        ];
        foreach ($this->items($v['items'] ?? null, $D['values']['items'], $L['itemsMax'], 'values.items', 'cards', $errors) as $i => $it) {
            $item = [
                'icon'  => isset(HomeSchema::ICONS[$it['icon'] ?? '']) ? $it['icon'] : 'home',
                'title' => clean_text($it['title'] ?? '', $L['itemTitleMax']),
                'text'  => clean_text($it['text'] ?? '', $L['itemTextMax']),
            ];
            if ($item['title'] === '') {
                $errors["values.items.{$i}.title"] = 'Título obrigatório.';
            }
            $item['textColors'] = TextColors::normalize($it, ['title', 'text'], "values.items.{$i}", $errors);
            $out['values']['items'][] = $item;
        }
        $out['values']['css'] = $this->css($v, 'values', $errors);

        // Como trabalhamos
        $p = $blk('process');
        $out['process'] = $this->head($p, 'process', $D['process'], $errors) + ['steps' => []];
        foreach ($this->items($p['steps'] ?? null, $D['process']['steps'], $L['stepsMax'], 'process.steps', 'etapas', $errors) as $i => $st) {
            $step = ['title' => clean_text($st['title'] ?? '', $L['itemTitleMax']), 'text' => clean_text($st['text'] ?? '', $L['itemTextMax'])];
            if ($step['title'] === '') {
                $errors["process.steps.{$i}.title"] = 'Título obrigatório.';
            }
            $step['textColors'] = TextColors::normalize($st, ['title', 'text'], "process.steps.{$i}", $errors);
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
