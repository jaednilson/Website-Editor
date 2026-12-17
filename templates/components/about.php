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
use App\Content\BlockAddons;
use App\Content\BlockGlobals;
use App\Content\BlockBg;
use App\Content\BlockText;
use App\Content\BlockName;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$dark = static fn (string $color): string => (color_is_dark($color) ? ' is-dark' : '') . color_tone($color);
// CSS do bloco + camada da imagem de fundo (BlockBg; sem "bg", como o Topo da página, nada muda)
$style = static fn (string $block, array $b): string => '<style>' . AboutPageSchema::blockCss($block, $b) . '</style>' . BlockBg::html($b['bg'] ?? null)
    . BlockAddons::image($block, $b, $editable); // Imagem solta do bloco, como a do Sobre (2026-12-15)

/** Cabeçalho de seção: Título, Subtítulo e Botão CTA globais (App\Content\BlockGlobals), com as classes antigas. */
$head = static fn (string $block, array $b): string => '<div class="page-head page-head--' . e($b['headAlign']) . '">'
    . BlockGlobals::head('about', $block, $b, $editable, ['title' => 'page-head__title', 'subtitle' => 'page-head__subtitle']) . '</div>';
$icon = static fn (string $name, int $size = 26): string => '<svg viewBox="0 0 24 24" width="' . $size . '" height="' . $size . '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' . e(HomeSchema::ICONS[$name]) . '"/></svg>';

$h = $data['hero'];
$hb = $h['background'];
?>
<div class="about-page"<?= $ed(['component' => 'about']) ?>>
  <?php // Cada bloco é capturado; a página monta na ordem escolhida (desativados viram Faixa Fina no editor) ?>
  <?php $html = []; ob_start(); ?>
  <?php // Topo da página: h1, subtítulo e trilha (imagem opcional = LCP, pré-carregada no <head>) ?>
  <?php $comp = 'about'; $crumb = 'About'; include __DIR__ . '/blocks/page-hero.php'; // Topo da página: o mesmo nas 3 páginas ?>
  <?php $html['hero'] = ob_get_clean(); ob_start(); ?>

  <?php
  // Nossa história: Epígrafe, Título, Subtítulo (o texto em parágrafos), Números (únicos), Botão CTA e
  // Imagem absoluta (no $style, como em todo bloco; a antiga foto ao lado do texto, 2026-12-15)
  $s = $data['story'];
  ?>
  <section id="<?= e(BlockName::anchor($data, 'story')) ?>" class="site-block page-story<?= $dark($s['background']) . BlockBg::cls($s['bg'] ?? null) . BlockText::cls($s, ['title', 'text']) . BlockAddons::cls($s, $editable) ?>"
    style="<?= e("--block-bg:{$s['background']};--block-title:{$s['titleSize']}px" . BlockBg::style($s['bg'] ?? null, $s['background']) . BlockText::style($s, ['title', 'text'])) ?>"
    <?= BlockAddons::labelledBy($s, 'story-title') ?><?= $ed(['type' => 'story', 'label' => BlockName::displayName($data, 'story', 'Nossa história')]) ?>>
    <?= $style('story', $s) ?>
    <div class="container page-story__inner">
      <div class="page-story__content">
        <?= BlockGlobals::eyebrow('about', 'story', $s, $editable) . BlockGlobals::title('about', 'story', $s, $editable, 'page-story__title') . BlockGlobals::subtitle('about', 'story', $s, $editable, 'page-story__text') ?>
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
        <?= BlockGlobals::cta('about', 'story', $s, $editable) . BlockGlobals::relImage('about', 'story', $s, $editable) ?>
      </div>
    </div>
  </section>
  <?php $html['story'] = ob_get_clean(); ob_start(); ?>

  <?php $v = $data['values']; // Missão, visão e valores ?>
  <section id="<?= e(BlockName::anchor($data, 'values')) ?>" class="site-block page-values<?= $dark($v['background']) . BlockBg::cls($v['bg'] ?? null) . BlockText::cls($v, ['title', 'subtitle']) . BlockAddons::cls($v, $editable) ?>"
    style="<?= e("--block-bg:{$v['background']};--block-title:{$v['titleSize']}px;--cols:{$v['columns']};--card-radius:{$v['radius']}px" . BlockBg::style($v['bg'] ?? null, $v['background']) . BlockText::style($v, ['title', 'subtitle'])) ?>"
    <?= BlockAddons::labelledBy($v, 'values-title') ?><?= $ed(['type' => 'values', 'label' => BlockName::displayName($data, 'values', 'Missão, visão e valores')]) ?>>
    <?= $style('values', $v) ?>
    <div class="container site-block__inner">
      <?= $head('values', $v) ?>
      <?php if ($v['itemsVisible'] ?? true): // Elementos desta página › Cards: liga/desliga (2026-12-17) ?>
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
      <?php endif; ?>
      <?php if ($v['locksVisible'] ?? false): // Elementos desta página › Locks (2026-12-17): os mesmos cards; no topo, até 5 ícones se alternam (só CSS) ?>
      <ul class="page-values__grid page-values__lk page-values__lk--<?= e($v['locks']['transition']) ?>" role="list" style="--lk-time:<?= (int) $v['locks']['interval'] ?>s"<?= $ed(['type' => 'values-locks', 'label' => 'Locks']) ?>>
        <?php foreach ($v['items'] as $i => $it):
          $lkIcons = $it['icons'] !== [] ? $it['icons'] : [$it['icon']];
        ?>
          <li class="page-values__lk-card">
            <div class="page-values__lk-stage page-values__lk-stage--n<?= count($lkIcons) ?>" aria-hidden="true">
              <?php foreach ($lkIcons as $k => $name): ?>
                <span class="page-values__lk-icon" style="--i:<?= $k ?>;--n:<?= count($lkIcons) ?>"><?= $icon($name, 64) ?></span>
              <?php endforeach; ?>
            </div>
            <h3 class="page-values__title"<?= $ed(['text' => "values.items.{$i}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
            <?php if ($it['text'] !== ''): ?>
              <p class="page-values__text"<?= $ed(['text' => "values.items.{$i}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
    </div>
  </section>
  <?php $html['values'] = ob_get_clean(); ob_start(); ?>

  <?php $p = $data['process']; // Como trabalhamos ?>
  <section id="<?= e(BlockName::anchor($data, 'process')) ?>" class="site-block page-process<?= $dark($p['background']) . BlockBg::cls($p['bg'] ?? null) . BlockText::cls($p, ['title', 'subtitle']) . BlockAddons::cls($p, $editable) ?>"
    style="<?= e("--block-bg:{$p['background']};--block-title:{$p['titleSize']}px;--steps:" . count($p['steps']) . BlockBg::style($p['bg'] ?? null, $p['background']) . BlockText::style($p, ['title', 'subtitle'])) ?>"
    <?= BlockAddons::labelledBy($p, 'process-title') ?><?= $ed(['type' => 'process', 'label' => BlockName::displayName($data, 'process', 'Como trabalhamos')]) ?>>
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
  <section id="<?= e(BlockName::anchor($data, 'team')) ?>" class="site-block page-team<?= $dark($t['background']) . BlockBg::cls($t['bg'] ?? null) . BlockText::cls($t, ['title', 'subtitle']) . BlockAddons::cls($t, $editable) ?>"
    style="<?= e("--block-bg:{$t['background']};--block-title:{$t['titleSize']}px;--cols:{$t['columns']};--card-radius:{$t['radius']}px" . BlockBg::style($t['bg'] ?? null, $t['background']) . BlockText::style($t, ['title', 'subtitle'])) ?>"
    <?= BlockAddons::labelledBy($t, 'team-title') ?><?= $ed(['type' => 'team', 'label' => BlockName::displayName($data, 'team', 'Equipe')]) ?>>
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
