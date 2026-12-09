<?php
declare(strict_types=1);

namespace App\Auth;

/**
 * Arquivos do login no servidor (storage/auth, bloqueado na web pelo .htaccess de storage/):
 *  - invites/<id>.json  convite do cadastro (gravado pelo computador da Caseart via API do cPanel)
 *  - resets/<id>.json   código do "Esqueci minha senha"
 *  - revoke/<id>.json   acesso removido no cadastro (aplicado no próximo pedido do usuário)
 * <id> = 32 primeiros hex do SHA-256 do usuário em minúsculas (mesmo cálculo no computador local).
 */
final class AuthFiles
{
    public const USERNAME = '/^[a-z0-9._-]{3,40}$/';

    public function __construct(private readonly string $dir)
    {
    }

    public static function id(string $username): string
    {
        return substr(hash('sha256', strtolower($username)), 0, 32);
    }

    public function read(string $kind, string $username): ?array
    {
        $file = $this->file($kind, $username);
        $data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
        return is_array($data) ? $data : null;
    }

    public function write(string $kind, string $username, array $data): void
    {
        $file = $this->file($kind, $username);
        $dir = dirname($file);
        if (!is_dir($dir) && !@mkdir($dir, 0770, true) && !is_dir($dir)) {
            throw new \RuntimeException('Não foi possível gravar os dados de acesso.');
        }
        $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
        if (file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX) === false || !rename($tmp, $file)) {
            @unlink($tmp);
            throw new \RuntimeException('Não foi possível gravar os dados de acesso.');
        }
    }

    public function delete(string $kind, string $username): void
    {
        $file = $this->file($kind, $username);
        if (is_file($file)) {
            @unlink($file);
        }
    }

    public function exists(string $kind, string $username): bool
    {
        return is_file($this->file($kind, $username));
    }

    private function file(string $kind, string $username): string
    {
        if (!in_array($kind, ['invites', 'resets', 'revoke'], true)) {
            throw new \InvalidArgumentException('Tipo inválido.');
        }
        return $this->dir . '/' . $kind . '/' . self::id($username) . '.json';
    }
}
