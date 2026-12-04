<?php
declare(strict_types=1);

namespace App\Core;

/** Renderizador de templates PHP (cada componente é um arquivo em /templates). */
final class View
{
    public function __construct(private readonly string $dir)
    {
    }

    public function render(string $template, array $vars = []): string
    {
        $file = $this->dir . '/' . $template . '.php';
        if (!is_file($file)) {
            throw new \RuntimeException("Template não encontrado: {$template}");
        }
        $vars['view'] = $this;

        return (static function (string $__file, array $__vars): string {
            extract($__vars, EXTR_SKIP);
            ob_start();
            try {
                require $__file;
                return (string) ob_get_clean();
            } catch (\Throwable $e) {
                ob_end_clean();
                throw $e;
            }
        })($file, $vars);
    }
}
