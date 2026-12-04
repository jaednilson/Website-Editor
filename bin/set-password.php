<?php
declare(strict_types=1);

/**
 * Cria/atualiza um usuário do editor.
 *   php bin/set-password.php master.caseart            (pede a senha)
 *   php bin/set-password.php master.caseart --generate (gera uma senha forte)
 */
if (PHP_SAPI !== 'cli') {
    exit(1);
}

$app = require __DIR__ . '/../app/bootstrap.php';

$username = $argv[1] ?? '';
if (!preg_match('/^[a-z0-9._-]{3,40}$/i', $username)) {
    fwrite(STDERR, "Uso: php bin/set-password.php <usuario> [--generate]\n");
    exit(1);
}

if (in_array('--generate', $argv, true)) {
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    $password = '';
    for ($i = 0; $i < 16; $i++) {
        $password .= $alphabet[random_int(0, strlen($alphabet) - 1)];
    }
} else {
    fwrite(STDOUT, "Nova senha para {$username}: ");
    $password = trim((string) fgets(STDIN));
}

if (strlen($password) < 10) {
    fwrite(STDERR, "A senha precisa ter pelo menos 10 caracteres.\n");
    exit(1);
}

$store = $app->store();
$users = $store->read('users', []);
$users[$username] = [
    'password_hash' => password_hash($password, PASSWORD_DEFAULT),
    'role'          => $app->config['editor_role'],
];
$store->write('users', $users);

fwrite(STDOUT, "Usuário '{$username}' salvo." . (in_array('--generate', $argv, true) ? " Senha: {$password}" : '') . "\n");
