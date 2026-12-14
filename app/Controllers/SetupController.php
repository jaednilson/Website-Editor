<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Content\ValidationException;
use App\Core\App;
use App\Core\Http;
use App\Deploy\DeployConfig;
use App\Deploy\Deployer;
use App\Mail\SmtpMailer;

/**
 * Configuração do projeto (/setup) — instalação nova e ajustes depois, sem reinstalar.
 * Só no computador local (npm run dev): no site publicado as rotas respondem 404.
 * Passos: 1 Projeto (nome, domínio, idioma, porta) · 2 E-mails (quem recebe o formulário + SMTP)
 *         3 Subir projeto (cPanel) · 4 Concluir.
 * Reaproveita as mesmas classes do editor: MailSettings, DeployConfig, Deployer::inspect, SmtpMailer.
 * Segredos (senha do e-mail, token do cPanel) são criptografados como no editor e nunca voltam ao navegador.
 */
final class SetupController
{
    public function __construct(private readonly App $app, private readonly PageController $pages)
    {
    }

    public function show(): void
    {
        if (!$this->app->isLocalDev()) {
            $this->pages->notFound();
            return;
        }
        $html = $this->app->view()->render('pages/setup', [
            'csrf'    => $this->app->csrf()->token(),
            'state'   => $this->state(),
            'version' => $this->app->version(),
        ]);
        Http::sendHtml($html, false);
    }

    /** Passo 1: Projeto. */
    public function project(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $existed = $this->app->project()->exists();
        $before = $this->app->project()->load();
        [$cfg, $errors] = $this->app->project()->save((array) ($b['project'] ?? []));
        if ($errors) {
            Http::sendJson(['message' => 'Confira os campos destacados.', 'errors' => $errors], 422);
            return;
        }
        $this->deployConfig()->setDomain($cfg['domain']); // a conexão do "Subir projeto" segue o domínio do projeto
        $note = $existed && (int) $before['port'] !== $cfg['port']
            ? ' A nova porta vale na próxima vez que você abrir o npm run dev.' : '';
        Http::sendJson(['state' => $this->state(), 'message' => 'Projeto salvo.' . $note]);
    }

    /** Passo 2: E-mails. Destinatário do formulário (conteúdo da página de contato) + SMTP (opcional). */
    public function mail(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            $recipient = strtolower(trim((string) ($b['recipient'] ?? '')));
            if ($recipient !== '' && filter_var($recipient, FILTER_VALIDATE_EMAIL) === false) {
                throw new \RuntimeException('E-mail que recebe as mensagens inválido.');
            }
            $smtp = (array) ($b['smtp'] ?? []);
            $password = (string) ($b['password'] ?? '');
            $useSmtp = trim((string) ($smtp['host'] ?? '')) !== '';
            if ($useSmtp) {
                \App\Mail\MailSettings::validate($smtp); // valida antes de gravar qualquer coisa
            }
            if ($recipient !== $this->recipient()) {
                $contact = $this->app->content()->get('contact');
                $contact['form']['recipient'] = $recipient;
                $this->app->content()->saveMany(['contact' => $contact], 'setup');
            }
            if ($useSmtp) {
                $this->app->mailSettings()->save($smtp, $password);
            }
            Http::sendJson(['state' => $this->state(), 'message' => 'E-mails salvos.']);
        } catch (ValidationException $e) {
            Http::sendJson(['message' => 'Não foi possível salvar o e-mail que recebe as mensagens: ' . implode(' ', $e->errors['contact'] ?? $e->errors)], 422);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    /** Envia um e-mail de teste com o SMTP salvo para quem recebe o formulário. */
    public function mailTest(): void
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
        try {
            $cfg = $this->app->mailSettings()->credentials();
            $to = $this->recipient();
            if ($cfg === null) {
                throw new \RuntimeException('Salve o SMTP (com a senha) antes de testar.');
            }
            if ($to === '') {
                throw new \RuntimeException('Salve o e-mail que recebe as mensagens antes de testar.');
            }
            $domain = $this->app->project()->load()['domain'];
            (new SmtpMailer($cfg))->send($to, 'Teste de envio do site — ' . $domain,
                "Este é um e-mail de teste enviado pela Configuração do projeto ({$domain}).\n\n"
                . "Se ele chegou, o formulário de contato está pronto para enviar mensagens para este endereço.\n\n"
                . "Servidor: {$cfg['host']}:{$cfg['port']} ({$cfg['security']})\nConta que envia: {$cfg['user']}\n");
            Http::sendJson(['message' => "E-mail de teste enviado para {$to}. Confira a caixa de entrada (e o spam)."]);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    /** Passo 3: Subir projeto (cPanel). O domínio é sempre o do projeto. */
    public function deploy(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $in = ['domain' => $this->app->project()->load()['domain']] + (array) ($b['deploy'] ?? []);
        try {
            $this->deployConfig()->save($in, trim((string) ($b['token'] ?? '')), (string) ($b['password'] ?? ''));
            Http::sendJson(['state' => $this->state(), 'message' => 'Conexão do Subir projeto salva.']);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    /** Testar conexão: só leitura no cPanel (onde o domínio aponta). */
    public function deployTest(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        try {
            $cfg = $this->deployConfig()->unlock((string) ($b['password'] ?? ''));
            $deployer = new Deployer(dirname($this->app->path('public')), $this->app->path('storage'),
                $this->app->path('uploads'), $this->app->path('storage') . '/deploy/tmp');
            Http::sendJson(['result' => $deployer->inspect($cfg), 'message' => 'Conexão com o cPanel funcionando.']);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    /** Estado público (sem senhas nem token). */
    private function state(): array
    {
        $p = $this->app->project();
        $deploy = $this->deployConfig()->load();
        $project = $p->load();
        if (!$p->exists() && $project['domain'] === '') {
            $project['domain'] = (string) $deploy['domain']; // sugestão: domínio do Subir projeto, se já existir
        }
        return [
            'configured' => $p->exists(),
            'project'    => $project,
            'recipient'  => $this->recipient(),
            'mail'       => $this->app->mailSettings()->load($project['domain'] ?: 'seudominio.com'),
            'deploy'     => array_diff_key($deploy, ['domain' => 1]),
        ];
    }

    private function recipient(): string
    {
        return (string) ($this->app->content()->get('contact')['form']['recipient'] ?? '');
    }

    private function deployConfig(): DeployConfig
    {
        return new DeployConfig($this->app->path('storage') . '/deploy/config.json');
    }

    private function guard(): bool
    {
        if (!$this->app->isLocalDev()) {
            Http::sendJson(['message' => 'Não disponível.'], 404);
            return false;
        }
        $this->app->session()->resume();
        if (!Http::sameOrigin() || !$this->app->csrf()->verify(Http::header('X-CSRF-Token'))) {
            Http::sendJson(['message' => 'Token de segurança inválido. Recarregue a página.'], 419);
            return false;
        }
        return true;
    }
}
