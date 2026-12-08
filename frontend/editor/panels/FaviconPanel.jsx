import { useEffect, useState } from 'react';
import { ImageUpload } from '../ui/index.js';

/** Variante mais próxima de uma largura (o servidor gera 32, 180, 192 e 512 px). */
const closest = (media, w) => media?.variants?.reduce((best, v) => (!best || Math.abs(v.w - w) < Math.abs(best.w - w) ? v : best), null);

/**
 * Header › Elementos › Favicon: ícone da aba do navegador e do atalho no celular.
 * O servidor recorta em quadrado e gera PNGs (aba, iPhone, Android); o <head> de todas as páginas usa.
 * No editor, a aba do navegador já mostra o ícone novo (o site, depois de Salvar e publicar).
 * A prévia fica no topo, com as informações reais da página: título da aba, endereço e ícone atual.
 */
export default function FaviconPanel({ draft, update, api, errors, images }) {
  const favicon = draft.favicon ?? null;
  const tab = closest(favicon, 32);
  // Ícone que a página usa hoje (lido antes da prévia trocar o <link rel="icon">).
  const [current] = useState(() => document.querySelector('link[rel="icon"]')?.href ?? null);
  const icon = tab?.src ?? current;
  const title = document.title || location.host;

  // Prévia na própria aba do navegador.
  useEffect(() => {
    const links = [...document.querySelectorAll('link[rel="icon"]')];
    const before = links.map((l) => l.getAttribute('href'));
    if (tab) links.forEach((l) => l.setAttribute('href', tab.src));
    return () => links.forEach((l, i) => l.setAttribute('href', before[i]));
  }, [tab?.src]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <span className="ed-field__label ed-upload__title" id="ed-favicon-preview-title">Preview da guia navegador</span>
      <div className="ed-favicon-preview" aria-labelledby="ed-favicon-preview-title">
        <div className="ed-favicon-browser">
          <span className="ed-favicon-preview__tab" title={title}>
            {icon ? <img src={icon} width="16" height="16" alt="" /> : <span className="ed-favicon-preview__none" aria-hidden="true" />}
            <span className="ed-favicon-preview__title">{title}</span>
            <span className="ed-favicon-preview__x" aria-hidden="true">×</span>
          </span>
          <span className="ed-favicon-preview__url">
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            {location.host}{location.pathname === '/' ? '' : location.pathname}
          </span>
        </div>
        {favicon && <img className="ed-favicon-preview__app" src={closest(favicon, 180).src} width="56" height="56" alt="" title="Atalho na tela inicial do celular" />}
      </div>
      <ImageUpload
        api={api}
        preset="favicon"
        policy={images.favicon}
        value={favicon}
        error={errors.favicon}
        removeLabel="Remover favicon"
        previewTitle="Adicionar Favicon"
        emptyPreview={<span>Sem favicon</span>}
        onChange={(media) => update('favicon', media)}
      />
      <p className="ed-field__hint">
        Aparece na aba do navegador, nos favoritos e no atalho da tela inicial do celular. Vale para todas as páginas.
      </p>
    </>
  );
}
