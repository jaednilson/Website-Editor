<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Blocos de uma página (home, about...): ordem e quais estão desativados.
 * Desativado = não existe no HTML do visitante; no editor vira uma "Faixa Fina"
 * no lugar dele (clique para abrir a janela e reativar).
 * Conteúdo: ['order' => [ids], 'hidden' => [ids], 'box' => [id => BlockBox], 'container' => [id => ContainerElement]]
 *  box: Bloco › Altura e Margem (só os personalizados) · container: .container-element do bloco (Título, Subtítulo, Botão).
 */
final class PageBlocks
{
    /** @param list<string> $ids blocos da página, na ordem padrão */
    public static function defaults(array $ids): array
    {
        return ['order' => $ids, 'hidden' => [], 'box' => [], 'container' => []];
    }

    /** Ordem: permutação dos blocos da página (blocos novos entram no fim). Desativados: subconjunto. */
    /** @param array<string, string> $errors recebe erros de validação (ex.: CSS do container) */
    public static function normalize(mixed $in, array $ids, array &$errors = []): array
    {
        $in = is_array($in) ? $in : [];
        $order = array_values(array_unique(array_filter((array) ($in['order'] ?? []), static fn ($id) => in_array($id, $ids, true))));
        foreach ($ids as $id) {
            if (!in_array($id, $order, true)) {
                $order[] = $id;
            }
        }
        $hidden = array_values(array_unique(array_filter((array) ($in['hidden'] ?? []), static fn ($id) => in_array($id, $ids, true))));
        $box = [];
        foreach ((is_array($in['box'] ?? null) ? $in['box'] : []) as $id => $b) {
            if (in_array($id, $ids, true) && !BlockBox::isDefault($b = BlockBox::normalize($b))) {
                $box[$id] = $b;
            }
        }
        // .container-element: 1 por bloco (o Topo da página .site-banner-small também, desde 2026-12-14)
        $container = [];
        foreach ((is_array($in['container'] ?? null) ? $in['container'] : []) as $id => $c) {
            if (in_array($id, $ids, true) && ($c = ContainerElement::normalize($c, $errors, "blocks.container.{$id}", in_array($id, ['banner', 'about', 'hero'], true))) !== null) {
                $container[$id] = $c;
            }
        }
        // Sobre = clone do Banner (2026-12-08): sem Container salvo, começa com Título, Texto e Botão dentro
        if (in_array('about', $ids, true) && !isset($container['about']) && !array_key_exists('about', (array) ($in['container'] ?? []))) {
            $container['about'] = ContainerElement::normalize(['members' => ['title', 'text', 'button']], $errors, 'blocks.container.about', true);
        }
        return ['order' => $order, 'hidden' => $hidden, 'box' => $box, 'container' => $container];
    }

    /**
     * Monta a página: blocos na ordem escolhida; desativados somem para o visitante
     * e viram Faixa Fina no editor.
     * @param array<string, string> $html   HTML de cada bloco
     * @param array<string, string> $labels nome de cada bloco (Faixa Fina)
     */
    public static function render(array $blocks, array $html, array $labels, bool $editable): string
    {
        $out = '';
        foreach ($blocks['order'] as $id) {
            if (!in_array($id, $blocks['hidden'], true)) {
                $block = ContainerElement::apply($id, $html[$id] ?? '', $blocks['container'][$id] ?? null, $editable);
                $out .= self::withBox($id, $block, $blocks['box'][$id] ?? null);
            } elseif ($editable) {
                $out .= self::faixaFina(['type' => $id, 'label' => $labels[$id] ?? $id], $labels[$id] ?? $id);
            }
        }
        return $out;
    }

    /**
     * Bloco › Altura e Margem: marca o bloco (.site-block, e desde 2026-12-15 também o Banner .site-banner e o Topo da
     * página .site-banner-small) com data-block-id e aplica as medidas personalizadas (variáveis CSS lidas em
     * home.css / page.css). Nos banners o conteúdo já tem encaixe próprio: sem o align-items.
     */
    private static function withBox(string $id, string $html, ?array $box): string
    {
        $marked = preg_replace('/<(section|div)(\s[^>]*class="[^"]*\bsite-(?:block|banner|banner-small)\b)/', '<$1 data-block-id="' . e($id) . '"$2', $html, 1, $count);
        if (!$count || $box === null) {
            return $marked ?? $html;
        }
        $isSiteBlock = (bool) preg_match('/<(?:section|div) data-block-id="[^"]*"\s[^>]*class="[^"]*\bsite-block\b/', (string) $marked);
        $center = ($box['height'] !== null || ($box['heightMobile'] ?? null) !== null) && $isSiteBlock ? 'align-items:center;' : ''; // bloco mais alto que o conteúdo: conteúdo no meio
        $sel = '[data-block-id="' . e($id) . '"]';
        return '<style>' . $sel . '{' . BlockBox::vars($box) . $center . '}' . BlockBox::mobileCss($box, $sel) . '</style>' . $marked;
    }

    /** Faixa Fina (só no editor): marca o lugar de um bloco desativado. */
    public static function faixaFina(array $edAttrs, string $label): string
    {
        return '<div class="ed-faixa-fina"' . ed_attrs($edAttrs) . '><span class="ed-faixa-fina__tag">Faixa Fina</span>'
            . '<strong>' . e($label) . '</strong><span>desativado — não aparece para o visitante</span></div>';
    }
}
