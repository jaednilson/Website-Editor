<?php
/**
 * Componente reutilizável. Recebe $social normalizado por SocialIcons.
 * $className, $order e $editor são opcionais para integração com o bloco pai.
 */
use App\Content\SocialIcons;
use App\Media\Img;

$items ??= SocialIcons::displayItems($social, isset($editor));
if (!$items) {
    return;
}
$style = $social['style'];
$vars = "--social-size:{$style['size']}px;--social-gap:{$style['gap']}px;--social-padding:{$style['padding']}px;--social-count:" . count($items);
foreach ([
    'background' => '--social-bg', 'buttonBackground' => '--social-button-bg',
    'buttonHoverBackground' => '--social-button-hover-bg', 'color' => '--social-color',
    'hoverColor' => '--social-hover-color',
] as $key => $property) {
    if ($style[$key] !== '') {
        $vars .= ";{$property}:{$style[$key]}";
    }
}
if (isset($order)) {
    $vars .= ';--o:' . (int) $order;
}
?>
<div class="social_icons social_icons--<?= e($social['model']) ?> <?= e($className ?? '') ?>" style="<?= e($vars) ?>"<?= isset($editor) ? ed_attrs($editor) : '' ?>>
  <ul class="social_icons__list" role="list" aria-label="<?= e($label ?? 'Social media') ?>">
    <?php foreach ($items as $item): ?>
      <?php
      $name = SocialIcons::label($item);
      $icon = SocialIcons::network($item['network']);
      $image = $item['image'];
      $tint = $item['color'] !== '' || $style['color'] !== '';
      $hoverTint = $style['hoverColor'] !== '';
      $tag = $item['url'] === '' ? 'span' : 'a';
      ?>
      <li>
        <<?= $tag ?> class="social_icons__link" title="<?= e($name) ?>"
          <?php if ($tag === 'a'): ?>href="<?= e($item['url']) ?>" target="_blank" rel="noopener noreferrer" aria-label="<?= e($name) ?> (opens in a new tab)"<?php endif; ?>
          <?= $item['color'] !== '' ? 'style="' . e("--social-icon-color:{$item['color']}") . '"' : '' ?>>
          <?php if ($image): ?>
            <?php if (!$tint): ?>
              <?= Img::tag($image, ['alt' => '', 'width' => $image['width'], 'height' => $image['height'], 'sizes' => "{$style['size']}px",
                  'class' => 'social_icons__glyph' . ($hoverTint ? ' social_icons__glyph--normal-only' : ''), 'eager' => true]) ?>
            <?php endif; ?>
            <?php if ($tint || $hoverTint): ?>
              <?php $variant = end($image['variants']); ?>
              <span class="social_icons__glyph social_icons__glyph--mask<?= $tint ? '' : ' social_icons__glyph--hover-only' ?>" aria-hidden="true"
                style="<?= e('--social-image:url("' . $variant['src'] . '")') ?>"></span>
            <?php endif; ?>
          <?php else: ?>
            <svg class="social_icons__glyph" width="<?= $style['size'] ?>" height="<?= $style['size'] ?>" viewBox="<?= e($icon['viewBox'] ?? '0 0 24 24') ?>" aria-hidden="true"
              <?= !empty($icon['fill']) ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' ?>>
              <path d="<?= e($icon['path']) ?>"/>
            </svg>
          <?php endif; ?>
        </<?= $tag ?>>
      </li>
    <?php endforeach; ?>
  </ul>
</div>
