<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Content\CustomPageSchema;
use App\Content\PageRoutes;
use App\Content\SitePages;
use App\Content\ValidationException;
use App\Core\App;
use App\Core\Http;

/**
 * Gerenciamento de páginas (Configurações do site › Paginas, 2026-12-18; App\Content\SitePages).
 * Ações imediatas (não passam pelo Salvar do editor):
 *  list    páginas com nome, endereço e id
 *  add     página nova (header, Topo da página e footer) com nome e endereço
 *  rename  nome de exibição e endereço (o endereço é o Nome do bloco do Topo: redireciona o antigo e troca os links)
 *  delete  exclui de vez (conteúdo, revisões e rota); a Home não pode ser excluída
 */
final class PagesController
{
    public function __construct(private readonly App $app)
    {
    }

    public function list(): void
    {
        if ($this->guard()) {
            Http::sendJson(['pages' => $this->pages()]);
        }
    }

    public function add(): void
    {
        if (!$this->guard()) {
            return;
        }
        $body = Http::json();
        $name = clean_text((string) ($body['name'] ?? ''), SitePages::NAME_MAX);
        if ($name === '') {
            $this->fail(['name' => 'Dê um nome para a página.']);
            return;
        }
        $slug = $this->slug((string) ($body['slug'] ?? '') ?: $name);
        if (($err = $this->slugError($slug, null)) !== null) {
            $this->fail(['slug' => $err]);
            return;
        }
        $reg = SitePages::load();
        $key = sprintf('page-%02d', $reg['next']);
        [$data] = (new CustomPageSchema($this->app->media(), $key))->normalize(CustomPageSchema::defaults($name));
        $reg['next']++;
        $reg['custom'][] = ['key' => $key, 'slug' => $slug];
        $reg['names'][$key] = $name;
        SitePages::save($reg);
        $this->app->store()->write('content/' . $key, $data);
        Http::sendJson(['pages' => $this->pages(), 'added' => $key, 'path' => '/' . $slug], 201);
    }

    public function rename(): void
    {
        if (!$this->guard()) {
            return;
        }
        $body = Http::json();
        $key = (string) ($body['key'] ?? '');
        if (!$this->exists($key)) {
            $this->fail(['_' => 'Página não encontrada.'], 404);
            return;
        }
        $name = clean_text((string) ($body['name'] ?? ''), SitePages::NAME_MAX);
        if ($name === '') {
            $this->fail(['name' => 'O nome da página não pode ficar vazio.']);
            return;
        }
        $moved = null;
        if ($key !== 'home') {
            $slug = $this->slug((string) ($body['slug'] ?? ''));
            if (($err = $this->slugError($slug, $key)) !== null) {
                $this->fail(['slug' => $err]);
                return;
            }
            $current = PageRoutes::current($this->app->content())[$key];
            if ($slug !== $current) {
                // Endereço novo pelo mesmo caminho do editor (Topo › Nome do bloco): o antigo redireciona e os links mudam
                $data = $this->app->content()->get($key);
                $data['hero']['blockName'] = $slug === PageRoutes::defaultOf($key) ? '' : '#' . $slug;
                try {
                    $this->app->content()->saveMany([$key => $data], $this->app->auth()->user()['username']);
                } catch (ValidationException $e) {
                    $list = (array) ($e->errors[$key] ?? []);
                    $this->fail(['slug' => (string) ($list['hero.blockName'] ?? (reset($list) ?: 'Não foi possível trocar o endereço (a página tem campos com erro).'))]);
                    return;
                }
                $moved = '/' . $slug;
            }
        }
        $reg = SitePages::load();
        $reg['names'][$key] = $name;
        SitePages::save($reg);
        Http::sendJson(['pages' => $this->pages(), 'path' => $moved]);
    }

    public function delete(): void
    {
        if (!$this->guard()) {
            return;
        }
        $key = (string) (Http::json()['key'] ?? '');
        if ($key === 'home' || !$this->exists($key)) {
            $this->fail(['_' => $key === 'home' ? 'A Home não pode ser excluída.' : 'Página não encontrada.'], $key === 'home' ? 422 : 404);
            return;
        }
        $content = $this->app->content();
        $slug = PageRoutes::current($content)[$key];
        $links = $this->linksTo($slug, $key);

        $reg = SitePages::load();
        if (isset(SitePages::BUILTIN[$key])) {
            $reg['deleted'][] = $key;
        } else {
            $reg['custom'] = array_values(array_filter($reg['custom'], static fn ($c) => $c['key'] !== $key));
        }
        unset($reg['names'][$key]);
        SitePages::save($reg);
        $content->remove($key);
        Http::sendJson(['pages' => $this->pages(), 'deleted' => $key, 'path' => '/' . $slug, 'links' => $links]);
    }

    /** @return array<int, array{key:string, id:string, name:string, path:string, slug:string, home:bool, builtin:bool}> */
    private function pages(): array
    {
        $out = [['key' => 'home', 'id' => '', 'name' => SitePages::nameOf('home'), 'path' => '/', 'slug' => '', 'home' => true, 'builtin' => true]];
        foreach (PageRoutes::current($this->app->content()) as $key => $slug) {
            $out[] = [
                'key' => $key, 'id' => SitePages::idOf($key), 'name' => SitePages::nameOf($key), 'path' => '/' . $slug,
                'slug' => $slug, 'home' => false, 'builtin' => isset(SitePages::BUILTIN[$key]),
            ];
        }
        return $out;
    }

    private function exists(string $key): bool
    {
        return $key === 'home' || isset(SitePages::defaultSlugs()[$key]);
    }

    /** Endereço como o PHP do Nome do bloco: minúsculas, números e hífen ("Sobre nós" → "sobre-nos"). */
    private function slug(string $raw): string
    {
        $s = ltrim(trim($raw), '#/');
        $s = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s) ?: $s;
        return trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower($s)), '-');
    }

    /** Erro do endereço (vazio, do sistema ou de outra página), ou null. */
    private function slugError(string $slug, ?string $self): ?string
    {
        if ($slug === '') {
            return 'Informe o endereço da página (letras, números e hífen).';
        }
        if (in_array($slug, PageRoutes::RESERVED, true)) {
            return "O endereço \"/{$slug}\" é usado pelo sistema. Escolha outro.";
        }
        $routes = PageRoutes::current($this->app->content());
        $owner = array_search($slug, $routes, true);
        if ($owner !== false && $owner !== $self) {
            return "O endereço \"/{$slug}\" já é de outra página. Escolha outro.";
        }
        $redirect = PageRoutes::redirects($this->app->store(), $routes)[$slug] ?? null;
        if ($redirect !== null && $redirect !== $self) {
            return "O endereço \"/{$slug}\" já leva a outra página (endereço antigo dela). Escolha outro.";
        }
        return null;
    }

    /** Partes do site com links para o endereço (avisadas ao excluir): nomes legíveis. @return string[] */
    private function linksTo(string $slug, string $self): array
    {
        $labels = ['header' => 'Header', 'footer' => 'Footer', 'home' => 'Home', 'cookies' => 'Cookies', 'site' => 'Configurações do site'];
        $out = [];
        foreach ($this->app->content()->names() as $name) {
            if ($name === $self) {
                continue;
            }
            $stored = $this->app->store()->read('content/' . $name);
            if (!is_array($stored)) {
                continue;
            }
            $found = false;
            array_walk_recursive($stored, static function ($value, $k) use ($slug, &$found): void {
                if ($k === 'href' && is_string($value) && preg_match('#^/' . preg_quote($slug, '#') . '(?=$|[?\#])#', $value)) {
                    $found = true;
                }
            });
            if ($found) {
                $out[] = $labels[$name] ?? SitePages::nameOf($name);
            }
        }
        return $out;
    }

    private function fail(array $errors, int $status = 422): void
    {
        Http::sendJson(['message' => reset($errors), 'errors' => $errors], $status);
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
