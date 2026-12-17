<?php
/**
 * Componente Header — única fonte de verdade do markup (site e editor).
 * @var array  $h            conteúdo normalizado (HeaderSchema)
 * @var bool   $editable     usuário master logado: adiciona marcações data-ed-*
 * @var string $currentPath  caminho da página atual (aria-current)
 */
use App\Content\BrandColors;
use App\Content\HeaderLayout;
use App\Content\HeaderSchema;
use App\Content\HeaderStyles;
use App\Content\SocialIcons;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$bg = $h['background'];
$logo = $h['logo'];
$logoH = (int) $logo['displayHeight'];
$logoHM = (int) $logo['displayHeightMobile'];
$logoImg = $logo['image'];
$logoW = $logoImg ? (int) round($logoImg['width'] * $logoH / $logoImg['height']) : 0;
// Celular: logo próprio (se houver) ou o mesmo do desktop, na altura do celular.
$logoImgM = $logo['imageMobile'] ?? null;
$logoSrcM = $logoImgM ?? $logoImg;
$logoWM = $logoSrcM ? (int) round($logoSrcM['width'] * $logoHM / $logoSrcM['height']) : 0;
$phone = $h['phone'];
$cta = $h['cta'];
$social = $h['social'];
$path = rtrim($currentPath, '/') ?: '/';
$homeModels = $h['mobilePageModels']['/'] ?? [];
$local = $h['mobilePageModels'][$path] ?? [];
$custom = $path !== '/' && ($local['custom'] ?? (isset($local['bar']) || isset($local['nav'])));
$pageModels = $custom ? $local : [];
// Altura do header da página (2026-12-16): vale mesmo sem "Header personalizado"; ausente = a global
if ($path !== '/') {
    $h['height'] = $local['height'] ?? $h['height'] ?? null;
    $h['heightMobile'] = $local['heightMobile'] ?? $h['heightMobile'] ?? null;
}
$model = $h['model'] = $pageModels['model'] ?? $h['model'];
$h['layout'] = $pageModels['layout'] ?? $h['layout'];
$mobileModel = $pageModels['bar'] ?? $homeModels['bar'] ?? $h['mobileModel'] ?? 'original';
$mobileNav = $pageModels['nav'] ?? $homeModels['nav'] ?? $h['mobileModel'] ?? 'original';
$dark = color_is_dark($bg['color']);
// Cor de fundo própria do celular: só muda o tema (claro/escuro) no celular se o tom for outro.
$colorM = ($bg['colorMobile'] ?? '') !== '' ? $bg['colorMobile'] : null;
$darkM = $colorM !== null ? color_is_dark($colorM) : $dark;
$classes = 'site-header site-header--m-' . $model . ' site-header--mm-' . $mobileModel . ($dark ? ' site-header--dark' : '')
    . ' site-header--mn-' . $mobileNav
    . (!empty($h['overlayFixed']) ? ' site-header--overlay-fixed' : '')
    // Transparente sobre o banner (2026-12-16): o modelo "overlay" ou a chave de Estilo › Imagem de fundo, em qualquer modelo
    . ($model === 'overlay' || !empty($h['transparent']) ? ' site-header--transparent' : '')
    . ($darkM !== $dark ? ($darkM ? ' site-header--mdark' : ' site-header--mlight') : '')
    . ($bg['image'] || $bg['imageMobile'] ? ' site-header--image' : '');
$style = "--logo-h:{$logoH}px;--logo-h-m:{$logoHM}px;--header-bg:{$bg['color']};--header-overlay:" . ($bg['overlay'] / 100)
    // Estilo › Altura (Desktop / Mobile): nunca menor que o logo + 8 px
    . (($h['height'] ?? null) !== null ? ";--hdr-h:max({$h['height']}px, calc(var(--logo-h) + 8px))" : '')
    . (($h['heightMobile'] ?? null) !== null ? ";--hdr-h-m:max({$h['heightMobile']}px, calc(var(--logo-h-m) + 8px))" : '')
    . ";--hdr-bg-y:" . (int) ($bg['posY'] ?? 50) . "%;--hdr-bg-y-m:" . (int) ($bg['posYMobile'] ?? 50) . "%";

// Elementos ligados no header (aba "Elementos"). O Social sem links ainda pode ser posicionado no editor.
if (!empty($bg['scrollColor'])) {
    $style .= ";--header-scroll-bg:{$bg['scrollColor']}";
}

$on = $h['elements'];
$search = $h['search'];
$rendered = $on;
$socialItems = $on['social'] ? SocialIcons::displayItems($social, $editable) : [];
$rendered['social'] = $socialItems !== [];
[$socialWidth, $socialHeight] = $socialItems ? SocialIcons::dimensions($social, count($socialItems)) : [0, 0];
$style .= ";--hdr-social-h:{$socialHeight}px";
$edItem = static fn (string $item, string $label): string => $ed(['type' => $item, 'label' => $label]);

// Posição livre (desktop): ordem dos blocos + vãos proporcionais entre eles.
// Cada vão é um espaçador flexível com margem mínima; tudo via CSS "order"/"flex-grow".
// O HTML dos blocos não muda (menu mobile igual) e não há JavaScript para o visitante.
$itemOrder = [];
$spacers = [];
$acc = $h['layout']['space'][0];
foreach ($h['layout']['order'] as $i => $item) {
    $next = $h['layout']['space'][$i + 1];
    if (!$rendered[$item]) {
        $acc += $next; // bloco ausente: seu espaço passa para o vão vizinho
        continue;
    }
    $spacers[] = $acc;
    $itemOrder[$item] = 2 * count($spacers) - 1;
    $acc = $next;
}
$spacers[] = $acc;
// Posição livre em todos os modelos (no "Logo no topo", o logo fica na linha de cima).
$free = !in_array($model, HeaderSchema::FIXED_LAYOUT_MODELS, true);
$o = static fn (string $item): string => $free ? ' style="--o:' . ($itemOrder[$item] ?? 0) . '"' : '';

// Botão ☰ só existe se houver algo para mostrar no painel do celular.
$hasPanel = $rendered['nav'] || $rendered['social'] || $rendered['search'] || $rendered['phone'] || $rendered['cta'];

// Largura mínima em que tudo cabe em uma linha; abaixo disso, menu ☰.
$bp = HeaderLayout::breakpoint($h, $rendered, $logoW, $socialWidth);
$heights = HeaderLayout::heights($model, $logoH, $logoHM, $h['height'] ?? null, $h['heightMobile'] ?? null, $socialHeight);
?>
<header class="<?= $classes ?>" style="<?= e($style) ?>"<?= $ed(['component' => 'header', 'type' => 'background', 'label' => 'Header', 'bp' => (string) $bp, 'fits' => HeaderLayout::fits($bp) ? '1' : '0']) ?>>
  <?php $brand = BrandColors::fromPalette($logoImg['palette'] ?? null); ?>
  <style><?= $view->render('components/header-responsive.css', [
      'bp'     => $bp,
      'hDesk'  => $heights[0],
      'hMob'   => $heights[1],
      'colorM' => $colorM,
      'navM'   => BrandColors::mobileNav($brand, $bg['color'], $colorM),
  ]) ?><?= BrandColors::css($brand, $bg['color']) ?><?= HeaderStyles::css($h, $bp) ?></style>
  <?php if (!empty($bg['scrollTransparency']) || !empty($h['overlayFixed'])): ?>
    <div class="site-header__scroll-bg" style="--scroll-bg-opacity:<?= 1 - ($bg['scrollTransparency'] ?? 0) / 100 ?>">
      <?= Img::background($bg, 'site-header__bg') ?>
    </div>
  <?php else: ?>
    <?= Img::background($bg, 'site-header__bg') ?>
  <?php endif; ?>
  <div class="container site-header__inner">
    <?php if ($rendered['logo']): ?>
      <a class="site-header__item site-header__brand" href="/"<?= $o('logo') ?><?= $edItem('logo', 'Logotipo') ?>>
        <?php if ($logoImg && $logoImgM): ?>
          <picture>
            <?= Img::source($logoImgM, [
                'media' => '(max-width: ' . ($bp - 0.02) . 'px)',
                'sizes' => "{$logoWM}px", 'width' => $logoWM, 'height' => $logoHM,
            ]) ?>
            <?= Img::tag($logoImg, [
                'alt' => $logo['alt'], 'class' => 'site-header__logo', 'eager' => true,
                'width' => $logoW, 'height' => $logoH, 'sizes' => "{$logoW}px",
            ]) ?>
          </picture>
        <?php elseif ($logoImg): ?>
          <?= Img::tag($logoImg, [
              'alt' => $logo['alt'], 'class' => 'site-header__logo', 'eager' => true,
              'width' => $logoW, 'height' => $logoH,
              'sizes' => '(max-width: ' . ($bp - 0.02) . "px) {$logoWM}px, {$logoW}px",
          ]) ?>
        <?php else: ?>
          <span class="site-header__wordmark"<?= $ed(['text' => 'logo.text']) ?>><?= e($logo['text']) ?></span>
        <?php endif; ?>
      </a>
    <?php endif; ?>

    <?php if ($rendered['phone'] && in_array($mobileModel, HeaderSchema::MOBILE_CALL_MODELS, true)): ?>
      <?php // Atalho de ligação na barra do celular (só nos modelos Mobile que o usam; some no desktop). ?>
      <a class="site-header__call" href="tel:<?= e($phone['number']) ?>" aria-label="<?= e('Call ' . $phone['label']) ?>">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>
      </a>
    <?php endif; ?>

    <?php if ($hasPanel): ?>
      <button class="site-header__toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">
        <span class="site-header__toggle-bar"></span>
      </button>
    <?php endif; ?>

    <nav class="site-nav" id="site-nav" aria-label="Main">
      <?php if ($rendered['nav']): ?>
        <ul class="site-header__item site-nav__list"<?= $o('nav') ?><?= $edItem('nav', 'Menu') ?>>
          <?php foreach ($h['nav'] as $i => $item): ?>
            <li><a class="site-nav__link" href="<?= e($item['href']) ?>"<?= $item['href'] === $currentPath ? ' aria-current="page"' : '' ?><?= $ed(['text' => "nav.{$i}.label"]) ?>><?= e($item['label']) ?></a></li>
          <?php endforeach; ?>
        </ul>
      <?php endif; ?>

      <div class="site-header__actions">
        <?php if ($rendered['social']): ?>
          <?= $view->render('components/social-icons', [
              'social' => $social, 'items' => $socialItems, 'className' => 'site-header__item site-header__social',
              'order' => $free ? $itemOrder['social'] : null,
              'editor' => $editable ? ['type' => 'social', 'label' => 'Social'] : null,
          ]) ?>
        <?php endif; ?>
        <?php if ($rendered['search']): ?>
          <form class="site-header__item site-header__search" role="search" action="<?= e($search['action']) ?>" method="get"<?= $o('search') ?><?= $edItem('search', 'Busca') ?>>
            <label class="sr-only" for="site-search"><?= e($search['placeholder']) ?></label>
            <input class="site-header__search-input" id="site-search" type="search" name="q" placeholder="<?= e($search['placeholder']) ?>" autocomplete="off" enterkeyhint="search">
            <button class="site-header__search-btn" type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            </button>
          </form>
        <?php endif; ?>
        <?php if ($rendered['phone']): ?>
          <?php // Modelos: simple (ícone + número) | caption (ícone em círculo + chamada + número) | button (contorno) | solid (pílula cheia) | icon (só ícone; número para leitores de tela, visível no menu ☰) ?>
          <a class="site-header__item site-header__phone site-header__phone--<?= e($phone['model']) ?>" href="tel:<?= e($phone['number']) ?>"<?= $phone['model'] === 'icon' ? ' title="' . e($phone['label']) . '"' : '' ?><?= $o('phone') ?><?= $edItem('phone', 'Telefone') ?>>
            <span class="site-header__phone-icon" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></span>
            <?php if ($phone['model'] === 'caption'): ?>
              <span class="site-header__phone-text">
                <span class="site-header__phone-caption"<?= $ed(['text' => 'phone.caption']) ?>><?= e($phone['caption']) ?></span>
                <span class="site-header__phone-number"<?= $ed(['text' => 'phone.label']) ?>><?= e($phone['label']) ?></span>
              </span>
            <?php else: ?>
              <span class="site-header__phone-number"<?= $ed(['text' => 'phone.label']) ?>><?= e($phone['label']) ?></span>
            <?php endif; ?>
          </a>
        <?php endif; ?>
        <?php if ($rendered['cta']): ?>
          <a class="site-header__item btn btn--accent site-header__cta" href="<?= e($cta['href']) ?>"<?= $o('cta') ?><?= $edItem('cta', 'Botão') ?>>
            <span<?= $ed(['text' => 'cta.label']) ?>><?= e($cta['label']) ?></span>
          </a>
        <?php endif; ?>
      </div>
    </nav>

    <?php foreach ($free ? $spacers : [] as $k => $grow): ?>
      <span class="site-header__space<?= $k === 0 || $k === count($spacers) - 1 ? ' site-header__space--edge' : '' ?>" style="--o:<?= 2 * $k ?>;--g:<?= round($grow, 3) ?>" aria-hidden="true"<?= $ed(['space' => (string) $k]) ?>></span>
    <?php endforeach; ?>
  </div>
</header>
