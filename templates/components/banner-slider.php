<?php
/** @var array $slides Slides ativos, com as chaves originais no conteúdo. */
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$first = array_key_first($slides);
?>
<banner-slider class="site-banner__slider"<?= $ed(['type' => 'banner-slider', 'label' => 'Slider rotativo']) ?>>
  <?php foreach ($slides as $i => $slide): ?>
    <?php
    $active = $i === $first;
    $image = $slide['image'];
    $video = $slide['video'];
    $path = "banner.slider.slides.{$i}";
    $button = $slide['button'];
    $hasButton = $button['label'] !== '' && $button['href'] !== '';
    $onColor = static fn (string $color): string => hex_color($color) === null ? '' : (color_is_dark($color) ? '#ffffff' : '#1b1f24');
    $colors = array_filter([
        '--slider-background' => $slide['background'],
        '--slider-text-default' => !$image && !$video ? $onColor($slide['background']) : '',
        '--slider-title-color' => $slide['colors']['title'],
        '--slider-subtitle-color' => $slide['colors']['subtitle'],
        '--slider-text-color' => $slide['colors']['text'],
        '--slider-button-color' => $button['color'],
        '--slider-button-hover' => $button['hoverColor'],
        '--slider-button-ink' => $button['textColor'] ?: $onColor($button['color']),
        '--slider-button-hover-ink' => $button['hoverTextColor'] ?: $onColor($button['hoverColor']),
    ]);
    $style = implode(';', array_map(static fn ($name, $color) => "{$name}:{$color}", array_keys($colors), $colors));
    ?>
    <div class="banner-slider__slide<?= $image || $video ? ' banner-slider__slide--media' : '' ?><?= $active ? ' is-current' : '' ?>"
      <?= $style === '' ? '' : 'style="' . e($style) . '"' ?><?= $active ? '' : ' inert' ?>>
      <div class="banner-slider__surface">
        <?php if ($video): ?>
          <?php $poster = $image ? $image['variants'][array_key_last($image['variants'])]['src'] : ''; ?>
          <video class="banner-slider__video" src="<?= e($video['src']) ?>"<?= $poster === '' ? '' : ' poster="' . e($poster) . '"' ?>
            muted loop playsinline preload="none" aria-hidden="true"></video>
        <?php elseif ($image): ?>
          <?= Img::tag($image, [
              'alt' => '', 'class' => 'banner-slider__image', 'sizes' => '100vw', 'priority' => $active,
              'width' => $image['width'], 'height' => $image['height'],
          ]) ?>
        <?php endif; ?>
        <?php if ($slide['href'] !== ''): ?>
          <a class="banner-slider__link" href="<?= e($slide['href']) ?>"
            aria-label="<?= e($slide['title'] ?: ($slide['subtitle'] ?: $slide['href'])) ?>"></a>
        <?php endif; ?>
      </div>
      <?php if ($slide['title'] !== '' || $slide['subtitle'] !== '' || $slide['text'] !== '' || $hasButton): ?>
        <div class="banner-slider__caption container" data-position="<?= e($slide['position']) ?>" data-align="<?= e($slide['align']) ?>">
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
            <?php if ($hasButton): ?>
              <a class="btn btn--accent banner-slider__btn" href="<?= e($button['href']) ?>"><?= e($button['label']) ?></a>
            <?php endif; ?>
          </div>
        </div>
      <?php endif; ?>
    </div>
  <?php endforeach; ?>
</banner-slider>
