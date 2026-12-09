<?php
declare(strict_types=1);

namespace App\Mail;

/**
 * E-mails do sistema enviados PELO SITE (código de aparelho novo, esqueci a senha):
 * SMTP da engrenagem › E-mail quando configurado; senão (ou se falhar), o envio padrão do servidor.
 */
final class SystemMail
{
    public function __construct(private readonly MailSettings $settings, private readonly string $domain)
    {
    }

    public function send(string $to, string $subject, string $body): bool
    {
        try {
            $smtp = $this->settings->credentials();
            if ($smtp !== null) {
                (new SmtpMailer($smtp))->send($to, $subject, $body);
                return true;
            }
        } catch (\RuntimeException $e) {
            error_log('SystemMail: SMTP failed — ' . $e->getMessage() . ' (trying mail())');
        }
        $from = 'no-reply@' . ($this->domain !== '' ? $this->domain : 'localhost');
        $headers = implode("\r\n", [
            'From: ' . mb_encode_mimeheader($this->domain !== '' ? $this->domain : 'Site', 'UTF-8', 'B') . ' <' . $from . '>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
        ]);
        try {
            return @mail($to, mb_encode_mimeheader(str_replace(["\r", "\n"], ' ', $subject), 'UTF-8', 'B'), $body, $headers, '-f ' . $from);
        } catch (\Throwable) {
            return false;
        }
    }
}
