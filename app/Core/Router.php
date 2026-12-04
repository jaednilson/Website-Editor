<?php
declare(strict_types=1);

namespace App\Core;

final class Router
{
    /** @var array<string, array<string, callable>> */
    private array $routes = [];

    public function get(string $path, callable $handler): void
    {
        $this->routes[$path]['GET'] = $handler;
    }

    public function post(string $path, callable $handler): void
    {
        $this->routes[$path]['POST'] = $handler;
    }

    /** @return callable|int handler, ou 404/405 */
    public function match(string $method, string $path): callable|int
    {
        $byMethod = $this->routes[$path] ?? null;
        if ($byMethod === null) {
            return 404;
        }
        if ($method === 'HEAD') {
            $method = 'GET';
        }
        return $byMethod[$method] ?? 405;
    }
}
