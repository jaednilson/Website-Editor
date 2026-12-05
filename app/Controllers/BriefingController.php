<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Content\AboutPageSchema;
use App\Content\HomeSchema;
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
        $boot = [
            'user'  => $this->app->auth()->user()['username'],
            'fresh' => $this->app->content()->isFresh(),
            // Páginas e blocos que o sistema já tem (o questionário só deixa escolher entre eles).
            'pages' => [
                ['id' => 'home', 'name' => 'Home', 'path' => '/', 'blocks' => HomeSchema::BLOCKS],
                ['id' => 'about', 'name' => 'About', 'path' => '/about', 'blocks' => AboutPageSchema::BLOCKS],
                ['id' => 'services', 'name' => 'Services', 'path' => '/services', 'blocks' => ServicesPageSchema::BLOCKS],
            ],
        ];
        $html = $this->app->view()->render('pages/briefing', [
            'assets' => $this->app->assets(),
            'boot'   => $boot,
        ]);
        Http::sendHtml($html, public: false);
    }
}
