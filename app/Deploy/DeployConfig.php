<?php
declare(strict_types=1);

namespace App\Deploy;

/**
 * Conexão do "Subir projeto" (cPanel), salva SÓ nesta máquina: storage/deploy/config.json
 * (fora do Git — .gitignore — e nunca enviada ao servidor).
 * O token do cPanel é criptografado com a senha de upload (AES-256-GCM, chave PBKDF2):
 * sem a senha, o token não pode ser lido. A senha em si nunca é gravada.
 */
final class DeployConfig
{
    private const ITERATIONS = 200_000;

    public const DEFAULTS = [
        'domain'   => '',
        'host'     => 'caseart.com.br',
        'port'     => 2083,
        'user'     => 'caseartc',
        'homeDir'  => '/home/caseartc',
        'baseDir'  => 'caseart_Host',
    ];

    public function __construct(private readonly string $file)
    {
    }

    /** Dados públicos da conexão (sem o token). */
    public function load(): array
    {
        $raw = is_file($this->file) ? json_decode((string) file_get_contents($this->file), true) : null;
        $raw = is_array($raw) ? $raw : [];
        $out = array_replace(self::DEFAULTS, array_intersect_key($raw, self::DEFAULTS));
        $out['tokenSaved'] = isset($raw['token']['data']);
        $out['savedAt'] = $raw['savedAt'] ?? null;
        return $out;
    }

    /**
     * Salva a conexão. Token informado = criptografa com a senha (nova ou a mesma);
     * token em branco = mantém o salvo, mas a senha precisa abrir o token atual.
     * @throws \RuntimeException mensagem para o usuário
     */
    public function save(array $in, string $token, string $password): array
    {
        $cfg = self::validate($in);
        if (strlen($password) < 8) {
            throw new \RuntimeException('A senha de upload precisa ter pelo menos 8 caracteres.');
        }
        $raw = is_file($this->file) ? (json_decode((string) file_get_contents($this->file), true) ?: []) : [];
        if ($token === '') {
            if (!isset($raw['token']['data'])) {
                throw new \RuntimeException('Informe o token de API do cPanel.');
            }
            $this->decrypt($raw['token'], $password); // confere a senha
            $enc = $raw['token'];
        } else {
            if (!preg_match('/^[A-Za-z0-9]{20,128}$/', $token)) {
                throw new \RuntimeException('Token inválido: copie exatamente o token gerado no cPanel.');
            }
            $enc = $this->encrypt($token, $password);
        }
        $dir = dirname($this->file);
        if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) {
            throw new \RuntimeException('Não foi possível criar a pasta da configuração.');
        }
        file_put_contents($this->file, json_encode($cfg + ['token' => $enc, 'savedAt' => date('c')], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
        @chmod($this->file, 0600);
        return $this->load();
    }

    /**
     * Troca só o domínio de uma conexão já salva (Configuração do projeto mudou o domínio).
     * O token não depende do domínio, então não precisa da senha. Sem conexão salva: nada a fazer.
     */
    public function setDomain(string $domain): void
    {
        $raw = is_file($this->file) ? json_decode((string) file_get_contents($this->file), true) : null;
        if (!is_array($raw) || ($raw['domain'] ?? '') === $domain) {
            return;
        }
        $raw['domain'] = $domain;
        file_put_contents($this->file, json_encode($raw, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
        @chmod($this->file, 0600);
    }

    /** Conexão completa com o token aberto pela senha. @throws \RuntimeException */
    public function unlock(string $password): array
    {
        $raw = is_file($this->file) ? json_decode((string) file_get_contents($this->file), true) : null;
        if (!is_array($raw) || !isset($raw['token']['data'])) {
            throw new \RuntimeException('Configure e salve a conexão primeiro.');
        }
        return self::validate($raw) + ['token' => $this->decrypt($raw['token'], $password)];
    }

    /** Campos da conexão, validados. @throws \RuntimeException */
    public static function validate(array $in): array
    {
        $domain = strtolower(trim((string) ($in['domain'] ?? '')));
        $host = strtolower(trim((string) ($in['host'] ?? '')));
        $user = trim((string) ($in['user'] ?? ''));
        $home = rtrim(trim((string) ($in['homeDir'] ?? '')), '/');
        $base = trim(trim((string) ($in['baseDir'] ?? '')), '/');
        $port = (int) ($in['port'] ?? 0);
        $name = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
        if (!preg_match("/^{$name}(?:\\.{$name})+$/", $domain)) {
            throw new \RuntimeException('Domínio inválido (ex.: minhaempresa.com.br).');
        }
        if (!preg_match("/^(?:{$name}(?:\\.{$name})*|127\\.0\\.0\\.1)$/", $host)) {
            throw new \RuntimeException('Endereço do cPanel inválido (ex.: caseart.com.br).');
        }
        if ($port < 1 || $port > 65535) {
            throw new \RuntimeException('Porta inválida (o cPanel com HTTPS usa 2083).');
        }
        if (!preg_match('/^[a-z0-9_]{1,32}$/i', $user)) {
            throw new \RuntimeException('Usuário do cPanel inválido.');
        }
        if (!preg_match('#^/[A-Za-z0-9._/-]+$#', $home) || str_contains($home, '..')) {
            throw new \RuntimeException('Pasta inicial inválida (ex.: /home/caseartc).');
        }
        if (!preg_match('#^[A-Za-z0-9._-]+(?:/[A-Za-z0-9._-]+)*$#', $base) || str_contains($base, '..')) {
            throw new \RuntimeException('Pasta dos projetos inválida (ex.: caseart_Host).');
        }
        return ['domain' => $domain, 'host' => $host, 'port' => $port, 'user' => $user, 'homeDir' => $home, 'baseDir' => $base];
    }

    private function encrypt(string $plain, string $password): array
    {
        $salt = random_bytes(16);
        $iv = random_bytes(12);
        $key = hash_pbkdf2('sha256', $password, $salt, self::ITERATIONS, 32, true);
        $data = openssl_encrypt($plain, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
        return ['salt' => base64_encode($salt), 'iv' => base64_encode($iv), 'tag' => base64_encode($tag), 'data' => base64_encode((string) $data)];
    }

    private function decrypt(array $enc, string $password): string
    {
        $key = hash_pbkdf2('sha256', $password, (string) base64_decode($enc['salt'] ?? ''), self::ITERATIONS, 32, true);
        $plain = openssl_decrypt((string) base64_decode($enc['data'] ?? ''), 'aes-256-gcm', $key, OPENSSL_RAW_DATA,
            (string) base64_decode($enc['iv'] ?? ''), (string) base64_decode($enc['tag'] ?? ''));
        if ($plain === false) {
            throw new \RuntimeException('Senha de upload incorreta.');
        }
        return $plain;
    }
}
