<?php
declare(strict_types=1);

namespace App\Media;

/**
 * Política de imagens do site inteiro. Toda área que aceita imagem usa um preset daqui.
 * Nada é publicado fora destas regras, o que mantém o PageSpeed alto:
 *  - sempre WebP re-codificado (formato moderno, sem metadados)
 *  - várias larguras (srcset) para cada tela baixar só o necessário
 *  - teto de bytes por imagem (payload pequeno)
 *  - dimensões conhecidas (width/height no HTML => zero CLS)
 *
 * mode:
 *  - height: redimensiona pela altura (logos)
 *  - band:   recorta uma faixa com proporção fixa (fundos largos)
 *  - fit:    sem recorte; reduz só se passar de maxWidth × maxHeight (resolução real)
 */
final class ImagePresets
{
    public const MAX_INPUT_BYTES = 10 * 1024 * 1024;
    public const MAX_INPUT_PIXELS = 40_000_000;
    public const MIN_QUALITY = 50;

    public const PRESETS = [
        'logo' => [
            'placeholder' => [400, 192], // retângulo "400 × 192" onde ainda falta a imagem
            'mode'      => 'height',
            'heights'   => [48, 88, 144, 192],
            'minHeight' => 88, // 2x a altura padrão de exibição (44 px)
            'maxWidth'  => 1200,
            'quality'   => 88,
            'budget'    => 40_000,
            'recommend' => 'PNG com fundo transparente, 192 px de altura ou mais (mínimo 88 px).',
        ],
        // Fundo do header: faixa mais alta que o header (4:1 e 2:1) para sobrar imagem em cima e embaixo:
        // o editor move a imagem para cima/baixo (Posicionamento da imagem: background.posY / posYMobile).
        'header-bg' => [
            'placeholder' => [2560, 640], // retângulo "2560 × 640" onde ainda falta a imagem
            'mode'      => 'band',
            'aspect'    => 4,
            'widths'    => [640, 1024, 1600, 1920, 2560],
            'minWidth'  => 1280,
            'quality'   => 76,
            'budget'    => 260_000,
            'recommend' => '2560 × 640 px (proporção 4:1), JPG. Mínimo 1280 px de largura. Fotos mais altas são recortadas no centro. O header mostra só uma faixa: depois de enviar, use as setas para escolher a parte visível.',
        ],
        'header-bg-mobile' => [
            'placeholder' => [1200, 600], // retângulo "1200 × 600" onde ainda falta a imagem
            'mode'      => 'band',
            'aspect'    => 2,
            'widths'    => [480, 640, 960, 1200],
            'minWidth'  => 640,
            'quality'   => 74,
            'budget'    => 120_000,
            'recommend' => '1200 × 600 px (proporção 2:1), JPG. Mínimo 640 px de largura. Fotos mais altas são recortadas no centro. Depois de enviar, use as setas para escolher a parte visível.',
        ],
        // Fundo do banner da home: maior imagem da página (LCP).
        'banner-bg' => [
            'placeholder' => [2560, 1707], // retângulo "2560 × 1707" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 4 / 3,
            'maxAspect' => 2.4,
            'widths'    => [640, 960, 1280, 1600, 1920, 2560],
            'minWidth'  => 1600,
            'quality'   => 72,
            'budget'    => 280_000,
            'recommend' => '2560 × 1707 px (proporção 3:2, a de uma foto comum de câmera), JPG. Mínimo 1600 px de largura. O banner ocupa a tela, que é mais larga que a foto: sobra imagem em cima e embaixo para as setas de Posicionamento. Fotos panorâmicas (mais largas que 2,4:1) são recortadas.',
        ],
        'banner-bg-mobile' => [
            'placeholder' => [1080, 1350], // retângulo "1080 × 1350" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 9 / 16,
            'maxAspect' => 4 / 5,
            'widths'    => [360, 540, 720, 960, 1080],
            'minWidth'  => 720,
            'quality'   => 74,
            'budget'    => 200_000,
            'recommend' => '1080 × 1350 px (proporção 4:5, retrato), JPG. Mínimo 720 px de largura. A tela do celular é mais estreita que a foto: sobra imagem dos lados para as setas ← → de Posicionamento. Fotos mais largas que 4:5 são recortadas.',
        ],
        // Imagem de fundo de um bloco abaixo da primeira tela (ex.: Sobre): mesma orientação do Banner,
        // carregada sob demanda (lazy).
        'block-bg' => [
            'placeholder' => [2560, 1707], // retângulo "2560 × 1707" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 4 / 3,
            'maxAspect' => 2.4,
            'widths'    => [640, 960, 1280, 1600, 1920, 2560],
            'minWidth'  => 1600,
            'quality'   => 70,
            'budget'    => 240_000,
            'recommend' => '2560 × 1707 px (proporção 3:2, a de uma foto comum de câmera), JPG. Mínimo 1600 px de largura. O bloco é mais largo que a foto: sobra imagem em cima e embaixo para as setas de Posicionamento.',
        ],
        'block-bg-mobile' => [
            'placeholder' => [1080, 1350], // retângulo "1080 × 1350" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 9 / 16,
            'maxAspect' => 4 / 5,
            'widths'    => [360, 540, 720, 960, 1080],
            'minWidth'  => 720,
            'quality'   => 72,
            'budget'    => 160_000,
            'recommend' => '1080 × 1350 px (proporção 4:5, retrato), JPG. Mínimo 720 px de largura. A tela do celular é mais estreita que a foto: sobra imagem dos lados para as setas ← →.',
        ],
        'page-banner-bg' => [
            'placeholder' => [1920, 384], // retângulo "1920 × 384" onde ainda falta a imagem (Topo da página › Imagem de fundo)
            'mode' => 'band', 'aspect' => 5, 'widths' => [640, 960, 1280, 1600, 1920],
            'minWidth' => 1000, 'quality' => 78, 'budget' => 160_000,
            'recommend' => '1920 × 384 px (5:1), imagem panorâmica para o banner pequeno de páginas internas.',
        ],
        'page-banner-bg-mobile' => [
            'placeholder' => [1080, 1350], // retângulo "1080 × 1350" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 4 / 5,
            'maxAspect' => 4 / 5,
            'widths'    => [360, 540, 720, 960, 1080],
            'minWidth'  => 720,
            'quality'   => 74,
            'budget'    => 160_000,
            'recommend' => '1080 × 1350 px (4:5), JPG em retrato. Mínimo 720 px de largura após o recorte. Deixe o assunto perto do centro para o banner das páginas internas.',
        ],
        // Imagem do Banner (elemento "Imagem"): resolução real, sem recorte, até 1600 × 900 px.
        // No site aparece no tamanho real e só encolhe quando não cabe no Banner.
        'banner-image' => [
            'placeholder' => [400, 500], // referência 400 × 500 (4:5): retângulo "400 × 500" onde ainda falta a imagem
            'mode'      => 'fit',
            'maxWidth'  => 1600,
            'maxHeight' => 900,
            'widths'    => [480, 800, 1200], // tamanhos menores para telas pequenas (+ o tamanho real)
            'minWidth'  => 120,
            'quality'   => 80,
            'budget'    => 350_000,
            'recommend' => 'Referência: 400 × 500 px (retrato 4:5). Outras resoluções e proporções também valem: a imagem aparece inteira, sem recorte (no Aspecto Original), até 1600 × 900 px; maiores são reduzidas. PNG (fundo transparente) ou JPG.',
        ],
        // Imagem solta de um bloco (Sobre = clone do Banner): as mesmas regras da Imagem do Banner.
        'block-image' => [
            'placeholder' => [400, 500], // referência 400 × 500 (4:5): retângulo "400 × 500" onde ainda falta a imagem
            'mode'      => 'fit',
            'maxWidth'  => 1600,
            'maxHeight' => 900,
            'widths'    => [480, 800, 1200],
            'minWidth'  => 120,
            'quality'   => 80,
            'budget'    => 350_000,
            'recommend' => 'Referência: 400 × 500 px (retrato 4:5). Outras resoluções e proporções também valem: a imagem aparece inteira, sem recorte (no Aspecto Original), até 1600 × 900 px; maiores são reduzidas. PNG (fundo transparente) ou JPG.',
        ],
        // Imagem do bloco "Sobre": meia largura da página, abaixo da primeira tela (lazy).
        'about-img' => [
            'placeholder' => [1280, 1280], // retângulo "1280 × 1280" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 3 / 4,
            'maxAspect' => 3 / 2,
            'widths'    => [480, 720, 960, 1280],
            'minWidth'  => 800,
            'quality'   => 74,
            'budget'    => 180_000,
            'recommend' => '1280 × 1280 px (quadrada) ou 1280 × 1600 px (vertical), JPG. Mínimo 800 px de largura.',
        ],
        // Foto de projeto (portfólio): sempre recortada em 4:3 para a grade ficar alinhada.
        'project-img' => [
            'mode'      => 'cover',
            'minAspect' => 4 / 3,
            'maxAspect' => 4 / 3,
            'widths'    => [400, 600, 800, 1200],
            'minWidth'  => 800,
            'quality'   => 74,
            'budget'    => 160_000,
            'recommend' => '1200 × 900 px (4:3), JPG. Mínimo 800 px de largura. Fotos em outro formato são recortadas no centro.',
        ],
        // Cards Parallax (Serviços): foto de fundo em retrato (3:4); no card ela fica 10% mais alta
        // que o card e sobe ao passar o mouse.
        'parallax-img' => [
            'placeholder' => [900, 1200], // retângulo "900 × 1200" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 3 / 4,
            'maxAspect' => 3 / 4,
            'widths'    => [360, 540, 720, 900],
            'minWidth'  => 540,
            'quality'   => 74,
            'budget'    => 150_000,
            'recommend' => '900 × 1200 px (retrato 3:4), JPG. Mínimo 540 px de largura. Fotos em outro formato são recortadas no centro. O título fica sobre a parte de baixo da foto.',
        ],
        // Foto da equipe (página About): quadrada, pequena, sempre lazy.
        'team-img' => [
            'mode'      => 'cover',
            'minAspect' => 1,
            'maxAspect' => 1,
            'widths'    => [240, 360, 480, 720],
            'minWidth'  => 400,
            'quality'   => 76,
            'budget'    => 90_000,
            'recommend' => '800 × 800 px (quadrada), JPG. Mínimo 400 px. Rosto centralizado; fotos em outro formato são recortadas no centro.',
        ],
        'social-icon' => [
            'mode' => 'cover',
            'minAspect' => 1,
            'maxAspect' => 1,
            'widths' => [32, 64, 128, 256],
            'minWidth' => 64,
            'types' => [IMAGETYPE_PNG, IMAGETYPE_WEBP, IMAGETYPE_JPEG],
            'quality' => 88,
            'budget' => 24_000,
            'recommend' => 'PNG, WebP ou JPG. Use 128 × 128 px (mínimo 64 × 64 px). O ícone é recortado em quadrado e publicado com até 256 × 256 px. Use fundo transparente para aplicar cor ao símbolo.',
        ],
        // Favicon (ícone da aba do navegador, atalho no celular): quadrado, em PNG (o iPhone não aceita
        // WebP no ícone de atalho). 32 px = aba; 180 px = iPhone; 192/512 px = Android.
        'favicon' => [
            'placeholder' => [512, 512], // retângulo "512 × 512" onde ainda falta a imagem
            'mode'      => 'cover',
            'minAspect' => 1,
            'maxAspect' => 1,
            'widths'    => [32, 180, 192, 512],
            'minWidth'  => 180,
            'format'    => 'png',
            'quality'   => 100,
            'budget'    => 400_000,
            'recommend' => 'PNG quadrado com fundo transparente, 512 × 512 px (mínimo 180 px). Use um símbolo simples: ele aparece bem pequeno na aba do navegador.',
        ],
    ];

    public static function get(string $name): array
    {
        if (!isset(self::PRESETS[$name])) {
            throw new UploadException('Tipo de imagem inválido.');
        }
        return self::PRESETS[$name];
    }

    /** Dados que o editor precisa para orientar o usuário. */
    public static function forEditor(): array
    {
        $out = [];
        foreach (self::PRESETS as $name => $p) {
            $out[$name] = ['recommend' => $p['recommend'], 'maxBytes' => self::MAX_INPUT_BYTES, 'placeholder' => $p['placeholder'] ?? null];
        }
        return $out;
    }
}
