<?php
/**
 * Componente About (página /about): topo + blocos de conteúdo.
 * Fonte única do markup: site e editor.
 * @var array $data      conteúdo normalizado (AboutPageSchema)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\AboutPageSchema;
use App\Content\HomeSchema;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$dark = static fn (string $color): string => color_is_dark($color) ? ' is-dark' : '';
$style = static fn (string $block, array $b): string => '<style>' . AboutPageSchema::blockCss($block, $b) . '</style>';

/** Cabeçalho de seção (h2 + subtítulo) dos blocos values/process/team. */
$head = static function (string $block, array $b) use ($ed): string {
    $html = '<div class="about-head about-head--' . e($b['headAlign']) . '">'
        . '<h2 class="about-head__title" id="' . $block . '-title"' . $ed(['type' => "{$block}-title", 'label' => 'Título', 'text' => "{$block}.title"]) . '>' . e($b['title']) . '</h2>';
    if ($b['subtitleVisible']) {
        $html .= '<p class="about-head__subtitle"' . $ed(['type' => "{$block}-subtitle", 'label' => 'Subtítulo', 'text' => "{$block}.subtitle"]) . '>' . e($b['subtitle']) . '</p>';
    }
    return $html . '</div>';
};
$icon = static fn (string $name, int $size = 26): string => '<svg viewBox="0 0 24 24" width="' . $size . '" height="' . $size . '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' . e(HomeSchema::ICONS[$name]) . '"/></svg>';

$h = $data['hero'];
$hb = $h['background'];
?>
<div class="about-page"<?= $ed(['component' => 'about']) ?>>
  <?php // Topo da página: h1, subtítulo e trilha (imagem opcional = LCP, pré-carregada no <head>) ?>
  <section class="about-hero about-hero--<?= e($h['align']) ?><?= $dark($hb['color']) ?>"
    style="<?= e("--hero-bg:{$hb['color']};--hero-overlay:" . ($hb['overlay'] / 100) . ";--hero-focus:{$hb['focus']};--hero-title:{$h['titleSize']}px") ?>"
    aria-labelledby="hero-title"<?= $ed(['type' => 'hero', 'label' => 'Topo da página']) ?>>
    <?= $style('hero', $h) ?>
    <?php if ($hb['image']): ?>
      <div class="about-hero__bg" aria-hidden="true">
        <?= Img::tag($hb['image'], [
            'alt' => '', 'class' => 'about-hero__bg-img', 'sizes' => '100vw', 'priority' => true,
            'width' => $hb['image']['width'], 'height' => $hb['image']['height'],
        ]) ?>
      </div>
    <?php endif; ?>
    <div class="container about-hero__inner">
      <?php if ($h['breadcrumbVisible']): ?>
        <nav class="about-hero__crumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">About</li>
          </ol>
        </nav>
      <?php endif; ?>
      <h1 class="about-hero__title" id="hero-title"<?= $ed(['type' => 'hero-title', 'label' => 'Título', 'text' => 'hero.title']) ?>><?= e($h['title']) ?></h1>
      <?php if ($h['subtitleVisible']): ?>
        <p class="about-hero__subtitle"<?= $ed(['type' => 'hero-subtitle', 'label' => 'Subtítulo', 'text' => 'hero.subtitle']) ?>><?= e($h['subtitle']) ?></p>
      <?php endif; ?>
    </div>
  </section>

  <?php
  // Nossa história: parágrafos + números, foto ao lado
  $s = $data['story'];
  $sImg = $s['imageVisible'] ? $s['image'] : null;
  ?>
  <section class="about-block about-story about-story--image-<?= e($s['imageSide']) ?><?= $sImg ? ' about-story--has-image' : '' ?><?= $dark($s['background']) ?>"
    style="<?= e("--block-bg:{$s['background']};--block-title:{$s['titleSize']}px;--story-radius:{$s['imageRadius']}px") ?>"
    aria-labelledby="story-title"<?= $ed(['type' => 'story', 'label' => 'Nossa história']) ?>>
    <?= $style('story', $s) ?>
    <div class="container about-story__inner">
      <div class="about-story__content">
        <?php if ($s['eyebrow'] !== ''): ?>
          <p class="about-eyebrow"<?= $ed(['text' => 'story.eyebrow']) ?>><?= e($s['eyebrow']) ?></p>
        <?php endif; ?>
        <h2 class="about-story__title" id="story-title"<?= $ed(['type' => 'story-title', 'label' => 'Título', 'text' => 'story.title']) ?>><?= e($s['title']) ?></h2>
        <div class="about-story__text"<?= $ed(['type' => 'story-text', 'label' => 'Texto']) ?>>
          <?php foreach (explode("\n\n", $s['text']) as $para): ?>
            <p><?= e($para) ?></p>
          <?php endforeach; ?>
        </div>
        <?php if ($s['statsVisible'] && $s['stats']): ?>
          <ul class="about-story__stats" role="list"<?= $ed(['type' => 'story-stats', 'label' => 'Números']) ?>>
            <?php foreach ($s['stats'] as $i => $st): ?>
              <li>
                <strong class="about-story__stat-value"<?= $ed(['text' => "story.stats.{$i}.value"]) ?>><?= e($st['value']) ?></strong>
                <span class="about-story__stat-label"<?= $ed(['text' => "story.stats.{$i}.label"]) ?>><?= e($st['label']) ?></span>
              </li>
            <?php endforeach; ?>
          </ul>
        <?php endif; ?>
      </div>
      <?php if ($sImg): ?>
        <div class="about-story__media"<?= $ed(['type' => 'story-image', 'label' => 'Imagem']) ?>>
          <?= Img::tag($sImg, [
              'alt' => $s['imageAlt'], 'class' => 'about-story__img',
              'sizes' => '(min-width: 960px) min(600px, 50vw), 100vw',
              'width' => $sImg['width'], 'height' => $sImg['height'],
          ]) ?>
        </div>
      <?php endif; ?>
    </div>
  </section>

  <?php $v = $data['values']; // Missão, visão e valores ?>
  <section class="about-block about-values<?= $dark($v['background']) ?>"
    style="<?= e("--block-bg:{$v['background']};--block-title:{$v['titleSize']}px;--cols:{$v['columns']};--card-radius:{$v['radius']}px") ?>"
    aria-labelledby="values-title"<?= $ed(['type' => 'values', 'label' => 'Missão, visão e valores']) ?>>
    <?= $style('values', $v) ?>
    <div class="container about-block__inner">
      <?= $head('values', $v) ?>
      <ul class="about-values__grid" role="list"<?= $ed(['type' => 'values-items', 'label' => 'Cards']) ?>>
        <?php foreach ($v['items'] as $i => $it): ?>
          <li class="about-values__card">
            <span class="about-values__icon"><?= $icon($it['icon']) ?></span>
            <h3 class="about-values__title"<?= $ed(['text' => "values.items.{$i}.title"]) ?>><?= e($it['title']) ?></h3>
            <?php if ($it['text'] !== ''): ?>
              <p class="about-values__text"<?= $ed(['text' => "values.items.{$i}.text"]) ?>><?= e($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>

  <?php $p = $data['process']; // Como trabalhamos ?>
  <section class="about-block about-process<?= $dark($p['background']) ?>"
    style="<?= e("--block-bg:{$p['background']};--block-title:{$p['titleSize']}px;--steps:" . count($p['steps'])) ?>"
    aria-labelledby="process-title"<?= $ed(['type' => 'process', 'label' => 'Como trabalhamos']) ?>>
    <?= $style('process', $p) ?>
    <div class="container about-block__inner">
      <?= $head('process', $p) ?>
      <ol class="about-process__steps"<?= $ed(['type' => 'process-steps', 'label' => 'Etapas']) ?>>
        <?php foreach ($p['steps'] as $i => $st): ?>
          <li class="about-process__step">
            <span class="about-process__num" aria-hidden="true"><?= $i + 1 ?></span>
            <h3 class="about-process__title"<?= $ed(['text' => "process.steps.{$i}.title"]) ?>><?= e($st['title']) ?></h3>
            <?php if ($st['text'] !== ''): ?>
              <p class="about-process__text"<?= $ed(['text' => "process.steps.{$i}.text"]) ?>><?= e($st['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ol>
    </div>
  </section>

  <?php $t = $data['team']; // Equipe ?>
  <section class="about-block about-team<?= $dark($t['background']) ?>"
    style="<?= e("--block-bg:{$t['background']};--block-title:{$t['titleSize']}px;--cols:{$t['columns']};--card-radius:{$t['radius']}px") ?>"
    aria-labelledby="team-title"<?= $ed(['type' => 'team', 'label' => 'Equipe']) ?>>
    <?= $style('team', $t) ?>
    <div class="container about-block__inner">
      <?= $head('team', $t) ?>
      <ul class="about-team__grid" role="list"<?= $ed(['type' => 'team-members', 'label' => 'Pessoas']) ?>>
        <?php foreach ($t['members'] as $i => $m): ?>
          <li class="about-team__member">
            <div class="about-team__photo">
              <?php if ($m['photo']): ?>
                <?= Img::tag($m['photo'], [
                    'alt' => $m['alt'] !== '' ? $m['alt'] : $m['name'], 'class' => 'about-team__img',
                    'sizes' => '(min-width: 960px) 280px, 45vw',
                    'width' => $m['photo']['width'], 'height' => $m['photo']['height'],
                ]) ?>
              <?php else: ?>
                <span class="about-team__initials" aria-hidden="true"><?= e(HomeSchema::initials($m['name'])) ?></span>
              <?php endif; ?>
            </div>
            <h3 class="about-team__name"<?= $ed(['text' => "team.members.{$i}.name"]) ?>><?= e($m['name']) ?></h3>
            <?php if ($m['role'] !== ''): ?>
              <p class="about-team__role"<?= $ed(['text' => "team.members.{$i}.role"]) ?>><?= e($m['role']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>

  <?php $c = $data['cta']; // Chamada final ?>
  <section class="about-block about-cta<?= $dark($c['background']) ?>"
    style="<?= e("--block-bg:{$c['background']};--block-title:{$c['titleSize']}px") ?>"
    aria-labelledby="cta-title"<?= $ed(['type' => 'cta', 'label' => 'Chamada final']) ?>>
    <?= $style('cta', $c) ?>
    <div class="container about-cta__inner">
      <h2 class="about-cta__title" id="cta-title"<?= $ed(['type' => 'cta-title', 'label' => 'Título', 'text' => 'cta.title']) ?>><?= e($c['title']) ?></h2>
      <?php if ($c['textVisible']): ?>
        <p class="about-cta__text"<?= $ed(['type' => 'cta-text', 'label' => 'Texto', 'text' => 'cta.text']) ?>><?= e($c['text']) ?></p>
      <?php endif; ?>
      <?php if ($c['button']['visible']): ?>
        <a class="btn btn--accent about-cta__btn" href="<?= e($c['button']['href']) ?>"<?= $ed(['type' => 'cta-button', 'label' => 'Botão']) ?>>
          <span<?= $ed(['text' => 'cta.button.label']) ?>><?= e($c['button']['label']) ?></span>
        </a>
      <?php endif; ?>
    </div>
  </section>
</div>
