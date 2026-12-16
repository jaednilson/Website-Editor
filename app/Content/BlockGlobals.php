<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Validação dos elementos GLOBAIS de um bloco (Fase 2 de docs/PLANO-COMPONENTES.md, 2026-12-15).
 * Um código só para todo bloco, guiado pelo registro (App\Content\BlockRegistry):
 *
 *  Epígrafe   eyebrow + eyebrowVisible (obrigatória só quando ligada), eyebrowSize/Weight + Mobile; cor em textColors
 *  Título     title — h1: sempre visível e obrigatório; h2: titleVisible, obrigatório só quando ligado
 *  Subtítulo  <campo> (subtitle | text) + <campo>Visible, obrigatório só quando ligado
 *             Título e Subtítulo: cores (TextColors) e <campo>Size/Weight/Width + Mobile (HomeSchema::textElement)
 *  Botão CTA  <campo> (button | cta) { visible, label, href } + <campo>Style (ButtonStyle)
 *  Imagem absoluta  image, imageAlt, imageVisible, imageMobile, tamanho, aspecto, posição, imageRadius
 *  Imagem relativa  relImage, relImageSrcMobile (arquivo só do celular; null = o do Desktop), relImageAlt, relImageVisible, relImageMobile, relImageScale(+Mobile),
 *                   relImageAspect(+Mobile), relImageAlign(+Mobile), relImageMarginX/Y(+Mobile), relImageRadius;
 *                   protótipo (img_container): relImageSize, relImageBox, relImageMt/Mr/Mb/Ml (+Mobile)
 *                   — no fluxo do bloco
 *
 * O que é ÚNICO de cada bloco continua no normalize do bloco. HTML e CSS: App\Content\BlockAddons.
 */
final class BlockGlobals
{
    public const LABEL_MAX = 40;
    public const IMAGE_ALT_MAX = 160;
    public const IMAGE_RADIUS_MAX = 40;
    /** Imagem relativa › Margens (px): horizontal (dos lados) e vertical (em cima e embaixo). Padrão = o visual de antes. */
    public const REL_MARGIN = ['max' => 160, 'x' => 0, 'y' => 12];
    /** Imagem relativa › Foco: que parte da foto fica visível quando o Aspecto recorta (object-position). */
    public const REL_FOCUS = ['top' => '50% 0%', 'center' => '50% 50%', 'bottom' => '50% 100%'];
    /** img_container (protótipo): Tamanho da imagem em % do img_container; largura do img_container em px. */
    public const REL_BOX = ['sizeMin' => 10, 'boxMin' => 80, 'boxMax' => 1600];
    /** Botão de um bloco que ainda não tem nenhum (começa desligado). */
    public const BUTTON_DEFAULT = ['visible' => false, 'label' => 'Get a Free Estimate', 'href' => '/contact'];

    private const H1_REQUIRED = 'O título é obrigatório (é o h1 da página, importante para o Google).';
    private const TITLE_REQUIRED = 'Escreva o título ou desligue-o em Elementos.';
    private const SUBTITLE_REQUIRED = 'Escreva o subtítulo ou desligue-o em Elementos.';
    private const EYEBROW_REQUIRED = 'Escreva a epígrafe ou desligue-a em Elementos.';
    /** Epígrafe: o visual de sempre (.page-eyebrow: 0.875rem = 14 px, 700). Limites que faltarem no LIMITS. */
    public const EYEBROW = ['size' => 14, 'weight' => 700, 'max' => 60, 'sizeMin' => 10, 'sizeMax' => 32];

    /**
     * Normaliza os globais do bloco $block de $comp em $out.
     * $d = padrões do bloco · $L = LIMITS do schema · $opt:
     *   colors  list<string>  outros textos do bloco com cor (ex.: 'nav', 'eyebrow'), na mesma textColors
     *   image   false         o bloco ainda valida a imagem dele (Banner e Sobre da Home)
     */
    public static function normalize(string $comp, string $block, array $in, array &$out, array $d, array $L, ?MediaLibrary $media, array &$errors, array $opt = []): void
    {
        $reg = BlockRegistry::get($comp, $block);
        if ($reg === null) {
            throw new \LogicException("Bloco sem registro: {$comp}.{$block}");
        }
        $g = $reg['globals'];
        $sizes = BlockText::PRESETS[$reg['sizes']];
        $colors = [];

        if (isset($g['eyebrow'])) {
            self::eyebrowData($in, $out, $block, $g['eyebrow'], $d, $L, $errors);
            $colors[] = 'eyebrow';
        }
        if (isset($g['title'])) {
            $t = $g['title'];
            $out['title'] = self::clean($in['title'] ?? $d['title'] ?? '', $L[$t['max']], $t);
            if ($t['tag'] === 'h1') {
                if ($out['title'] === '') {
                    $errors["{$block}.title"] = self::H1_REQUIRED;
                }
            } else {
                $out['titleVisible'] = (bool) ($in['titleVisible'] ?? $d['titleVisible'] ?? true);
                if ($out['titleVisible'] && $out['title'] === '') {
                    $errors["{$block}.title"] = self::TITLE_REQUIRED;
                }
            }
            self::sizes($in, $out, 'title', $L[$t['sizeMin']], $L[$t['sizeMax']], $d, $sizes);
            $colors[] = 'title';
        }
        if (isset($g['subtitle'])) {
            $s = $g['subtitle'];
            $f = $s['field'];
            $out[$f] = self::clean($in[$f] ?? $d[$f] ?? '', $L[$s['max']], $s);
            $out["{$f}Visible"] = (bool) ($in["{$f}Visible"] ?? $d["{$f}Visible"] ?? true);
            if ($out["{$f}Visible"] && $out[$f] === '') {
                $errors["{$block}.{$f}"] = self::SUBTITLE_REQUIRED;
            }
            self::sizes($in, $out, $f, $L[$s['sizeMin']], $L[$s['sizeMax']], $d, $sizes);
            $colors[] = $f;
        }
        $colors = array_merge($colors, $opt['colors'] ?? []);
        if ($colors) {
            $out['textColors'] = TextColors::normalize($in, $colors, $block, $errors);
        }
        if (isset($g['button'])) {
            self::button($in, $out, $block, $g['button']['field'], $d, $L['labelMax'] ?? self::LABEL_MAX, $errors);
        }
        if (isset($g['image']) && ($opt['image'] ?? true) && $media !== null) {
            self::image($in, $out, $block, $g['image'], $media, $errors, $L['imageRadiusMax'] ?? self::IMAGE_RADIUS_MAX);
        }
        if (isset($g['relImage']) && $media !== null) {
            self::relImageData($in, $out, $block, $g['relImage'], $media, $errors, $L['imageRadiusMax'] ?? self::IMAGE_RADIUS_MAX);
        }
    }

    /**
     * Epígrafe (2026-12-15): frase curta acima do título, em todo bloco menos no Footer. Liga/desliga em
     * eyebrowVisible (sem o campo salvo: ligada se já houver texto, como a antiga Chamada da Nossa história).
     * Tamanho e espessura no Desktop e no Mobile (null = segue o Desktop); sem largura própria.
     */
    private static function eyebrowData(array $in, array &$out, string $block, array $g, array $d, array $L, array &$errors): void
    {
        $E = self::EYEBROW;
        $out['eyebrow'] = clean_line($in['eyebrow'] ?? $d['eyebrow'] ?? '', $L[$g['max']] ?? $E['max']);
        $out['eyebrowVisible'] = (bool) ($in['eyebrowVisible'] ?? $d['eyebrowVisible'] ?? ($out['eyebrow'] !== ''));
        if ($out['eyebrowVisible'] && $out['eyebrow'] === '') {
            $errors["{$block}.eyebrow"] = self::EYEBROW_REQUIRED;
        }
        $t = HomeSchema::textElement($in, 'eyebrow', ['eyebrowSize' => $E['size'], 'eyebrowWeight' => $E['weight'], 'eyebrowWidth' => 50],
            $L[$g['sizeMin']] ?? $E['sizeMin'], $L[$g['sizeMax']] ?? $E['sizeMax']);
        unset($t['eyebrowWidth'], $t['eyebrowWidthMobile']);
        $out += $t;
    }

    /**
     * Imagem relativa (2026-12-15): o clone da Imagem absoluta que fica NO FLUXO (não sobrepõe o texto).
     * Imagem (arquivo, texto alternativo, Tamanho e Aspecto do Desktop e do Mobile), Posição = alinhamento
     * (esquerda | centro | direita; Mobile null = segue o Desktop) e Estilo (arredondamento + CSS).
     * Começa desligada; o alinhamento inicial segue o do cabeçalho do bloco.
     */
    private static function relImageData(array $in, array &$out, string $block, array $g, MediaLibrary $media, array &$errors, int $radiusMax): void
    {
        $num = static fn ($v, int $min, int $max, int $def): int => is_numeric($v) ? max($min, min($max, (int) $v)) : $def;
        $aspect = static fn ($v): ?string => is_scalar($v) && array_key_exists((string) $v, HomeSchema::ASPECTS) ? (string) $v : null;
        $align = static fn ($v): ?string => in_array($v, HomeSchema::ALIGN, true) ? $v : null;
        $out['relImage'] = null;
        if (!empty($in['relImage'])) {
            $out['relImage'] = $media->find($in['relImage'], $g['preset']);
            if ($out['relImage'] === null) {
                $errors["{$block}.relImage"] = 'Imagem inválida ou inexistente.';
            }
        }
        // Imagem Mobile (2026-12-15): outro arquivo só para o celular; null = o celular usa a do Desktop
        $out['relImageSrcMobile'] = null;
        if (!empty($in['relImageSrcMobile'])) {
            $out['relImageSrcMobile'] = $media->find($in['relImageSrcMobile'], $g['preset']);
            if ($out['relImageSrcMobile'] === null) {
                $errors["{$block}.relImageSrcMobile"] = 'Imagem inválida ou inexistente.';
            }
        }
        $out['relImageVisible'] = (bool) ($in['relImageVisible'] ?? false);
        $out['relImageMobile'] = (bool) ($in['relImageMobile'] ?? false);
        $out['relImageAlt'] = clean_text($in['relImageAlt'] ?? '', self::IMAGE_ALT_MAX);
        if (($out['relImage'] !== null || $out['relImageSrcMobile'] !== null) && ($out['relImageVisible'] || $out['relImageMobile']) && $out['relImageAlt'] === '') {
            $errors["{$block}.relImageAlt"] = 'Descreva a imagem (acessibilidade e SEO).';
        }
        $out['relImageScale'] = $num($in['relImageScale'] ?? null, 10, 200, 100);
        $out['relImageScaleMobile'] = $num($in['relImageScaleMobile'] ?? null, 10, 200, $out['relImageScale']);
        $out['relImageAspect'] = $aspect($in['relImageAspect'] ?? '') ?? '';
        $out['relImageAspectMobile'] = array_key_exists('relImageAspectMobile', $in) ? ($aspect($in['relImageAspectMobile']) ?? $out['relImageAspect']) : $out['relImageAspect'];
        $out['relImageAlign'] = $align($in['relImageAlign'] ?? null) ?? $align($in['headAlign'] ?? null) ?? $align($in['align'] ?? null) ?? 'left';
        $out['relImageAlignMobile'] = $align($in['relImageAlignMobile'] ?? null);
        $out['relImageRadius'] = $num($in['relImageRadius'] ?? null, 0, $radiusMax, 16);
        // Foco do recorte (2026-12-15): center = como antes; Mobile null = segue o Desktop
        $focus = static fn ($v): ?string => is_string($v) && isset(self::REL_FOCUS[$v]) ? $v : null;
        $out['relImageFocus'] = $focus($in['relImageFocus'] ?? null) ?? 'center';
        $out['relImageFocusMobile'] = $focus($in['relImageFocusMobile'] ?? null);
        // Margens (2026-12-15): Desktop com padrão; Mobile null = segue o Desktop
        $M = self::REL_MARGIN;
        $out['relImageMarginX'] = $num($in['relImageMarginX'] ?? null, 0, $M['max'], $M['x']);
        $out['relImageMarginY'] = $num($in['relImageMarginY'] ?? null, 0, $M['max'], $M['y']);
        foreach (['X', 'Y'] as $axis) {
            $v = $in["relImageMargin{$axis}Mobile"] ?? null;
            $out["relImageMargin{$axis}Mobile"] = is_numeric($v) ? max(0, min($M['max'], (int) $v)) : null;
        }
        // img_container (protótipo, 2026-12-15; BlockRegistry::isProto): Tamanho da imagem (% do img_container),
        // Largura do img_container (px; null = automático = largura real × Tamanho antigo) e margens do img_container
        // dentro do Container (px; sem valor = as Margens antigas: vertical em cima/embaixo, horizontal dos lados).
        // Mobile null = segue o Desktop.
        $B = self::REL_BOX;
        $out['relImageSize'] = $num($in['relImageSize'] ?? null, $B['sizeMin'], 100, 100);
        $out['relImageBox'] = is_numeric($in['relImageBox'] ?? null) ? max($B['boxMin'], min($B['boxMax'], (int) $in['relImageBox'])) : null;
        $out['relImageSizeMobile'] = is_numeric($in['relImageSizeMobile'] ?? null) ? max($B['sizeMin'], min(100, (int) $in['relImageSizeMobile'])) : null;
        $out['relImageBoxMobile'] = is_numeric($in['relImageBoxMobile'] ?? null) ? max($B['boxMin'], min($B['boxMax'], (int) $in['relImageBoxMobile'])) : null;
        foreach (['Mt' => 'Y', 'Mr' => 'X', 'Mb' => 'Y', 'Ml' => 'X'] as $side => $old) {
            $out["relImage{$side}"] = $num($in["relImage{$side}"] ?? null, 0, $M['max'], $out["relImageMargin{$old}"]);
            $v = $in["relImage{$side}Mobile"] ?? null;
            $out["relImage{$side}Mobile"] = is_numeric($v) ? max(0, min($M['max'], (int) $v)) : null;
        }
    }

    // ---------------------------------------------------------------- HTML (Fase 3) ---------------------------------
    // Um markup só para os globais de todo bloco: classe global (block-title, block-subtitle, block-cta) + as classes
    // antigas do bloco (o CSS de cada bloco continua valendo), data-cel (arrastar para o Container) e as marcas do editor.

    /** Marcas do editor (só para o usuário logado). */
    private static function ed(bool $editable, array $attrs): string
    {
        return $editable ? ed_attrs($attrs) : '';
    }

    /**
     * Epígrafe (se ligada e com texto): <p class="page-eyebrow block-eyebrow"> (o visual da antiga Chamada da Nossa
     * história), data-cel="eyebrow" (pode entrar no Container). Tamanho/espessura só saem quando fogem do padrão.
     */
    public static function eyebrow(string $comp, string $block, array $b, bool $editable): string
    {
        $g = BlockRegistry::get($comp, $block)['globals']['eyebrow'] ?? null;
        if ($g === null || !($b['eyebrowVisible'] ?? false) || ($b['eyebrow'] ?? '') === '') {
            return '';
        }
        $cls = 'page-eyebrow block-eyebrow';
        $vars = '';
        foreach ([['eyebrowSize', 'size', 'px', self::EYEBROW['size']], ['eyebrowWeight', 'weight', '', self::EYEBROW['weight']]] as [$f, $k, $unit, $def]) {
            if (isset($b[$f]) && (int) $b[$f] !== $def) {
                $vars .= "--eb-{$k}:" . (int) $b[$f] . "{$unit};";
                $cls .= " block-eyebrow--{$k}";
            }
            if (($b["{$f}Mobile"] ?? null) !== null) {
                $vars .= "--eb-m-{$k}:" . (int) $b["{$f}Mobile"] . "{$unit};";
                $cls .= " block-eyebrow--m-{$k}";
            }
        }
        // Cor (TextColors) e tamanho no mesmo style
        $attrs = TextColors::attrs($b, 'eyebrow');
        if ($vars !== '') {
            $attrs = str_contains($attrs, ' style="')
                ? str_replace(' style="', ' style="' . e($vars), $attrs)
                : $attrs . ' style="' . e($vars) . '"';
        }
        return '<p class="' . $cls . '" data-cel="eyebrow"'
            . self::ed($editable, ['type' => "{$block}-eyebrow", 'label' => 'Epígrafe', 'text' => "{$block}.eyebrow"])
            . $attrs . '>' . t($b['eyebrow']) . '</p>';
    }

    /** Título (h1 sempre; h2 só se ligado). $cls = classes antigas do bloco. */
    public static function title(string $comp, string $block, array $b, bool $editable, string $cls = ''): string
    {
        $g = BlockRegistry::get($comp, $block)['globals']['title'] ?? null;
        if ($g === null || ($g['tag'] !== 'h1' && !BlockAddons::titleOn($b))) {
            return '';
        }
        return '<' . $g['tag'] . ' class="' . trim("{$cls} block-title") . '" id="' . e("{$block}-title") . '" data-cel="title"'
            . self::ed($editable, ['type' => "{$block}-title", 'label' => 'Título', 'text' => "{$block}.title"])
            . TextColors::attrs($b, 'title') . '>' . t($b['title']) . '</' . $g['tag'] . '>';
    }

    /**
     * Subtítulo (se ligado). Campo "text" entra no Container como "text" (Sobre, Footer, Nossa história).
     * paragraphs (Nossa história): um <div> com um <p> por parágrafo (linha em branco separa).
     */
    public static function subtitle(string $comp, string $block, array $b, bool $editable, string $cls = ''): string
    {
        $g = BlockRegistry::get($comp, $block)['globals']['subtitle'] ?? null;
        if ($g === null) {
            return '';
        }
        $f = $g['field'];
        if (!($b["{$f}Visible"] ?? true)) {
            return '';
        }
        $cel = $f === 'text' ? 'text' : 'subtitle';
        $class = trim("{$cls} block-subtitle");
        if ($g['paragraphs'] ?? false) {
            $html = '<div class="' . $class . '" data-cel="' . $cel . '"' . self::ed($editable, ['type' => "{$block}-{$f}", 'label' => 'Subtítulo']) . '>';
            foreach (explode("\n\n", $b[$f]) as $para) {
                $html .= '<p' . TextColors::attrs($b, $f) . '>' . t($para) . '</p>';
            }
            return $html . '</div>';
        }
        return '<p class="' . $class . '" data-cel="' . $cel . '"'
            . self::ed($editable, ['type' => "{$block}-{$f}", 'label' => 'Subtítulo', 'text' => "{$block}.{$f}"])
            . TextColors::attrs($b, $f) . '>' . t($b[$f]) . '</p>';
    }

    /** Botão CTA (se ligado). $wrap / $btn = classes antigas da caixa e do link (o estilo de cada bloco continua). */
    public static function cta(string $comp, string $block, array $b, bool $editable, string $wrap = '', string $btn = ''): string
    {
        $f = BlockRegistry::get($comp, $block)['globals']['button']['field'] ?? null;
        $c = $f !== null ? ($b[$f] ?? null) : null;
        if (!is_array($c) || !$c['visible']) {
            return '';
        }
        return '<div class="' . trim("block-cta {$wrap}") . '" data-cel="button">'
            . '<a class="' . trim("btn btn--accent block-cta__btn {$btn}") . '" href="' . e($c['href']) . '"' . self::ed($editable, ['type' => "{$block}-{$f}", 'label' => 'Botão CTA']) . '>'
            . '<span' . self::ed($editable, ['text' => "{$block}.{$f}.label"]) . '>' . e($c['label']) . '</span></a></div>';
    }

    /**
     * Imagem relativa (se ligada no computador ou no celular): no fluxo, data-cel="relImage" (pode entrar no Container).
     * Sem arquivo: nada para o visitante; no editor, o retângulo "falta imagem" no tamanho escolhido.
     */
    public static function relImage(string $comp, string $block, array $b, bool $editable): string
    {
        $g = BlockRegistry::get($comp, $block)['globals']['relImage'] ?? null;
        if ($g === null || !array_key_exists('relImageVisible', $b) || (!$b['relImageVisible'] && !$b['relImageMobile'])) {
            return '';
        }
        $img = $b['relImage'];
        $imgM = $b['relImageSrcMobile'] ?? null; // arquivo só do celular (null = o do Desktop)
        if ($img === null && $imgM === null && !$editable) {
            return '';
        }
        [$phW, $phH] = \App\Media\ImagePresets::get($g['preset'])['placeholder'];
        $i = $img ?? ['width' => $phW, 'height' => $phH];
        $natural = $i['width'] / max(1, $i['height']);
        $iM = $imgM ?? $i; // tamanho e proporção do celular saem da imagem do celular
        $naturalM = $iM['width'] / max(1, $iM['height']);
        $ratio = HomeSchema::ASPECTS[$b['relImageAspect']] ?? null;
        $ratioM = HomeSchema::ASPECTS[$b['relImageAspectMobile']] ?? null;
        $scale = $b['relImageScale'] / 100;
        $scaleM = $b['relImageScaleMobile'] / 100;
        $style = '--ri-w:' . (int) round($i['width'] * $scale) . 'px;--ri-r:' . round($ratio ?? $natural, 4)
            . ';--ri-w-m:' . (int) round($iM['width'] * $scaleM) . 'px;--ri-r-m:' . round($ratioM ?? $naturalM, 4)
            . ';--ri-radius:' . (int) $b['relImageRadius'] . 'px';
        $cls = 'block-rel-image block-rel-image--' . $b['relImageAlign']
            . ($b['relImageAlignMobile'] ? ' block-rel-image--m-' . $b['relImageAlignMobile'] : '')
            . ($b['relImageMobile'] ? '' : ' block-rel-image--no-mobile')
            // Visitante com só a imagem do celular: nada no computador
            . ($b['relImageVisible'] && ($img !== null || $editable) ? '' : ' block-rel-image--no-desktop')
            . ($imgM !== null ? ' block-rel-image--has-m' : '');
        $proto = BlockRegistry::isProto($comp, $block);
        // Topo da página (2026-12-15): sem Foco da imagem por enquanto — o salvo fica guardado, mas o recorte é no centro
        $noFocus = $proto || $block === 'hero';
        if ($proto) {
            // img_container (protótipo): largura própria, margens dentro do Container e a imagem em % dele; sem Foco
            // (recorte no centro). Os valores do celular saem sempre resolvidos (null = os do Desktop).
            $box = $b['relImageBox'] ?? (int) round($i['width'] * $scale);
            $boxM = $b['relImageBoxMobile'] ?? $b['relImageBox'] ?? (int) round($iM['width'] * $scaleM);
            $style .= ';--ri-box:' . (int) $box . 'px;--ri-box-m:' . (int) $boxM . 'px'
                . ';--ri-size:' . (int) ($b['relImageSize'] ?? 100) . '%;--ri-size-m:' . (int) ($b['relImageSizeMobile'] ?? $b['relImageSize'] ?? 100) . '%';
            foreach (['Mt' => 'mt', 'Mr' => 'mr', 'Mb' => 'mb', 'Ml' => 'ml'] as $side => $k) {
                $v = (int) ($b["relImage{$side}"] ?? 0);
                $style .= ";--ri-{$k}:{$v}px;--ri-{$k}-m:" . (int) ($b["relImage{$side}Mobile"] ?? $v) . 'px';
            }
            $cls .= ' img_container';
        } elseif ($block === 'hero') {
            // Topo da página (2026-12-15): a imagem fica dentro do img_container, que tem a largura da imagem
            // ("Wrap da imagem" removido; sem Foco)
        } elseif (!$noFocus && ($b['relImageFocus'] ?? 'center') !== 'center') {
            // Foco: só sai quando foge do centro
            $style .= ';--ri-pos:' . self::REL_FOCUS[$b['relImageFocus']];
        }
        if (!$noFocus && ($b['relImageFocusMobile'] ?? null) !== null) {
            $style .= ';--ri-pos-m:' . self::REL_FOCUS[$b['relImageFocusMobile']];
            $cls .= ' block-rel-image--m-focus';
        }
        // Margens: só saem quando fogem do padrão (horizontal = padding-inline da linha; vertical = margin-block)
        foreach ($proto ? [] : [['X', 'mx', self::REL_MARGIN['x']], ['Y', 'my', self::REL_MARGIN['y']]] as [$axis, $k, $def]) {
            $v = $b["relImageMargin{$axis}"] ?? $def;
            if ((int) $v !== $def) {
                $style .= ";--ri-{$k}:" . (int) $v . 'px';
                $cls .= " block-rel-image--{$k}";
            }
            $vm = $b["relImageMargin{$axis}Mobile"] ?? null;
            if ($vm !== null) {
                $style .= ";--ri-{$k}-m:" . (int) $vm . 'px';
                $cls .= " block-rel-image--m-{$k}";
            }
        }
        // Com imagem do celular: duas <img> (--d / --m) trocadas pelo CSS; loading=lazy não baixa a que está escondida
        $dCls = $imgM !== null ? 'block-rel-image__img block-rel-image__img--d' : 'block-rel-image__img';
        $inner = $img === null && $imgM !== null && !$editable ? '' : ($img
            ? \App\Media\Img::tag($img, [
                'alt' => $b['relImageAlt'], 'class' => $dCls,
                'sizes' => '(max-width: ' . (int) round($i['width'] * $scale) . 'px) 100vw, ' . (int) round($i['width'] * $scale) . 'px',
                'width' => $img['width'], 'height' => $img['height'],
            ])
            : \App\Media\Img::placeholder($g['preset'], $dCls, $scale, $ratio, $imgM !== null ? null : [$scaleM, $ratioM]));
        if ($imgM !== null) {
            $wM = (int) round($imgM['width'] * $scaleM);
            $inner .= \App\Media\Img::tag($imgM, [
                'alt' => $b['relImageAlt'], 'class' => 'block-rel-image__img block-rel-image__img--m',
                'sizes' => "(max-width: {$wM}px) 100vw, {$wM}px",
                'width' => $imgM['width'], 'height' => $imgM['height'],
            ]);
        }
        return '<div class="' . e($cls) . '" data-cel="relImage" style="' . e($style) . '"'
            . self::ed($editable, ['type' => "{$block}-rel-image", 'label' => 'Imagem relativa']) . '>'
            . ($block === 'hero' && !$proto
                ? '<div class="img_container"><div class="block-rel-image__frame">' . $inner . '</div></div></div>'
                : '<div class="block-rel-image__frame">' . $inner . '</div></div>');
    }

    /** Epígrafe + Título + Subtítulo + Botão CTA + Imagem relativa, nessa ordem. $o: title, subtitle, wrap, btn (classes antigas). */
    public static function head(string $comp, string $block, array $b, bool $editable, array $o = []): string
    {
        return self::eyebrow($comp, $block, $b, $editable)
            . self::title($comp, $block, $b, $editable, $o['title'] ?? '')
            . self::subtitle($comp, $block, $b, $editable, $o['subtitle'] ?? '')
            . self::cta($comp, $block, $b, $editable, $o['wrap'] ?? '', $o['btn'] ?? '')
            . self::relImage($comp, $block, $b, $editable);
    }

    /** Texto do Título/Subtítulo: uma linha só (oneLine, ex.: Banner e Sobre) ou com quebras. */
    private static function clean(mixed $value, int $max, array $g): string
    {
        if ($g['paragraphs'] ?? false) {
            return self::paragraphs($value, $max);
        }
        return ($g['oneLine'] ?? false) ? clean_line($value, $max) : clean_text($value, $max);
    }

    /** Parágrafos: linhas em branco separam parágrafos; o resto do texto é limpo. */
    public static function paragraphs(mixed $value, int $max): string
    {
        $raw = is_scalar($value) ? str_replace("\r", '', (string) $value) : '';
        $parts = array_filter(array_map(static fn ($p) => clean_text($p, $max), preg_split('/\n\s*\n/', $raw) ?: []), 'strlen');
        return mb_substr(implode("\n\n", $parts), 0, $max);
    }

    /**
     * Tamanho, espessura e largura (+ Mobile). Padrões: os do conjunto do bloco (BlockText::PRESETS);
     * o que o conjunto não define vem dos padrões do bloco ($d: titleSize, …).
     */
    private static function sizes(array $in, array &$out, string $f, int $min, int $max, array $d, array $preset): void
    {
        $p = $preset[$f] ?? [];
        $def = [
            "{$f}Size"   => $p['Size'] ?? $d["{$f}Size"],
            "{$f}Weight" => $p['Weight'] ?? $d["{$f}Weight"],
            "{$f}Width"  => $preset ? 50 : ($d["{$f}Width"] ?? 50),
        ];
        $out += HomeSchema::textElement($in, $f, $def, $min, $max);
    }

    /** Botão CTA { visible, label, href } + estilo. */
    private static function button(array $in, array &$out, string $block, string $f, array $d, int $labelMax, array &$errors): void
    {
        $b = is_array($in[$f] ?? null) ? $in[$f] : (is_array($d[$f] ?? null) ? $d[$f] : self::BUTTON_DEFAULT);
        $href = safe_href($b['href'] ?? '');
        $out[$f] = [
            'visible' => (bool) ($b['visible'] ?? false),
            'label'   => clean_text($b['label'] ?? '', $labelMax),
            'href'    => $href ?? '#',
        ];
        if ($out[$f]['visible']) {
            if ($out[$f]['label'] === '') {
                $errors["{$block}.{$f}.label"] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors["{$block}.{$f}.href"] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        $out[$f . 'Style'] = ButtonStyle::normalize($in[$f . 'Style'] ?? null, "{$block}.{$f}Style", 8, $errors);
    }

    /** Imagem absoluta: imagem solta no bloco, a mesma do Sobre/Banner (HomeSchema::floatImage). */
    private static function image(array $in, array &$out, string $block, array $g, MediaLibrary $media, array &$errors, int $radiusMax): void
    {
        $out['image'] = null;
        if (!empty($in['image'])) {
            $out['image'] = $media->find($in['image'], $g['preset']) ?? (isset($g['fallback']) ? $media->find($in['image'], $g['fallback']) : null);
            if ($out['image'] === null) {
                $errors["{$block}.image"] = 'Imagem inválida ou inexistente.';
            }
        }
        $out['imageVisible'] = (bool) ($in['imageVisible'] ?? false);
        $out += HomeSchema::floatImage($in, ['imagePosition' => ['x' => 78, 'y' => 50], 'imageMobile' => false]);
        $out['imageAlt'] = clean_text($in['imageAlt'] ?? '', self::IMAGE_ALT_MAX);
        if ($out['image'] !== null && ($out['imageVisible'] || $out['imageMobile']) && $out['imageAlt'] === '') {
            $errors["{$block}.imageAlt"] = 'Descreva a imagem (acessibilidade e SEO).';
        }
        $r = $in['imageRadius'] ?? 16;
        $out['imageRadius'] = is_numeric($r) ? max(0, min($radiusMax, (int) $r)) : 16;
    }
}
