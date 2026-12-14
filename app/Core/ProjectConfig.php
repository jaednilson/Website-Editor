<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Configuração do projeto (empresa) — storage/project.json, fora do Git (dado de cada empresa).
 * Preenchida na tela /setup (Configuração do projeto). Sem segredos: vai junto no "Subir projeto".
 *   name   nome da empresa/site (assunto dos e-mails do formulário etc.)
 *   domain domínio do site (ex.: caseart.com.br)
 *   lang   idioma padrão do site (quando Configurações do site › Idioma está vazio)
 *   port   porta local do npm run dev (cada projeto a sua, para abrir vários ao mesmo tempo)
 */
final class ProjectConfig
{
    public const DEFAULTS = ['name' => '', 'domain' => '', 'lang' => 'pt-BR', 'port' => 8000];

    private ?array $cache = null;

    public function __construct(private readonly string $file)
    {
    }

    /** Projeto já configurado? (arquivo existe) */
    public function exists(): bool
    {
        return is_file($this->file);
    }

    public function load(): array
    {
        if ($this->cache !== null) {
            return $this->cache;
        }
        $raw = is_file($this->file) ? json_decode((string) file_get_contents($this->file), true) : null;
        $raw = is_array($raw) ? array_intersect_key($raw, self::DEFAULTS) : [];
        return $this->cache = array_replace(self::DEFAULTS, $raw);
    }

    /**
     * Valida e grava. @return array{0: array, 1: array<string, string>} [dados, erros por campo]
     * Com erros, nada é gravado.
     */
    public function save(array $in): array
    {
        [$cfg, $errors] = self::validate($in);
        if ($errors) {
            return [$cfg, $errors];
        }
        $dir = dirname($this->file);
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new \RuntimeException('Não foi possível criar a pasta storage.');
        }
        file_put_contents($this->file, json_encode($cfg, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n", LOCK_EX);
        $this->cache = $cfg;
        return [$cfg, []];
    }

    /** Domínio limpo: sem http(s)://, www., caminho ou porta. */
    public static function cleanDomain(string $v): string
    {
        $v = strtolower(trim($v));
        $v = (string) preg_replace('#^[a-z]+://#', '', $v);
        $v = (string) preg_replace('#[/?\#:].*$#', '', $v);
        return (string) preg_replace('/^www\./', '', $v);
    }

    /** @return array{0: array, 1: array<string, string>} */
    public static function validate(array $in): array
    {
        $errors = [];
        $name = trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', (string) ($in['name'] ?? '')));
        if (mb_strlen($name) < 2 || mb_strlen($name) > 80) {
            $errors['name'] = 'Informe o nome da empresa (2 a 80 caracteres).';
        }
        $domain = self::cleanDomain((string) ($in['domain'] ?? ''));
        $label = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
        if (!preg_match("/^{$label}(?:\\.{$label})+$/", $domain)) {
            $errors['domain'] = 'Domínio inválido (ex.: minhaempresa.com.br).';
        }
        $lang = trim((string) ($in['lang'] ?? ''));
        if (!preg_match('/^[a-z]{2,3}(-([A-Z]{2}|[0-9]{3}))?$/', $lang)) {
            $errors['lang'] = 'Idioma inválido. Use um código como pt-BR, en ou es.';
        }
        $port = filter_var($in['port'] ?? null, FILTER_VALIDATE_INT);
        if ($port === false || $port < 1024 || $port > 65535) {
            $errors['port'] = 'Porta inválida (use um número entre 1024 e 65535, ex.: 8000 ou 8001).';
            $port = self::DEFAULTS['port'];
        }
        return [['name' => $name, 'domain' => $domain, 'lang' => $lang, 'port' => (int) $port], $errors];
    }
}
