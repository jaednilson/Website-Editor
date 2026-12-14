<?php
/**
 * Configuração do projeto (/setup, SetupController): só no computador local.
 * Instalação nova (sem storage/project.json) cai aqui; depois serve para mudar a configuração sem reinstalar.
 * Visual da tela de login (login-assets/login.css) + setup-assets/setup.css; passos em setup-assets/setup.js.
 * @var string $csrf
 * @var array $state  configured, project, recipient, mail, deploy (sem senhas nem token)
 * @var string $version
 */
$p = $state['project'];
$m = $state['mail'];
$d = $state['deploy'];
$smtpOn = !empty($m['passwordSaved']);
// Idioma padrão: lista com nome por extenso (o valor gravado é o código)
$langs = ['pt-BR' => 'Português (Brasil)', 'en-US' => 'Inglês (Estados Unidos)'];
if (!isset($langs[$p['lang']])) {
    $langs[$p['lang']] = $p['lang']; // código salvo fora da lista continua selecionável
}
$field = static function (string $id, string $label, string $value, string $attrs = '', string $hint = ''): string {
    return '<div class="login-field" data-field="' . e($id) . '">'
        . '<label for="' . e($id) . '">' . e($label) . '</label>'
        . '<input id="' . e($id) . '" name="' . e($id) . '" value="' . e($value) . '" ' . $attrs . '>'
        . ($hint !== '' ? '<p class="setup-hint">' . $hint . '</p>' : '')
        . '<p class="setup-field-error" hidden></p>'
        . '</div>';
};
?>
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Configuração do projeto | Edweb</title>
  <link rel="icon" href="/login-assets/caseart-icone.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/login-assets/login.css?v=2">
  <link rel="stylesheet" href="/setup-assets/setup.css?v=2">
</head>
<body>
  <div class="login-shell">
    <header class="login-header">
      <div class="login-header__row">
        <img class="login-brand" src="/login-assets/caseart-horizontal.webp?v=818f7d33" width="4577" height="1403" alt="Caseart">
        <span class="setup-version">Edweb <?= e($version) ?></span>
      </div>
      <div class="login-header__rule" aria-hidden="true"></div>
    </header>

    <main class="login-main">
      <section class="login-card setup-card" aria-labelledby="setup-title">
        <h1 id="setup-title">Configuração do projeto</h1>
        <p class="login-intro"><?= $state['configured']
            ? 'Ajuste a configuração deste projeto. Cada passo é salvo separadamente.'
            : 'Projeto novo: preencha os passos abaixo. Os passos 2 e 3 podem ser feitos depois.' ?></p>

        <ol class="setup-steps" aria-label="Passos">
          <li><button type="button" data-goto="1">1. Projeto</button></li>
          <li><button type="button" data-goto="2">2. E-mails</button></li>
          <li><button type="button" data-goto="3">3. Subir projeto</button></li>
          <li><button type="button" data-goto="4">4. Concluir</button></li>
        </ol>

        <p class="setup-msg" role="status" hidden></p>

        <!-- 1. Projeto -->
        <form class="login-form setup-step" data-step="1" data-api="project" novalidate>
          <h2>Projeto</h2>
          <?= $field('name', 'Nome da empresa', $p['name'], 'type="text" maxlength="80" required autocomplete="organization"',
              'Aparece, por exemplo, no assunto dos e-mails do formulário de contato.') ?>
          <?= $field('domain', 'Domínio do site', $p['domain'], 'type="text" maxlength="253" required autocapitalize="none" spellcheck="false" placeholder="minhaempresa.com.br"',
              'Sem https:// e sem www. Também é o domínio usado pelo Subir projeto.') ?>
          <div class="login-field" data-field="lang">
            <label for="lang">Idioma padrão do site</label>
            <select id="lang" name="lang">
              <?php foreach ($langs as $code => $label): ?>
              <option value="<?= e($code) ?>"<?= $code === $p['lang'] ? ' selected' : '' ?>><?= e($label) ?></option>
              <?php endforeach; ?>
            </select>
            <p class="setup-hint">Pode ser trocado depois em Configurações do site.</p>
            <p class="setup-field-error" hidden></p>
          </div>
          <?= $field('port', 'Porta local', (string) $p['port'], 'type="number" min="1024" max="65535" required inputmode="numeric"',
              'Endereço do editor neste computador (127.0.0.1:<b>porta</b>). Use uma porta diferente em cada projeto para abrir vários ao mesmo tempo.') ?>
          <div class="setup-actions">
            <button class="login-submit" type="submit">Salvar e avançar</button>
          </div>
        </form>

        <!-- 2. E-mails -->
        <form class="login-form setup-step" data-step="2" data-api="mail" novalidate hidden>
          <h2>E-mails</h2>
          <?= $field('recipient', 'E-mail que recebe as mensagens do site', $state['recipient'], 'type="email" maxlength="254" autocomplete="email" placeholder="contato@minhaempresa.com.br"',
              'Para onde vão as mensagens do formulário de contato. Nunca aparece no site.') ?>
          <label class="setup-check"><input type="checkbox" name="smtpOn" <?= $smtpOn ? 'checked' : '' ?>> Configurar o envio (SMTP) agora</label>
          <fieldset class="setup-smtp" <?= $smtpOn ? '' : 'hidden' ?>>
            <legend>Conta que envia (SMTP)</legend>
            <?= $field('smtpHost', 'Servidor SMTP', $m['host'], 'type="text" autocapitalize="none" spellcheck="false"') ?>
            <div class="setup-row">
              <?= $field('smtpPort', 'Porta', (string) $m['port'], 'type="number" min="1" max="65535" inputmode="numeric"') ?>
              <div class="login-field" data-field="smtpSecurity">
                <label for="smtpSecurity">Segurança</label>
                <select id="smtpSecurity" name="smtpSecurity">
                  <option value="ssl"<?= $m['security'] === 'ssl' ? ' selected' : '' ?>>SSL (465)</option>
                  <option value="tls"<?= $m['security'] === 'tls' ? ' selected' : '' ?>>TLS (587)</option>
                </select>
              </div>
            </div>
            <?= $field('smtpUser', 'Conta (e-mail completo)', $m['user'], 'type="email" autocapitalize="none" spellcheck="false" autocomplete="off"') ?>
            <?= $field('smtpFrom', 'Nome do remetente', $m['fromName'], 'type="text" maxlength="80"') ?>
            <?= $field('smtpPassword', 'Senha da conta de e-mail', '', 'type="password" autocomplete="new-password"' . ($smtpOn ? ' placeholder="•••••••• (salva — deixe em branco para manter)"' : ''),
                'Fica criptografada neste computador.') ?>
          </fieldset>
          <div class="setup-actions">
            <button class="login-submit" type="submit">Salvar e avançar</button>
            <button class="setup-secondary" type="button" data-test="mail-test">Enviar e-mail de teste</button>
            <button class="setup-link" type="button" data-skip>Pular por enquanto</button>
          </div>
        </form>

        <!-- 3. Subir projeto (cPanel) -->
        <form class="login-form setup-step" data-step="3" data-api="deploy" novalidate hidden>
          <h2>Subir projeto (cPanel)</h2>
          <p class="setup-hint">Hospedagem para onde o botão “Subir projeto” envia o site. O domínio é o do passo 1.</p>
          <?= $field('cpHost', 'Endereço do cPanel', $d['host'], 'type="text" autocapitalize="none" spellcheck="false"') ?>
          <div class="setup-row">
            <?= $field('cpPort', 'Porta', (string) $d['port'], 'type="number" min="1" max="65535" inputmode="numeric"') ?>
            <?= $field('cpUser', 'Usuário do cPanel', $d['user'], 'type="text" autocapitalize="none" spellcheck="false" autocomplete="off"') ?>
          </div>
          <?= $field('cpHome', 'Pasta inicial', $d['homeDir'], 'type="text" autocapitalize="none" spellcheck="false"') ?>
          <?= $field('cpBase', 'Pasta dos projetos', $d['baseDir'], 'type="text" autocapitalize="none" spellcheck="false"',
              'O site fica em: pasta inicial / pasta dos projetos / domínio.') ?>
          <?= $field('cpToken', 'Token de API do cPanel', '', 'type="password" autocomplete="off"' . (!empty($d['tokenSaved']) ? ' placeholder="•••••••• (salvo — deixe em branco para manter)"' : ''),
              'cPanel › Segurança › Gerenciar Tokens de API. Fica criptografado com a senha de upload.') ?>
          <?= $field('cpPassword', 'Senha de upload', '', 'type="password" autocomplete="new-password" minlength="8"',
              'Pelo menos 8 caracteres. É pedida a cada “Subir projeto” e nunca é gravada.') ?>
          <div class="setup-actions">
            <button class="login-submit" type="submit">Salvar e avançar</button>
            <button class="setup-secondary" type="button" data-test="deploy-test">Testar conexão</button>
            <button class="setup-link" type="button" data-skip>Pular por enquanto</button>
          </div>
        </form>

        <!-- 4. Concluir -->
        <section class="setup-step" data-step="4" hidden>
          <h2>Concluir</h2>
          <ul class="setup-summary"></ul>
          <div class="setup-actions">
            <a class="login-submit setup-open" href="/">Abrir o site e o editor</a>
          </div>
        </section>
      </section>
    </main>
  </div>
  <script id="setup-boot" type="application/json"><?= json_encode(['csrf' => $csrf, 'state' => $state], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
  <script src="/setup-assets/setup.js?v=2"></script>
</body>
</html>
