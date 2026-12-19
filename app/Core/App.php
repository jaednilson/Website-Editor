<?php
declare(strict_types=1);

namespace App\Core;

use App\Content\ContentService;
use App\Content\HeaderSchema;
use App\Content\HomeSchema;
use App\Content\AboutPageSchema;
use App\Content\FooterSchema;
use App\Content\SiteSchema;
use App\Media\FontLibrary;
use App\Content\ServicesPageSchema;
use App\Content\ContactPageSchema;
use App\Media\MediaLibrary;

/** Container simples de serviços (instanciados sob demanda). */
final class App
{
    private array $services = [];

    public function __construct(public readonly array $config)
    {
    }

    public function path(string $key): string
    {
        return $this->config['paths'][$key];
    }

    /** Configuração do projeto/empresa (storage/project.json; tela /setup). */
    public function project(): ProjectConfig
    {
        return $this->services[__FUNCTION__] ??= new ProjectConfig($this->path('storage') . '/project.json');
    }

    /** Nome da empresa/site: o da Configuração do projeto; senão o padrão do sistema. */
    public function siteName(): string
    {
        return $this->project()->load()['name'] ?: (string) $this->config['site_name'];
    }

    /** Idioma padrão do site (quando Configurações do site › Idioma está vazio). */
    public function lang(): string
    {
        return $this->project()->exists() ? $this->project()->load()['lang'] : (string) $this->config['lang'];
    }

    /** Versão do Edweb (arquivo VERSION na raiz do projeto; vai junto no "Subir projeto"). */
    public function version(): string
    {
        $v = @file_get_contents(BASE_PATH . '/VERSION');
        return is_string($v) && trim($v) !== '' ? trim($v) : 'dev';
    }

    public function store(): JsonStore
    {
        return $this->services[__FUNCTION__] ??= new JsonStore($this->path('storage'));
    }

    public function session(): Session
    {
        // Nome do cookie próprio de cada projeto: dois projetos abertos no mesmo computador (portas
        // diferentes, mesmo 127.0.0.1) não derrubam o login um do outro. Base: a pasta do projeto (não muda).
        return $this->services[__FUNCTION__] ??= new Session(
            ['name' => 'edw_' . substr(hash('sha256', BASE_PATH), 0, 10)] + $this->config['session'],
            $this->path('storage') . '/sessions'
        );
    }

    public function auth(): Auth
    {
        return $this->services[__FUNCTION__] ??= new Auth($this->store(), $this->session(), $this->config['editor_role'],
            $this->authFiles(), $this->isLocalDev());
    }

    /** Convites, códigos de "esqueci a senha" e acessos removidos (storage/auth). */
    public function authFiles(): \App\Auth\AuthFiles
    {
        return $this->services[__FUNCTION__] ??= new \App\Auth\AuthFiles($this->path('storage') . '/auth');
    }

    /** Computador de desenvolvimento: servidor do npm run dev E acesso pela própria máquina. */
    public function isLocalDev(): bool
    {
        return $this->config['env'] === 'development' && \App\Controllers\DeployController::available();
    }

    public function csrf(): Csrf
    {
        return $this->services[__FUNCTION__] ??= new Csrf($this->session());
    }

    public function rateLimiter(): RateLimiter
    {
        return $this->services[__FUNCTION__] ??= new RateLimiter($this->path('storage') . '/ratelimit');
    }

    /** Captcha de quebra-cabeça (imagem privada + desafios no servidor). */
    public function captcha(): \App\Security\Captcha
    {
        return $this->services[__FUNCTION__] ??= new \App\Security\Captcha($this->path('storage') . '/captcha', $this->path('storage') . '/captcha-challenges');
    }

    /** Token dos formulários públicos (sem sessão). */
    public function formToken(): FormToken
    {
        return $this->services[__FUNCTION__] ??= new FormToken($this->path('storage') . '/app.key');
    }

    /** Envio por SMTP (engrenagem › E-mail): senha criptografada com chave própria deste servidor. */
    public function mailSettings(): \App\Mail\MailSettings
    {
        return $this->services[__FUNCTION__] ??= new \App\Mail\MailSettings(
            $this->path('storage') . '/mail/smtp.json',
            fn (): string => $this->formToken()->derive('smtp-password'),
        );
    }

    public function view(): View
    {
        return $this->services[__FUNCTION__] ??= new View($this->path('templates'), $this->isLocalDev());
    }

    public function assets(): Assets
    {
        return $this->services[__FUNCTION__] ??= new Assets($this->path('public'));
    }

    public function headerSchema(): HeaderSchema
    {
        return $this->services[__FUNCTION__] ??= new HeaderSchema($this->media());
    }

    public function content(): ContentService
    {
        // Textos padrão dos schemas usam o nome do projeto (instalação nova sem dados de outra empresa)
        \App\Content\DefaultBrand::set((string) $this->project()->load()['name']);
        \App\Content\SitePages::boot($this->store()); // páginas novas e excluídas (Gerenciamento de páginas)
        return $this->services[__FUNCTION__] ??= new ContentService(
            $this->store(),
            $this->headerSchema(),
            new HomeSchema($this->media()),
            new AboutPageSchema($this->media()),
            new FooterSchema($this->media()),
            new ServicesPageSchema($this->media()),
            new ContactPageSchema($this->media(), $this->path('storage') . '/captcha'),
            new SiteSchema(new FontLibrary($this->store(), $this->path('uploads'))),
            new \App\Content\CookiesSchema(),
            $this->media(),
            $this->path('public'),
        );
    }

    /**
     * Renderiza um componente editável pelo seu template (templates/components/<nome>.php).
     * Fonte única do markup: usado pelas páginas e pela prévia/salvamento do editor.
     */
    public function renderComponent(string $name, array $data, bool $editable, string $currentPath): string
    {
        // Camada Mobile (2026-12-15): com ajustes só do celular, renderiza Desktop e Mobile e junta (MobileLayer)
        // Página nova ("page-04"; Gerenciamento de páginas): template único components/page.php
        $custom = \App\Content\SitePages::isCustomKey($name);
        return \App\Content\MobileLayer::render($name, $data, fn (array $d): string => $this->view()->render('components/' . ($custom ? 'page' : $name), [
            'pageKey'     => $name,
            'h'           => $d, // o template do header usa $h
            'data'        => $d,
            'editable'    => $editable,
            'currentPath' => $currentPath,
        ]));
    }

    public function media(): MediaLibrary
    {
        return $this->services[__FUNCTION__] ??= new MediaLibrary($this->store(), $this->path('uploads'));
    }
}
