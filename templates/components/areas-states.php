<?php
/**
 * Services › Areas › States (2026-12-17; design trocado no mesmo dia pelo conceito do usuário):
 * card da sede (alfinete, nome, texto, selo com telefone) + cards dos estados (silhueta na cor do estado, nome, texto).
 * Silhuetas desenhadas por App\Content\StatesMap (sem arquivo nem link externo).
 * Incluído por services.php, no escopo dele: $a (bloco areas), $ed, $pin.
 */
use App\Content\StatesMap;
use App\Content\TextColors;

$st = $a['states'];
// Estilo › Aparência: fundo dos cards, cor dos títulos, cor do texto da sede ('' = automático), alinhamento
$look = ($st['look'] ?? []) + ['bg' => '', 'title' => '', 'text' => '', 'pin' => '', 'badge' => true, 'align' => 'left', 'hqAlign' => 'left', 'lines' => true, 'gap' => 16, 'vgap' => 24, 'radius' => 14];
$lookCls = ($look['align'] !== 'left' ? " page-areas__states--{$look['align']}" : '') . ($look['bg'] !== '' && $look['bg'] !== 'transparent' && color_is_dark($look['bg']) ? ' page-areas__states--dark' : '') . ($look['lines'] ? '' : ' page-areas__states--nolines') . ($look['hqAlign'] !== 'left' ? " page-areas__states--hq-{$look['hqAlign']}" : '');
$lookVars = "--st-gap:{$look['gap']}px;--st-vgap:{$look['vgap']}px;--st-radius:{$look['radius']}px;" . ($look['bg'] !== '' ? "--st-bg:{$look['bg']};" : '') . ($look['title'] !== '' ? "--st-title:{$look['title']};" : '') . ($look['text'] !== '' ? "--st-text:{$look['text']};" : '') . ($look['pin'] !== '' ? "--st-pin:{$look['pin']};" : '');
$phone = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
?>
<div class="page-areas__states<?= e($lookCls) ?>" data-cel="items"<?= $lookVars !== '' ? ' style="' . e($lookVars) . '"' : '' ?><?= $ed(['type' => 'areas-states', 'label' => 'States']) ?>>
  <?php if ($st['hq']['title'] !== ''): ?>
    <div class="page-areas__hq">
      <span class="page-areas__hq-pin"><?= $pin ?></span>
      <div class="page-areas__hq-copy">
        <strong class="page-areas__hq-title"<?= $ed(['type' => 'areas-hq-title', 'label' => 'Título', 'text' => 'areas.states.hq.title']) . TextColors::attrs($st['hq'], 'title') ?>><?= t($st['hq']['title']) ?></strong>
        <?php if ($st['hq']['text'] !== '' || $editable): ?><span class="page-areas__hq-text"<?= $ed(['type' => 'areas-hq-text', 'label' => 'Subtítulo', 'text' => 'areas.states.hq.text']) . TextColors::attrs($st['hq'], 'text') ?>><?= t($st['hq']['text']) ?></span><?php endif; ?>
      </div>
      <?php if ($st['hq']['badge'] !== '' && $look['badge']): // Aparência › Exibir botão Contato ?>
        <?php if ($st['hq']['href'] !== ''): ?>
          <a class="page-areas__badge" href="<?= e($st['hq']['href']) ?>"><?= $phone ?><?= e($st['hq']['badge']) ?></a>
        <?php else: ?>
          <span class="page-areas__badge"><?= $phone ?><?= e($st['hq']['badge']) ?></span>
        <?php endif; ?>
      <?php endif; ?>
    </div>
  <?php endif; ?>
  <ul class="page-areas__st-cards" role="list">
    <?php foreach ($st['items'] as $si => $it): ?>
      <li class="page-areas__st-card">
        <svg class="page-areas__st-shape" viewBox="<?= e(StatesMap::silhouetteBox($it['code'])) ?>" aria-hidden="true">
          <path d="<?= e(StatesMap::path(StatesMap::STATES[$it['code']][1])) ?>" fill="<?= e($it['color']) ?>"/>
        </svg>
        <h3 class="page-areas__st-title"<?= $ed(['type' => 'areas-states-title', 'label' => 'Título', 'text' => "areas.states.items.{$si}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
        <?php if ($it['text'] !== '' || $editable): ?><p class="page-areas__st-text"<?= $ed(['type' => 'areas-states-text', 'label' => 'Subtítulo', 'text' => "areas.states.items.{$si}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p><?php endif; ?>
      </li>
    <?php endforeach; ?>
  </ul>
</div>
