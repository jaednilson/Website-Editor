<?php
/**
 * Regras do header que dependem do ponto de quebra (desktop × menu ☰).
 * Geradas pelo servidor porque o ponto de quebra depende do conteúdo (HeaderLayout).
 * Ficam inline junto do header: chegam com o HTML, atualizam na prévia do editor
 * e não custam nenhuma requisição extra.
 * @var int $bp    largura mínima (px) em que o header cabe em uma linha
 * @var int $hDesk altura total do header no desktop (px, com a borda)
 * @var int $hMob  altura total do header no celular / menu ☰ (px, com a borda)
 * @var ?string $colorM cor de fundo própria do celular (null = a do desktop)
 * @var ?string $navM   --hdr-nav no celular, quando muda por causa da cor própria (BrandColors::mobileNav)
 * --site-header-h fica no :root para a página: cada bloco de 100vh desconta o header fixo.
 */
$mobile = $bp - 0.02;
$colorM ??= null;
$navM ??= null;
$top = 'calc(var(--header-h) + var(--hdr-extra, 0px))'; // topo do painel do menu (logo abaixo da barra)
ob_start();
?>
@media (min-width: <?= $bp ?>px) {
  :root { --site-header-h: <?= $hDesk ?>px; }
  .site-header__inner { gap: 0; min-height: max(var(--header-h), var(--hdr-social-h, 0px)); }
  .site-nav, .site-header__actions { display: contents; }
  .site-header__item { order: var(--o, 0); }
  .site-nav__list { margin: 0; }
  .site-header__phone, .site-header__cta { flex-shrink: 0; }
  .site-header__phone--icon .site-header__phone-number { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .site-header__space { display: block; order: var(--o, 0); flex: var(--g, 0) 0 var(--space-5); }
  .site-header__space--edge { flex-basis: 0; }
  /* Modelos */
  .site-header--transparent {
    position: relative;
    background: transparent;
    border-bottom-color: transparent;
    box-shadow: none;
  }
  .site-header--transparent:has(~ main > * > :is(.site-banner, .site-banner-small):nth-child(1 of section, div)) {
    margin-bottom: calc(-1 * var(--site-header-h));
  }
  .site-header--overlay-fixed {
    position: sticky;
  }
  .site-header--transparent > .site-header__scroll-bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    background-color: var(--header-scroll-bg, var(--header-bg));
  }
  @media (prefers-reduced-motion: no-preference) {
    .site-header__scroll-bg { transition: opacity 180ms ease-out; }
  }
  html.page-scrolled .site-header--transparent > .site-header__scroll-bg {
    opacity: var(--scroll-bg-opacity, 1);
  }
  /* Flutuante transparente: continua arredondado e afastado das bordas (com a borda); a sombra volta ao rolar */
  .site-header--transparent.site-header--m-floating { border-bottom-color: var(--hdr-border); }
  .site-header--transparent.site-header--m-floating:not(.site-header--overlay-fixed) { top: auto; } /* rola com a página: sem o deslocamento do sticky */
  .site-header--transparent > .site-header__scroll-bg { border-radius: inherit; }
  html.page-scrolled .site-header--transparent.site-header--m-floating { box-shadow: 0 12px 32px -16px rgba(15, 42, 68, 0.45); }
  .site-header--transparent .site-header__bg::after {
    background-color: var(--header-scroll-bg, var(--header-bg));
  }
  .site-header--transparent ~ main .home > .site-banner:nth-child(1 of section, div) {
    min-height: 100vh;
    min-height: 100svh;
    padding-top: var(--site-header-h);
  }
  .site-header--transparent ~ main > * > .site-banner-small:nth-child(1 of section, div) {
    padding-top: var(--site-header-h);
  }
  .site-header--m-compact { --header-h: var(--hdr-h, max(56px, calc(var(--logo-h, 44px) + 12px))); box-shadow: none; }
  .site-header--m-centered .site-header__inner { flex-wrap: wrap; justify-content: center; row-gap: 4px; padding-block: 8px; }
  .site-header--m-centered .site-header__inner::after { content: ""; order: 99; height: max(56px, var(--hdr-social-h, 0px)); }
  /* Logo no topo: o logo ocupa a linha de cima; os demais (posição livre) ficam na de baixo */
  .site-header--m-centered .site-header__brand { order: -1; flex-basis: 100%; justify-content: center; }
}
@media (max-width: <?= $mobile ?>px) {
  :root { --site-header-h: <?= $hMob ?>px; }
  .site-header { --header-h: var(--hdr-h-m, max(64px, calc(var(--logo-h-m, 40px) + 16px))); }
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
  .site-header__social { align-self: center; }
  .site-header__search, .site-header__search-input { width: 100%; }
<?php if ($colorM !== null): ?>
  /* Cor de fundo própria do celular (o style do header traz a do desktop) */
  .site-header { --header-bg: <?= $colorM ?> !important; }
<?php endif; ?>
<?php if ($navM !== null): ?>
  .site-header.site-header { --hdr-nav: <?= $navM ?>; }
<?php endif; ?>
  /* Tom do celular diferente do desktop (mesmas variáveis de .site-header / .site-header--dark em header.css) */
  .site-header--mdark {
    --hdr-text: var(--text-on-dark); --hdr-brand: var(--text-on-dark);
    --hdr-hover-bg: color-mix(in srgb, var(--text-on-dark) 14%, transparent);
    --hdr-border: color-mix(in srgb, var(--text-on-dark) 16%, transparent);
    --hdr-search-bg: color-mix(in srgb, var(--text-on-dark) 12%, transparent); --hdr-search-fg: var(--text-on-dark);
    --hdr-search-ph: var(--muted-on-dark); --hdr-search-btn: var(--text-on-dark);
    --hdr-search-hover: color-mix(in srgb, var(--text-on-dark) 14%, transparent);
    --hdr-search-line: color-mix(in srgb, var(--text-on-dark) 35%, transparent);
  }
  .site-header--mlight {
    --hdr-text: var(--text-on-light); --hdr-brand: var(--color-primary);
    --hdr-hover-bg: var(--color-surface); --hdr-border: var(--color-border);
    --hdr-search-bg: var(--color-bg); --hdr-search-fg: var(--color-text); --hdr-search-ph: var(--color-muted);
    --hdr-search-btn: var(--color-primary); --hdr-search-hover: var(--color-surface); --hdr-search-line: var(--hdr-border);
  }

  /* Modelos Mobile (site-header--mm-*). Original: sem regras extras. */
  .site-header__call { display: grid; }
  /* Fundo escurecido atrás das gavetas e do cartão (clicar nele fecha o menu: script em layouts/base.php) */
  .site-header--mn-left.is-open::before, .site-header--mn-drawer.is-open::before, .site-header--mn-centered.is-open::before {
    content: ""; position: fixed; inset: <?= $top ?> 0 0; background: rgba(15, 23, 42, .45);
  }
  /* 2. Menu à esquerda: ☰ antes do logo; o menu abre como gaveta pela esquerda */
  .site-header--mm-left .site-header__inner { justify-content: flex-start; gap: var(--space-3); }
  .site-header--mm-left .site-header__toggle { order: -1; margin-left: -8px; }
  .site-header--mn-left .site-nav, .site-header--mn-drawer .site-nav {
    width: min(86vw, 360px); opacity: 1; border-top: 0; box-shadow: 0 0 40px -12px rgba(15, 23, 42, .5);
    transition: transform .28s var(--ease), visibility 0s linear .28s;
  }
  .site-header--mn-left .site-nav { right: auto; transform: translateX(-100%); border-right: 1px solid var(--hdr-border); }
  /* 3. Gaveta à direita: logo à esquerda, ☰ à direita; gaveta arredondada pela direita */
  .site-header--mn-drawer .site-nav { left: auto; transform: translateX(100%); border-left: 1px solid var(--hdr-border); border-top-left-radius: 16px; }
  .site-header--mn-left.is-open .site-nav, .site-header--mn-drawer.is-open .site-nav { transform: none; transition: transform .28s var(--ease); }
  /* 4. Tela cheia: ☰ num círculo na cor da marca; o menu cobre a tela, com links grandes e centralizados */
  .site-header--mm-fullscreen .site-header__toggle { background: var(--color-primary); color: var(--color-on-primary); border-radius: 50%; }
  .site-header--mn-fullscreen .site-nav { justify-content: center; text-align: center; gap: var(--space-6); border-top: 0; transform: scale(.98); }
  .site-header--mn-fullscreen .site-nav__list { zoom: 1.3; } /* links maiores, mantendo o tamanho escolhido em Menu › Estilo */
  .site-header--mn-fullscreen .site-header__actions { align-items: center; max-width: 100%; }
  /* 5. Ações rápidas: atalho de ligação ao lado do ☰; menu em lista com divisórias e setas */
  .site-header--mm-quick .site-header__inner { justify-content: flex-start; gap: var(--space-2); }
  .site-header--mm-quick .site-header__call { margin-left: auto; }
  .site-header--mm-quick .site-header__call + .site-header__toggle { margin-left: 0; }
  .site-header--mn-quick .site-nav__list { gap: 0; }
  .site-header--mn-quick .site-nav__list > li + li { border-top: 1px solid var(--hdr-border); }
  .site-header--mn-quick .site-nav__link { position: relative; }
  .site-header--mn-quick .site-nav__link::after { content: "›"; position: absolute; right: var(--space-3); top: 50%; transform: translateY(-55%); font-size: 1.4em; line-height: 1; opacity: .6; }
  /* 6. Logo no centro: ☰ à esquerda, logo centralizado, ligação à direita; o menu abre como cartão flutuante */
  .site-header--mm-centered .site-header__inner { display: grid; grid-template-columns: 44px minmax(0, 1fr) 44px; gap: var(--space-2); }
  .site-header--mm-centered .site-header__toggle { grid-column: 1; grid-row: 1; margin: 0; }
  .site-header--mm-centered .site-header__brand { grid-column: 2; grid-row: 1; justify-self: center; min-width: 0; }
  .site-header--mm-centered .site-header__call { grid-column: 3; grid-row: 1; }
  .site-header--mn-centered .site-nav {
    inset: calc(var(--header-h) + var(--hdr-extra, 0px) + 8px) 12px auto; max-height: calc(100dvh - var(--header-h) - var(--hdr-extra, 0px) - 24px);
    border: 1px solid var(--hdr-border); border-radius: 16px; box-shadow: 0 18px 40px -16px rgba(15, 23, 42, .5);
  }
}
/* Desktop: o atalho de ligação da barra do celular não aparece */
@media (min-width: <?= $bp ?>px) {
  .site-header__call { display: none; }
}
<?php
// Minificação simples: o bloco é pequeno e vai inline em toda página.
echo trim(preg_replace(['/\s+/', '/\s*([{};:,>])\s*/', '/;}/'], [' ', '$1', '}'], (string) ob_get_clean()));
