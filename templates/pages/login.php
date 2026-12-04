<?php
/**
 * Login do editor (não indexado, sem dependências externas).
 * @var string $csrf @var string|null $error @var string $username
 */
?>
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Entrar no editor</title>
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f5f8;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1b1f24}
.card{width:min(380px,92vw);background:#fff;border:1px solid #e3e7ec;border-radius:12px;padding:32px;box-shadow:0 10px 30px rgba(15,42,68,.08)}
h1{margin:0 0 4px;font-size:1.375rem;color:#0f2a44}p{margin:0 0 24px;color:#5b6672;font-size:.9375rem}
label{display:block;font-weight:600;font-size:.875rem;margin:0 0 6px}
input{width:100%;padding:11px 12px;border:1px solid #c9d1db;border-radius:8px;font:inherit;margin-bottom:16px}
input:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
button{width:100%;padding:12px;border:0;border-radius:8px;background:#0f2a44;color:#fff;font:600 1rem/1 inherit;cursor:pointer}
button:hover{background:#163a5e}.error{background:#fdecec;color:#9b1c1c;border-radius:8px;padding:10px 12px;margin-bottom:16px;font-size:.875rem}
a{color:#2563eb;font-size:.875rem}
</style>
</head>
<body>
<main class="card">
  <h1>Editor do site</h1>
  <p>Entre para editar o conteúdo.</p>
  <?php if ($error): ?><div class="error" role="alert"><?= e($error) ?></div><?php endif; ?>
  <form method="post" action="/login" autocomplete="on">
    <input type="hidden" name="_csrf" value="<?= e($csrf) ?>">
    <label for="username">Usuário</label>
    <input id="username" name="username" type="text" autocomplete="username" required value="<?= e($username) ?>" autofocus>
    <label for="password">Senha</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required>
    <button type="submit">Entrar</button>
  </form>
  <p style="margin:16px 0 0"><a href="/">← Voltar ao site</a></p>
</main>
</body>
</html>
