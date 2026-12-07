<?php
declare(strict_types=1);

/** Escapa texto para HTML (conteúdo e atributos). */
function e(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Atributos data-ed-* usados pelo editor para reconhecer áreas editáveis. */
function ed_attrs(array $attrs): string
{
    $out = '';
    foreach ($attrs as $name => $value) {
        $out .= ' data-ed-' . $name . '="' . e($value) . '"';
    }
    return $out;
}

/**
 * Texto puro: remove controles/tags, colapsa espaços, limita tamanho.
 * Mantém as quebras de linha ("enter" no editor): uma por vez, sem linhas vazias.
 * No site elas aparecem como <br> (função t()).
 */
function clean_text(mixed $value, int $max): string
{
    $s = is_scalar($value) ? str_replace(["\r\n", "\r"], "\n", (string) $value) : '';
    $s = strip_tags($s);
    $s = preg_replace('/[\x00-\x09\x0B-\x1F\x7F\x{200B}-\x{200D}\x{FEFF}]/u', ' ', $s) ?? '';
    $lines = array_filter(array_map(static fn ($l) => trim(preg_replace('/[^\S\n]+/u', ' ', $l) ?? ''), explode("\n", $s)), 'strlen');
    return rtrim(mb_substr(implode("\n", $lines), 0, $max));
}

/** Texto de uma linha só (campos de formulário, cabeçalhos de e-mail): quebras viram espaço. */
function clean_line(mixed $value, int $max): string
{
    return clean_text(str_replace(["\r", "\n"], ' ', is_scalar($value) ? (string) $value : ''), $max);
}

/**
 * Texto para o conteúdo de um elemento: escapado, com as quebras de linha como <br>.
 * Só o <br>, sem "\n" depois: no modo edição o texto fica editável (white-space: pre-wrap)
 * e um "\n" a mais apareceria como uma segunda linha.
 */
function t(mixed $value): string
{
    return str_replace("\n", '<br>', e($value));
}

/** Cor hexadecimal #rrggbb normalizada, ou null. */
function hex_color(mixed $value): ?string
{
    $v = is_string($value) ? strtolower(trim($value)) : '';
    if (preg_match('/^#([0-9a-f]{3})$/', $v, $m)) {
        $v = '#' . $m[1][0] . $m[1][0] . $m[1][1] . $m[1][1] . $m[1][2] . $m[1][2];
    }
    return preg_match('/^#[0-9a-f]{6}$/', $v) ? $v : null;
}

/**
 * true se texto branco tem mais contraste que texto escuro sobre a cor (WCAG).
 * Usado para escolher automaticamente a cor do texto do header.
 */
/**
 * Tom de fundo para o texto: ' tone-mid' quando o fundo é de tom médio (nem o texto claro nem o escuro
 * passam de 7:1). Aí o texto secundário (subtítulos, descrições) fica com a força do principal.
 */
function color_tone(string $hex): string
{
    $hex = hex_color($hex) ?? '#ffffff';
    $lum = static function (string $hex): float {
        $c = array_map(static fn ($h) => hexdec($h) / 255, str_split(ltrim($hex, '#'), 2));
        $c = array_map(static fn ($x) => $x <= 0.04045 ? $x / 12.92 : (($x + 0.055) / 1.055) ** 2.4, $c);
        return 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
    };
    $bg = $lum($hex);
    $best = max(1.05 / ($bg + 0.05), ($bg + 0.05) / ($lum('#1b1f24') + 0.05));
    return $best < 7 ? ' tone-mid' : '';
}

function color_is_dark(string $hex): bool
{
    $lum = static function (string $hex): float {
        $c = array_map(static fn ($h) => hexdec($h) / 255, str_split(ltrim($hex, '#'), 2));
        $c = array_map(static fn ($x) => $x <= 0.04045 ? $x / 12.92 : (($x + 0.055) / 1.055) ** 2.4, $c);
        return 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
    };
    $bg = $lum($hex);
    $vsWhite = 1.05 / ($bg + 0.05);
    $vsDark = ($bg + 0.05) / ($lum('#1b1f24') + 0.05);
    return $vsWhite > $vsDark;
}

/**
 * Aceita apenas links seguros: /caminho, #ancora, http(s)://, mailto:, tel:.
 * Retorna null se o link for inválido (ex.: javascript:, //host).
 */
function safe_href(mixed $value): ?string
{
    $h = is_string($value) ? trim($value) : '';
    if ($h === '' || strlen($h) > 300 || preg_match('/[\s\x00-\x1F\x7F<>"]/', $h)) {
        return null;
    }
    if (preg_match('#^(/(?!/)|\#|/$)#', $h)) {
        return $h;
    }
    if (preg_match('#^https?://#i', $h)) {
        return filter_var($h, FILTER_VALIDATE_URL) ? $h : null;
    }
    if (preg_match('#^mailto:[^@\s]+@[^@\s]+$#i', $h) || preg_match('#^tel:\+?[0-9\-().]{5,25}$#i', $h)) {
        return $h;
    }
    return null;
}
