<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\App;
use App\Core\Http;
use App\Media\ImagePresets;

/** Páginas públicas. Cada página é um documento independente (MPA) montado por componentes. */
final class PageController
{
    public function __construct(private readonly App $app)
    {
    }

    public function home(): void
    {
        $this->page('/', 'pages/home', ['home'], [
            'title'       => 'Advantage Construction Group',
            'description' => 'Advantage Construction Group — construction services you can trust.',
        ]);
    }

    public function notFound(): void
    {
        $this->page(Http::path(), 'pages/not-found', [], [
            'title'       => 'Page not found — Advantage Construction Group',
            'description' => 'The page you are looking for does not exist.',
        ], 404);
    }

    /** @param string[] $components componentes da página, além do header (global) */
    private function page(string $path, string $template, array $components, array $meta, int $status = 200): void
    {
        $this->app->session()->resume();
        $auth = $this->app->auth();
        $canEdit = $auth->canEdit();
        $content = $this->app->content();

        $names = ['header', ...$components];
        $data = [];
        $html = [];
        foreach ($names as $name) {
            $data[$name] = $content->get($name);
            $html[$name] = $this->app->renderComponent($name, $data[$name], $canEdit, $path);
        }

        $editor = null;
        if ($canEdit) {
            $editor = [
                'user'       => $auth->user()['username'],
                'csrf'       => $this->app->csrf()->token(),
                'path'       => $path,
                'components' => $data,
                'limits'     => array_combine($names, array_map([$content, 'limits'], $names)),
                'images'     => ImagePresets::forEditor(),
                'endpoints'  => [
                    'preview' => '/api/content/preview',
                    'save'    => '/api/content/save',
                    'upload'  => '/api/media',
                    'logout'  => '/logout',
                ],
            ];
        }

        $document = $this->app->view()->render('layouts/base', [
            'app'     => $this->app,
            'meta'    => $meta,
            'lang'    => $this->app->config['lang'],
            'preload' => $this->lcpPreload($data),
            'header'  => $html['header'],
            'content' => $this->app->view()->render($template, ['blocks' => $html]),
            'editor'  => $editor,
        ]);

        Http::sendHtml($document, public: !$canEdit, status: $status);
    }

    /**
     * Pré-carrega a imagem do banner no <head>: é o maior elemento da primeira tela (LCP),
     * então o navegador começa a baixá-la antes mesmo de ler o HTML do bloco.
     */
    private function lcpPreload(array $data): string
    {
        $image = $data['home']['banner']['background']['image'] ?? null;
        if (!$image) {
            return '';
        }
        $srcset = implode(', ', array_map(static fn ($v) => $v['src'] . ' ' . $v['w'] . 'w', $image['variants']));
        return '<link rel="preload" as="image" imagesrcset="' . e($srcset) . '" imagesizes="100vw" fetchpriority="high">';
    }
}
