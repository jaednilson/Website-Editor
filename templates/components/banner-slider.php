<?php
/** @var array $slides Slides ativos, com as chaves originais no conteúdo. */
/** @var array $nav    Navegação (BannerSlider::normalizeNav): setas e bolinhas. */
use App\Content\BannerSlider;
use App\Media\Img;

$nav ??= BannerSlider::NAV_DEFAULTS;
$count = count($slides);
// Controles por dispositivo (como o Scrow Down): iguais = um conjunto só; diferentes = Desktop e Mobile (o CSS mostra um)
$navMobile = BannerSlider::navForMobile($nav);
unset($nav['mobile']);
$navVariants = $nav === $navMobile ? ['all' => $nav] : ['desktop' => $nav, 'mobile' => $navMobile];

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$first = array_key_first($slides);
?>
<banner-slider class="site-banner__slider" data-interval="<?= (int) $nav['interval'] * 1000 ?>" data-transition="<?= e($nav['transition']) ?>"<?= $ed(['type' => 'banner-slider', 'label' => 'Slider rotativo']) ?>>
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
  <?php // Navegação: só com 2 slides ou mais. Ficam depois dos slides (o script conta só .banner-slider__slide) ?>
  <?php foreach ($navVariants as $navDevice => $nav): ?>
  <?php $navAttr = $navDevice === 'all' ? '' : ' data-nav-device="' . e($navDevice) . '"'; ?>
  <?php if ($count > 1 && $nav['arrows']): ?>
    <?php
    // Modelo Normal e, se diferente, o do Hover (troca no :hover/:focus-visible, como no Scrow Down)
    $arrowModels = ['normal' => $nav['arrowModel']];
    if ($nav['hoverArrowModel'] !== '' && $nav['hoverArrowModel'] !== $nav['arrowModel']) {
        $arrowModels['hover'] = $nav['hoverArrowModel'];
    }
    ?>
    <?php foreach (['prev' => 'Previous slide', 'next' => 'Next slide'] as $dir => $label): ?>
      <button type="button" class="banner-slider__arrow banner-slider__arrow--<?= $dir ?>" data-slider-<?= $dir ?> aria-label="<?= e($label) ?>"<?= $navAttr ?>
        style="--slider-arrow-size:<?= (int) $nav['size'] ?>px" data-arrow-normal="<?= e($nav['normalAnimation']) ?>" data-arrow-hover="<?= e($nav['hoverAnimation']) ?>"<?= isset($arrowModels['hover']) ? ' data-arrow-swap' : '' ?>>
        <?php foreach ($arrowModels as $state => $id): ?>
          <?php $arrow = BannerSlider::ARROW_MODELS[$id] ?? BannerSlider::ARROW_MODELS['chevron']; ?>
          <svg class="banner-slider__arrow-icon banner-slider__arrow-icon--<?= $state ?>" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="<?= e($arrow['path']) ?>"/></svg>
        <?php endforeach; ?>
      </button>
    <?php endforeach; ?>
  <?php endif; ?>
  <?php if ($count > 1 && $nav['bullets']): ?>
    <?php $bulletsPos = $nav['bulletsPosition'] ?? ''; ?>
    <div class="banner-slider__bullets"<?= $bulletsPos !== '' ? ' data-position="' . e($bulletsPos) . '"' : '' ?><?= $navAttr ?>
      style="--slider-bullet-size:<?= (int) $nav['bulletSize'] ?>px" data-bullet-normal="<?= e($nav['bulletNormalAnimation']) ?>" data-bullet-hover="<?= e($nav['bulletHoverAnimation']) ?>" role="group" aria-label="Slides">
      <?php for ($n = 0; $n < $count; $n++): ?>
        <button type="button" class="banner-slider__bullet" data-slider-go="<?= $n ?>" aria-label="Go to slide <?= $n + 1 ?>"<?= $n === 0 ? ' aria-current="true"' : '' ?>></button>
      <?php endfor; ?>
    </div>
  <?php endif; ?>
  <?php endforeach; ?>
</banner-slider>
