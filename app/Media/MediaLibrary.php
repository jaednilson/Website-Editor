<?php
declare(strict_types=1);

namespace App\Media;

use App\Core\JsonStore;

/**
 * Recebe imagens e vídeos, grava os arquivos em /uploads e o manifesto em storage/media/<id>.json.
 * As referências são resolvidas pelo id. Para imagens, o preset define as variantes WebP.
 */
final class MediaLibrary
{
    public const BANNER_SLIDE_MEDIA = 'banner-slide-media';
    public const BANNER_SLIDE_IMAGE = 'banner-bg';
    public const BANNER_VIDEO = 'banner-video';
    public const VIDEO_TYPES = ['video/mp4' => 'mp4', 'video/webm' => 'webm'];

    private array $cache = [];

    public function __construct(private readonly JsonStore $store, private readonly string $uploadsDir)
    {
    }

    public function find(mixed $ref, ?string $preset = null): ?array
    {
        $id = is_array($ref) ? ($ref['id'] ?? null) : $ref;
        if (!is_string($id) || !preg_match('/^[a-z\-]+-[a-f0-9]{16}$/', $id)) {
            return null;
        }
        $media = $this->cache[$id] ??= $this->store->read('media/' . $id);
        if (!is_array($media)) return null;
        $storedPreset = $media['preset'] ?? null;
        $legacyPageBanner = $preset === 'page-banner-bg' && $storedPreset === 'banner-bg';
        if ($preset !== null && $storedPreset !== $preset && !$legacyPageBanner) {
            return null;
        }
        // Logos enviados antes da extração de paleta: calcula uma vez e grava.
        if ($media['preset'] === 'logo' && !isset($media['palette'])) {
            $media['palette'] = $this->paletteOf($media);
            $this->store->write('media/' . $id, $media);
            $this->cache[$id] = $media;
        }
        return $media;
    }

    private function paletteOf(array $media): array
    {
        $largest = end($media['variants']);
        return Palette::extract($this->uploadsDir . '/' . basename($largest['src']));
    }

    /** @param array{focus?: string} $options */
    public function store(array $file, string $presetName, array $options = []): array
    {
        if ($presetName === self::BANNER_SLIDE_MEDIA || $presetName === self::BANNER_VIDEO) {
            $this->assertUpload($file);
            $type = (new \finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']) ?: '';
            if (isset(self::VIDEO_TYPES[$type])) {
                return $this->storeBannerVideo($file, $type);
            }
            if ($presetName === self::BANNER_VIDEO) {
                throw new UploadException('Formato de vídeo inválido. Envie MP4 ou WebM.');
            }
            if (!str_starts_with($type, 'image/')) {
                throw new UploadException('Formato não suportado. Envie JPG, PNG, WebP, MP4 ou WebM.');
            }
            return $this->process($file['tmp_name'], self::BANNER_SLIDE_IMAGE, $options);
        }
        ImagePresets::get($presetName);
        $this->assertUpload($file);
        return $this->process($file['tmp_name'], $presetName, $options);
    }

    private function storeBannerVideo(array $file, string $type): array
    {
        if (!is_dir($this->uploadsDir)) {
            mkdir($this->uploadsDir, 0775, true);
        }
        $id = self::BANNER_VIDEO . '-' . bin2hex(random_bytes(8));
        $name = $id . '.' . self::VIDEO_TYPES[$type];
        $target = $this->uploadsDir . '/' . $name;
        if (!move_uploaded_file($file['tmp_name'], $target)) {
            throw new UploadException('Não foi possível gravar o vídeo. Envie novamente.');
        }
        if (!chmod($target, 0644)) {
            unlink($target);
            throw new UploadException('Não foi possível disponibilizar o vídeo. Envie novamente.');
        }
        $media = [
            'id' => $id,
            'preset' => self::BANNER_VIDEO,
            'src' => '/uploads/' . $name,
            'type' => $type,
        ];
        try {
            $this->store->write('media/' . $id, $media);
        } catch (\Throwable $e) {
            unlink($target);
            throw $e;
        }
        return $media;
    }

    /** Importa um arquivo já existente no servidor (migração de conteúdo antigo). */
    public function importFile(string $path, string $presetName): array
    {
        if (!is_file($path)) {
            throw new UploadException('Arquivo não encontrado.');
        }
        return $this->process($path, $presetName, []);
    }

    private function process(string $path, string $presetName, array $options): array
    {
        $preset = ImagePresets::get($presetName);
        $file = ['tmp_name' => $path];
        $info = @getimagesize($file['tmp_name']);
        $types = $preset['types'] ?? [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP, IMAGETYPE_GIF];
        if (!$info || !in_array($info[2], $types, true)) {
            throw new UploadException('Formato não suportado. Use JPG, PNG ou WebP. (SVG não é aceito por segurança.)');
        }
        [$w, $h] = $info;
        if ($w < 1 || $h < 1 || $w * $h > ImagePresets::MAX_INPUT_PIXELS) {
            throw new UploadException('Imagem grande demais (máx. 40 megapixels).');
        }

        ini_set('memory_limit', '512M');
        $src = match ($info[2]) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($file['tmp_name']),
            IMAGETYPE_PNG  => @imagecreatefrompng($file['tmp_name']),
            IMAGETYPE_WEBP => @imagecreatefromwebp($file['tmp_name']),
            IMAGETYPE_GIF  => @imagecreatefromgif($file['tmp_name']),
        };
        if (!$src) {
            throw new UploadException('Não foi possível ler a imagem.');
        }
        if ($info[2] === IMAGETYPE_JPEG) {
            $src = $this->applyExifOrientation($src, $file['tmp_name']);
            [$w, $h] = [imagesx($src), imagesy($src)];
        }

        try {
            [$crop, $targets] = $this->plan($preset, $w, $h, $options);
            $id = $presetName . '-' . bin2hex(random_bytes(8));
            $variants = $this->encodeVariants($src, $crop, $targets, $preset, $id);
        } finally {
            imagedestroy($src);
        }

        $largest = end($variants);
        $media = [
            'id'       => $id,
            'preset'   => $presetName,
            'width'    => $largest['w'],
            'height'   => $largest['h'],
            'variants' => $variants,
        ];
        if ($presetName === 'logo') {
            $media['palette'] = $this->paletteOf($media);
        }
        $this->store->write('media/' . $id, $media);
        return $media;
    }

    /** Decide o recorte e os tamanhos-alvo conforme o preset. */
    private function plan(array $p, int $w, int $h, array $options): array
    {
        if ($p['mode'] === 'band') {
            $cw = $w;
            $ch = (int) round($w / $p['aspect']);
            if ($ch > $h) {
                $ch = $h;
                $cw = (int) round($h * $p['aspect']);
            }
            if ($cw < $p['minWidth']) {
                throw new UploadException("Imagem pequena demais: ficaria com {$cw} px de largura (mínimo {$p['minWidth']} px). Veja a resolução ideal abaixo.");
            }
            $x = intdiv($w - $cw, 2);
            $y = match ($options['focus'] ?? 'center') {
                'top'    => 0,
                'bottom' => $h - $ch,
                default  => intdiv($h - $ch, 2),
            };
            $targets = [];
            foreach ($p['widths'] as $tw) {
                if ($tw <= $cw) {
                    $targets[] = [$tw, (int) round($tw / $p['aspect'])];
                }
            }
            if (!$targets || end($targets)[0] < $cw && $cw < end($p['widths'])) {
                $targets[] = [$cw, $ch]; // inclui a largura original quando fica entre dois degraus
            }
            return [[$x, $y, $cw, $ch], $targets];
        }

        if ($p['mode'] === 'cover') {
            // Mantém a proporção dentro de [minAspect, maxAspect], recortando só os extremos
            // (foto muito alta ou muito panorâmica), para não gastar bytes com o que seria cortado.
            [$x, $y, $cw, $ch] = [0, 0, $w, $h];
            if ($w / $h < $p['minAspect']) {
                $ch = (int) round($w / $p['minAspect']);
                $y = match ($options['focus'] ?? 'center') {
                    'top'    => 0,
                    'bottom' => $h - $ch,
                    default  => intdiv($h - $ch, 2),
                };
            } elseif ($w / $h > $p['maxAspect']) {
                $cw = (int) round($h * $p['maxAspect']);
                $x = intdiv($w - $cw, 2);
            }
            if ($cw < $p['minWidth']) {
                throw new UploadException("Imagem pequena demais: {$cw} px de largura (mínimo {$p['minWidth']} px). Veja a resolução ideal abaixo.");
            }
            $targets = [];
            foreach ($p['widths'] as $tw) {
                if ($tw <= $cw) {
                    $targets[] = [$tw, (int) round($tw * $ch / $cw)];
                }
            }
            if (end($targets)[0] < $cw && $cw < end($p['widths'])) {
                $targets[] = [$cw, $ch]; // inclui a largura original quando fica entre dois degraus
            }
            return [[$x, $y, $cw, $ch], $targets];
        }

        if ($p['mode'] === 'fit') {
            // Resolução real, sem recorte e sem ampliar: só reduz se passar do máximo.
            $scale = min(1, $p['maxWidth'] / $w, $p['maxHeight'] / $h);
            [$fw, $fh] = [max(1, (int) round($w * $scale)), max(1, (int) round($h * $scale))];
            if ($fw < $p['minWidth']) {
                throw new UploadException("Imagem pequena demais: {$fw} px de largura (mínimo {$p['minWidth']} px).");
            }
            $targets = [];
            foreach ($p['widths'] as $tw) {
                if ($tw < $fw) {
                    $targets[] = [$tw, (int) round($tw * $fh / $fw)];
                }
            }
            $targets[] = [$fw, $fh];
            return [[0, 0, $w, $h], $targets];
        }

        // mode=height
        if ($h < $p['minHeight']) {
            throw new UploadException("Imagem pequena demais: {$h} px de altura. Mínimo {$p['minHeight']} px para ficar nítida em telas retina.");
        }
        $targets = [];
        foreach ($p['heights'] as $th) {
            if ($th <= $h) {
                $tw = (int) round($w * $th / $h);
                if ($tw > $p['maxWidth']) {
                    break;
                }
                $targets[] = [$tw, $th];
            }
        }
        if (!$targets) {
            throw new UploadException('Proporção inválida: o logotipo é largo demais.');
        }
        return [[0, 0, $w, $h], $targets];
    }

    /**
     * Gera cada variante em WebP. A maior precisa caber no teto de bytes:
     * reduz a qualidade em degraus; se ainda assim não couber, descarta aquele tamanho.
     */
    private function encodeVariants(\GdImage $src, array $crop, array $targets, array $p, string $id): array
    {
        if (!is_dir($this->uploadsDir)) {
            mkdir($this->uploadsDir, 0775, true);
        }
        [$cx, $cy, $cw, $ch] = $crop;
        $variants = [];

        foreach ($targets as [$tw, $th]) {
            $dst = imagecreatetruecolor($tw, $th);
            imagealphablending($dst, false);
            imagesavealpha($dst, true);
            imagefill($dst, 0, 0, imagecolorallocatealpha($dst, 0, 0, 0, 127));
            imagecopyresampled($dst, $src, 0, 0, $cx, $cy, $tw, $th, $cw, $ch);

            $budget = (int) ceil($p['budget'] * ($tw * $th) / max(1, $this->area(end($targets))));
            $budget = max($budget, 6_000);
            $bytes = null;
            $png = ($p['format'] ?? 'webp') === 'png'; // favicon: PNG sem perdas (compressão máxima)
            if ($png) {
                ob_start();
                imagepng($dst, null, 9);
                $data = (string) ob_get_clean();
                $bytes = strlen($data) <= $budget ? $data : null;
            }
            for ($q = $p['quality']; !$png && $q >= ImagePresets::MIN_QUALITY; $q -= 8) {
                ob_start();
                imagewebp($dst, null, $q);
                $data = (string) ob_get_clean();
                if (strlen($data) <= $budget) {
                    $bytes = $data;
                    break;
                }
            }
            imagedestroy($dst);
            if ($bytes === null) {
                continue; // não cabe no orçamento: este tamanho não é publicado
            }
            $name = "{$id}-{$tw}." . ($png ? 'png' : 'webp');
            file_put_contents($this->uploadsDir . '/' . $name, $bytes, LOCK_EX);
            $variants[] = ['w' => $tw, 'h' => $th, 'src' => '/uploads/' . $name, 'bytes' => strlen($bytes)];
        }

        if (!$variants) {
            throw new UploadException('A imagem tem detalhes demais para ficar leve. Use uma imagem mais simples ou menos ruidosa.');
        }
        return $variants;
    }

    private function area(array $t): int
    {
        return $t[0] * $t[1];
    }

    private function assertUpload(array $file): void
    {
        $err = $file['error'] ?? UPLOAD_ERR_NO_FILE;
        if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) {
            throw new UploadException('Arquivo maior que o limite do servidor.');
        }
        if ($err !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'] ?? '')) {
            throw new UploadException('Falha no envio do arquivo.');
        }
        if ($file['size'] > ImagePresets::MAX_INPUT_BYTES) {
            throw new UploadException('Arquivo muito grande (máx. 10 MB).');
        }
    }

    /** Fotos de celular: corrige a rotação lendo a tag EXIF diretamente do JPEG. */
    private function applyExifOrientation(\GdImage $img, string $path): \GdImage
    {
        $o = $this->readJpegOrientation($path);
        $rotated = match ($o) {
            3 => imagerotate($img, 180, 0),
            6 => imagerotate($img, -90, 0),
            8 => imagerotate($img, 90, 0),
            default => null,
        };
        if ($rotated) {
            imagedestroy($img);
            return $rotated;
        }
        return $img;
    }

    private function readJpegOrientation(string $path): int
    {
        $fh = @fopen($path, 'rb');
        if (!$fh) {
            return 1;
        }
        $head = fread($fh, 65536) ?: '';
        fclose($fh);
        $pos = strpos($head, "Exif\0\0");
        if ($pos === false) {
            return 1;
        }
        $tiff = $pos + 6;
        $le = substr($head, $tiff, 2) === 'II';
        $u16 = static fn (int $o) => unpack($le ? 'v' : 'n', substr($head, $o, 2))[1] ?? 0;
        $u32 = static fn (int $o) => unpack($le ? 'V' : 'N', substr($head, $o, 4))[1] ?? 0;
        $ifd = $tiff + $u32($tiff + 4);
        $count = $u16($ifd);
        for ($i = 0; $i < $count; $i++) {
            $entry = $ifd + 2 + $i * 12;
            if ($entry + 12 > strlen($head)) {
                break;
            }
            if ($u16($entry) === 0x0112) {
                return $u16($entry + 8);
            }
        }
        return 1;
    }
}
