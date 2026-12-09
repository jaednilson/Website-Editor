<?php
declare(strict_types=1);

namespace App\Content;

use App\Media\MediaLibrary;

/** Conteúdo, validação e dimensões do componente .social_icons. */
final class SocialIcons
{
    private const PRECONFIGURED = ['instagram', 'facebook', 'google', 'nextdoor'];
    // Ícones das redes: só o desenho (path). O enquadramento (viewBox) NÃO é escrito à mão: é medido
    // no contorno real do desenho (networks()), então qualquer rede nova já sai com a mesma altura.
    private const NETWORKS = [
        'instagram' => ['label' => 'Instagram', 'path' => 'M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3zM12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6zM17.2 6.8h.01'],
        'facebook' => ['label' => 'Facebook', 'path' => 'M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v3.5H8V21h3.5v-7.5h3l.5-3.5h-3.5V7.8c0-.7.4-1.3 1.3-1.3H15z', 'fill' => true],
        // Google e o monograma recortado de Nextdoor vêm de github.com/simple-icons/simple-icons (CC0).
        'google' => ['label' => 'Google', 'path' => 'M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z', 'fill' => true],
        'nextdoor' => [
            'label' => 'Nextdoor', 'fill' => true,
            'path' => 'M2.341 11.077c-.516 0-.955.236-1.201.598-.02.03-.055.095-.102.095-.226.002-.24-.276-.247-.524a.07.07 0 0 0-.069-.066l-.653-.004a.07.07 0 0 0-.069.07c.014.606.126 1.018.86 1.181.04.01.068.045.068.087v1.36c0 .037.03.068.069.068h.634a.07.07 0 0 0 .069-.07V12.47c0-.312.221-.667.64-.667.4 0 .642.355.642.667v1.404c0 .038.03.069.069.069h.634a.07.07 0 0 0 .069-.07v-1.508c0-.72-.616-1.287-1.413-1.287z',
        ],
        'custom' => ['label' => 'Outra rede', 'path' => 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1'],
    ];

    private const DEFAULT_STYLE = [
        'size' => 20, 'gap' => 4, 'padding' => 12,
        'background' => '', 'buttonBackground' => '', 'buttonHoverBackground' => '',
        'color' => '', 'hoverColor' => '',
    ];

    public const EDITOR = [
        'max' => 10,
        'labelMax' => 40,
        'defaultStyle' => self::DEFAULT_STYLE,
        'ranges' => ['size' => [12, 56], 'gap' => [0, 32], 'padding' => [0, 24]],
        'networks' => self::NETWORKS,
        'preconfigured' => self::PRECONFIGURED,
        'models' => [
            'classic' => 'Clássico', 'outline' => 'Contorno circular', 'square' => 'Contorno quadrado',
            'solid' => 'Círculos preenchidos', 'tiles' => 'Quadrados preenchidos', 'soft' => 'Fundo suave',
            'pill' => 'Faixa em pílula', 'divider' => 'Divisórias', 'underline' => 'Sublinhado', 'raised' => 'Relevo',
        ],
    ];

    public static function defaults(): array
    {
        return [
            'items' => array_map(static fn (string $network): array => self::item($network), self::PRECONFIGURED),
            'style' => self::DEFAULT_STYLE,
            'model' => 'classic',
        ];
    }

    public static function normalize(mixed $input, string $path, MediaLibrary $media, array &$errors): array
    {
        $out = self::defaults();
        if (!is_array($input)) {
            return $out;
        }
        $items = is_array($input['items'] ?? null) ? array_values($input['items']) : $out['items'];
        if (array_is_list($input)) {
            $items = self::migrateLinks($input);
        }
        if (count($items) > self::EDITOR['max']) {
            $errors["{$path}.items"] = 'A lista aceita até ' . self::EDITOR['max'] . ' redes sociais.';
        }
        $out['items'] = [];
        foreach (array_slice($items, 0, self::EDITOR['max']) as $i => $item) {
            $item = is_array($item) ? $item : [];
            $key = "{$path}.items.{$i}";
            $network = $item['network'] ?? 'custom';
            $network = is_string($network) && isset(self::NETWORKS[$network]) ? $network : 'custom';
            $row = self::item($network);
            $row['label'] = clean_text($item['label'] ?? '', self::EDITOR['labelMax']);
            $url = is_string($item['url'] ?? null) ? trim($item['url']) : '';
            if ($url !== '' && (strlen($url) > 2048 || !preg_match('#^https://#i', $url) || !filter_var($url, FILTER_VALIDATE_URL))) {
                $errors["{$key}.url"] = 'Use o endereço completo da rede social, começando com https://.';
                $url = '';
            }
            $row['url'] = $url;
            $row['color'] = ButtonStyle::color($item['color'] ?? '', "{$key}.color", $errors);
            if (!empty($item['image'])) {
                $row['image'] = $media->find($item['image'], 'social-icon');
                if ($row['image'] === null) {
                    $errors["{$key}.image"] = 'Ícone inválido ou inexistente. Envie o arquivo novamente.';
                }
            }
            $out['items'][] = $row;
        }
        $style = is_array($input['style'] ?? null) ? $input['style'] : [];
        foreach (self::EDITOR['ranges'] as $key => [$min, $max]) {
            if (is_numeric($style[$key] ?? null)) {
                $out['style'][$key] = max($min, min($max, (int) $style[$key]));
            }
        }
        foreach (['background', 'buttonBackground', 'buttonHoverBackground', 'color', 'hoverColor'] as $key) {
            $out['style'][$key] = ButtonStyle::color($style[$key] ?? '', "{$path}.style.{$key}", $errors);
        }
        $model = $input['model'] ?? '';
        if (is_string($model) && isset(self::EDITOR['models'][$model])) {
            $out['model'] = $model;
        }
        return $out;
    }

    private static function item(string $network): array
    {
        return ['network' => $network, 'label' => '', 'url' => '', 'image' => null, 'color' => ''];
    }

    /** Mantém os endereços e a ordem do formato anterior, incluindo redes que já foram cadastradas. */
    private static function migrateLinks(array $links): array
    {
        $out = [];
        $missing = self::PRECONFIGURED;
        foreach ($links as $link) {
            $url = is_array($link) ? ($link['url'] ?? '') : $link;
            if (!is_string($url) || trim($url) === '') {
                continue;
            }
            $name = ContactPageSchema::socialName($url);
            $network = strtolower($name);
            $missing = array_diff($missing, [$network]);
            $out[] = isset(self::NETWORKS[$network])
                ? array_replace(self::item($network), ['url' => $url])
                : array_replace(self::item('custom'), ['url' => $url, 'label' => $name]);
        }
        foreach ($missing as $network) {
            $out[] = self::item($network);
        }
        return $out;
    }

    public static function linkedItems(array $social): array
    {
        return array_filter($social['items'], static fn (array $item): bool => $item['url'] !== '');
    }

    /** Mostra o Social ativo no editor mesmo antes de cadastrar o primeiro link. */
    public static function displayItems(array $social, bool $editable): array
    {
        $linked = self::linkedItems($social);
        if ($linked || !$editable) {
            return $linked;
        }
        return $social['items'] ?: [self::item('custom')];
    }

    /** Espessura do traço dos ícones de contorno (stroke-width do template e do editor). */
    public const STROKE = 1.8;

    /**
     * Redes com o viewBox medido no contorno real do desenho (SvgPathBox): o ícone encosta em cima e
     * embaixo, então todos têm a mesma altura visível (= tamanho escolhido); a largura é proporcional.
     * Vale para qualquer rede adicionada em NETWORKS, sem ajuste manual.
     */
    public static function networks(): array
    {
        static $out = null;
        return $out ??= array_map(static fn (array $n): array => array_merge($n, [
            'viewBox' => SvgPathBox::viewBox($n['path'], empty($n['fill']) ? self::STROKE : 0.0),
        ]), self::NETWORKS);
    }

    public static function network(string $id): array
    {
        $all = self::networks();
        return $all[$id] ?? $all['custom'];
    }

    public static function label(array $item): string
    {
        if ($item['label'] !== '') {
            return $item['label'];
        }
        return $item['network'] === 'custom' && $item['url'] !== ''
            ? ContactPageSchema::socialName($item['url'])
            : self::network($item['network'])['label'];
    }

    /** Medidas naturais dos botões e do fundo, iguais às do CSS público. */
    public static function dimensions(array $social, int $count): array
    {
        $style = $social['style'];
        $button = $style['size'] + 2 * $style['padding'];
        return [
            $count * $button + max(0, $count - 1) * $style['gap'],
            $button,
        ];
    }
}
