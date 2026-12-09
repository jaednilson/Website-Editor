<?php
declare(strict_types=1);

namespace App\Deploy;

/**
 * Cliente mínimo da API do cPanel (HTTPS, autenticação por token: "Authorization: cpanel usuário:token").
 *  UAPI   /execute/<Módulo>/<função>
 *  API 2  /json-api/cpanel (Fileman::fileop: copy, extract, unlink — usado pelo próprio File Manager)
 * Só fala com o servidor informado; certificado SSL sempre verificado.
 */
final class CpanelClient
{
    public function __construct(
        private readonly string $host,
        private readonly int $port,
        private readonly string $user,
        private readonly string $token,
    ) {
    }

    private function base(): string
    {
        // http só para um cPanel simulado na própria máquina (testes); qualquer servidor real usa HTTPS.
        $scheme = in_array($this->host, ['127.0.0.1', 'localhost'], true) ? 'http' : 'https';
        return "{$scheme}://{$this->host}:{$this->port}";
    }

    /** @throws \RuntimeException */
    public function uapi(string $module, string $func, array $params = []): mixed
    {
        $res = $this->request('/execute/' . $module . '/' . $func . '?' . http_build_query($params));
        if (!is_array($res) || ($res['status'] ?? 0) !== 1) {
            $err = is_array($res) ? implode(' ', (array) ($res['errors'] ?? [])) : '';
            throw new \RuntimeException("cPanel ({$module}::{$func}): " . ($err ?: 'resposta inesperada.'));
        }
        return $res['data'] ?? null;
    }

    /** Operação de arquivo (como no File Manager). @throws \RuntimeException */
    public function fileop(string $op, string $source, string $dest = '', string $metadata = ''): void
    {
        $this->api2('fileop', ['op' => $op, 'sourcefiles' => $source, 'destfiles' => $dest, 'metadata' => $metadata, 'doubledecode' => 0], $op);
    }

    /** Cria a pasta <path>/<name>. @throws \RuntimeException */
    public function mkdir(string $path, string $name): void
    {
        $this->api2('mkdir', ['path' => $path, 'name' => $name], 'criar pasta');
    }

    /** Fileman via API 2. @throws \RuntimeException */
    private function api2(string $func, array $params, string $what): void
    {
        $query = http_build_query([
            'cpanel_jsonapi_user'       => $this->user,
            'cpanel_jsonapi_apiversion' => 2,
            'cpanel_jsonapi_module'     => 'Fileman',
            'cpanel_jsonapi_func'       => $func,
        ] + $params);
        $res = $this->request('/json-api/cpanel?' . $query);
        $r = is_array($res['cpanelresult'] ?? null) ? $res['cpanelresult'] : null;
        $item = is_array($r['data'][0] ?? null) ? $r['data'][0] : null;
        // A API 2 indica sucesso de formas diferentes conforme a função:
        //  fileop → data[0].result = 1 · mkdir → event.result = 1 (data traz só path/name).
        $failed = $r === null
            || !empty($r['error'])
            || (int) ($r['event']['result'] ?? 1) === 0
            || ($item !== null && array_key_exists('result', $item) && empty($item['result']));
        $succeeded = $r !== null && ((int) ($r['event']['result'] ?? 0) === 1 || !empty($item['result']));
        if ($failed || !$succeeded) {
            $err = $r['error'] ?? ($item['reason'] ?? null)
                ?? 'resposta inesperada: ' . substr((string) json_encode($res, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), 0, 300);
            throw new \RuntimeException("cPanel ({$what}): {$err}");
        }
    }

    /** Grava um arquivo de texto (cria ou substitui). @throws \RuntimeException */
    public function saveFile(string $dir, string $name, string $content): void
    {
        $res = $this->request('/execute/Fileman/save_file_content', http_build_query([
            'dir' => $dir, 'file' => $name, 'content' => $content, 'from_charset' => 'UTF-8', 'to_charset' => 'UTF-8',
        ]));
        if (!is_array($res) || ($res['status'] ?? 0) !== 1) {
            $err = is_array($res) ? implode(' ', (array) ($res['errors'] ?? [])) : '';
            throw new \RuntimeException('cPanel (gravar arquivo): ' . ($err ?: 'resposta inesperada.'));
        }
    }

    /** Nomes dos arquivos e pastas de uma pasta (vazio se ela não existir). */
    public function listNames(string $dir): array
    {
        try {
            $list = $this->uapi('Fileman', 'list_files', ['dir' => $dir, 'types' => 'dir|file', 'include_mime' => 0, 'show_hidden' => 1]);
        } catch (\RuntimeException) {
            return [];
        }
        return array_values(array_filter(array_map(static fn ($f) => (string) ($f['file'] ?? ''), (array) $list)));
    }

    /** Cria a pasta (e as pastas acima dela que faltarem). @throws \RuntimeException */
    public function ensureDir(string $path, int $depth = 0): void
    {
        $parent = dirname($path);
        try {
            $list = $this->uapi('Fileman', 'list_files', ['dir' => $parent, 'types' => 'dir']);
        } catch (\RuntimeException $e) {
            if ($depth > 3) {
                throw $e;
            }
            $this->ensureDir($parent, $depth + 1);
            $list = [];
        }
        if (!in_array(basename($path), array_map(static fn ($f) => (string) ($f['file'] ?? ''), (array) $list), true)) {
            $this->mkdir($parent, basename($path));
        }
    }

    /** Envia um arquivo para uma pasta (sobrescreve). @throws \RuntimeException */
    public function upload(string $dir, string $localFile, string $name): void
    {
        $res = $this->request('/execute/Fileman/upload_files', [
            'dir'       => $dir,
            'overwrite' => 1,
            'file-1'    => new \CURLFile($localFile, 'application/gzip', $name),
        ], 600);
        if (!is_array($res) || ($res['status'] ?? 0) !== 1 || ($res['data']['failed'] ?? 0) > 0) {
            $err = is_array($res) ? implode(' ', (array) ($res['errors'] ?? [])) : '';
            throw new \RuntimeException('cPanel (envio): ' . ($err ?: 'o arquivo não foi aceito.'));
        }
    }

    /** @throws \RuntimeException */
    private function request(string $path, array|string|null $post = null, int $timeout = 60): mixed
    {
        $ch = curl_init($this->base() . $path);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER     => ['Authorization: cpanel ' . $this->user . ':' . $this->token],
            CURLOPT_TIMEOUT        => $timeout,
            CURLOPT_CONNECTTIMEOUT => 15,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_FOLLOWLOCATION => false,
        ]);
        // PHP no Windows vem sem lista de certificados (curl.cainfo vazio): usa os certificados
        // confiáveis do próprio sistema. A verificação continua ligada (nunca é desativada).
        if (defined('CURLSSLOPT_NATIVE_CA') && !ini_get('curl.cainfo')) {
            curl_setopt($ch, CURLOPT_SSL_OPTIONS, CURLSSLOPT_NATIVE_CA);
        }
        if ($post !== null) {
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, $post);
        }
        $body = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $error = curl_error($ch);
        curl_close($ch);
        if ($body === false) {
            throw new \RuntimeException('Não foi possível conectar ao cPanel: ' . $error);
        }
        if ($status === 401 || $status === 403) {
            throw new \RuntimeException('O cPanel recusou o acesso: confira o usuário e o token de API.');
        }
        $json = json_decode((string) $body, true);
        if ($json === null) {
            throw new \RuntimeException("Resposta inesperada do cPanel (HTTP {$status}).");
        }
        return $json;
    }
}
