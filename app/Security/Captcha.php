<?php
declare(strict_types=1);

namespace App\Security;

/**
 * Captcha de quebra-cabeça, gerado e conferido SÓ no servidor.
 *
 * - Cada desafio recorta um pedaço aleatório da imagem (ou de um fundo gerado), varia brilho/contraste,
 *   desenha o encaixe (buraco) e um encaixe falso mais claro, e entrega a peça separada.
 * - A posição certa (x) nunca sai do servidor: fica em storage/captcha-challenges/<id>.json.
 * - A imagem original fica em storage/captcha/ (privada): ninguém consegue compará-la com o desafio.
 * - Conferência: tolerância de poucos pixels, tempo mínimo humano, no máximo 3 tentativas,
 *   mesmo IP do começo ao fim; aprovado vale 10 minutos e só para UM envio do formulário.
 *
 * Coordenadas: o desafio é desenhado em 2x (RENDER) e mostrado em 1x (W × H).
 */
final class Captcha
{
    public const STYLES = ['puzzle', 'circle', 'shield', 'star', 'hexagon'];
    public const W = 320;          // largura exibida (px)
    public const H = 160;          // altura exibida
    public const PIECE = 56;       // lado da peça exibida
    private const SCALE = 2;       // desenho em 2x (telas retina)
    private const SOURCE_W = 960;  // imagem enviada, guardada em 960 × 480 (2:1)
    private const SOURCE_H = 480;
    private const TOLERANCE = 5;   // px (exibidos)
    private const MIN_MS = 450;    // humano leva mais que isso para arrastar
    private const TTL = 300;       // desafio vale 5 min
    private const PASS_TTL = 600;  // aprovado vale 10 min para enviar o formulário
    private const MAX_TRIES = 3;

    public function __construct(private readonly string $imageDir, private readonly string $challengeDir)
    {
    }

    // ------------------------------------------------------------------ desafio

    /** @return array{id: string, bg: string, piece: string, y: int, w: int, h: int, size: int} */
    public function create(string $style, ?string $imageFile, string $ip): array
    {
        $this->cleanup();
        $render = $this->render($style, $imageFile);
        $id = bin2hex(random_bytes(16));
        $this->writeChallenge($id, [
            'x'       => $render['x'],
            'created' => microtime(true),
            'ip'      => hash('sha256', $ip),
            'tries'   => 0,
            'solved'  => null,
        ]);
        return ['id' => $id, 'bg' => $render['bg'], 'piece' => $render['piece'], 'y' => $render['y'],
            'w' => self::W, 'h' => self::H, 'size' => self::PIECE];
    }

    /** Confere a posição da peça. @return 'ok'|'retry'|'expired' */
    public function verify(string $id, mixed $x, string $ip): string
    {
        $c = $this->readChallenge($id);
        if ($c === null || $c['solved'] !== null || $c['ip'] !== hash('sha256', $ip) || microtime(true) - $c['created'] > self::TTL) {
            $this->deleteChallenge($id);
            return 'expired';
        }
        $c['tries']++;
        $fast = (microtime(true) - $c['created']) * 1000 < self::MIN_MS;
        $ok = is_numeric($x) && !$fast && abs((float) $x - $c['x']) <= self::TOLERANCE;
        if ($ok) {
            $c['solved'] = time();
            $this->writeChallenge($id, $c);
            return 'ok';
        }
        if ($c['tries'] >= self::MAX_TRIES) {
            $this->deleteChallenge($id);
            return 'expired';
        }
        $this->writeChallenge($id, $c);
        return 'retry';
    }

    /** Usa o captcha aprovado (uma única vez) ao enviar o formulário. */
    public function consume(mixed $id, string $ip): bool
    {
        if (!is_string($id) || !self::validId($id)) {
            return false;
        }
        $c = $this->readChallenge($id);
        $this->deleteChallenge($id);
        return $c !== null && $c['solved'] !== null && $c['ip'] === hash('sha256', $ip) && time() - $c['solved'] <= self::PASS_TTL;
    }

    public static function validId(string $id): bool
    {
        return (bool) preg_match('/^[a-f0-9]{32}$/', $id);
    }

    // ------------------------------------------------------------------ imagem enviada (editor)

    /**
     * Guarda a imagem do captcha (privada): recorta em 2:1, 960 × 480, WebP re-codificado
     * (qualquer código escondido no arquivo é descartado).
     * @return array{file: string, w: int, h: int}
     */
    public function storeImage(string $tmpPath): array
    {
        $info = @getimagesize($tmpPath);
        if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
            throw new \InvalidArgumentException('Formato não suportado. Use JPG, PNG ou WebP.');
        }
        [$w, $h] = $info;
        if ($w * $h > 40_000_000) {
            throw new \InvalidArgumentException('Imagem grande demais (máx. 40 megapixels).');
        }
        if ($w < 640 || $h < 320) {
            throw new \InvalidArgumentException("Imagem pequena demais ({$w} × {$h} px). Mínimo 640 × 320 px.");
        }
        ini_set('memory_limit', '512M');
        $src = match ($info[2]) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($tmpPath),
            IMAGETYPE_PNG  => @imagecreatefrompng($tmpPath),
            IMAGETYPE_WEBP => @imagecreatefromwebp($tmpPath),
        };
        if (!$src) {
            throw new \InvalidArgumentException('Não foi possível ler a imagem.');
        }
        // Recorte central 2:1
        [$cw, $ch] = $w / $h > 2 ? [(int) round($h * 2), $h] : [$w, (int) round($w / 2)];
        $dst = imagecreatetruecolor(self::SOURCE_W, self::SOURCE_H);
        imagecopyresampled($dst, $src, 0, 0, intdiv($w - $cw, 2), intdiv($h - $ch, 2), self::SOURCE_W, self::SOURCE_H, $cw, $ch);
        imagedestroy($src);
        if (!is_dir($this->imageDir)) {
            mkdir($this->imageDir, 0770, true);
        }
        $file = 'captcha-' . bin2hex(random_bytes(8)) . '.webp';
        imagewebp($dst, $this->imageDir . '/' . $file, 85);
        imagedestroy($dst);
        return ['file' => $file, 'w' => self::SOURCE_W, 'h' => self::SOURCE_H];
    }

    public function imageExists(string $file): bool
    {
        return (bool) preg_match('/^captcha-[a-f0-9]{16}\.webp$/', $file) && is_file($this->imageDir . '/' . $file);
    }

    /** Prévia do editor: o desafio já resolvido (peça no lugar), para conferir imagem e estilo. */
    public function preview(string $style, ?string $imageFile): array
    {
        $r = $this->render($style, $imageFile);
        return ['bg' => $r['bg'], 'piece' => $r['piece'], 'x' => $r['x'], 'y' => $r['y'], 'w' => self::W, 'h' => self::H, 'size' => self::PIECE];
    }

    // ------------------------------------------------------------------ desenho

    /** @return array{bg: string, piece: string, x: int, y: int} (x/y em px exibidos) */
    private function render(string $style, ?string $imageFile): array
    {
        $style = in_array($style, self::STYLES, true) ? $style : 'puzzle';
        $s = self::SCALE;
        [$W, $H, $P] = [self::W * $s, self::H * $s, self::PIECE * $s];

        $bg = $this->background($imageFile, $W, $H);
        $mask = $this->mask($style, $P);

        // Posição certa (longe da borda esquerda, onde a peça começa) e um encaixe falso.
        $x = random_int((int) (self::PIECE * 1.4), self::W - self::PIECE - 8);
        $y = random_int(8, self::H - self::PIECE - 8);
        do {
            $fx = random_int((int) (self::PIECE * 1.2), self::W - self::PIECE - 8);
        } while (abs($fx - $x) < self::PIECE + 8);
        $fy = random_int(8, self::H - self::PIECE - 8);

        // Peça: pixels da imagem dentro da forma (antes do buraco), com contorno claro.
        $piece = imagecreatetruecolor($P, $P);
        imagealphablending($piece, false);
        imagesavealpha($piece, true);
        imagefill($piece, 0, 0, imagecolorallocatealpha($piece, 0, 0, 0, 127));
        for ($j = 0; $j < $P; $j++) {
            for ($i = 0; $i < $P; $i++) {
                $m = $mask[$j][$i];
                if ($m === 0) {
                    continue;
                }
                $rgb = imagecolorat($bg, $x * $s + $i, $y * $s + $j);
                [$r, $g, $b] = [($rgb >> 16) & 255, ($rgb >> 8) & 255, $rgb & 255];
                if ($m === 2) { // contorno
                    [$r, $g, $b] = [255, 255, 255];
                }
                imagesetpixel($piece, $i, $j, imagecolorallocatealpha($piece, $r, $g, $b, $m === 2 ? 20 : 0));
            }
        }

        // Buraco (escuro, contorno claro) e encaixe falso (mais claro, para confundir robôs).
        $this->hole($bg, $mask, $x * $s, $y * $s, 0.42, 120);
        $this->hole($bg, $mask, $fx * $s, $fy * $s, 0.7, 70);

        $out = [
            'bg'    => $this->dataUrl($bg, 'webp'),
            'piece' => $this->dataUrl($piece, 'png'),
            'x'     => $x,
            'y'     => $y,
        ];
        imagedestroy($bg);
        imagedestroy($piece);
        return $out;
    }

    /** Fundo do desafio: recorte aleatório da imagem + variação de luz; sem imagem, um padrão gerado. */
    private function background(?string $imageFile, int $W, int $H): \GdImage
    {
        $img = imagecreatetruecolor($W, $H);
        $src = $imageFile && $this->imageExists($imageFile) ? @imagecreatefromwebp($this->imageDir . '/' . $imageFile) : null;
        if ($src) {
            // Janela aleatória de 70 a 100% da imagem: cada desafio é diferente.
            $scale = random_int(70, 100) / 100;
            [$cw, $ch] = [(int) (self::SOURCE_W * $scale), (int) (self::SOURCE_H * $scale)];
            imagecopyresampled($img, $src, 0, 0, random_int(0, self::SOURCE_W - $cw), random_int(0, self::SOURCE_H - $ch), $W, $H, $cw, $ch);
            imagedestroy($src);
        } else {
            $this->pattern($img, $W, $H);
        }
        imagefilter($img, IMG_FILTER_BRIGHTNESS, random_int(-14, 14));
        imagefilter($img, IMG_FILTER_CONTRAST, random_int(-10, 10));
        // Ruído leve: atrapalha comparação automática de pixels.
        for ($n = 0; $n < 900; $n++) {
            $v = random_int(0, 255);
            imagesetpixel($img, random_int(0, $W - 1), random_int(0, $H - 1), imagecolorallocatealpha($img, $v, $v, $v, 90));
        }
        return $img;
    }

    private function pattern(\GdImage $img, int $W, int $H): void
    {
        $hue = random_int(0, 359);
        [$r1, $g1, $b1] = self::hsl($hue, 0.55, 0.45);
        [$r2, $g2, $b2] = self::hsl(($hue + 60) % 360, 0.6, 0.6);
        for ($yy = 0; $yy < $H; $yy++) {
            $t = $yy / $H;
            imageline($img, 0, $yy, $W, $yy, imagecolorallocate($img, (int) ($r1 + ($r2 - $r1) * $t), (int) ($g1 + ($g2 - $g1) * $t), (int) ($b1 + ($b2 - $b1) * $t)));
        }
        for ($n = 0; $n < 26; $n++) {
            [$r, $g, $b] = self::hsl(($hue + random_int(0, 180)) % 360, 0.6, random_int(35, 75) / 100);
            $c = imagecolorallocatealpha($img, $r, $g, $b, random_int(30, 80));
            $d = random_int(30, 180);
            random_int(0, 1)
                ? imagefilledellipse($img, random_int(0, $W), random_int(0, $H), $d, $d, $c)
                : imagefilledrectangle($img, $rx = random_int(0, $W), $ry = random_int(0, $H), $rx + $d, $ry + (int) ($d / 2), $c);
        }
    }

    private function hole(\GdImage $bg, array $mask, int $ox, int $oy, float $dark, int $outline): void
    {
        $P = count($mask);
        for ($j = 0; $j < $P; $j++) {
            for ($i = 0; $i < $P; $i++) {
                $m = $mask[$j][$i];
                if ($m === 0) {
                    continue;
                }
                $rgb = imagecolorat($bg, $ox + $i, $oy + $j);
                [$r, $g, $b] = [($rgb >> 16) & 255, ($rgb >> 8) & 255, $rgb & 255];
                if ($m === 2) {
                    [$r, $g, $b] = [min(255, $r + $outline), min(255, $g + $outline), min(255, $b + $outline)];
                } else {
                    [$r, $g, $b] = [(int) ($r * $dark), (int) ($g * $dark), (int) ($b * $dark)];
                }
                imagesetpixel($bg, $ox + $i, $oy + $j, imagecolorallocate($bg, $r, $g, $b));
            }
        }
    }

    /**
     * Máscara da forma em P × P: 0 = fora, 1 = dentro, 2 = contorno (2 px).
     * Formas (Estilos prontos): peça clássica, círculo, escudo, estrela e hexágono.
     */
    private function mask(string $style, int $P): array
    {
        $poly = match ($style) {
            'star'    => self::starPolygon(),
            'hexagon' => array_map(static fn ($k) => [0.5 + 0.47 * cos(M_PI / 3 * $k), 0.5 + 0.47 * sin(M_PI / 3 * $k)], range(0, 5)),
            default   => null,
        };
        $inside = static function (float $u, float $v) use ($style, $poly): bool {
            return match ($style) {
                'circle'  => ($u - 0.5) ** 2 + ($v - 0.5) ** 2 <= 0.46 ** 2,
                'shield'  => $v >= 0.04 && ($v <= 0.55 ? abs($u - 0.5) <= 0.42 : abs($u - 0.5) <= 0.42 * (1 - ($v - 0.55) / 0.42)),
                'star', 'hexagon' => self::inPolygon($u, $v, $poly),
                default   => ($u >= 0.12 && $u <= 0.8 && $v >= 0.2 && $v <= 0.88)        // peça clássica: corpo
                    || ($u - 0.46) ** 2 + ($v - 0.2) ** 2 <= 0.14 ** 2                       // encaixe de cima
                    || ($u - 0.8) ** 2 + ($v - 0.54) ** 2 <= 0.14 ** 2,                      // encaixe da direita
            };
        };
        $in = [];
        for ($j = 0; $j < $P; $j++) {
            for ($i = 0; $i < $P; $i++) {
                $in[$j][$i] = $inside(($i + 0.5) / $P, ($j + 0.5) / $P);
            }
        }
        $mask = [];
        for ($j = 0; $j < $P; $j++) {
            for ($i = 0; $i < $P; $i++) {
                if (!$in[$j][$i]) {
                    $mask[$j][$i] = 0;
                    continue;
                }
                $edge = false;
                for ($dj = -2; $dj <= 2 && !$edge; $dj++) {
                    for ($di = -2; $di <= 2; $di++) {
                        if (!($in[$j + $dj][$i + $di] ?? false)) {
                            $edge = true;
                            break;
                        }
                    }
                }
                $mask[$j][$i] = $edge ? 2 : 1;
            }
        }
        return $mask;
    }

    private static function starPolygon(): array
    {
        $pts = [];
        for ($k = 0; $k < 10; $k++) {
            $r = $k % 2 ? 0.21 : 0.49;
            $a = -M_PI / 2 + $k * M_PI / 5;
            $pts[] = [0.5 + $r * cos($a), 0.53 + $r * sin($a)];
        }
        return $pts;
    }

    private static function inPolygon(float $x, float $y, array $poly): bool
    {
        $in = false;
        for ($i = 0, $j = count($poly) - 1; $i < count($poly); $j = $i++) {
            [$xi, $yi] = $poly[$i];
            [$xj, $yj] = $poly[$j];
            if (($yi > $y) !== ($yj > $y) && $x < ($xj - $xi) * ($y - $yi) / ($yj - $yi) + $xi) {
                $in = !$in;
            }
        }
        return $in;
    }

    private static function hsl(int $h, float $s, float $l): array
    {
        $c = (1 - abs(2 * $l - 1)) * $s;
        $x = $c * (1 - abs(fmod($h / 60, 2) - 1));
        $m = $l - $c / 2;
        [$r, $g, $b] = match (intdiv($h, 60)) {
            0 => [$c, $x, 0], 1 => [$x, $c, 0], 2 => [0, $c, $x], 3 => [0, $x, $c], 4 => [$x, 0, $c], default => [$c, 0, $x],
        };
        return [(int) (($r + $m) * 255), (int) (($g + $m) * 255), (int) (($b + $m) * 255)];
    }

    private function dataUrl(\GdImage $img, string $type): string
    {
        ob_start();
        $type === 'png' ? imagepng($img, null, 6) : imagewebp($img, null, 72);
        return 'data:image/' . $type . ';base64,' . base64_encode((string) ob_get_clean());
    }

    // ------------------------------------------------------------------ armazenamento dos desafios

    private function file(string $id): string
    {
        return $this->challengeDir . '/' . $id . '.json';
    }

    private function readChallenge(string $id): ?array
    {
        if (!self::validId($id)) {
            return null;
        }
        $raw = @file_get_contents($this->file($id));
        $c = $raw ? json_decode($raw, true) : null;
        return is_array($c) && isset($c['x'], $c['created'], $c['ip']) ? $c : null;
    }

    private function writeChallenge(string $id, array $c): void
    {
        if (!is_dir($this->challengeDir)) {
            mkdir($this->challengeDir, 0770, true);
        }
        file_put_contents($this->file($id), json_encode($c), LOCK_EX);
    }

    private function deleteChallenge(string $id): void
    {
        if (self::validId($id)) {
            @unlink($this->file($id));
        }
    }

    /** De vez em quando, apaga desafios vencidos. */
    private function cleanup(): void
    {
        if (random_int(1, 20) !== 1 || !is_dir($this->challengeDir)) {
            return;
        }
        foreach (glob($this->challengeDir . '/*.json') ?: [] as $f) {
            if (filemtime($f) < time() - self::PASS_TTL - 60) {
                @unlink($f);
            }
        }
    }
}
