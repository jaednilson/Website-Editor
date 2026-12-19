<?php
declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\BriefingController;
use App\Controllers\CaptchaController;
use App\Controllers\ContactController;
use App\Controllers\DeployController;
use App\Controllers\CssInspectController;
use App\Controllers\EditorApiController;
use App\Controllers\MailController;
use App\Controllers\PageController;
use App\Core\Http;
use App\Core\Router;

/** @var App\Core\App $app */
$app = require dirname(__DIR__) . '/app/bootstrap.php';

// Compressão gzip quando o servidor não fizer isso por conta própria.
if (!ini_get('zlib.output_compression') && extension_loaded('zlib')) {
    ob_start('ob_gzhandler');
}

// Cabeçalhos de segurança (todas as respostas):
//  CSP: scripts, estilos, imagens e fontes só do próprio site (nada de terceiros); formulários só enviam
//  para o próprio site; sem plugins; ninguém pode embutir o site em outro (clickjacking).
//  'unsafe-inline' é necessário para os pequenos scripts/estilos inline (CSS crítico, menu ☰, captcha).
//  Tags do Google / Meta (Cookie Banner): os endereços delas só entram quando há ID configurado.
$cspExtra = ['script-src' => [], 'img-src' => [], 'connect-src' => [], 'frame-src' => []];
try {
    $cspExtra = App\Content\CookiesSchema::cspSources($app->content()->get('cookies'));
} catch (\Throwable $e) {
    error_log('CSP (cookies): ' . $e->getMessage());
}
$csp = static fn (string $dir, string $base): string => trim($base . ' ' . implode(' ', $cspExtra[$dir] ?? []));
header("Content-Security-Policy: default-src 'self'; script-src " . $csp('script-src', "'self' 'unsafe-inline'") . "; style-src 'self' 'unsafe-inline'; "
    . 'img-src ' . $csp('img-src', "'self' data: blob:") . "; font-src 'self' data:; connect-src " . $csp('connect-src', "'self'")
    // frame-src 'self' (2026-12-16): o celular do editor no modo app abre páginas do próprio site num iframe
    . '; frame-src ' . $csp('frame-src', "'self'") . "; object-src 'none'; "
    . "base-uri 'self'; form-action 'self'; frame-ancestors 'self'");
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-Frame-Options: SAMEORIGIN');
header('Cross-Origin-Opener-Policy: same-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
if (Http::isHttps()) {
    header('Strict-Transport-Security: max-age=31536000'); // navegador passa a usar só HTTPS
}
header_remove('X-Powered-By'); // não revela a versão do PHP
// Login, questionário e APIs nunca aparecem no Google.
if (preg_match('#^/(login|logout|briefing|setup|api)(/|$)#', Http::path())) {
    header('X-Robots-Tag: noindex, nofollow');
}

$pages  = new PageController($app);
$auth   = new AuthController($app);
$editor = new EditorApiController($app);
$briefing = new BriefingController($app);
$deploy = new DeployController($app);
$cssInspect = new CssInspectController($app);
$contact = new ContactController($app, $pages);
$captcha = new CaptchaController($app);
$mail = new MailController($app);
$users = new App\Controllers\UsersController($app);
$setup = new App\Controllers\SetupController($app, $pages);

// Instalação nova (sem storage/project.json) no computador local: toda página leva à Configuração do projeto.
if ($app->isLocalDev() && !$app->project()->exists() && Http::method() === 'GET'
    && !preg_match('#^/(setup|api)(/|$)#', Http::path())) {
    Http::redirect('/setup');
    return;
}

$router = new Router();
$router->get('/', [$pages, 'home']);
// Páginas internas: o endereço é o Nome do bloco do Topo da página (App\Content\PageRoutes; padrão /about, /services, /contact).
// Endereço antigo (ou o padrão, depois de trocado) redireciona (301) para o atual.
$pageRoutes = App\Content\PageRoutes::current($app->content());
foreach ($pageRoutes as $page => $slug) {
    // Página nova do Gerenciamento de páginas ("page-04"): PageController::custom; páginas excluídas não têm rota (404)
    $router->get('/' . $slug, App\Content\SitePages::isCustomKey($page) ? static fn () => $pages->custom($page) : [$pages, $page]);
}
if (isset($pageRoutes['contact'])) {
    $router->post('/' . $pageRoutes['contact'], [$contact, 'send']); // formulário de contato (público)
}
foreach (App\Content\PageRoutes::redirects($app->store(), $pageRoutes) as $oldSlug => $page) {
    $router->get('/' . $oldSlug, static function () use ($pageRoutes, $page): void {
        $query = (string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_QUERY);
        Http::redirect('/' . $pageRoutes[$page] . ($query !== '' ? '?' . $query : ''), 301);
    });
    if ($page === 'contact') {
        $router->post('/' . $oldSlug, [$contact, 'send']); // página aberta antes da troca ainda envia
    }
}
// Captcha: público (visitante) e editor (imagem e prévia)
$router->post('/api/captcha/new', [$captcha, 'create']);
$router->post('/api/captcha/verify', [$captcha, 'verify']);
$router->post('/api/captcha/image', [$captcha, 'upload']);
$router->post('/api/captcha/preview', [$captcha, 'preview']);
$router->get('/briefing', [$briefing, 'show']);
// bio_pageweb/ (só no computador local)
$router->post('/api/briefing/version', [$briefing, 'version']);
$router->post('/api/briefing/save', [$briefing, 'saveMd']);
$router->post('/api/briefing/latest', [$briefing, 'latest']);
$router->get('/login', [$auth, 'showLogin']);
$router->post('/login', [$auth, 'login']);
$router->post('/login/codigo', [$auth, 'deviceCode']);
$router->get('/login/primeiro-acesso', [$auth, 'showFirstAccess']);
$router->post('/login/primeiro-acesso', [$auth, 'firstAccess']);
$router->post('/login/criar-senha', [$auth, 'setPassword']);
$router->get('/login/esqueci', [$auth, 'showForgot']);
$router->post('/login/esqueci', [$auth, 'forgot']);
$router->post('/login/redefinir', [$auth, 'resetCode']);
foreach (['/login/codigo', '/login/criar-senha', '/login/redefinir'] as $step) { // recarregou um passo: volta ao início
    $router->get($step, static fn () => Http::redirect('/login'));
}
$router->post('/logout', [$auth, 'logout']);
// Usuários do painel (cadastro e convite): só no computador local
$router->post('/api/users/status', [$users, 'status']);
$router->post('/api/users/invite', [$users, 'invite']);
$router->post('/api/users/remove', [$users, 'remove']);
$router->post('/api/users/mail', [$users, 'saveMail']);
$router->post('/api/users/mail-test', [$users, 'testMail']);
$router->post('/api/content/preview', [$editor, 'preview']);
$router->post('/api/content/save', [$editor, 'save']);
// Gerenciamento de páginas (Configurações do site › Paginas; App\Controllers\PagesController)
$pagesApi = new App\Controllers\PagesController($app);
foreach (['list', 'add', 'rename', 'delete'] as $action) {
    $router->post('/api/pages/' . $action, [$pagesApi, $action]);
}
$router->post('/api/media', [$editor, 'uploadMedia']);
// Subir projeto (só no computador de desenvolvimento)
// E-mail (SMTP) da engrenagem: só usuário do editor
$router->post('/api/mail/status', [$mail, 'status']);
$router->post('/api/mail/save', [$mail, 'save']);
$router->post('/api/mail/clear', [$mail, 'clear']);
$router->post('/api/mail/test', [$mail, 'test']);
// Configuração do projeto (/setup): só no computador local
$router->get('/setup', [$setup, 'show']);
$router->post('/api/setup/project', [$setup, 'project']);
$router->post('/api/setup/mail', [$setup, 'mail']);
$router->post('/api/setup/mail-test', [$setup, 'mailTest']);
$router->post('/api/setup/deploy', [$setup, 'deploy']);
$router->post('/api/setup/deploy-test', [$setup, 'deployTest']);
$router->post('/api/deploy/status', [$deploy, 'status']);
$router->post('/api/deploy/save', [$deploy, 'save']);
$router->post('/api/deploy/test', [$deploy, 'test']);
$router->post('/api/deploy/run', [$deploy, 'run']);
// Popup de CSS do Inspector Classes (só no computador de desenvolvimento)
$router->post('/api/css/rules', [$cssInspect, 'rules']);
$router->post('/api/css/classes', [$cssInspect, 'classes']);
$router->post('/api/css/create', [$cssInspect, 'create']);
$router->post('/api/css/delete', [$cssInspect, 'delete']);
$router->post('/api/css/save', [$cssInspect, 'save']);
$router->post('/api/css/history', [$cssInspect, 'history']);
$router->post('/api/css/undo', [$cssInspect, 'undo']);
$router->post('/api/css/redo', [$cssInspect, 'redo']);
$router->post('/api/css/redo-clear', [$cssInspect, 'redoClear']);
// .htmlview (cadeado aberto): templates PHP inteiros
$router->post('/api/template/read', [$cssInspect, 'templateRead']);
$router->post('/api/template/save', [$cssInspect, 'templateSave']);
$router->post('/api/template/build', [$cssInspect, 'templateBuild']);
$router->post('/api/git/status', [$cssInspect, 'gitStatus']);
$router->post('/api/git/commit', [$cssInspect, 'gitCommit']);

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
