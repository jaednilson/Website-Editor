<?php
declare(strict_types=1);

namespace App\Core;

/** Renderizador de templates PHP (cada componente é um arquivo em /templates). */
final class View
{
    /**
     * @param bool $markSource só no npm run dev local: envolve a saída de cada template em
     *   <!--ed-src:templates/....php--> … <!--/ed-src--> para o .htmlview do Inspector Classes saber
     *   de qual arquivo veio cada tag. No site publicado é sempre false (o HTML sai limpo).
     */
    public function __construct(private readonly string $dir, private readonly bool $markSource = false)
    {
    }

    public function render(string $template, array $vars = []): string
    {
        $file = $this->dir . '/' . $template . '.php';
        if (!is_file($file)) {
            throw new \RuntimeException("Template não encontrado: {$template}");
        }
        $vars['view'] = $this;

        $html = (static function (string $__file, array $__vars): string {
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
        return $this->markSource ? self::mark($template, $html) : $html;
    }

    /** Marca a origem (não marca CSS, que vai dentro de <style>, nem o documento com <!DOCTYPE>: o comentário antes dele muda o modo do navegador). */
    private static function mark(string $template, string $html): string
    {
        if (str_ends_with($template, '.css') || stripos(ltrim($html), '<!doctype') === 0 || trim($html) === '') {
            return $html;
        }
        return '<!--ed-src:templates/' . $template . '.php-->' . $html . '<!--/ed-src-->';
    }
}
