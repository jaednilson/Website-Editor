<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Página nova do Gerenciamento de páginas (2026-12-18; App\Content\SitePages): componente "page-04", "page-05"…
 * Por enquanto só o Topo da página (.site-banner-small), entre o header e o footer globais.
 *  hero  topo da página: h1, subtítulo, trilha, imagem opcional (o mesmo das páginas fixas)
 *  seo   título e descrição da página
 * No editor e no registro de blocos (BlockRegistry) o componente se chama "page", para todas as páginas novas.
 */
final class CustomPageSchema
{
    use PageSchemaTools;

    public const LIMITS = [
        'seoTitleMax'       => 70,
        'seoDescriptionMax' => 170,
        'titleMax'          => 100,
        'subtitleMax'       => 240,
        'heroSubtitleMax'   => 1000,
        'labelMax'          => 40,
        'eyebrowMax'        => 60,
        'eyebrowSizeMin'    => 10,
        'eyebrowSizeMax'    => 32,
        'imageAltMax'       => 160,
        'imageRadiusMax'    => 40,
        'heroTitleSizeMin'  => 28,
        'heroTitleSizeMax'  => 72,
        'titleSizeMin'      => 24,
        'titleSizeMax'      => 64,
        'navSizeMin'        => 10,
        'navSizeMax'        => 24,
        'subtitleSizeMin'   => 14,
        'subtitleSizeMax'   => 32,
        'overlayMin'        => 0,
        'overlayMax'        => 100,
    ];

    public const BLOCKS = ['hero'];
    /** Nome no registro de blocos (App\Content\BlockRegistry) e no editor. */
    private const COMPONENT = 'page';

    public const SCOPES = [
        'hero' => ['hero' => '.site-banner-small', 'title' => '.site-banner-small .site-banner-small__title', 'subtitle' => '.site-banner-small .site-banner-small__subtitle', 'nav' => '.site-banner-small .site-banner-small__crumbs', 'button' => '.site-banner-small .block-cta__btn', 'image' => '.site-banner-small .block-image', 'relImage' => '.site-banner-small .block-rel-image', 'eyebrow' => '.site-banner-small .block-eyebrow', 'stats' => '.site-banner-small .block-stats'],
    ];

    /** @param string $page componente da página ("page-04"): endereço padrão e Nome do bloco do Topo */
    public function __construct(private readonly MediaLibrary $media, private readonly string $page = 'page')
    {
    }

    public static function defaults(string $title = 'New page'): array
    {
        return [
            'blocks' => PageBlocks::defaults(self::BLOCKS),
            'seo' => [
                'title'       => $title,
                'description' => "{$title}: learn more about our work, our services and how we can help with your next project.",
            ],
            'hero' => [
                'background'        => ['color' => '#0f2a44', 'image' => null, 'imageMobile' => null, 'overlay' => 60, 'focus' => 'center center', 'focusMobile' => null],
                'title'             => $title,
                'subtitle'          => '',
                'subtitleVisible'   => false,
                'breadcrumbVisible' => true,
                'titleSize'         => 52,
                'align'             => 'left',
                'css'               => array_fill_keys(array_keys(self::SCOPES['hero']), ''),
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

        $s = is_array($in['seo'] ?? null) ? $in['seo'] : $D['seo'];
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

        $out['hero'] = $this->hero(is_array($in['hero'] ?? null) ? $in['hero'] : $D['hero'], $D['hero'], $errors);
        // Topo da página › Nome do bloco = endereço da página (PageRoutes): sem nome, o padrão
        unset($out['hero']['blockName']);
        if (($heroName = PageRoutes::normalizeName(is_array($in['hero'] ?? null) ? ($in['hero']['blockName'] ?? null) : null, $this->page, $errors)) !== null) {
            $out['hero']['blockName'] = $heroName;
        }

        return [$out, $errors];
    }

    /** CSS do bloco (CSS personalizado de cada parte). */
    public static function pageCss(string $block, array $b): string
    {
        return self::blockCss($block, $b);
    }
}
