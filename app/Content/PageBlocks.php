<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Blocos de uma página (home, about...): ordem e quais estão desativados.
 * Desativado = não existe no HTML do visitante; no editor vira uma "Faixa Fina"
 * no lugar dele (clique para abrir a janela e reativar).
 * Conteúdo: ['order' => [ids], 'hidden' => [ids]].
 */
final class PageBlocks
{
    /** @param list<string> $ids blocos da página, na ordem padrão */
    public static function defaults(array $ids): array
    {
        return ['order' => $ids, 'hidden' => []];
    }

    /** Ordem: permutação dos blocos da página (blocos novos entram no fim). Desativados: subconjunto. */
    public static function normalize(mixed $in, array $ids): array
    {
        $in = is_array($in) ? $in : [];
        $order = array_values(array_unique(array_filter((array) ($in['order'] ?? []), static fn ($id) => in_array($id, $ids, true))));
        foreach ($ids as $id) {
            if (!in_array($id, $order, true)) {
                $order[] = $id;
            }
        }
        $hidden = array_values(array_unique(array_filter((array) ($in['hidden'] ?? []), static fn ($id) => in_array($id, $ids, true))));
        return ['order' => $order, 'hidden' => $hidden];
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
                $out .= $html[$id] ?? '';
            } elseif ($editable) {
                $out .= self::faixaFina(['type' => $id, 'label' => $labels[$id] ?? $id], $labels[$id] ?? $id);
            }
        }
        return $out;
    }

    /** Faixa Fina (só no editor): marca o lugar de um bloco desativado. */
    public static function faixaFina(array $edAttrs, string $label): string
    {
        return '<div class="ed-faixa-fina"' . ed_attrs($edAttrs) . '><span class="ed-faixa-fina__tag">Faixa Fina</span>'
            . '<strong>' . e($label) . '</strong><span>desativado — não aparece para o visitante</span></div>';
    }
}
