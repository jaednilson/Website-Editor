<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\App;
use App\Core\Http;
use App\Deploy\DeployConfig;
use App\Mail\MailSettings;
use App\Mail\SmtpMailer;

/**
 * Engrenagem › E-mail (SMTP). Só usuário do editor + token CSRF.
 * A senha nunca volta ao navegador; o teste envia um e-mail para quem recebe o formulário de contato.
 */
final class MailController
{
    public function __construct(private readonly App $app)
    {
    }

    public function status(): void
    {
        if ($this->guard()) {
            Http::sendJson($this->state());
        }
    }

    public function save(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            $this->app->mailSettings()->save((array) ($b['config'] ?? []), (string) ($b['password'] ?? ''));
            Http::sendJson($this->state() + ['message' => 'Configuração de e-mail salva.']);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    public function clear(): void
    {
        if ($this->guard()) {
            $this->app->mailSettings()->clear();
            Http::sendJson($this->state() + ['message' => 'Configuração de e-mail removida.']);
        }
    }

    /** Envia um e-mail de teste com a configuração SALVA para o destinatário do formulário. */
    public function test(): void
    {
        if (!$this->guard()) {
            return;
        }
        $limiter = $this->app->rateLimiter();
        if ($limiter->tooMany('mail-test', 10, 600)) {
            Http::sendJson(['message' => 'Muitos testes seguidos. Aguarde alguns minutos.'], 429);
            return;
        }
        $limiter->hit('mail-test', 600);
        $to = $this->recipient();
        try {
            $cfg = $this->app->mailSettings()->credentials();
            if ($cfg === null) {
                throw new \RuntimeException('Salve a configuração (com a senha) antes de testar.');
            }
            if ($to === '') {
                throw new \RuntimeException('Informe o e-mail que recebe as mensagens em Contact › Formulário.');
            }
            (new SmtpMailer($cfg))->send($to, 'Teste de envio do site — ' . $this->domain(),
                "Este é um e-mail de teste enviado pelo editor do site " . $this->domain() . ".\n\n"
                . "Se ele chegou, o formulário de contato está pronto para enviar mensagens para este endereço.\n\n"
                . "Servidor: {$cfg['host']}:{$cfg['port']} ({$cfg['security']})\nConta que envia: {$cfg['user']}\n");
            Http::sendJson(['message' => "E-mail de teste enviado para {$to}. Confira a caixa de entrada (e o spam)."]);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    private function state(): array
    {
        return ['config' => $this->app->mailSettings()->load($this->domain()), 'recipient' => $this->recipient()];
    }

    private function recipient(): string
    {
        return (string) ($this->app->content()->get('contact')['form']['recipient'] ?? '');
    }

    /** Domínio do site: o do endereço acessado; no computador local, o do "Subir projeto". */
    public function domain(): string
    {
        $host = strtolower((string) preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
        $host = (string) preg_replace('/^www\./', '', (string) preg_replace('/[^a-z0-9.\-\[\]:]/', '', $host));
        if ($host === '' || in_array($host, ['127.0.0.1', 'localhost', '[::1]'], true)) {
            $project = $this->app->project()->load()['domain']; // Configuração do projeto (/setup)
            if ($project !== '') {
                return $project;
            }
            $file = $this->app->path('storage') . '/deploy/config.json';
            $cfg = is_file($file) ? (new DeployConfig($file))->load() : [];
            return (string) ($cfg['domain'] ?? '');
        }
        return $host;
    }

    private function guard(): bool
    {
        $this->app->session()->resume();
        if (!$this->app->auth()->canEdit()) {
            Http::sendJson(['message' => 'Sessão expirada. Faça login novamente.'], 401);
            return false;
        }
        if (!$this->app->csrf()->verify(Http::header('X-CSRF-Token'))) {
            Http::sendJson(['message' => 'Token de segurança inválido. Recarregue a página.'], 419);
            return false;
        }
        return true;
    }
}
