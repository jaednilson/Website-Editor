<?php
/**
 * Componente About (página /about): topo + blocos de conteúdo.
 * Fonte única do markup: site e editor.
 * @var array $data      conteúdo normalizado (AboutPageSchema)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\AboutPageSchema;
use App\Content\HomeSchema;
use App\Content\PageBlocks;
use App\Content\TextColors;
use App\Content\BlockBg;
use App\Content\BlockText;
use App\Content\BlockName;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$dark = static fn (string $color): string => (color_is_dark($color) ? ' is-dark' : '') . color_tone($color);
// CSS do bloco + camada da imagem de fundo (BlockBg; sem "bg", como o Topo da página, nada muda)
$style = static fn (string $block, array $b): string => '<style>' . AboutPageSchema::blockCss($block, $b) . '</style>' . BlockBg::html($b['bg'] ?? null);

/** Cabeçalho de seção (h2 + subtítulo) dos blocos values/process/team (com as cores do Título e do Subtítulo). */
$head = static function (string $block, array $b) use ($ed): string {
    $html = '<div class="page-head page-head--' . e($b['headAlign']) . '">'
        . '<h2 class="page-head__title" id="' . $block . '-title" data-cel="title"' . $ed(['type' => "{$block}-title", 'label' => 'Título', 'text' => "{$block}.title"]) . TextColors::attrs($b, 'title') . '>' . e($b['title']) . '</h2>';
    if ($b['subtitleVisible']) {
        $html .= '<p class="page-head__subtitle" data-cel="subtitle"' . $ed(['type' => "{$block}-subtitle", 'label' => 'Subtítulo', 'text' => "{$block}.subtitle"]) . TextColors::attrs($b, 'subtitle') . '>' . e($b['subtitle']) . '</p>';
    }
    return $html . '</div>';
};
$icon = static fn (string $name, int $size = 26): string => '<svg viewBox="0 0 24 24" width="' . $size . '" height="' . $size . '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' . e(HomeSchema::ICONS[$name]) . '"/></svg>';

$h = $data['hero'];
$hb = $h['background'];
?>
<div class="about-page"<?= $ed(['component' => 'about']) ?>>
  <?php // Cada bloco é capturado; a página monta na ordem escolhida (desativados viram Faixa Fina no editor) ?>
  <?php $html = []; ob_start(); ?>
  <?php // Topo da página: h1, subtítulo e trilha (imagem opcional = LCP, pré-carregada no <head>) ?>
  <section class="site-banner-small site-banner-small--<?= e($h['align']) ?><?= $dark($hb['color']) . e(BlockText::heroAttrs($h)[1]) ?>"
    style="<?= e("--hero-bg:{$hb['color']};--hero-overlay:" . ($hb['overlay'] / 100) . ";--hero-focus:{$hb['focus']};--hero-title:{$h['titleSize']}px" . BlockText::heroAttrs($h)[0]) ?>"
    aria-labelledby="hero-title"<?= $ed(['type' => 'hero', 'label' => BlockName::displayName($data, 'hero', 'Topo da página')]) ?>>
    <?= $style('hero', $h) ?>
    <?= Img::background($hb, 'site-banner-small__bg', priority: true) ?>
    <div class="container site-banner-small__inner">
      <?php if ($h['breadcrumbVisible']): ?>
        <nav class="site-banner-small__crumbs" aria-label="Breadcrumb" data-cel="nav"<?= $ed(['type' => 'hero-nav', 'label' => 'Navegação']) . TextColors::attrs($h, 'nav') ?>>
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">About</li>
          </ol>
        </nav>
      <?php endif; ?>
      <h1 class="site-banner-small__title" id="hero-title" data-cel="title"<?= $ed(['type' => 'hero-title', 'label' => 'Título', 'text' => 'hero.title']) . TextColors::attrs($h, 'title') ?>><?= t($h['title']) ?></h1>
      <?php if ($h['subtitleVisible']): ?>
        <p class="site-banner-small__subtitle" data-cel="subtitle"<?= $ed(['type' => 'hero-subtitle', 'label' => 'Subtítulo', 'text' => 'hero.subtitle']) . TextColors::attrs($h, 'subtitle') ?>><?= t($h['subtitle']) ?></p>
      <?php endif; ?>
    </div>
  </section>
  <?php $html['hero'] = ob_get_clean(); ob_start(); ?>

  <?php
  // Nossa história: parágrafos + números, foto ao lado
  $s = $data['story'];
  $sImg = $s['imageVisible'] ? $s['image'] : null;
  ?>
  <section id="<?= e(BlockName::anchor($data, 'story')) ?>" class="site-block page-story page-story--image-<?= e($s['imageSide']) ?><?= $sImg ? ' page-story--has-image' : '' ?><?= $dark($s['background']) . BlockBg::cls($s['bg'] ?? null) . BlockText::cls($s, ['title', 'text']) ?>"
    style="<?= e("--block-bg:{$s['background']};--block-title:{$s['titleSize']}px;--story-radius:{$s['imageRadius']}px" . BlockBg::style($s['bg'] ?? null, $s['background']) . BlockText::style($s, ['title', 'text'])) ?>"
    aria-labelledby="story-title"<?= $ed(['type' => 'story', 'label' => BlockName::displayName($data, 'story', 'Nossa história')]) ?>>
    <?= $style('story', $s) ?>
    <div class="container page-story__inner">
      <div class="page-story__content">
        <?php if ($s['eyebrow'] !== ''): ?>
          <p class="page-eyebrow"<?= $ed(['text' => 'story.eyebrow']) . TextColors::attrs($s, 'eyebrow') ?>><?= t($s['eyebrow']) ?></p>
        <?php endif; ?>
        <h2 class="page-story__title" id="story-title" data-cel="title"<?= $ed(['type' => 'story-title', 'label' => 'Título', 'text' => 'story.title']) . TextColors::attrs($s, 'title') ?>><?= t($s['title']) ?></h2>
        <div class="page-story__text"<?= $ed(['type' => 'story-text', 'label' => 'Texto']) ?>>
          <?php foreach (explode("\n\n", $s['text']) as $para): ?>
            <p<?= TextColors::attrs($s, 'text') ?>><?= t($para) ?></p>
          <?php endforeach; ?>
        </div>
        <?php if ($s['statsVisible'] && $s['stats']): ?>
          <ul class="page-story__stats" role="list"<?= $ed(['type' => 'story-stats', 'label' => 'Números']) ?>>
            <?php foreach ($s['stats'] as $i => $st): ?>
              <li>
                <strong class="page-story__stat-value"<?= $ed(['text' => "story.stats.{$i}.value"]) . TextColors::attrs($st, 'value') ?>><?= e($st['value']) ?></strong>
                <span class="page-story__stat-label"<?= $ed(['text' => "story.stats.{$i}.label"]) . TextColors::attrs($st, 'label') ?>><?= e($st['label']) ?></span>
              </li>
            <?php endforeach; ?>
          </ul>
        <?php endif; ?>
      </div>
      <?php if ($sImg): ?>
        <div class="page-story__media"<?= $ed(['type' => 'story-image', 'label' => 'Imagem']) ?>>
          <?= Img::tag($sImg, [
              'alt' => $s['imageAlt'], 'class' => 'page-story__img',
              'sizes' => '(min-width: 960px) min(600px, 50vw), 100vw',
              'width' => $sImg['width'], 'height' => $sImg['height'],
          ]) ?>
        </div>
      <?php endif; ?>
    </div>
  </section>
  <?php $html['story'] = ob_get_clean(); ob_start(); ?>

  <?php $v = $data['values']; // Missão, visão e valores ?>
  <section id="<?= e(BlockName::anchor($data, 'values')) ?>" class="site-block page-values<?= $dark($v['background']) . BlockBg::cls($v['bg'] ?? null) . BlockText::cls($v, ['title', 'subtitle']) ?>"
    style="<?= e("--block-bg:{$v['background']};--block-title:{$v['titleSize']}px;--cols:{$v['columns']};--card-radius:{$v['radius']}px" . BlockBg::style($v['bg'] ?? null, $v['background']) . BlockText::style($v, ['title', 'subtitle'])) ?>"
    aria-labelledby="values-title"<?= $ed(['type' => 'values', 'label' => BlockName::displayName($data, 'values', 'Missão, visão e valores')]) ?>>
    <?= $style('values', $v) ?>
    <div class="container site-block__inner">
      <?= $head('values', $v) ?>
      <ul class="page-values__grid" role="list"<?= $ed(['type' => 'values-items', 'label' => 'Cards']) ?>>
        <?php foreach ($v['items'] as $i => $it): ?>
          <li class="page-values__card">
            <span class="page-values__icon"><?= $icon($it['icon']) ?></span>
            <h3 class="page-values__title"<?= $ed(['text' => "values.items.{$i}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
            <?php if ($it['text'] !== ''): ?>
              <p class="page-values__text"<?= $ed(['text' => "values.items.{$i}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>
  <?php $html['values'] = ob_get_clean(); ob_start(); ?>

  <?php $p = $data['process']; // Como trabalhamos ?>
  <section id="<?= e(BlockName::anchor($data, 'process')) ?>" class="site-block page-process<?= $dark($p['background']) . BlockBg::cls($p['bg'] ?? null) . BlockText::cls($p, ['title', 'subtitle']) ?>"
    style="<?= e("--block-bg:{$p['background']};--block-title:{$p['titleSize']}px;--steps:" . count($p['steps']) . BlockBg::style($p['bg'] ?? null, $p['background']) . BlockText::style($p, ['title', 'subtitle'])) ?>"
    aria-labelledby="process-title"<?= $ed(['type' => 'process', 'label' => BlockName::displayName($data, 'process', 'Como trabalhamos')]) ?>>
    <?= $style('process', $p) ?>
    <div class="container site-block__inner">
      <?= $head('process', $p) ?>
      <ol class="page-process__steps"<?= $ed(['type' => 'process-steps', 'label' => 'Etapas']) ?>>
        <?php foreach ($p['steps'] as $i => $st): ?>
          <li class="page-process__step">
            <span class="page-process__num" aria-hidden="true"><?= $i + 1 ?></span>
            <h3 class="page-process__title"<?= $ed(['text' => "process.steps.{$i}.title"]) . TextColors::attrs($st, 'title') ?>><?= t($st['title']) ?></h3>
            <?php if ($st['text'] !== ''): ?>
              <p class="page-process__text"<?= $ed(['text' => "process.steps.{$i}.text"]) . TextColors::attrs($st, 'text') ?>><?= t($st['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ol>
    </div>
  </section>
  <?php $html['process'] = ob_get_clean(); ob_start(); ?>

  <?php $t = $data['team']; // Equipe ?>
  <section id="<?= e(BlockName::anchor($data, 'team')) ?>" class="site-block page-team<?= $dark($t['background']) . BlockBg::cls($t['bg'] ?? null) . BlockText::cls($t, ['title', 'subtitle']) ?>"
    style="<?= e("--block-bg:{$t['background']};--block-title:{$t['titleSize']}px;--cols:{$t['columns']};--card-radius:{$t['radius']}px" . BlockBg::style($t['bg'] ?? null, $t['background']) . BlockText::style($t, ['title', 'subtitle'])) ?>"
    aria-labelledby="team-title"<?= $ed(['type' => 'team', 'label' => BlockName::displayName($data, 'team', 'Equipe')]) ?>>
    <?= $style('team', $t) ?>
    <div class="container site-block__inner">
      <?= $head('team', $t) ?>
      <ul class="page-team__grid" role="list"<?= $ed(['type' => 'team-members', 'label' => 'Pessoas']) ?>>
        <?php foreach ($t['members'] as $i => $m): ?>
          <li class="page-team__member">
            <div class="page-team__photo">
              <?php if ($m['photo']): ?>
                <?= Img::tag($m['photo'], [
                    'alt' => $m['alt'] !== '' ? $m['alt'] : $m['name'], 'class' => 'page-team__img',
                    'sizes' => '(min-width: 960px) 280px, 45vw',
                    'width' => $m['photo']['width'], 'height' => $m['photo']['height'],
                ]) ?>
              <?php else: ?>
                <span class="page-team__initials" aria-hidden="true"><?= e(HomeSchema::initials($m['name'])) ?></span>
              <?php endif; ?>
            </div>
            <h3 class="page-team__name"<?= $ed(['text' => "team.members.{$i}.name"]) . TextColors::attrs($m, 'name') ?>><?= e($m['name']) ?></h3>
            <?php if ($m['role'] !== ''): ?>
              <p class="page-team__role"<?= $ed(['text' => "team.members.{$i}.role"]) . TextColors::attrs($m, 'role') ?>><?= e($m['role']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>
  <?php $html['team'] = ob_get_clean(); ?>
  <?= PageBlocks::render($data['blocks'], $html, ['hero' => BlockName::displayName($data, 'hero', 'Topo da página'), 'story' => BlockName::displayName($data, 'story', 'Nossa história'), 'values' => BlockName::displayName($data, 'values', 'Missão, visão e valores'), 'process' => BlockName::displayName($data, 'process', 'Como trabalhamos'), 'team' => BlockName::displayName($data, 'team', 'Equipe')], $editable) ?>
</div>
