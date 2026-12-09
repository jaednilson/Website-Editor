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
    private const FLOAT_INSET = 12; // modelo "Flutuante": afastamento da barra (frontend/site/components/header.css)

    /**
     * Altura total do header (px, com bordas e afastamentos) por modelo — mesmas fórmulas do CSS.
     * Vai para --site-header-h: cada bloco de 100vh desconta o header fixo.
     * @return array{0: int, 1: int} [desktop, celular]
     */
    public static function heights(string $model, int $logoH, int $logoHM, ?int $custom = null, ?int $customM = null, int $socialHeight = 0): array
    {
        // Estilo › Altura: a escolhida, nunca menor que o logo + 8 px (mesma regra do CSS)
        $desk = $custom !== null ? max($custom, $logoH + 8) : max(72, $logoH + 24);
        $mob = $customM !== null ? max($customM, $logoHM + 8) : max(64, $logoHM + 16);
        return match ($model) {
            'compact'  => [max($socialHeight, $custom !== null ? $desk : max(56, $logoH + 12)) + 1, $mob + 1],
            'centered' => [8 + $logoH + 4 + max(56, $socialHeight) + 8 + 1, $mob + 1],
            'floating' => [self::FLOAT_INSET + max($desk, $socialHeight) + 2, 8 + $mob + 2],
            'accent'   => [4 + max($desk, $socialHeight) + 1, 4 + $mob + 1],
            default    => [max($desk, $socialHeight) + 1, $mob + 1],
        };
    }

    /** @param array<string, bool> $rendered blocos presentes no HTML */
    public static function breakpoint(array $h, array $rendered, int $logoWidth, int $socialWidth = 0): int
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
        $widths['social'] = $socialWidth;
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

        // Modelo "Logo no topo": o logo fica numa linha própria; a linha mais larga decide.
        $model = $h['model'] ?? 'classic';
        $ownRow = $model === 'centered' && ($rendered['logo'] ?? false);
        $content = 0;
        $blocks = 0;
        foreach ($widths as $item => $w) {
            if (($rendered[$item] ?? false) && !($ownRow && $item === 'logo')) {
                $content += $w;
                $blocks++;
            }
        }
        $content += max(0, $blocks - 1) * self::GAP;
        if ($ownRow) {
            $content = max($content, $widths['logo']);
        }
        $content += self::SAFETY;
        if ($model === 'floating') {
            $content += 2 * self::FLOAT_INSET; // a barra flutuante fica afastada das bordas
        }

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
