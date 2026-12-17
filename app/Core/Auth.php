<?php
declare(strict_types=1);

namespace App\Core;

use App\Auth\AuthFiles;

/**
 * Login do editor (storage/users.json: hash da senha, papel, e-mail, aparelhos confiáveis).
 *  - Usuários são criados pelo convite do cadastro (computador da Caseart) e ativados em
 *    /login › Primeiro acesso. bin/set-password.php continua como acesso de emergência.
 *  - Aparelho confiável: cookie com token aleatório (só o hash fica no servidor), 30 dias.
 *  - Acesso removido no cadastro: storage/auth/revoke/<id>.json, aplicado aqui.
 *  - Computador de desenvolvimento (servidor do npm run dev + acesso pela própria máquina):
 *    editor liberado sem login.
 */
final class Auth
{
    public const DEVICE_COOKIE = 'cadev';
    public const DEVICE_DAYS = 30;
    private const MAX_DEVICES = 10;
    private const DUMMY_HASH = '$2y$10$LxlcU.zB5V0JDWOX.kCKwup/sPO5dEwDQcGGUwgj24oJ.O/UJCq9e';

    public function __construct(
        private readonly JsonStore $store,
        private readonly Session $session,
        private readonly string $editorRole,
        private readonly AuthFiles $files,
        private readonly bool $localDev = false,
    ) {
    }

    /** Senha confere? Devolve o usuário (sem entrar). */
    public function verifyPassword(string $username, string $password): ?array
    {
        $this->applyRevoke($username);
        $user = $this->find($username);
        // Sempre roda password_verify para não vazar (por tempo) se o usuário existe.
        $hash = $user['password_hash'] ?? self::DUMMY_HASH;
        if (!password_verify($password, $hash) || $user === null) {
            return null;
        }
        if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
            $this->updateUser($username, ['password_hash' => password_hash($password, PASSWORD_DEFAULT)]);
        }
        return $user;
    }

    /** Entra (sessão nova). */
    public function login(string $username): void
    {
        $user = $this->find($username);
        $this->session->start();
        $this->session->regenerate();
        unset($_SESSION['csrf'], $_SESSION['login']);
        $_SESSION['auth'] = ['username' => $username, 'role' => (string) ($user['role'] ?? '')];
    }

    /** Compatível com o fluxo antigo (testes/CLI): confere e entra. */
    public function attempt(string $username, string $password): bool
    {
        if ($this->verifyPassword($username, $password) === null) {
            return false;
        }
        $this->login($username);
        return true;
    }

    public function user(): ?array
    {
        $auth = $_SESSION['auth'] ?? null;
        if (is_array($auth) && $this->applyRevoke((string) ($auth['username'] ?? ''))) {
            $this->session->destroy();
            return null;
        }
        if ($auth === null && $this->localDev) {
            return ['username' => 'local', 'role' => $this->editorRole];
        }
        return $auth;
    }

    public function canEdit(): bool
    {
        // Smartphone: nunca edita (o editor não é carregado; as APIs de edição recusam) — 2026-12-17
        return ($this->user()['role'] ?? null) === $this->editorRole && !Http::isPhone();
    }

    public function logout(): void
    {
        $this->session->destroy();
    }

    public function find(string $username): ?array
    {
        $users = $this->store->read('users', []);
        $user = is_array($users) ? ($users[$username] ?? null) : null;
        return is_array($user) ? $user : null;
    }

    /** Cria ou substitui a senha (primeiro acesso, esqueci a senha). */
    public function setPassword(string $username, string $password, array $fields = []): void
    {
        $users = $this->store->read('users', []);
        $users = is_array($users) ? $users : [];
        $users[$username] = array_replace($users[$username] ?? [], $fields, ['password_hash' => password_hash($password, PASSWORD_DEFAULT)]);
        $this->store->write('users', $users);
    }

    public function updateUser(string $username, array $fields): void
    {
        $users = $this->store->read('users', []);
        if (!is_array($users) || !isset($users[$username])) {
            return;
        }
        $users[$username] = array_replace($users[$username], $fields);
        $this->store->write('users', $users);
    }

    /** Este navegador é um aparelho confiável deste usuário? */
    public function trustedDevice(string $username): bool
    {
        $token = $this->deviceToken($username);
        if ($token === null) {
            return false;
        }
        $hash = hash('sha256', $token);
        foreach ((array) ($this->find($username)['devices'] ?? []) as $d) {
            if (hash_equals((string) ($d['hash'] ?? ''), $hash) && (int) ($d['until'] ?? 0) > time()) {
                return true;
            }
        }
        return false;
    }

    /** Marca este navegador como confiável. $only: apaga os outros (ex.: senha redefinida). */
    public function trustDevice(string $username, bool $only = false): void
    {
        $token = bin2hex(random_bytes(32));
        $until = time() + self::DEVICE_DAYS * 86400;
        $devices = $only ? [] : array_values(array_filter((array) ($this->find($username)['devices'] ?? []),
            static fn ($d) => (int) ($d['until'] ?? 0) > time()));
        $devices[] = [
            'hash'    => hash('sha256', $token),
            'until'   => $until,
            'agent'   => mb_substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 160),
            'created' => date('c'),
        ];
        $this->updateUser($username, ['devices' => array_slice($devices, -self::MAX_DEVICES)]);
        setcookie(self::DEVICE_COOKIE, AuthFiles::id($username) . '.' . $token, [
            'expires'  => $until,
            'path'     => '/',
            'secure'   => Http::isHttps(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }

    private function deviceToken(string $username): ?string
    {
        $raw = (string) ($_COOKIE[self::DEVICE_COOKIE] ?? '');
        if (!preg_match('/^([a-f0-9]{32})\.([a-f0-9]{64})$/', $raw, $m) || !hash_equals(AuthFiles::id($username), $m[1])) {
            return null;
        }
        return $m[2];
    }

    /** Acesso removido no cadastro? Apaga o usuário e devolve true. */
    private function applyRevoke(string $username): bool
    {
        if ($username === '' || !preg_match(AuthFiles::USERNAME, $username) || !$this->files->exists('revoke', $username)) {
            return false;
        }
        $users = $this->store->read('users', []);
        if (is_array($users) && isset($users[$username])) {
            unset($users[$username]);
            $this->store->write('users', $users);
        }
        $this->files->delete('revoke', $username);
        $this->files->delete('resets', $username);
        return true;
    }
}
