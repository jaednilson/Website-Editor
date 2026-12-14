<?php
/**
 * Componente Footer — global (todas as páginas), como o header.
 * Fonte única do markup: site e editor.
 * @var array $data      conteúdo normalizado (FooterSchema)
 * @var bool  $editable  usuário master logado: adiciona marcações data-ed-*
 */
use App\Content\BlockBg;
use App\Content\BlockText;
use App\Content\ContainerElement;
use App\Content\FooterSchema;
use App\Content\PageBlocks;
use App\Content\TextColors;

$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';

// Desativado nesta página: some para o visitante; no editor vira Faixa Fina.
if (in_array($currentPath, $data['hiddenOn'], true)) {
    echo $editable ? PageBlocks::faixaFina(['component' => 'footer', 'type' => 'contact', 'label' => 'Footer'], 'Footer') : '';
    return;
}
?>
<?php
// Chamada final + contatos (o modelo muda só o layout; o conteúdo é o mesmo)
$c = $data['contact'];
[$tStyle, $tClasses] = BlockText::footerAttrs($c); // Título e Subtítulo (componentes do Banner)
$cClasses = 'site-footer site-footer--' . $c['align'] . ' site-footer--m-' . $c['model'] . (color_is_dark($c['background']) ? ' site-footer--dark' : '') . color_tone($c['background'])
    . BlockBg::cls($c['bg'] ?? null) . $tClasses;
$cStyle = "--contact-bg:{$c['background']};--contact-title:{$c['titleSize']}px;--contact-text-size:{$c['textSize']}px"
    . ';' . \App\Content\BlockBox::vars($c['box']) . BlockBg::style($c['bg'] ?? null, $c['background']) . $tStyle;
$infoOn = $c['infoVisible'] && $c['info'];
// Modelo "Destaque no telefone": o 1º telefone sai da lista e vira o número grande.
$featured = null;
if ($infoOn && $c['model'] === 'phone') {
    foreach ($c['info'] as $i => $item) {
        if ($item['type'] === 'phone') { $featured = $i; break; }
    }
}
$listed = array_filter($c['info'], static fn ($i) => $i !== $featured, ARRAY_FILTER_USE_KEY);
$infoIcon = static fn (string $type, int $size) => '<span class="site-footer__icon"><svg viewBox="0 0 24 24" width="' . $size . '" height="' . $size . '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' . e(FooterSchema::INFO_TYPES[$type]['icon']) . '"/></svg></span>';
?>
<?php ob_start(); // Container (2026-12-14): o HTML do footer passa por ContainerElement::apply no fim ?>
<footer id="site-footer" class="<?= e($cClasses) ?>" style="<?= e($cStyle) ?>"<?= $c['titleVisible'] ? ' aria-labelledby="contact-title"' : ' aria-label="Footer"' ?><?= $ed(['component' => 'footer', 'type' => 'contact', 'label' => 'Footer']) ?>>
  <?= BlockBg::html($c['bg'] ?? null) /* Estilo › Imagem de fundo */ ?><style><?= FooterSchema::css($c) ?>:root{--footer-bg:<?= e($c['background']) ?>;--footer-fg:<?= color_is_dark($c['background']) ? 'var(--text-on-dark)' : 'var(--text-on-light)' ?>}</style>
  <div class="container site-footer__inner">
    <div class="site-footer__box">
      <div class="site-footer__main">
        <div class="site-footer__copy">
          <?php if ($c['titleVisible']): ?>
            <h2 class="site-footer__title" id="contact-title" data-cel="title"<?= $ed(['type' => 'contact-title', 'label' => 'Título', 'text' => 'contact.title']) . TextColors::attrs($c, 'title') ?>><?= t($c['title']) ?></h2>
          <?php endif; ?>
          <?php if ($c['textVisible']): ?>
            <p class="site-footer__text" data-cel="text"<?= $ed(['type' => 'contact-text', 'label' => 'Subtítulo', 'text' => 'contact.text']) . TextColors::attrs($c, 'text') ?>><?= t($c['text']) ?></p>
          <?php endif; ?>
        </div>
        <?php if ($featured !== null): ?>
          <?php $fp = $c['info'][$featured]; ?>
          <a class="site-footer__call" href="tel:<?= e($fp['value']) ?>"<?= $ed(['type' => 'contact-info', 'label' => 'Contatos']) ?>>
            <?= $infoIcon('phone', 26) ?>
            <span<?= $ed(['text' => "contact.info.{$featured}.label"]) . TextColors::attrs($fp, 'label') ?>><?= e($fp['label']) ?></span>
          </a>
        <?php endif; ?>
        <?php if ($c['button']['visible']): ?>
          <div class="site-footer__actions" data-cel="button">
            <a class="btn btn--accent site-footer__btn" href="<?= e($c['button']['href']) ?>"<?= $ed(['type' => 'contact-button', 'label' => 'Botão']) ?>>
              <span<?= $ed(['text' => 'contact.button.label']) ?>><?= e($c['button']['label']) ?></span>
            </a>
          </div>
        <?php endif; ?>
      </div>
      <?php if ($infoOn && $listed): ?>
        <ul class="site-footer__info" role="list" data-cel="info"<?= $ed(['type' => 'contact-info', 'label' => 'Contatos']) ?>>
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
              <<?= $tag ?> class="site-footer__item"<?= $href !== '' ? ' href="' . e($href) . '"' : '' ?>>
                <?= $infoIcon($item['type'], 20) ?>
                <span class="site-footer__label">
                  <small class="site-footer__kind"><?= e(['phone' => 'Call', 'email' => 'Email', 'area' => 'Service area', 'hours' => 'Hours'][$item['type']]) ?></small>
                  <span<?= $ed(['text' => "contact.info.{$i}.label"]) . TextColors::attrs($item, 'label') ?>><?= e($item['label']) ?></span>
                </span>
              </<?= $tag ?>>
            </li>
          <?php endforeach; ?>
        </ul>
      <?php endif; ?>
    </div>
  </div>
</footer>
<?php echo ContainerElement::apply('contact', (string) ob_get_clean(), $data['blocks']['container']['contact'] ?? null, $editable); ?>
