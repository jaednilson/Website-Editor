<?php
declare(strict_types=1);

namespace App\Media;

/**
 * Extrai as cores predominantes de uma imagem (ignorando áreas transparentes).
 * Usado para sugerir cores de fundo que combinam com o logotipo.
 */
final class Palette
{
    /** @return string[] cores #rrggbb, da mais presente para a menos presente */
    public static function extract(string $file, int $max = 6): array
    {
        $img = @imagecreatefromwebp($file);
        if (!$img) {
            return [];
        }
        // Amostra reduzida: rápido e suficiente para cores dominantes.
        $w = imagesx($img);
        $h = imagesy($img);
        $scale = min(1, 96 / max($w, $h));
        $sw = max(1, (int) round($w * $scale));
        $sh = max(1, (int) round($h * $scale));
        $sample = imagecreatetruecolor($sw, $sh);
        imagealphablending($sample, false);
        imagesavealpha($sample, true);
        imagecopyresampled($sample, $img, 0, 0, 0, 0, $sw, $sh, $w, $h);
        imagedestroy($img);

        // Agrupa pixels em "baldes" de cor (4 bits por canal) e soma as cores reais.
        $buckets = [];
        for ($y = 0; $y < $sh; $y++) {
            for ($x = 0; $x < $sw; $x++) {
                $c = imagecolorat($sample, $x, $y);
                if ((($c >> 24) & 0x7F) > 40) {
                    continue; // transparente ou quase
                }
                $r = ($c >> 16) & 0xFF;
                $g = ($c >> 8) & 0xFF;
                $b = $c & 0xFF;
                $key = ($r >> 4) << 8 | ($g >> 4) << 4 | ($b >> 4);
                $buckets[$key] ??= [0, 0, 0, 0];
                $buckets[$key][0]++;
                $buckets[$key][1] += $r;
                $buckets[$key][2] += $g;
                $buckets[$key][3] += $b;
            }
        }
        imagedestroy($sample);
        if (!$buckets) {
            return [];
        }

        usort($buckets, static fn ($a, $b) => $b[0] <=> $a[0]);
        $total = array_sum(array_column($buckets, 0));

        // Une tons muito parecidos e descarta cores insignificantes (< 2% da área).
        $colors = [];
        foreach ($buckets as [$n, $r, $g, $b]) {
            $rgb = [(int) round($r / $n), (int) round($g / $n), (int) round($b / $n)];
            foreach ($colors as &$existing) {
                if (self::distance($existing['rgb'], $rgb) < 48) {
                    $existing['n'] += $n;
                    continue 2;
                }
            }
            unset($existing);
            $colors[] = ['rgb' => $rgb, 'n' => $n];
        }
        usort($colors, static fn ($a, $b) => $b['n'] <=> $a['n']);

        $accepted = [];
        foreach ($colors as $c) {
            if ($c['n'] / $total < 0.02 || count($accepted) >= $max) {
                break;
            }
            if (self::isBlend($c['rgb'], $accepted)) {
                continue; // borda suavizada entre duas cores do logo, não é cor real
            }
            $accepted[] = $c['rgb'];
        }
        return array_map(static fn ($rgb) => sprintf('#%02x%02x%02x', ...$rgb), $accepted);
    }

    /** true se a cor fica (quase) sobre a linha entre duas cores já aceitas. */
    private static function isBlend(array $c, array $accepted): bool
    {
        $n = count($accepted);
        for ($i = 0; $i < $n; $i++) {
            for ($j = $i + 1; $j < $n; $j++) {
                [$a, $b] = [$accepted[$i], $accepted[$j]];
                $ab = [$b[0] - $a[0], $b[1] - $a[1], $b[2] - $a[2]];
                $len2 = $ab[0] ** 2 + $ab[1] ** 2 + $ab[2] ** 2;
                if ($len2 === 0) {
                    continue;
                }
                $t = (($c[0] - $a[0]) * $ab[0] + ($c[1] - $a[1]) * $ab[1] + ($c[2] - $a[2]) * $ab[2]) / $len2;
                if ($t <= 0.05 || $t >= 0.95) {
                    continue;
                }
                $p = [$a[0] + $t * $ab[0], $a[1] + $t * $ab[1], $a[2] + $t * $ab[2]];
                if (self::distance($c, $p) < 36) {
                    return true;
                }
            }
        }
        return false;
    }

    private static function distance(array $a, array $b): float
    {
        return sqrt(($a[0] - $b[0]) ** 2 + ($a[1] - $b[1]) ** 2 + ($a[2] - $b[2]) ** 2);
    }
}
