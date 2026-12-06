<?php
/**
 * Página Contact: blocos editáveis (componente "contact") + script do formulário.
 * Fluxo: "Send message" → confere os campos → popup com o captcha → ao encaixar a peça, envia
 * (POST /contact em JSON) → o mesmo popup mostra a confirmação.
 * O script fica fora do componente: continua valendo quando o editor redesenha o bloco.
 * Quem confere captcha e campos é sempre o servidor (App\Security\Captcha, ContactController).
 * @var array<string, string> $blocks HTML dos componentes da página
 */
?>
<?= $blocks['contact'] ?>
<script>
(() => {
  const MSG = {
    name: 'Please enter your name.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number.',
    message: 'Please tell us a little about your project (at least 10 characters).',
  };
  const editing = () => document.documentElement.classList.contains('ed-editing');

  /** Erros nos campos (mesmo visual do servidor): borda, mensagem e aria. */
  function fieldError(form, name, text) {
    const input = form.querySelector(`[name="${name}"]`);
    const wrap = input?.closest('.page-contact__field');
    if (!wrap) return;
    wrap.querySelector('.page-contact__error')?.remove();
    wrap.classList.toggle('has-error', Boolean(text));
    if (text) {
      const p = document.createElement('p');
      p.className = 'page-contact__error';
      p.id = `cf-${name}-error`;
      p.textContent = text;
      wrap.appendChild(p);
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', p.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }

  /** Mesmas regras do servidor: só abre o popup quando os campos estão certos. */
  function validate(form) {
    const v = (n) => (form.querySelector(`[name="${n}"]`)?.value || '').trim();
    const errors = {};
    if (v('name').length < 2) errors.name = MSG.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) errors.email = MSG.email;
    if (v('phone') && !/^[0-9+().\-\s]{7,30}$/.test(v('phone'))) errors.phone = MSG.phone;
    if (v('message').length < 10) errors.message = MSG.message;
    ['name', 'email', 'phone', 'message'].forEach((n) => fieldError(form, n, errors[n]));
    return errors;
  }

  function setup(form) {
    if (form.dataset.ready) return;
    form.dataset.ready = '1';
    const section = form.closest('.page-contact');
    const dialog = section.querySelector('[data-contact-dialog]');
    if (!dialog) return;
    const box = dialog.querySelector('[data-captcha]');
    const bg = box.querySelector('.captcha__bg');
    const piece = box.querySelector('.captcha__piece');
    const slider = box.querySelector('.captcha__slider');
    const msg = box.querySelector('.captcha__msg');
    const hidden = form.querySelector('[name=captcha]');
    const token = () => form.querySelector('[name=_token]')?.value || '';
    let id = '', busy = false, down = false, timer = 0, W = 320, P = 56;

    const view = (name) => dialog.querySelectorAll('[data-view]').forEach((el) => { el.hidden = el.dataset.view !== name; });
    const say = (text, type) => { msg.textContent = text; box.classList.toggle('is-error', type === 'error'); };
    const place = () => { piece.style.left = (slider.value / W * 100) + '%'; };
    const api = (url, body) => fetch(url, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Form-Token': token() },
      body: JSON.stringify(body || {}),
    }).then((r) => r.json().catch(() => ({})));

    async function load() {
      view('captcha');
      id = ''; hidden.value = '';
      box.classList.remove('is-ok', 'is-error');
      box.classList.add('is-loading');
      slider.disabled = true; slider.value = 0; place();
      bg.removeAttribute('src'); piece.removeAttribute('src');
      const d = await api('/api/captcha/new').catch(() => ({}));
      box.classList.remove('is-loading');
      if (!d.id) { say(d.message || 'Could not load the puzzle. Please reload the page.', 'error'); return; }
      ({ id } = d); W = d.w; P = d.size;
      bg.src = d.bg; piece.src = d.piece;
      piece.style.top = (d.y / d.h * 100) + '%';
      piece.style.width = (P / W * 100) + '%';
      slider.max = W - P; slider.disabled = false;
      say('');
      slider.focus();
    }

    async function check() {
      if (busy || !id || slider.disabled) return;
      busy = true;
      const d = await api('/api/captcha/verify', { id, x: Number(slider.value) }).catch(() => ({}));
      busy = false;
      if (d.ok) {
        hidden.value = id; slider.disabled = true;
        box.classList.add('is-ok');
        say('Verified ✓');
        setTimeout(send, 400);
      } else if (d.expired || !('ok' in d)) {
        say(d.message || 'Let’s try a new puzzle.', 'error');
        setTimeout(load, 900);
      } else {
        say('Almost! Slide the piece until it fits the dark gap.', 'error');
        slider.value = 0; place();
      }
    }

    async function send() {
      view('sending');
      let res = {}, status = 0;
      try {
        const r = await fetch(form.action, { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json' }, body: new FormData(form) });
        status = r.status;
        res = await r.json().catch(() => ({}));
      } catch { /* sem conexão */ }
      hidden.value = '';
      if (res.ok) {
        dialog.querySelector('[data-done-title]').textContent = res.title || 'Message sent!';
        dialog.querySelector('[data-done-text]').textContent = res.message || '';
        view('done');
        dialog.querySelector('[data-done-title]').focus();
        form.reset();
        return;
      }
      const fields = Object.keys(res.errors || {}).filter((k) => MSG[k]);
      if (status === 422 && fields.length) { // campo recusado pelo servidor: volta para o formulário
        dialog.close();
        fields.forEach((k) => fieldError(form, k, res.errors[k]));
        form.querySelector(`[name="${fields[0]}"]`)?.focus();
        return;
      }
      if (res.message) dialog.querySelector('[data-fail-text]').textContent = res.message;
      view('fail');
    }

    slider.addEventListener('input', () => {
      place();
      clearTimeout(timer);
      if (!down) timer = setTimeout(check, 700); // teclado: confere depois de parar
    });
    slider.addEventListener('pointerdown', () => { down = true; });
    const release = () => { if (down) { down = false; clearTimeout(timer); if (Number(slider.value) > 0) check(); } };
    slider.addEventListener('pointerup', release);
    slider.addEventListener('pointercancel', release);
    box.querySelector('.captcha__reload').addEventListener('click', load);
    dialog.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
    dialog.querySelector('[data-dialog-retry]')?.addEventListener('click', load);
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // clique fora fecha
    dialog.addEventListener('close', () => { if (!hidden.value) id = ''; form.querySelector('.page-contact__btn')?.focus(); });

    form.addEventListener('input', (e) => { if (e.target.name in MSG) fieldError(form, e.target.name, ''); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (editing()) return; // no editor, o botão só abre a janela de edição
      const errors = validate(form);
      const first = Object.keys(errors)[0];
      if (first) { form.querySelector(`[name="${first}"]`)?.focus(); return; }
      dialog.showModal();
      load();
    });
  }

  const scan = () => document.querySelectorAll('.page-contact__form').forEach(setup);
  scan();
  // Editor: o bloco é redesenhado na prévia; prepara o formulário novo.
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
</script>
