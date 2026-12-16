<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Registro dos blocos (2026-12-15; docs/PLANO-COMPONENTES.md): cada bloco = elementos GLOBAIS + elementos ÚNICOS.
 *
 * Globais (o mesmo componente em todo bloco, a mesma janela no editor):
 *   eyebrow   Epígrafe — frase curta acima do título (liga/desliga em <bloco>.eyebrowVisible; pode ir para o Container).
 *             Entra em todo bloco sozinha (all()), menos no Footer; 'eyebrow' => false tira de um bloco.
 *   title     Título — tag h1 (sempre visível) | h2 (liga/desliga em <bloco>.titleVisible)
 *   subtitle  Subtítulo — campo "subtitle" (padrão) ou "text" (Sobre, Footer); liga/desliga em <campo>Visible
 *   button    Botão CTA — campo "button" (padrão) ou "cta" (onde "button" já é outro botão); <campo>Style
 *   image     Imagem absoluta — imagem solta no bloco (preset do arquivo)
 *   relImage  Imagem relativa — imagem NO FLUXO (não fica por cima do texto): depois do Botão CTA ou no Container.
 *             Entra em TODO bloco sozinha (all()); 'relImage' => false tira de um bloco.
 *   (title/subtitle: oneLine = texto sem quebras · subtitle: paragraphs = parágrafos, linha em branco separa)
 *   (image: fallback = outro preset onde o arquivo pode estar, ex.: fotos antigas · radius false = sem o
 *    Arredondamento na janela: Banner (sem imageRadius) e Serviços em detalhe (imageRadius = fotos dos serviços))
 *   sizes     padrões de tamanho/espessura/largura: block | hero | footer | own (BlockText::PRESETS)
 *   + o Container de cada bloco: "area" (área do bloco inteiro) | "row" (linha acima/abaixo do conteúdo)
 *
 * Únicos: só os ids dos elementos (as janelas ficam no editor, em panels/<componente>).
 * Limites (max/sizeMin/sizeMax): chaves do LIMITS do schema do componente.
 *
 * O editor recebe este registro em #ed-boot › blocks (PageController) e monta com ele a lista de Elementos,
 * as janelas dos globais, o arrastar para o Container e o "voltar" (frontend/editor/panels/globals.js).
 * Fase 1: o registro descreve o que cada bloco TEM hoje. Nossa história (Texto → Subtítulo, foto → Imagem
 * absoluta) e a Imagem absoluta do Footer entram na Fase 3.
 */
final class BlockRegistry
{
    private const H2 = 'Título da seção (h2).';
    private const SUB = 'Frase de apoio abaixo do título da seção.';

    /** Título e Subtítulo dos .site-block das páginas internas (mesmas chaves de LIMITS). */
    private const PAGE_TEXTS = [
        'title'    => ['tag' => 'h2', 'max' => 'titleMax', 'sizeMin' => 'titleSizeMin', 'sizeMax' => 'titleSizeMax', 'hint' => self::H2],
        'subtitle' => ['max' => 'subtitleMax', 'sizeMin' => 'subtitleSizeMin', 'sizeMax' => 'subtitleSizeMax', 'hint' => self::SUB],
    ];
    /** Topo da página (.site-banner-small): o mesmo em About, Services e Contact. */
    private const HERO = [
        'container' => 'area',
        'sizes'     => 'hero',
        'globals'   => [
            'title'    => ['tag' => 'h1', 'max' => 'titleMax', 'sizeMin' => 'heroTitleSizeMin', 'sizeMax' => 'heroTitleSizeMax', 'hint' => 'É o título principal da página (h1): o Google usa para entender do que a página trata.'],
            'subtitle' => ['max' => 'heroSubtitleMax', 'sizeMin' => 'subtitleSizeMin', 'sizeMax' => 'subtitleSizeMax', 'hint' => 'Frase de apoio abaixo do título.'],
            'button'   => [],
            'image'    => [],
        ],
        'unique' => ['hero-nav'],
    ];
    private const PAGE_BLOCK = ['container' => 'row', 'globals' => self::PAGE_TEXTS + ['button' => [], 'image' => []]];
    private const HOME_TEXTS = [
        'title'    => ['tag' => 'h2', 'max' => 'servicesTitleMax', 'sizeMin' => 'servicesTitleSizeMin', 'sizeMax' => 'servicesTitleSizeMax', 'hint' => self::H2],
        'subtitle' => ['max' => 'servicesSubtitleMax', 'sizeMin' => 'subtitleSizeMin', 'sizeMax' => 'subtitleSizeMax', 'hint' => self::SUB],
    ];

    public const BLOCKS = [
        'home' => [
            'banner' => [
                'container' => 'area',
                'sizes'     => 'own',
                'globals'   => [
                    'title'    => ['tag' => 'h1', 'oneLine' => true, 'max' => 'titleMax', 'sizeMin' => 'titleSizeMin', 'sizeMax' => 'titleSizeMax', 'hint' => 'É o título principal da página (h1): o Google usa para entender do que o site trata.'],
                    'subtitle' => ['oneLine' => true, 'max' => 'subtitleMax', 'sizeMin' => 'subtitleSizeMin', 'sizeMax' => 'subtitleSizeMax', 'hint' => 'Frase de apoio abaixo do título.'],
                    'button'   => [],
                    'image'    => ['preset' => 'banner-image', 'radius' => false], // a imagem do Banner não tem arredondamento
                ],
                'unique' => ['banner-slider', 'banner-down', 'cookies'],
            ],
            'services' => ['container' => 'row', 'globals' => self::HOME_TEXTS + ['button' => [], 'image' => []], 'unique' => ['services-cards', 'services-parallax']],
            'about' => [
                'container' => 'area',
                'sizes'     => 'own',
                'globals'   => [
                    'title'    => ['tag' => 'h2', 'oneLine' => true, 'max' => 'aboutTitleMax', 'sizeMin' => 'aboutTitleSizeMin', 'sizeMax' => 'aboutTitleSizeMax', 'hint' => self::H2],
                    'subtitle' => ['field' => 'text', 'oneLine' => true, 'max' => 'aboutTextMax', 'sizeMin' => 'aboutTextSizeMin', 'sizeMax' => 'aboutTextSizeMax', 'hint' => 'Apresente a empresa em poucas frases: experiência, diferenciais e compromisso.'],
                    'button'   => [],
                    'image'    => [],
                ],
                'unique' => ['about-stats'],
            ],
            'projects' => ['container' => 'row', 'globals' => self::HOME_TEXTS + ['button' => [], 'image' => []], 'unique' => ['projects-items']],
            'testimonials' => ['container' => 'row', 'globals' => self::HOME_TEXTS + ['button' => [], 'image' => []], 'unique' => ['testimonials-items']],
        ],
        'about' => [
            'hero'  => self::HERO,
            // Nossa história (2026-12-15): o Texto (parágrafos) é o Subtítulo global; a foto, a Imagem absoluta
            // (fotos antigas: preset about-img). A Epígrafe (antiga Chamada) virou global (2026-12-15).
            'story' => [
                // Protótipo (2026-12-15): Container do tamanho dos filhos, sem margens; Imagem relativa dentro do img_container
                'proto'     => true,
                'container' => 'row',
                'globals'   => [
                    'title'    => self::PAGE_TEXTS['title'],
                    'subtitle' => ['field' => 'text', 'paragraphs' => true, 'max' => 'storyTextMax', 'sizeMin' => 'storyTextSizeMin', 'sizeMax' => 'storyTextSizeMax', 'hint' => 'Conte como a empresa começou, o que faz hoje e o que a diferencia. Linha em branco separa parágrafos.'],
                    'button'   => [],
                    'image'    => ['fallback' => 'about-img'],
                ],
                'unique' => ['story-stats'],
            ],
            'values'  => self::PAGE_BLOCK + ['unique' => ['values-items']],
            'process' => self::PAGE_BLOCK + ['unique' => ['process-steps']],
            'team'    => self::PAGE_BLOCK + ['unique' => ['team-members']],
        ],
        'services' => [
            'hero'  => self::HERO,
            'list'  => ['container' => 'row', 'globals' => self::PAGE_TEXTS + ['button' => ['field' => 'cta'], 'image' => ['radius' => false]], 'unique' => ['list-items', 'list-button']],
            'why'   => self::PAGE_BLOCK + ['unique' => ['why-items']],
            'areas' => self::PAGE_BLOCK + ['unique' => ['areas-items']],
            'faq'   => self::PAGE_BLOCK + ['unique' => ['faq-items']],
        ],
        'contact' => [
            'hero' => self::HERO,
            'form' => ['container' => 'row', 'globals' => self::PAGE_TEXTS + ['button' => ['field' => 'cta'], 'image' => []], 'unique' => ['form-fields', 'form-button', 'form-info']],
        ],
        'footer' => [
            // Footer exatamente como um .site-block (com a Imagem absoluta, 2026-12-15)
            'contact' => [
                'container' => 'area',
                'sizes'     => 'footer',
                'globals'   => [
                    'title'    => ['tag' => 'h2', 'max' => 'contactTitleMax', 'sizeMin' => 'contactTitleSizeMin', 'sizeMax' => 'contactTitleSizeMax', 'hint' => 'Última chamada da página: convide o visitante a dar o próximo passo.'],
                    'subtitle' => ['field' => 'text', 'max' => 'contactTextMax', 'sizeMin' => 'contactTextSizeMin', 'sizeMax' => 'contactTextSizeMax', 'hint' => 'Uma frase curta reforçando a vantagem (ex.: orçamento grátis, sem compromisso).'],
                    'button'   => [],
                    'image'    => [],
                ],
                'unique' => ['contact-info'],
            ],
        ],
    ];

    /** Registro com os valores padrão preenchidos (campos, tag, preset), por componente → bloco. */
    public static function all(): array
    {
        $out = [];
        foreach (self::BLOCKS as $comp => $blocks) {
            foreach ($blocks as $block => $def) {
                $g = $def['globals'];
                // Epígrafe (menos no Footer) e Imagem relativa: globais de todo bloco (2026-12-15)
                $g = ($comp === 'footer' ? [] : ['eyebrow' => []]) + $g + ['relImage' => []];
                foreach (['eyebrow', 'relImage'] as $opt) {
                    if (($g[$opt] ?? null) === false) {
                        unset($g[$opt]);
                    }
                }
                foreach (['eyebrow' => ['max' => 'eyebrowMax', 'sizeMin' => 'eyebrowSizeMin', 'sizeMax' => 'eyebrowSizeMax'], 'title' => ['tag' => 'h2'], 'subtitle' => ['field' => 'subtitle'], 'button' => ['field' => 'button'], 'image' => ['preset' => 'block-image'], 'relImage' => ['preset' => 'block-image']] as $name => $defaults) {
                    if (isset($g[$name])) {
                        $g[$name] += $defaults;
                    }
                }
                $out[$comp][$block] = ['container' => $def['container'], 'sizes' => $def['sizes'] ?? 'block', 'globals' => $g, 'unique' => $def['unique'] ?? [], 'proto' => (bool) ($def['proto'] ?? false)];
            }
        }
        return $out;
    }

    /** Um bloco do registro (ou null). */
    public static function get(string $comp, string $block): ?array
    {
        return self::all()[$comp][$block] ?? null;
    }

    /**
     * Protótipo (2026-12-15; hoje só about.story): Container › Posição sem margens e do tamanho dos filhos, Modelos sem
     * Largura da coluna / Espaço entre imagem e texto, Imagem relativa dentro do img_container. Depois replica.
     * $comp null = qualquer página com um bloco $block marcado (ContainerElement::apply só recebe o id).
     */
    public static function isProto(?string $comp, string $block): bool
    {
        foreach (self::BLOCKS as $c => $blocks) {
            if (($comp === null || $comp === $c) && !empty($blocks[$block]['proto'])) {
                return true;
            }
        }
        return false;
    }

    /** Para o editor (#ed-boot › blocks). */
    public static function forEditor(): array
    {
        return self::all();
    }
}
