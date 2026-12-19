<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Content\AboutPageSchema;
use App\Content\ContactPageSchema;
use App\Content\HomeSchema;
use App\Content\PageRoutes;
use App\Content\ServicesPageSchema;
use App\Core\App;
use App\Core\Http;

/**
 * Questionário de briefing → prompt (docs/fase-questionario-briefing.md).
 * Tela própria, só para o usuário master. Nada é gravado no servidor: as respostas
 * vivem na página e saem como arquivo .md (baixar / abrir / copiar).
 */
final class BriefingController
{
    public function __construct(private readonly App $app)
    {
    }

    public function show(): void
    {
        $this->app->session()->resume();
        if (!$this->app->auth()->canEdit()) {
            Http::redirect('/login'); // só envia o cabeçalho: precisa sair daqui
            return;
        }
        $content = $this->app->content();
        $boot = [
            'user'  => $this->app->auth()->user()['username'],
            'fresh' => $content->isFresh(),
            'csrf'  => $this->app->csrf()->token(),
            // bio_pageweb/ (prompts salvos): só no computador local, nunca no site publicado.
            'local' => DeployController::available(),
            // Conteúdo publicado hoje: botão "Preencher com o site atual" (só completa campos vazios).
            'current' => array_combine(
                ['header', 'footer', 'home', 'about', 'services', 'contact', 'site'],
                array_map([$content, 'get'], ['header', 'footer', 'home', 'about', 'services', 'contact', 'site']),
            ),
            'placeholders' => [
                'testimonial' => HomeSchema::TESTIMONIAL_PLACEHOLDER,
                'member'      => AboutPageSchema::MEMBER_PLACEHOLDER,
            ],
            // Páginas e blocos que o sistema já tem (o questionário só deixa escolher entre eles).
            // Página excluída no Gerenciamento de páginas (SitePages) sai da lista
            'pages' => array_values(array_filter([
                ['id' => 'home', 'name' => 'Home', 'path' => '/', 'blocks' => HomeSchema::BLOCKS],
                ['id' => 'about', 'name' => 'About', 'path' => PageRoutes::path($content->get('about')['hero'] ?? null, 'about'), 'blocks' => AboutPageSchema::BLOCKS],
                ['id' => 'services', 'name' => 'Services', 'path' => PageRoutes::path($content->get('services')['hero'] ?? null, 'services'), 'blocks' => ServicesPageSchema::BLOCKS],
                ['id' => 'contact', 'name' => 'Contact', 'path' => PageRoutes::path($content->get('contact')['hero'] ?? null, 'contact'), 'blocks' => ContactPageSchema::BLOCKS],
            ], static fn (array $p): bool => !\App\Content\SitePages::isDeleted($p['id']))),
        ];
        $html = $this->app->view()->render('pages/briefing', [
            'assets' => $this->app->assets(),
            'boot'   => $boot,
        ]);
        Http::sendHtml($html, public: false);
    }

    /** Próxima versão do briefing desta empresa (vNN), para o nome AAAA-MM-DD_vNN_empresa.md. */
    public function version(): void
    {
        if (!$this->guard()) {
            return;
        }
        $slug = self::slug((string) (Http::json()['slug'] ?? ''));
        Http::sendJson(['versao' => $this->lastVersion($slug) + 1]);
    }

    /** "Aplicar no site": guarda o .md em bio_pageweb/ (nunca sobrescreve uma versão existente). */
    public function saveMd(): void
    {
        if (!$this->guard()) {
            return;
        }
        $b = Http::json() ?? [];
        $name = (string) ($b['name'] ?? '');
        $md = (string) ($b['markdown'] ?? '');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}_v\d{2,3}_[a-z0-9-]{1,80}\.md$/', $name) || !str_contains($md, '<!-- briefing-json -->') || strlen($md) > 500_000) {
            Http::sendJson(['message' => 'Arquivo de briefing inválido.'], 422);
            return;
        }
        $dir = $this->dir();
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            Http::sendJson(['message' => 'Não foi possível criar a pasta bio_pageweb.'], 500);
            return;
        }
        if (is_file($dir . '/' . $name)) {
            Http::sendJson(['message' => "A versão {$name} já existe."], 409);
            return;
        }
        file_put_contents($dir . '/' . $name, $md, LOCK_EX);
        Http::sendJson(['name' => $name]);
    }

    /** "Site atual": o .md mais recente (de preferência desta empresa). */
    public function latest(): void
    {
        if (!$this->guard()) {
            return;
        }
        $slug = self::slug((string) (Http::json()['slug'] ?? ''));
        $files = glob($this->dir() . '/*_v*_*.md') ?: [];
        $mine = array_values(array_filter($files, static fn ($f) => $slug !== '' && str_ends_with(basename($f), '_' . $slug . '.md')));
        $pick = $mine ?: $files;
        // AAAA-MM-DD_vNN_…: em ordem de data e versão
        usort($pick, static fn ($a, $b) => strnatcmp(basename($a), basename($b)));
        $last = end($pick);
        Http::sendJson($last ? ['name' => basename($last), 'markdown' => (string) file_get_contents($last)] : ['name' => null]);
    }

    private function lastVersion(string $slug): int
    {
        $max = 0;
        foreach (glob($this->dir() . '/*_v*_' . $slug . '.md') ?: [] as $f) {
            if (preg_match('/_v(\d+)_' . preg_quote($slug, '/') . '\.md$/', basename($f), $m)) {
                $max = max($max, (int) $m[1]);
            }
        }
        return $max;
    }

    private function dir(): string
    {
        // Servidor de teste isolado (APP_STORAGE): usa uma bio_pageweb de teste ao lado da cópia, nunca a real.
        $test = getenv('APP_STORAGE');
        return $test ? dirname($test) . '/bio_pageweb_test' : dirname($this->app->path('public')) . '/bio_pageweb';
    }

    private static function slug(string $s): string
    {
        return substr(trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower($s)), '-'), 0, 80);
    }

    private function guard(): bool
    {
        if (!DeployController::available()) {
            Http::sendJson(['message' => 'Não disponível.'], 404);
            return false;
        }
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
