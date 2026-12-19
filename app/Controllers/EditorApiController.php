<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Content\ValidationException;
use App\Core\App;
use App\Core\Http;
use App\Media\UploadException;

/** API usada pelo editor React. Toda rota exige usuário master + token CSRF. */
final class EditorApiController
{
    public function __construct(private readonly App $app)
    {
    }

    /** Renderiza um componente a partir do rascunho (prévia ao vivo, nada é salvo). */
    public function preview(): void
    {
        if (!$this->guard()) {
            return;
        }
        $body = Http::json();
        // Página nova: o editor chama de "page"; o componente de verdade ("page-04") vem do endereço aberto
        $name = $this->real((string) ($body['component'] ?? ''), (string) ($body['path'] ?? '/'));
        // Corpo inválido nunca vira "conteúdo vazio": é rejeitado antes de tocar nos dados.
        if (!$this->app->content()->has($name) || !is_array($body['data'] ?? null) || $body['data'] === []) {
            Http::sendJson(['message' => 'Requisição inválida.'], 400);
            return;
        }
        $result = $this->app->content()->preview($name, $body['data']);
        Http::sendJson([
            'html'   => $this->render($name, $result['data'], (string) ($body['path'] ?? '/')),
            'errors' => $result['errors'],
        ]);
    }

    /** Publica os componentes alterados (tudo ou nada). */
    public function save(): void
    {
        if (!$this->guard()) {
            return;
        }
        $body = Http::json();
        $components = $body['components'] ?? null;
        if (!is_array($components) || $components === []) {
            Http::sendJson(['message' => 'Requisição inválida.'], 400);
            return;
        }
        $path = (string) ($body['path'] ?? '/');
        $page = isset($components['page']) ? $this->real('page', $path) : null;
        if ($page !== null) {
            $components[$page] = $components['page'];
            unset($components['page']);
        }
        $alias = static fn (string $name): string => $name === $page ? 'page' : $name;
        try {
            $saved = $this->app->content()->saveMany($components, $this->app->auth()->user()['username']);
        } catch (ValidationException $e) {
            $errors = [];
            foreach ($e->errors as $name => $list) {
                $errors[$alias((string) $name)] = $list;
            }
            Http::sendJson(['message' => $e->getMessage(), 'errors' => $errors], 422);
            return;
        }
        $out = [];
        foreach ($saved as $name => $data) {
            $out[$alias((string) $name)] = ['data' => $data, 'html' => $this->render($name, $data, $path)];
        }
        Http::sendJson(['components' => $out]);
    }

    public function uploadMedia(): void
    {
        if (!$this->guard()) {
            return;
        }
        try {
            $media = $this->app->media()->store(
                $_FILES['file'] ?? [],
                (string) ($_POST['preset'] ?? ''),
                ['focus' => (string) ($_POST['focus'] ?? 'center')],
            );
        } catch (UploadException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
            return;
        }
        Http::sendJson($media, 201);
    }

    /** "page" (página nova no editor) => componente da página aberta ("page-04"); os outros ficam iguais. */
    private function real(string $name, string $path): string
    {
        if ($name !== 'page') {
            return $name;
        }
        $slug = trim((string) (parse_url($path, PHP_URL_PATH) ?: ''), '/');
        $key = array_search($slug, \App\Content\PageRoutes::current($this->app->content()), true);
        return is_string($key) && \App\Content\SitePages::isCustomKey($key) ? $key : '';
    }

    private function render(string $name, array $data, string $path): string
    {
        return $this->app->renderComponent($name, $data, true, '/' . ltrim(parse_url($path, PHP_URL_PATH) ?: '/', '/'));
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
