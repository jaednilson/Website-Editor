<?php
declare(strict_types=1);

namespace App\Core;

use App\Content\ContentService;
use App\Content\HeaderSchema;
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

    public function store(): JsonStore
    {
        return $this->services[__FUNCTION__] ??= new JsonStore($this->path('storage'));
    }

    public function session(): Session
    {
        return $this->services[__FUNCTION__] ??= new Session(
            $this->config['session'],
            $this->path('storage') . '/sessions'
        );
    }

    public function auth(): Auth
    {
        return $this->services[__FUNCTION__] ??= new Auth($this->store(), $this->session(), $this->config['editor_role']);
    }

    public function csrf(): Csrf
    {
        return $this->services[__FUNCTION__] ??= new Csrf($this->session());
    }

    public function rateLimiter(): RateLimiter
    {
        return $this->services[__FUNCTION__] ??= new RateLimiter($this->path('storage') . '/ratelimit');
    }

    public function view(): View
    {
        return $this->services[__FUNCTION__] ??= new View($this->path('templates'));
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
        return $this->services[__FUNCTION__] ??= new ContentService($this->store(), $this->headerSchema(), $this->media(), $this->path('public'));
    }

    public function media(): MediaLibrary
    {
        return $this->services[__FUNCTION__] ??= new MediaLibrary($this->store(), $this->path('uploads'));
    }
}
