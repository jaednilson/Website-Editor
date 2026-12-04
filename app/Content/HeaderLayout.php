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

    // Medido: ~8,2 px/caractere (Segoe UI). Usamos ~7% acima para cobrir fontes mais largas.
    private const CHAR_NAV = 8.8;      // px por caractere, 16px peso 500
    private const CHAR_STRONG = 8.8;   // 16px peso 600
    private const CHAR_WORDMARK = 12.5; // 20px peso 800
    private const GAP = 24;            // margem mínima entre blocos
    private const GUTTER = 24;         // respiro lateral da página
    private const SAFETY = 24;

    /** @param array<string, bool> $rendered blocos presentes no HTML */
    public static function breakpoint(array $h, array $rendered, int $logoWidth): int
    {
        $len = static fn (string $s): int => mb_strlen($s);

        $widths = [];
        $widths['logo'] = $logoWidth > 0 ? $logoWidth : (int) ceil($len($h['logo']['text']) * self::CHAR_WORDMARK);

        $nav = 0;
        foreach ($h['nav'] as $item) {
            $nav += $len($item['label']) * self::CHAR_NAV + 24; // texto + padding do link
        }
        $widths['nav'] = $nav + max(0, count($h['nav']) - 1) * 4;

        $widths['phone'] = 26 + $len($h['phone']['label']) * self::CHAR_STRONG;
        $widths['cta'] = 48 + $len($h['cta']['label']) * self::CHAR_STRONG;

        $total = 0;
        $blocks = 0;
        foreach ($widths as $item => $w) {
            if ($rendered[$item] ?? false) {
                $total += $w;
                $blocks++;
            }
        }
        $total += max(0, $blocks - 1) * self::GAP + 2 * self::GUTTER + self::SAFETY;

        return max(self::MIN_BREAKPOINT, (int) (ceil($total / 10) * 10));
    }
}
