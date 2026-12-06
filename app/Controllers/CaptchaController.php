<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\App;
use App\Core\Http;

/**
 * Captcha de quebra-cabeça do formulário de contato.
 *  Público (visitante): POST /api/captcha/new e /api/captcha/verify
 *    exigem o token do formulário (X-Form-Token), mesma origem e limite por IP.
 *  Editor (master + CSRF): POST /api/captcha/image (envio da imagem) e /api/captcha/preview.
 */
final class CaptchaController
{
    private const NEW_LIMIT = ['max' => 30, 'window' => 600];    // desafios por IP a cada 10 min
    private const VERIFY_LIMIT = ['max' => 60, 'window' => 600]; // conferências por IP a cada 10 min

    public function __construct(private readonly App $app)
    {
    }

    public function create(): void
    {
        if (!$this->publicGuard('captcha-new:', self::NEW_LIMIT)) {
            return;
        }
        $c = $this->app->content()->get('contact')['form']['captcha'];
        Http::sendJson($this->app->captcha()->create($c['style'], $c['image']['file'] ?? null, Http::ip()));
    }

    public function verify(): void
    {
        if (!$this->publicGuard('captcha-verify:', self::VERIFY_LIMIT)) {
            return;
        }
        $body = Http::json() ?? [];
        $id = is_string($body['id'] ?? null) ? $body['id'] : '';
        $result = $this->app->captcha()->verify($id, $body['x'] ?? null, Http::ip());
        Http::sendJson(['ok' => $result === 'ok', 'expired' => $result === 'expired']);
    }

    /** Editor › Captcha › Imagem: guarda a imagem (privada, fora de public/). */
    public function upload(): void
    {
        if (!$this->editorGuard()) {
            return;
        }
        $file = $_FILES['file'] ?? [];
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'] ?? '') || ($file['size'] ?? 0) > 10 * 1024 * 1024) {
            Http::sendJson(['message' => 'Falha no envio do arquivo (máx. 10 MB).'], 422);
            return;
        }
        try {
            Http::sendJson($this->app->captcha()->storeImage($file['tmp_name']), 201);
        } catch (\InvalidArgumentException $e) {
            Http::sendJson(['message' => $e->getMessage()], 422);
        }
    }

    /** Editor › Captcha: prévia (peça já encaixada) com o estilo e a imagem do rascunho. */
    public function preview(): void
    {
        if (!$this->editorGuard()) {
            return;
        }
        $body = Http::json() ?? [];
        $file = is_string($body['image'] ?? null) ? $body['image'] : null;
        Http::sendJson($this->app->captcha()->preview((string) ($body['style'] ?? 'puzzle'), $file));
    }

    private function publicGuard(string $prefix, array $limit): bool
    {
        header('Cache-Control: no-store');
        $limiter = $this->app->rateLimiter();
        $key = $prefix . Http::ip();
        if (!Http::sameOrigin() || !$this->app->formToken()->verify(ContactController::FORM, Http::header('X-Form-Token'))) {
            Http::sendJson(['message' => 'Expired. Reload the page.'], 419);
            return false;
        }
        if ($limiter->tooMany($key, $limit['max'], $limit['window'])) {
            Http::sendJson(['message' => 'Too many attempts. Please try again later.'], 429);
            return false;
        }
        $limiter->hit($key, $limit['window']);
        return true;
    }

    private function editorGuard(): bool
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
