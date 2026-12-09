<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Caixa exata (contorno real) do desenho de um <path> SVG: usada para enquadrar os ícones das redes
 * sociais na altura inteira do tamanho escolhido, seja qual for a margem que o desenho traz.
 * Aceita todos os comandos de path (M L H V C S Q T A Z, absolutos e relativos); curvas e arcos são
 * medidos por amostragem fina (erro desprezível para ícones).
 */
final class SvgPathBox
{
    /** @return array{0: float, 1: float, 2: float, 3: float}|null [minX, minY, maxX, maxY] */
    public static function bounds(string $d): ?array
    {
        preg_match_all('/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/', $d, $m);
        $t = $m[0];
        $n = count($t);
        $i = 0;
        $cmd = '';
        $x = $y = $sx = $sy = 0.0;
        $ctrl = null;   // último ponto de controle (C/S ou Q/T) para os comandos "suaves"
        $prev = '';
        $minX = $minY = INF;
        $maxX = $maxY = -INF;
        $add = static function (float $px, float $py) use (&$minX, &$minY, &$maxX, &$maxY): void {
            $minX = min($minX, $px);
            $minY = min($minY, $py);
            $maxX = max($maxX, $px);
            $maxY = max($maxY, $py);
        };
        $num = static function () use (&$i, $t, $n): float {
            if ($i >= $n || !is_numeric($t[$i])) {
                throw new \InvalidArgumentException('path inválido');
            }
            return (float) $t[$i++];
        };

        try {
            while ($i < $n) {
                if (!is_numeric($t[$i])) {
                    $cmd = $t[$i++];
                } elseif ($cmd === '') {
                    return null;
                }
                $rel = ctype_lower($cmd);
                $c = strtoupper($cmd);
                switch ($c) {
                    case 'Z':
                        $x = $sx;
                        $y = $sy;
                        $ctrl = null;
                        break;
                    case 'M':
                        $x = $num() + ($rel ? $x : 0);
                        $y = $num() + ($rel ? $y : 0);
                        $sx = $x;
                        $sy = $y;
                        $add($x, $y);
                        $cmd = $rel ? 'l' : 'L'; // pares seguintes do M são linhas
                        $ctrl = null;
                        break;
                    case 'L':
                        $x = $num() + ($rel ? $x : 0);
                        $y = $num() + ($rel ? $y : 0);
                        $add($x, $y);
                        $ctrl = null;
                        break;
                    case 'H':
                        $x = $num() + ($rel ? $x : 0);
                        $add($x, $y);
                        $ctrl = null;
                        break;
                    case 'V':
                        $y = $num() + ($rel ? $y : 0);
                        $add($x, $y);
                        $ctrl = null;
                        break;
                    case 'C':
                    case 'S':
                        if ($c === 'C') {
                            $x1 = $num() + ($rel ? $x : 0);
                            $y1 = $num() + ($rel ? $y : 0);
                        } else { // reflexo do controle anterior (só depois de C/S)
                            [$x1, $y1] = $ctrl !== null && in_array(strtoupper($prev), ['C', 'S'], true) ? [2 * $x - $ctrl[0], 2 * $y - $ctrl[1]] : [$x, $y];
                        }
                        $x2 = $num() + ($rel ? $x : 0);
                        $y2 = $num() + ($rel ? $y : 0);
                        $ex = $num() + ($rel ? $x : 0);
                        $ey = $num() + ($rel ? $y : 0);
                        for ($k = 0; $k <= 48; $k++) {
                            $s = $k / 48;
                            $u = 1 - $s;
                            $add(
                                $u * $u * $u * $x + 3 * $u * $u * $s * $x1 + 3 * $u * $s * $s * $x2 + $s * $s * $s * $ex,
                                $u * $u * $u * $y + 3 * $u * $u * $s * $y1 + 3 * $u * $s * $s * $y2 + $s * $s * $s * $ey,
                            );
                        }
                        $ctrl = [$x2, $y2];
                        $x = $ex;
                        $y = $ey;
                        break;
                    case 'Q':
                    case 'T':
                        if ($c === 'Q') {
                            $x1 = $num() + ($rel ? $x : 0);
                            $y1 = $num() + ($rel ? $y : 0);
                        } else {
                            [$x1, $y1] = $ctrl !== null && in_array(strtoupper($prev), ['Q', 'T'], true) ? [2 * $x - $ctrl[0], 2 * $y - $ctrl[1]] : [$x, $y];
                        }
                        $ex = $num() + ($rel ? $x : 0);
                        $ey = $num() + ($rel ? $y : 0);
                        for ($k = 0; $k <= 48; $k++) {
                            $s = $k / 48;
                            $u = 1 - $s;
                            $add($u * $u * $x + 2 * $u * $s * $x1 + $s * $s * $ex, $u * $u * $y + 2 * $u * $s * $y1 + $s * $s * $ey);
                        }
                        $ctrl = [$x1, $y1];
                        $x = $ex;
                        $y = $ey;
                        break;
                    case 'A':
                        $rx = abs($num());
                        $ry = abs($num());
                        $phi = deg2rad($num());
                        $large = $num() != 0.0;
                        $sweep = $num() != 0.0;
                        $ex = $num() + ($rel ? $x : 0);
                        $ey = $num() + ($rel ? $y : 0);
                        self::arc($x, $y, $rx, $ry, $phi, $large, $sweep, $ex, $ey, $add);
                        $x = $ex;
                        $y = $ey;
                        $ctrl = null;
                        break;
                    default:
                        return null;
                }
                $prev = $c;
            }
        } catch (\InvalidArgumentException) {
            return null;
        }
        return is_finite($minX) ? [$minX, $minY, $maxX, $maxY] : null;
    }

    /** Arco elíptico (parâmetros do SVG → centro), amostrado. */
    private static function arc(float $x1, float $y1, float $rx, float $ry, float $phi, bool $large, bool $sweep, float $x2, float $y2, \Closure $add): void
    {
        $add($x2, $y2);
        if ($rx == 0.0 || $ry == 0.0 || ($x1 == $x2 && $y1 == $y2)) {
            return; // vira uma linha reta
        }
        $cos = cos($phi);
        $sin = sin($phi);
        $dx = ($x1 - $x2) / 2;
        $dy = ($y1 - $y2) / 2;
        $xp = $cos * $dx + $sin * $dy;
        $yp = -$sin * $dx + $cos * $dy;
        $lambda = ($xp * $xp) / ($rx * $rx) + ($yp * $yp) / ($ry * $ry);
        if ($lambda > 1) {
            $rx *= sqrt($lambda);
            $ry *= sqrt($lambda);
        }
        $num = $rx * $rx * $ry * $ry - $rx * $rx * $yp * $yp - $ry * $ry * $xp * $xp;
        $den = $rx * $rx * $yp * $yp + $ry * $ry * $xp * $xp;
        $co = ($large === $sweep ? -1 : 1) * sqrt(max(0.0, $den > 0 ? $num / $den : 0.0));
        $cxp = $co * $rx * $yp / $ry;
        $cyp = -$co * $ry * $xp / $rx;
        $cx = $cos * $cxp - $sin * $cyp + ($x1 + $x2) / 2;
        $cy = $sin * $cxp + $cos * $cyp + ($y1 + $y2) / 2;
        $angle = static fn (float $ux, float $uy, float $vx, float $vy): float => atan2($ux * $vy - $uy * $vx, $ux * $vx + $uy * $vy);
        $t1 = $angle(1, 0, ($xp - $cxp) / $rx, ($yp - $cyp) / $ry);
        $dt = $angle(($xp - $cxp) / $rx, ($yp - $cyp) / $ry, (-$xp - $cxp) / $rx, (-$yp - $cyp) / $ry);
        if (!$sweep && $dt > 0) {
            $dt -= 2 * M_PI;
        } elseif ($sweep && $dt < 0) {
            $dt += 2 * M_PI;
        }
        for ($k = 0; $k <= 64; $k++) {
            $a = $t1 + $dt * $k / 64;
            $ex = $rx * cos($a);
            $ey = $ry * sin($a);
            $add($cx + $cos * $ex - $sin * $ey, $cy + $sin * $ex + $cos * $ey);
        }
    }

    /**
     * viewBox justo no desenho (com metade do traço em volta, para ícones de contorno):
     * o ícone ocupa a altura inteira do <svg>; a largura acompanha a proporção do desenho.
     */
    public static function viewBox(string $d, float $stroke = 0.0, string $fallback = '0 0 24 24'): string
    {
        $b = self::bounds($d);
        if ($b === null || $b[3] - $b[1] <= 0) {
            return $fallback;
        }
        $pad = $stroke / 2;
        $fmt = static fn (float $v): string => rtrim(rtrim(number_format($v, 3, '.', ''), '0'), '.');
        return implode(' ', [$fmt($b[0] - $pad), $fmt($b[1] - $pad), $fmt($b[2] - $b[0] + 2 * $pad), $fmt($b[3] - $b[1] + 2 * $pad)]);
    }
}
