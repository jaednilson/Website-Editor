<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Token anti-CSRF dos formulários públicos, SEM sessão (visitantes não ganham cookie e a página
 * continua cacheável): HMAC de uma janela de tempo com a chave secreta do site.
 * A chave fica em storage/app.key (fora do Git e do "Subir projeto": cada servidor gera a sua).
 * Janela de 6 h; aceita a atual e as 3 anteriores (o formulário vale até ~24 h depois de aberto).
 */
final class FormToken
{
    private const WINDOW = 6 * 3600;
    private const ACCEPT = 4;

    public function __construct(private readonly string $keyFile)
    {
    }

    public function make(string $form): string
    {
        $slot = intdiv(time(), self::WINDOW);
        return $slot . '.' . $this->sign($form, $slot);
    }

    public function verify(string $form, mixed $token): bool
    {
        if (!is_string($token) || !preg_match('/^(\d{1,12})\.([a-f0-9]{64})$/', $token, $m)) {
            return false;
        }
        $slot = (int) $m[1];
        $now = intdiv(time(), self::WINDOW);
        if ($slot > $now || $slot <= $now - self::ACCEPT) {
            return false;
        }
        return hash_equals($this->sign($form, $slot), $m[2]);
    }

    /** Chave derivada da chave do site para outro uso (ex.: criptografar a senha do SMTP). 32 bytes. */
    public function derive(string $purpose): string
    {
        return hash_hmac('sha256', 'derive|' . $purpose, $this->key(), true);
    }

    private function sign(string $form, int $slot): string
    {
        return hash_hmac('sha256', $form . '|' . $slot, $this->key());
    }

    private function key(): string
    {
        $key = is_file($this->keyFile) ? trim((string) file_get_contents($this->keyFile)) : '';
        if (strlen($key) < 64) {
            $key = bin2hex(random_bytes(32));
            if (!is_dir(dirname($this->keyFile))) {
                mkdir(dirname($this->keyFile), 0770, true);
            }
            file_put_contents($this->keyFile, $key, LOCK_EX);
            @chmod($this->keyFile, 0600);
        }
        return $key;
    }
}
