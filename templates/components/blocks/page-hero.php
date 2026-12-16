<?php
/**
 * Topo da página (.site-banner-small): o mesmo template para About, Services e Contact (Fase 3, 2026-12-15).
 * Incluído pelo componente da página, no escopo dele:
 * @var array    $data      conteúdo da página · $h = $data['hero'] · $hb = $h['background']
 * @var bool     $editable
 * @var callable $ed, $dark, $style  (do componente)
 * @var string   $comp      about | services | contact (registro de blocos)
 * @var string   $crumb     nome da página na trilha (Home › <crumb>)
 * Imagem de fundo opcional = LCP, pré-carregada no <head>.
 */
use App\Content\BlockAddons;
use App\Content\BlockGlobals;
use App\Content\BlockName;
use App\Content\BlockText;
use App\Content\TextColors;
use App\Media\Img;
?>
  <section class="site-banner-small site-banner-small--<?= e($h['align']) ?><?= $dark($hb['color']) . \App\Content\BlockBg::mobileCls($hb['colorMobile'] ?? null) . e(BlockText::heroAttrs($h)[1]) . BlockAddons::cls($h, $editable) ?>"
    style="<?= e("--hero-bg:{$hb['color']}" . \App\Content\BlockBg::mobileStyle($hb['colorMobile'] ?? null) . ";--hero-overlay:" . ($hb['overlay'] / 100) . ";--hero-focus:{$hb['focus']};--hero-title:{$h['titleSize']}px" . BlockText::heroAttrs($h)[0]) ?>"
    aria-labelledby="hero-title"<?= $ed(['type' => 'hero', 'label' => BlockName::displayName($data, 'hero', 'Topo da página')]) ?>>
    <?= $style('hero', $h) ?>
    <?= Img::background($hb, 'site-banner-small__bg', priority: true) ?>
    <div class="container site-banner-small__inner">
      <?php if ($h['breadcrumbVisible']): ?>
        <nav class="site-banner-small__crumbs" aria-label="Breadcrumb" data-cel="nav"<?= $ed(['type' => 'hero-nav', 'label' => 'Navegação']) . TextColors::attrs($h, 'nav') ?>>
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page"><?= e($crumb) ?></li>
          </ol>
        </nav>
      <?php endif; ?>
      <?= BlockGlobals::head($comp, 'hero', $h, $editable, ['title' => 'site-banner-small__title', 'subtitle' => 'site-banner-small__subtitle']) ?>
    </div>
  </section>
