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
 *  cta      chamada final (título, texto, botão)
 *  seo      título e descrição da página para o Google
 * Erros com chaves "<bloco>.<campo>".
 */
final class AboutPageSchema
{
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
        'overlayMin'        => 30,
        'overlayMax'        => 95,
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

    /** Nome dos membros de exemplo (o editor avisa enquanto existir). */
    public const MEMBER_PLACEHOLDER = 'Team member';

    /** CSS personalizado: seletor de cada escopo, por bloco. */
    public const SCOPES = [
        'hero'    => ['hero' => '.about-hero', 'title' => '.about-hero .about-hero__title', 'subtitle' => '.about-hero .about-hero__subtitle'],
        'story'   => ['story' => '.about-story', 'title' => '.about-story .about-story__title', 'text' => '.about-story .about-story__text', 'stats' => '.about-story .about-story__stats', 'image' => '.about-story .about-story__media'],
        'values'  => ['values' => '.about-values', 'title' => '.about-values .about-head__title', 'subtitle' => '.about-values .about-head__subtitle', 'item' => '.about-values .about-values__card'],
        'process' => ['process' => '.about-process', 'title' => '.about-process .about-head__title', 'subtitle' => '.about-process .about-head__subtitle', 'item' => '.about-process .about-process__step'],
        'team'    => ['team' => '.about-team', 'title' => '.about-team .about-head__title', 'subtitle' => '.about-team .about-head__subtitle', 'item' => '.about-team .about-team__member'],
        'cta'     => ['cta' => '.about-cta', 'title' => '.about-cta .about-cta__title', 'text' => '.about-cta .about-cta__text', 'button' => '.about-cta .about-cta__btn'],
    ];

    public function __construct(private readonly MediaLibrary $media)
    {
    }

    public static function defaults(): array
    {
        $css = static fn (string $block): array => array_fill_keys(array_keys(self::SCOPES[$block]), '');
        $member = ['photo' => null, 'alt' => '', 'name' => self::MEMBER_PLACEHOLDER, 'role' => 'Role · Replace with a real person'];
        return [
            'seo' => [
                'title'       => 'About Us — Advantage Construction Group',
                'description' => 'Meet Advantage Construction Group: our story, values and the team that delivers quality residential and commercial construction on time and on budget.',
            ],
            'hero' => [
                'background'      => ['color' => '#0f2a44', 'image' => null, 'overlay' => 60, 'focus' => 'center center'],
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
            'cta' => [
                'background'  => '#0f2a44',
                'title'       => 'Let’s build something great together',
                'text'        => 'Tell us about your project and get a free, no-obligation estimate.',
                'textVisible' => true,
                'titleSize'   => 44,
                'button'      => ['visible' => true, 'label' => 'Get a Free Estimate', 'href' => '/contact'],
                'buttonStyle' => ButtonStyle::defaults(8),
                'css'         => $css('cta'),
            ],
        ];
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        $D = self::defaults();
        $L = self::LIMITS;
        $errors = [];
        $out = [];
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
            'background' => [
                'color'   => $this->color($bg['color'] ?? '', 'hero.background.color', $d['background']['color'], $errors),
                'image'   => $this->image($bg['image'] ?? null, 'banner-bg', 'hero.background.image', $errors),
                'overlay' => $this->clamp($bg['overlay'] ?? null, $L['overlayMin'], $L['overlayMax'], $d['background']['overlay']),
                'focus'   => in_array($bg['focus'] ?? '', HomeSchema::FOCUS, true) ? $bg['focus'] : $d['background']['focus'],
            ],
            'title'             => $this->required($h, 'title', $L['titleMax'], 'hero.title', 'O título é obrigatório (é o h1 da página, importante para o Google).', $errors),
            'subtitle'          => clean_text($h['subtitle'] ?? '', $L['subtitleMax']),
            'subtitleVisible'   => (bool) ($h['subtitleVisible'] ?? $d['subtitleVisible']),
            'breadcrumbVisible' => (bool) ($h['breadcrumbVisible'] ?? $d['breadcrumbVisible']),
            'titleSize'         => $this->clamp($h['titleSize'] ?? null, $L['heroTitleSizeMin'], $L['heroTitleSizeMax'], $d['titleSize']),
            'align'             => in_array($h['align'] ?? '', ['left', 'center'], true) ? $h['align'] : $d['align'],
        ];
        $this->visibleText($out['hero'], 'subtitle', 'subtitleVisible', 'hero.subtitle', $errors);
        $out['hero']['css'] = $this->css($h, 'hero', $errors);

        // Nossa história
        $a = $blk('story');
        $d = $D['story'];
        $out['story'] = [
            'background'   => $this->color($a['background'] ?? '', 'story.background', $d['background'], $errors),
            'eyebrow'      => clean_text($a['eyebrow'] ?? '', $L['labelMax']),
            'title'        => $this->required($a, 'title', $L['titleMax'], 'story.title', 'O título é obrigatório.', $errors),
            'text'         => self::paragraphs($a['text'] ?? '', $L['storyTextMax']),
            'titleSize'    => $this->clamp($a['titleSize'] ?? null, $L['titleSizeMin'], $L['titleSizeMax'], $d['titleSize']),
            'statsVisible' => (bool) ($a['statsVisible'] ?? $d['statsVisible']),
            'stats'        => [],
        ];
        if ($out['story']['text'] === '') {
            $errors['story.text'] = 'Conte a história da empresa.';
        }
        foreach ($this->items($a['stats'] ?? null, $d['stats'], $L['statsMax'], 'story.stats', 'números', $errors) as $i => $st) {
            $value = clean_text($st['value'] ?? '', $L['statValueMax']);
            $label = clean_text($st['label'] ?? '', $L['statLabelMax']);
            if ($out['story']['statsVisible'] && ($value === '' || $label === '')) {
                $errors["story.stats.{$i}"] = 'Preencha o número e a descrição.';
            }
            $out['story']['stats'][] = ['value' => $value, 'label' => $label];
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
            $out['team']['members'][] = $member;
        }
        $out['team']['css'] = $this->css($t, 'team', $errors);

        // Chamada final
        $c = $blk('cta');
        $d = $D['cta'];
        $out['cta'] = [
            'background'  => $this->color($c['background'] ?? '', 'cta.background', $d['background'], $errors),
            'title'       => $this->required($c, 'title', $L['titleMax'], 'cta.title', 'O título é obrigatório.', $errors),
            'text'        => clean_text($c['text'] ?? '', $L['subtitleMax']),
            'textVisible' => (bool) ($c['textVisible'] ?? $d['textVisible']),
            'titleSize'   => $this->clamp($c['titleSize'] ?? null, $L['titleSizeMin'], $L['titleSizeMax'], $d['titleSize']),
            'button'      => $this->button($c['button'] ?? null, $d['button'], 'cta.button', $errors),
            'buttonStyle' => ButtonStyle::normalize($c['buttonStyle'] ?? null, 'cta.buttonStyle', 8, $errors),
        ];
        $this->visibleText($out['cta'], 'text', 'textVisible', 'cta.text', $errors);
        $out['cta']['css'] = $this->css($c, 'cta', $errors);

        return [$out, $errors];
    }

    /** CSS de um bloco (estilo do botão + CSS personalizado), inline junto do bloco. */
    public static function blockCss(string $block, array $b): string
    {
        $out = '';
        if ($block === 'cta') {
            $out .= ButtonStyle::css('.about-cta .about-cta__btn', $b['buttonStyle'], 'cta-button', 'btn-cmp');
        }
        foreach (self::SCOPES[$block] as $key => $selector) {
            if (($b['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $b['css'][$key] . '}';
            }
        }
        return $out;
    }

    /** Parágrafos: linhas em branco separam parágrafos; o resto do texto é limpo. */
    public static function paragraphs(mixed $value, int $max): string
    {
        $raw = is_scalar($value) ? str_replace("\r", '', (string) $value) : '';
        $parts = array_filter(array_map(static fn ($p) => clean_text($p, $max), preg_split('/\n\s*\n/', $raw) ?: []), 'strlen');
        return mb_substr(implode("\n\n", $parts), 0, $max);
    }

    /** Cabeçalho de seção (título, subtítulo, tamanho, alinhamento) comum a vários blocos. */
    private function head(array $b, string $block, array $d, array &$errors): array
    {
        $L = self::LIMITS;
        $out = [
            'background'      => $this->color($b['background'] ?? '', "{$block}.background", $d['background'], $errors),
            'title'           => $this->required($b, 'title', $L['titleMax'], "{$block}.title", 'O título é obrigatório.', $errors),
            'subtitle'        => clean_text($b['subtitle'] ?? '', $L['subtitleMax']),
            'subtitleVisible' => (bool) ($b['subtitleVisible'] ?? $d['subtitleVisible']),
            'titleSize'       => $this->clamp($b['titleSize'] ?? null, $L['titleSizeMin'], $L['titleSizeMax'], $d['titleSize']),
            'headAlign'       => in_array($b['headAlign'] ?? '', HomeSchema::ALIGN, true) ? $b['headAlign'] : $d['headAlign'],
        ];
        $this->visibleText($out, 'subtitle', 'subtitleVisible', "{$block}.subtitle", $errors);
        return $out;
    }

    private function items(mixed $list, array $default, int $max, string $path, string $noun, array &$errors): array
    {
        $list = is_array($list) ? array_values($list) : $default;
        if (count($list) > $max) {
            $errors[$path] = "Máximo de {$max} {$noun}.";
            $list = array_slice($list, 0, $max);
        }
        if (!$list) {
            $errors[$path] = "Adicione pelo menos um item ou desligue o bloco.";
        }
        return array_map(static fn ($x) => is_array($x) ? $x : [], $list);
    }

    private function button(mixed $btn, array $default, string $path, array &$errors): array
    {
        $btn = is_array($btn) ? $btn : $default;
        $href = safe_href($btn['href'] ?? '');
        $out = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', self::LIMITS['labelMax']),
            'href'    => $href ?? '#',
        ];
        if ($out['visible']) {
            if ($out['label'] === '') {
                $errors["{$path}.label"] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors["{$path}.href"] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        return $out;
    }

    private function image(mixed $value, string $preset, string $path, array &$errors): ?array
    {
        if (empty($value)) {
            return null;
        }
        $media = $this->media->find($value, $preset);
        if ($media === null) {
            $errors[$path] = 'Imagem inválida ou inexistente.';
        }
        return $media;
    }

    private function css(array $b, string $block, array &$errors): array
    {
        $out = [];
        foreach (array_keys(self::SCOPES[$block]) as $key) {
            [$css, $error] = CssSanitizer::clean($b['css'][$key] ?? '');
            if ($error !== null) {
                $errors["{$block}.css.{$key}"] = $error;
            }
            $out[$key] = $css;
        }
        return $out;
    }

    private function color(mixed $value, string $path, string $default, array &$errors): string
    {
        $hex = hex_color($value);
        if ($hex === null) {
            $errors[$path] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        return $hex ?? $default;
    }

    private function required(array $b, string $key, int $max, string $path, string $message, array &$errors): string
    {
        $value = clean_text($b[$key] ?? '', $max);
        if ($value === '') {
            $errors[$path] = $message;
        }
        return $value;
    }

    private function visibleText(array $out, string $key, string $flag, string $path, array &$errors): void
    {
        if ($out[$flag] && $out[$key] === '') {
            $errors[$path] = 'Escreva o texto ou desligue-o em Elementos.';
        }
    }

    private function clamp(mixed $v, int $min, int $max, int $default): int
    {
        return max($min, min($max, is_numeric($v) ? (int) $v : $default));
    }
}
