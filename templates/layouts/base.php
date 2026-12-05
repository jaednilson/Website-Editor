<?php
/**
 * Layout base de todas as páginas.
 * @var App\Core\App $app
 * @var array $meta  title, description
 * @var string $lang
 * @var string $header  HTML do componente header
 * @var string $footer  HTML do componente footer (global, como o header)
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
<meta name="theme-color" content="#0f2a44">
<link rel="icon" href="data:,">
<?= $preload ?? '' ?>
<style><?= $assets->inlineCss('frontend/site/site.css') ?></style>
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
<script>document.addEventListener("click",function(e){var b=e.target.closest(".site-header__toggle");if(!b)return;var h=b.closest(".site-header"),o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",o);h.classList.toggle("is-open",o)})</script>
<?php if ($editor): ?>
<script id="ed-boot" type="application/json"><?= json_encode($editor, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
<?php endif; ?>
</body>
</html>
