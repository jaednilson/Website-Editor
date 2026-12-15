<?php
declare(strict_types=1);

namespace App\Mail;

/**
 * Envio de e-mail por SMTP (engrenagem › E-mail): storage/mail/smtp.json.
 *  - Fora do Git (.gitignore) e fora do "Subir projeto": cada servidor guarda a sua.
 *  - A senha é criptografada (AES-256-GCM) com uma chave derivada de storage/app.key, que também
 *    é própria de cada servidor. Por isso a senha precisa ser salva no editor DO SITE PUBLICADO.
 *  - A senha nunca volta para o navegador: o editor só sabe se ela está salva.
 */
final class MailSettings
{
    public const SECURITY = ['ssl', 'tls'];

    /** @param \Closure(): string $key chave de 32 bytes (derivada de app.key) */
    public function __construct(private readonly string $file, private readonly \Closure $key)
    {
    }

    /** Valores iniciais sugeridos a partir do domínio do site. */
    public static function defaults(string $domain): array
    {
        $domain = $domain !== '' ? $domain : 'seudominio.com';
        return [
            'host'     => 'mail.' . $domain,
            'port'     => 465,
            'security' => 'ssl',
            'user'     => 'no-reply@' . $domain,
            'fromName' => 'Mensagem de ' . $domain . ' (Website)',
        ];
    }

    /** Configuração pública (sem a senha). */
    public function load(string $domain): array
    {
        $raw = $this->raw();
        $saved = isset($raw['password']['data']);
        $out = $saved ? array_intersect_key($raw, self::defaults('')) + self::defaults($domain) : self::defaults($domain);
        return $out + ['passwordSaved' => $saved, 'savedAt' => $raw['savedAt'] ?? null];
    }

    /**
     * Salva. Senha em branco mantém a salva.
     * @throws \RuntimeException mensagem para o usuário
     */
    public function save(array $in, string $password): array
    {
        $cfg = self::validate($in);
        $raw = $this->raw();
        if ($password === '') {
            if (!isset($raw['password']['data'])) {
                throw new \RuntimeException('Informe a senha da conta de e-mail.');
            }
            $enc = $raw['password'];
        } else {
            if (strlen($password) > 256 || preg_match('/[\r\n\0]/', $password)) {
                throw new \RuntimeException('Senha inválida.');
            }
            $enc = $this->encrypt($password);
        }
        $dir = dirname($this->file);
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
            throw new \RuntimeException('Não foi possível criar a pasta da configuração de e-mail.');
        }
        if (!is_file($dir . '/.htaccess')) {
            @file_put_contents($dir . '/.htaccess', "Require all denied\n");
        }
        $ok = file_put_contents($this->file, json_encode($cfg + ['password' => $enc, 'savedAt' => date('c')], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
        if ($ok === false) {
            throw new \RuntimeException('Não foi possível salvar a configuração de e-mail.');
        }
        @chmod($this->file, 0600);
        return $this->load('');
    }

    /** Apaga a configuração (o formulário volta a usar o envio padrão do servidor). */
    public function clear(): void
    {
        if (is_file($this->file)) {
            @unlink($this->file);
        }
    }

    /**
     * Configuração completa com a senha aberta, ou null se não houver SMTP salvo.
     * @throws \RuntimeException se a senha salva não puder ser aberta (chave do servidor mudou)
     */
    public function credentials(): ?array
    {
        $raw = $this->raw();
        if (!isset($raw['password']['data'])) {
            return null;
        }
        return self::validate($raw) + ['password' => $this->decrypt($raw['password'])];
    }

    /** @throws \RuntimeException */
    public static function validate(array $in): array
    {
        $host = strtolower(trim((string) ($in['host'] ?? '')));
        $port = (int) ($in['port'] ?? 0);
        $security = (string) ($in['security'] ?? '');
        $user = strtolower(trim((string) ($in['user'] ?? '')));
        $fromName = trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', (string) ($in['fromName'] ?? '')) ?? '');
        $name = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
        if (!preg_match("/^{$name}(?:\\.{$name})+$/", $host)) {
            throw new \RuntimeException('Servidor SMTP inválido (ex.: mail.minhaempresa.com.br).');
        }
        if ($port < 1 || $port > 65535) {
            throw new \RuntimeException('Porta inválida (465 com SSL ou 587 com TLS).');
        }
        if (!in_array($security, self::SECURITY, true)) {
            throw new \RuntimeException('Escolha a segurança: SSL ou TLS.');
        }
        if (filter_var($user, FILTER_VALIDATE_EMAIL) === false) {
            throw new \RuntimeException('Conta que envia inválida: use o e-mail completo (ex.: no-reply@minhaempresa.com.br).');
        }
        if ($fromName === '' || mb_strlen($fromName) > 80) {
            throw new \RuntimeException('Informe o nome do remetente (até 80 caracteres).');
        }
        return ['host' => $host, 'port' => $port, 'security' => $security, 'user' => $user, 'fromName' => $fromName];
    }

    private function raw(): array
    {
        $raw = is_file($this->file) ? json_decode((string) file_get_contents($this->file), true) : null;
        return is_array($raw) ? $raw : [];
    }

    private function encrypt(string $plain): array
    {
        $iv = random_bytes(12);
        $data = openssl_encrypt($plain, 'aes-256-gcm', ($this->key)(), OPENSSL_RAW_DATA, $iv, $tag);
        return ['iv' => base64_encode($iv), 'tag' => base64_encode($tag), 'data' => base64_encode((string) $data)];
    }

    private function decrypt(array $enc): string
    {
        $plain = openssl_decrypt((string) base64_decode($enc['data'] ?? ''), 'aes-256-gcm', ($this->key)(), OPENSSL_RAW_DATA,
            (string) base64_decode($enc['iv'] ?? ''), (string) base64_decode($enc['tag'] ?? ''));
        if ($plain === false) {
            throw new \RuntimeException('A senha do e-mail salva não pode ser aberta neste servidor. Digite a senha de novo na engrenagem › E-mail.');
        }
        return $plain;
    }
}
