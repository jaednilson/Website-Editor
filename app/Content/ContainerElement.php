<?php
declare(strict_types=1);

namespace App\Content;

/**
 * .container-element: 1 por bloco (Banner e .site-block). Agrupa Título, Subtítulo e Botão
 * (elementos marcados com data-cel no template), na ordem escolhida, com espaçamento equilibrado.
 *
 * Conteúdo (em <página>.blocks.container.<bloco>):
 *  members   ordem dos elementos dentro: subconjunto de MEMBERS (vazio = bloco como sempre)
 *  position  {x, y, ax?, ay?} — mesmas grades da imagem do Banner (1x1 … 10x10)
 *  positionMobile  {x, y} — encaixe no celular; null mantém o fluxo automático (Banner, Sobre e Topo da página)
 *  align     alinhamento interno: left | center | right
 *  css       CSS personalizado do container
 *  model     Modelos (2026-12-15): null | text-image | image-text | image-top | text-top — o Container ocupa a
 *            largura do conteúdo, com a Imagem relativa numa coluna (ou linha) e o resto numa caixa de texto
 *            (.container-element__text). Sem a Imagem relativa dentro, o Container fica como sempre.
 *  imgCol    Modelos lado a lado › Largura da coluna da imagem (% do Container, 10–80; null = automático = a largura
 *            da foto, no máximo 60%). A imagem diminui junto (nunca passa da coluna).
 *  marginX / marginY (+Mobile)  Posição › Margens (px, 0–240): a posição escolhida encosta em 0 px na borda do bloco
 *            (em cima/embaixo) e na largura do conteúdo do site (lados); as margens afastam dali. Mobile null = segue o Desktop.
 *  Mobile (2026-12-15; null = segue o Desktop):
 *    modelMobile   um dos MODELS ou 'none' (sem modelo no celular); null = o do Desktop, numa coluna
 *    imgColMobile  Largura da coluna da imagem quando o modelo do celular é lado a lado
 *    cssMobile     CSS do container só no celular (soma ao do Desktop)
 *    positionMobile  Banner/Sobre/Topo/Footer: {x: left|center|right, y: top|middle|bottom};
 *                  demais blocos: {x, y, ax, ay} da grade 5 × 3 (linha acima/abaixo do conteúdo e lado)
 *  gap / gapMobile  Modelos › Espaço entre imagem e texto (px; null = padrão 48 / 32). Nos modelos lado a lado a
 *            coluna da imagem tem o tamanho da foto (--ri-w + margens), então o espaço é só este.
 *
 * No site:
 *  - Banner: o container fica solto na área do conteúdo (largura do site × altura do Banner),
 *    colado nas bordas conforme a posição, sem passar dos limites.
 *  - Demais blocos: linha de cima/meio = acima do conteúdo do bloco; linha de baixo = abaixo;
 *    a coluna define onde ele fica na largura (nunca passa das bordas). Assim nada fica por cima dos cards.
 *  - Celular: o grupo segue no fluxo e pode ser posicionado no espaço livre do Banner.
 * A montagem é feita aqui (uma vez para todos os blocos): os templates só marcam os elementos.
 */
final class ContainerElement
{
    /** text e stats: Subtítulo (about.text) e Números do bloco Sobre (2026-12-07); nav: Navegação do Topo da página (2026-12-14);
     *  info: Contatos do Footer (2026-12-14); relImage: Imagem relativa e eyebrow: Epígrafe (globais, 2026-12-15). */
    public const MEMBERS = ['title', 'subtitle', 'text', 'stats', 'button', 'nav', 'info', 'relImage', 'eyebrow'];
    public const ALIGN = ['left', 'center', 'right'];
    /** Modelos do Container: texto | imagem, imagem | texto, imagem em cima, texto em cima. */
    public const MODELS = ['text-image', 'image-text', 'image-top', 'text-top'];
    public const GAP_MAX = 240;
    public const IMG_COL = ['min' => 10, 'max' => 80];
    public const MARGIN_MAX = 240;
    private const MOBILE_X = ['left' => 'flex-start', 'center' => 'center', 'right' => 'flex-end'];
    private const MOBILE_Y = ['top' => 'flex-start', 'middle' => 'center', 'bottom' => 'flex-end'];

    public static function normalize(mixed $in, array &$errors, string $path, bool $isBanner = false): ?array
    {
        if (!is_array($in)) {
            return null;
        }
        $members = array_values(array_unique(array_filter((array) ($in['members'] ?? []), static fn ($m) => in_array($m, self::MEMBERS, true))));
        $p = is_array($in['position'] ?? null) ? $in['position'] : [];
        $num = static fn ($v, int $def): int => is_numeric($v) ? max(0, min(100, (int) $v)) : $def;
        $position = ['x' => $num($p['x'] ?? null, 0), 'y' => $num($p['y'] ?? null, 25)];
        foreach (['ax', 'ay'] as $k) {
            if (in_array($p[$k] ?? null, ['start', 'center', 'end'], true)) {
                $position[$k] = $p[$k];
            }
        }
        [$css, $error] = CssSanitizer::clean($in['css'] ?? '');
        if ($error !== null) {
            $errors["{$path}.css"] = $error;
        }
        [$cssMobile, $error] = CssSanitizer::clean($in['cssMobile'] ?? '');
        if ($error !== null) {
            $errors["{$path}.cssMobile"] = $error;
        }
        $out = [
            'members'  => $members,
            'position' => $position,
            'align'    => in_array($in['align'] ?? '', self::ALIGN, true) ? $in['align'] : 'left',
            // Alinhamento no celular (2026-12-12); null = segue o Desktop
            'alignMobile' => in_array($in['alignMobile'] ?? null, self::ALIGN, true) ? $in['alignMobile'] : null,
            'css'      => $css,
            'model'    => in_array($in['model'] ?? null, self::MODELS, true) ? $in['model'] : null,
            'gap'      => is_numeric($in['gap'] ?? null) ? max(0, min(self::GAP_MAX, (int) $in['gap'])) : null,
            'gapMobile' => is_numeric($in['gapMobile'] ?? null) ? max(0, min(self::GAP_MAX, (int) $in['gapMobile'])) : null,
            'marginX'  => is_numeric($in['marginX'] ?? null) ? max(0, min(self::MARGIN_MAX, (int) $in['marginX'])) : 0,
            'marginY'  => is_numeric($in['marginY'] ?? null) ? max(0, min(self::MARGIN_MAX, (int) $in['marginY'])) : 0,
            'marginXMobile' => is_numeric($in['marginXMobile'] ?? null) ? max(0, min(self::MARGIN_MAX, (int) $in['marginXMobile'])) : null,
            'marginYMobile' => is_numeric($in['marginYMobile'] ?? null) ? max(0, min(self::MARGIN_MAX, (int) $in['marginYMobile'])) : null,
            'imgCol'   => is_numeric($in['imgCol'] ?? null) ? max(self::IMG_COL['min'], min(self::IMG_COL['max'], (int) $in['imgCol'])) : null,
            'modelMobile' => in_array($in['modelMobile'] ?? null, [...self::MODELS, 'none'], true) ? $in['modelMobile'] : null,
            'imgColMobile' => is_numeric($in['imgColMobile'] ?? null) ? max(self::IMG_COL['min'], min(self::IMG_COL['max'], (int) $in['imgColMobile'])) : null,
            'cssMobile' => $cssMobile,
        ];
        if ($isBanner) {
            $mobile = $in['positionMobile'] ?? null;
            $out['positionMobile'] = is_array($mobile)
                && in_array($mobile['x'] ?? null, array_keys(self::MOBILE_X), true)
                && in_array($mobile['y'] ?? null, array_keys(self::MOBILE_Y), true)
                ? ['x' => $mobile['x'], 'y' => $mobile['y']]
                : null;
        } else {
            // Demais blocos (2026-12-15): a mesma grade 5 × 3 do Desktop; null = segue o Desktop
            $pm = $in['positionMobile'] ?? null;
            $out['positionMobile'] = null;
            if (is_array($pm) && is_numeric($pm['x'] ?? null) && is_numeric($pm['y'] ?? null)) {
                $out['positionMobile'] = ['x' => $num($pm['x'], 0), 'y' => $num($pm['y'], 25)];
                foreach (['ax', 'ay'] as $k) {
                    if (in_array($pm[$k] ?? null, ['start', 'center', 'end'], true)) {
                        $out['positionMobile'][$k] = $pm[$k];
                    }
                }
            }
        }
        return $out;
    }

    /** Encaixe da posição: [horizontal 0–100, vertical 'start'|'center'|'end', vertical 0–100]. */
    private static function anchors(array $pos): array
    {
        $ax = $pos['ax'] ?? ($pos['x'] <= 30 ? 'start' : ($pos['x'] >= 70 ? 'end' : 'center'));
        $ay = $pos['ay'] ?? ($pos['y'] <= 30 ? 'start' : ($pos['y'] >= 70 ? 'end' : 'center'));
        $hx = $ax === 'start' ? 0 : ($ax === 'end' ? 100 : $pos['x']);
        $vy = $ay === 'start' ? 0 : ($ay === 'end' ? 100 : 50);
        return [$hx, $ay, $vy];
    }

    /** Posição › Margens: variáveis na área (ou linha) do Container — só as que fogem de 0 / do Desktop. */
    private static function margins(\DOMElement $el, array $c): void
    {
        $vars = '';
        foreach (['marginY' => 'my', 'marginX' => 'mx'] as $f => $k) {
            if (($c[$f] ?? 0) > 0) {
                $vars .= ";--cel-{$k}:" . (int) $c[$f] . 'px';
            }
            if (($c["{$f}Mobile"] ?? null) !== null) {
                $vars .= ";--cel-{$k}-m:" . (int) $c["{$f}Mobile"] . 'px';
            }
        }
        if ($vars !== '') {
            $style = $el->getAttribute('style');
            $el->setAttribute('style', $style === '' ? ltrim($vars, ';') : $style . $vars);
        }
    }

    /** Move os elementos marcados para o container. Sem membros presentes, o HTML volta intacto. */
    public static function apply(string $id, string $html, ?array $c, bool $editable): string
    {
        if ($c === null || !$c['members'] || !str_contains($html, 'data-cel=')) {
            return $html;
        }
        $doc = new \DOMDocument();
        $prev = libxml_use_internal_errors(true);
        $ok = $doc->loadHTML('<?xml encoding="UTF-8"?><div id="cel-root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NOERROR);
        libxml_clear_errors();
        libxml_use_internal_errors($prev);
        if (!$ok) {
            return $html;
        }
        $xp = new \DOMXPath($doc);
        $root = $xp->query('//*[@id="cel-root"]')->item(0);
        $block = $root ? $xp->query('./*[self::section or self::div or self::footer][1]', $root)->item(0) : null;
        if (!$block) {
            return $html;
        }
        $isBanner = str_contains(' ' . $block->getAttribute('class') . ' ', ' site-banner ');
        // Sobre (2026-12-12): Container idêntico ao do Banner (área 5 × 3 + posição no celular)
        $isAbout = str_contains(' ' . $block->getAttribute('class') . ' ', ' home-about ');
        // Topo da página (.site-banner-small, 2026-12-14): o mesmo Container, com a área no fluxo como no Sobre
        $isHero = str_contains(' ' . $block->getAttribute('class') . ' ', ' site-banner-small ');
        // Footer (.site-footer, 2026-12-14): o mesmo Container, com a área no fluxo como no Topo da página
        $isFooter = str_contains(' ' . $block->getAttribute('class') . ' ', ' site-footer ');

        // Protótipo (2026-12-15; BlockRegistry::isProto): largura = a dos filhos, posição sem margens (0 px),
        // Modelos sem Largura da coluna nem Espaço (a Imagem relativa é o img_container, com margens próprias)
        $proto = BlockRegistry::isProto(null, $id);
        if ($proto) {
            $c['marginX'] = $c['marginY'] = 0;
            $c['marginXMobile'] = $c['marginYMobile'] = $c['imgCol'] = $c['imgColMobile'] = $c['gap'] = $c['gapMobile'] = null;
        }
        // Topo da página › Modelos (2026-12-15): sem Largura da coluna da imagem nem Espaço entre imagem e texto —
        // valores salvos antes são ignorados (padrão: espaço 48/32 px, coluna automática)
        // Topo da página › Posição (2026-12-15): sem Margem vertical/horizontal — o Container fica a 0 px (salvas: ignoradas)
        if ($isHero) {
            $c['imgCol'] = $c['imgColMobile'] = $c['gap'] = $c['gapMobile'] = null;
            $c['marginX'] = $c['marginY'] = 0;
            $c['marginXMobile'] = $c['marginYMobile'] = null;
        }
        $box = $doc->createElement('div');
        [$hx, $ay, $vy] = self::anchors($c['position']);
        $alignM = $c['alignMobile'] ?? null;
        $box->setAttribute('class', 'container-element container-element--' . $c['align'] . ($alignM ? ' container-element--m-' . $alignM : '') . ($proto ? ' container-element--box' : ''));
        $box->setAttribute('style', "--cel-x:{$hx}%;--cel-y:{$vy}%" . ($isAbout || $isHero || $isFooter ? ";--cel-ay:{$ay}" : ''));
        if ($editable) {
            $box->setAttribute('data-ed-type', $id . '-container');
            $box->setAttribute('data-ed-label', 'Container');
        }
        $moved = 0;
        foreach ($c['members'] as $m) {
            $el = $xp->query('.//*[@data-cel="' . $m . '"]', $block)->item(0);
            if (!$el) {
                continue; // elemento desligado ou inexistente neste bloco
            }
            $parent = $el->parentNode;
            $box->appendChild($el); // move (mantém atributos do editor)
            $moved++;
            // O "pai" que ficou vazio (ex.: .page-head sem título nem subtítulo) sai do HTML.
            if ($parent instanceof \DOMElement && $parent !== $block && trim($parent->textContent) === '' && !$xp->query('./*', $parent)->length) {
                $parent->parentNode?->removeChild($parent);
            }
        }
        if (!$moved) {
            return $html;
        }
        // Modelo: a Imagem relativa de um lado (ou em cima/embaixo), o resto na caixa de texto, na ordem escolhida
        $model = $c['model'] ?? null;
        $mm = $c['modelMobile'] ?? null; // modelo só do celular ('none' = sem modelo no celular)
        $structured = $model !== null || ($mm !== null && $mm !== 'none');
        $img = $structured ? $xp->query('./*[@data-cel="relImage"]', $box)->item(0) : null;
        if ($img) {
            $text = $doc->createElement('div');
            $text->setAttribute('class', 'container-element__text');
            foreach (iterator_to_array($box->childNodes) as $child) {
                if ($child !== $img) {
                    $text->appendChild($child);
                }
            }
            $box->removeChild($img);
            $order = $model ?? $mm; // ordem no HTML: a do Desktop (o celular reordena pelo CSS)
            $imageFirst = $order === 'image-text' || $order === 'image-top';
            if ($imageFirst) {
                $box->appendChild($img);
            }
            if ($text->childNodes->length) {
                $box->appendChild($text);
            }
            if (!$imageFirst) {
                $box->appendChild($img);
            }
            $box->setAttribute('class', $box->getAttribute('class')
                . ($model !== null ? ' container-element--model container-element--model-' . $model : '')
                . ($mm !== null ? ' container-element--mm-' . $mm . ($mm !== 'none' ? ' container-element--mmodel' : '') : ''));
            // Coluna da imagem = largura da foto (+ margens horizontais), copiada da própria Imagem relativa; espaço escolhido
            $vars = '';
            if (!$proto && preg_match_all('/--ri-(w|w-m|mx|mx-m):([0-9.]+px)/', $img->getAttribute('style'), $mm, PREG_SET_ORDER)) {
                foreach ($mm as [, $k, $v]) {
                    $vars .= ";--cel-img-{$k}:{$v}";
                }
            }
            if (($c['imgCol'] ?? null) !== null) {
                $vars .= ';--cel-img-col-set:' . (int) $c['imgCol'] . '%';
            }
            if (($c['imgColMobile'] ?? null) !== null) {
                $vars .= ';--cel-img-col-set-m:' . (int) $c['imgColMobile'] . '%';
            }
            foreach (['gap' => 'gap', 'gapMobile' => 'gap-m'] as $f => $k) {
                if (($c[$f] ?? null) !== null) {
                    $vars .= ";--cel-{$k}:" . (int) $c[$f] . 'px';
                }
            }
            $box->setAttribute('style', $box->getAttribute('style') . $vars);
        }

        if ($isBanner || $isAbout || $isHero || $isFooter) {
            // Área = largura do conteúdo × altura do Banner (mesma da imagem do Banner); no Sobre, a do bloco
            $area = $doc->createElement('div');
            $area->setAttribute('class', 'cel-area');
            $mobile = $c['positionMobile'] ?? null;
            if ($mobile !== null) {
                $x = self::MOBILE_X[$mobile['x']];
                $y = self::MOBILE_Y[$mobile['y']];
                $order = $mobile['y'] === 'bottom' ? 1 : -1;
                $area->setAttribute('class', 'cel-area cel-area--mobile-positioned');
                $area->setAttribute('style', "--cel-mobile-x:{$x};--cel-mobile-y:{$y};--cel-mobile-order:{$order}");
            }
            self::margins($area, $c);
            $area->appendChild($box);
            $block->appendChild($area);
        } else {
            // Linha própria acima (topo/meio) ou abaixo (base) do conteúdo do bloco
            $row = $doc->createElement('div');
            $row->setAttribute('class', 'container cel-row cel-row--' . ($ay === 'end' ? 'after' : 'before'));
            // Posição própria do celular (2026-12-15): linha acima/abaixo (CSS order) e lado (--cel-x-m)
            if (($c['positionMobile'] ?? null) !== null && isset($c['positionMobile']['x'], $c['positionMobile']['y']) && is_int($c['positionMobile']['x'])) {
                [$hxm, $aym] = self::anchors($c['positionMobile']);
                $row->setAttribute('class', $row->getAttribute('class') . ' cel-row--m-' . ($aym === 'end' ? 'after' : 'before') . ' cel-row--m-x');
                $row->setAttribute('style', "--cel-x-m:{$hxm}%");
            }
            self::margins($row, $c);
            $row->appendChild($box);
            $main = $xp->query('./*[contains(concat(" ", normalize-space(@class), " "), " container ")][1]', $block)->item(0);
            if ($ay === 'end') {
                $main && $main->nextSibling ? $block->insertBefore($row, $main->nextSibling) : $block->appendChild($row);
            } else {
                $main ? $block->insertBefore($row, $main) : $block->appendChild($row);
            }
        }

        $out = '';
        foreach ($root->childNodes as $node) {
            $out .= $doc->saveHTML($node);
        }
        $scope = $isBanner ? '.site-banner' : ($isHero ? '.site-banner-small' : ($isFooter ? '.site-footer' : '[data-block-id="' . e($id) . '"]'));
        if (($c['cssMobile'] ?? '') !== '') {
            // CSS só do celular: no celular de verdade e no botão Mobile do editor
            $out = '<style>@media (max-width: 767.98px){:root:not([data-ed-device="desktop"]) ' . $scope . ' .container-element{' . $c['cssMobile'] . '}}'
                . ':root[data-ed-device="mobile"] ' . $scope . ' .container-element{' . $c['cssMobile'] . '}</style>' . $out;
        }
        if ($c['css'] !== '') {
            $out = '<style>' . $scope . ' .container-element{' . $c['css'] . '}</style>' . $out;
        }
        return $out;
    }
}
