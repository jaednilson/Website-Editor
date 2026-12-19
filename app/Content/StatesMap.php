<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Areas › States (2026-12-17): silhuetas dos estados atendidos, desenhadas aqui mesmo (sem arquivo nem link externo).
 * Contornos simplificados (longitude, latitude) dos estados do Sudeste dos EUA e a projeção para SVG.
 * (O mapa da 1ª versão saiu no mesmo dia: o design passou a ser só sede + cards.)
 */
final class StatesMap
{
    /** Estados que podem ser escolhidos: sigla → [nome, contorno]. */
    public const STATES = [
        'GA' => ['Georgia', [[-85.6, 35.0], [-84.32, 35.0], [-83.1, 35.0], [-82.55, 34.5], [-82.2, 33.9], [-81.4, 33.0], [-81.1, 32.4], [-80.85, 32.0], [-81.2, 31.5], [-81.45, 30.7], [-82.2, 30.57], [-84.86, 30.7], [-85.0, 31.0], [-85.05, 31.6], [-84.96, 32.3], [-85.18, 32.9]]],
        'AL' => ['Alabama', [[-88.2, 35.0], [-85.6, 35.0], [-85.18, 32.9], [-84.96, 32.3], [-85.05, 31.6], [-85.0, 31.0], [-87.6, 31.0], [-87.45, 30.3], [-88.0, 30.25], [-88.4, 30.4], [-88.47, 31.9], [-88.1, 34.9]]],
        'TN' => ['Tennessee', [[-81.68, 36.59], [-83.67, 36.6], [-88.07, 36.68], [-88.07, 36.5], [-89.5, 36.5], [-89.7, 36.0], [-90.1, 35.5], [-90.31, 35.0], [-88.2, 35.0], [-85.6, 35.0], [-84.32, 35.0], [-83.9, 35.5], [-83.1, 35.75], [-82.6, 36.0], [-82.0, 36.1]]],
        'FL' => ['Florida', [[-87.6, 31.0], [-85.0, 31.0], [-84.86, 30.7], [-82.2, 30.57], [-81.45, 30.7], [-81.3, 30.0], [-80.9, 29.0], [-80.6, 28.0], [-80.1, 26.5], [-80.4, 25.2], [-81.1, 25.1], [-81.8, 26.1], [-82.6, 27.5], [-82.75, 29.0], [-82.8, 29.2], [-83.4, 29.7], [-84.0, 30.05], [-84.4, 29.9], [-85.0, 29.65], [-85.4, 29.75], [-86.5, 30.4], [-87.45, 30.3]]],
        'SC' => ['South Carolina', [[-83.1, 35.0], [-82.4, 35.2], [-81.05, 35.15], [-80.8, 34.8], [-79.7, 34.8], [-78.55, 33.85], [-79.2, 33.2], [-80.0, 32.6], [-80.85, 32.0], [-81.1, 32.4], [-81.4, 33.0], [-82.2, 33.9], [-82.55, 34.5]]],
        'NC' => ['North Carolina', [[-84.32, 35.0], [-83.1, 35.0], [-82.4, 35.2], [-81.05, 35.15], [-80.8, 34.8], [-79.7, 34.8], [-78.55, 33.85], [-77.9, 33.9], [-77.4, 34.5], [-76.7, 34.7], [-76.0, 35.0], [-75.5, 35.25], [-75.6, 35.9], [-75.87, 36.55], [-81.68, 36.59], [-82.0, 36.1], [-82.6, 36.0], [-83.1, 35.75], [-83.9, 35.5]]],
        'MS' => ['Mississippi', [[-88.2, 35.0], [-90.31, 35.0], [-90.6, 34.5], [-91.0, 33.5], [-91.15, 33.0], [-91.0, 32.0], [-91.6, 31.0], [-89.75, 31.0], [-89.6, 30.2], [-88.4, 30.4], [-88.47, 31.9], [-88.1, 34.9]]],
        'KY' => ['Kentucky', [[-89.5, 36.5], [-88.07, 36.5], [-88.07, 36.68], [-83.67, 36.6], [-82.6, 37.1], [-81.9, 37.5], [-82.5, 38.4], [-84.8, 39.1], [-86.0, 37.9], [-87.5, 37.9], [-88.1, 37.5], [-89.1, 37.0]]],
        'VA' => ['Virginia', [[-75.87, 36.55], [-81.68, 36.59], [-83.67, 36.6], [-82.6, 37.1], [-81.9, 37.5], [-81.0, 37.6], [-80.3, 38.3], [-77.0, 38.6], [-76.3, 37.9], [-76.3, 37.0], [-75.95, 36.9]]],
    ];

    /** Cores padrão dos estados atendidos (na ordem da lista). */
    public const PALETTE = ['#2f6fd6', '#7a6bc9', '#3a9db0', '#d9822b', '#3f9d63', '#c2577a'];

    private const LAT0 = 40.0;
    private const LON0 = -95.0;

    /** Longitude/latitude → coordenadas do SVG (equiretangular com correção da latitude média). */
    public static function project(float $lon, float $lat): array
    {
        return [round(($lon - self::LON0) * 83.4, 1), round((self::LAT0 - $lat) * 100, 1)];
    }

    /** Caminho SVG de um contorno. */
    public static function path(array $poly): string
    {
        $d = '';
        foreach ($poly as $i => [$lon, $lat]) {
            [$x, $y] = self::project($lon, $lat);
            $d .= ($i ? 'L' : 'M') . $x . ' ' . $y;
        }
        return $d . 'Z';
    }

    /** viewBox justo de um estado (silhueta do card). */
    public static function silhouetteBox(string $code): string
    {
        $xs = $ys = [];
        foreach (self::STATES[$code][1] ?? [] as [$lon, $lat]) {
            [$x, $y] = self::project($lon, $lat);
            $xs[] = $x;
            $ys[] = $y;
        }
        return $xs ? implode(' ', [min($xs) - 4, min($ys) - 4, max($xs) - min($xs) + 8, max($ys) - min($ys) + 8]) : '0 0 10 10';
    }
}
