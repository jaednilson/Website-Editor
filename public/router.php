<?php
// Roteador do servidor embutido do PHP (somente desenvolvimento).
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path !== '/' && is_file(__DIR__ . $path) && !str_ends_with($path, '.php')) {
    if (str_starts_with($path, '/build/assets/')) {
        header('Cache-Control: public, max-age=31536000, immutable');
    }
    return false;
}
require __DIR__ . '/index.php';
