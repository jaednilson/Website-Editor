<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Componentes "Título", "Subtítulo" e "Texto" nos .site-block (2026-12-14): as mesmas funções de
 * Banner › Container › Título / Subtítulo (Largura da área, Espessura da letra, Tamanho da fonte e a
 * versão Mobile de cada um). Dados: HomeSchema::textElement() (<campo>Size/Weight/Width + …Mobile).
 * Não vale para Banner nem Sobre (têm o próprio CSS).
 *
 * Site: classes .site-block--<k>-size/-weight/-w (+ -m-size/-m-weight/-m-width) e variáveis
 * --sb-<k>-size/-weight/-f (+ -m-…) no <section>, com k = title | sub | text. Só saem quando o valor
 * foge do padrão (= o visual de sempre). CSS: fim de frontend/site/components/home.css.
 */
final class BlockText
{
    /** Padrões = o visual de antes (CSS dos blocos): título 800; subtítulo 18px/400; texto 17px/400. */
    public const DEFAULTS = [
        'title'    => ['Weight' => 800],
        'subtitle' => ['Size' => 18, 'Weight' => 400],
        'text'     => ['Size' => 17, 'Weight' => 400],
    ];
    /** Topo da página (.site-banner-small, 2026-12-14): título 800; subtítulo 20px (o máximo de antes) / 400. */
    public const HERO_DEFAULTS = [
        'title'    => ['Weight' => 800],
        'subtitle' => ['Size' => 20, 'Weight' => 400],
    ];
    /** Footer (2026-12-14): o tamanho já vem de --contact-title / --contact-text-size; título 800, subtítulo (text) 400. */
    public const FOOTER_DEFAULTS = [
        'title' => ['Weight' => 800],
        'text'  => ['Weight' => 400],
    ];
    private const KEY = ['title' => 'title', 'subtitle' => 'sub', 'text' => 'text'];

    /** Acrescenta a $out os campos do componente (o tamanho do título já existente é mantido). */
    public static function normalize(array $in, array &$out, string $field, int $sizeMin, int $sizeMax, array $defaults = self::DEFAULTS): void
    {
        $d = ["{$field}Size" => $out["{$field}Size"] ?? $defaults[$field]['Size'], "{$field}Weight" => $defaults[$field]['Weight'], "{$field}Width" => 50];
        $out += HomeSchema::textElement($in, $field, $d, $sizeMin, $sizeMax);
    }

    /**
     * Estilo e classes do <section> para os campos dados.
     * @param list<string> $fields title | subtitle | text
     * $cls / $var: prefixo das classes e das variáveis (Topo da página: 'site-banner-small' / 'hs')
     * @return array{0: string, 1: string} [estilo (começa com ";"), classes (começam com " ")]
     */
    public static function attrs(array $b, array $fields, string $cls = 'site-block', string $var = 'sb', array $defaults = self::DEFAULTS): array
    {
        $style = $classes = '';
        foreach ($fields as $field) {
            $k = self::KEY[$field];
            $def = $defaults[$field];
            if (isset($def['Size']) && isset($b["{$field}Size"]) && (int) $b["{$field}Size"] !== $def['Size']) {
                $style .= ";--{$var}-{$k}-size:" . (int) $b["{$field}Size"] . "px;--{$var}-{$k}-n:" . (int) $b["{$field}Size"];
                $classes .= " {$cls}--{$k}-size";
            }
            if (isset($b["{$field}Weight"]) && (int) $b["{$field}Weight"] !== $def['Weight']) {
                $style .= ";--{$var}-{$k}-weight:" . (int) $b["{$field}Weight"];
                $classes .= " {$cls}--{$k}-weight";
            }
            if (isset($b["{$field}Width"]) && (int) $b["{$field}Width"] !== 50) {
                $style .= ";--{$var}-{$k}-f:" . round(((int) $b["{$field}Width"]) / 50, 2);
                $classes .= " {$cls}--{$k}-w";
            }
            [$s, $c] = HomeSchema::textElementMobile($b, $field, "{$var}-{$k}", "{$cls}--{$k}");
            $style .= $s;
            $classes .= $c;
        }
        return [$style, $classes];
    }

    /** Topo da página › Navegação (2026-12-14): o caminho "Home › Página". Padrão = o visual de antes (14px, 600). */
    public const NAV = ['Size' => 14, 'Weight' => 600, 'SizeMin' => 10, 'SizeMax' => 24];

    /** Acrescenta a $out: navSize, navWeight e os do Mobile (null = segue o Desktop). */
    public static function nav(array $in, array &$out): void
    {
        $num = static fn ($v): ?int => is_numeric($v) ? max(self::NAV['SizeMin'], min(self::NAV['SizeMax'], (int) $v)) : null;
        $weight = static fn ($v): ?int => in_array((int) $v, HomeSchema::WEIGHTS, true) ? (int) $v : null;
        $out['navSize'] = $num($in['navSize'] ?? null) ?? self::NAV['Size'];
        $out['navWeight'] = $weight($in['navWeight'] ?? 0) ?? self::NAV['Weight'];
        $out['navSizeMobile'] = $num($in['navSizeMobile'] ?? null);
        $out['navWeightMobile'] = $weight($in['navWeightMobile'] ?? 0);
    }

    /**
     * Estilo e classes do <section> do Topo da página para a Navegação (só o que foge do padrão).
     * @return array{0: string, 1: string} [estilo (começa com ";"), classes (começam com " ")]
     */
    public static function navAttrs(array $h): array
    {
        $style = $classes = '';
        $set = static function (string $var, string $cls, string $value) use (&$style, &$classes): void {
            $style .= ";--{$var}:{$value}";
            $classes .= " {$cls}";
        };
        if (($h['navSize'] ?? self::NAV['Size']) !== self::NAV['Size']) {
            $set('nav-size', 'site-banner-small--nav-size', $h['navSize'] . 'px');
        }
        if (($h['navWeight'] ?? self::NAV['Weight']) !== self::NAV['Weight']) {
            $set('nav-weight', 'site-banner-small--nav-weight', (string) $h['navWeight']);
        }
        if (($h['navSizeMobile'] ?? null) !== null) {
            $set('nav-m-size', 'site-banner-small--nav-m-size', $h['navSizeMobile'] . 'px');
        }
        if (($h['navWeightMobile'] ?? null) !== null) {
            $set('nav-m-weight', 'site-banner-small--nav-m-weight', (string) $h['navWeightMobile']);
        }
        return [$style, $classes];
    }

    /**
     * Topo da página (.site-banner-small): Título, Subtítulo (componentes do Banner) e Navegação, tudo junto.
     * @return array{0: string, 1: string} [estilo, classes]
     */
    public static function heroAttrs(array $h): array
    {
        [$s1, $c1] = self::attrs($h, ['title', 'subtitle'], 'site-banner-small', 'hs', self::HERO_DEFAULTS);
        [$s2, $c2] = self::navAttrs($h);
        return [$s1 . $s2, $c1 . $c2];
    }

    /**
     * Footer (.site-footer): Título e Subtítulo (o subtítulo fica em text). Classes site-footer--<k>-…, variáveis --sf-<k>-….
     * @return array{0: string, 1: string} [estilo, classes]
     */
    public static function footerAttrs(array $c): array
    {
        return self::attrs($c, ['title', 'text'], 'site-footer', 'sf', self::FOOTER_DEFAULTS);
    }

    /** Só as classes (para somar ao class do <section>). */
    public static function cls(array $b, array $fields): string
    {
        return self::attrs($b, $fields)[1];
    }

    /** Só o estilo (para somar ao style do <section>). */
    public static function style(array $b, array $fields): string
    {
        return self::attrs($b, $fields)[0];
    }
}
