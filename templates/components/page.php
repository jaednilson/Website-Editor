<?php
/**
 * Página nova do Gerenciamento de páginas (2026-12-18; App\Content\SitePages): header, Topo da página e footer.
 * O contorno leva o id genérico da página (.page-04, .page-05…). No editor o componente é "page".
 * @var array  $data     conteúdo normalizado (CustomPageSchema)
 * @var bool   $editable usuário master logado: adiciona marcações data-ed-*
 * @var string $pageKey  componente da página ("page-04")
 */
use App\Content\BlockAddons;
use App\Content\BlockBg;
use App\Content\BlockName;
use App\Content\CustomPageSchema;
use App\Content\PageBlocks;
use App\Content\SitePages;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$dark = static fn (string $color): string => (color_is_dark($color) ? ' is-dark' : '') . color_tone($color);
$style = static fn (string $block, array $b): string => '<style>' . CustomPageSchema::pageCss($block, $b) . '</style>' . BlockBg::html($b['bg'] ?? null)
    . BlockAddons::image($block, $b, $editable);

$h = $data['hero'];
$hb = $h['background'];
?>
<div class="<?= e(SitePages::idOf($pageKey)) ?>"<?= $ed(['component' => 'page']) ?>>
  <?php $html = []; ob_start(); ?>
  <?php $comp = 'page'; $crumb = SitePages::nameOf($pageKey); include __DIR__ . '/blocks/page-hero.php'; // Topo da página: o mesmo de todas as páginas ?>
  <?php $html['hero'] = ob_get_clean(); ?>
  <?= PageBlocks::render($data['blocks'], $html, ['hero' => BlockName::displayName($data, 'hero', 'Topo da página')], $editable) ?>
</div>
