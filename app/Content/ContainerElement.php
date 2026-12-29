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
 *  (2026-12-15) imgCol(+Mobile), gap(+Mobile) e marginX/Y(+Mobile) continuam no conteúdo, mas não valem mais e não
 *            têm controle: espaço fixo de 20 px, coluna da imagem = img_container, Container a 0 px da posição.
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
 *  solo      (2026-12-20) Posição e Alinhamento de cada elemento FORA do Container (Epígrafe, Título, Subtítulo e
 *            Botão CTA): solo.<membro> = {position, positionMobile, align, alignMobile} — mesmos formatos do Container.
 *            position null = no fluxo do bloco (como sempre). Com posição, o elemento fica solto como um container
 *            próprio (.container-element--solo), no ponto exato; quem cai no mesmo ponto (outro elemento ou o Container)
 *            fica um em cima do outro, na mesma caixa. Dentro do Container, vale o do Container.
 *  order     (2026-12-21) Setas ▲▼ do elemento selecionado no editor: ordem dos elementos (data-cel) que dividem o
 *            mesmo lugar (a mesma caixa solta, o grupo com o Container, ou o mesmo pai no fluxo); o Container conta pelo
 *            primeiro membro. Lugar com algum elemento fora da lista fica como o template. Dentro do Container vale members.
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
    /** Elementos com Posição / Alinhamento próprios quando fora do Container (2026-12-20). */
    /** items (2026-12-21): o Elemento Opcional ligado do bloco (cards de Serviços, Advantage de Values) — só Posição. */
    public const SOLO = ['eyebrow', 'title', 'subtitle', 'text', 'stats', 'button', 'items'];
    /** Números › Posição antiga (top|middle|bottom, BlockGlobals) → ponto da grade; middle = no fluxo (null). */
    private const STATS_LEGACY = [
        'top' => ['x' => 50, 'y' => 0, 'ax' => 'center', 'ay' => 'start'],
        'bottom' => ['x' => 50, 'y' => 100, 'ax' => 'center', 'ay' => 'end'],
    ];

    /** {x, y, ax?, ay?} da grade 5 × 3 (ou null). */
    private static function gridPos(mixed $p): ?array
    {
        if (!is_array($p) || !is_numeric($p['x'] ?? null) || !is_numeric($p['y'] ?? null)) {
            return null;
        }
        $out = ['x' => max(0, min(100, (int) $p['x'])), 'y' => max(0, min(100, (int) $p['y']))];
        foreach (['ax', 'ay'] as $k) {
            if (in_array($p[$k] ?? null, ['start', 'center', 'end'], true)) {
                $out[$k] = $p[$k];
            }
        }
        return $out;
    }

    /** Banner/Sobre/Topo/Footer no celular: {x: left|center|right, y: top|middle|bottom} (ou null). */
    private static function keywordPos(mixed $p): ?array
    {
        return is_array($p) && isset(self::MOBILE_X[$p['x'] ?? '']) && isset(self::MOBILE_Y[$p['y'] ?? ''])
            ? ['x' => $p['x'], 'y' => $p['y']] : null;
    }

    private static function normalizeSolo(mixed $in, bool $isBanner): array
    {
        $out = [];
        foreach (self::SOLO as $m) {
            $s = is_array($in) && is_array($in[$m] ?? null) ? $in[$m] : null;
            if ($s === null) {
                continue;
            }
            $one = [
                'position' => self::gridPos($s['position'] ?? null),
                'positionMobile' => $isBanner ? self::keywordPos($s['positionMobile'] ?? null) : self::gridPos($s['positionMobile'] ?? null),
                'align' => in_array($s['align'] ?? null, self::ALIGN, true) ? $s['align'] : null,
                'alignMobile' => in_array($s['alignMobile'] ?? null, self::ALIGN, true) ? $s['alignMobile'] : null,
            ];
            // Números: a entrada salva (mesmo vazia = "No fluxo do bloco") substitui a Posição antiga (statsPosition)
            if ($m === 'stats' || array_filter($one, static fn ($v) => $v !== null)) {
                $out[$m] = $one;
            }
        }
        return $out;
    }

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
            'solo'     => self::normalizeSolo($in['solo'] ?? null, $isBanner),
            'order'    => array_values(array_unique(array_filter((array) ($in['order'] ?? []), static fn ($m) => in_array($m, self::MEMBERS, true) || in_array($m, self::SOLO, true)))),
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

    /** É a caixa do Container (não uma caixa solta nem o grupo)? */
    private static function isContainerBox(mixed $n): bool
    {
        return $n instanceof \DOMElement && self::hasClass($n, 'container-element')
            && !self::hasClass($n, 'container-element--solo') && !self::hasClass($n, 'container-element--group');
    }

    /** Ordem salva (membro => posição): reordena, em cada pai, os elementos (e a caixa do Container) que estão juntos.
     *  Os outros filhos ficam onde estavam; o Container conta pelo primeiro membro. Lugar com algo fora da lista: intacto.
     *  Invólucro com elementos dentro (ex.: .page-head com Título e Subtítulo, 2026-12-21) conta como uma peça, como o
     *  Container: assim um elemento no fluxo (ex.: os cards) troca de lugar com ele. */
    private static function reorder(\DOMDocument $doc, \DOMXPath $xp, \DOMElement $block, array $rank): bool
    {
        $rankOf = static function (\DOMElement $n) use ($rank, $xp): ?int {
            if ($n->hasAttribute('data-cel')) {
                return $rank[$n->getAttribute('data-cel')] ?? null;
            }
            $r = null;
            foreach ($xp->query('.//*[@data-cel]', $n) as $m) {
                $v = $rank[$m->getAttribute('data-cel')] ?? null;
                $r = $v !== null && ($r === null || $v < $r) ? $v : $r;
            }
            return $r;
        };
        $parents = [];
        foreach ($xp->query('.//*[@data-cel] | .//*[contains(concat(" ", normalize-space(@class), " "), " container-element ")]', $block) as $n) {
            $p = $n->parentNode;
            // Dentro do Container a ordem é a dos membros
            if ($p instanceof \DOMElement && ($n->hasAttribute('data-cel') || self::isContainerBox($n))
                && !self::isContainerBox($p) && !self::hasClass($p, 'container-element__text')) {
                $parents[spl_object_id($p)] = $p;
            }
        }
        $moved = false;
        foreach ($parents as $p) {
            $units = [];
            foreach ($p->childNodes as $ch) {
                if ($ch instanceof \DOMElement && ($ch->hasAttribute('data-cel') || self::isContainerBox($ch) || $xp->query('.//*[@data-cel]', $ch)->length)) {
                    $r = $rankOf($ch);
                    if ($r === null) {
                        continue 2;
                    }
                    $units[] = [$ch, $r];
                }
            }
            if (count($units) < 2) {
                continue;
            }
            $sorted = $units;
            usort($sorted, static fn ($a, $b) => $a[1] <=> $b[1]);
            if (array_column($sorted, 0) === array_column($units, 0)) {
                continue;
            }
            $marks = [];
            foreach ($units as [$u]) {
                $marks[] = $p->insertBefore($doc->createComment('cel-order'), $u);
                $p->removeChild($u);
            }
            foreach ($sorted as $i => [$u]) {
                $p->replaceChild($u, $marks[$i]);
            }
            $moved = true;
        }
        return $moved;
    }

    /** Classe que existe no atributo class? */
    private static function hasClass(\DOMElement $el, string $cls): bool
    {
        return str_contains(' ' . $el->getAttribute('class') . ' ', " {$cls} ");
    }

    private static function addClass(\DOMElement $el, string $cls): void
    {
        $el->setAttribute('class', trim($el->getAttribute('class') . ' ' . $cls));
    }

    /** Elementos fora do Container com Posição ou Alinhamento próprios (membro => config). */
    private static function soloActive(?array $c): array
    {
        if ($c === null) {
            return [];
        }
        $solo = is_array($c['solo'] ?? null) ? $c['solo'] : [];
        return array_filter($solo, static fn ($s, $m) => !in_array($m, $c['members'], true), ARRAY_FILTER_USE_BOTH);
    }

    /** Move os elementos marcados para o container (e os soltos para as próprias caixas). Sem nada a mover, o HTML volta intacto. */
    public static function apply(string $id, string $html, ?array $c, bool $editable): string
    {
        // Números com a Posição antiga (data-stats-pos): convertidos aqui, mesmo sem Container salvo
        $legacyStats = str_contains($html, 'data-stats-pos');
        if (!str_contains($html, 'data-cel=') || (!$legacyStats && ($c === null || (!$c['members'] && !self::soloActive($c) && !($c['order'] ?? []))))) {
            return $html;
        }
        if ($c === null) {
            $none = [];
            $c = self::normalize([], $none, '');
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
        $isBanner = self::hasClass($block, 'site-banner');
        // Sobre (2026-12-12): Container idêntico ao do Banner (área 5 × 3 + posição no celular)
        $isAbout = self::hasClass($block, 'home-about');
        // Topo da página (.site-banner-small, 2026-12-14): o mesmo Container, com a área no fluxo como no Sobre
        $isHero = self::hasClass($block, 'site-banner-small');
        // Footer (.site-footer, 2026-12-14): o mesmo Container, com a área no fluxo como no Topo da página
        $isFooter = self::hasClass($block, 'site-footer');
        // Nossa história (2026-12-15; modelo dos .site-block): área do bloco inteiro, como no Sobre — a Posição do
        // container encosta em 0 px nas bordas (em cima/embaixo: as do bloco; lados: a largura do conteúdo) e "no
        // meio" fica no centro do bloco. O celular usa a mesma grade 5 × 3 (positionMobile {x, y, ax, ay}).
        $isStory = self::hasClass($block, 'page-story');
        $isArea = $isBanner || $isAbout || $isHero || $isFooter || $isStory;
        // Celular com {x, y} por palavras (Banner, Sobre, Topo, Footer); os demais usam a grade 5 × 3
        $keywordMobile = $isArea && !$isStory;

        // Números › Posição antiga (2026-12-20): sem entrada salva em solo.stats, vira ponto da grade pela posição que
        // valia de fato — Em cima / Embaixo = no centro; No meio = no fluxo (entre os elementos), e nas áreas (onde não
        // havia meio) Embaixo. O celular só quando era diferente.
        $statsUl = $xp->query('.//*[@data-cel="stats"]', $block)->item(0);
        if ($statsUl instanceof \DOMElement && !in_array('stats', $c['members'], true) && !array_key_exists('stats', $c['solo'] ?? [])) {
            $conv = static fn (string $p): ?array => self::STATS_LEGACY[$p === 'middle' && $isArea ? 'bottom' : $p] ?? null;
            $pd = $conv($statsUl->getAttribute('data-stats-pos') ?: 'middle');
            $pmRaw = $statsUl->getAttribute('data-stats-pos-m');
            $pm = null;
            if ($pd !== null && $pmRaw !== '') {
                $g = $conv($pmRaw);
                $pm = $g === null ? null : ($keywordMobile ? ['x' => 'center', 'y' => $g['ay'] === 'start' ? 'top' : 'bottom'] : $g);
            }
            $c['solo']['stats'] = ['position' => $pd, 'positionMobile' => $pm, 'align' => null, 'alignMobile' => null];
        }
        foreach (iterator_to_array($xp->query('.//*[@data-stats-pos or @data-stats-pos-m]', $block)) as $ul) {
            $ul->removeAttribute('data-stats-pos');
            $ul->removeAttribute('data-stats-pos-m');
        }
        $solo = self::soloActive($c);

        // Todo Container (2026-12-15, a partir do Topo da página): Modelos sem Largura da coluna da imagem nem Espaço entre
        // imagem e texto (espaço fixo de 20 px, CSS) e Posição sem Margem vertical/horizontal (0 px) — valores salvos
        // antes são ignorados. A largura e a altura são as dos filhos (CSS).
        $c['imgCol'] = $c['imgColMobile'] = $c['gap'] = $c['gapMobile'] = null;
        $c['marginX'] = $c['marginY'] = 0;
        $c['marginXMobile'] = $c['marginYMobile'] = null;

        // Caixa nova (Container ou solta) na posição dada
        $makeBox = function (array $pos, ?array $pm, string $align, ?string $alignM) use ($doc, $isAbout, $isHero, $isFooter, $isStory): \DOMElement {
            $box = $doc->createElement('div');
            [$hx, $ay, $vy] = self::anchors($pos);
            $box->setAttribute('class', 'container-element container-element--' . $align . ($alignM ? ' container-element--m-' . $alignM : ''));
            $box->setAttribute('style', "--cel-x:{$hx}%;--cel-y:{$vy}%" . ($isAbout || $isHero || $isFooter || $isStory ? ";--cel-ay:{$ay}" : ''));
            if ($isStory && is_int($pm['x'] ?? null)) {
                [$hxm, $aym] = self::anchors($pm);
                $box->setAttribute('style', $box->getAttribute('style') . ";--cel-x-m:{$hxm}%;--cel-ay-m:{$aym}");
            }
            return $box;
        };
        // O "pai" que ficou vazio (ex.: .page-head sem título nem subtítulo) sai do HTML.
        $dropEmptyParent = function ($parent) use ($block, $xp): void {
            if ($parent instanceof \DOMElement && $parent !== $block && trim($parent->textContent) === '' && !$xp->query('./*', $parent)->length) {
                $parent->parentNode?->removeChild($parent);
            }
        };
        // Chave do ponto: elementos com a mesma chave ficam na mesma caixa (um em cima do outro).
        // O ponto exato (coluna × linha), em todo bloco (2026-12-21).
        $keyOf = function (array $pos, ?array $pm) use ($isArea): string {
            [$hx, $ay] = self::anchors($pos);
            $k = "{$hx}|{$ay}"; // o ponto exato (2026-12-21: nos blocos comuns também — Em cima e No meio são linhas diferentes)
            if ($pm !== null) {
                if (is_int($pm['x'] ?? null)) {
                    [$hxm, $aym] = self::anchors($pm);
                    $k .= "|m{$hxm}|" . ($isArea ? $aym : ($aym === 'end' ? 'after' : 'before'));
                } else {
                    $k .= "|m{$pm['x']}|{$pm['y']}";
                }
            }
            return $k;
        };

        $placements = []; // [box, pos, pm, vy, solo]
        $changed = $legacyStats;

        // 1) Container
        if ($c['members']) {
            $box = $makeBox($c['position'], $c['positionMobile'] ?? null, $c['align'], $c['alignMobile'] ?? null);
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
                $dropEmptyParent($parent);
            }
            if ($moved) {
                $changed = true;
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
                    // A coluna da imagem tem o tamanho do img_container (auto) e o espaço até o texto é fixo (20 px): só CSS
                }
                $cpm = $c['positionMobile'] ?? null;
                $placements[$keyOf($c['position'], $cpm)] = ['box' => $box, 'pos' => $c['position'], 'pm' => $cpm, 'vy' => self::anchors($c['position'])[2], 'solo' => false];
            }
        }

        // 2) Elementos soltos (2026-12-20): Alinhamento no próprio elemento; com Posição, caixa própria no ponto exato
        $soloOrder = ['eyebrow' => 0, 'title' => 1, 'subtitle' => 2, 'text' => 2, 'stats' => 3, 'button' => 4, 'items' => 5];
        uksort($solo, static fn ($a, $b) => ($soloOrder[$a] ?? 9) <=> ($soloOrder[$b] ?? 9));
        foreach ($solo as $m => $s) {
            $el = $xp->query('.//*[@data-cel="' . $m . '"]', $block)->item(0);
            if (!$el instanceof \DOMElement) {
                continue;
            }
            if ($s['align'] !== null || $s['alignMobile'] !== null) {
                self::addClass($el, 'cel-self' . ($s['align'] ? ' cel-self--' . $s['align'] : '') . ($s['alignMobile'] ? ' cel-self--m-' . $s['alignMobile'] : ''));
                $changed = true;
            }
            if ($s['position'] === null) {
                continue;
            }
            $pos = $s['position'];
            $pm = $s['positionMobile'];
            if ($pm === null && $keywordMobile) {
                // Banner/Sobre/Topo/Footer: sem posição própria, o celular segue o ponto do Desktop
                [$hx, $ay] = self::anchors($pos);
                $pm = ['x' => $hx <= 30 ? 'left' : ($hx >= 70 ? 'right' : 'center'), 'y' => $ay === 'start' ? 'top' : ($ay === 'end' ? 'bottom' : 'middle')];
            }
            $key = $keyOf($pos, $s['positionMobile'] === null && $keywordMobile ? null : $pm);
            $vy = self::anchors($pos)[2];
            $parent = $el->parentNode;
            // Sem Alinhamento próprio, o texto segue o lado da posição (esquerda / centro / direita); no celular, o do celular
            $side = static fn (int $hx): string => $hx <= 30 ? 'left' : ($hx >= 70 ? 'right' : 'center');
            if (isset($placements[$key])) {
                // Mesmo ponto: um em cima do outro (quem está mais acima na grade vem antes). No ponto do Container, ele
                // NÃO recebe o elemento: os dois entram num grupo (.container-element--group) que ocupa o ponto, com o
                // Container inteiro (a caixa dele) e o elemento solto acima ou abaixo, fora dele (2026-12-20).
                if (!$placements[$key]['solo'] && empty($placements[$key]['group'])) {
                    $cpos = $placements[$key]['pos'];
                    $cpm = $placements[$key]['pm'];
                    $group = $makeBox($cpos, $keywordMobile ? null : $cpm, $side(self::anchors($cpos)[0]),
                        $cpm === null ? null : (is_int($cpm['x'] ?? null) ? $side(self::anchors($cpm)[0]) : $cpm['x']));
                    self::addClass($group, 'container-element--group');
                    $group->appendChild($placements[$key]['box']);
                    $placements[$key]['box'] = $group;
                    $placements[$key]['group'] = true;
                }
                $box = $placements[$key]['box'];
                $vy < $placements[$key]['vy'] && $box->firstChild ? $box->insertBefore($el, $box->firstChild) : $box->appendChild($el);
            } else {
                $sideM = $pm === null ? null : (is_int($pm['x'] ?? null) ? $side(self::anchors($pm)[0]) : $pm['x']);
                $box = $makeBox($pos, $keywordMobile ? null : $pm, $side(self::anchors($pos)[0]), $sideM);
                self::addClass($box, 'container-element--solo' . ($m === 'stats' ? ' container-element--stats' : '') . ($m === 'items' ? ' container-element--items' : ''));
                if ($keywordMobile) {
                    $box->setAttribute('style', $box->getAttribute('style') . ';--cel-sx-m:' . self::MOBILE_X[$pm['x']] . ';--cel-so-m:' . ($pm['y'] === 'top' ? -1 : ($pm['y'] === 'bottom' ? 1 : 0)));
                }
                $box->appendChild($el);
                $placements[$key] = ['box' => $box, 'pos' => $pos, 'pm' => $pm, 'vy' => $vy, 'solo' => true];
            }
            $dropEmptyParent($parent);
            $changed = true;
        }
        if (!$changed && !($c['order'] ?? [])) {
            return $html;
        }

        $hasContainer = $c['members'] && array_filter($placements, static fn ($p) => !$p['solo']);
        // Caixas na mesma linha (Desktop) dividem a largura: cada uma numa fatia, da esquerda para a direita, encostada
        // no lado escolhido dentro dela (--cel-x = âncora na área, --cel-t = quanto da própria largura volta, --cel-w).
        $divide = function (array $list) use ($isStory): void {
            $n = count($list);
            if ($n < 2) {
                return;
            }
            usort($list, static fn ($a, $b) => self::anchors($a['pos'])[0] <=> self::anchors($b['pos'])[0]);
            $w = 100 / $n;
            foreach (array_values($list) as $i => $p) {
                $hx = self::anchors($p['pos'])[0];
                $style = $p['box']->getAttribute('style');
                // Nossa história no celular segue --cel-x: fica com a âncora original
                if ($isStory && !str_contains($style, '--cel-x-m')) {
                    $style .= ";--cel-x-m:{$hx}%";
                }
                $p['box']->setAttribute('style', $style . ';--cel-x:' . round(($i + $hx / 100) * $w, 3) . "%;--cel-t:{$hx}%;--cel-w:" . round($w, 3) . '%');
            }
        };
        if ($placements && $isArea) {
            // Área = largura do conteúdo × altura do Banner (mesma da imagem do Banner); no Sobre, a do bloco.
            // Várias caixas (Container + soltas): todas na mesma área, cada uma no seu ponto (cel-area--multi).
            $area = $doc->createElement('div');
            $area->setAttribute('class', 'cel-area' . (count($placements) > 1 ? ' cel-area--multi' . ($keywordMobile ? ' cel-area--kw' : '') : ''));
            $mobile = $hasContainer ? ($c['positionMobile'] ?? null) : null;
            if ($mobile !== null && !$isStory) {
                $x = self::MOBILE_X[$mobile['x']];
                $y = self::MOBILE_Y[$mobile['y']];
                $order = $mobile['y'] === 'bottom' ? 1 : -1;
                self::addClass($area, 'cel-area--mobile-positioned');
                $area->setAttribute('style', "--cel-mobile-x:{$x};--cel-mobile-y:{$y};--cel-mobile-order:{$order}");
            }
            self::margins($area, $c);
            $bands = [];
            foreach ($placements as $p) {
                $ay = self::anchors($p['pos'])[1];
                if (count($placements) > 1) {
                    // Faixa da linha (2026-12-21): Em cima | No meio | Embaixo em faixas próprias da área (CSS), para
                    // caixas em linhas diferentes nunca ocuparem o mesmo espaço
                    self::addClass($p['box'], 'cel-band--' . $ay);
                }
                $area->appendChild($p['box']);
                $bands[$ay][] = $p;
            }
            array_map($divide, $bands);
            $block->appendChild($area);
        } elseif ($placements) {
            // Linha própria acima (topo/meio) ou abaixo (base) do conteúdo do bloco; caixas na mesma linha dividem a linha
            $rows = [];
            foreach ($placements as $p) {
                [, $ay] = self::anchors($p['pos']);
                $pm = $p['pm'];
                $mside = $pm !== null && is_int($pm['x'] ?? null) ? (self::anchors($pm)[1] === 'end' ? 'after' : 'before') : '';
                $rows["{$ay}|{$mside}"][] = $p;
            }
            // Linha vertical (2026-12-21): Em cima, No meio e Embaixo em linhas próprias (cel-row--y-*), na ordem; com o
            // bloco mais alto que o conteúdo, o CSS encosta Em cima no topo, centraliza No meio e encosta Embaixo na base
            $yOrder = ['start' => 0, 'center' => 1, 'end' => 2];
            uksort($rows, static fn ($a, $b) => $yOrder[explode('|', $a)[0]] <=> $yOrder[explode('|', $b)[0]]);
            $afterRef = null;
            $main = $xp->query('./*[' . "contains(concat(' ', normalize-space(@class), ' '), ' container ')" . ' and not(' . "contains(concat(' ', normalize-space(@class), ' '), ' cel-row ')" . ')][1]', $block)->item(0);
            foreach ($rows as $rk => $list) {
                [$ay, $mside] = explode('|', $rk);
                $side = $ay === 'end' ? 'after' : 'before';
                $row = $doc->createElement('div');
                $row->setAttribute('class', 'container cel-row cel-row--' . $side . ' cel-row--y-' . $ay . (count($list) > 1 ? ' cel-row--multi' : ''));
                // Posição própria do celular (2026-12-15): linha acima/abaixo (CSS order) e lado (--cel-x-m)
                if ($mside !== '') {
                    self::addClass($row, 'cel-row--m-' . $mside . ' cel-row--m-x');
                    if (count($list) === 1) {
                        $row->setAttribute('style', '--cel-x-m:' . self::anchors($list[0]['pm'])[0] . '%');
                    } else {
                        foreach ($list as $p) {
                            $p['box']->setAttribute('style', $p['box']->getAttribute('style') . ';--cel-x-m:' . self::anchors($p['pm'])[0] . '%');
                        }
                    }
                }
                self::margins($row, $c);
                $divide($list);
                foreach ($list as $p) {
                    $row->appendChild($p['box']);
                }
                if ($side === 'after') {
                    // Várias linhas embaixo: na ordem (cada uma depois da anterior)
                    $ref = $afterRef ?? $main;
                    $ref && $ref->nextSibling ? $block->insertBefore($row, $ref->nextSibling) : $block->appendChild($row);
                    $afterRef = $row;
                } else {
                    $main ? $block->insertBefore($row, $main) : $block->appendChild($row);
                }
            }
        }

        // 3) Ordem (2026-12-21; setas ▲▼ do editor): entre os elementos que dividem o mesmo lugar (já nas caixas e linhas)
        if ($c['order'] ?? []) {
            $changed = self::reorder($doc, $xp, $block, array_flip($c['order'])) || $changed;
        }
        if (!$changed) {
            return $html;
        }

        $out = '';
        foreach ($root->childNodes as $node) {
            $out .= $doc->saveHTML($node);
        }
        $scope = $isBanner ? '.site-banner' : ($isHero ? '.site-banner-small' : ($isFooter ? '.site-footer' : '[data-block-id="' . e($id) . '"]'));
        $only = ' .container-element:not(.container-element--solo, .container-element--group)';
        if ($hasContainer && ($c['cssMobile'] ?? '') !== '') {
            // CSS só do celular: no celular de verdade e no botão Mobile do editor
            $out = '<style>@media (max-width: 767.98px){:root:not([data-ed-device="desktop"]) ' . $scope . $only . '{' . $c['cssMobile'] . '}}'
                . ':root[data-ed-device="mobile"] ' . $scope . $only . '{' . $c['cssMobile'] . '}</style>' . $out;
        }
        if ($hasContainer && $c['css'] !== '') {
            $out = '<style>' . $scope . $only . '{' . $c['css'] . '}</style>' . $out;
        }
        return $out;
    }
}
