<?php
declare(strict_types=1);

namespace App\Local;

/**
 * Arquivos JSON criptografados em OneDrive\Caseart Sync\Webdev\Data, no MESMO formato do
 * Caseart Documents (electron/cripto.cjs): envelope
 *   { caseart: 'cifrado', v: 1, alg: 'AES-256-GCM', chave: <id>, iv, tag, dados }
 * com o nome do arquivo (sem .json) como dado autenticado (AAD): arquivo trocado ou alterado
 * é recusado. Só no computador local (a chave vem de CaseartKey).
 */
final class SyncStore
{
    private const VERSION = 1;

    public function __construct(private readonly string $dir, private readonly array $key)
    {
    }

    /** Pasta padrão: Caseart Sync\Webdev\Data, com a chave do Caseart Documents. @throws \RuntimeException */
    public static function webdev(): self
    {
        $dir = CaseartKey::syncDir() . '/Webdev/Data';
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
            throw new \RuntimeException('Não foi possível criar a pasta Caseart Sync\\Webdev\\Data.');
        }
        return new self($dir, CaseartKey::load());
    }

    /** @throws \RuntimeException */
    public function read(string $name, mixed $default = null): mixed
    {
        $file = $this->file($name);
        if (!is_file($file)) {
            return $default;
        }
        $env = json_decode(preg_replace('/^\xEF\xBB\xBF/', '', (string) file_get_contents($file)) ?? '', true);
        if (!is_array($env) || ($env['caseart'] ?? '') !== 'cifrado') {
            throw new \RuntimeException("O arquivo \"{$name}\" da pasta Webdev\\Data não está no formato protegido.");
        }
        $plain = openssl_decrypt((string) base64_decode((string) ($env['dados'] ?? '')), 'aes-256-gcm', $this->key['key'], OPENSSL_RAW_DATA,
            (string) base64_decode((string) ($env['iv'] ?? '')), (string) base64_decode((string) ($env['tag'] ?? '')), $name);
        $value = $plain === false ? null : json_decode($plain, true);
        if ($plain === false || ($value === null && trim($plain) !== 'null')) {
            throw new \RuntimeException("O arquivo \"{$name}\" não pôde ser lido: foi alterado ou é de outra chave.");
        }
        return $value;
    }

    /** @throws \RuntimeException */
    public function write(string $name, mixed $value): void
    {
        $iv = random_bytes(12);
        $data = openssl_encrypt(json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            'aes-256-gcm', $this->key['key'], OPENSSL_RAW_DATA, $iv, $tag, $name);
        $env = ['caseart' => 'cifrado', 'v' => self::VERSION, 'alg' => 'AES-256-GCM', 'chave' => $this->key['id'],
            'iv' => base64_encode($iv), 'tag' => base64_encode($tag), 'dados' => base64_encode((string) $data)];
        $file = $this->file($name);
        $tmp = $file . '.tmp';
        if (file_put_contents($tmp, json_encode($env, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX) === false || !@rename($tmp, $file)) {
            @unlink($tmp);
            throw new \RuntimeException("Não foi possível gravar \"{$name}\" na pasta Webdev\\Data.");
        }
    }

    private function file(string $name): string
    {
        if (!preg_match('/^[a-z0-9-]{1,60}$/', $name)) {
            throw new \InvalidArgumentException('Nome de arquivo inválido.');
        }
        return $this->dir . '/' . $name . '.json';
    }
}
