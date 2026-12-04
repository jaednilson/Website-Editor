<?php
/**
 * Componente Home: sequência de blocos de 100vh (altura visível abaixo do header).
 * Fonte única do markup: site e editor.
 * @var array $data      conteúdo normalizado (HomeSchema)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\HomeSchema;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$b = $data['banner'];
$bg = $b['background'];
$classes = 'home-block home-banner home-banner--' . $b['align'] . ' home-banner--v-' . $b['valign']
    . (color_is_dark($bg['color']) ? ' home-banner--dark' : ' home-banner--light');
$style = "--banner-bg:{$bg['color']};--banner-overlay:" . ($bg['overlay'] / 100)
    . ";--banner-focus:{$bg['focus']};--banner-title:{$b['titleSize']}px;--banner-sub:{$b['subtitleSize']}px;--banner-w:{$b['contentWidth']}px";
?>
<div class="home"<?= $ed(['component' => 'home']) ?>>
  <?php // Bloco 1 — banner principal ?>
  <section class="<?= e($classes) ?>" style="<?= e($style) ?>" aria-labelledby="banner-title"<?= $ed(['type' => 'banner', 'label' => 'Banner (bloco 1)']) ?>>
    <style><?= HomeSchema::css($b) ?></style>
    <?php if ($bg['image']): ?>
      <div class="home-banner__bg" aria-hidden="true">
        <?= Img::tag($bg['image'], [
            'alt' => '', 'class' => 'home-banner__bg-img', 'sizes' => '100vw', 'priority' => true,
            'width' => $bg['image']['width'], 'height' => $bg['image']['height'],
        ]) ?>
      </div>
    <?php endif; ?>
    <div class="container home-banner__inner">
      <div class="home-banner__content">
        <h1 class="home-banner__title" id="banner-title"<?= $ed(['type' => 'banner-title', 'label' => 'Título', 'text' => 'banner.title']) ?>><?= e($b['title']) ?></h1>
        <?php if ($b['subtitleVisible']): ?>
          <p class="home-banner__subtitle"<?= $ed(['type' => 'banner-subtitle', 'label' => 'Subtítulo', 'text' => 'banner.subtitle']) ?>><?= e($b['subtitle']) ?></p>
        <?php endif; ?>
        <?php if ($b['button']['visible']): ?>
          <div class="home-banner__actions">
            <a class="btn btn--accent home-banner__btn" href="<?= e($b['button']['href']) ?>"<?= $ed(['type' => 'banner-button', 'label' => 'Botão']) ?>>
              <span<?= $ed(['text' => 'banner.button.label']) ?>><?= e($b['button']['label']) ?></span>
            </a>
          </div>
        <?php endif; ?>
      </div>
    </div>
  </section>
</div>
