<?php
declare(strict_types=1);

namespace App\Mail;

/**
 * Cliente SMTP mínimo (sem bibliotecas): SSL direto (465) ou STARTTLS (587), AUTH LOGIN,
 * certificado do servidor sempre verificado. Mensagem em texto puro UTF-8 (base64).
 * Todo valor que vai em cabeçalho é limpo de quebras de linha (sem injeção de cabeçalhos).
 */
final class SmtpMailer
{
    private const TIMEOUT = 20;

    /** @var resource|null */
    private $fp = null;

    public function __construct(private readonly array $cfg)
    {
    }

    /** @throws \RuntimeException */
    public function send(string $to, string $subject, string $body, ?string $replyTo = null): void
    {
        foreach (array_filter([$to, $replyTo]) as $addr) {
            if (filter_var($addr, FILTER_VALIDATE_EMAIL) === false) {
                throw new \RuntimeException('Endereço de e-mail inválido: ' . $addr);
            }
        }
        $from = $this->cfg['user'];
        $domain = substr(strrchr($from, '@') ?: '@localhost', 1);
        $headers = [
            'Date'                      => date('r'),
            'Message-ID'                => '<' . bin2hex(random_bytes(12)) . '@' . $domain . '>',
            'From'                      => self::displayName($this->cfg['fromName']) . ' <' . $from . '>',
            'To'                        => '<' . $to . '>',
        ];
        if ($replyTo) {
            $headers['Reply-To'] = '<' . $replyTo . '>';
        }
        $headers += [
            'Subject'                   => self::encode($subject),
            'MIME-Version'              => '1.0',
            'Content-Type'              => 'text/plain; charset=UTF-8',
            'Content-Transfer-Encoding' => 'base64',
            'X-Mailer'                  => 'advcgroup-site',
        ];
        $message = '';
        foreach ($headers as $k => $v) {
            $message .= $k . ': ' . str_replace(["\r", "\n"], '', $v) . "\r\n";
        }
        $message .= "\r\n" . rtrim(chunk_split(base64_encode(str_replace("\r", '', $body)), 76, "\r\n"));

        try {
            $this->connect($domain);
            $this->cmd('MAIL FROM:<' . $from . '>', [250]);
            $this->cmd('RCPT TO:<' . $to . '>', [250, 251]);
            $this->cmd('DATA', [354]);
            // base64 não tem linha começando com "." — ainda assim, aplica a regra do SMTP
            $this->cmd(preg_replace('/^\./m', '..', $message) . "\r\n.", [250]);
            $this->cmd('QUIT', [221], false);
        } finally {
            $this->close();
        }
    }

    /** Só conecta e faz login (botão "Testar" sem enviar). @throws \RuntimeException */
    public function check(): void
    {
        try {
            $this->connect(substr(strrchr($this->cfg['user'], '@') ?: '@localhost', 1));
            $this->cmd('QUIT', [221], false);
        } finally {
            $this->close();
        }
    }

    private function connect(string $ehlo): void
    {
        $host = $this->cfg['host'];
        $ssl = $this->cfg['security'] === 'ssl';
        $ctx = stream_context_create(['ssl' => [
            'verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $host, 'SNI_enabled' => true,
        ]]);
        $fp = @stream_socket_client(($ssl ? 'ssl://' : 'tcp://') . $host . ':' . $this->cfg['port'], $errno, $errstr, self::TIMEOUT, STREAM_CLIENT_CONNECT, $ctx);
        if (!$fp) {
            $why = self::utf8(trim((string) $errstr));
            $cert = str_contains(strtolower((string) (error_get_last()['message'] ?? '')), 'certificate');
            throw new \RuntimeException('Não foi possível conectar a ' . $host . ':' . $this->cfg['port']
                . ($cert ? ' (certificado SSL do servidor não confere).' : ($why !== '' ? " ({$why})." : '.')));
        }
        $this->fp = $fp;
        stream_set_timeout($fp, self::TIMEOUT);
        $this->read([220]);
        $this->cmd('EHLO ' . $ehlo, [250]);
        if (!$ssl) {
            $this->cmd('STARTTLS', [220]);
            if (!@stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)) {
                throw new \RuntimeException('O servidor não aceitou a conexão segura (TLS).');
            }
            $this->cmd('EHLO ' . $ehlo, [250]);
        }
        $this->cmd('AUTH LOGIN', [334]);
        $this->cmd(base64_encode($this->cfg['user']), [334], true, true);
        try {
            $this->cmd(base64_encode($this->cfg['password']), [235], true, true);
        } catch (\RuntimeException) {
            throw new \RuntimeException('Usuário ou senha do e-mail recusados pelo servidor SMTP.');
        }
    }

    /** @param int[] $expect */
    private function cmd(string $line, array $expect, bool $strict = true, bool $secret = false): string
    {
        if (fwrite($this->fp, $line . "\r\n") === false) {
            throw new \RuntimeException('A conexão com o servidor de e-mail caiu.');
        }
        return $this->read($strict ? $expect : [], $secret ? '(login)' : strtok($line, "\r\n"));
    }

    /** @param int[] $expect */
    private function read(array $expect, string $after = 'conexão'): string
    {
        $reply = '';
        while (($line = fgets($this->fp, 1024)) !== false) {
            $reply .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') {
                break;
            }
        }
        $code = (int) substr($reply, 0, 3);
        if ($expect && !in_array($code, $expect, true)) {
            $meta = stream_get_meta_data($this->fp);
            $msg = $meta['timed_out'] ? 'tempo esgotado' : self::utf8(trim(preg_replace('/\s+/', ' ', $reply) ?? ''));
            throw new \RuntimeException('O servidor de e-mail recusou (' . mb_substr($after, 0, 20) . '): ' . mb_substr($msg !== '' ? $msg : 'sem resposta', 0, 200));
        }
        return $reply;
    }

    private function close(): void
    {
        if ($this->fp) {
            @fclose($this->fp);
            $this->fp = null;
        }
    }

    /** Nome do remetente: "entre aspas" (ponto e parênteses são especiais no e-mail) ou codificado se tiver acento. */
    private static function displayName(string $name): string
    {
        $name = str_replace(["\r", "\n"], ' ', $name);
        return preg_match('/[^\x20-\x7E]/', $name)
            ? mb_encode_mimeheader($name, 'UTF-8', 'B', "\r\n")
            : '"' . addcslashes($name, '"\\') . '"';
    }

    /** Mensagens do sistema/servidor podem vir em outra codificação (ex.: Windows): sempre UTF-8 válido. */
    private static function utf8(string $text): string
    {
        return mb_check_encoding($text, 'UTF-8') ? $text : mb_convert_encoding($text, 'UTF-8', 'Windows-1252');
    }

    private static function encode(string $text): string
    {
        $text = str_replace(["\r", "\n"], ' ', $text);
        return preg_match('/[^\x20-\x7E]/', $text) ? mb_encode_mimeheader($text, 'UTF-8', 'B', "\r\n") : $text;
    }
}
