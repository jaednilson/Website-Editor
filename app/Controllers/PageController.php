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

    public function about(): void
    {
        // Título e descrição vêm do próprio conteúdo (aba SEO do topo da página).
        $this->page('/about', 'pages/about', ['about'], static fn (array $data): array => [
            'title'       => $data['about']['seo']['title'],
            'description' => $data['about']['seo']['description'],
        ]);
    }

    public function services(): void
    {
        $this->page('/services', 'pages/services', ['services'], static fn (array $data): array => [
            'title'       => $data['services']['seo']['title'],
            'description' => $data['services']['seo']['description'],
        ]);
    }

    public function notFound(): void
    {
        $this->page(Http::path(), 'pages/not-found', [], [
            'title'       => 'Page not found — Advantage Construction Group',
            'description' => 'The page you are looking for does not exist.',
        ], 404);
    }

    /**
     * @param string[] $components componentes da página, além do header e do footer (globais)
     * @param array|callable(array): array $meta título e descrição (ou função dos dados da página)
     */
    private function page(string $path, string $template, array $components, array|callable $meta, int $status = 200): void
    {
        $this->app->session()->resume();
        $auth = $this->app->auth();
        $canEdit = $auth->canEdit();
        $content = $this->app->content();

        $names = ['header', 'site', ...$components, 'footer'];
        $data = [];
        $html = [];
        foreach ($names as $name) {
            $data[$name] = $content->get($name);
            $html[$name] = $this->app->renderComponent($name, $data[$name], $canEdit, $path);
        }

        if (is_callable($meta)) {
            $meta = $meta($data);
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
                'deploy'     => DeployController::available(), // botão "Subir projeto": só no computador local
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
            'footer'  => $html['footer'],
            'site'    => $html['site'],
            'content' => $this->app->view()->render($template, ['blocks' => $html]),
            'editor'  => $editor,
        ]);

        Http::sendHtml($document, public: !$canEdit, status: $status);
    }

    /**
     * Pré-carrega a imagem do banner (home) ou do topo (about) no <head>: é o maior elemento da primeira tela (LCP),
     * então o navegador começa a baixá-la antes mesmo de ler o HTML do bloco.
     */
    private function lcpPreload(array $data): string
    {
        // Só se o bloco do topo estiver ativo (desativado não existe no HTML).
        $on = static fn (string $page, string $block): bool => isset($data[$page]) && !in_array($block, $data[$page]['blocks']['hidden'], true);
        $image = ($on('home', 'banner') ? $data['home']['banner']['background']['image'] : null)
            ?? ($on('about', 'hero') ? $data['about']['hero']['background']['image'] : null)
            ?? ($on('services', 'hero') ? $data['services']['hero']['background']['image'] : null);
        if (!$image) {
            return '';
        }
        $srcset = implode(', ', array_map(static fn ($v) => $v['src'] . ' ' . $v['w'] . 'w', $image['variants']));
        return '<link rel="preload" as="image" imagesrcset="' . e($srcset) . '" imagesizes="100vw" fetchpriority="high">';
    }
}
