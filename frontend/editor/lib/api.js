/** Cliente da API PHP do editor. Todas as chamadas levam o token CSRF. */
export function createApi({ csrf, endpoints }) {
  async function post(url, { json, form, signal } = {}) {
    const headers = { 'X-CSRF-Token': csrf, Accept: 'application/json' };
    if (json) headers['Content-Type'] = 'application/json';

    const res = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: json ? JSON.stringify(json) : form,
      signal,
    });

    let data = null;
    try {
      data = await res.json();
    } catch {
      /* resposta sem JSON */
    }
    if (!res.ok) {
      const err = new Error(data?.message || `Erro ${res.status}`);
      err.status = res.status;
      err.errors = data?.errors || {};
      err.data = data;
      throw err;
    }
    return data;
  }

  return {
    /** Renderiza o rascunho de um componente (nada é salvo). */
    preview: (component, data, path, signal) => post(endpoints.preview, { json: { component, data, path }, signal }),
    /** Popup de CSS do Inspector Classes (só no npm run dev local): regras das classes e gravação. */
    cssRules: (classes, tags) => post('/api/css/rules', { json: { classes, tags } }),
    cssClasses: () => post('/api/css/classes', { json: {} }),
    cssCreate: (json) => post('/api/css/create', { json }),
    cssDelete: (json) => post('/api/css/delete', { json }),
    cssSave: (json) => post('/api/css/save', { json }),
    cssHistory: () => post('/api/css/history', { json: {} }),
    cssUndo: (force = false) => post('/api/css/undo', { json: { force } }),
    cssRedo: (force = false) => post('/api/css/redo', { json: { force } }),
    cssRedoClear: () => post('/api/css/redo-clear', { json: {} }),
    /** .htmlview com o cadeado aberto: template PHP inteiro (ler / gravar com hash e php -l). */
    templateRead: (file) => post('/api/template/read', { json: { file } }),
    templateSave: (json) => post('/api/template/save', { json }),
    templateBuild: () => post('/api/template/build', { json: {} }),
    /** Botão Commit do Inspector Classes (só no npm run dev local). */
    gitStatus: () => post('/api/git/status', { json: {} }),
    gitCommit: (message, push) => post('/api/git/commit', { json: { message, push } }),
    /** Gerenciamento de páginas (Configurações do site › Paginas): list | add | rename | delete. */
    pages: (action, json = {}) => post(`/api/pages/${action}`, { json }),
    /** Subir projeto (só no computador local): status | save | test | run. */
    deploy: (action, json = {}) => post(`/api/deploy/${action}`, { json }),
    /** Deploy com o andamento: onStep({ step, n, total }) a cada etapa; devolve o resultado final. */
    deployRun: async (json, onStep) => {
      const res = await fetch('/api/deploy/run', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-CSRF-Token': csrf, Accept: 'application/x-ndjson', 'Content-Type': 'application/json' },
        body: JSON.stringify(json),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        const err = new Error(data?.message || `Erro ${res.status}`);
        err.data = data;
        throw err;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let last = null;
      const handle = (line) => {
        if (!line.trim()) return;
        const ev = JSON.parse(line);
        if (ev.step) onStep?.(ev);
        else last = ev;
      };
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          handle(buf.slice(0, i));
          buf = buf.slice(i + 1);
        }
      }
      handle(buf);
      if (!last) throw new Error('O envio foi interrompido sem resposta do servidor. Confira o log e tente de novo.');
      if (last.error) {
        const err = new Error(last.error);
        err.data = { log: last.log };
        throw err;
      }
      return last;
    },
    /** Projeto Update › Usuários (só no computador local): status | invite | remove | mail | mail-test. */
    users: (action, json = {}) => post(`/api/users/${action}`, { json }),
    /** Engrenagem › E-mail (SMTP): status | save | clear | test. */
    mail: (action, json = {}) => post(`/api/mail/${action}`, { json }),
    /** Último Briefing salvo em bio_pageweb/ (só no computador local). */
    briefingLatest: (slug = '') => post('/api/briefing/latest', { json: { slug } }),
    /** Captcha do formulário: envio da imagem (privada) e prévia com estilo/imagem do rascunho. */
    captchaImage: (file) => {
      const form = new FormData();
      form.append('file', file);
      return post('/api/captcha/image', { form });
    },
    captchaPreview: (style, image) => post('/api/captcha/preview', { json: { style, image } }),
    /** Publica vários componentes de uma vez (tudo ou nada). */
    save: (components, path) => post(endpoints.save, { json: { components, path } }),
    /** preset: política de imagem do servidor (logo, header-bg, banner-bg...). */
    upload: (file, preset, extra = {}) => {
      const form = new FormData();
      form.append('file', file);
      form.append('preset', preset);
      Object.entries(extra).forEach(([k, v]) => form.append(k, v));
      return post(endpoints.upload, { form });
    },
  };
}
