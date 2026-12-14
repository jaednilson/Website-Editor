<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;
use App\Security\Captcha;

/**
 * Componente "contact" (página /contact): topo + formulário de contato com as informações de contato ao lado.
 *  hero  topo da página (.site-banner-small): h1, subtítulo, trilha, imagem opcional
 *  form  bloco (.site-block): formulário que envia para o e-mail de destino (editável no editor,
 *        NUNCA impresso no HTML) + telefone, e-mail, área, horário e redes sociais
 *  seo   título e descrição da página
 * O envio é feito por ContactController (validação, token assinado, campo-isca, limite por IP).
 */
final class ContactPageSchema
{
    use PageSchemaTools;

    public const LIMITS = [
        'seoTitleMax'       => 70,
        'seoDescriptionMax' => 170,
        'titleMax'          => 100,
        'subtitleMax'       => 240,
        'labelMax'          => 40,
        'heroTitleSizeMin'  => 28,
        'heroTitleSizeMax'  => 72,
        'titleSizeMin'      => 24,
        'titleSizeMax'      => 64,
        'navSizeMin'        => 10,  // Topo da página › Navegação › Tamanho da fonte (BlockText::NAV)
        'navSizeMax'        => 24,
        'subtitleSizeMin'   => 14,  // Subtítulo › Tamanho da fonte (BlockText)
        'subtitleSizeMax'   => 32,
        'overlayMin'        => 0,   // película sobre a imagem: 0% (imagem pura) a 100% (só a cor)
        'overlayMax'        => 100,
        'messageMax'        => 240,
        'servicesMax'       => 12,
        'serviceMax'        => 60,
        'infoMax'           => 6,
        'infoLabelMax'      => 60,
        'socialMax'         => 6,
        'infoTypes'         => FooterSchema::INFO_TYPES,
        'captchaStyles'     => Captcha::STYLES,
    ];

    public const BLOCKS = ['hero', 'form'];

    /** Redes sociais aceitas (nome exibido a partir do endereço). */
    public const SOCIAL = [
        'facebook.com' => 'Facebook', 'instagram.com' => 'Instagram', 'linkedin.com' => 'LinkedIn',
        'youtube.com' => 'YouTube', 'tiktok.com' => 'TikTok', 'x.com' => 'X', 'twitter.com' => 'X',
        'pinterest.com' => 'Pinterest', 'yelp.com' => 'Yelp', 'nextdoor.com' => 'Nextdoor', 'google.com' => 'Google', 'g.page' => 'Google',
    ];

    public const SCOPES = [
        'hero' => ['hero' => '.site-banner-small', 'title' => '.site-banner-small .site-banner-small__title', 'subtitle' => '.site-banner-small .site-banner-small__subtitle', 'nav' => '.site-banner-small .site-banner-small__crumbs'],
        'form' => [
            'form' => '.page-contact', 'title' => '.page-contact .page-head__title', 'subtitle' => '.page-contact .page-head__subtitle',
            'fields' => '.page-contact .page-contact__form', 'button' => '.page-contact .page-contact__btn', 'info' => '.page-contact .page-contact__info',
        ],
    ];

    /** @param string $captchaDir pasta privada das imagens do captcha (storage/captcha) */
    public function __construct(private readonly MediaLibrary $media, private readonly string $captchaDir = '')
    {
    }

    public static function defaults(): array
    {
        $css = static fn (string $block): array => array_fill_keys(array_keys(self::SCOPES[$block]), '');
        return [
            'blocks' => PageBlocks::defaults(self::BLOCKS),
            'seo' => [
                'title'       => 'Contact Us',
                'description' => 'Get in touch for a free, no-obligation estimate. Send us a message or call us and we will get back to you shortly.',
            ],
            'hero' => [
                'background'        => ['color' => '#0f2a44', 'image' => null, 'imageMobile' => null, 'overlay' => 60, 'focus' => 'center center', 'focusMobile' => null],
                'title'             => 'Contact Us',
                'subtitle'          => 'Tell us about your project and we will get back to you shortly.',
                'subtitleVisible'   => true,
                'breadcrumbVisible' => true,
                'titleSize'         => 52,
                'align'             => 'left',
                'css'               => $css('hero'),
            ],
            'form' => [
                'background'      => '#ffffff',
                'title'           => 'Send us a message',
                'subtitle'        => 'Fill out the form and we will reply as soon as possible.',
                'subtitleVisible' => true,
                'titleSize'       => 40,
                'headAlign'       => 'left',
                'recipient'       => '',     // e-mail que recebe as mensagens (nunca vai para o HTML)
                'labels'          => [
                    'name' => 'Full name', 'email' => 'Email', 'phone' => 'Phone', 'service' => 'Service of interest',
                    'message' => 'How can we help?', 'submit' => 'Send message',
                    'captcha' => 'Slide the piece to complete the puzzle',
                    'dialogTitle' => 'One last step',     // popup do captcha
                    'sentTitle'   => 'Message sent!',     // popup: confirmação
                ],
                // Captcha de quebra-cabeça (obrigatório para enviar): imagem privada + forma (Estilos prontos)
                'captcha'         => ['style' => 'puzzle', 'image' => null],
                'services'        => [],     // opções do campo "serviço" (vazio = campo some)
                'successMessage'  => 'Thank you for reaching out! Your message is on its way, and our team will get back to you shortly. Need a faster answer? Give us a call.',
                'errorMessage'    => 'Sorry, we could not send your message. Please try again or call us.',
                'infoVisible'     => true,
                'infoTitle'       => 'Contact information',
                'info'            => [],     // mesmos tipos do footer: phone, email, area, hours
                'social'          => [],     // links das redes sociais
                'buttonStyle'     => ButtonStyle::defaults(8),
                'css'             => $css('form'),
            ],
        ];
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        $D = self::defaults();
        $L = self::LIMITS;
        $errors = [];
        $out = ['blocks' => PageBlocks::normalize($in['blocks'] ?? null, self::BLOCKS, $errors)];
        $blk = static fn (string $k): array => is_array($in[$k] ?? null) ? $in[$k] : $D[$k];

        $s = $blk('seo');
        $out['seo'] = [
            'title'       => clean_text($s['title'] ?? '', $L['seoTitleMax']),
            'description' => clean_text($s['description'] ?? '', $L['seoDescriptionMax']),
        ];
        if ($out['seo']['title'] === '') {
            $errors['seo.title'] = 'O título da página é obrigatório (aparece no Google e na aba do navegador).';
        }
        if (mb_strlen($out['seo']['description']) < 50) {
            $errors['seo.description'] = 'Escreva uma descrição de 50 a 170 caracteres (aparece no Google).';
        }

        // Topo (mesmo formato das outras páginas internas)
        $h = $blk('hero');
        $d = $D['hero'];
        $bg = is_array($h['background'] ?? null) ? $h['background'] : $d['background'];
        $out['hero'] = [
            'background' => $this->heroBackground($bg, $d['background'], $errors),
            'title'             => $this->required($h, 'title', $L['titleMax'], 'hero.title', 'O título é obrigatório (é o h1 da página, importante para o Google).', $errors),
            'subtitle'          => clean_text($h['subtitle'] ?? '', $L['subtitleMax']),
            'subtitleVisible'   => (bool) ($h['subtitleVisible'] ?? $d['subtitleVisible']),
            'breadcrumbVisible' => (bool) ($h['breadcrumbVisible'] ?? $d['breadcrumbVisible']),
            'titleSize'         => $this->clamp($h['titleSize'] ?? null, $L['heroTitleSizeMin'], $L['heroTitleSizeMax'], $d['titleSize']),
            'align'             => in_array($h['align'] ?? '', ['left', 'center'], true) ? $h['align'] : $d['align'],
        ];
        $this->visibleText($out['hero'], 'subtitle', 'subtitleVisible', 'hero.subtitle', $errors);
        $out['hero']['css'] = $this->css($h, 'hero', $errors);
        $out['hero']['textColors'] = TextColors::normalize($h, ['title', 'subtitle', 'nav'], 'hero', $errors);
        BlockText::nav($h, $out['hero']); // Navegação (2026-12-14): Tamanho e Espessura do caminho Home › Página
        // Título e Subtítulo = componentes do Banner (espessura, largura, tamanho e Mobile; App\Content\BlockText)
        BlockText::normalize($h, $out['hero'], 'title', $L['heroTitleSizeMin'], $L['heroTitleSizeMax'], BlockText::HERO_DEFAULTS);
        BlockText::normalize($h, $out['hero'], 'subtitle', $L['subtitleSizeMin'], $L['subtitleSizeMax'], BlockText::HERO_DEFAULTS);

        // Formulário + informações
        $f = $blk('form');
        $d = $D['form'];
        $out['form'] = $this->head($f, 'form', $d, $errors);
        $out['form']['textColors'] += TextColors::normalize($f, ['infoTitle'], 'form', $errors);

        $recipient = strtolower(trim((string) ($f['recipient'] ?? '')));
        if ($recipient !== '' && filter_var($recipient, FILTER_VALIDATE_EMAIL) === false) {
            $errors['form.recipient'] = 'E-mail de destino inválido.';
            $recipient = '';
        }
        if ($recipient === '') {
            $errors['form.recipient'] = $errors['form.recipient'] ?? 'Informe o e-mail que recebe as mensagens do formulário.';
        }
        $out['form']['recipient'] = $recipient;

        $labels = is_array($f['labels'] ?? null) ? $f['labels'] : [];
        $out['form']['labels'] = [];
        foreach ($d['labels'] as $k => $default) {
            $v = clean_text($labels[$k] ?? $default, $L['labelMax']);
            $out['form']['labels'][$k] = $v !== '' ? $v : $default;
        }
        $cap = is_array($f['captcha'] ?? null) ? $f['captcha'] : [];
        $img = is_array($cap['image'] ?? null) ? $cap['image'] : null;
        $file = is_string($img['file'] ?? null) ? $img['file'] : '';
        $okFile = preg_match('/^captcha-[a-f0-9]{16}\.webp$/', $file) && ($this->captchaDir === '' || is_file($this->captchaDir . '/' . $file));
        if ($img !== null && !$okFile) {
            $errors['form.captcha.image'] = 'Imagem do captcha inexistente. Envie de novo.';
        }
        $out['form']['captcha'] = [
            'style' => in_array($cap['style'] ?? '', Captcha::STYLES, true) ? $cap['style'] : 'puzzle',
            'image' => $okFile ? ['file' => $file, 'w' => 960, 'h' => 480] : null,
        ];
        $services = is_array($f['services'] ?? null) ? array_values($f['services']) : [];
        $out['form']['services'] = array_slice(array_values(array_filter(array_map(static fn ($v) => clean_text($v, $L['serviceMax']), $services), 'strlen')), 0, $L['servicesMax']);
        foreach (['successMessage', 'errorMessage'] as $k) {
            $v = clean_text($f[$k] ?? $d[$k], $L['messageMax']);
            $out['form'][$k] = $v !== '' ? $v : $d[$k];
        }

        $out['form']['infoVisible'] = (bool) ($f['infoVisible'] ?? $d['infoVisible']);
        $out['form']['infoTitle'] = clean_text($f['infoTitle'] ?? $d['infoTitle'], $L['titleMax']);
        $out['form']['info'] = [];
        foreach (array_slice(is_array($f['info'] ?? null) ? array_values($f['info']) : [], 0, $L['infoMax']) as $i => $item) {
            $item = is_array($item) ? $item : [];
            $type = isset(FooterSchema::INFO_TYPES[$item['type'] ?? '']) ? $item['type'] : 'area';
            $label = clean_text($item['label'] ?? '', $L['infoLabelMax']);
            $value = trim((string) ($item['value'] ?? ''));
            if ($type === 'phone') {
                $value = preg_replace('/[^0-9+]/', '', $value) ?? '';
                if (!preg_match('/^\+?[0-9]{7,20}$/', $value)) {
                    $errors["form.info.{$i}.value"] = 'Número inválido. Ex.: +15551234567';
                }
            } elseif ($type === 'email') {
                if (filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
                    $errors["form.info.{$i}.value"] = 'E-mail inválido.';
                }
            } else {
                $value = '';
            }
            if ($label === '') {
                $errors["form.info.{$i}.label"] = 'Texto obrigatório.';
            }
            $out['form']['info'][] = [
                'type' => $type, 'label' => $label, 'value' => mb_substr($value, 0, 120),
                'textColors' => TextColors::normalize($item, ['label'], "form.info.{$i}", $errors),
            ];
        }
        $out['form']['social'] = [];
        foreach (array_slice(is_array($f['social'] ?? null) ? array_values($f['social']) : [], 0, $L['socialMax']) as $i => $url) {
            $url = trim((string) (is_array($url) ? ($url['url'] ?? '') : $url));
            if ($url === '') {
                continue;
            }
            if (!preg_match('#^https://#i', $url) || filter_var($url, FILTER_VALIDATE_URL) === false) {
                $errors["form.social.{$i}"] = 'Endereço inválido: use o link completo (https://…).';
                continue;
            }
            $out['form']['social'][] = $url;
        }
        $out['form']['buttonStyle'] = ButtonStyle::normalize($f['buttonStyle'] ?? null, 'form.buttonStyle', 8, $errors);
        $out['form']['css'] = $this->css($f, 'form', $errors);

        // Imagem de fundo de cada bloco (Estilo › Imagem de fundo; App\Content\BlockBg), como o Sobre da Home
        foreach (['form'] as $k) {
            $out[$k]['bg'] = BlockBg::normalize(is_array($in[$k] ?? null) ? ($in[$k]['bg'] ?? null) : null, $this->media, "{$k}.bg", $errors);
        }
        // Nome do bloco (Config ⚙, 2026-12-13): âncora e nome de cada bloco, como o Sobre da Home
        BlockName::normalizeAll($in, $out, ['form'], $errors);
        // Topo da página › Nome do bloco = endereço da página (2026-12-14; App\Content\PageRoutes): sem nome, o padrão
        unset($out['hero']['blockName']);
        if (($heroName = PageRoutes::normalizeName(is_array($in['hero'] ?? null) ? ($in['hero']['blockName'] ?? null) : null, 'contact', $errors)) !== null) {
            $out['hero']['blockName'] = $heroName;
        }

        return [$out, $errors];
    }

    /** Nome da rede social a partir do link (ex.: https://www.instagram.com/x → Instagram). */
    public static function socialName(string $url): string
    {
        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        foreach (self::SOCIAL as $domain => $name) {
            if ($host === $domain || str_ends_with($host, '.' . $domain)) {
                return $name;
            }
        }
        return preg_replace('/^www\./', '', $host) ?: 'Link';
    }

    /** CSS do bloco (botão de envio + CSS personalizado). */
    public static function contactCss(string $block, array $b): string
    {
        $out = $block === 'form' ? ButtonStyle::css('.page-contact .page-contact__btn', $b['buttonStyle'], 'form-button', 'btn-cmp') : '';
        return $out . self::blockCss($block, $b);
    }
}
