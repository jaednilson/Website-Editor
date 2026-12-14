<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/**
 * Componente Footer — global (todas as páginas), como o header.
 * É a chamada final + contatos (título, texto, botão, telefone, e-mail, área, horário),
 * com 6 modelos prontos. Editado uma vez, vale para o site inteiro.
 * Os dados ficam em ['contact' => ...] (erros "contact.<campo>"), mesmo formato de quando era o bloco 6 da home.
 */
final class FooterSchema
{
    /** media: Estilo › Imagem de fundo (2026-12-14; sem ela, a imagem não é validada e fica desligada). */
    public function __construct(private readonly ?MediaLibrary $media = null)
    {
    }

    public const LIMITS = [
        'labelMax'           => 40,
        'contactTitleMax'    => 100,
        'contactTextMax'     => 240,
        'contactTitleSizeMin' => 24,
        'contactTitleSizeMax' => 72,
        'contactTextSizeMin' => 14,
        'contactTextSizeMax' => 32,
        'infoMax'            => 4,
        'infoLabelMax'       => 60,
        'infoTypes'          => self::INFO_TYPES,
    ];

    /** Modelos prontos do bloco final (o primeiro é o original). Só mudam o layout: o conteúdo é o mesmo. */
    public const CONTACT_MODELS = ['classic', 'split', 'band', 'card', 'tiles', 'phone'];

    /** Tipos de contato do bloco final (ícone + comportamento do link). */
    public const INFO_TYPES = [
        'phone' => ['name' => 'Telefone', 'icon' => 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6v4.4A17 17 0 0 1 3 4h4.4c0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z'],
        'email' => ['name' => 'E-mail', 'icon' => 'M3 6h18v12H3zM3 7l9 6 9-6'],
        'area'  => ['name' => 'Área de atendimento', 'icon' => 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
        'hours' => ['name' => 'Horário', 'icon' => 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'],
    ];

    /** CSS personalizado do bloco final. */
    public const CONTACT_SCOPES = [
        'contact' => '.site-footer',
        'title'   => '.site-footer .site-footer__title',
        'text'    => '.site-footer .site-footer__text',
        'button'  => '.site-footer .site-footer__btn',
        'info'    => '.site-footer .site-footer__info',
    ];

    public static function defaults(): array
    {
        return [
            'hiddenOn' => [], // páginas (caminhos) onde o footer está desativado
            'contact' => [
                'model'       => 'classic', // ver self::CONTACT_MODELS
                'background'  => '#0f2a44',
                'title'       => 'Ready to start your project?',
                'text'        => 'Tell us about your project and get a free, no-obligation estimate.',
                'titleVisible' => true, // Elementos › Título (liga/desliga, 2026-12-14)
                'textVisible' => true,
                'titleSize'   => 44,
                'textSize'    => 19,
                'textColors'  => [],
                'box'         => BlockBox::defaults(), // Estilo › Layout: Altura e Margem
                'bg'          => BlockBg::DEFAULT, // Estilo › Imagem de fundo (a cor continua em background)
                'align'       => 'center',
                'button'      => ['visible' => true, 'label' => 'Get a Free Estimate', 'href' => '/contact'],
                'buttonStyle' => ButtonStyle::defaults(8),
                'infoVisible' => true,
                'info'        => [
                    ['type' => 'phone', 'label' => '(000) 000-0000', 'value' => '+10000000000'],
                    ['type' => 'email', 'label' => 'info@example.com', 'value' => 'info@example.com'],
                    ['type' => 'area', 'label' => 'Serving Greater Houston, TX', 'value' => ''],
                    ['type' => 'hours', 'label' => 'Mon–Fri · 8am–6pm', 'value' => ''],
                ],
                'css'         => array_fill_keys(array_keys(self::CONTACT_SCOPES), ''),
            ],
        ];
    }

    /** @return array{0: array, 1: array<string, string>} [dados normalizados, erros por campo] */
    public function normalize(array $in): array
    {
        [$contact, $errors] = $this->normalizeContact($in['contact'] ?? null);
        // .container-element do Footer (2026-12-14): o mesmo do Banner (área + posição no celular), em blocks.container.contact
        $container = [];
        $rawCel = is_array($in['blocks'] ?? null) && is_array($in['blocks']['container'] ?? null) ? $in['blocks']['container'] : [];
        if (($cel = ContainerElement::normalize($rawCel['contact'] ?? null, $errors, 'blocks.container.contact', true)) !== null) {
            $container['contact'] = $cel;
        }
        // Desativado só nas páginas listadas (o conteúdo é o mesmo em todas).
        $hiddenOn = array_values(array_unique(array_filter(
            (array) ($in['hiddenOn'] ?? []),
            static fn ($p) => is_string($p) && preg_match('~^/[a-z0-9\-/]{0,80}$~', $p) === 1,
        )));
        return [['hiddenOn' => array_slice($hiddenOn, 0, 50), 'contact' => $contact, 'blocks' => ['container' => $container]], $errors];
    }

    /** Bloco 6 — chamada final + contato. Erros com chaves "contact.<campo>". */
    private function normalizeContact(mixed $in): array
    {
        $d = self::defaults()['contact'];
        $L = self::LIMITS;
        $c = is_array($in) ? $in : $d;
        $errors = [];
        $clamp = static fn ($v, int $min, int $max, int $def): int => max($min, min($max, is_numeric($v) ? (int) $v : $def));

        $bg = hex_color($c['background'] ?? '');
        if ($bg === null) {
            $errors['contact.background'] = 'Cor inválida. Use o formato #RRGGBB.';
        }
        $c['textColors'] = is_array($c['textColors'] ?? null) ? $c['textColors'] : [];
        foreach (['title', 'text'] as $field) {
            if (!array_key_exists($field, $c['textColors']) && isset($c[$field . 'Color'])) {
                $c['textColors'][$field] = ['desktop' => $c[$field . 'Color']];
            }
        }
        $out = [
            'background'  => $bg ?? $d['background'],
            'title'       => clean_text($c['title'] ?? $d['title'], $L['contactTitleMax']),
            'text'        => clean_text($c['text'] ?? $d['text'], $L['contactTextMax']),
            'titleVisible' => (bool) ($c['titleVisible'] ?? $d['titleVisible']),
            'textVisible' => (bool) ($c['textVisible'] ?? $d['textVisible']),
            'titleSize'   => $clamp($c['titleSize'] ?? null, $L['contactTitleSizeMin'], $L['contactTitleSizeMax'], $d['titleSize']),
            'textColors'  => TextColors::normalize($c, ['title', 'text'], 'contact', $errors),
            'box'         => BlockBox::normalize($c['box'] ?? null),
            'textSize'    => $clamp($c['textSize'] ?? null, $L['contactTextSizeMin'], $L['contactTextSizeMax'], $d['textSize']),
            'align'       => in_array($c['align'] ?? '', ['left', 'center'], true) ? $c['align'] : $d['align'],
            'model'       => in_array($c['model'] ?? '', self::CONTACT_MODELS, true) ? $c['model'] : $d['model'],
        ];
        // Componentes "Título" e "Subtítulo" (2026-12-14; os mesmos do Banner — App\Content\BlockText).
        // O subtítulo continua salvo em text / textSize.
        BlockText::normalize($c, $out, 'title', $L['contactTitleSizeMin'], $L['contactTitleSizeMax'], BlockText::FOOTER_DEFAULTS);
        BlockText::normalize($c, $out, 'text', $L['contactTextSizeMin'], $L['contactTextSizeMax'], BlockText::FOOTER_DEFAULTS);
        // Estilo › Imagem de fundo (o padrão dos .site-block; a película usa a cor de fundo)
        $out['bg'] = $this->media !== null
            ? BlockBg::normalize($c['bg'] ?? null, $this->media, 'contact.bg', $errors)
            : BlockBg::DEFAULT;
        if ($out['titleVisible'] && $out['title'] === '') {
            $errors['contact.title'] = 'Escreva o título ou desligue-o em Elementos.';
        }
        if ($out['textVisible'] && $out['text'] === '') {
            $errors['contact.text'] = 'Escreva o subtítulo ou desligue-o em Elementos.';
        }

        $btn = is_array($c['button'] ?? null) ? $c['button'] : $d['button'];
        $href = safe_href($btn['href'] ?? '');
        $out['button'] = [
            'visible' => (bool) ($btn['visible'] ?? false),
            'label'   => clean_text($btn['label'] ?? '', $L['labelMax']),
            'href'    => $href ?? '#',
        ];
        if ($out['button']['visible']) {
            if ($out['button']['label'] === '') {
                $errors['contact.button.label'] = 'Texto obrigatório.';
            }
            if ($href === null) {
                $errors['contact.button.href'] = 'Link inválido. Use /pagina, #secao ou https://...';
            }
        }
        $out['buttonStyle'] = ButtonStyle::normalize($c['buttonStyle'] ?? null, 'contact.buttonStyle', 8, $errors);

        // Contatos: telefone (tel:), e-mail (mailto:), área e horário (texto).
        $out['infoVisible'] = (bool) ($c['infoVisible'] ?? $d['infoVisible']);
        $out['info'] = [];
        $info = is_array($c['info'] ?? null) ? array_values($c['info']) : $d['info'];
        if (count($info) > $L['infoMax']) {
            $errors['contact.info'] = "Máximo de {$L['infoMax']} contatos.";
            $info = array_slice($info, 0, $L['infoMax']);
        }
        foreach ($info as $i => $item) {
            $item = is_array($item) ? $item : [];
            $type = isset(self::INFO_TYPES[$item['type'] ?? '']) ? $item['type'] : 'area';
            $label = clean_text($item['label'] ?? '', $L['infoLabelMax']);
            $value = trim((string) ($item['value'] ?? ''));
            if ($type === 'phone') {
                $value = preg_replace('/[^0-9+]/', '', $value) ?? '';
                if ($out['infoVisible'] && !preg_match('/^\+?[0-9]{7,20}$/', $value)) {
                    $errors["contact.info.{$i}.value"] = 'Número inválido. Ex.: +15551234567';
                }
            } elseif ($type === 'email') {
                if ($out['infoVisible'] && filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
                    $errors["contact.info.{$i}.value"] = 'E-mail inválido.';
                }
            } else {
                $value = '';
            }
            if ($out['infoVisible'] && $label === '') {
                $errors["contact.info.{$i}.label"] = 'Texto obrigatório.';
            }
            $out['info'][] = [
                'type' => $type, 'label' => $label, 'value' => mb_substr($value, 0, 120),
                'textColors' => TextColors::normalize($item, ['label'], "contact.info.{$i}", $errors),
            ];
        }

        $out['css'] = [];
        foreach (array_keys(self::CONTACT_SCOPES) as $key) {
            [$css, $error] = CssSanitizer::clean($c['css'][$key] ?? '');
            if ($error !== null) {
                $errors["contact.css.{$key}"] = $error;
            }
            $out['css'][$key] = $css;
        }

        return [$out, $errors];
    }

    /** CSS do footer (botão + CSS personalizado), inline junto dele. */
    public static function css(array $c): string
    {
        $out = ButtonStyle::css('.site-footer .site-footer__btn', $c['buttonStyle'], 'contact-button', 'btn-cmp');
        foreach (self::CONTACT_SCOPES as $key => $selector) {
            if (($c['css'][$key] ?? '') !== '') {
                $out .= $selector . '{' . $c['css'][$key] . '}';
            }
        }
        return $out;
    }
}
