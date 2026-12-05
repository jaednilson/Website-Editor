<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\App;
use App\Core\Http;

final class AuthController
{
    public function __construct(private readonly App $app)
    {
    }

    public function showLogin(): void
    {
        $this->app->session()->resume();
        if ($this->app->auth()->user()) {
            Http::redirect('/');
            return;
        }
        $this->render();
    }

    public function login(): void
    {
        $this->app->session()->start();
        $limit = $this->app->config['login_rate_limit'];
        $limiter = $this->app->rateLimiter();
        $key = 'login:' . Http::ip();

        if (!$this->app->csrf()->verify($_POST['_csrf'] ?? null)) {
            $this->render('Sessão expirada. Tente novamente.', 419);
            return;
        }
        if ($limiter->tooMany($key, $limit['max'], $limit['window'])) {
            $this->render('Muitas tentativas. Aguarde alguns minutos.', 429);
            return;
        }

        $username = trim((string) ($_POST['username'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');

        if ($username === '' || $password === '' || !$this->app->auth()->attempt($username, $password)) {
            $limiter->hit($key, $limit['window']);
            $this->render('Usuário ou senha inválidos.', 401, $username);
            return;
        }

        $limiter->clear($key);
        // Site novo (sem conteúdo salvo): primeiro o questionário de briefing; senão, direto para o site.
        Http::redirect($this->app->content()->isFresh() ? '/briefing' : '/');
    }

    public function logout(): void
    {
        $this->app->session()->resume();
        if ($this->app->csrf()->verify($_POST['_csrf'] ?? null)) {
            $this->app->auth()->logout();
        }
        Http::redirect('/');
    }

    private function render(?string $error = null, int $status = 200, string $username = ''): void
    {
        $html = $this->app->view()->render('pages/login', [
            'csrf'     => $this->app->csrf()->token(),
            'error'    => $error,
            'username' => $username,
        ]);
        Http::sendHtml($html, public: false, status: $status);
    }
}
