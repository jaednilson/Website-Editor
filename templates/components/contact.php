<?php
/**
 * Componente Contact (página /contact): topo + formulário com as informações de contato ao lado.
 * Fonte única do markup: site e editor. O e-mail de destino (form.recipient) NUNCA é impresso aqui.
 * @var array $data      conteúdo normalizado (ContactPageSchema) + _state (envio: status, errors, values, token)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\ContactPageSchema;
use App\Content\FooterSchema;
use App\Content\PageBlocks;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$dark = static fn (string $color): string => color_is_dark($color) ? ' is-dark' : '';
$style = static fn (string $block, array $b): string => '<style>' . ContactPageSchema::contactCss($block, $b) . '</style>';
$svg = static fn (string $d, int $size = 20): string => '<svg viewBox="0 0 24 24" width="' . $size . '" height="' . $size . '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' . e($d) . '"/></svg>';
$socialIcon = [
    'Facebook'  => 'M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v3.5H8V21h3.5v-7.5h3l.5-3.5h-3.5V7.8c0-.7.4-1.3 1.3-1.3H15z',
    'Instagram' => 'M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3zM12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6zM17.2 6.8h.01',
];
$linkIcon = 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1';

$state = ($data['_state'] ?? []) + ['status' => '', 'errors' => [], 'values' => [], 'token' => ''];
$errors = $state['errors'];
$val = static fn (string $k): string => e($state['values'][$k] ?? '');

$h = $data['hero'];
$hb = $h['background'];
?>
<div class="contact-page"<?= $ed(['component' => 'contact']) ?>>
  <?php $html = []; ob_start(); ?>
  <?php // Topo da página: h1, subtítulo e trilha (imagem opcional = LCP, pré-carregada no <head>) ?>
  <section class="site-banner-small site-banner-small--<?= e($h['align']) ?><?= $dark($hb['color']) ?>"
    style="<?= e("--hero-bg:{$hb['color']};--hero-overlay:" . ($hb['overlay'] / 100) . ";--hero-focus:{$hb['focus']};--hero-title:{$h['titleSize']}px") ?>"
    aria-labelledby="hero-title"<?= $ed(['type' => 'hero', 'label' => 'Topo da página']) ?>>
    <?= $style('hero', $h) ?>
    <?php if ($hb['image']): ?>
      <div class="site-banner-small__bg" aria-hidden="true">
        <?= Img::tag($hb['image'], [
            'alt' => '', 'class' => 'site-banner-small__bg-img', 'sizes' => '100vw', 'priority' => true,
            'width' => $hb['image']['width'], 'height' => $hb['image']['height'],
        ]) ?>
      </div>
    <?php endif; ?>
    <div class="container site-banner-small__inner">
      <?php if ($h['breadcrumbVisible']): ?>
        <nav class="site-banner-small__crumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">Contact</li>
          </ol>
        </nav>
      <?php endif; ?>
      <h1 class="site-banner-small__title" id="hero-title"<?= $ed(['type' => 'hero-title', 'label' => 'Título', 'text' => 'hero.title']) ?>><?= t($h['title']) ?></h1>
      <?php if ($h['subtitleVisible']): ?>
        <p class="site-banner-small__subtitle"<?= $ed(['type' => 'hero-subtitle', 'label' => 'Subtítulo', 'text' => 'hero.subtitle']) ?>><?= t($h['subtitle']) ?></p>
      <?php endif; ?>
    </div>
  </section>
  <?php $html['hero'] = ob_get_clean(); ob_start(); ?>

  <?php
  // Formulário + informações de contato ao lado
  $f = $data['form'];
  $L = $f['labels'];
  $infoOn = $f['infoVisible'] && ($f['info'] || $f['social']);
  $field = static function (string $name, string $label, string $control, bool $required, ?string $hint = null) use ($errors): string {
      $err = $errors[$name] ?? null;
      $req = $required ? ' <span class="page-contact__req" aria-hidden="true">*</span>' : ' <span class="page-contact__opt">(optional)</span>';
      return '<div class="page-contact__field' . ($err ? ' has-error' : '') . '">'
          . '<label class="page-contact__label" for="cf-' . $name . '">' . e($label) . $req . '</label>'
          . $control
          . ($err ? '<p class="page-contact__error" id="cf-' . $name . '-error">' . e($err) . '</p>' : '')
          . '</div>';
  };
  $attrs = static function (string $name, bool $required) use ($errors): string {
      return ' id="cf-' . $name . '" name="' . $name . '"' . ($required ? ' required aria-required="true"' : '')
          . (isset($errors[$name]) ? ' aria-invalid="true" aria-describedby="cf-' . $name . '-error"' : '');
  };
  ?>
  <section class="site-block page-contact<?= $infoOn ? ' page-contact--has-info' : '' ?><?= $dark($f['background']) ?>"
    id="contact-form" style="<?= e("--block-bg:{$f['background']};--block-title:{$f['titleSize']}px") ?>"
    aria-labelledby="form-title"<?= $ed(['type' => 'form', 'label' => 'Formulário de contato']) ?>>
    <?= $style('form', $f) ?>
    <div class="container site-block__inner page-contact__inner">
      <div class="page-contact__main">
        <div class="page-head page-head--<?= e($f['headAlign']) ?>">
          <h2 class="page-head__title" id="form-title"<?= $ed(['type' => 'form-title', 'label' => 'Título', 'text' => 'form.title']) ?>><?= t($f['title']) ?></h2>
          <?php if ($f['subtitleVisible']): ?>
            <p class="page-head__subtitle"<?= $ed(['type' => 'form-subtitle', 'label' => 'Subtítulo', 'text' => 'form.subtitle']) ?>><?= t($f['subtitle']) ?></p>
          <?php endif; ?>
        </div>

        <?php // Mensagens de envio: anunciadas por leitores de tela (role status/alert) ?>
        <?php if ($state['status'] === 'sent'): ?>
          <p class="page-contact__notice page-contact__notice--ok" role="status" tabindex="-1" id="contact-notice"><?= e($f['successMessage']) ?></p>
        <?php elseif ($state['status'] === 'failed' || isset($errors['_form'])): ?>
          <p class="page-contact__notice page-contact__notice--error" role="alert" tabindex="-1" id="contact-notice"><?= e($errors['_form'] ?? $f['errorMessage']) ?></p>
        <?php elseif ($state['status'] === 'invalid'): ?>
          <p class="page-contact__notice page-contact__notice--error" role="alert" tabindex="-1" id="contact-notice">Please check the highlighted fields.</p>
        <?php endif; ?>

        <form class="page-contact__form" method="post" action="/contact#contact-form" novalidate<?= $ed(['type' => 'form-fields', 'label' => 'Campos do formulário']) ?>>
          <input type="hidden" name="_token" value="<?= e($state['token']) ?>">
          <?php // Campo-isca: invisível para pessoas; robôs costumam preencher ?>
          <div class="page-contact__hp" aria-hidden="true">
            <label for="cf-website">Website</label>
            <input type="text" id="cf-website" name="website" tabindex="-1" autocomplete="off">
          </div>
          <div class="page-contact__grid">
            <?= $field('name', $L['name'], '<input class="page-contact__input" type="text" autocomplete="name" maxlength="80" value="' . $val('name') . '"' . $attrs('name', true) . '>', true) ?>
            <?= $field('email', $L['email'], '<input class="page-contact__input" type="email" autocomplete="email" inputmode="email" maxlength="120" value="' . $val('email') . '"' . $attrs('email', true) . '>', true) ?>
            <?= $field('phone', $L['phone'], '<input class="page-contact__input" type="tel" autocomplete="tel" inputmode="tel" maxlength="30" value="' . $val('phone') . '"' . $attrs('phone', false) . '>', false) ?>
            <?php if ($f['services']): ?>
              <?php
              $opts = '<option value="">Select a service</option>';
              foreach ($f['services'] as $svc) {
                  $opts .= '<option' . (($state['values']['service'] ?? '') === $svc ? ' selected' : '') . '>' . e($svc) . '</option>';
              }
              ?>
              <?= $field('service', $L['service'], '<select class="page-contact__input page-contact__select"' . $attrs('service', false) . '>' . $opts . '</select>', false) ?>
            <?php endif; ?>
          </div>
          <?= $field('message', $L['message'], '<textarea class="page-contact__input page-contact__textarea" rows="6" maxlength="3000"' . $attrs('message', true) . '>' . $val('message') . '</textarea>', true) ?>
          <p class="page-contact__note">Fields marked <span aria-hidden="true">*</span><span class="sr-only">with an asterisk</span> are required.</p>
          <button type="submit" class="btn btn--accent page-contact__btn"<?= $ed(['type' => 'form-button', 'label' => 'Botão']) ?>><?= e($L['submit']) ?></button>
        </form>
      </div>

      <?php if ($infoOn): ?>
        <aside class="page-contact__info" aria-labelledby="info-title"<?= $ed(['type' => 'form-info', 'label' => 'Informações de contato']) ?>>
          <?php if ($f['infoTitle'] !== ''): ?>
            <h3 class="page-contact__info-title" id="info-title"<?= $ed(['text' => 'form.infoTitle']) ?>><?= e($f['infoTitle']) ?></h3>
          <?php endif; ?>
          <?php if ($f['info']): ?>
            <ul class="page-contact__list" role="list">
              <?php foreach ($f['info'] as $i => $item): ?>
                <li class="page-contact__item">
                  <span class="page-contact__icon"><?= $svg(FooterSchema::INFO_TYPES[$item['type']]['icon']) ?></span>
                  <?php if ($item['type'] === 'phone'): ?>
                    <a href="tel:<?= e($item['value']) ?>"<?= $ed(['text' => "form.info.{$i}.label"]) ?>><?= e($item['label']) ?></a>
                  <?php elseif ($item['type'] === 'email'): ?>
                    <a href="mailto:<?= e($item['value']) ?>"<?= $ed(['text' => "form.info.{$i}.label"]) ?>><?= e($item['label']) ?></a>
                  <?php else: ?>
                    <span<?= $ed(['text' => "form.info.{$i}.label"]) ?>><?= e($item['label']) ?></span>
                  <?php endif; ?>
                </li>
              <?php endforeach; ?>
            </ul>
          <?php endif; ?>
          <?php if ($f['social']): ?>
            <ul class="page-contact__social" role="list" aria-label="Social media">
              <?php foreach ($f['social'] as $url): ?>
                <?php $name = ContactPageSchema::socialName($url); ?>
                <li>
                  <a href="<?= e($url) ?>" target="_blank" rel="noopener noreferrer" aria-label="<?= e($name) ?> (opens in a new tab)">
                    <?= $svg($socialIcon[$name] ?? $linkIcon, 20) ?><span><?= e($name) ?></span>
                  </a>
                </li>
              <?php endforeach; ?>
            </ul>
          <?php endif; ?>
        </aside>
      <?php endif; ?>
    </div>
    <?php if ($state['status'] !== ''): ?>
      <script>document.getElementById("contact-notice")?.focus()</script>
    <?php endif; ?>
  </section>
  <?php $html['form'] = ob_get_clean(); ?>
  <?= PageBlocks::render($data['blocks'], $html, ['hero' => 'Topo da página', 'form' => 'Formulário de contato'], $editable) ?>
</div>
