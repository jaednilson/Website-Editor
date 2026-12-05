<?php
/**
 * Tela do questionário de briefing (app React próprio, estilo Caseart Documents).
 * Não indexada; só o usuário master chega aqui.
 * @var App\Core\Assets $assets
 * @var array $boot
 */
?>
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Novo site — questionário</title>
<link rel="icon" href="data:,">
<?= $assets->entryTags('frontend/briefing/main.jsx') ?>
</head>
<body>
<div id="briefing-root"></div>
<script id="briefing-boot" type="application/json"><?= json_encode($boot, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
</body>
</html>
