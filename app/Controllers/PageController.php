<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Content\BannerSlider;
use App\Content\HeaderSchema;
use App\Core\App;
use App\Core\Http;
use App\Media\ImagePresets;
use App\Media\Img;

/** Páginas públicas. Cada página é um documento independente (MPA) montado por componentes. */
final class PageController
{
    public function __construct(private readonly App $app)
    {
    }

    public function home(): void
    {
        // Título e descrição vêm do próprio conteúdo (Banner › SEO).
        $this->page('/', 'pages/home', ['home'], static fn (array $data): array => [
            'title'       => $data['home']['seo']['title'],
            'description' => $data['home']['seo']['description'],
        ]);
    }

    public function about(): void
    {
        // Título e descrição vêm do próprio conteúdo (aba SEO do topo da página).
        $this->page($this->pathOf('about'), 'pages/about', ['about'], static fn (array $data): array => [
            'title'       => $data['about']['seo']['title'],
            'description' => $data['about']['seo']['description'],
        ]);
    }

    public function services(): void
    {
        $this->page($this->pathOf('services'), 'pages/services', ['services'], static fn (array $data): array => [
            'title'       => $data['services']['seo']['title'],
            'description' => $data['services']['seo']['description'],
        ]);
    }

    /** @param array $form estado do formulário depois de um envio com erro (ContactController) */
    public function contact(array $form = [], int $status = 200): void
    {
        $form += ['status' => ($_GET['sent'] ?? '') === '1' ? 'sent' : '', 'errors' => [], 'values' => []];
        $form['token'] = $this->app->formToken()->make(ContactController::FORM);
        $this->page($this->pathOf('contact'), 'pages/contact', ['contact'], static fn (array $data): array => [
            'title'       => $data['contact']['seo']['title'],
            'description' => $data['contact']['seo']['description'],
        ], $status, ['contact' => $form]);
    }

    /** Página nova do Gerenciamento de páginas ("page-04"; App\Content\SitePages): só header, Topo e footer. */
    public function custom(string $key): void
    {
        $this->page($this->pathOf($key), 'pages/page', [$key], static fn (array $data): array => [
            'title'       => $data['page']['seo']['title'],
            'description' => $data['page']['seo']['description'],
        ]);
    }

    /** Endereço atual da página (Topo da página › Nome do bloco; App\Content\PageRoutes). */
    private function pathOf(string $page): string
    {
        return \App\Content\PageRoutes::path($this->app->content()->get($page)['hero'] ?? null, $page);
    }

    public function notFound(): void
    {
        $this->page(Http::path(), 'pages/not-found', [], [
            'title'       => 'Page not found — ' . $this->app->siteName(),
            'description' => 'The page you are looking for does not exist.',
        ], 404);
    }

    /**
     * @param string[] $components componentes da página, além do header e do footer (globais)
     * @param array|callable(array): array $meta título e descrição (ou função dos dados da página)
     * @param array<string, array> $state estado da requisição por componente (ex.: formulário): vai em $data['_state']
     */
    private function page(string $path, string $template, array $components, array|callable $meta, int $status = 200, array $state = []): void
    {
        $this->app->session()->resume();
        $auth = $this->app->auth();
        // ?ed-visitor=1 (2026-12-16): a página como um visitante vê, sem o editor (celular do editor no modo app)
        $canEdit = $auth->canEdit() && !isset($_GET['ed-visitor']);
        $content = $this->app->content();

        $names = ['header', 'site', ...$components, 'footer', 'cookies'];
        $data = [];
        $html = [];
        foreach ($names as $name) {
            // Página nova ("page-04"): no editor e no template da página o componente se chama "page"
            $key = \App\Content\SitePages::isCustomKey($name) ? 'page' : $name;
            $data[$key] = $content->get($name);
            $render = isset($state[$name]) ? $data[$key] + ['_state' => $state[$name]] : $data[$key];
            $html[$key] = $this->app->renderComponent($name, $render, $canEdit, $path);
        }
        $pageKey = array_values(array_filter($components, static fn ($c) => isset(\App\Content\SitePages::defaultSlugs()[$c])))[0] ?? null;

        if (is_callable($meta)) {
            $meta = $meta($data);
        }

        $editor = null;
        if ($canEdit) {
            $editor = [
                'user'       => $auth->user()['username'],
                'version'    => $this->app->version(), // Edweb x.y.z (coluna do editor)
                'domain'     => $this->app->project()->load()['domain'], // prévias (SEO) no computador local
                'csrf'       => $this->app->csrf()->token(),
                'path'       => $path,
                'components' => $data,
                'limits'     => array_combine(array_keys($data), array_map([$content, 'limits'], $names)),
                'pageDefault' => $pageKey !== null ? \App\Content\PageRoutes::defaultOf($pageKey) : null, // endereço padrão da página aberta
                'images'     => ImagePresets::forEditor(),
                'blocks'     => \App\Content\BlockRegistry::forEditor(), // globais + únicos de cada bloco (panels/globals.js)
                'deploy'     => DeployController::available(), // botão "Subir projeto": só no computador local
                'cssEdit'    => $this->app->isLocalDev(), // popup de CSS do Inspector Classes: só no npm run dev local
                'endpoints'  => [
                    'preview' => '/api/content/preview',
                    'save'    => '/api/content/save',
                    'upload'  => '/api/media',
                    'logout'  => '/logout',
                ],
            ];
        }

        $homeBannerOn = isset($data['home']) && !in_array('banner', $data['home']['blocks']['hidden'], true);
        $sliderSlides = $homeBannerOn ? BannerSlider::visibleSlides($data['home']['banner']['slider']) : [];
        $document = $this->app->view()->render('layouts/base', [
            'app'     => $this->app,
            'meta'    => $meta,
            'lang'    => ($data['site']['lang'] ?? '') ?: $this->app->lang(), // idioma do Briefing; senão o padrão do projeto
            'preload' => $this->lcpPreload($data, $sliderSlides),
            // No editor o script também precisa rodar se o slider for ligado depois que a página abriu.
            'bannerSlider' => (bool) $sliderSlides || ($canEdit && isset($data['home'])),
            'favicon' => $data['header']['favicon'] ?? null,
            'themeColor' => HeaderSchema::resolveThemeColor($data['header']),
            'header'  => $html['header'],
            'footer'  => $html['footer'],
            'cookies' => $html['cookies'],
            'site'    => $html['site'],
            'content' => $this->app->view()->render($template, ['blocks' => $html]),
            'editor'  => $editor,
        ]);

        Http::sendHtml($document, public: !$auth->canEdit(), status: $status);
    }

    /**
     * Pré-carrega a imagem do banner (home) ou do topo (about) no <head>: é o maior elemento da primeira tela (LCP),
     * então o navegador começa a baixá-la antes mesmo de ler o HTML do bloco.
     */
    private function lcpPreload(array $data, array $sliderSlides): string
    {
        if ($sliderSlides) {
            // Primeiro slide de cada dispositivo (o Mobile pode ter imagem própria ou outro slide primeiro)
            $first = BannerSlider::firstSlides($sliderSlides);
            $desktop = $first['desktop'] && !$first['desktop']['video'] ? $first['desktop']['image'] : null;
            $mobile = $first['mobile'] && !$first['mobile']['video'] ? $first['mobile']['image'] : null;
            if ($mobile === $desktop) {
                return $desktop ? Img::backgroundPreload(['image' => $desktop]) : '';
            }
            return Img::backgroundPreload(['image' => $desktop, 'imageMobile' => $mobile]);
        }
        // Só se o bloco do topo estiver ativo (desativado não existe no HTML).
        $on = static fn (string $page, string $block): bool => isset($data[$page]) && !in_array($block, $data[$page]['blocks']['hidden'], true);
        $background = ($on('home', 'banner') ? $data['home']['banner']['background'] : null)
            ?? ($on('about', 'hero') ? $data['about']['hero']['background'] : null)
            ?? ($on('services', 'hero') ? $data['services']['hero']['background'] : null)
            ?? ($on('contact', 'hero') ? $data['contact']['hero']['background'] : null)
            ?? ($on('page', 'hero') ? $data['page']['hero']['background'] : null);
        return Img::backgroundPreload($background ?? []);
    }
}
