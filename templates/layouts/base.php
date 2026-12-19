<?php
/**
 * Layout base de todas as páginas.
 * @var App\Core\App $app
 * @var array $meta  title, description
 * @var string $lang
 * @var string $themeColor cor da interface do navegador
 * @var string $header  HTML do componente header
 * @var string $footer  HTML do componente footer (global, como o header)
 * @var string $cookies HTML do Cookie Consent Banner (global)
 * @var string $site    configurações globais (só variáveis CSS; depois do header para valer mais)
 * @var string $content HTML da página
 * @var array|null $editor dados de boot do editor (somente usuário master)
 */
$assets = $app->assets();
?>
<!doctype html>
<html lang="<?= e($lang) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($meta['title']) ?></title>
<meta name="description" content="<?= e($meta['description']) ?>">
<meta name="theme-color" content="<?= e($themeColor) ?>">
<?php if (!empty($favicon['variants'])): ?>
<?php // Favicon (Header › Favicon): a menor variante na aba; 180 px no iPhone; 192 px no Android
$fv = static function (int $w) use ($favicon): array {
    $best = null;
    foreach ($favicon['variants'] as $v) {
        if ($best === null || abs($v['w'] - $w) < abs($best['w'] - $w)) {
            $best = $v;
        }
    }
    return $best;
};
$small = $fv(32); $apple = $fv(180); $large = $fv(192);
?>
<link rel="icon" type="image/png" sizes="<?= $small['w'] ?>x<?= $small['w'] ?>" href="<?= e($small['src']) ?>">
<link rel="icon" type="image/png" sizes="<?= $large['w'] ?>x<?= $large['w'] ?>" href="<?= e($large['src']) ?>">
<link rel="apple-touch-icon" sizes="<?= $apple['w'] ?>x<?= $apple['w'] ?>" href="<?= e($apple['src']) ?>">
<?php else: ?>
<link rel="icon" href="data:,">
<?php endif; ?>
<?= $preload ?? '' ?>
<style id="site-css"><?= $assets->inlineCss('frontend/site/site.css') ?></style>
<?php if ($editor): ?>
<meta name="robots" content="noindex">
<?= $assets->entryTags('frontend/editor/main.jsx') ?>
<?php endif; ?>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<?= $header ?>
<?= $site ?>
<main id="main" tabindex="-1">
<?= $content ?>
</main>
<?= $footer ?>
<?= $cookies ?? '' ?>
<script>
(() => {
  const update = () => document.documentElement.classList.toggle('page-scrolled', window.scrollY > 0);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('pageshow', update);
  update();
})();
</script>
<?php if (!empty($bannerSlider)): ?>
<?= $app->view()->render('scripts/banner-slider') ?>
<?php endif; ?>
<?php if (str_contains($content, 'page-process')): ?>
<?= $app->view()->render('scripts/process-locks') ?>
<?php endif; ?>
<script>document.addEventListener("click",function(e){var b=e.target.closest(".site-header__toggle");if(!b){var h=document.querySelector(".site-header.is-open");if(h&&!e.target.closest(".site-nav")){h.classList.remove("is-open");var t=h.querySelector(".site-header__toggle");t&&t.setAttribute("aria-expanded","false")}return}var h=b.closest(".site-header"),o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",o);h.classList.toggle("is-open",o)})</script>
<?php if ($editor): ?>
<script id="ed-boot" type="application/json"><?= json_encode($editor, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
<?php endif; ?>
</body>
</html>
