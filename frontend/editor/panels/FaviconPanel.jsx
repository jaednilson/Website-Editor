import { ControlTitle, InfoWrap } from '../ui/ControlTitle.jsx';
import { useEffect, useState } from 'react';
import { ImageUploadDetails, useImageUpload } from '../ui/ImageUpload.jsx';
import { PreviewUploadButton } from '../ui/PreviewPadrao.jsx';

/** Variante mais próxima de uma largura (o servidor gera 32, 180, 192 e 512 px). */
const closest = (media, w) => media?.variants?.reduce((best, v) => (!best || Math.abs(v.w - w) < Math.abs(best.w - w) ? v : best), null);

/**
 * Header › Elementos › Favicon: ícone da aba do navegador e do atalho no celular.
 * O servidor recorta em quadrado e gera PNGs (aba, iPhone, Android); o <head> de todas as páginas usa.
 * No editor, a aba do navegador já mostra o ícone novo (o site, depois de Salvar e publicar).
 * A prévia fica no topo, com as informações reais da página: título da aba, endereço e ícone atual.
 * Componente .edweb_favicon (docs/doc_estilos.md): à esquerda o ícone do atalho no celular, à direita a aba;
 * abaixo, os botões Enviar/Trocar favicon e Remover favicon (metade da linha cada). Sem prévia separada.
 * O endereço é o "Domínio do projeto" (Projeto Update); sem ele, o endereço desta página.
 */
export default function FaviconPanel({ draft, update, api, errors, images }) {
  const favicon = draft.favicon ?? null;
  const tab = closest(favicon, 32);
  // Ícone que a página usa hoje (lido antes da prévia trocar o <link rel="icon">).
  const [current] = useState(() => document.querySelector('link[rel="icon"]')?.href ?? null);
  const icon = tab?.src ?? current;
  const title = document.title || location.host;
  const [domain, setDomain] = useState('');
  useEffect(() => {
    let alive = true;
    api.deploy('status').then((r) => { if (alive) setDomain(String(r?.config?.domain ?? '').trim()); }).catch(() => {});
    return () => { alive = false; };
  }, [api]);
  const host = domain || location.host;
  // Envio: o mesmo botão do Preview Padrão (§2); "Remover favicon" usa o mesmo botão, sem ícone
  const setFavicon = (media) => update('favicon', media);
  const { busy, uploadError, onFile } = useImageUpload({ api, preset: 'favicon', policy: images.favicon, onChange: setFavicon });
  const shownError = uploadError || errors.favicon;

  // Prévia na própria aba do navegador.
  useEffect(() => {
    const links = [...document.querySelectorAll('link[rel="icon"]')];
    const before = links.map((l) => l.getAttribute('href'));
    if (tab) links.forEach((l) => l.setAttribute('href', tab.src));
    return () => links.forEach((l, i) => l.setAttribute('href', before[i]));
  }, [tab?.src]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="edweb_favicon edweb-control">
      <ControlTitle><span className="edweb_rotulo" id="ed-favicon-preview-title">Preview da guia navegador</span></ControlTitle>
      <div className="edweb_viewer" aria-labelledby="ed-favicon-preview-title">
        {favicon && <img className="edweb_favicon_app" src={closest(favicon, 180).src} width="56" height="56" alt="" title="Atalho na tela inicial do celular" />}
        <div className="edweb_favicon_browser">
          <span className="edweb_favicon_tab" title={title}>
            {icon ? <img src={icon} width="16" height="16" alt="" /> : <span className="edweb_favicon_none" aria-hidden="true" />}
            <span className="edweb_favicon_title">{title}</span>
            <span className="edweb_favicon_x" aria-hidden="true">×</span>
          </span>
          <span className="edweb_favicon_url">
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            {host}{location.pathname === '/' ? '' : location.pathname}
          </span>
        </div>
      </div>
      <div className="edweb_favicon_botoes">
        <PreviewUploadButton accept="image/png,image/jpeg,image/webp" busy={busy} onChange={onFile}>
          {busy ? 'Otimizando…' : favicon ? 'Trocar favicon' : 'Enviar favicon'}
        </PreviewUploadButton>
        {favicon && (
          <button type="button" className="edweb_upload_button" disabled={busy} onClick={() => setFavicon(null)}>
            <span className="edweb_upload_texto">Remover favicon</span>
          </button>
        )}
      </div>
      {shownError && <p className="edweb_error" role="alert">{shownError}</p>}
      {images.favicon?.recommend && (
        <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{images.favicon.recommend}</p>
      )}
      <ImageUploadDetails value={favicon} className="edweb_meta" />
      <InfoWrap><p className="edweb_hint">
        Aparece na aba do navegador, nos favoritos e no atalho da tela inicial do celular. Vale para todas as páginas.
      </p></InfoWrap>
    </div>
  );
}
