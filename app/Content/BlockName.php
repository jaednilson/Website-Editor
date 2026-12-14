<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Nome do bloco (Config ⚙ de um .site-block, 2026-12-13): a mesma regra do Sobre da Home (HomeSchema::blockName),
 * para os blocos das páginas internas. Gravado como "#nome" (âncora = id da <section>): só letras minúsculas,
 * números e hífen (acentos e espaços viram hífen). Vazio = "#<id do bloco>". Nome de outro bloco = erro.
 */
final class BlockName
{
    /** Ids comuns da página (fora os blocos) que a âncora não pode repetir. */
    private const RESERVED = ['main', 'top', 'site-footer', 'hero', 'banner', 'contact-notice'];

    /**
     * Normaliza o Nome do bloco de cada bloco ($out[<id>]['blockName']); dois blocos com o mesmo nome:
     * o segundo volta ao padrão, com erro em "<id>.blockName".
     * @param array<string, mixed> $in  entrada bruta da página
     * @param string[] $blocks ids dos blocos da página
     * @param string[] $optional blocos cujo nome é opcional (Topo da página, 2026-12-14): vazio = sem blockName
     *                          (o bloco continua com o nome fixo e sem id de âncora)
     */
    public static function normalizeAll(array $in, array &$out, array $blocks, array &$errors, array $optional = []): void
    {
        $taken = [];
        // Os de nome opcional por último: num nome repetido, é ele que volta a ficar sem nome (com o erro)
        $ordered = array_merge(array_values(array_diff($blocks, $optional)), array_values(array_intersect($blocks, $optional)));
        foreach ($ordered as $block) {
            $raw = is_array($in[$block] ?? null) ? ($in[$block]['blockName'] ?? null) : null;
            if (in_array($block, $optional, true) && trim(ltrim(is_string($raw) ? trim($raw) : '', '#/')) === '') {
                unset($out[$block]['blockName']);
                continue;
            }
            $reserved = array_merge(self::RESERVED, array_diff($blocks, [$block]));
            $name = self::normalize($raw, $block, $reserved, $errors);
            $slug = ltrim($name, '#');
            if (isset($taken[$slug])) {
                $errors["{$block}.blockName"] = "O nome \"{$slug}\" já é de outro bloco. Escolha outro.";
                $name = '#' . $block;
                $slug = $block;
            }
            // Nome opcional com erro (repetido ou reservado): volta a ficar sem nome, e não para "#<id>"
            if (in_array($block, $optional, true) && isset($errors["{$block}.blockName"])) {
                unset($out[$block]['blockName']);
                continue;
            }
            $taken[$slug] = true;
            $out[$block]['blockName'] = $name;
        }
    }

    /** "#slug"; vazio ou inválido = "#<bloco>". */
    public static function normalize(mixed $v, string $block, array $reserved, array &$errors): string
    {
        $raw = is_string($v) ? trim($v) : '';
        // Sem acento (á → a, ç → c...): mapa próprio, porque o iconv do Windows translitera mal ("ó" → "'o")
        $ascii = strtr(mb_strtolower($raw), [
            'á' => 'a', 'à' => 'a', 'â' => 'a', 'ã' => 'a', 'ä' => 'a', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
            'í' => 'i', 'ì' => 'i', 'î' => 'i', 'ï' => 'i', 'ó' => 'o', 'ò' => 'o', 'ô' => 'o', 'õ' => 'o', 'ö' => 'o',
            'ú' => 'u', 'ù' => 'u', 'û' => 'u', 'ü' => 'u', 'ç' => 'c', 'ñ' => 'n',
        ]);
        $slug = trim((string) preg_replace('/[^a-z0-9]+/', '-', $ascii), '-');
        if ($slug === '') {
            return '#' . $block;
        }
        if ($slug !== $block && in_array($slug, $reserved, true)) {
            $errors["{$block}.blockName"] = "O nome \"{$slug}\" já é de outro bloco. Escolha outro.";
            return '#' . $block;
        }
        return '#' . mb_substr($slug, 0, 60);
    }

    /** Âncora (id da <section>): o Nome do bloco sem o "#"; sem nome, o id do bloco. */
    public static function anchor(array $data, string $block): string
    {
        $name = $data[$block]['blockName'] ?? '';
        $name = is_string($name) ? ltrim(trim($name), '#/') : '';
        return $name !== '' ? $name : $block;
    }

    /**
     * Nome de exibição (editor, Faixa Fina; 2026-12-14): o Nome do bloco sem o "#", com a primeira letra maiúscula;
     * sem nome salvo, o id (story → "Story"). Os nomes fixos não aparecem; $fallback só para quem não tem blockName.
     */
    public static function displayName(array $data, string $block, string $fallback): string
    {
        if (!array_key_exists('blockName', (array) ($data[$block] ?? []))) {
            return $fallback;
        }
        $name = self::anchor($data, $block);
        return mb_strtoupper(mb_substr($name, 0, 1)) . mb_substr($name, 1);
    }
}
