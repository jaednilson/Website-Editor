<?php
/** @var array $slides Slides ativos, com as chaves originais no conteúdo. */
use App\Content\BannerSlider;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$first = array_key_first($slides);
?>
<banner-slider class="site-banner__slider"<?= $ed(['type' => 'banner-slider', 'label' => 'Slider rotativo']) ?>>
  <?php foreach ($slides as $i => $slide): ?>
    <?php $active = $i === $first; $image = $slide['image']; $path = "banner.slider.slides.{$i}"; ?>
    <div class="banner-slider__slide<?= $active ? ' is-current' : '' ?>"<?= $active ? '' : ' inert' ?>>
      <?php if ($image): ?>
        <?= Img::tag($image, [
            'alt' => '', 'class' => 'banner-slider__image', 'sizes' => '100vw', 'priority' => $active,
            'width' => $image['width'], 'height' => $image['height'],
        ]) ?>
      <?php else: ?>
        <div class="banner-slider__placeholder" aria-hidden="true">
          <?= Img::placeholder(BannerSlider::PRESET, 'banner-slider__placeholder-frame') ?>
        </div>
      <?php endif; ?>
      <?php if ($slide['href'] !== ''): ?>
        <a class="banner-slider__link" href="<?= e($slide['href']) ?>"
          aria-label="<?= e($slide['title'] ?: ($slide['subtitle'] ?: $slide['href'])) ?>"></a>
      <?php endif; ?>
      <?php if ($slide['title'] !== '' || $slide['subtitle'] !== '' || $slide['text'] !== ''): ?>
        <div class="container banner-slider__caption">
          <div class="banner_slider_textos">
            <?php if ($slide['title'] !== ''): ?>
              <h2 class="banner-slider__title"<?= $ed(['text' => "{$path}.title"]) ?>><?= t($slide['title']) ?></h2>
            <?php endif; ?>
            <?php if ($slide['subtitle'] !== ''): ?>
              <p class="banner-slider__subtitle"<?= $ed(['text' => "{$path}.subtitle"]) ?>><?= t($slide['subtitle']) ?></p>
            <?php endif; ?>
            <?php if ($slide['text'] !== ''): ?>
              <p class="banner-slider__text"<?= $ed(['text' => "{$path}.text"]) ?>><?= t($slide['text']) ?></p>
            <?php endif; ?>
          </div>
        </div>
      <?php endif; ?>
    </div>
  <?php endforeach; ?>
</banner-slider>
