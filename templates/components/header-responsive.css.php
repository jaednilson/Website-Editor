<?php
/**
 * Regras do header que dependem do ponto de quebra (desktop × menu ☰).
 * Geradas pelo servidor porque o ponto de quebra depende do conteúdo (HeaderLayout).
 * Ficam inline junto do header: chegam com o HTML, atualizam na prévia do editor
 * e não custam nenhuma requisição extra.
 * @var int $bp    largura mínima (px) em que o header cabe em uma linha
 * @var int $hDesk altura total do header no desktop (px, com a borda)
 * @var int $hMob  altura total do header no celular / menu ☰ (px, com a borda)
 * --site-header-h fica no :root para a página: cada bloco de 100vh desconta o header fixo.
 */
$mobile = $bp - 0.02;
ob_start();
?>
@media (min-width: <?= $bp ?>px) {
  :root { --site-header-h: <?= $hDesk ?>px; }
  .site-header__inner { gap: 0; }
  .site-nav, .site-header__actions { display: contents; }
  .site-header__item { order: var(--o, 0); }
  .site-nav__list { margin: 0; }
  .site-header__phone, .site-header__cta { flex-shrink: 0; }
  .site-header__phone--icon .site-header__phone-number { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .site-header__space { display: block; order: var(--o, 0); flex: var(--g, 0) 0 var(--space-5); }
  .site-header__space--edge { flex-basis: 0; }
  /* Modelos */
  .site-header--m-compact { --header-h: max(56px, calc(var(--logo-h, 44px) + 12px)); box-shadow: none; }
  .site-header--m-navright .site-header__inner, .site-header--m-centered .site-header__inner { gap: var(--space-5); }
  .site-header--m-navright .site-nav__list { margin-left: auto; }
  .site-header--m-centered .site-header__inner { flex-wrap: wrap; justify-content: center; row-gap: 4px; padding-block: 8px; }
  .site-header--m-centered .site-header__inner::after { content: ""; order: 99; height: 56px; margin-left: calc(-1 * var(--space-5)); }
  .site-header--m-centered .site-header__brand { flex-basis: 100%; justify-content: center; }
}
@media (max-width: <?= $mobile ?>px) {
  :root { --site-header-h: <?= $hMob ?>px; }
  .site-header { --header-h: max(64px, calc(var(--logo-h-m, 40px) + 16px)); }
  .site-header--m-floating { --hdr-offset: 8px; }
  .site-header__inner { gap: var(--space-4); justify-content: space-between; }
  .site-header__logo { height: var(--logo-h-m, 40px); }
  .site-header__toggle { display: inline-block; }
  .site-nav {
    position: fixed; inset: calc(var(--header-h) + var(--hdr-extra, 0px)) 0 0; flex-direction: column; align-items: stretch;
    gap: var(--space-5); padding: var(--space-5) var(--gutter); overflow-y: auto;
    background: var(--header-bg, var(--color-bg)); border-top: 1px solid var(--hdr-border);
    visibility: hidden; opacity: 0; transform: translateY(-8px);
    transition: opacity .2s var(--ease), transform .2s var(--ease), visibility 0s linear .2s;
  }
  .site-header.is-open .site-nav { visibility: visible; opacity: 1; transform: none; transition-delay: 0s; }
  .site-nav__list { flex-direction: column; align-items: stretch; margin: 0; }
  .site-nav__link { --nav-py: var(--space-4); font-size: 1.0625rem; }
  .site-header__actions { flex-direction: column; align-items: stretch; }
  .site-header__phone { justify-content: center; }
  .site-header__search, .site-header__search-input { width: 100%; }
}
<?php
// Minificação simples: o bloco é pequeno e vai inline em toda página.
echo trim(preg_replace(['/\s+/', '/\s*([{};:,>])\s*/', '/;}/'], [' ', '$1', '}'], (string) ob_get_clean()));
