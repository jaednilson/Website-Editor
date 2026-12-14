<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\App;
use App\Core\Http;
use App\Mail\SmtpMailer;

/**
 * Envio do formulário da página /contact.
 * Proteções: token assinado (sem sessão), checagem de origem, campo-isca (honeypot), limite por IP,
 * validação de todos os campos e cabeçalhos de e-mail sem quebra de linha (sem injeção).
 * O e-mail de destino vem do conteúdo salvo no editor (contact.form.recipient) e nunca aparece no HTML.
 * Cada mensagem também fica guardada em storage/messages/AAAA-MM.jsonl (fora do Git e do envio ao host).
 */
final class ContactController
{
    public const FORM = 'contact';
    private const MAX = ['name' => 80, 'email' => 120, 'phone' => 30, 'service' => 60, 'message' => 3000];
    private const RATE = ['max' => 5, 'window' => 3600]; // 5 envios por hora por IP

    public function __construct(private readonly App $app, private readonly PageController $pages)
    {
    }

    public function send(): void
    {
        $limiter = $this->app->rateLimiter();
        $key = 'contact:' . Http::ip();
        $content = $this->app->content()->get('contact');
        $form = $content['form'];

        // Popup do site (JavaScript): responde em JSON; sem JavaScript, página inteira.
        $json = str_contains((string) Http::header('Accept'), 'application/json');

        // Robôs: campo-isca preenchido → finge que deu certo e não envia nada.
        if (trim((string) ($_POST['website'] ?? '')) !== '') {
            $this->done($json, $form);
            return;
        }

        $values = [];
        foreach (self::MAX as $field => $max) {
            $raw = str_replace("\r", '', (string) ($_POST[$field] ?? ''));
            $values[$field] = $field === 'message'
                ? mb_substr(trim(preg_replace('/[^\P{C}\n\t]/u', '', $raw) ?? ''), 0, $max)
                : clean_line($raw, $max);
        }

        $errors = [];
        if (!$this->app->formToken()->verify(self::FORM, $_POST['_token'] ?? null) || !Http::sameOrigin()) {
            $errors['_form'] = 'Your session expired. Please send the form again.';
        } elseif ($limiter->tooMany($key, self::RATE['max'], self::RATE['window'])) {
            $errors['_form'] = 'Too many messages were sent from this connection. Please try again later or give us a call.';
        }
        if (mb_strlen($values['name']) < 2) {
            $errors['name'] = 'Please enter your name.';
        }
        if (filter_var($values['email'], FILTER_VALIDATE_EMAIL) === false) {
            $errors['email'] = 'Please enter a valid email address.';
        }
        if ($values['phone'] !== '' && !preg_match('/^[0-9+().\-\s]{7,30}$/', $values['phone'])) {
            $errors['phone'] = 'Please enter a valid phone number.';
        }
        if ($values['service'] !== '' && $form['services'] && !in_array($values['service'], $form['services'], true)) {
            $values['service'] = '';
        }
        if (mb_strlen($values['message']) < 10) {
            $errors['message'] = 'Please tell us a little about your project (at least 10 characters).';
        }
        // Captcha por último: só é gasto (uso único, mesmo IP) quando todo o resto está certo.
        if (!$errors && !$this->app->captcha()->consume($_POST['captcha'] ?? null, Http::ip())) {
            $errors['captcha'] = 'Please complete the puzzle before sending.';
        }

        if ($errors) {
            if (!isset($errors['_form'])) {
                $limiter->hit($key, self::RATE['window']);
            }
            if ($json) {
                Http::sendJson(['ok' => false, 'errors' => $errors, 'message' => $errors['_form'] ?? $errors['captcha'] ?? 'Please check the highlighted fields.'], 422);
                return;
            }
            $this->pages->contact(['status' => 'invalid', 'errors' => $errors, 'values' => $values], 422);
            return;
        }

        $limiter->hit($key, self::RATE['window']);
        $stored = $this->store($values);
        $sent = $form['recipient'] !== '' && $this->mail($form['recipient'], $values);
        // No computador de desenvolvimento não há servidor de e-mail: a mensagem guardada basta para testar.
        if (!$sent && !($stored && DeployController::available())) {
            error_log('Contact form: mail() failed' . ($form['recipient'] === '' ? ' (no recipient set)' : ''));
            if ($json) {
                Http::sendJson(['ok' => false, 'message' => $form['errorMessage']], 500);
                return;
            }
            $this->pages->contact(['status' => 'failed', 'errors' => [], 'values' => $values], 500);
            return;
        }
        $this->done($json, $form);
    }

    /** Enviado: o popup mostra a confirmação (JSON); sem JavaScript, volta para a página com o aviso. */
    private function done(bool $json, array $form): void
    {
        if ($json) {
            Http::sendJson(['ok' => true, 'title' => $form['labels']['sentTitle'], 'message' => $form['successMessage']]);
            return;
        }
        Http::redirect(\App\Content\PageRoutes::path($this->app->content()->get('contact')['hero'] ?? null, 'contact') . '?sent=1#contact-form');
    }

    private function mail(string $to, array $v): bool
    {
        $host = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')) ?? '');
        $host = preg_replace('/^www\./', '', preg_replace('/[^a-z0-9.\-]/', '', $host) ?? '') ?: 'localhost';
        $site = $this->app->config['site_name'];
        $subject = mb_encode_mimeheader('New message from the website — ' . $v['name'], 'UTF-8', 'B', "\r\n");
        $body = "New message sent from the contact form at {$host}/contact\n\n"
            . "Name: {$v['name']}\n"
            . "Email: {$v['email']}\n"
            . 'Phone: ' . ($v['phone'] !== '' ? $v['phone'] : '—') . "\n"
            . 'Service of interest: ' . ($v['service'] !== '' ? $v['service'] : '—') . "\n\n"
            . "Message:\n{$v['message']}\n";
        // Cabeçalhos só com valores validados (e-mail validado não tem quebra de linha).
        $headers = [
            'From'                      => mb_encode_mimeheader($site, 'UTF-8', 'B') . " <no-reply@{$host}>",
            'Reply-To'                  => $v['email'],
            'MIME-Version'              => '1.0',
            'Content-Type'              => 'text/plain; charset=UTF-8',
            'Content-Transfer-Encoding' => '8bit',
            'X-Mailer'                  => 'advcgroup-site',
        ];
        // SMTP configurado na engrenagem › E-mail: envio autenticado (chega melhor, não cai no spam).
        try {
            $smtp = $this->app->mailSettings()->credentials();
            if ($smtp !== null) {
                (new SmtpMailer($smtp))->send($to, 'New message from the website — ' . $v['name'], $body, $v['email']);
                return true;
            }
        } catch (\RuntimeException $e) {
            error_log('Contact form: SMTP failed — ' . $e->getMessage() . ' (trying mail())');
        }
        // Sem SMTP (ou se ele falhar): envio padrão do servidor.
        try {
            return @mail($to, $subject, $body, $headers, '-f no-reply@' . $host);
        } catch (\Throwable) {
            return false;
        }
    }

    /** Cópia de cada mensagem (se o e-mail falhar, nada se perde). */
    private function store(array $v): bool
    {
        $dir = $this->app->path('storage') . '/messages';
        if (!is_dir($dir) && !@mkdir($dir, 0770, true)) {
            return false;
        }
        $line = json_encode(['at' => date('c'), 'ip' => hash('sha256', Http::ip())] + $v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        return file_put_contents($dir . '/' . date('Y-m') . '.jsonl', $line . "\n", FILE_APPEND | LOCK_EX) !== false;
    }
}
