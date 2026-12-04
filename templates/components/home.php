<?php
/**
 * Componente Home: sequência de blocos de 100vh (altura visível abaixo do header).
 * Fonte única do markup: site e editor.
 * @var array $data      conteúdo normalizado (HomeSchema)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\HomeSchema;
use App\Media\Img;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$b = $data['banner'];
$bg = $b['background'];
$classes = 'home-block home-banner home-banner--' . $b['align'] . ' home-banner--v-' . $b['valign']
    . (color_is_dark($bg['color']) ? ' home-banner--dark' : ' home-banner--light');
$style = "--banner-bg:{$bg['color']};--banner-overlay:" . ($bg['overlay'] / 100)
    . ";--banner-focus:{$bg['focus']};--banner-title:{$b['titleSize']}px;--banner-sub:{$b['subtitleSize']}px;--banner-w:{$b['contentWidth']}px";
?>
<div class="home"<?= $ed(['component' => 'home']) ?>>
  <?php // Bloco 1 — banner principal ?>
  <section class="<?= e($classes) ?>" style="<?= e($style) ?>" aria-labelledby="banner-title"<?= $ed(['type' => 'banner', 'label' => 'Banner (bloco 1)']) ?>>
    <style><?= HomeSchema::css($b) ?></style>
    <?php if ($bg['image']): ?>
      <div class="home-banner__bg" aria-hidden="true">
        <?= Img::tag($bg['image'], [
            'alt' => '', 'class' => 'home-banner__bg-img', 'sizes' => '100vw', 'priority' => true,
            'width' => $bg['image']['width'], 'height' => $bg['image']['height'],
        ]) ?>
      </div>
    <?php endif; ?>
    <div class="container home-banner__inner">
      <div class="home-banner__content">
        <h1 class="home-banner__title" id="banner-title"<?= $ed(['type' => 'banner-title', 'label' => 'Título', 'text' => 'banner.title']) ?>><?= e($b['title']) ?></h1>
        <?php if ($b['subtitleVisible']): ?>
          <p class="home-banner__subtitle"<?= $ed(['type' => 'banner-subtitle', 'label' => 'Subtítulo', 'text' => 'banner.subtitle']) ?>><?= e($b['subtitle']) ?></p>
        <?php endif; ?>
        <?php if ($b['button']['visible']): ?>
          <div class="home-banner__actions">
            <a class="btn btn--accent home-banner__btn" href="<?= e($b['button']['href']) ?>"<?= $ed(['type' => 'banner-button', 'label' => 'Botão']) ?>>
              <span<?= $ed(['text' => 'banner.button.label']) ?>><?= e($b['button']['label']) ?></span>
            </a>
          </div>
        <?php endif; ?>
      </div>
    </div>
  </section>

  <?php
  // Bloco 2 — serviços
  $s = $data['services'];
  $card = $s['card'];
  $sDark = color_is_dark($s['background']);
  $cardBg = $card['bg'] !== '' && $card['bg'] !== 'transparent' ? $card['bg'] : ($sDark ? '' : '#ffffff');
  $cardDark = $cardBg !== '' ? color_is_dark($cardBg) : $sDark;
  $sClasses = 'home-block home-services home-services--head-' . $s['headAlign']
      . ($sDark ? ' home-services--dark' : '')
      . ($cardDark ? ' home-services--card-dark' : '')
      . ($card['shadow'] ? ' home-services--shadow' : '');
  $sStyle = "--services-bg:{$s['background']};--services-cols:{$s['columns']};--services-title:{$s['titleSize']}px;--card-radius:{$card['radius']}px"
      . ($cardBg !== '' ? ";--card-bg:{$cardBg}" : '');
  ?>
  <section class="<?= e($sClasses) ?>" style="<?= e($sStyle) ?>" aria-labelledby="services-title"<?= $ed(['type' => 'services', 'label' => 'Serviços (bloco 2)']) ?>>
    <style><?= HomeSchema::servicesCss($s) ?></style>
    <div class="container home-services__inner">
      <div class="home-services__head">
        <h2 class="home-services__title" id="services-title"<?= $ed(['type' => 'services-title', 'label' => 'Título', 'text' => 'services.title']) ?>><?= e($s['title']) ?></h2>
        <?php if ($s['subtitleVisible']): ?>
          <p class="home-services__subtitle"<?= $ed(['type' => 'services-subtitle', 'label' => 'Subtítulo', 'text' => 'services.subtitle']) ?>><?= e($s['subtitle']) ?></p>
        <?php endif; ?>
      </div>
      <ul class="home-services__grid" role="list"<?= $ed(['type' => 'services-cards', 'label' => 'Cards']) ?>>
        <?php foreach ($s['items'] as $i => $item): ?>
          <li class="home-services__card">
            <span class="home-services__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="<?= e(HomeSchema::ICONS[$item['icon']]) ?>"/></svg>
            </span>
            <h3 class="home-services__card-title"<?= $ed(['text' => "services.items.{$i}.title"]) ?>><?= e($item['title']) ?></h3>
            <?php if ($item['text'] !== '' || $editable): ?>
              <p class="home-services__card-text"<?= $ed(['text' => "services.items.{$i}.text"]) ?>><?= e($item['text']) ?></p>
            <?php endif; ?>
            <?php if ($item['href'] !== ''): ?>
              <?php // o texto escondido dá contexto ao link (Acessibilidade: "Learn more about ...") ?>
              <a class="home-services__link" href="<?= e($item['href']) ?>"><?= e($s['linkLabel']) ?><span class="sr-only"> about <?= e($item['title']) ?></span> <span aria-hidden="true">→</span></a>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>

  <?php
  // Bloco 3 — sobre a empresa (texto + números + botão, imagem ao lado)
  $a = $data['about'];
  $aImg = $a['imageVisible'] ? $a['image'] : null;
  $aClasses = 'home-block home-about home-about--image-' . $a['imageSide']
      . ($aImg ? ' home-about--has-image' : '')
      . (color_is_dark($a['background']) ? ' home-about--dark' : '');
  $aStyle = "--about-bg:{$a['background']};--about-title:{$a['titleSize']}px;--about-radius:{$a['imageRadius']}px";
  ?>
  <section class="<?= e($aClasses) ?>" style="<?= e($aStyle) ?>" aria-labelledby="about-title"<?= $ed(['type' => 'about', 'label' => 'Sobre (bloco 3)']) ?>>
    <style><?= HomeSchema::aboutCss($a) ?></style>
    <div class="container home-about__inner">
      <div class="home-about__content">
        <h2 class="home-about__title" id="about-title"<?= $ed(['type' => 'about-title', 'label' => 'Título', 'text' => 'about.title']) ?>><?= e($a['title']) ?></h2>
        <p class="home-about__text"<?= $ed(['type' => 'about-text', 'label' => 'Texto', 'text' => 'about.text']) ?>><?= e($a['text']) ?></p>
        <?php if ($a['statsVisible'] && $a['stats']): ?>
          <ul class="home-about__stats" role="list"<?= $ed(['type' => 'about-stats', 'label' => 'Números']) ?>>
            <?php foreach ($a['stats'] as $i => $st): ?>
              <li class="home-about__stat">
                <strong class="home-about__stat-value"<?= $ed(['text' => "about.stats.{$i}.value"]) ?>><?= e($st['value']) ?></strong>
                <span class="home-about__stat-label"<?= $ed(['text' => "about.stats.{$i}.label"]) ?>><?= e($st['label']) ?></span>
              </li>
            <?php endforeach; ?>
          </ul>
        <?php endif; ?>
        <?php if ($a['button']['visible']): ?>
          <div class="home-about__actions">
            <a class="btn btn--accent home-about__btn" href="<?= e($a['button']['href']) ?>"<?= $ed(['type' => 'about-button', 'label' => 'Botão']) ?>>
              <span<?= $ed(['text' => 'about.button.label']) ?>><?= e($a['button']['label']) ?></span>
            </a>
          </div>
        <?php endif; ?>
      </div>
      <?php if ($aImg): ?>
        <div class="home-about__media"<?= $ed(['type' => 'about-image', 'label' => 'Imagem']) ?>>
          <?php // abaixo da primeira tela: carregamento sob demanda (lazy), meia largura da página ?>
          <?= Img::tag($aImg, [
              'alt' => $a['imageAlt'], 'class' => 'home-about__img',
              'sizes' => '(min-width: 960px) min(600px, 50vw), 100vw',
              'width' => $aImg['width'], 'height' => $aImg['height'],
          ]) ?>
        </div>
      <?php endif; ?>
    </div>
  </section>

  <?php
  // Bloco 4 — projetos (portfólio)
  $p = $data['projects'];
  $pClasses = 'home-block home-projects home-projects--head-' . $p['headAlign'] . (color_is_dark($p['background']) ? ' home-projects--dark' : '');
  $pStyle = "--projects-bg:{$p['background']};--projects-cols:{$p['columns']};--projects-title:{$p['titleSize']}px;--projects-radius:{$p['radius']}px";
  // largura real de cada foto conforme as colunas: o navegador baixa só o tamanho necessário
  $pSizes = '(min-width: 960px) ' . (int) ceil(1200 / $p['columns']) . 'px, (min-width: 640px) 50vw, 100vw';
  ?>
  <section class="<?= e($pClasses) ?>" style="<?= e($pStyle) ?>" aria-labelledby="projects-title"<?= $ed(['type' => 'projects', 'label' => 'Projetos (bloco 4)']) ?>>
    <style><?= HomeSchema::projectsCss($p) ?></style>
    <div class="container home-projects__inner">
      <div class="home-projects__head">
        <h2 class="home-projects__title" id="projects-title"<?= $ed(['type' => 'projects-title', 'label' => 'Título', 'text' => 'projects.title']) ?>><?= e($p['title']) ?></h2>
        <?php if ($p['subtitleVisible']): ?>
          <p class="home-projects__subtitle"<?= $ed(['type' => 'projects-subtitle', 'label' => 'Subtítulo', 'text' => 'projects.subtitle']) ?>><?= e($p['subtitle']) ?></p>
        <?php endif; ?>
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
                <span class="home-projects__name"<?= $ed(['text' => "projects.items.{$i}.title"]) ?>><?= e($item['title']) ?></span>
                <?php if ($item['caption'] !== '' || $editable): ?>
                  <span class="home-projects__caption"<?= $ed(['text' => "projects.items.{$i}.caption"]) ?>><?= e($item['caption']) ?></span>
                <?php endif; ?>
              </span>
            </<?= $tag ?>>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php if ($p['button']['visible']): ?>
        <div class="home-projects__actions">
          <a class="btn btn--accent home-projects__btn" href="<?= e($p['button']['href']) ?>"<?= $ed(['type' => 'projects-button', 'label' => 'Botão']) ?>>
            <span<?= $ed(['text' => 'projects.button.label']) ?>><?= e($p['button']['label']) ?></span>
          </a>
        </div>
      <?php endif; ?>
    </div>
  </section>

  <?php
  // Bloco 5 — depoimentos
  $t = $data['testimonials'];
  $tClasses = 'home-block home-testimonials home-testimonials--head-' . $t['headAlign'] . (color_is_dark($t['background']) ? ' home-testimonials--dark' : '');
  $tStyle = "--testimonials-bg:{$t['background']};--testimonials-cols:{$t['columns']};--testimonials-title:{$t['titleSize']}px;--testimonials-radius:{$t['radius']}px";
  $star = 'M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z';
  ?>
  <section class="<?= e($tClasses) ?>" style="<?= e($tStyle) ?>" aria-labelledby="testimonials-title"<?= $ed(['type' => 'testimonials', 'label' => 'Depoimentos (bloco 5)']) ?>>
    <style><?= HomeSchema::testimonialsCss($t) ?></style>
    <div class="container home-testimonials__inner">
      <div class="home-testimonials__head">
        <h2 class="home-testimonials__title" id="testimonials-title"<?= $ed(['type' => 'testimonials-title', 'label' => 'Título', 'text' => 'testimonials.title']) ?>><?= e($t['title']) ?></h2>
        <?php if ($t['subtitleVisible']): ?>
          <p class="home-testimonials__subtitle"<?= $ed(['type' => 'testimonials-subtitle', 'label' => 'Subtítulo', 'text' => 'testimonials.subtitle']) ?>><?= e($t['subtitle']) ?></p>
        <?php endif; ?>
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
                <p<?= $ed(['text' => "testimonials.items.{$i}.quote"]) ?>><?= e($item['quote']) ?></p>
              </blockquote>
              <figcaption class="home-testimonials__person">
                <span class="home-testimonials__avatar" aria-hidden="true"><?= e(HomeSchema::initials($item['name'])) ?></span>
                <span class="home-testimonials__who">
                  <strong class="home-testimonials__name"<?= $ed(['text' => "testimonials.items.{$i}.name"]) ?>><?= e($item['name']) ?></strong>
                  <?php if ($item['role'] !== '' || $editable): ?>
                    <span class="home-testimonials__role"<?= $ed(['text' => "testimonials.items.{$i}.role"]) ?>><?= e($item['role']) ?></span>
                  <?php endif; ?>
                </span>
              </figcaption>
            </figure>
          </li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>

  <?php
  // Bloco 6 — chamada final + contato (o modelo muda só o layout; o conteúdo é o mesmo)
  $c = $data['contact'];
  $cClasses = 'home-block home-contact home-contact--' . $c['align'] . ' home-contact--m-' . $c['model'] . (color_is_dark($c['background']) ? ' home-contact--dark' : '');
  $cStyle = "--contact-bg:{$c['background']};--contact-title:{$c['titleSize']}px";
  $infoOn = $c['infoVisible'] && $c['info'];
  // Modelo "Destaque no telefone": o 1º telefone sai da lista e vira o número grande.
  $featured = null;
  if ($infoOn && $c['model'] === 'phone') {
      foreach ($c['info'] as $i => $item) {
          if ($item['type'] === 'phone') { $featured = $i; break; }
      }
  }
  $listed = array_filter($c['info'], static fn ($i) => $i !== $featured, ARRAY_FILTER_USE_KEY);
  $infoIcon = static fn (string $type, int $size) => '<span class="home-contact__icon"><svg viewBox="0 0 24 24" width="' . $size . '" height="' . $size . '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' . e(HomeSchema::INFO_TYPES[$type]['icon']) . '"/></svg></span>';
  ?>
  <section class="<?= e($cClasses) ?>" style="<?= e($cStyle) ?>" aria-labelledby="contact-title"<?= $ed(['type' => 'contact', 'label' => 'Contato (bloco 6)']) ?>>
    <style><?= HomeSchema::contactCss($c) ?></style>
    <div class="container home-contact__inner">
      <div class="home-contact__box">
        <div class="home-contact__main">
          <div class="home-contact__copy">
            <h2 class="home-contact__title" id="contact-title"<?= $ed(['type' => 'contact-title', 'label' => 'Título', 'text' => 'contact.title']) ?>><?= e($c['title']) ?></h2>
            <?php if ($c['textVisible']): ?>
              <p class="home-contact__text"<?= $ed(['type' => 'contact-text', 'label' => 'Texto', 'text' => 'contact.text']) ?>><?= e($c['text']) ?></p>
            <?php endif; ?>
          </div>
          <?php if ($featured !== null): ?>
            <?php $fp = $c['info'][$featured]; ?>
            <a class="home-contact__call" href="tel:<?= e($fp['value']) ?>"<?= $ed(['type' => 'contact-info', 'label' => 'Contatos']) ?>>
              <?= $infoIcon('phone', 26) ?>
              <span<?= $ed(['text' => "contact.info.{$featured}.label"]) ?>><?= e($fp['label']) ?></span>
            </a>
          <?php endif; ?>
          <?php if ($c['button']['visible']): ?>
            <div class="home-contact__actions">
              <a class="btn btn--accent home-contact__btn" href="<?= e($c['button']['href']) ?>"<?= $ed(['type' => 'contact-button', 'label' => 'Botão']) ?>>
                <span<?= $ed(['text' => 'contact.button.label']) ?>><?= e($c['button']['label']) ?></span>
              </a>
            </div>
          <?php endif; ?>
        </div>
        <?php if ($infoOn && $listed): ?>
          <ul class="home-contact__info" role="list"<?= $ed(['type' => 'contact-info', 'label' => 'Contatos']) ?>>
            <?php foreach ($listed as $i => $item): ?>
              <?php
              $href = match ($item['type']) {
                  'phone' => 'tel:' . $item['value'],
                  'email' => 'mailto:' . $item['value'],
                  default => '',
              };
              $tag = $href !== '' ? 'a' : 'span';
              ?>
              <li>
                <<?= $tag ?> class="home-contact__item"<?= $href !== '' ? ' href="' . e($href) . '"' : '' ?>>
                  <?= $infoIcon($item['type'], 20) ?>
                  <span class="home-contact__label">
                    <small class="home-contact__kind"><?= e(['phone' => 'Call', 'email' => 'Email', 'area' => 'Service area', 'hours' => 'Hours'][$item['type']]) ?></small>
                    <span<?= $ed(['text' => "contact.info.{$i}.label"]) ?>><?= e($item['label']) ?></span>
                  </span>
                </<?= $tag ?>>
              </li>
            <?php endforeach; ?>
          </ul>
        <?php endif; ?>
      </div>
    </div>
  </section>
</div>
