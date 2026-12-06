import { useEffect } from 'react';
import { ImageUpload } from '../ui/index.js';

/** Variante mais próxima de uma largura (o servidor gera 32, 180, 192 e 512 px). */
const closest = (media, w) => media?.variants?.reduce((best, v) => (!best || Math.abs(v.w - w) < Math.abs(best.w - w) ? v : best), null);

/**
 * Header › Favicon: ícone da aba do navegador e do atalho no celular.
 * O servidor recorta em quadrado e gera PNGs (aba, iPhone, Android); o <head> de todas as páginas usa.
 * No editor, a aba do navegador já mostra o ícone novo (o site, depois de Salvar e publicar).
 */
export default function FaviconPanel({ draft, update, api, errors, images, site }) {
  const favicon = draft.favicon ?? null;
  const tab = closest(favicon, 32);
  const name = site?.header?.logo?.text || 'Seu site';

  // Prévia na própria aba do navegador.
  useEffect(() => {
    const links = [...document.querySelectorAll('link[rel="icon"]')];
    const before = links.map((l) => l.getAttribute('href'));
    if (tab) links.forEach((l) => l.setAttribute('href', tab.src));
    return () => links.forEach((l, i) => l.setAttribute('href', before[i]));
  }, [tab?.src]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <ImageUpload
        api={api}
        preset="favicon"
        policy={images.favicon}
        value={favicon}
        error={errors.favicon}
        removeLabel="Remover favicon"
        emptyPreview={<span>Sem favicon</span>}
        onChange={(media) => update('favicon', media)}
      />
      {tab && (
        <div className="ed-favicon-preview" aria-label="Prévia na aba do navegador">
          <span className="ed-favicon-preview__tab">
            <img src={tab.src} width="16" height="16" alt="" />
            <span>{name}</span>
          </span>
          <img className="ed-favicon-preview__app" src={closest(favicon, 180).src} width="56" height="56" alt="" />
        </div>
      )}
      <p className="ed-field__hint">
        Aparece na aba do navegador, nos favoritos e no atalho da tela inicial do celular. Vale para todas as páginas.
      </p>
    </>
  );
}
