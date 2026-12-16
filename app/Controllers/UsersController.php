<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Auth\AuthFiles;
use App\Auth\OneTimeCode;
use App\Core\App;
use App\Core\Http;
use App\Deploy\CpanelClient;
use App\Deploy\DeployConfig;
use App\Deploy\Deployer;
use App\Local\SyncStore;
use App\Mail\MailSettings;
use App\Mail\SmtpMailer;

/**
 * Projeto Update › Usuários (SÓ no computador local; no site publicado as rotas respondem 404).
 *
 *  - Cadastro mestre: OneDrive\Caseart Sync\Webdev\Data\usuarios-sites.json, criptografado com a
 *    chave universal do Caseart Documents (SyncStore). Guarda nome, e-mail, usuário, domínio, situação.
 *  - Convite: código de 6 dígitos (48 h) → só o hash vai para o servidor, pela API do cPanel
 *    (storage/auth/invites/<id>.json); o código vai por e-mail ao usuário, pelo e-mail de envio da
 *    Caseart (Webdev\Data\email-envio.json, também criptografado).
 *  - Remover: storage/auth/revoke/<id>.json no servidor (o site apaga o usuário no próximo acesso dele).
 * Ações no servidor exigem a senha de upload (a mesma do Deploy).
 */
final class UsersController
{
    private const REGISTRY = 'usuarios-sites';
    private const MAIL = 'email-envio';
    private const INVITE_TTL = 48 * 3600;

    public function __construct(private readonly App $app)
    {
    }

    /** Lista do domínio deste projeto + e-mail de envio. Com a senha de upload, confere a situação no servidor. */
    public function status(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $domain = $this->domain();
        $out = ['domain' => $domain, 'key' => ['ok' => true, 'message' => ''], 'users' => [], 'mail' => self::mailPublic(null)];
        try {
            $store = SyncStore::webdev();
        } catch (\RuntimeException $e) {
            Http::sendJson(['key' => ['ok' => false, 'message' => $e->getMessage()]] + $out);
            return;
        }
        try {
            $registry = $this->registry($store);
            $out['mail'] = self::mailPublic($store->read(self::MAIL));
            $password = (string) ($b['password'] ?? '');
            if ($password !== '' && $domain !== '') {
                [$api, $site] = $this->server($password);
                $pending = $api->listNames($site . '/storage/auth/invites');
                $changed = false;
                foreach ($registry['usuarios'] as &$u) {
                    if ($u['dominio'] === $domain && $u['situacao'] === 'convidado' && !in_array(AuthFiles::id($u['usuario']) . '.json', $pending, true)) {
                        $u['situacao'] = 'ativo';
                        $u['ativadoEm'] ??= date('c');
                        $changed = true;
                    }
                }
                unset($u);
                if ($changed) {
                    $store->write(self::REGISTRY, $registry);
                }
                $out['checked'] = date('c');
            }
            $out['users'] = array_values(array_filter($registry['usuarios'], static fn ($u) => $u['dominio'] === $domain));
            Http::sendJson($out);
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()] + $out, 422);
        }
    }

    /** Cadastra (ou atualiza) e envia o convite. Reenviar = mesmo usuário: código novo, o anterior deixa de valer. */
    public function invite(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $this->attempt(function () use ($b): array {
            $domain = $this->domain();
            if ($domain === '') {
                throw new \RuntimeException('Informe o domínio do projeto em Conexão e salve antes de cadastrar usuários.');
            }
            $in = (array) ($b['user'] ?? []);
            $store = SyncStore::webdev();
            $registry = $this->registry($store);
            $resend = strtolower(trim((string) ($in['usuario'] ?? '')));
            if ($resend !== '') {
                // Reenviar: usuário já cadastrado neste site (o usuário nunca muda).
                $row = null;
                foreach ($registry['usuarios'] as $u) {
                    if ($u['dominio'] === $domain && $u['usuario'] === $resend) {
                        $row = $u;
                    }
                }
                if ($row === null) {
                    throw new \RuntimeException("Usuário {$resend} não encontrado no cadastro deste site.");
                }
                [$name, $email, $username] = [(string) $row['nome'], (string) $row['email'], $resend];
            } else {
                // Novo: usuário = nome.sobrenome (1ª palavra do nome + última do sobrenome, sem acentos);
                // repetido neste site → nome.sobrenome2, 3...
                $first = trim(preg_replace('/\s+/u', ' ', (string) ($in['nome'] ?? '')) ?? '');
                $last = trim(preg_replace('/\s+/u', ' ', (string) ($in['sobrenome'] ?? '')) ?? '');
                $email = strtolower(trim((string) ($in['email'] ?? '')));
                if ($first === '' || mb_strlen($first) > 80) {
                    throw new \RuntimeException('Informe o nome (até 80 caracteres).');
                }
                if ($last === '' || mb_strlen($last) > 80) {
                    throw new \RuntimeException('Informe o sobrenome (até 80 caracteres).');
                }
                if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
                    throw new \RuntimeException('E-mail inválido.');
                }
                $name = $first . ' ' . $last;
                $taken = array_map(static fn ($u) => $u['usuario'], array_filter($registry['usuarios'], static fn ($u) => $u['dominio'] === $domain));
                $username = self::makeUsername($first, $last, $taken);
            }
            if (!preg_match(AuthFiles::USERNAME, $username)) {
                throw new \RuntimeException('Não foi possível montar o usuário a partir do nome e sobrenome (use letras).');
            }

            $smtp = $store->read(self::MAIL);
            if (!is_array($smtp) || ($smtp['password'] ?? '') === '') {
                throw new \RuntimeException('Configure o e-mail de envio da Caseart (abaixo) antes de enviar convites.');
            }
            [$api, $site] = $this->server((string) ($b['password'] ?? ''));

            $code = OneTimeCode::generate();
            $dir = $site . '/storage/auth/invites';
            $api->ensureDir($dir);
            // Reconvite depois de "Remover": tira a remoção pendente, senão o site apagaria o usuário novo no 1º login
            $revokeDir = $site . '/storage/auth/revoke';
            if (in_array(AuthFiles::id($username) . '.json', $api->listNames($revokeDir), true)) {
                $api->fileop('unlink', $revokeDir . '/' . AuthFiles::id($username) . '.json');
            }
            $api->saveFile($dir, AuthFiles::id($username) . '.json', json_encode([
                'username' => $username,
                'name'     => $name,
                'email'    => $email,
                'created'  => date('c'),
                'code'     => OneTimeCode::seal($code, self::INVITE_TTL),
            ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

            // Cadastro mestre: grava ANTES do e-mail (se o e-mail falhar, dá para reenviar).
            $now = date('c');
            $found = false;
            foreach ($registry['usuarios'] as &$u) {
                if ($u['dominio'] === $domain && $u['usuario'] === $username) {
                    $u = array_replace($u, ['nome' => $name, 'email' => $email, 'situacao' => 'convidado', 'conviteEm' => $now,
                        'conviteVence' => date('c', time() + self::INVITE_TTL), 'atualizadoEm' => $now]);
                    unset($u['ativadoEm']);
                    $found = true;
                }
            }
            unset($u);
            if (!$found) {
                $registry['usuarios'][] = ['id' => bin2hex(random_bytes(8)), 'dominio' => $domain, 'usuario' => $username, 'nome' => $name,
                    'email' => $email, 'funcao' => 'master', 'situacao' => 'convidado', 'criadoEm' => $now, 'conviteEm' => $now,
                    'conviteVence' => date('c', time() + self::INVITE_TTL), 'atualizadoEm' => $now];
            }
            $store->write(self::REGISTRY, $registry);

            try {
                (new SmtpMailer($smtp))->send($email, "Seu acesso ao painel de {$domain}", $this->inviteMail($name, $username, $code, $domain));
            } catch (\RuntimeException $e) {
                throw new \RuntimeException('Convite gravado no servidor, mas o e-mail não foi enviado: ' . $e->getMessage() . ' Corrija o e-mail de envio e clique em Reenviar.');
            }
            return ['message' => "Convite enviado para {$email} (usuário: {$username}). O código vale por 48 horas.",
                'users' => array_values(array_filter($registry['usuarios'], static fn ($u) => $u['dominio'] === $domain))];
        });
    }

    /** Remove o acesso: o site apaga o usuário no próximo pedido dele (ou no próximo login). */
    public function remove(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $this->attempt(function () use ($b): array {
            $domain = $this->domain();
            $username = strtolower(trim((string) ($b['usuario'] ?? '')));
            if (!preg_match(AuthFiles::USERNAME, $username)) {
                throw new \RuntimeException('Usuário inválido.');
            }
            $store = SyncStore::webdev();
            [$api, $site] = $this->server((string) ($b['password'] ?? ''));
            $id = AuthFiles::id($username) . '.json';
            $api->ensureDir($site . '/storage/auth/revoke');
            $api->saveFile($site . '/storage/auth/revoke', $id, json_encode(['username' => $username, 'at' => date('c')]));
            if (in_array($id, $api->listNames($site . '/storage/auth/invites'), true)) {
                $api->fileop('unlink', $site . '/storage/auth/invites/' . $id);
            }
            $registry = $this->registry($store);
            $registry['usuarios'] = array_values(array_filter($registry['usuarios'],
                static fn ($u) => !($u['dominio'] === $domain && $u['usuario'] === $username)));
            $store->write(self::REGISTRY, $registry);
            return ['message' => "Acesso de {$username} removido.",
                'users' => array_values(array_filter($registry['usuarios'], static fn ($u) => $u['dominio'] === $domain))];
        });
    }

    /** E-mail de envio da Caseart (convites). Senha em branco mantém a salva. */
    public function saveMail(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $this->attempt(function () use ($b): array {
            $store = SyncStore::webdev();
            $cfg = MailSettings::validate((array) ($b['config'] ?? []));
            $old = $store->read(self::MAIL);
            $password = (string) ($b['password'] ?? '');
            if ($password === '') {
                $password = is_array($old) ? (string) ($old['password'] ?? '') : '';
            }
            if ($password === '' || strlen($password) > 256 || preg_match('/[\r\n\0]/', $password)) {
                throw new \RuntimeException('Informe a senha da conta de e-mail.');
            }
            $store->write(self::MAIL, $cfg + ['password' => $password, 'savedAt' => date('c')]);
            return ['message' => 'E-mail de envio salvo (criptografado no OneDrive).', 'mail' => self::mailPublic($store->read(self::MAIL))];
        });
    }

    /** Teste: envia um e-mail para a própria conta de envio. */
    public function testMail(): void
    {
        if (!$this->guard()) {
            return;
        }
        $this->attempt(function (): array {
            $smtp = SyncStore::webdev()->read(self::MAIL);
            if (!is_array($smtp) || ($smtp['password'] ?? '') === '') {
                throw new \RuntimeException('Salve o e-mail de envio antes de testar.');
            }
            (new SmtpMailer($smtp))->send($smtp['user'], 'Teste do e-mail de convites — Caseart',
                "Este é um teste do e-mail que envia os convites de acesso aos painéis dos sites.\n\nSe ele chegou, os convites estão prontos para sair.\n");
            return ['message' => "E-mail de teste enviado para {$smtp['user']}. Confira a caixa de entrada (e o spam)."];
        });
    }

    // ------------------------------------------------------------------ apoio

    /**
     * nome.sobrenome: 1ª palavra do nome + última do sobrenome, minúsculas e sem acentos.
     * Já usado neste site → nome.sobrenome2, nome.sobrenome3... (mesma regra do UsersPanel.jsx).
     * @param list<string> $taken
     */
    public static function makeUsername(string $first, string $last, array $taken): string
    {
        $words = static fn (string $s): array => array_values(array_filter(array_map([self::class, 'slug'], preg_split('/[\s\-]+/u', $s) ?: [])));
        $a = $words($first)[0] ?? '';
        $b = array_slice($words($last), -1)[0] ?? '';
        if ($a === '' || $b === '') {
            return '';
        }
        $base = substr($a . '.' . $b, 0, 37);
        $username = $base;
        for ($n = 2; in_array($username, $taken, true); $n++) {
            $username = $base . $n;
        }
        return $username;
    }

    private static function slug(string $s): string
    {
        $s = mb_strtolower($s, 'UTF-8');
        if (class_exists(\Normalizer::class)) {
            $s = (string) preg_replace('/\p{Mn}+/u', '', (string) \Normalizer::normalize($s, \Normalizer::FORM_D));
        }
        $s = strtr($s, [
            'à' => 'a', 'á' => 'a', 'â' => 'a', 'ã' => 'a', 'ä' => 'a', 'å' => 'a', 'æ' => 'ae', 'ç' => 'c',
            'è' => 'e', 'é' => 'e', 'ê' => 'e', 'ë' => 'e', 'ì' => 'i', 'í' => 'i', 'î' => 'i', 'ï' => 'i',
            'ñ' => 'n', 'ò' => 'o', 'ó' => 'o', 'ô' => 'o', 'õ' => 'o', 'ö' => 'o', 'ø' => 'o', 'œ' => 'oe',
            'ù' => 'u', 'ú' => 'u', 'û' => 'u', 'ü' => 'u', 'ý' => 'y', 'ÿ' => 'y', 'ß' => 'ss',
        ]);
        return (string) preg_replace('/[^a-z0-9]+/', '', $s);
    }

    private function inviteMail(string $name, string $username, string $code, string $domain): string
    {
        return "Olá, {$name}.\n\n"
            . "A Caseart criou o seu acesso ao painel do site {$domain}.\n\n"
            . "1. Acesse: https://{$domain}/login/primeiro-acesso\n"
            . "2. Usuário: {$username}\n"
            . "3. Código: {$code}\n"
            . "4. Crie a sua senha (pelo menos 10 caracteres).\n\n"
            . "O código vale por 48 horas e só pode ser usado uma vez. Depois disso, entre sempre por https://{$domain}/login\n\n"
            . "Por segurança, ao entrar por um aparelho novo o site pede um código enviado para este e-mail.\n\n"
            . "Se você não esperava este convite, ignore este e-mail.\n\n"
            . "— Caseart\n";
    }

    private function registry(SyncStore $store): array
    {
        $data = $store->read(self::REGISTRY, ['v' => 1, 'usuarios' => []]);
        $data = is_array($data) ? $data : [];
        $data['usuarios'] = array_values(array_filter((array) ($data['usuarios'] ?? []), 'is_array'));
        return ['v' => 1] + $data;
    }

    private static function mailPublic(?array $raw): array
    {
        $raw = is_array($raw) ? $raw : [];
        $base = MailSettings::defaults('caseart.com.br');
        $base['fromName'] = 'Caseart';
        return array_replace($base, array_intersect_key($raw, $base)) + ['passwordSaved' => ($raw['password'] ?? '') !== '', 'savedAt' => $raw['savedAt'] ?? null];
    }

    private function deployConfig(): DeployConfig
    {
        return new DeployConfig($this->app->path('storage') . '/deploy/config.json');
    }

    private function domain(): string
    {
        return (string) ($this->deployConfig()->load()['domain'] ?? '');
    }

    /** API do cPanel + pasta do site no servidor (o site precisa já ter sido publicado). @return array{0: CpanelClient, 1: string} */
    private function server(string $password): array
    {
        if ($password === '') {
            throw new \RuntimeException('Informe a senha de upload.');
        }
        $cfg = $this->deployConfig()->unlock($password);
        $where = (new Deployer(dirname($this->app->path('public')), $this->app->path('storage'), $this->app->path('uploads'), $this->app->path('storage') . '/deploy/tmp'))->inspect($cfg);
        if ($where['first']) {
            throw new \RuntimeException('O site ainda não foi publicado neste domínio: faça o primeiro Deploy antes de cadastrar usuários.');
        }
        return [new CpanelClient($cfg['host'], $cfg['port'], $cfg['user'], $cfg['token']), $where['siteDir']];
    }

    private function attempt(\Closure $fn): void
    {
        try {
            Http::sendJson($fn());
        } catch (\RuntimeException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    private function guard(): bool
    {
        if (!DeployController::available()) {
            Http::sendJson(['message' => 'Não disponível.'], 404);
            return false;
        }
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
