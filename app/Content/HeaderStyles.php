<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Gera o CSS dos estilos editáveis do header (botões + CSS personalizado).
 * Vai inline junto do header: atualiza ao vivo na prévia e não custa requisição extra.
 */
final class HeaderStyles
{
    public const SIDES = ButtonStyle::SIDES;

    /** Seletor de escopo de cada componente com CSS personalizado. */
    public const SCOPES = [
        'header'     => '.site-header',
        'logo'       => '.site-header .site-header__brand',
        'logoMobile' => '.site-header .site-header__brand',
        'nav'        => '.site-header .site-nav__list',
        'social'     => '.site-header .site-header__social',
        'search'     => '.site-header .site-header__search',
        'phone'      => '.site-header .site-header__phone',
        'cta'        => '.site-header .site-header__cta',
    ];

    /** Escopos que valem só em um tipo de tela (abas Desktop | Mobile do editor). */
    public const SCOPE_DEVICE = [
        'logo'       => 'desktop',
        'logoMobile' => 'mobile',
    ];

    /** @param int $bp largura em que o header cabe em uma linha (desktop a partir dela) */
    public static function css(array $h, int $bp): string
    {
        // Botões do menu e botão de ação: mesmo componente de estilo (ButtonStyle).
        return ButtonStyle::css('.site-header .site-nav__link', $h['navStyle'], 'nav', 'nav-cmp')
            . self::currentPage($h['navCurrent'])
            . ButtonStyle::css('.site-header .site-header__cta', $h['ctaStyle'], 'cta', 'btn-cmp')
            . self::custom($h['css'], $bp);
    }

    /** Destaque (sublinhado) do link da página atual; 0 = sem destaque visual. */
    private static function currentPage(array $c): string
    {
        $value = $c['width'] > 0
            ? "inset 0 -{$c['width']}px 0 " . ($c['color'] !== '' && $c['color'] !== 'transparent' ? $c['color'] : 'var(--color-accent)')
            : 'none';
        return '.site-header .site-nav__link[aria-current="page"]{box-shadow:' . $value . '}';
    }

    private static function custom(array $css, int $bp): string
    {
        $media = [
            'desktop' => "@media (min-width:{$bp}px)",
            'mobile'  => '@media (max-width:' . ($bp - 0.02) . 'px)',
        ];
        $out = '';
        foreach (self::SCOPES as $key => $selector) {
            if (($css[$key] ?? '') === '') {
                continue;
            }
            $rule = $selector . '{' . $css[$key] . '}';
            $device = self::SCOPE_DEVICE[$key] ?? null;
            $out .= $device ? $media[$device] . '{' . $rule . '}' : $rule;
        }
        return $out;
    }
}
