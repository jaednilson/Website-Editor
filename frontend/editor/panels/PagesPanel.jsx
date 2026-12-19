import { useEffect, useState } from 'react';
import { TextField } from '../ui/index.js';

/**
 * Configurações do site › Paginas (2026-12-18): Gerenciamento de páginas (App\Controllers\PagesController).
 * Lista todas as páginas; muda nome e endereço; exclui (com confirmação); adiciona página nova
 * (header, Topo da página e footer). As ações valem na hora (não esperam o Salvar do editor).
 * Classes da biblioteca (docs/doc_biblioteca_estilos.md): .edweb_rotulo, .edweb_buttons > .edweb_btn > .edweb_texto,
 * .edweb_texto_input > .edweb_rotulo + .edweb_input, .edweb_meta, .edweb_hint, .edweb_error.
 */
const INPUT = { root: 'edweb_texto_input', label: 'edweb_rotulo', hint: 'edweb_hint', error: 'edweb_error' };
const NEW = '__new__';

/** Mesma regra do PHP: minúsculas, números e hífen ("Sobre nós" → "sobre-nos"). */
const toSlug = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default function PagesPanel({ api, pagePath }) {
  const [pages, setPages] = useState(null);
  const [sel, setSel] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', slugTouched: false });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { type: 'error' | 'ok', text, field?, open? }

  const load = (keep) => api.pages('list').then((r) => {
    setPages(r.pages);
    setSel((cur) => (keep ?? cur) && r.pages.some((p) => p.key === (keep ?? cur)) ? (keep ?? cur) : r.pages[0]?.key ?? null);
  }).catch((e) => setMsg({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const page = pages?.find((p) => p.key === sel) ?? null;
  // Ao trocar de página, o formulário mostra o nome e o endereço dela
  useEffect(() => {
    if (sel === NEW) setForm({ name: '', slug: '', slugTouched: false });
    else if (page) setForm({ name: page.name, slug: page.slug, slugTouched: true });
  }, [sel, page?.name, page?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (key) => { setSel(key); setMsg(null); };
  const here = (p) => p && (pagePath ?? location.pathname) === p.path;

  async function run(action, json, done) {
    setBusy(true);
    setMsg(null);
    try {
      const r = await api.pages(action, json);
      setPages(r.pages);
      done(r);
    } catch (e) {
      const field = Object.keys(e.errors ?? {})[0];
      setMsg({ type: 'error', text: e.message, field });
    } finally {
      setBusy(false);
    }
  }

  const add = () => run('add', { name: form.name, slug: form.slug }, (r) => {
    setSel(r.added);
    setMsg({ type: 'ok', text: `Página criada em ${r.path}: com header, Topo da página e footer. Para ela aparecer no menu, adicione o link no Header.`, open: r.path });
  });

  const rename = () => run('rename', { key: page.key, name: form.name, slug: form.slug }, (r) => {
    if (r.path && here(page)) { location.href = r.path; return; } // a página aberta mudou de endereço
    setMsg({ type: 'ok', text: r.path ? `Salvo. Novo endereço: ${r.path} (o antigo redireciona para ele e os links do site foram atualizados).` : 'Salvo.' });
  });

  const remove = () => {
    if (!window.confirm(`Excluir a página "${page.name}" (${page.path}) de vez?\n\nO conteúdo dela é apagado e o endereço deixa de existir. Esta ação não pode ser desfeita.`)) return;
    const open = here(page);
    run('delete', { key: page.key }, (r) => {
      if (open) { location.href = '/'; return; } // a página aberta não existe mais
      setSel(r.pages[0]?.key ?? null);
      setMsg({
        type: 'ok',
        text: `Página "${page.name}" excluída.` + (r.links.length ? ` Atenção: ainda há links para ${r.path} em: ${r.links.join(', ')}. Eles vão levar a uma página inexistente; revise-os.` : ''),
      });
    });
  };

  if (!pages) return msg ? <p className="edweb_error" role="alert">{msg.text}</p> : <p className="edweb_meta">Carregando páginas…</p>;

  const isNew = sel === NEW;
  const changed = page && (form.name !== page.name || (!page.home && toSlug(form.slug) !== page.slug));
  const fieldErr = (f) => (msg?.type === 'error' && msg.field === f ? msg.text : null);

  return (
    <>
      <p className="edweb_rotulo">Páginas do site</p>
      {pages.map((p) => (
        <div key={p.key} className="edweb_buttons">
          <button type="button" className={`edweb_btn${sel === p.key ? ' is-active' : ''}`} aria-pressed={sel === p.key} onClick={() => pick(p.key)}>
            <span className="edweb_texto">{p.name} · {p.path}{here(p) ? ' (aberta)' : ''}</span>
          </button>
        </div>
      ))}
      <div className="edweb_buttons">
        <button type="button" className={`edweb_btn${isNew ? ' is-active' : ''}`} aria-pressed={isNew} onClick={() => pick(NEW)}>
          <span className="edweb_icon" aria-hidden="true">+</span>
          <span className="edweb_texto">Adicionar página</span>
        </button>
      </div>

      {isNew && (
        <>
          <p className="edweb_rotulo">Nova página</p>
          <TextField classes={INPUT} inputClass="edweb_input" label="Nome da página" value={form.name} maxLength={60} error={fieldErr('name')}
            onChange={(v) => setForm((f) => ({ ...f, name: v, slug: f.slugTouched ? f.slug : toSlug(v) }))} />
          <TextField classes={INPUT} inputClass="edweb_input" label="Endereço" value={form.slug} maxLength={60} error={fieldErr('slug')}
            hint={`Endereço da página: /${toSlug(form.slug) || '…'}. Letras, números e hífen.`}
            onChange={(v) => setForm((f) => ({ ...f, slug: v, slugTouched: true }))} />
          <p className="edweb_meta">A página nasce com header, Topo da página (.site-banner-small) e footer. Ela não entra sozinha no menu.</p>
          <div className="edweb_buttons">
            <button type="button" className="edweb_btn" disabled={busy || !form.name.trim()} onClick={add}>
              <span className="edweb_texto">{busy ? 'Criando…' : 'Criar página'}</span>
            </button>
          </div>
        </>
      )}

      {page && (
        <>
          <p className="edweb_rotulo">{page.name}</p>
          <TextField classes={INPUT} inputClass="edweb_input" label="Nome da página" value={form.name} maxLength={60} error={fieldErr('name')}
            onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
          {page.home ? (
            <p className="edweb_meta">A Home fica sempre no endereço / e não pode ser excluída.</p>
          ) : (
            <TextField classes={INPUT} inputClass="edweb_input" label="Endereço" value={form.slug} maxLength={60} error={fieldErr('slug')}
              hint={`Endereço da página: /${toSlug(form.slug) || '…'}. O endereço antigo redireciona para o novo e os links do site são atualizados.`}
              onChange={(v) => setForm((f) => ({ ...f, slug: v }))} />
          )}
          {!page.home && <p className="edweb_meta">Classe da página: .{page.id}</p>}
          <div className="edweb_buttons">
            <button type="button" className="edweb_btn" disabled={busy || !changed || !form.name.trim()} onClick={rename}>
              <span className="edweb_texto">{busy ? 'Salvando…' : 'Salvar nome e endereço'}</span>
            </button>
            {!page.home && (
              <button type="button" className="edweb_btn" disabled={busy} onClick={remove}>
                <span className="edweb_texto">Excluir página</span>
              </button>
            )}
          </div>
        </>
      )}

      {msg && !msg.field && (
        <p className={msg.type === 'error' ? 'edweb_error' : 'edweb_hint'} role={msg.type === 'error' ? 'alert' : 'status'}>{msg.text}</p>
      )}
      {msg?.open && (
        <div className="edweb_buttons">
          <button type="button" className="edweb_btn" onClick={() => { location.href = msg.open; }}>
            <span className="edweb_texto">Abrir a página nova</span>
          </button>
        </div>
      )}
    </>
  );
}
