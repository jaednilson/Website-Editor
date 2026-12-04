<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Content\HeaderSchema;
use App\Core\App;
use App\Core\Http;
use App\Media\ImagePresets;

/** Páginas públicas. Cada página é um documento independente (MPA). */
final class PageController
{
    public function __construct(private readonly App $app)
    {
    }

    public function home(): void
    {
        $this->page('/', 'pages/home', [
            'title'       => 'Advantage Construction Group',
            'description' => 'Advantage Construction Group — construction services you can trust.',
        ]);
    }

    public function notFound(): void
    {
        $this->page(Http::path(), 'pages/not-found', [
            'title'       => 'Page not found — Advantage Construction Group',
            'description' => 'The page you are looking for does not exist.',
        ], 404);
    }

    private function page(string $path, string $template, array $meta, int $status = 200): void
    {
        $this->app->session()->resume();
        $auth = $this->app->auth();
        $canEdit = $auth->canEdit();
        $view = $this->app->view();
        $header = $this->app->content()->header();

        $editor = null;
        if ($canEdit) {
            $editor = [
                'user'      => $auth->user()['username'],
                'csrf'      => $this->app->csrf()->token(),
                'path'      => $path,
                'header'    => $header,
                'limits'    => HeaderSchema::LIMITS,
                'images'    => ImagePresets::forEditor(),
                'endpoints' => [
                    'preview' => '/api/header/preview',
                    'save'    => '/api/header',
                    'upload'  => '/api/media',
                    'logout'  => '/logout',
                ],
            ];
        }

        $html = $view->render('layouts/base', [
            'app'     => $this->app,
            'meta'    => $meta,
            'lang'    => $this->app->config['lang'],
            'header'  => $view->render('components/header', ['h' => $header, 'editable' => $canEdit, 'currentPath' => $path]),
            'content' => $view->render($template),
            'editor'  => $editor,
        ]);

        Http::sendHtml($html, public: !$canEdit, status: $status);
    }
}
