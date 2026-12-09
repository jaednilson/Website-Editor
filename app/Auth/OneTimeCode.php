<?php
declare(strict_types=1);

namespace App\Auth;

/**
 * Código de 6 dígitos (convite, aparelho novo, esqueci a senha).
 * Guardado só como HMAC-SHA256 com sal próprio; uso único; no máximo MAX_TRIES tentativas.
 */
final class OneTimeCode
{
    public const MAX_TRIES = 5;

    public static function generate(): string
    {
        return str_pad((string) random_int(0, 999_999), 6, '0', STR_PAD_LEFT);
    }

    /** @return array{salt: string, hash: string, expires: int, tries: int} */
    public static function seal(string $code, int $ttl): array
    {
        $salt = bin2hex(random_bytes(16));
        return ['salt' => $salt, 'hash' => hash_hmac('sha256', $code, $salt), 'expires' => time() + $ttl, 'tries' => 0];
    }

    /**
     * Confere e já conta a tentativa em $sealed (quem chama grava o resultado).
     * @return 'ok'|'wrong'|'expired'|'locked'
     */
    public static function check(array &$sealed, string $input): string
    {
        if ((int) ($sealed['expires'] ?? 0) < time()) {
            return 'expired';
        }
        if ((int) ($sealed['tries'] ?? 0) >= self::MAX_TRIES) {
            return 'locked';
        }
        $sealed['tries'] = (int) ($sealed['tries'] ?? 0) + 1;
        $input = preg_replace('/\D/', '', $input) ?? '';
        $ok = strlen($input) === 6 && hash_equals((string) ($sealed['hash'] ?? ''), hash_hmac('sha256', $input, (string) ($sealed['salt'] ?? '')));
        if ($ok) {
            return 'ok';
        }
        return $sealed['tries'] >= self::MAX_TRIES ? 'locked' : 'wrong';
    }
}
