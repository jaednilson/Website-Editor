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
     *  info: Contatos do Footer (2026-12-14). */
    public const MEMBERS = ['title', 'subtitle', 'text', 'stats', 'button', 'nav', 'info'];
    public const ALIGN = ['left', 'center', 'right'];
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
        $out = [
            'members'  => $members,
            'position' => $position,
            'align'    => in_array($in['align'] ?? '', self::ALIGN, true) ? $in['align'] : 'left',
            // Alinhamento no celular (2026-12-12); null = segue o Desktop
            'alignMobile' => in_array($in['alignMobile'] ?? null, self::ALIGN, true) ? $in['alignMobile'] : null,
            'css'      => $css,
        ];
        if ($isBanner) {
            $mobile = $in['positionMobile'] ?? null;
            $out['positionMobile'] = is_array($mobile)
                && in_array($mobile['x'] ?? null, array_keys(self::MOBILE_X), true)
                && in_array($mobile['y'] ?? null, array_keys(self::MOBILE_Y), true)
                ? ['x' => $mobile['x'], 'y' => $mobile['y']]
                : null;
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

        $box = $doc->createElement('div');
        [$hx, $ay, $vy] = self::anchors($c['position']);
        $alignM = $c['alignMobile'] ?? null;
        $box->setAttribute('class', 'container-element container-element--' . $c['align'] . ($alignM ? ' container-element--m-' . $alignM : ''));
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
            $area->appendChild($box);
            $block->appendChild($area);
        } else {
            // Linha própria acima (topo/meio) ou abaixo (base) do conteúdo do bloco
            $row = $doc->createElement('div');
            $row->setAttribute('class', 'container cel-row cel-row--' . ($ay === 'end' ? 'after' : 'before'));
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
        if ($c['css'] !== '') {
            $scope = $isBanner ? '.site-banner' : ($isHero ? '.site-banner-small' : ($isFooter ? '.site-footer' : '[data-block-id="' . e($id) . '"]'));
            $out = '<style>' . $scope . ' .container-element{' . $c['css'] . '}</style>' . $out;
        }
        return $out;
    }
}
