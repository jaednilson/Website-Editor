<?php use App\Content\TextColors; ?>
      <?php if ($showAdvantage): // Elementos desta página › Cards: liga/desliga (2026-12-17) ?>
      <ul class="page-values__grid page-values__lk page-values__lk--<?= e($v['advantage']['transition'] ?? 'slide') ?>" role="list" style="--lk-time:<?= (int) ($v['advantage']['interval'] ?? 3) ?>s<?= isset($v['advantage']['gapX']) ? ';--lk-gap-x:' . (int) $v['advantage']['gapX'] . 'px;--lk-gap-y:' . (int) $v['advantage']['gapY'] . 'px' : '' ?>"<?= $ed(['type' => $advantageType, 'label' => $advantageLabel]) ?>>
        <?php foreach ($v['items'] as $i => $it):
          $lkIcons = !empty($it['advantageIcons']) ? $it['advantageIcons'] : [$it['icon']];
          // Aparência do card (Locks › Estilo › Aparência): fundo, cor dos ícones e alinhamento do texto
          $lkSt = $it['advantage'] ?? ['bg' => '', 'icon' => '', 'align' => 'left'];
          $lkVars = ($lkSt['bg'] !== '' ? "--lk-bg:{$lkSt['bg']};" : '') . ($lkSt['icon'] !== '' ? "--lk-icon:{$lkSt['icon']};" : '');
          $lkCls = 'page-values__card ' . 'page-values__lk-card--' . $lkSt['align'] . ($lkSt['bg'] !== '' && color_is_dark($lkSt['bg']) ? ' page-values__lk-card--dark' : '');
        ?>
          <li class="<?= e($lkCls) ?>"<?= $lkVars !== '' ? ' style="' . e($lkVars) . '"' : '' ?>>
            <div class="page-values__icon page-values__lk-stage--n<?= count($lkIcons) ?>" aria-hidden="true">
              <?php foreach ($lkIcons as $k => $name): ?>
                <span class="page-values__lk-icon" style="--i:<?= $k ?>;--n:<?= count($lkIcons) ?>"><?= $icon($name) ?></span>
              <?php endforeach; ?>
            </div>
            <h3 class="page-values__title"<?= $ed(['type' => "{$advantageType}-title", 'label' => 'Título', 'text' => "{$cardBlock}.items.{$i}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
            <?php if ($it['text'] !== ''): ?>
              <p class="page-values__text"<?= $ed(['type' => "{$advantageType}-text", 'label' => 'Subtítulo', 'text' => "{$cardBlock}.items.{$i}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
      <?php if ($v['locksVisible'] ?? false): // Elementos desta página › Locks (2026-12-17): os mesmos cards; no topo, até 5 ícones se alternam (só CSS) ?>
      <ul class="page-values__grid page-values__lk page-values__lk--<?= e($v['locks']['transition']) ?>" role="list" style="--lk-time:<?= (int) $v['locks']['interval'] ?>s<?= isset($v['locks']['gapX']) ? ';--lk-gap-x:' . (int) $v['locks']['gapX'] . 'px;--lk-gap-y:' . (int) $v['locks']['gapY'] . 'px' : '' ?>"<?= $ed(['type' => $cardBlock . '-locks', 'label' => 'Locks']) ?>>
        <?php foreach ($v['items'] as $i => $it):
          $lkIcons = $it['icons'] !== [] ? $it['icons'] : [$it['icon']];
          // Aparência do card (Locks › Estilo › Aparência): fundo, cor dos ícones e alinhamento do texto
          $lkSt = $it['lk'] ?? ['bg' => '', 'icon' => '', 'align' => 'left'];
          $lkVars = ($lkSt['bg'] !== '' ? "--lk-bg:{$lkSt['bg']};" : '') . ($lkSt['icon'] !== '' ? "--lk-icon:{$lkSt['icon']};" : '');
          $lkCls = 'page-values__lk-card page-values__lk-card--' . $lkSt['align'] . ($lkSt['bg'] !== '' && color_is_dark($lkSt['bg']) ? ' page-values__lk-card--dark' : '');
        ?>
          <li class="<?= e($lkCls) ?>"<?= $lkVars !== '' ? ' style="' . e($lkVars) . '"' : '' ?>>
            <div class="page-values__lk-stage page-values__lk-stage--n<?= count($lkIcons) ?>" aria-hidden="true">
              <?php foreach ($lkIcons as $k => $name): ?>
                <span class="page-values__lk-icon" style="--i:<?= $k ?>;--n:<?= count($lkIcons) ?>"><?= $icon($name, 64) ?></span>
              <?php endforeach; ?>
            </div>
            <h3 class="page-values__title"<?= $ed(['type' => "{$cardBlock}-locks-title", 'label' => 'Título', 'text' => "{$cardBlock}.items.{$i}.title"]) . TextColors::attrs($it, 'title') ?>><?= t($it['title']) ?></h3>
            <?php if ($it['text'] !== ''): ?>
              <p class="page-values__text"<?= $ed(['type' => "{$cardBlock}-locks-text", 'label' => 'Subtítulo', 'text' => "{$cardBlock}.items.{$i}.text"]) . TextColors::attrs($it, 'text') ?>><?= t($it['text']) ?></p>
            <?php endif; ?>
          </li>
        <?php endforeach; ?>
      </ul>
      <?php endif; ?>
