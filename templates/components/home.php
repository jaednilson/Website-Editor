<?php
/**
 * Componente Home: sequência de blocos de 100vh (altura visível abaixo do header).
 * Fonte única do markup: site e editor.
 * @var array $data      conteúdo normalizado (HomeSchema)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\BannerDown;
use App\Content\BannerSlider;
use App\Content\BlockAddons;
use App\Content\BlockBg;
use App\Content\BlockGlobals;
use App\Content\BlockText;
use App\Content\HomeSchema;
use App\Content\PageBlocks;
use App\Content\TextColors;
use App\Media\ImagePresets;
use App\Media\Img;

/**
 * Imagem solta (Banner e Sobre): estilo e classes de encaixe do Desktop e do Mobile.
 * O Mobile usa --bi-*-m e as classes --mx-/--my- (CSS em home.css), independentes do Desktop.
 */
$floatImage = static fn (array $d, array $img): array => \App\Content\BlockAddons::floatStyle($d, $img);

// Elementos desta página (2026-12-17): elemento renomeado → a etiqueta do editor (data-ed-label) usa o novo nome
$ed = static fn (array $attrs): string => $editable ? ed_attrs(isset($attrs['type'], $attrs['label']) && is_string($data['elementNames'][$attrs['type']] ?? null) && trim($data['elementNames'][$attrs['type']]) !== '' ? ['label' => trim($data['elementNames'][$attrs['type']])] + $attrs : $attrs) : '';
$b = $data['banner'];
$bg = $b['background'];
$slides = BannerSlider::visibleSlides($b['slider']);
$desktopDown = $b['down'];
$mobileDown = BannerDown::forMobile($desktopDown);
unset($desktopDown['mobile']);
$downProfiles = ['desktop' => $desktopDown, 'mobile' => $mobileDown];
$downVariants = $desktopDown === $mobileDown ? ['all' => $desktopDown] : $downProfiles;
$nextDownTarget = BannerDown::nextHref($data['blocks'], array_combine(['services', 'about', 'projects', 'testimonials'], array_map(static fn ($b) => HomeSchema::anchor($data, $b), ['services', 'about', 'projects', 'testimonials']))); // âncora pelo Nome do bloco
$classes = 'site-banner site-banner--' . $b['align'] . ' site-banner--v-' . $b['valign']
    . (color_is_dark($bg['color']) ? ' site-banner--dark' : ' site-banner--light') . color_tone($bg['color'])
    . ($slides ? ' site-banner--slider' : '') . \App\Content\BlockBg::mobileCls($bg['colorMobile'] ?? null);
$style = "--banner-bg:{$bg['color']}" . \App\Content\BlockBg::mobileStyle($bg['colorMobile'] ?? null) . ";--banner-overlay:" . ($bg['overlay'] / 100)
    . ";--banner-focus:{$bg['focus']};--banner-title:{$b['titleSize']}px;--banner-title-w:" . (int) ($b['titleWeight'] ?? 800) . ";--banner-sub:{$b['subtitleSize']}px;--banner-w:{$b['contentWidth']}px"
    // Largura própria do título (só fora do padrão 50%: em 50% nada muda)
    . ";--banner-sub-weight:" . (int) ($b['subtitleWeight'] ?? 400)
    . ((int) ($b['titleWidth'] ?? 50) !== 50 ? ';--banner-title-f:' . round(((int) $b['titleWidth']) / 50, 2) : '')
    . ((int) ($b['subtitleWidth'] ?? 50) !== 50 ? ';--banner-sub-f:' . round(((int) $b['subtitleWidth']) / 50, 2) : '');
$classes .= ((int) ($b['titleWidth'] ?? 50) !== 50 ? ' site-banner--title-w' : '')
    . ((int) ($b['subtitleWidth'] ?? 50) !== 50 ? ' site-banner--sub-w' : '');
// Título / Subtítulo: versão Mobile (tamanho, espessura, largura), só o que o Mobile mudou
foreach (['title' => 'title', 'subtitle' => 'sub'] as $tf => $tk) {
    [$tStyleM, $tClassM] = \App\Content\HomeSchema::textElementMobile($b, $tf, "banner-{$tk}", "site-banner--{$tk}");
    $style .= $tStyleM;
    $classes .= $tClassM;
}
?>
<div class="home"<?= $ed(['component' => 'home']) ?>>
  <?php // Cada bloco é capturado; a página monta na ordem escolhida (desativados viram Faixa Fina no editor) ?>
  <?php $html = []; ob_start(); ?>
  <?php // Bloco 1 — banner principal ?>
  <section class="<?= e($classes) ?>" style="<?= e($style) ?>" aria-labelledby="banner-title"<?= $ed(['type' => 'banner', 'label' => 'Banner']) ?>>
    <style><?= HomeSchema::css($b) ?></style>
    <?php if ($slides): ?>
      <?= $view->render('components/banner-slider', ['slides' => $slides, 'editable' => $editable, 'nav' => BannerSlider::normalizeNav($b['slider']['nav'] ?? null)]) ?>
    <?php else: ?>
      <?= Img::background($bg, 'site-banner__bg', priority: true) ?>
    <?php endif; ?>
    <?php if (($b['imageVisible'] || $b['imageMobile']) && ($b['image'] || $editable)): ?>
      <?php
      // Imagem do Banner: tamanho real (até 1600 × 900, ver preset banner-image); o CSS só a reduz
      // quando não cabe e mantém as bordas dentro do Banner, seja qual for a posição escolhida.
      // Sem foto (só no editor): retângulo com a resolução ideal, para o elemento aparecer e ser clicável
      // Sem foto: a área tem o tamanho da referência do preset (o mesmo escrito no retângulo, ex.: 400 × 500)
      [$phW, $phH] = ImagePresets::get('banner-image')['placeholder'];
      $bi = $b['image'] ?? ['width' => $phW, 'height' => $phH];
      // Encaixe: posição de cima/baixo fica colada no topo/rodapé; coluna da ponta, na esquerda/direita;
      // as do meio ficam centralizadas no ponto escolhido.
      $biPos = $b['imagePosition'];
      $biAx = $biPos['ax'] ?? ($biPos['x'] <= 30 ? 'start' : ($biPos['x'] >= 70 ? 'end' : 'center'));
      $biAy = $biPos['ay'] ?? ($biPos['y'] <= 30 ? 'start' : ($biPos['y'] >= 70 ? 'end' : 'center'));
      // Desktop e Mobile independentes: Posição, Tamanho e Aspecto (ver $floatImage)
      [$biStyle, $biAnchors, $biDesk, $biMob] = $floatImage($b, $bi);
      ?>
      <div class="site-banner__image-layer">
        <div class="site-banner__image-wrap <?= $biAnchors ?><?= $b['imageMobile'] ? '' : ' site-banner__image-wrap--no-mobile' ?><?= $b['imageVisible'] ? '' : ' site-banner__image-wrap--no-desktop' ?>" style="<?= e($biStyle) ?>"<?= $ed(['type' => 'banner-image', 'label' => 'Imagem']) ?>>
          <?= $b['image'] ? Img::tag($bi, [
              'alt' => $b['imageAlt'], 'class' => 'site-banner__image', 'sizes' => '(max-width: ' . (int) $bi['width'] . 'px) 100vw, ' . (int) $bi['width'] . 'px',
              'priority' => true, 'width' => $bi['width'], 'height' => $bi['height'],
          ]) : Img::placeholder('banner-image', 'site-banner__image', $biDesk[0], $biDesk[1], $biMob) ?>
        </div>
      </div>
    <?php endif; ?>
    <div class="container site-banner__inner">
      <div class="site-banner__content">
        <?= BlockGlobals::head('home', 'banner', $b, $editable, ['title' => 'site-banner__title', 'subtitle' => 'site-banner__subtitle', 'wrap' => 'site-banner__actions', 'btn' => 'site-banner__btn']) ?>
      </div>
    </div>
    <?php foreach ($downVariants as $device => $down): ?>
      <?php
      if (!$down['visible']) {
          continue;
      }
      $downTarget = $down['href'] !== '' ? $down['href'] : $nextDownTarget;
      $downModels = ['normal' => $down['model']];
      if ($down['hoverModel'] !== '' && $down['hoverModel'] !== $down['model']) {
          $downModels['hover'] = $down['hoverModel'];
      }
      $downStyle = "--banner-down-size:{$down['size']}px;--down-shadow-opacity:{$down['shadow']['intensity']}%;"
          . BannerDown::colorVars($down['style']);
      ?>
      <a class="site-banner__down<?= $downTarget === null ? ' site-banner__down--to-footer' : '' ?>"
        href="<?= e($downTarget ?? '#site-footer') ?>"
        aria-label="<?= e($down['href'] === '' ? 'Scroll to next section' : 'Go to ' . $down['href']) ?>"
        <?= $device === 'all' ? '' : 'data-down-device="' . e($device) . '"' ?>
        style="<?= e($downStyle) ?>"<?= isset($downModels['hover']) ? ' data-down-swap-icon' : '' ?>
        <?= $down['shadow']['visible'] ? '' : 'data-down-shadow-off' ?>
        data-down-normal="<?= e($down['normal']) ?>" data-down-hover="<?= e($down['hover']) ?>"<?= $ed(['type' => 'banner-down', 'label' => 'Scrow Down']) ?>>
        <?php foreach ($downModels as $state => $model): ?>
          <svg class="site-banner__down-icon site-banner__down-icon--<?= e($state) ?>" viewBox="0 0 24 24" width="28" height="28"
            fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="<?= e(BannerDown::MODELS[$model]['path']) ?>" />
          </svg>
        <?php endforeach; ?>
      </a>
    <?php endforeach; ?>
  </section>
  <?php $html['banner'] = ob_get_clean(); ob_start(); ?>

  <?php
  // Bloco 2 — serviços
  $s = $data['services'];
  $card = $s['card'];
  $sDark = color_is_dark($s['background']);
  $cardBg = $card['bg'] !== '' && $card['bg'] !== 'transparent' ? $card['bg'] : ($sDark ? '' : '#ffffff');
  $cardDark = $cardBg !== '' ? color_is_dark($cardBg) : $sDark;
  if ($s['cardModel'] === 'outline') { // Contorno: card sem fundo, o texto segue o fundo do bloco
      $cardBg = '';
      $cardDark = $sDark;
  }
  $sClasses = 'site-block home-services home-services--head-' . $s['headAlign']
      . ' home-services--cards-' . $s['cardModel']
      . ($sDark ? ' home-services--dark' : '') . color_tone($s['background'])
      . ($cardDark ? ' home-services--card-dark' : '')
      . ($card['shadow'] ? ' home-services--shadow' : '');
  $sStyle = "--services-bg:{$s['background']};--services-cols:{$s['columns']};--services-title:{$s['titleSize']}px;--card-radius:{$card['radius']}px"
      . ($cardBg !== '' ? ";--card-bg:{$cardBg}" : '');
  ?>
  <?php // Imagem de fundo (Estilo › Imagem de fundo), o mesmo padrão do Sobre (App\Content\BlockBg)
  $sClasses .= BlockBg::cls($s['bg'] ?? null);
  $sStyle .= BlockBg::style($s['bg'] ?? null, $s['background']);
  // Componentes "Título" e "Subtítulo" (espessura, largura, tamanho e Mobile; App\Content\BlockText)
  $sClasses .= BlockText::cls($s, ['title', 'subtitle']);
  $sStyle .= BlockText::style($s, ['title', 'subtitle']);
  ?>
  <section id="<?= e(HomeSchema::anchor($data, 'services')) ?>" class="<?= e($sClasses . BlockAddons::cls($s, $editable)) ?>" style="<?= e($sStyle) ?>"<?= BlockAddons::labelledBy($s, 'services-title') ?><?= $ed(['type' => 'services', 'label' => HomeSchema::displayName($data, 'services', 'Serviços')]) ?>>
    <style><?= HomeSchema::servicesCss($s) ?></style>
    <?= BlockBg::html($s['bg'] ?? null) ?>
    <?= BlockAddons::image('services', $s, $editable) // Imagem solta (como a do Sobre) ?>
    <div class="container home-services__inner">
      <div class="home-services__head">
        <?= BlockGlobals::head('home', 'services', $s, $editable, ['title' => 'home-services__title', 'subtitle' => 'home-services__subtitle']) ?>
      </div>
      <?php
      // Elementos Opcionais (2026-12-20): Cards, Cards Parallax e Locks mostram a MESMA lista (parallax.items) — muda só a aparência.
      // Botão: o texto do serviço ou, vazio, o texto padrão (linkLabel); aparece quando o serviço tem link.
      $svcLabel = static fn (array $item): string => $item['button']['label'] !== '' ? $item['button']['label'] : $s['linkLabel'];
      // Sem link (só no editor, 2026-12-20): <a> sem href, para o botão aparecer na prévia enquanto o serviço é montado
      $svcHref = static fn (array $item): string => $item['button']['href'] !== '' ? ' href="' . e($item['button']['href']) . '"' : ' aria-disabled="true"';
      ?>
      <?php if ($s['cardsVisible']): // Elementos › Cards (Advantage): liga/desliga — o modelo não tem imagem, só o ícone ?>
      <ul class="home-services__grid" role="list" data-cel="items"<?= $ed(['type' => 'services-cards', 'label' => 'Cards']) ?>>
        <?php foreach ($s['parallax']['items'] as $i => $item): ?>
          <li class="home-services__card">
            <?php if ($item['icon'] !== ''): ?>
              <span class="home-services__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="<?= e(HomeSchema::ICONS[$item['icon']]) ?>"/></svg></span>
            <?php endif; ?>
            <div class="home-services__body">
              <h3 class="home-services__card-title"<?= $editable && $item['title'] === '' ? ' data-ed-placeholder="Novo Serviço"' : '' ?><?= $ed(['type' => 'services-cards-title', 'label' => 'Título', 'text' => "services.parallax.items.{$i}.title"]) . TextColors::attrs($s['card'], 'title') /* cor de todos os cards (Estilo › Personalizar) */ ?>><?= t($item['title']) ?></h3>
              <?php if ($item['text'] !== '' || $editable): ?>
                <p class="home-services__card-text"<?= $editable && $item['text'] === '' ? ' data-ed-placeholder="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore."' : '' ?><?= $ed(['type' => 'services-cards-text', 'label' => 'Subtítulo', 'text' => "services.parallax.items.{$i}.text"]) . TextColors::attrs($s['card'], 'text') ?>><?= t($item['text']) ?></p>
              <?php endif; ?>
              <?php if (($item['button']['href'] !== '' || $editable) && $svcLabel($item) !== ''): // editor: aparece mesmo sem link ?>
                <?php // o texto escondido dá contexto ao link (Acessibilidade: "Saiba mais sobre ...") ?>
                <a class="home-services__link"<?= $svcHref($item) ?>><?= e($svcLabel($item)) ?><span class="sr-only"> sobre <?= e($item['title']) ?></span> <span aria-hidden="true">→</span></a>
              <?php endif; ?>
            </div>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
      <?php if ($s['parallaxVisible']): // Elementos › Cards Parallax: só o título aparece; mouse/foco revela texto e botão
        $px = $s['parallax'];
        $pxSizes = '(min-width: 960px) ' . (int) ceil(1200 / $px['columns']) . 'px, (min-width: 600px) 50vw, 100vw';
      ?>
      <ul class="home-services__px home-services__px--<?= e($px['model']) ?>" role="list" data-cel="items" style="<?= e("--px-cols:{$px['columns']};--px-h:{$px['height']}px;--px-radius:{$px['radius']}px" . (hex_color($px['bg']) !== null ? ";--px-bg:{$px['bg']}" : '')) ?>"<?= $ed(['type' => 'services-parallax', 'label' => 'Cards Parallax']) ?>>
        <?php foreach ($px['items'] as $i => $item): ?>
          <li class="home-services__px-card<?= $item['image'] ? '' : ' home-services__px-card--empty' ?>">
            <?php if ($item['image']): ?>
              <?= Img::tag($item['image'], [
                  'alt' => $item['alt'], 'class' => 'home-services__px-img', 'sizes' => $pxSizes,
                  'width' => $item['image']['width'], 'height' => $item['image']['height'],
              ]) ?>
            <?php elseif ($item['icon'] !== ''): // sem foto: o ícone do serviço ?>
              <span class="home-services__px-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="<?= e(HomeSchema::ICONS[$item['icon']]) ?>"/></svg></span>
            <?php endif; ?>
            <span class="home-services__px-shade" aria-hidden="true"></span>
            <div class="home-services__px-content">
              <h3 class="home-services__px-title"<?= $editable && $item['title'] === '' ? ' data-ed-placeholder="Novo Serviço"' : '' ?><?= $ed(['type' => 'services-parallax-title', 'label' => 'Título', 'text' => "services.parallax.items.{$i}.title"]) . TextColors::attrs($px, 'title') /* cor de todos os cards (Estilo › Personalizar) */ ?>><?= t($item['title']) ?></h3>
              <?php if ($item['text'] !== '' || $editable): ?>
                <p class="home-services__px-text"<?= $editable && $item['text'] === '' ? ' data-ed-placeholder="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore."' : '' ?><?= $ed(['type' => 'services-parallax-text', 'label' => 'Subtítulo', 'text' => "services.parallax.items.{$i}.text"]) . TextColors::attrs($px, 'text') ?>><?= t($item['text']) ?></p>
              <?php endif; ?>
              <?php if (($item['button']['href'] !== '' || $editable) && $svcLabel($item) !== ''): ?>
                <a class="home-services__px-btn"<?= $svcHref($item) ?>><?= e($svcLabel($item)) ?><span class="sr-only"> sobre <?= e($item['title']) ?></span></a>
              <?php endif; ?>
            </div>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
      <?php if ($s['locksVisible'] ?? false): // Elementos › Locks (2026-12-17): card de projeto — foto em cima (zoom ao passar o mouse), título, texto e link com seta; os cards são os do Parallax
        $lk = $s['locks'];
        $lkSizes = '(min-width: 960px) ' . (int) ceil(1200 / $lk['columns']) . 'px, (min-width: 640px) 50vw, 100vw';
        // Fundo dos cards (2026-12-20): cor escolhida = o texto automático segue essa cor (claro/escuro); vazio = como antes
        $lkBg = hex_color($lk['bg']) !== null ? $lk['bg'] : ($lk['bg'] === 'transparent' ? 'transparent' : '');
        $lkInk = hex_color($lkBg) !== null ? (color_is_dark($lkBg) ? ' home-services__lk--on-dark' : ' home-services__lk--on-light') : '';
      ?>
      <ul class="home-services__lk<?= $lkInk ?>" role="list" data-cel="items" style="<?= e("--lk-cols:{$lk['columns']};--lk-radius:{$lk['radius']}px;--lk-ratio:{$lk['ratio']}" . ($lkBg !== '' ? ";--lk-bg:{$lkBg}" : '')) ?>"<?= $ed(['type' => 'services-locks', 'label' => 'Locks']) ?>>
        <?php foreach ($s['parallax']['items'] as $i => $item):
          $lkLabel = $svcLabel($item);
        ?>
          <li class="home-services__lk-card">
            <div class="home-services__lk-media<?= $item['image'] ? '' : ' home-services__lk-media--empty' ?>">
              <?php if ($item['image']): ?>
                <?= Img::tag($item['image'], [
                    'alt' => $item['alt'], 'class' => 'home-services__lk-img', 'sizes' => $lkSizes,
                    'width' => $item['image']['width'], 'height' => $item['image']['height'],
                ]) ?>
              <?php elseif ($item['icon'] !== ''): // sem foto: o ícone do serviço ?>
                <span class="home-services__lk-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="<?= e(HomeSchema::ICONS[$item['icon']]) ?>"/></svg></span>
              <?php endif; ?>
              <?php if ($item['button']['href'] !== ''): ?>
                <span class="home-services__lk-badge" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>
                </span>
              <?php endif; ?>
            </div>
            <div class="home-services__lk-body">
              <h3 class="home-services__lk-title"<?= $editable && $item['title'] === '' ? ' data-ed-placeholder="Novo Serviço"' : '' ?><?= $ed(['type' => 'services-locks-title', 'label' => 'Título', 'text' => "services.parallax.items.{$i}.title"]) . TextColors::attrs($lk, 'title') /* cor de todos os cards (Estilo › Personalizar) */ ?>><?= t($item['title']) ?></h3>
              <?php if ($item['text'] !== '' || $editable): ?>
                <p class="home-services__lk-text"<?= $editable && $item['text'] === '' ? ' data-ed-placeholder="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore."' : '' ?><?= $ed(['type' => 'services-locks-text', 'label' => 'Subtítulo', 'text' => "services.parallax.items.{$i}.text"]) . TextColors::attrs($lk, 'text') ?>><?= t($item['text']) ?></p>
              <?php endif; ?>
              <?php if (($item['button']['href'] !== '' || $editable) && $lkLabel !== ''): ?>
                <a class="home-services__lk-link"<?= $svcHref($item) ?>><?= e($lkLabel) ?><span class="sr-only"> sobre <?= e($item['title']) ?></span>
                  <svg class="home-services__lk-arrow" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </a>
              <?php endif; ?>
            </div>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
    </div>
  </section>
  <?php $html['services'] = ob_get_clean(); ob_start(); ?>

  <?php
  // Bloco 3 — sobre a empresa (texto + números + botão, imagem ao lado)
  $a = $data['about'];
  // Imagem: ligada no computador (imageVisible) e/ou no celular (imageMobile) — independentes
  $aOn = $a['imageVisible'] || ($a['imageMobile'] ?? true);
  $aImg = $aOn ? $a['image'] : null;
  $aPlaceholder = !$aImg && $aOn && $editable; // sem foto: retângulo no editor
  $aClasses = 'site-block home-about home-about--image-' . $a['imageSide']
      . ($aImg || $aPlaceholder ? ' home-about--float-image' : '')
      . (color_is_dark($a['background']) ? ' home-about--dark' : '') . color_tone($a['background']);
  $aStyle = "--about-bg:{$a['background']};--about-title:{$a['titleSize']}px;--about-radius:{$a['imageRadius']}px"
      . ";--about-title-weight:" . (int) ($a['titleWeight'] ?? 800) . ";--about-text-weight:" . (int) ($a['textWeight'] ?? 400)
      . ";--about-text-size:" . (int) ($a['textSize'] ?? 17) . "px";
  // Personalização de div (Título / Texto): só fora do padrão 50%; Personalizar tamanho da imagem: só fora de 100%
  foreach (['title' => 'titleWidth', 'text' => 'textWidth'] as $k => $f) {
      if ((int) ($a[$f] ?? 50) !== 50) {
          $aStyle .= ";--about-{$k}-f:" . round(((int) $a[$f]) / 50, 2);
          $aClasses .= " home-about--{$k}-w";
      }
      // Versão Mobile do Título / Texto (tamanho, espessura, largura), só o que o Mobile mudou
      [$tStyleM, $tClassM] = \App\Content\HomeSchema::textElementMobile($a, $k, "about-{$k}", "home-about--{$k}");
      $aStyle .= $tStyleM;
      $aClasses .= $tClassM;
  }
  // Imagem de fundo (Estilo › Imagem de fundo): foco e película como no Banner
  $aBg = $a['bg'] ?? null;
  $aStyle .= \App\Content\BlockBg::mobileStyle($aBg['colorMobile'] ?? null); // Cor de Fundo Mobile
  $aClasses .= \App\Content\BlockBg::mobileCls($aBg['colorMobile'] ?? null);
  if ($aBg && ($aBg['image'] || $aBg['imageMobile'])) {
      $aStyle .= ";--about-focus:{$aBg['focus']};--about-overlay:" . ($aBg['overlay'] / 100);
      $aClasses .= ' home-about--bg-image';
  }

  ?>
  <?php // id = Nome do bloco (Config do bloco; padrão "about") ?>
  <section id="<?= e(HomeSchema::anchor($data, 'about')) ?>" class="<?= e($aClasses) ?>" style="<?= e($aStyle) ?>"<?= BlockAddons::labelledBy($a, 'about-title') ?><?= $ed(['type' => 'about', 'label' => HomeSchema::displayName($data, 'about', 'Sobre')]) ?>>
    <style><?= HomeSchema::aboutCss($a) ?></style>
    <?= $aBg ? Img::background($aBg, 'home-about__bg', false, true) : '' ?>
    <?php if ($aImg || $aPlaceholder): ?>
      <?php
      // Imagem solta (clone da Imagem do Banner): tamanho real, reduzida só se não couber; posição pelas grades.
      [$phW, $phH] = ImagePresets::get('block-image')['placeholder']; // sem foto: referência do preset (como no Banner)
      $ai = $aImg ?? ['width' => $phW, 'height' => $phH];
      $aiPos = $a['imagePosition'] ?? ['x' => 78, 'y' => 50];
      $aiAx = $aiPos['ax'] ?? ($aiPos['x'] <= 30 ? 'start' : ($aiPos['x'] >= 70 ? 'end' : 'center'));
      $aiAy = $aiPos['ay'] ?? ($aiPos['y'] <= 30 ? 'start' : ($aiPos['y'] >= 70 ? 'end' : 'center'));
      [$aiStyle, $aiAnchors, $aiDesk, $aiMob] = $floatImage($a, $ai); // como na Imagem do Banner
      ?>
      <div class="home-about__image-layer">
        <div class="site-banner__image-wrap home-about__media <?= $aiAnchors ?><?= ($a['imageMobile'] ?? true) ? '' : ' site-banner__image-wrap--no-mobile' ?><?= $a['imageVisible'] ? '' : ' site-banner__image-wrap--no-desktop' ?>" style="<?= e($aiStyle) ?>"<?= $ed(['type' => 'about-image', 'label' => 'Imagem']) ?>>
          <?php // abaixo da primeira tela: carregamento sob demanda (lazy) ?>
          <?= $aImg ? Img::tag($aImg, [
              'alt' => $a['imageAlt'], 'class' => 'home-about__img',
              'sizes' => '(max-width: ' . (int) $ai['width'] . 'px) 100vw, ' . (int) $ai['width'] . 'px',
              'width' => $aImg['width'], 'height' => $aImg['height'],
          ]) : Img::placeholder('block-image', 'home-about__img', $aiDesk[0], $aiDesk[1], $aiMob) ?>
        </div>
      </div>
    <?php endif; ?>
    <div class="container home-about__inner">
      <div class="home-about__content">
        <?= BlockGlobals::eyebrow('home', 'about', $a, $editable) . BlockGlobals::title('home', 'about', $a, $editable, 'home-about__title') . BlockGlobals::subtitle('home', 'about', $a, $editable, 'home-about__text') ?>
        <?= BlockGlobals::stats('home', 'about', $a, $editable, ['list' => 'home-about__stats', 'item' => 'home-about__stat', 'value' => 'home-about__stat-value', 'label' => 'home-about__stat-label']) /* Números: global (2026-12-20) */ ?>
        <?= BlockGlobals::cta('home', 'about', $a, $editable, 'home-about__actions', 'home-about__btn') . BlockGlobals::relImage('home', 'about', $a, $editable) ?>
      </div>
    </div>
  </section>
  <?php $html['about'] = ob_get_clean(); ob_start(); ?>

  <?php
  // Bloco 4 — projetos (portfólio)
  $p = $data['projects'];
  $pClasses = 'site-block home-projects home-projects--head-' . $p['headAlign'] . (color_is_dark($p['background']) ? ' home-projects--dark' : '') . color_tone($p['background']);
  $pStyle = "--projects-bg:{$p['background']};--projects-cols:{$p['columns']};--projects-title:{$p['titleSize']}px;--projects-radius:{$p['radius']}px";
  // largura real de cada foto conforme as colunas: o navegador baixa só o tamanho necessário
  $pSizes = '(min-width: 960px) ' . (int) ceil(1200 / $p['columns']) . 'px, (min-width: 640px) 50vw, 100vw';
  ?>
  <?php // Imagem de fundo (Estilo › Imagem de fundo), o mesmo padrão do Sobre (App\Content\BlockBg)
  $pClasses .= BlockBg::cls($p['bg'] ?? null);
  $pStyle .= BlockBg::style($p['bg'] ?? null, $p['background']);
  // Componentes "Título" e "Subtítulo" (espessura, largura, tamanho e Mobile; App\Content\BlockText)
  $pClasses .= BlockText::cls($p, ['title', 'subtitle']);
  $pStyle .= BlockText::style($p, ['title', 'subtitle']);
  ?>
  <section id="<?= e(HomeSchema::anchor($data, 'projects')) ?>" class="<?= e($pClasses . BlockAddons::cls($p, $editable)) ?>" style="<?= e($pStyle) ?>"<?= BlockAddons::labelledBy($p, 'projects-title') ?><?= $ed(['type' => 'projects', 'label' => HomeSchema::displayName($data, 'projects', 'Projetos')]) ?>>
    <style><?= HomeSchema::projectsCss($p) ?></style>
    <?= BlockBg::html($p['bg'] ?? null) ?>
    <?= BlockAddons::image('projects', $p, $editable) // Imagem solta (como a do Sobre) ?>
    <div class="container home-projects__inner">
      <div class="home-projects__head">
        <?= BlockGlobals::head('home', 'projects', $p, $editable, ['title' => 'home-projects__title', 'subtitle' => 'home-projects__subtitle', 'btn' => 'home-projects__btn']) ?>
      </div>
      <ul class="home-projects__grid" role="list"<?= $ed(['type' => 'projects-items', 'label' => 'Projetos']) ?>>
        <?php foreach ($p['items'] as $i => $item): ?>
          <li class="home-projects__item">
            <?php $tag = $item['href'] !== '' ? 'a' : 'div'; ?>
            <<?= $tag ?> class="home-projects__card"<?= $tag === 'a' ? ' href="' . e($item['href']) . '"' : '' ?>>
              <span class="home-projects__media">
                <?php if ($item['image']): ?>
                  <?= Img::tag($item['image'], [
                      'alt' => $item['alt'], 'class' => 'home-projects__img', 'sizes' => $pSizes,
                      'width' => $item['image']['width'], 'height' => $item['image']['height'],
                  ]) ?>
                <?php else: ?>
                  <span class="home-projects__placeholder" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="<?= e(HomeSchema::ICONS['building']) ?>"/></svg>
                  </span>
                <?php endif; ?>
              </span>
              <span class="home-projects__info">
                <span class="home-projects__name"<?= $ed(['text' => "projects.items.{$i}.title"]) . TextColors::attrs($item, 'title') ?>><?= t($item['title']) ?></span>
                <?php if ($item['caption'] !== '' || $editable): ?>
                  <span class="home-projects__caption"<?= $ed(['text' => "projects.items.{$i}.caption"]) . TextColors::attrs($item, 'caption') ?>><?= e($item['caption']) ?></span>
                <?php endif; ?>
              </span>
            </<?= $tag ?>>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>
  <?php $html['projects'] = ob_get_clean(); ob_start(); ?>

  <?php
  // Bloco 5 — depoimentos
  $t = $data['testimonials'];
  $tClasses = 'site-block home-testimonials home-testimonials--head-' . $t['headAlign'] . (color_is_dark($t['background']) ? ' home-testimonials--dark' : '') . color_tone($t['background']);
  $tStyle = "--testimonials-bg:{$t['background']};--testimonials-cols:{$t['columns']};--testimonials-title:{$t['titleSize']}px;--testimonials-radius:{$t['radius']}px";
  $star = 'M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z';
  ?>
  <?php // Imagem de fundo (Estilo › Imagem de fundo), o mesmo padrão do Sobre (App\Content\BlockBg)
  $tClasses .= BlockBg::cls($t['bg'] ?? null);
  $tStyle .= BlockBg::style($t['bg'] ?? null, $t['background']);
  // Componentes "Título" e "Subtítulo" (espessura, largura, tamanho e Mobile; App\Content\BlockText)
  $tClasses .= BlockText::cls($t, ['title', 'subtitle']);
  $tStyle .= BlockText::style($t, ['title', 'subtitle']);
  ?>
  <section id="<?= e(HomeSchema::anchor($data, 'testimonials')) ?>" class="<?= e($tClasses . BlockAddons::cls($t, $editable)) ?>" style="<?= e($tStyle) ?>"<?= BlockAddons::labelledBy($t, 'testimonials-title') ?><?= $ed(['type' => 'testimonials', 'label' => HomeSchema::displayName($data, 'testimonials', 'Depoimentos')]) ?>>
    <style><?= HomeSchema::testimonialsCss($t) ?></style>
    <?= BlockBg::html($t['bg'] ?? null) ?>
    <?= BlockAddons::image('testimonials', $t, $editable) // Imagem solta (como a do Sobre) ?>
    <div class="container home-testimonials__inner">
      <div class="home-testimonials__head">
        <?= BlockGlobals::head('home', 'testimonials', $t, $editable, ['title' => 'home-testimonials__title', 'subtitle' => 'home-testimonials__subtitle']) ?>
      </div>
      <ul class="home-testimonials__grid" role="list"<?= $ed(['type' => 'testimonials-items', 'label' => 'Depoimentos']) ?>>
        <?php foreach ($t['items'] as $i => $item): ?>
          <li>
            <figure class="home-testimonials__card">
              <?php if ($t['ratingsVisible']): ?>
                <div class="home-testimonials__stars" role="img" aria-label="<?= (int) $item['rating'] ?> out of 5 stars">
                  <?php for ($s5 = 1; $s5 <= 5; $s5++): ?>
                    <svg class="home-testimonials__star<?= $s5 <= $item['rating'] ? ' is-on' : '' ?>" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="<?= $star ?>"/></svg>
                  <?php endfor; ?>
                </div>
              <?php endif; ?>
              <blockquote class="home-testimonials__quote">
                <p<?= $ed(['text' => "testimonials.items.{$i}.quote"]) . TextColors::attrs($item, 'quote') ?>><?= t($item['quote']) ?></p>
              </blockquote>
              <figcaption class="home-testimonials__person">
                <span class="home-testimonials__avatar" aria-hidden="true"><?= e(HomeSchema::initials($item['name'])) ?></span>
                <span class="home-testimonials__who">
                  <strong class="home-testimonials__name"<?= $ed(['text' => "testimonials.items.{$i}.name"]) . TextColors::attrs($item, 'name') ?>><?= e($item['name']) ?></strong>
                  <?php if ($item['role'] !== '' || $editable): ?>
                    <span class="home-testimonials__role"<?= $ed(['text' => "testimonials.items.{$i}.role"]) . TextColors::attrs($item, 'role') ?>><?= e($item['role']) ?></span>
                  <?php endif; ?>
                </span>
              </figcaption>
            </figure>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>
  <?php $html['testimonials'] = ob_get_clean(); ?>
  <?= PageBlocks::render($data['blocks'], $html, ['banner' => 'Banner', 'services' => HomeSchema::displayName($data, 'services', 'Serviços'), 'about' => HomeSchema::displayName($data, 'about', 'Sobre'), 'projects' => HomeSchema::displayName($data, 'projects', 'Projetos'), 'testimonials' => HomeSchema::displayName($data, 'testimonials', 'Depoimentos')], $editable) ?>
</div>
