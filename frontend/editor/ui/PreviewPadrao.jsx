import { ControlTitle } from './ControlTitle.jsx';
import { Icon } from './Icon.jsx';

/**
 * Estrutura da prévia documentada em docs/doc_estilos.md §2 (só classes edweb_; o CSS delas é cópia do das ed-).
 * O conteúdo (children) usa ImageUploadItem com classes { img: 'edweb_viewer_loaded', placeholder: 'edweb_placeholder' }.
 * className (opcional): classe da raiz (ex.: "edweb_preview_90px" no Logo atual). after: conteúdo no fim (ex.: .edweb_meta).
 */
export function PreviewPadrao({ title, children, button, policy, className = 'edweb_preview', after = null }) {
  return (
    <div className={className}>
      <ControlTitle><span className="edweb_rotulo">{title}</span></ControlTitle>
      <div className="edweb_viewer">
        <div className="edweb_viewer_wrap">{children}</div>
      </div>
      {button}
      {policy?.recommend && (
        <p className="edweb_recommend"><strong className="edweb_recommend_strong">Resolução ideal</strong>{policy.recommend}</p>
      )}
      {after}
    </div>
  );
}

const UPLOAD_CLASSES = { btn: 'edweb_upload_button', icon: 'edweb_upload_icon', texto: 'edweb_upload_texto', wrapIcon: true };

/** classes (opcional): { btn, icon, texto, wrapIcon } — ex.: { btn: 'edweb_btn', icon: 'edweb_icon', texto: 'edweb_texto' }. */
export function PreviewUploadButton({ children, title, accept, busy, onChange, classes = UPLOAD_CLASSES }) {
  const icon = <Icon name="upload" className={classes.icon} />;
  return (
    <label className={`${classes.btn}${busy ? ' is-busy' : ''}`} title={title}>
      {classes.wrapIcon ? <span>{icon}</span> : icon}
      <span className={classes.texto}>{children}</span>
      <input type="file" accept={accept} disabled={busy} onChange={onChange} />
    </label>
  );
}
