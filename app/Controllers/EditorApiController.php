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
        $name = (string) ($body['component'] ?? '');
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
        try {
            $saved = $this->app->content()->saveMany($components, $this->app->auth()->user()['username']);
        } catch (ValidationException $e) {
            Http::sendJson(['message' => $e->getMessage(), 'errors' => $e->errors], 422);
            return;
        }
        $path = (string) ($body['path'] ?? '/');
        $out = [];
        foreach ($saved as $name => $data) {
            $out[$name] = ['data' => $data, 'html' => $this->render($name, $data, $path)];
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
