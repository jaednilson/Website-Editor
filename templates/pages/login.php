<?php
/**
 * Login do editor, com a identidade Caseart. Um passo por vez (AuthController):
 *  login · device (código do aparelho novo) · first (primeiro acesso) · setpass (criar senha)
 *  · forgot (esqueci a senha) · reset (código da redefinição)
 * @var string $step
 * @var string $csrf
 * @var string|null $error
 * @var string $username
 * @var string $email
 * @var bool $first
 * @var string $notice
 */
$describedBy = $error !== null ? ' aria-describedby="login-error"' : '';
$titles = [
    'login'   => ['Acesse seu painel', 'Entre para editar o conteúdo do site.'],
    'device'  => ['Confirme que é você', $email !== '' ? "Enviamos um código de 6 dígitos para {$email}." : 'Enviamos um código de 6 dígitos para o seu e-mail.'],
    'first'   => ['Primeiro acesso', 'Informe seu usuário e o código de 6 dígitos que você recebeu por e-mail.'],
    'setpass' => [$first ? 'Crie sua senha' : 'Crie uma nova senha', 'Use pelo menos 10 caracteres. Uma frase curta é fácil de lembrar e difícil de adivinhar.'],
    'forgot'  => ['Esqueci minha senha', 'Informe seu usuário. Enviaremos um código para o e-mail cadastrado.'],
    'phone'   => ['Editor só no computador', 'O editor do site não abre no celular. Para editar o conteúdo, entre pelo computador.'],
    'reset'   => ['Digite o código', 'Se o usuário estiver cadastrado, enviamos um código de 6 dígitos para o e-mail dele. Ele vale por 30 minutos.'],
];
[$title, $intro] = $titles[$step] ?? $titles['login'];
$code = static fn (string $d) => '<div class="login-field">
            <label for="code">Código</label>
            <input id="code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}"
              maxlength="7" required autofocus' . $d . '>
          </div>';
?>
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#f5f6f8" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#15171c" media="(prefers-color-scheme: dark)">
  <title><?= e($title) ?> | Caseart</title>
  <link rel="icon" href="/login-assets/caseart-icone.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/login-assets/login.css?v=3">
</head>
<body>
  <div class="login-shell">
    <header class="login-header">
      <div class="login-header__row">
        <img class="login-brand" src="/login-assets/caseart-horizontal.webp?v=818f7d33" width="4577" height="1403" alt="Caseart">
        <a class="login-back" href="/">
          <span aria-hidden="true">←</span> Voltar ao site
        </a>
      </div>
      <div class="login-header__rule" aria-hidden="true"></div>
    </header>

    <main class="login-main">
      <section class="login-card" aria-labelledby="login-title">
        <h1 id="login-title"><?= e($title) ?></h1>
        <p class="login-intro"><?= e($intro) ?></p>

        <?php if (($notice ?? '') !== '' && $error === null): ?>
          <p class="login-notice" role="status"><?= e($notice) ?></p>
        <?php endif; ?>

        <?php if ($error !== null): ?>
          <p class="login-error" id="login-error" role="alert"><?= e($error) ?></p>
        <?php endif; ?>

        <?php if ($step === 'device'): ?>
        <form class="login-form" method="post" action="/login/codigo">
          <input type="hidden" name="_csrf" value="<?= e($csrf) ?>">
          <?= $code($describedBy) ?>
          <button class="login-submit" type="submit">Confirmar e entrar</button>
        </form>
        <p class="login-links"><a href="/login">Voltar ao login</a></p>

        <?php elseif ($step === 'first'): ?>
        <form class="login-form" method="post" action="/login/primeiro-acesso">
          <input type="hidden" name="_csrf" value="<?= e($csrf) ?>">
          <div class="login-field">
            <label for="username">Usuário</label>
            <input id="username" name="username" type="text" autocomplete="username" autocapitalize="none"
              spellcheck="false" maxlength="40" required value="<?= e($username) ?>"<?= $describedBy ?>>
          </div>
          <?= str_replace(' autofocus', '', $code($describedBy)) ?>
          <button class="login-submit" type="submit">Continuar</button>
        </form>
        <p class="login-links"><a href="/login">Já tenho senha</a></p>

        <?php elseif ($step === 'setpass'): ?>
        <form class="login-form" method="post" action="/login/criar-senha">
          <input type="hidden" name="_csrf" value="<?= e($csrf) ?>">
          <input type="text" name="username" value="<?= e($username) ?>" autocomplete="username" hidden>
          <div class="login-field">
            <label for="password">Nova senha</label>
            <input id="password" name="password" type="password" autocomplete="new-password" minlength="10"
              maxlength="1024" required autofocus<?= $describedBy ?>>
          </div>
          <div class="login-field">
            <label for="password2">Repita a senha</label>
            <input id="password2" name="password2" type="password" autocomplete="new-password" minlength="10"
              maxlength="1024" required<?= $describedBy ?>>
          </div>
          <button class="login-submit" type="submit"><?= $first ? 'Criar senha e entrar' : 'Salvar e entrar' ?></button>
        </form>

        <?php elseif ($step === 'forgot'): ?>
        <form class="login-form" method="post" action="/login/esqueci">
          <input type="hidden" name="_csrf" value="<?= e($csrf) ?>">
          <div class="login-field">
            <label for="username">Usuário</label>
            <input id="username" name="username" type="text" autocomplete="username" autocapitalize="none"
              spellcheck="false" maxlength="128" required autofocus value="<?= e($username) ?>"<?= $describedBy ?>>
          </div>
          <button class="login-submit" type="submit">Enviar código</button>
        </form>
        <p class="login-links"><a href="/login">Voltar ao login</a></p>

        <?php elseif ($step === 'phone'): // smartphone (2026-12-17): sem formulário ?>
        <p class="login-links"><a href="/">Voltar ao site</a></p>

        <?php elseif ($step === 'reset'): ?>
        <form class="login-form" method="post" action="/login/redefinir">
          <input type="hidden" name="_csrf" value="<?= e($csrf) ?>">
          <?= $code($describedBy) ?>
          <button class="login-submit" type="submit">Continuar</button>
        </form>
        <p class="login-links"><a href="/login/esqueci">Pedir outro código</a><a href="/login">Voltar ao login</a></p>

        <?php else: ?>
        <form class="login-form" method="post" action="/login">
          <input type="hidden" name="_csrf" value="<?= e($csrf) ?>">
          <div class="login-field">
            <label for="username">Usuário</label>
            <input id="username" name="username" type="text" autocomplete="username" autocapitalize="none"
              spellcheck="false" maxlength="128" required value="<?= e($username) ?>"<?= $describedBy ?>>
          </div>
          <div class="login-field">
            <label for="password">Senha</label>
            <input id="password" name="password" type="password" autocomplete="current-password"
              maxlength="1024" required<?= $describedBy ?>>
          </div>
          <button class="login-submit" type="submit">Entrar no painel</button>
        </form>
        <p class="login-links"><a href="/login/esqueci">Esqueci minha senha</a><a href="/login/primeiro-acesso">Primeiro acesso</a></p>
        <?php endif; ?>

        <p class="login-note">Acesso exclusivo à equipe Caseart</p>
      </section>
    </main>
  </div>
</body>
</html>
