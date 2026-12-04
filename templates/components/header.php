<?php
/**
 * Componente Header — única fonte de verdade do markup (site e editor).
 * @var array  $h            conteúdo normalizado (HeaderSchema)
 * @var bool   $editable     usuário master logado: adiciona marcações data-ed-*
 * @var string $currentPath  caminho da página atual (aria-current)
 */
use App\Content\HeaderLayout;
use App\Content\HeaderStyles;
use App\Media\Img;

$ed =static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$bg = $h['background'];
$logo = $h['logo'];
$logoH = (int) $logo['displayHeight'];
$logoImg = $logo['image'];
$logoW = $logoImg ? (int) round($logoImg['width'] * $logoH / $logoImg['height']) : 0;
$logoWMobile = $logoImg ? (int) round($logoImg['width'] * min($logoH, 40) / $logoImg['height']) : 0;
$phone = $h['phone'];
$cta = $h['cta'];
$classes = 'site-header' . (color_is_dark($bg['color']) ? ' site-header--dark' : '') . ($bg['image'] ? ' site-header--image' : '');
$style = "--logo-h:{$logoH}px;--header-bg:{$bg['color']};--header-overlay:" . ($bg['overlay'] / 100);

// Posição livre (desktop): ordem dos blocos + vãos proporcionais entre eles.
// Cada vão é um espaçador flexível com margem mínima; tudo via CSS "order"/"flex-grow".
// O HTML dos blocos não muda (menu mobile igual) e não há JavaScript para o visitante.
$rendered = [
    'logo'  => true,
    'nav'   => true,
    'phone' => $phone['visible'] || $editable,
    'cta'   => $cta['visible'] || $editable,
];
$itemOrder = [];
$spacers = [];
$acc = $h['layout']['space'][0];
foreach ($h['layout']['order'] as $i => $item) {
    $next = $h['layout']['space'][$i + 1];
    if (!$rendered[$item]) {
        $acc += $next; // bloco oculto: seu espaço passa para o vão vizinho
        continue;
    }
    $spacers[] = $acc;
    $itemOrder[$item] = 2 * count($spacers) - 1;
    $acc = $next;
}
$spacers[] = $acc;
$o = static fn (string $item): string => ' style="--o:' . ($itemOrder[$item] ?? 0) . '"';

// Largura mínima em que tudo cabe em uma linha; abaixo disso, menu ☰.
$bp = HeaderLayout::breakpoint($h, $rendered, $logoW);
?>
<header class="<?= $classes ?>" style="<?= e($style) ?>"<?= $ed(['component' => 'header', 'type' => 'background', 'label' => 'Fundo do header', 'bp' => (string) $bp]) ?>>
  <style><?= $view->render('components/header-responsive.css', ['bp' => $bp]) ?><?= HeaderStyles::css($h) ?></style>
  <?php if ($bg['image']): ?>
    <div class="site-header__bg" aria-hidden="true">
      <?= Img::tag($bg['image'], [
          'alt' => '', 'class' => 'site-header__bg-img', 'sizes' => '100vw', 'eager' => true,
          'width' => $bg['image']['width'], 'height' => $bg['image']['height'],
      ]) ?>
    </div>
  <?php endif; ?>
  <div class="container site-header__inner">
    <a class="site-header__item site-header__brand" href="/"<?= $o('logo') ?><?= $ed(['type' => 'logo', 'label' => 'Logotipo']) ?>>
      <?php if ($logoImg): ?>
        <?= Img::tag($logoImg, [
            'alt' => $logo['alt'], 'class' => 'site-header__logo', 'eager' => true,
            'width' => $logoW, 'height' => $logoH,
            'sizes' => '(max-width: ' . ($bp - 0.02) . "px) {$logoWMobile}px, {$logoW}px",
        ]) ?>
      <?php else: ?>
        <span class="site-header__wordmark"<?= $ed(['text' => 'logo.text']) ?>><?= e($logo['text']) ?></span>
      <?php endif; ?>
    </a>

    <button class="site-header__toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">
      <span class="site-header__toggle-bar"></span>
    </button>

    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul class="site-header__item site-nav__list"<?= $o('nav') ?><?= $ed(['type' => 'nav', 'label' => 'Menu']) ?>>
        <?php foreach ($h['nav'] as $i => $item): ?>
          <li><a class="site-nav__link" href="<?= e($item['href']) ?>"<?= $item['href'] === $currentPath ? ' aria-current="page"' : '' ?><?= $ed(['text' => "nav.{$i}.label"]) ?>><?= e($item['label']) ?></a></li>
        <?php endforeach; ?>
      </ul>

      <div class="site-header__actions">
        <?php if ($phone['visible'] || $editable): ?>
          <a class="site-header__item site-header__phone" href="tel:<?= e($phone['number']) ?>"<?= $o('phone') ?><?= $phone['visible'] ? '' : ' hidden' ?><?= $ed(['type' => 'phone', 'label' => 'Telefone'] + ($phone['visible'] ? [] : ['hidden' => '1'])) ?>>
            <svg class="icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>
            <span<?= $ed(['text' => 'phone.label']) ?>><?= e($phone['label']) ?></span>
          </a>
        <?php endif; ?>
        <?php if ($cta['visible'] || $editable): ?>
          <a class="site-header__item btn btn--accent site-header__cta" href="<?= e($cta['href']) ?>"<?= $o('cta') ?><?= $cta['visible'] ? '' : ' hidden' ?><?= $ed(['type' => 'cta', 'label' => 'Botão'] + ($cta['visible'] ? [] : ['hidden' => '1'])) ?>>
            <span<?= $ed(['text' => 'cta.label']) ?>><?= e($cta['label']) ?></span>
          </a>
        <?php endif; ?>
      </div>
    </nav>

    <?php foreach ($spacers as $k => $grow): ?>
      <span class="site-header__space<?= $k === 0 || $k === count($spacers) - 1 ? ' site-header__space--edge' : '' ?>" style="--o:<?= 2 * $k ?>;--g:<?= round($grow, 3) ?>" aria-hidden="true"<?= $ed(['space' => (string) $k]) ?>></span>
    <?php endforeach; ?>
  </div>
</header>
