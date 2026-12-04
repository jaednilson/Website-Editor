<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Valida o CSS digitado no editor para um componente.
 * O CSS é sempre envolvido pelo seletor do componente (escopo), então aceitamos
 * declarações e blocos aninhados (&:hover { ... }, @media { ... }), mas recusamos o que:
 *  - escapa do escopo (chaves desbalanceadas)
 *  - faz requisições externas e piora o PageSpeed (@import, url() fora de /uploads)
 *  - pode executar código ou quebrar o HTML (<, expression, javascript:, behavior)
 */
final class CssSanitizer
{
    public const MAX_LENGTH = 3000;
    private const ALLOWED_AT_RULES = ['media', 'supports', 'container'];

    /** @return array{0: string, 1: ?string} [css limpo, mensagem de erro] */
    public static function clean(mixed $value): array
    {
        $css = is_string($value) ? str_replace("\r", '', $value) : '';
        $css = trim(preg_replace('#/\*.*?\*/#s', '', $css) ?? '');
        if ($css === '') {
            return ['', null];
        }
        if (mb_strlen($css) > self::MAX_LENGTH) {
            return ['', 'CSS muito longo (máx. ' . self::MAX_LENGTH . ' caracteres).'];
        }
        if (str_contains($css, '<') || str_contains($css, '\\')) {
            return ['', 'Os caracteres < e \\ não são permitidos.'];
        }
        if (preg_match('/expression\s*\(|javascript:|behavior\s*:|-moz-binding/i', $css)) {
            return ['', 'Este CSS contém código não permitido.'];
        }

        // Remove strings para analisar a estrutura como o navegador faz.
        $struct = preg_replace('/"[^"\n]*"|\'[^\'\n]*\'/', '""', $css) ?? '';
        if (preg_match('/["\']/', str_replace('""', '', $struct))) {
            return ['', 'Aspas sem fechamento.'];
        }

        foreach (self::atRules($struct) as $rule) {
            if (!in_array($rule, self::ALLOWED_AT_RULES, true)) {
                return ['', "@{$rule} não é permitido (use apenas @media, @supports ou @container)."];
            }
        }

        if (preg_match_all('/url\s*\(\s*["\']?([^"\')]*)/i', $css, $m)) {
            foreach ($m[1] as $url) {
                if (!preg_match('#^/uploads/[a-z0-9\-]+\.webp$#', trim($url))) {
                    return ['', 'url() só aceita imagens já enviadas ao site (/uploads/...). Endereços externos deixam o site lento.'];
                }
            }
        }

        $depth = 0;
        foreach (str_split($struct) as $ch) {
            if ($ch === '{') {
                $depth++;
            } elseif ($ch === '}' && --$depth < 0) {
                break;
            }
        }
        if ($depth !== 0) {
            return ['', 'Chaves { } desbalanceadas.'];
        }

        return [$css, null];
    }

    private static function atRules(string $css): array
    {
        preg_match_all('/@([a-z\-]+)/i', $css, $m);
        return array_map('strtolower', $m[1]);
    }
}
