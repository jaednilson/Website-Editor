<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Gera o CSS dos estilos editáveis do header (botões do menu + CSS personalizado).
 * Vai inline junto do header: atualiza ao vivo na prévia e não custa requisição extra.
 */
final class HeaderStyles
{
    public const SIDES = ['top', 'right', 'bottom', 'left'];

    /** Seletor de escopo de cada componente com CSS personalizado. */
    public const SCOPES = [
        'header'  => '.site-header',
        'logo'    => '.site-header .site-header__brand',
        'nav'     => '.site-header .site-nav__list',
        'navLink' => '.site-header .site-nav__link',
        'phone'   => '.site-header .site-header__phone',
        'cta'     => '.site-header .site-header__cta',
    ];

    public static function css(array $h): string
    {
        return self::navButtons($h['navStyle']) . self::custom($h['css']);
    }

    private static function navButtons(array $s): string
    {
        $link = '.site-header .site-nav__link';
        // .ed-preview-hover (no <html>): só o editor usa, para mostrar o hover enquanto é editado.
        $hover = '.site-header .site-nav__link:hover,.ed-preview-hover .site-header .site-nav__link';

        $decl = ['normal' => ['border-radius' => $s['radius'] . 'px'], 'hover' => []];
        foreach (['normal', 'hover'] as $state) {
            if ($s[$state]['bg'] !== '') {
                $decl[$state]['background-color'] = $s[$state]['bg'];
            }
            if ($s[$state]['color'] !== '') {
                $decl[$state]['color'] = $s[$state]['color'];
            }
        }

        // Bordas: o espaçamento interno compensa a diferença entre normal e hover,
        // então o botão nunca muda de tamanho (o menu não "pula" ao passar o mouse).
        foreach (self::SIDES as $side) {
            $max = max($s['normal']['border'][$side]['width'], $s['hover']['border'][$side]['width']);
            if ($max === 0) {
                continue;
            }
            foreach (['normal', 'hover'] as $state) {
                $b = $s[$state]['border'][$side];
                $decl[$state]["border-{$side}"] = $b['width'] > 0
                    ? "{$b['width']}px {$b['style']} " . ($b['color'] !== '' ? $b['color'] : 'currentColor')
                    : '0';
                $decl[$state]["--nav-cmp-{$side}"] = ($max - $b['width']) . 'px';
            }
        }

        return self::rule($link, $decl['normal']) . self::rule($hover, $decl['hover']);
    }

    private static function custom(array $css): string
    {
        $out = '';
        foreach (self::SCOPES as $key => $selector) {
            if (($css[$key] ?? '') !== '') {
                $out .= $selector . '{' . $css[$key] . '}';
            }
        }
        return $out;
    }

    private static function rule(string $selector, array $decl): string
    {
        if (!$decl) {
            return '';
        }
        $body = '';
        foreach ($decl as $prop => $value) {
            $body .= "{$prop}:{$value};";
        }
        return $selector . '{' . rtrim($body, ';') . '}';
    }
}
