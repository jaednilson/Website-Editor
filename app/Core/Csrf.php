<?php
declare(strict_types=1);

namespace App\Core;

final class Csrf
{
    public function __construct(private readonly Session $session)
    {
    }

    public function token(): string
    {
        $this->session->start();
        return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    }

    public function verify(?string $token): bool
    {
        $expected = $_SESSION['csrf'] ?? null;
        return is_string($expected) && is_string($token) && hash_equals($expected, $token);
    }
}
