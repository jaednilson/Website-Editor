<?php
declare(strict_types=1);

namespace App\Core;

final class Auth
{
    public function __construct(
        private readonly JsonStore $store,
        private readonly Session $session,
        private readonly string $editorRole,
    ) {
    }

    public function attempt(string $username, string $password): bool
    {
        $users = $this->store->read('users', []);
        $user = is_array($users) ? ($users[$username] ?? null) : null;

        // Sempre roda password_verify para não vazar (por tempo) se o usuário existe.
        $hash = $user['password_hash'] ?? '$2y$10$LxlcU.zB5V0JDWOX.kCKwup/sPO5dEwDQcGGUwgj24oJ.O/UJCq9e';
        $ok = password_verify($password, $hash) && $user !== null;
        if (!$ok) {
            return false;
        }

        if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
            $users[$username]['password_hash'] = password_hash($password, PASSWORD_DEFAULT);
            $this->store->write('users', $users);
        }

        $this->session->start();
        $this->session->regenerate();
        $_SESSION['auth'] = [
            'username' => $username,
            'role'     => (string) ($user['role'] ?? ''),
        ];
        return true;
    }

    public function user(): ?array
    {
        return $_SESSION['auth'] ?? null;
    }

    public function canEdit(): bool
    {
        return ($this->user()['role'] ?? null) === $this->editorRole;
    }

    public function logout(): void
    {
        $this->session->destroy();
    }
}
