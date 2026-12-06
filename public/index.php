<?php
declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\BriefingController;
use App\Controllers\ContactController;
use App\Controllers\DeployController;
use App\Controllers\EditorApiController;
use App\Controllers\PageController;
use App\Core\Http;
use App\Core\Router;

/** @var App\Core\App $app */
$app = require dirname(__DIR__) . '/app/bootstrap.php';

// Compressão gzip quando o servidor não fizer isso por conta própria.
if (!ini_get('zlib.output_compression') && extension_loaded('zlib')) {
    ob_start('ob_gzhandler');
}

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-Frame-Options: SAMEORIGIN');

$pages  = new PageController($app);
$auth   = new AuthController($app);
$editor = new EditorApiController($app);
$briefing = new BriefingController($app);
$deploy = new DeployController($app);
$contact = new ContactController($app, $pages);

$router = new Router();
$router->get('/', [$pages, 'home']);
$router->get('/about', [$pages, 'about']);
$router->get('/services', [$pages, 'services']);
$router->get('/contact', [$pages, 'contact']);
$router->post('/contact', [$contact, 'send']); // formulário de contato (público)
$router->get('/briefing', [$briefing, 'show']);
// bio_pageweb/ (só no computador local)
$router->post('/api/briefing/version', [$briefing, 'version']);
$router->post('/api/briefing/save', [$briefing, 'saveMd']);
$router->post('/api/briefing/latest', [$briefing, 'latest']);
$router->get('/login', [$auth, 'showLogin']);
$router->post('/login', [$auth, 'login']);
$router->post('/logout', [$auth, 'logout']);
$router->post('/api/content/preview', [$editor, 'preview']);
$router->post('/api/content/save', [$editor, 'save']);
$router->post('/api/media', [$editor, 'uploadMedia']);
// Subir projeto (só no computador de desenvolvimento)
$router->post('/api/deploy/status', [$deploy, 'status']);
$router->post('/api/deploy/save', [$deploy, 'save']);
$router->post('/api/deploy/test', [$deploy, 'test']);
$router->post('/api/deploy/run', [$deploy, 'run']);

try {
    $handler = $router->match(Http::method(), Http::path());
    if ($handler === 404) {
        $pages->notFound();
    } elseif ($handler === 405) {
        http_response_code(405);
        echo 'Method Not Allowed';
    } else {
        $handler();
    }
} catch (Throwable $e) {
    error_log((string) $e);
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: text/plain; charset=utf-8');
    }
    echo $app->config['env'] === 'development' ? (string) $e : 'Internal Server Error';
}
