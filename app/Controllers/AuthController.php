<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Auth\AuthFiles;
use App\Auth\OneTimeCode;
use App\Core\App;
use App\Core\Http;
use App\Mail\SystemMail;

/**
 * Login do editor. Sem cadastro no site: os usuários vêm do convite (computador da Caseart).
 *
 *  /login                     usuário + senha → aparelho novo? código por e-mail (/login/codigo)
 *  /login/primeiro-acesso     usuário + código do convite → criar a senha (/login/criar-senha)
 *  /login/esqueci             usuário → código por e-mail (/login/redefinir) → nova senha
 *
 * Proteções: CSRF + mesma origem em todo POST; limite de tentativas por IP; códigos de uso único
 * (5 tentativas, guardados só como hash); a resposta do "esqueci" não revela se o usuário existe.
 * O passo do fluxo fica na sessão ($_SESSION['login']).
 */
final class AuthController
{
    private const DEVICE_CODE_TTL = 10 * 60;
    private const RESET_CODE_TTL = 30 * 60;
    private const SETPASS_TTL = 15 * 60;
    private const CODE_LIMIT = ['max' => 10, 'window' => 15 * 60]; // conferências de código por IP
    private const MIN_PASSWORD = 10;

    public function __construct(private readonly App $app)
    {
    }

    // ------------------------------------------------------------------ páginas (GET)

    public function showLogin(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        $this->app->session()->resume();
        if ($this->loggedIn()) {
            Http::redirect('/');
            return;
        }
        $done = ($_SESSION['login']['step'] ?? '') === 'done' ? $_SESSION['login'] : null; // vindo de "criar senha"
        unset($_SESSION['login']);
        $this->render('login', null, 200, $done !== null ? ['username' => (string) $done['u'], 'notice' => (string) $done['notice']] : []);
    }

    public function showFirstAccess(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        $this->app->session()->resume();
        if ($this->loggedIn()) {
            Http::redirect('/');
            return;
        }
        $this->render('first');
    }

    public function showForgot(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        $this->app->session()->resume();
        if ($this->loggedIn()) {
            Http::redirect('/');
            return;
        }
        $this->render('forgot');
    }

    // ------------------------------------------------------------------ usuário + senha

    public function login(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        if (!$this->guardPost()) {
            return;
        }
        $username = strtolower($this->field('username', 128)); // usuários são sempre minúsculos (convite)
        $password = is_string($_POST['password'] ?? null) && strlen($_POST['password']) <= 4096 ? $_POST['password'] : '';
        $auth = $this->app->auth();
        $user = null;

        $limit = $this->app->config['login_rate_limit'];
        $result = $this->app->rateLimiter()->attempt('login:' . Http::ip(), $limit['max'], $limit['window'],
            function () use ($auth, $username, $password, &$user): bool {
                $user = $username !== '' && $password !== '' ? $auth->verifyPassword($username, $password) : null;
                return $user !== null;
            });

        if (is_int($result)) {
            header('Retry-After: ' . $result);
            $this->render('login', $this->wait($result), 429, ['username' => $username]);
            return;
        }
        if (!$result) {
            $this->render('login', 'Usuário ou senha inválidos.', 401, ['username' => $username]);
            return;
        }

        // Aparelho novo (usuário com e-mail cadastrado): código por e-mail antes de entrar.
        $email = (string) ($user['email'] ?? '');
        if ($email !== '' && !$auth->trustedDevice($username)) {
            $code = OneTimeCode::generate();
            $_SESSION['login'] = ['step' => 'device', 'u' => $username, 'code' => OneTimeCode::seal($code, self::DEVICE_CODE_TTL)];
            if (!$this->mail($email, 'Código de acesso', $this->deviceMail($user, $code))) {
                unset($_SESSION['login']);
                $this->render('login', 'Não foi possível enviar o código de acesso por e-mail. Tente novamente em alguns minutos.', 503, ['username' => $username]);
                return;
            }
            $this->render('device', null, 200, ['email' => self::maskEmail($email)]);
            return;
        }
        $this->enter($username);
    }

    /** Código do aparelho novo. */
    public function deviceCode(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        if (!$this->guardPost()) {
            return;
        }
        $flow = $_SESSION['login'] ?? null;
        if (($flow['step'] ?? '') !== 'device') {
            $this->render('login', 'Sessão expirada. Entre novamente.', 419);
            return;
        }
        $email = self::maskEmail((string) ($this->app->auth()->find($flow['u'])['email'] ?? ''));
        $status = $this->checkCode($flow['code'], $this->field('code', 20));
        $_SESSION['login']['code'] = $flow['code'];
        if (is_int($status)) {
            $this->render('device', $this->wait($status), 429, ['email' => $email]);
            return;
        }
        if ($status === 'ok') {
            $this->app->auth()->trustDevice($flow['u']);
            $this->enter($flow['u']);
            return;
        }
        if ($status === 'wrong') {
            $this->render('device', $this->wrongCode($flow['code']), 401, ['email' => $email]);
            return;
        }
        unset($_SESSION['login']);
        $this->render('login', $status === 'expired' ? 'O código expirou. Entre novamente para receber outro.' : 'Muitas tentativas com o código. Entre novamente para receber outro.', 401);
    }

    // ------------------------------------------------------------------ primeiro acesso (convite)

    public function firstAccess(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        if (!$this->guardPost()) {
            return;
        }
        $username = strtolower($this->field('username', 40));
        $files = $this->app->authFiles();
        $invite = preg_match(AuthFiles::USERNAME, $username) ? $files->read('invites', $username) : null;
        if ($invite === null || ($invite['username'] ?? '') !== $username) {
            $this->rateLimitedFail();
            $this->render('first', 'Usuário ou código inválidos.', 401, ['username' => $username]);
            return;
        }
        $code = $invite['code'] ?? [];
        $status = $this->checkCode($code, $this->field('code', 20));
        $invite['code'] = $code;
        $files->write('invites', $username, $invite);
        if (is_int($status)) {
            $this->render('first', $this->wait($status), 429, ['username' => $username]);
            return;
        }
        if ($status !== 'ok') {
            $msg = match ($status) {
                'expired' => 'Este convite expirou. Peça um novo convite à Caseart.',
                'locked'  => 'Muitas tentativas com este código. Peça um novo convite à Caseart.',
                default   => $this->wrongCode($code),
            };
            $this->render('first', $msg, 401, ['username' => $username]);
            return;
        }
        $this->app->session()->regenerate();
        $_SESSION['login'] = ['step' => 'setpass', 'kind' => 'invite', 'u' => $username, 'until' => time() + self::SETPASS_TTL];
        $this->render('setpass', null, 200, ['username' => $username, 'first' => true]);
    }

    // ------------------------------------------------------------------ esqueci a senha

    public function forgot(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        if (!$this->guardPost()) {
            return;
        }
        $username = strtolower($this->field('username', 128)); // usuários são sempre minúsculos (convite)
        $limiter = $this->app->rateLimiter();
        $ipKey = 'reset-ip:' . Http::ip();
        $userKey = 'reset:' . strtolower($username);
        if ($limiter->tooMany($ipKey, 5, 3600) || $limiter->tooMany($userKey, 3, 3600)) {
            $this->render('forgot', 'Muitos pedidos de código. Tente novamente em uma hora.', 429, ['username' => $username]);
            return;
        }
        $limiter->hit($ipKey, 3600);
        $limiter->hit($userKey, 3600);

        $user = preg_match(AuthFiles::USERNAME, $username) ? $this->app->auth()->find($username) : null;
        $email = (string) ($user['email'] ?? '');
        if ($user !== null && $email !== '') {
            $code = OneTimeCode::generate();
            $this->app->authFiles()->write('resets', $username, ['username' => $username, 'code' => OneTimeCode::seal($code, self::RESET_CODE_TTL)]);
            if (!$this->mail($email, 'Redefinição de senha', $this->resetMail($user, $code))) {
                // Mesma resposta de sempre (uma mensagem diferente revelaria que o usuário existe).
                error_log("Login: e-mail de redefinição não enviado para o usuário {$username}");
            }
        }
        // Mesma resposta exista ou não o usuário (não revela quem está cadastrado).
        $_SESSION['login'] = ['step' => 'reset', 'u' => $username];
        $this->render('reset', null, 200, ['username' => $username]);
    }

    public function resetCode(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        if (!$this->guardPost()) {
            return;
        }
        $flow = $_SESSION['login'] ?? null;
        if (($flow['step'] ?? '') !== 'reset') {
            $this->render('forgot', 'Sessão expirada. Peça o código novamente.', 419);
            return;
        }
        $username = (string) $flow['u'];
        $files = $this->app->authFiles();
        $reset = preg_match(AuthFiles::USERNAME, $username) ? $files->read('resets', $username) : null;
        if ($reset === null) {
            $this->rateLimitedFail();
            $this->render('reset', 'Código incorreto.', 401, ['username' => $username]);
            return;
        }
        $code = $reset['code'] ?? [];
        $status = $this->checkCode($code, $this->field('code', 20));
        if ($status === 'ok') {
            $files->delete('resets', $username);
            $this->app->session()->regenerate();
            $_SESSION['login'] = ['step' => 'setpass', 'kind' => 'reset', 'u' => $username, 'until' => time() + self::SETPASS_TTL];
            $this->render('setpass', null, 200, ['username' => $username, 'first' => false]);
            return;
        }
        $reset['code'] = $code;
        $files->write('resets', $username, $reset);
        if (is_int($status)) {
            $this->render('reset', $this->wait($status), 429, ['username' => $username]);
            return;
        }
        if ($status === 'wrong') {
            $this->render('reset', $this->wrongCode($code), 401, ['username' => $username]);
            return;
        }
        $files->delete('resets', $username);
        unset($_SESSION['login']);
        $this->render('forgot', $status === 'expired' ? 'O código expirou. Peça um novo.' : 'Muitas tentativas com o código. Peça um novo.', 401, ['username' => $username]);
    }

    // ------------------------------------------------------------------ criar / redefinir a senha

    public function setPassword(): void
    {
        if ($this->phoneOnly()) {
            return;
        }
        if (!$this->guardPost()) {
            return;
        }
        $flow = $_SESSION['login'] ?? null;
        if (($flow['step'] ?? '') !== 'setpass' || (int) ($flow['until'] ?? 0) < time()) {
            unset($_SESSION['login']);
            $this->render('login', 'O tempo para criar a senha acabou. Comece de novo.', 419);
            return;
        }
        $username = (string) $flow['u'];
        $first = ($flow['kind'] ?? '') === 'invite';
        $password = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
        $confirm = is_string($_POST['password2'] ?? null) ? $_POST['password2'] : '';
        $error = match (true) {
            mb_strlen($password) < self::MIN_PASSWORD => 'A senha precisa ter pelo menos ' . self::MIN_PASSWORD . ' caracteres.',
            strlen($password) > 1024                => 'Senha longa demais.',
            strcasecmp($password, $username) === 0  => 'A senha não pode ser igual ao usuário.',
            !hash_equals($password, $confirm)       => 'As duas senhas não são iguais.',
            default                                 => null,
        };
        if ($error !== null) {
            $this->render('setpass', $error, 422, ['username' => $username, 'first' => $first]);
            return;
        }

        $auth = $this->app->auth();
        $files = $this->app->authFiles();
        if ($first) {
            $invite = $files->read('invites', $username);
            if ($invite === null) {
                unset($_SESSION['login']);
                $this->render('first', 'Este convite não vale mais. Peça um novo convite à Caseart.', 410);
                return;
            }
            $auth->setPassword($username, $password, [
                'role'      => $this->app->config['editor_role'],
                'name'      => (string) ($invite['name'] ?? ''),
                'email'     => (string) ($invite['email'] ?? ''),
                'activated' => date('c'),
                'devices'   => [],
            ]);
            $files->delete('invites', $username);
            // Convite novo depois de uma remoção: a remoção antiga não vale mais (senão apagaria o usuário no 1º login)
            $files->delete('revoke', $username);
        } else {
            if ($auth->find($username) === null) {
                unset($_SESSION['login']);
                $this->render('login', 'Usuário não encontrado.', 404);
                return;
            }
            $auth->setPassword($username, $password, ['passwordChanged' => date('c')]);
        }
        // O e-mail acabou de ser confirmado pelo código: este aparelho fica confiável
        // (senha redefinida: os outros aparelhos deixam de ser).
        $auth->trustDevice($username, only: !$first);
        // Senha criada: volta para a tela de login (entra com a senha nova; este aparelho já é confiável).
        $this->app->session()->regenerate();
        $_SESSION['login'] = ['step' => 'done', 'u' => $username, 'notice' => $first
            ? 'Senha criada. Entre com seu usuário e a nova senha.'
            : 'Senha alterada. Entre com seu usuário e a nova senha.'];
        Http::redirect('/login');
    }

    public function logout(): void
    {
        if ($this->isSameOriginPost()) {
            $this->app->session()->resume();
            if ($this->app->csrf()->verify($_POST['_csrf'] ?? null)) {
                $this->app->auth()->logout();
            }
        }
        Http::redirect('/');
    }

    // ------------------------------------------------------------------ apoio

    private function enter(string $username): void
    {
        $this->app->auth()->login($username);
        // Site novo (sem conteúdo salvo): primeiro o questionário de briefing; senão, direto para o site.
        Http::redirect($this->app->content()->isFresh() ? '/briefing' : '/');
    }

    /** Logado de verdade (o editor liberado do computador local não conta: o login continua acessível). */
    private function loggedIn(): bool
    {
        return isset($_SESSION['auth']) && $this->app->auth()->user() !== null; // user(): aplica acesso removido
    }

    /** Confere o código com limite por IP. @return 'ok'|'wrong'|'expired'|'locked'|int segundos de espera */
    private function checkCode(array &$sealed, string $input): string|int
    {
        $status = 'wrong';
        $result = $this->app->rateLimiter()->attempt('code:' . Http::ip(), self::CODE_LIMIT['max'], self::CODE_LIMIT['window'],
            function () use (&$sealed, $input, &$status): bool {
                $status = OneTimeCode::check($sealed, $input);
                return $status === 'ok';
            });
        return is_int($result) ? $result : $status;
    }

    /** Falha sem código para conferir (usuário sem convite): conta no mesmo limite. */
    private function rateLimitedFail(): void
    {
        $this->app->rateLimiter()->attempt('code:' . Http::ip(), self::CODE_LIMIT['max'], self::CODE_LIMIT['window'], static fn (): bool => false);
    }

    private function wrongCode(array $sealed): string
    {
        $left = max(0, OneTimeCode::MAX_TRIES - (int) ($sealed['tries'] ?? 0));
        return 'Código incorreto. ' . ($left === 1 ? 'Resta 1 tentativa.' : "Restam {$left} tentativas.");
    }

    private function wait(int $seconds): string
    {
        $minutes = (int) ceil($seconds / 60);
        return 'Muitas tentativas. Tente novamente em ' . ($minutes === 1 ? '1 minuto.' : "{$minutes} minutos.");
    }

    private function field(string $name, int $max): string
    {
        $v = $_POST[$name] ?? '';
        return is_string($v) && strlen($v) <= $max ? trim($v) : '';
    }

    private function guardPost(): bool
    {
        if (!$this->isSameOriginPost()) {
            Http::sendHtml('Solicitação de acesso recusada.', public: false, status: 403);
            return false;
        }
        $this->app->session()->start();
        if (!$this->app->csrf()->verify($_POST['_csrf'] ?? null)) {
            unset($_SESSION['login']);
            $this->render('login', 'Sessão expirada. Tente novamente.', 419);
            return false;
        }
        if ($this->loggedIn()) {
            Http::redirect('/');
            return false;
        }
        return true;
    }

    private function isSameOriginPost(): bool
    {
        $site = Http::header('Sec-Fetch-Site');
        return !in_array($site, ['cross-site', 'same-site'], true) && Http::sameOrigin();
    }

    private function domain(): string
    {
        $host = strtolower((string) preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
        return (string) preg_replace('/^www\./', '', (string) preg_replace('/[^a-z0-9.\-]/', '', $host));
    }

    private function mail(string $to, string $subject, string $body): bool
    {
        $domain = $this->domain();
        return (new SystemMail($this->app->mailSettings(), $domain))->send($to, $subject . ' — ' . $domain, $body);
    }

    private function deviceMail(array $user, string $code): string
    {
        $name = trim((string) ($user['name'] ?? ''));
        return ($name !== '' ? "Olá, {$name}.\n\n" : "Olá.\n\n")
            . "Seu código para entrar no painel de {$this->domain()} neste aparelho é:\n\n"
            . "    {$code}\n\n"
            . "Ele vale por 10 minutos. Depois de confirmado, este aparelho não pede o código por "
            . \App\Core\Auth::DEVICE_DAYS . " dias.\n\n"
            . "Se não foi você, ignore este e-mail e troque sua senha em https://{$this->domain()}/login/esqueci\n\n"
            . "— Caseart\n";
    }

    private function resetMail(array $user, string $code): string
    {
        $name = trim((string) ($user['name'] ?? ''));
        return ($name !== '' ? "Olá, {$name}.\n\n" : "Olá.\n\n")
            . "Recebemos um pedido para redefinir a senha do painel de {$this->domain()}.\n\n"
            . "Seu código é:\n\n    {$code}\n\n"
            . "Ele vale por 30 minutos. Se não foi você, ignore este e-mail: sua senha continua a mesma.\n\n"
            . "— Caseart\n";
    }

    public static function maskEmail(string $email): string
    {
        [$local, $host] = array_pad(explode('@', $email, 2), 2, '');
        if ($host === '') {
            return '';
        }
        return mb_substr($local, 0, 1) . str_repeat('•', max(2, min(6, mb_strlen($local) - 1))) . '@' . $host;
    }

    /** @param 'login'|'device'|'first'|'setpass'|'forgot'|'reset' $step */
    /** Smartphone (2026-12-17): o editor só abre no computador — no lugar do login, um aviso (sem formulário). */
    private function phoneOnly(): bool
    {
        if (!Http::isPhone()) {
            return false;
        }
        $this->render('phone');
        return true;
    }

    private function render(string $step, ?string $error = null, int $status = 200, array $vars = []): void
    {
        header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; "
            . "base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
        header('X-Frame-Options: DENY');
        header('Referrer-Policy: no-referrer');

        $html = $this->app->view()->render('pages/login', [
            'step'     => $step,
            'csrf'     => $this->app->csrf()->token(),
            'error'    => $error,
            'username' => (string) ($vars['username'] ?? ''),
            'email'    => (string) ($vars['email'] ?? ''),
            'first'    => (bool) ($vars['first'] ?? false),
            'notice'   => (string) ($vars['notice'] ?? ''),
        ]);
        Http::sendHtml($html, public: false, status: $status);
    }
}
