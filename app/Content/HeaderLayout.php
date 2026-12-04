<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Calcula a partir de qual largura de tela o header cabe em uma linha.
 * Abaixo disso ele vira menu ☰ — em vez de estourar a largura quando o conteúdo
 * cresce (mais itens no menu, textos maiores, logo mais largo).
 * Estimativa conservadora (fontes do sistema variam entre aparelhos).
 */
final class HeaderLayout
{
    public const MIN_BREAKPOINT = 960;
    /** Largura máxima do conteúdo da página (--container em frontend/site/tokens.css). */
    public const CONTENT_MAX = 1200;
    /** Ponto de quebra "infinito": menu ☰ em qualquer tela. */
    public const ALWAYS_MENU = 100000;

    // Calibrado medindo o header real (Segoe UI, 2026-12-04): estimativa ~1–3% acima do real.
    private const CHAR_NAV = 8.4;      // px por caractere, 16px peso 500
    private const CHAR_STRONG = 8.0;   // 16px peso 600 (telefone, botão)
    private const CHAR_CAPTION = 7.4;  // 14px peso 500 (chamada do telefone)
    private const CHAR_WORDMARK = 12.5; // 20px peso 800
    private const GAP = 24;            // margem mínima entre blocos
    private const GUTTER = 24;         // respiro lateral da página
    private const SAFETY = 16; // folga para fontes de sistema mais largas (ex.: macOS)

    /** @param array<string, bool> $rendered blocos presentes no HTML */
    public static function breakpoint(array $h, array $rendered, int $logoWidth): int
    {
        $len = static fn (string $s): int => mb_strlen($s);

        $widths = [];
        $widths['logo'] = $logoWidth > 0 ? $logoWidth : (int) ceil($len($h['logo']['text']) * self::CHAR_WORDMARK);

        // Botões: texto (proporcional à fonte escolhida) + padding + bordas,
        // nunca menor que a largura mínima escolhida no editor.
        $ns = $h['navStyle'];
        $nav = 0;
        foreach ($h['nav'] as $item) {
            $natural = $len($item['label']) * self::CHAR_NAV * ($ns['fontSize'] / 16) * ButtonStyle::textWidthFactor($ns)
                + 24 + ButtonStyle::sideBorders($ns);
            $nav += max($natural, $ns['width']);
        }
        $widths['nav'] = $nav + max(0, count($h['nav']) - 1) * 4;

        $widths['search'] = 220; // largura fixa do campo de busca
        $phoneText = $len($h['phone']['label']) * self::CHAR_STRONG;
        $widths['phone'] = match ($h['phone']['model']) {
            // círculo de 40px + espaço + o maior entre chamada e número (número em 17px/800)
            'caption' => 52 + max($len($h['phone']['caption']) * self::CHAR_CAPTION, $phoneText * 1.15),
            'button'  => 26 + $phoneText + 2 * 16 + 4, // padding + contorno
            'solid'   => 26 + $phoneText + 16 + 24,     // padding da pílula
            'icon'    => 44,                           // só o círculo (número fica para leitores de tela)
            default   => 26 + $phoneText,
        };
        $cs = $h['ctaStyle'];
        $ctaNatural = 48 + $len($h['cta']['label']) * self::CHAR_STRONG * ($cs['fontSize'] / 16) * ButtonStyle::textWidthFactor($cs)
            + ButtonStyle::sideBorders($cs);
        $widths['cta'] = max($ctaNatural, $cs['width']);

        $content = 0;
        $blocks = 0;
        foreach ($widths as $item => $w) {
            if ($rendered[$item] ?? false) {
                $content += $w;
                $blocks++;
            }
        }
        $content += max(0, $blocks - 1) * self::GAP + self::SAFETY;

        // Não cabe nem na largura máxima da página (limites tracejados do editor):
        // em nenhuma tela haveria espaço para uma linha só, então o header usa ☰ sempre.
        if ($content > self::CONTENT_MAX) {
            return self::ALWAYS_MENU;
        }

        return max(self::MIN_BREAKPOINT, (int) (ceil(($content + 2 * self::GUTTER) / 10) * 10));
    }

    /** O header cabe em uma linha em alguma tela? (falso = menu ☰ em todas as telas) */
    public static function fits(int $breakpoint): bool
    {
        return $breakpoint < self::ALWAYS_MENU;
    }
}
