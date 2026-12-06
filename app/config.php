<?php
declare(strict_types=1);

return [
    // Produção por padrão (erros nunca aparecem para o visitante). Desenvolvimento só no servidor
    // embutido do PHP (npm run dev) ou com APP_ENV=development.
    'env'       => getenv('APP_ENV') ?: (PHP_SAPI === 'cli-server' ? 'development' : 'production'),
    'site_name' => 'Advantage Construction Group',
    'lang'      => 'en',

    'paths' => [
        // APP_STORAGE permite rodar um servidor de teste com uma cópia isolada do conteúdo.
        'storage'   => getenv('APP_STORAGE') ?: BASE_PATH . '/storage',
        'public'    => BASE_PATH . '/public',
        'templates' => BASE_PATH . '/templates',
        'uploads'   => BASE_PATH . '/public/uploads',
    ],

    'session' => [
        'name'         => 'acg_sid',
        'idle_timeout' => 8 * 3600,
    ],

    // Papel que libera o modo edição. O usuário master.caseart recebe este papel.
    'editor_role' => 'master',

    'login_rate_limit' => ['max' => 5, 'window' => 15 * 60],

    // Regras de imagem: app/Media/ImagePresets.php
];
