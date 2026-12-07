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
    /** Subir projeto (só no computador local): status | save | test | run. */
    deploy: (action, json = {}) => post(`/api/deploy/${action}`, { json }),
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
