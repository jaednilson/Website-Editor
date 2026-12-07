<?php
/**
 * Componente Cookies — global: Cookie Consent Banner (barra fixa no rodapé da tela) + faixa
 * "Cookie Settings" logo abaixo do footer. Fonte única do markup: site e editor.
 *
 * Visitante: o banner nasce escondido; o script mostra se ainda não houve escolha (validade 180 dias).
 * As tags (Google / Meta) só são carregadas DEPOIS do consentimento da categoria:
 *   Google  G-…  = Estatística · AW-… = Marketing (Consent Mode v2: padrão "denied", depois "update")
 *   Meta Pixel   = Marketing
 * Retirar um consentimento já dado recarrega a página (as tags carregadas saem).
 * Editor: o banner aparece sempre (no fim da página) para edição; o script não roda.
 *
 * @var array $data     conteúdo normalizado (CookiesSchema)
 * @var bool  $editable usuário master logado
 */
use App\Content\CookiesSchema;

$on = CookiesSchema::enabled($data);
if (!$on && !$editable) {
    return; // sem banner: nenhum HTML, nenhum script
}
$x = $data['texts'];
$ed = static fn (array $attrs): string => $editable ? ed_attrs($attrs) : '';
$privacy = $data['privacyUrl'] !== '' && $x['privacyLabel'] !== '';
$style = CookiesSchema::style($data);
$cats = $data['categories'];
?>
<div class="cc-root<?= $on ? '' : ' cc-root--off' ?>"<?= $editable ? ed_attrs(['component' => 'cookies']) : '' ?>>
<?php if ($data['css'] !== ''): ?>
  <style>.cc .cc__box{<?= $data['css'] ?>}</style>
<?php endif; ?>
  <div class="site-legal"<?= $ed(['type' => 'banner', 'label' => 'Cookies']) ?>>
    <div class="container site-legal__inner">
      <?php if ($privacy): ?>
        <a class="site-legal__link" href="<?= e($data['privacyUrl']) ?>"><?= e($x['privacyLabel']) ?></a>
      <?php endif; ?>
      <button type="button" class="site-legal__link" data-cc-open><?= e($x['settingsLink']) ?></button>
    </div>
  </div>
  <section id="cc" class="cc cc--<?= e($data['style']) ?>" role="region" aria-labelledby="cc-title"
    <?= $style !== '' ? ' style="' . e($style) . '"' : '' ?>
    <?= $editable ? '' : ' hidden data-google="' . e(implode(',', CookiesSchema::googleIds($data))) . '" data-meta="' . e($data['tags']['meta']) . '"' ?>
    <?= $ed(['type' => 'banner', 'label' => 'Cookie Banner']) ?>>
    <div class="cc__box">
      <?php if ($editable && !$on): ?>
        <p class="cc__off">Banner desligado: <?= $data['mode'] === 'never' ? '“Mostrar banner” está em Nunca' : 'Automático e nenhuma tag (Google/Meta) configurada' ?>. Visitantes não veem.</p>
      <?php endif; ?>
      <svg class="cc__icon" viewBox="0 0 24 24" width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 3.5 3.5 3 3 0 0 0 3.5 3.5 3 3 0 0 0 2.5 2.5z"/><circle cx="8.5" cy="10.5" r="1" fill="currentColor"/><circle cx="12" cy="15.5" r="1" fill="currentColor"/><circle cx="16" cy="13.5" r=".8" fill="currentColor"/><circle cx="8" cy="15" r=".6" fill="currentColor"/></svg>
      <div class="cc__body">
        <h2 class="cc__title" id="cc-title"<?= $ed(['text' => 'texts.title']) ?>><?= e($x['title']) ?></h2>
        <p class="cc__msg"><span<?= $ed(['text' => 'texts.message']) ?>><?= t($x['message']) ?></span><?php if ($privacy): ?> <a href="<?= e($data['privacyUrl']) ?>"><?= e($x['privacyLabel']) ?></a><?php endif; ?></p>
      </div>
      <div class="cc__actions">
        <button type="button" class="cc__btn cc__btn--ghost" data-cc="prefs" aria-expanded="false" aria-controls="cc-prefs"><?= e($x['preferences']) ?></button>
        <button type="button" class="cc__btn cc__btn--outline" data-cc="reject"><?= e($x['rejectAll']) ?></button>
        <button type="button" class="cc__btn cc__btn--primary" data-cc="accept"><?= e($x['acceptAll']) ?></button>
      </div>
      <div class="cc__prefs" id="cc-prefs" hidden>
        <h3 class="cc__prefs-title"><?= e($x['prefsTitle']) ?></h3>
        <ul class="cc__cats" role="list">
          <?php foreach (CookiesSchema::CATEGORIES as $cat): ?>
            <li class="cc__cat">
              <label class="cc__switch">
                <input type="checkbox" name="<?= e($cat) ?>"<?= $cat === 'necessary' ? ' checked disabled' : '' ?>>
                <span class="cc__track" aria-hidden="true"></span>
                <span class="cc__cat-name"><?= e($cats[$cat]['name']) ?></span>
              </label>
              <?php if ($cats[$cat]['desc'] !== ''): ?><p class="cc__cat-desc"><?= t($cats[$cat]['desc']) ?></p><?php endif; ?>
            </li>
          <?php endforeach; ?>
        </ul>
        <div class="cc__prefs-actions">
          <button type="button" class="cc__btn cc__btn--primary" data-cc="save"><?= e($x['save']) ?></button>
        </div>
      </div>
    </div>
  </section>
<?php if (!$editable): ?>
<script>(function(){var r=document.getElementById("cc");if(!r)return;var w=window,d=document,K="cc-consent",MAX=180*864e5,G=(r.dataset.google||"").split(",").filter(Boolean),M=r.dataset.meta||"",p=r.querySelector(".cc__prefs"),pb=r.querySelector('[data-cc="prefs"]'),gOn=0,cfg={};
function rd(){try{var c=JSON.parse(localStorage.getItem(K));if(c&&c.v===1&&Date.now()-c.t<MAX)return c}catch(e){}return null}
function cb(n){return r.querySelector('input[name="'+n+'"]')}
function prefs(o){var c=rd();cb("analytics").checked=!!(c&&c.a);cb("marketing").checked=!!(c&&c.m);p.hidden=!o;pb.setAttribute("aria-expanded",o?"true":"false")}
function google(a,m){var ids=G.filter(function(i){return i.indexOf("G-")===0?a:m});if(!ids.length)return;w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){w.dataLayer.push(arguments)};
if(!gOn){gOn=1;gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied"});var s=d.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(ids[0]);d.head.appendChild(s);gtag("js",new Date())}
var g=m?"granted":"denied";gtag("consent","update",{analytics_storage:a?"granted":"denied",ad_storage:g,ad_user_data:g,ad_personalization:g});ids.forEach(function(i){if(!cfg[i]){cfg[i]=1;gtag("config",i)}})}
function meta(m){if(!M||!m||w.fbq)return;var f=w.fbq=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};w._fbq=f;f.push=f;f.loaded=true;f.version="2.0";f.queue=[];var s=d.createElement("script");s.async=true;s.src="https://connect.facebook.net/en_US/fbevents.js";d.head.appendChild(s);f("consent","grant");f("init",M);f("track","PageView")}
function load(c){google(!!c.a,!!c.m);meta(!!c.m)}
function set(a,m){var o=rd();try{localStorage.setItem(K,JSON.stringify({v:1,a:a?1:0,m:m?1:0,t:Date.now()}))}catch(e){}r.hidden=true;p.hidden=true;if(o&&((o.a&&!a)||(o.m&&!m))){location.reload();return}load({a:a,m:m})}
r.addEventListener("click",function(e){var b=e.target.closest("[data-cc]");if(!b)return;var k=b.getAttribute("data-cc");if(k==="accept")set(1,1);else if(k==="reject")set(0,0);else if(k==="save")set(cb("analytics").checked,cb("marketing").checked);else if(k==="prefs")prefs(p.hidden)});
d.addEventListener("click",function(e){if(!e.target.closest("[data-cc-open]"))return;e.preventDefault();prefs(true);r.hidden=false;var i=cb("analytics");i&&i.focus()});
var c=rd();if(c)load(c);else r.hidden=false})();</script>
<?php endif; ?>
</div>
