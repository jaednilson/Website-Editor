<?php use App\Content\TextColors;
// Values (2026-12-21): padrão dos Elementos Opcionais de Serviços — 1 ícone por card e Estilo › Personalizar para todos os
// cards (values.<elemento>.card); sem Comportamento (sem ícones que se alternam). O Why (Services) igual desde 2026-12-21.
$std = in_array($cardBlock, ['values', 'why'], true);
$lkLook = static fn (array $card): array => [
    ($card['bg'] !== '' ? "--lk-bg:{$card['bg']};" : '') . ($card['icon'] !== '' ? "--lk-icon:{$card['icon']};" : '')
        . (($card['padY'] ?? null) !== null ? "--vc-pad-y:{$card['padY']}px;" : '') . (($card['iconSize'] ?? null) !== null ? "--vc-icon:{$card['iconSize']}px;" : ''),
    ' page-values__lk-card--' . $card['align'] . ($card['bg'] !== '' && color_is_dark($card['bg']) ? ' page-values__lk-card--dark' : ''),
];
// Textos vazios (só no editor): a prévia mostra um texto provisório até a primeira letra
$ph = static fn (string $text, string $hint): string => $editable && $text === '' ? ' data-ed-placeholder="' . e($hint) . '"' : '';
?>
      <?php if ($showAdvantage): // Elementos desta página › Cards: liga/desliga (2026-12-17) ?>
      <ul class="page-values__grid page-values__lk page-values__lk--<?= e($v['advantage']['transition'] ?? 'slide') ?><?= $std && $v['advantage']['card']['shadow'] ? ' page-values__grid--shadow' : '' ?><?= $std && $v['advantage']['card']['width'] !== null ? ' page-values__grid--w' : '' ?>" role="list"<?= $std ? ' data-cel="items"' : '' ?> style="--lk-time:<?= (int) ($v['advantage']['interval'] ?? 3) ?>s<?= $std && $v['advantage']['card']['width'] !== null ? ';--vc-w:' . (int) $v['advantage']['card']['width'] . 'px' : '' ?><?= isset($v['advantage']['gapX']) ? ';--lk-gap-x:' . (int) $v['advantage']['gapX'] . 'px;--lk-gap-y:' . (int) $v['advantage']['gapY'] . 'px' : '' ?>"<?= $ed(['type' => $advantageType, 'label' => $advantageLabel]) ?>>
        <?php foreach ($v['items'] as $i => $it):
          $lkIcons = !$std && !empty($it['advantageIcons']) ? $it['advantageIcons'] : [$it['icon']];
          // Aparência do card: Values = a de todos os cards (Personalizar); Why = a do próprio card (Aparência)
          $lkSt = $std ? $v['advantage']['card'] : ($it['advantage'] ?? ['bg' => '', 'icon' => '', 'align' => 'left']);
          [$lkVars, $lkMod] = $lkLook($lkSt + ['bg' => '', 'icon' => '', 'align' => 'left']);
          $lkCls = 'page-values__card' . $lkMod;
          $lkColors = $std ? $v['advantage']['card'] : $it;
        ?>
          <li class="<?= e($lkCls) ?>"<?= $lkVars !== '' ? ' style="' . e($lkVars) . '"' : '' ?>>
            <div class="page-values__icon page-values__lk-stage--n<?= count($lkIcons) ?>" aria-hidden="true">
              <?php foreach ($lkIcons as $k => $name): ?>
                <span class="page-values__lk-icon" style="--i:<?= $k ?>;--n:<?= count($lkIcons) ?>"><?= $icon($name) ?></span>
              <?php endforeach; ?>
            </div>
            <h3 class="page-values__title"<?= $ed(['type' => "{$advantageType}-title", 'label' => 'Título', 'text' => "{$cardBlock}.items.{$i}.title"]) . TextColors::attrs($lkColors, 'title') . $ph($it['title'], 'Novo card') ?>><?= t($it['title']) ?></h3>
            <?php if ($it['text'] !== '' || ($std && $editable)): ?>
              <p class="page-values__text"<?= $ed(['type' => "{$advantageType}-text", 'label' => 'Subtítulo', 'text' => "{$cardBlock}.items.{$i}.text"]) . TextColors::attrs($lkColors, 'text') . $ph($it['text'], 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.') ?>><?= t($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
      <?php if ($v['locksVisible'] ?? false): // Elementos desta página › Locks (2026-12-17): os mesmos cards; no topo, até 5 ícones se alternam (só CSS) ?>
      <ul class="page-values__grid page-values__lk page-values__lk--<?= e($v['locks']['transition']) ?>" role="list" style="--lk-time:<?= (int) $v['locks']['interval'] ?>s<?= isset($v['locks']['gapX']) ? ';--lk-gap-x:' . (int) $v['locks']['gapX'] . 'px;--lk-gap-y:' . (int) $v['locks']['gapY'] . 'px' : '' ?>"<?= $ed(['type' => $cardBlock . '-locks', 'label' => 'Locks']) ?>>
        <?php foreach ($v['items'] as $i => $it):
          $lkIcons = !$std && $it['icons'] !== [] ? $it['icons'] : [$it['icon']];
          // Aparência do card: Values = a de todos os cards (Personalizar); Why = a do próprio card (Aparência)
          $lkSt = $it['lk'] ?? ['bg' => '', 'icon' => '', 'align' => 'left'];
          [$lkVars, $lkMod] = $lkLook($lkSt + ['bg' => '', 'icon' => '', 'align' => 'left']);
          $lkCls = 'page-values__lk-card' . $lkMod;
          $lkColors = $it;
        ?>
          <li class="<?= e($lkCls) ?>"<?= $lkVars !== '' ? ' style="' . e($lkVars) . '"' : '' ?>>
            <div class="page-values__lk-stage page-values__lk-stage--n<?= count($lkIcons) ?>" aria-hidden="true">
              <?php foreach ($lkIcons as $k => $name): ?>
                <span class="page-values__lk-icon" style="--i:<?= $k ?>;--n:<?= count($lkIcons) ?>"><?= $icon($name, 64) ?></span>
              <?php endforeach; ?>
            </div>
            <h3 class="page-values__title"<?= $ed(['type' => "{$cardBlock}-locks-title", 'label' => 'Título', 'text' => "{$cardBlock}.items.{$i}.title"]) . TextColors::attrs($lkColors, 'title') . $ph($it['title'], 'Novo card') ?>><?= t($it['title']) ?></h3>
            <?php if ($it['text'] !== '' || ($std && $editable)): ?>
              <p class="page-values__text"<?= $ed(['type' => "{$cardBlock}-locks-text", 'label' => 'Subtítulo', 'text' => "{$cardBlock}.items.{$i}.text"]) . TextColors::attrs($lkColors, 'text') . $ph($it['text'], 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.') ?>><?= t($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
