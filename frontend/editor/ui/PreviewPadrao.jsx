import { Icon } from './Icon.jsx';

/**
 * Estrutura da prévia documentada em docs/doc_estilos.md §2 (só classes edweb_; o CSS delas é cópia do das ed-).
 * O conteúdo (children) usa ImageUploadItem com classes { img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }.
 */
export function PreviewPadrao({ title, children, button, policy }) {
  return (
    <div className="edweb_preview">
      <span className="edweb_rotulo">{title}</span>
      <div className="edweb_viewer">
        <div className="edweb_viewer_wrap">{children}</div>
      </div>
      {button}
      {policy?.recommend && (
        <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{policy.recommend}</p>
      )}
    </div>
  );
}

export function PreviewUploadButton({ children, title, accept, busy, onChange }) {
  return (
    <label className={`edweb_upload_button${busy ? ' is-busy' : ''}`} title={title}>
      <span><Icon name="upload" className="edweb_upload_icon" /></span>
      <span className="edweb_upload_texto">{children}</span>
      <input type="file" accept={accept} disabled={busy} onChange={onChange} />
    </label>
  );
}
