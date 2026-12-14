// Configuração do projeto (/setup): passos 1–4. Cada passo salva no servidor (SetupController) e avança.
(() => {
  const boot = JSON.parse(document.getElementById('setup-boot').textContent);
  let state = boot.state;
  const msg = document.querySelector('.setup-msg');
  const steps = [...document.querySelectorAll('.setup-step')];
  const tabs = [...document.querySelectorAll('[data-goto]')];

  const say = (text, tone = 'ok') => {
    msg.hidden = !text;
    msg.textContent = text || '';
    msg.className = `setup-msg setup-msg--${tone}`;
  };

  const go = (n) => {
    steps.forEach((s) => { s.hidden = s.dataset.step !== String(n); });
    tabs.forEach((t) => t.setAttribute('aria-current', t.dataset.goto === String(n) ? 'step' : 'false'));
    if (String(n) === '4') summary();
    const first = steps.find((s) => !s.hidden)?.querySelector('input:not([type=checkbox])');
    first?.focus();
  };
  // Passos 2–4 só depois do passo 1 salvo (instalação nova)
  tabs.forEach((t) => t.addEventListener('click', () => {
    if (!state.configured && t.dataset.goto !== '1') { say('Salve o passo 1 (Projeto) primeiro.', 'error'); return; }
    say(''); go(t.dataset.goto);
  }));

  const post = async (api, body) => {
    const res = await fetch(`/api/setup/${api}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': boot.csrf },
      body: JSON.stringify(body),
    });
    let data = {};
    try { data = await res.json(); } catch { /* resposta sem JSON */ }
    if (!res.ok) { const e = new Error(data.message || `Erro ${res.status}.`); e.errors = data.errors; throw e; }
    if (data.state) state = data.state;
    return data;
  };

  const val = (form, name) => form.elements[name]?.value ?? '';
  const clearErrors = (form) => form.querySelectorAll('.setup-field-error').forEach((p) => { p.hidden = true; p.textContent = ''; });
  const showErrors = (form, errors = {}) => Object.entries(errors).forEach(([k, text]) => {
    const p = form.querySelector(`[data-field="${k}"] .setup-field-error`);
    if (p) { p.hidden = false; p.textContent = text; }
  });

  const bodies = {
    project: (f) => ({ project: { name: val(f, 'name'), domain: val(f, 'domain'), lang: val(f, 'lang'), port: val(f, 'port') } }),
    mail: (f) => ({
      recipient: val(f, 'recipient'),
      smtp: f.elements.smtpOn.checked ? {
        host: val(f, 'smtpHost'), port: val(f, 'smtpPort'), security: val(f, 'smtpSecurity'),
        user: val(f, 'smtpUser'), fromName: val(f, 'smtpFrom'),
      } : null,
      password: val(f, 'smtpPassword'),
    }),
    deploy: (f) => ({
      deploy: { host: val(f, 'cpHost'), port: val(f, 'cpPort'), user: val(f, 'cpUser'), homeDir: val(f, 'cpHome'), baseDir: val(f, 'cpBase') },
      token: val(f, 'cpToken'),
      password: val(f, 'cpPassword'),
    }),
  };

  document.querySelectorAll('form.setup-step').forEach((form) => {
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const btn = form.querySelector('[type=submit]');
      clearErrors(form);
      btn.disabled = true;
      say('Salvando...', 'wait');
      try {
        const data = await post(form.dataset.api, bodies[form.dataset.api](form));
        form.querySelectorAll('input[type=password]').forEach((i) => {
          if (form.dataset.api === 'deploy' && i.name === 'cpPassword') return; // senha de upload: usada no "Testar conexão"
          i.value = '';
        });
        say(data.message);
        go(Number(form.dataset.step) + 1);
      } catch (e) {
        say(e.message, 'error');
        showErrors(form, e.errors);
      } finally {
        btn.disabled = false;
      }
    });
    form.querySelector('[data-skip]')?.addEventListener('click', () => { say(''); go(Number(form.dataset.step) + 1); });
    form.querySelector('[data-test]')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      btn.disabled = true;
      say('Testando...', 'wait');
      try {
        const body = btn.dataset.test === 'deploy-test' ? { password: val(form, 'cpPassword') } : {};
        say((await post(btn.dataset.test, body)).message);
      } catch (e) {
        say(e.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });
  });

  // SMTP: mostra os campos só quando ligado
  const smtpOn = document.querySelector('[name=smtpOn]');
  smtpOn?.addEventListener('change', () => { document.querySelector('.setup-smtp').hidden = !smtpOn.checked; });

  const summary = () => {
    const p = state.project;
    const rows = [
      [true, `Projeto: ${p.name} — ${p.domain} (${document.querySelector(`#lang option[value="${p.lang}"]`)?.textContent || p.lang})`],
      [true, `Editor neste computador: http://127.0.0.1:${p.port}`],
      [!!state.recipient, state.recipient ? `Mensagens do site vão para ${state.recipient}` : 'E-mail que recebe as mensagens: não configurado'],
      [!!state.mail.passwordSaved, state.mail.passwordSaved ? `Envio (SMTP): ${state.mail.user}` : 'Envio (SMTP): não configurado'],
      [!!state.deploy.tokenSaved, state.deploy.tokenSaved ? `Subir projeto: ${state.deploy.user}@${state.deploy.host}` : 'Subir projeto (cPanel): não configurado'],
    ];
    const ul = document.querySelector('.setup-summary');
    ul.replaceChildren(...rows.map(([ok, text]) => {
      const li = document.createElement('li');
      li.className = ok ? 'is-ok' : 'is-pending';
      li.textContent = text;
      return li;
    }));
    if (location.port && String(p.port) !== location.port) {
      const li = document.createElement('li');
      li.className = 'is-pending';
      li.textContent = `A porta ${p.port} passa a valer quando você fechar e abrir o npm run dev de novo.`;
      ul.append(li);
    }
  };

  go(1);
})();
