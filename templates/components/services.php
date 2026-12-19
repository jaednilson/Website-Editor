<?php
/**
 * Componente Services (página /services): topo + blocos de conteúdo.
 * Fonte única do markup: site e editor. Classes page-* compartilhadas (frontend/site/components/page.css).
 * @var array $data      conteúdo normalizado (ServicesPageSchema)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\HomeSchema;
use App\Content\PageBlocks;
use App\Content\TextColors;
use App\Content\ServicesPageSchema;
use App\Content\BlockAddons;
use App\Content\BlockGlobals;
use App\Content\BlockBg;
use App\Content\BlockText;
use App\Content\BlockName;
use App\Media\Img;

// Elementos desta página (2026-12-17): elemento renomeado → a etiqueta do editor (data-ed-label) usa o novo nome
$ed = static fn (array $attrs): string => $editable ? ed_attrs(isset($attrs['type'], $attrs['label']) && is_string($data['elementNames'][$attrs['type']] ?? null) && trim($data['elementNames'][$attrs['type']]) !== '' ? ['label' => trim($data['elementNames'][$attrs['type']])] + $attrs : $attrs) : '';
$dark = static fn (string $color): string => (color_is_dark($color) ? ' is-dark' : '') . color_tone($color);
// CSS do bloco + camada da imagem de fundo (BlockBg; sem "bg", como o Topo da página, nada muda)
$style = static fn (string $block, array $b): string => '<style>' . ServicesPageSchema::servicesCss($block, $b) . '</style>' . BlockBg::html($b['bg'] ?? null)
    . BlockAddons::image($block, $b, $editable); // Imagem solta do bloco, como a do Sobre (2026-12-15)
/** Cabeçalho de seção: Título, Subtítulo e Botão CTA globais (App\Content\BlockGlobals), com as classes antigas. */
$head = static fn (string $block, array $b): string => '<div class="page-head page-head--' . e($b['headAlign']) . '">'
    . BlockGlobals::head('services', $block, $b, $editable, ['title' => 'page-head__title', 'subtitle' => 'page-head__subtitle']) . '</div>';
$icon = static fn (string $name, int $size = 26): string => '<svg viewBox="0 0 24 24" width="' . $size . '" height="' . $size . '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' . e(HomeSchema::ICONS[$name]) . '"/></svg>';
$check = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>';
$pin = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/></svg>';

$h = $data['hero'];
$hb = $h['background'];
?>
<div class="page-02"<?= $ed(['component' => 'services']) ?>>
  <?php // Cada bloco é capturado; a página monta na ordem escolhida (desativados viram Faixa Fina no editor) ?>
  <?php $html = []; ob_start(); ?>
  <?php $comp = 'services'; $crumb = 'Services'; include __DIR__ . '/blocks/page-hero.php'; // Topo da página: o mesmo nas 3 páginas ?>
  <?php $html['hero'] = ob_get_clean(); ob_start(); ?>

  <?php $l = $data['list']; // Serviços em detalhe: linhas alternadas (foto de um lado, texto do outro) ?>
  <?php
  // Estilo › Aparência (2026-12-17, como About › Values › Locks): por serviço, fundo, cor dos ícones e alinhamento.
  // $look('look', $it) → [classes, style] · fundo escuro = texto claro (--dark) · '' = automático
  $look = static function (string $key, array $it, string $base): array {
      $lk = $it[$key] ?? ['bg' => '', 'icon' => '', 'align' => 'left'];
      $cls = ($lk['align'] ?? 'left') !== 'left' ? " {$base}--{$lk['align']}" : '';
      $style = '';
      if (($lk['bg'] ?? '') !== '') {
          $cls .= " {$base}--bg" . (color_is_dark($lk['bg']) ? " {$base}--dark" : '');
          $style .= "--sv-bg:{$lk['bg']};";
      }
      if (($lk['icon'] ?? '') !== '') {
          $style .= "--sv-icon:{$lk['icon']};";
      }
      if ($key === 'look2') {
          foreach (['border', 'marker'] as $color) {
              if (!empty($lk[$color])) {
                  $style .= "--sv-{$color}:{$lk[$color]};";
              }
          }
      }
      return [$cls, $style];
  };
  ?>
  <section id="<?= e(BlockName::anchor($data, 'list')) ?>" class="site-block page-services<?= $dark($l['background']) . BlockBg::cls($l['bg'] ?? null) . BlockText::cls($l, ['title', 'subtitle']) . BlockAddons::cls($l, $editable) ?>"
    style="<?= e("--block-bg:{$l['background']};--block-title:{$l['titleSize']}px;--services-radius:{$l['imageRadius']}px" . BlockBg::style($l['bg'] ?? null, $l['background']) . BlockText::style($l, ['title', 'subtitle'])) ?>"
    <?= BlockAddons::labelledBy($l, 'list-title') ?><?= $ed(['type' => 'list', 'label' => BlockName::displayName($data, 'list', 'Serviços em detalhe')]) ?>>
    <?= $style('list', $l) ?>
    <div class="container site-block__inner">
      <?= $head('list', $l) ?>
      <?php if ($l['itemsVisible'] ?? true): // Elementos › Serviços (liga/desliga) ?>
      <div class="page-services__items"<?= $ed(['type' => 'list-items', 'label' => 'Serviços']) ?>>
        <?php foreach ($l['items'] as $i => $it): [$lkCls, $lkStyle] = $look('look', $it, 'page-services__item'); ?>
          <article class="page-services__item<?= e($lkCls) ?>" id="<?= e(ServicesPageSchema::anchor($it['title'])) ?>" aria-labelledby="service-<?= $i ?>"<?= $lkStyle !== '' ? ' style="' . e($lkStyle) . '"' : '' ?>>
            <div class="page-services__media">
              <?php if ($it['image']): ?>
                <?= Img::tag($it['image'], [
                    'alt' => $it['alt'], 'class' => 'page-services__img',
                    'sizes' => '(min-width: 960px) min(560px, 45vw), 100vw',
                    'width' => $it['image']['width'], 'height' => $it['image']['height'],
                ]) ?>
              <?php else: ?>
                <span class="page-services__placeholder"><?= $icon($it['icon'], 72) ?></span>
              <?php endif; ?>
            </div>
            <div class="page-services__content">
              <span class="page-values__icon"><?= $icon($it['icon']) ?></span>
              <h3 class="page-services__title" id="service-<?= $i ?>"<?= $ed(['type' => 'list-items-title', 'label' => 'Título', 'text' => "list.items.{$i}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
              <?php if ($it['text'] !== ''): ?>
                <p class="page-services__text"<?= $ed(['type' => 'list-items-text', 'label' => 'Subtítulo', 'text' => "list.items.{$i}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p>
              <?php endif; ?>
              <?php if ($it['features']): ?>
                <ul class="page-services__features" role="list">
                  <?php foreach ($it['features'] as $f): ?>
                    <li><?= $check ?><span<?= TextColors::attrs($it, 'features') ?>><?= e($f) ?></span></li>
                  <?php endforeach; ?>
                </ul>
              <?php endif; ?>
              <?php if ($l['button']['visible']): ?>
                <a class="btn btn--accent page-services__btn" href="<?= e($l['button']['href']) ?>"<?= $i === 0 ? $ed(['type' => 'list-button', 'label' => 'Botão']) : '' ?>>
                  <?= e($l['button']['label']) ?><span class="sr-only"> — <?= e($it['title']) ?></span>
                </a>
              <?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
      <?php if ($l['items2Visible'] ?? false): // Elementos › Serviços 2 (2026-12-16): foto larga | cartão com borda; lados alternados — mesma lista do Serviços (2026-12-17) ?>
      <?php $g2 = $l['items2Gap'] ?? []; $g2Style = (isset($g2['x']) ? "--s2-gap-x:{$g2['x']}px;" : '') . (isset($g2['y']) ? "--s2-gap-y:{$g2['y']}px;" : ''); // Aparência › espaço entre os blocos ?>
      <div class="page-services2"<?= $g2Style !== '' ? ' style="' . e($g2Style) . '"' : '' ?><?= $ed(['type' => 'list-items2', 'label' => 'Serviços 2']) ?>>
        <?php foreach ($l['items'] as $i => $it): [$lkCls, $lkStyle] = $look('look2', $it, 'page-services2__item'); ?>
          <article class="page-services2__item<?= e($lkCls) ?>" id="<?= e(ServicesPageSchema::anchor($it['title'])) ?>" aria-labelledby="service2-<?= $i ?>"<?= $lkStyle !== '' ? ' style="' . e($lkStyle) . '"' : '' ?>>
            <div class="page-services2__media">
              <?php if ($it['image']): ?>
                <?= Img::tag($it['image'], [
                    'alt' => $it['alt'], 'class' => 'page-services2__img',
                    'sizes' => '(min-width: 768px) min(720px, 62vw), 100vw',
                    'width' => $it['image']['width'], 'height' => $it['image']['height'],
                ]) ?>
              <?php else: ?>
                <span class="page-services2__placeholder"><?= $icon($it['icon'], 72) ?></span>
              <?php endif; ?>
            </div>
            <div class="page-services2__card">
              <h3 class="page-services2__title" id="service2-<?= $i ?>"<?= $ed(['type' => 'list-items2-title', 'label' => 'Título', 'text' => "list.items.{$i}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
              <?php if ($it['text'] !== ''): ?>
                <p class="page-services2__text"<?= $ed(['type' => 'list-items2-text', 'label' => 'Subtítulo', 'text' => "list.items.{$i}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p>
              <?php endif; ?>
              <?php if ($it['features']): ?>
                <ul class="page-services2__features" role="list">
                  <?php foreach ($it['features'] as $f): ?>
                    <li><?= $check ?><span<?= TextColors::attrs($it, 'features') ?>><?= e($f) ?></span></li>
                  <?php endforeach; ?>
                </ul>
              <?php endif; ?>
              <span class="page-services2__icon"><?= $icon($it['icon'], 44) ?></span>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
    </div>
  </section>
  <?php $html['list'] = ob_get_clean(); ob_start(); ?>

  <?php $w = $data['why']; // Por que nos escolher ?>
  <section id="<?= e(BlockName::anchor($data, 'why')) ?>" class="site-block page-why<?= $dark($w['background']) . BlockBg::cls($w['bg'] ?? null) . BlockText::cls($w, ['title', 'subtitle']) . BlockAddons::cls($w, $editable) ?>"
    style="<?= e("--block-bg:{$w['background']};--block-title:{$w['titleSize']}px;--cols:{$w['columns']};--card-radius:{$w['radius']}px" . BlockBg::style($w['bg'] ?? null, $w['background']) . BlockText::style($w, ['title', 'subtitle'])) ?>"
    <?= BlockAddons::labelledBy($w, 'why-title') ?><?= $ed(['type' => 'why', 'label' => BlockName::displayName($data, 'why', 'Por que nos escolher')]) ?>>
    <?= $style('why', $w) ?>
    <div class="container site-block__inner">
      <?= $head('why', $w) ?>
      <?php if ($w['itemsVisible'] ?? true): ?>
      <ul class="page-values__grid" role="list"<?= $ed(['type' => 'why-items', 'label' => 'Cards']) ?>>
        <?php foreach ($w['items'] as $i => $it): ?>
          <li class="page-values__card">
            <span class="page-values__icon"><?= $icon($it['icon']) ?></span>
            <h3 class="page-values__title"<?= $ed(['type' => 'why-items-title', 'label' => 'Título', 'text' => "why.items.{$i}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
            <?php if ($it['text'] !== ''): ?>
              <p class="page-values__text"<?= $ed(['type' => 'why-items-text', 'label' => 'Subtítulo', 'text' => "why.items.{$i}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
      <?php $v = $w; $cardBlock = 'why'; $showAdvantage = false; // Why: sem Advantage (removido 2026-12-17)
      include __DIR__ . '/value-cards.php'; ?>
    </div>
  </section>
  <?php $html['why'] = ob_get_clean(); ob_start(); ?>

  <?php $a = $data['areas']; // Áreas atendidas (SEO local) ?>
  <section id="<?= e(BlockName::anchor($data, 'areas')) ?>" class="site-block page-areas<?= $dark($a['background']) . BlockBg::cls($a['bg'] ?? null) . BlockText::cls($a, ['title', 'subtitle']) . BlockAddons::cls($a, $editable) ?>"
    style="<?= e("--block-bg:{$a['background']};--block-title:{$a['titleSize']}px" . BlockBg::style($a['bg'] ?? null, $a['background']) . BlockText::style($a, ['title', 'subtitle'])) ?>"
    <?= BlockAddons::labelledBy($a, 'areas-title') ?><?= $ed(['type' => 'areas', 'label' => BlockName::displayName($data, 'areas', 'Áreas atendidas')]) ?>>
    <?= $style('areas', $a) ?>
    <div class="container site-block__inner">
      <?= $head('areas', $a) ?>
      <?php if ($a['itemsVisible'] ?? true): // Elementos desta página › Cidades (pílulas) ?>
      <ul class="page-areas__list page-areas__list--<?= e($a['headAlign']) ?>" role="list"<?= $ed(['type' => 'areas-items', 'label' => 'Cidades']) ?>>
        <?php foreach ($a['items'] as $ci => $name): ?>
          <li class="page-areas__item"><?= $pin ?><span<?= $ed(['type' => 'areas-items-title', 'label' => 'Título', 'text' => "areas.items.{$ci}"]) . TextColors::attrs($a, 'items') ?>><?= e($name) ?></span></li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
      <?php if ($a['statesVisible'] ?? false): // Elementos desta página › States (2026-12-17) ?>
      <?php include __DIR__ . '/areas-states.php'; ?>
      <?php endif; ?>
    </div>
  </section>
  <?php $html['areas'] = ob_get_clean(); ob_start(); ?>

  <?php $q = $data['faq']; // Perguntas frequentes: <details> abre/fecha sem JavaScript ?>
  <section id="<?= e(BlockName::anchor($data, 'faq')) ?>" class="site-block page-faq<?= $dark($q['background']) . BlockBg::cls($q['bg'] ?? null) . BlockText::cls($q, ['title', 'subtitle']) . BlockAddons::cls($q, $editable) ?>"
    style="<?= e("--block-bg:{$q['background']};--block-title:{$q['titleSize']}px" . BlockBg::style($q['bg'] ?? null, $q['background']) . BlockText::style($q, ['title', 'subtitle'])) ?>"
    <?= BlockAddons::labelledBy($q, 'faq-title') ?><?= $ed(['type' => 'faq', 'label' => BlockName::displayName($data, 'faq', 'Perguntas frequentes')]) ?>>
    <?= $style('faq', $q) ?>
    <div class="container site-block__inner">
      <?php if (!empty($q['locksVisible'])): // Elementos desta página › Locks (2026-12-17): quadro de 2 colunas — o título do bloco
      // à esquerda, as perguntas (linhas + seta) à direita. Sem movimento, só CSS: na mesma célula da grade fica uma cópia
      // invisível (todas as perguntas + todas as respostas empilhadas) com a altura da maior resposta aberta; a coluna já nasce
      // com essa altura e abrir/fechar não mexe em nada. Uma aberta por vez (name); começam fechadas; fecha com clique fora ou Esc. ?>
      <div class="page-faq-lk"<?= $ed(['type' => 'faq-locks', 'label' => 'Locks']) ?>>
        <div class="page-faq-lk__head"><?= $head('faq', $q) ?></div>
        <div class="page-faq-lk__list">
          <div class="page-faq-lk__items">
          <?php foreach ($q['items'] as $i => $qa): ?>
            <details class="page-faq-lk__item" name="page-faq">
              <summary class="page-faq-lk__q"><span<?= $ed(['type' => 'faq-locks-q', 'label' => 'Pergunta', 'text' => "faq.items.{$i}.q"]) . TextColors::attrs($qa, 'q') ?>><?= t($qa['q']) ?></span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary>
              <p class="page-faq-lk__a"<?= $ed(['type' => 'faq-locks-a', 'label' => 'Resposta', 'text' => "faq.items.{$i}.a"]) . TextColors::attrs($qa, 'a') ?>><?= t($qa['a']) ?></p>
            </details>
          <?php endforeach; ?>
          </div>
          <div class="page-faq-lk__sizer" aria-hidden="true">
            <?php foreach ($q['items'] as $qa): ?><div class="page-faq-lk__q"><span><?= t($qa['q']) ?></span><svg viewBox="0 0 24 24" width="18" height="18"></svg></div><?php endforeach; ?>
            <div class="page-faq-lk__stack"><?php foreach ($q['items'] as $qa): ?><p class="page-faq-lk__a"><?= t($qa['a']) ?></p><?php endforeach; ?></div>
          </div>
        </div>
      </div>
      <script>(function(){var b=document.currentScript.previousElementSibling,l=b&&b.querySelector('.page-faq-lk__list');if(!l||l.dataset.faqOne)return;l.dataset.faqOne='1';var shut=function(){l.querySelectorAll('.page-faq-lk__item[open]').forEach(function(x){x.open=false})};l.addEventListener('click',function(e){var s=e.target.closest('.page-faq-lk__q');if(!s||!l.contains(s))return;e.preventDefault();var d=s.parentElement,o=!d.open;shut();d.open=o});document.addEventListener('click',function(e){if(!l.contains(e.target))shut()});document.addEventListener('keydown',function(e){if(e.key==='Escape')shut()})})()</script>
      <?php else: ?>
      <?= $head('faq', $q) ?>
      <?php endif; ?>
      <?php if (empty($q['locksVisible']) && ($q['itemsVisible'] ?? true)): // Elementos desta página › Perguntas (liga/desliga) ?>
      <?php // Perguntas (2026-12-17): o CONTÊINER inteiro das perguntas fica por cima do que vem depois (z-index): o espaço
      // .page-faq__wrap guarda a altura da lista fechada; aberta, a lista cresce por cima da seção seguinte, sem empurrar nada
      // (a página não muda de altura). Dentro da lista, a resposta empurra as perguntas de baixo (acordeão normal).
      // Uma aberta por vez; começam fechadas; fecha com clique fora ou Esc. Sem JavaScript: lista normal, no fluxo. ?>
      <div class="page-faq__wrap">
      <div class="page-faq__list"<?= $ed(['type' => 'faq-items', 'label' => 'Perguntas']) ?>>
        <?php foreach ($q['items'] as $i => $qa): ?>
          <details class="page-faq__item" name="page-faq">
            <summary class="page-faq__q"><span<?= $ed(['type' => 'faq-items-q', 'label' => 'Pergunta', 'text' => "faq.items.{$i}.q"]) . TextColors::attrs($qa, 'q') ?>><?= t($qa['q']) ?></span></summary>
            <p class="page-faq__a"<?= $ed(['type' => 'faq-items-a', 'label' => 'Resposta', 'text' => "faq.items.{$i}.a"]) . TextColors::attrs($qa, 'a') ?>><?= t($qa['a']) ?></p>
          </details>
        <?php endforeach; ?>
      </div>
      </div>
      <script>(function(){var w=document.currentScript.previousElementSibling,l=w&&w.firstElementChild;if(!l||l.dataset.faqOne)return;l.dataset.faqOne='1';var shut=function(){l.querySelectorAll('.page-faq__item[open]').forEach(function(x){x.open=false})};var fit=function(){var o=l.querySelector('.page-faq__item[open] .page-faq__a');w.style.height=(l.offsetHeight-(o?o.offsetHeight+parseFloat(getComputedStyle(l).paddingBottom):0))+'px';w.classList.add('is-overlay')};fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(l);l.addEventListener('click',function(e){var s=e.target.closest('.page-faq__q');if(!s||!l.contains(s))return;e.preventDefault();var d=s.parentElement,o=!d.open;shut();d.open=o;fit()});document.addEventListener('click',function(e){if(!l.contains(e.target))shut()});document.addEventListener('keydown',function(e){if(e.key==='Escape')shut()})})()</script>
      <?php endif; ?>
    </div>
    <?php if (($q['itemsVisible'] ?? true) || !empty($q['locksVisible'])): // Dados estruturados: o Google pode mostrar as perguntas direto no resultado da busca (só com as perguntas visíveis: regra do Google) ?>
    <script type="application/ld+json"><?= json_encode([
        '@context'   => 'https://schema.org',
        '@type'      => 'FAQPage',
        'mainEntity' => array_map(static fn ($qa) => [
            '@type' => 'Question', 'name' => $qa['q'],
            'acceptedAnswer' => ['@type' => 'Answer', 'text' => $qa['a']],
        ], $q['items']),
    ], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?></script>
    <?php endif; ?>
  </section>
  <?php $html['faq'] = ob_get_clean(); ?>
  <?= PageBlocks::render($data['blocks'], $html, ['hero' => BlockName::displayName($data, 'hero', 'Topo da página'), 'list' => BlockName::displayName($data, 'list', 'Serviços em detalhe'), 'why' => BlockName::displayName($data, 'why', 'Por que nos escolher'), 'areas' => BlockName::displayName($data, 'areas', 'Áreas atendidas'), 'faq' => BlockName::displayName($data, 'faq', 'Perguntas frequentes')], $editable) ?>
</div>
