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

    /** Renderiza o header a partir do rascunho (prévia ao vivo, nada é salvo). */
    public function previewHeader(): void
    {
        if (!$this->guard()) {
            return;
        }
        $body = $this->headerBody();
        if ($body === null) {
            return;
        }
        $result = $this->app->content()->previewHeader($body['header']);
        Http::sendJson([
            'html'   => $this->renderHeader($result['data'], (string) ($body['path'] ?? '/')),
            'errors' => $result['errors'],
        ]);
    }

    public function saveHeader(): void
    {
        if (!$this->guard()) {
            return;
        }
        $body = $this->headerBody();
        if ($body === null) {
            return;
        }
        try {
            $data = $this->app->content()->saveHeader($body['header'], $this->app->auth()->user()['username']);
        } catch (ValidationException $e) {
            Http::sendJson(['message' => $e->getMessage(), 'errors' => $e->errors], 422);
            return;
        }
        Http::sendJson([
            'header' => $data,
            'html'   => $this->renderHeader($data, (string) ($body['path'] ?? '/')),
        ]);
    }

    public function uploadMedia(): void
    {
        if (!$this->guard()) {
            return;
        }
        try {
            $image = $this->app->media()->store(
                $_FILES['file'] ?? [],
                (string) ($_POST['preset'] ?? ''),
                ['focus' => (string) ($_POST['focus'] ?? 'center')],
            );
        } catch (UploadException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
            return;
        }
        Http::sendJson($image, 201);
    }

    private function renderHeader(array $data, string $path): string
    {
        return $this->app->view()->render('components/header', [
            'h'           => $data,
            'editable'    => true,
            'currentPath' => '/' . ltrim(parse_url($path, PHP_URL_PATH) ?: '/', '/'),
        ]);
    }

    /** Corpo inválido nunca vira "conteúdo vazio": é rejeitado antes de tocar nos dados. */
    private function headerBody(): ?array
    {
        $body = Http::json();
        if (!is_array($body['header'] ?? null) || $body['header'] === []) {
            Http::sendJson(['message' => 'Requisição inválida.'], 400);
            return null;
        }
        return $body;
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
